import test from 'node:test'
import assert from 'node:assert/strict'
import { IDBFactory } from 'fake-indexeddb'
import { activeLevel, advance, applyResult, newProfile, queueReport, resolveSubmission } from '../src/progress.mjs'
import { openStore } from '../src/storage.mjs'

// These tiny inventories and verdicts isolate the ledger from the campaign.
// The full authoring and numerical checks exercise real laws and answers.
const inventory = (n = 12) => Array.from({ length: 10 }, (_, i) =>
  Array.from({ length: n }, (_, j) => ({
    id: 'u' + String(i * n + j + 1).padStart(2, '0'),
    version: 1, level: i + 1, demand: 'question-' + j
  }))).flat()
const grade = (_, answer) => ({ result: answer.mark })
const submission = mark => ({ type: 'submit', answers: { mark } })
const progress = ({ level, run, fixed }) => [level, run, fixed]
const first = () => 0

function fixture(t, options = {}) {
  const config = {
    indexedDB: new IDBFactory(), name: t.name,
    catalog: inventory(), grade, random: first, ...options
  }
  return async (extra = {}) => {
    const store = await openStore({ ...config, ...extra })
    t.after(() => store.close())
    return store
  }
}

test('signed streaks reject invalid records, reverse at one and clear at both limits', () => {
  const start = Object.freeze({ level: 1, run: 0, fixed: null })
  for (const field of ['level', 'fixed', 'run']) {
    for (const n of [0.5, undefined, NaN, Infinity, -Infinity, '2', true, -5, 11]) {
      assert.throws(() => applyResult({ ...start, [field]: n }, 0), RangeError)
    }
  }
  for (const change of [{ level: 0 }, { fixed: 0 }, { run: 5 }, { run: null }]) {
    assert.throws(() => applyResult({ ...start, ...change }, 1), RangeError)
  }
  for (const value of [2, -2, '1', false, null, NaN]) {
    assert.throws(() => applyResult(start, value), TypeError)
  }
  assert.equal(applyResult(start, 0), start)
  assert.deepEqual(progress(applyResult({ ...start, run: 4 }, -1)), [1, -1, null])
  assert.deepEqual(progress(applyResult({ ...start, run: -4 }, -1)), [1, 0, null])
  assert.deepEqual(progress(applyResult({ ...start, level: 10, run: 4 }, 1)), [10, 0, null])
})

test('one hundred distinct reservations across fixed levels, no reused creative demand on return', () => {
  const catalog = inventory(10)
  const visited = new Set()
  let s = newProfile()
  let now = 0
  const act = type => { s = advance(s, type, { catalog, now: ++now, random: () => 0.97 }) }
  for (let level = 1; level <= 10; level++) {
    act({ type: 'start', fixed: level })
    for (let i = 0; i < 10; i++) {
      assert.equal(s.trial.level, level)
      assert.notEqual(s.trial.demand, s.history.at(-1)?.demand)
      assert(!visited.has(s.trial.lawId))
      visited.add(s.trial.lawId)
      act({ type: i === 2 ? 'recognise' : 'skip' })
    }
    assert.equal(s.trial, null)
    assert.deepEqual(progress(s), [1, 0, level])
    act({ type: 'end' })
  }
  assert.equal(visited.size, 100)
  assert.equal(s.history.filter(h => h.recognised).length, 10)
  assert(s.history.every(h => h.reviewOnly && h.practice && !h.verdict))
  assert(queueReport(s, catalog).every(q => q.replenish && q.remaining === 0))
})

test('a balanced but skewed reserve cannot strand itself by choosing rare demands too early', () => {
  const catalog = inventory().slice(0, 11).map((w, i) => ({ ...w, demand: i < 6 ? 'A' : 'B' }))
  let s = advance(newProfile(), { type: 'start' }, { catalog })
  for (let i = 0; i < 11; i++) {
    assert.equal(s.trial.demand, i % 2 === 0 ? 'A' : 'B')
    s = advance(s, { type: 'skip' }, { catalog, random: () => 0.99 })
  }
  assert.equal(s.trial, null)
})

test('queue exhaustion preserves a streak, rejects aliases, and resumes only on fresh approved stock', async t => {
  const catalog = inventory(1)
  const open = fixture(t, { catalog })
  const store = await open()
  let s = await store.dispatch(await store.load(), { type: 'start', fixed: null })
  assert.equal(s.trial.worldId, 'u01')
  const session = s.session
  s = await store.dispatch(s, submission(1))
  s = await store.dispatch(s, { type: 'next' })
  assert.equal(s.trial, null)
  assert.deepEqual(progress(s), [1, 1, null])
  const base = { ...catalog[0], id: 'new', demand: 'new' }
  catalog.push(
    { ...base, id: 'u01', version: 2 },
    { ...base, id: 'alias', lawId: 'u01' },
    { ...base, id: 'old', retired: true },
    { ...base, id: 'example', reserved: true },
    { ...base, id: 'hold', approved: false },
    { ...base, id: 'copy', quarantined: true },
    { ...base, id: 'defer', demand: s.history[0].demand }
  )
  s = await store.dispatch(s, { type: 'next' })
  assert.equal(s.trial, null)
  const report = queueReport(s, catalog, 60000)
  assert.deepEqual([report[0].remaining, report[0].ready, report[0].replenish], [1, 0, true])
  assert.deepEqual(report.slice(0, 3).map(q => q.near), [true, true, false])
  catalog.push(base)
  const reloaded = await open()
  s = await reloaded.dispatch(await reloaded.load(), { type: 'next' })
  assert.equal(s.session, session)
  assert.equal(s.trial.worldId, base.id)
  assert.deepEqual(progress(s), [1, 1, null])
  s = await reloaded.dispatch(s, { type: 'recognise' })
  assert.equal(s.trial.worldId, 'defer')
  assert.equal(s.history[1].recognised, true)
  assert.deepEqual(progress(s), [1, 1, null])
})

test('a pending submission pins the law version, identity, mode, revision and all editable answers', () => {
  const catalog = inventory()
  const answer = { mark: 1, plan: [1, 2] }
  const draft = { model: ['player mark'] }
  const start = advance(newProfile('p'), { type: 'start', fixed: 3 }, { catalog, random: first })
  const s = advance(start, { type: 'submit', answers: answer, draft }, { now: 17 })
  answer.plan[0] = 100
  draft.model.length = 0
  assert.throws(() => advance(s, { type: 'end' }))
  assert.deepEqual(s.trial.submission, {
    profile: 'p', session: s.session, trialId: s.trial.id, worldId: s.trial.worldId,
    version: 1, level: 3, fixed: 3, mode: 'fixed', revision: s.revision, submittedAt: 17,
    answers: { mark: 1, plan: [1, 2] }, draft: { model: ['player mark'] }
  })
  for (const field of ['session', 'profile', 'level', 'revision', 'trialId', 'version', 'fixed', 'worldId']) {
    const modified = structuredClone(s)
    modified.trial.submission[field] = 'wrong'
    assert.throws(() => resolveSubmission(modified, { catalog, grade }))
  }
  const changed = catalog.map(w => ({ ...w, version: 2 }))
  const noVerdict = resolveSubmission(s, { catalog: changed, grade })
  assert.equal(noVerdict.trial.verdict, null)
  assert.equal(noVerdict.trial.feedback.reason, 'version')
  assert.deepEqual(progress(noVerdict), [1, 0, 3])
  const settled = resolveSubmission(s, {
    catalog,
    grade: (id, answers, trial) => {
      assert.equal(trial.version, 1)
      assert.equal(id, s.trial.worldId)
      answers.plan[0] = -1
      return { result: 1 }
    }
  })
  assert.deepEqual(settled.trial.submission.answers.plan, [1, 2])
  assert.equal(resolveSubmission(settled, { catalog, grade }), settled)
})

test('five immediate wins or losses change the adaptive level and the next fresh draw', async t => {
  const store = await fixture(t)()
  let s = await store.dispatch(await store.load(), { type: 'start' })
  for (const mark of [1, -1]) {
    const origin = s.level
    for (let i = 1; i <= 5; i++) {
      s = await store.dispatch(s, submission(mark))
      assert.equal(s.trial.level, origin)
      assert.equal(s.trial.verdict.result, mark)
      assert.deepEqual(progress(s), [origin + (i === 5 ? mark : 0), i === 5 ? 0 : mark * i, null])
      const same = await store.dispatch(s, submission(-mark))
      assert.deepEqual(same, s)
      s = await store.dispatch(s, { type: 'next' })
      assert.equal(s.trial.level, s.level)
      assert.notEqual(s.trial.demand, s.history.at(-1).demand)
    }
  }
  assert.equal(s.history.length, 10)
})

test('a ten-draw recovery sequence promotes exactly once and consumes distinct investigations', async t => {
  const store = await fixture(t)()
  let s = await store.dispatch(await store.load(), { type: 'start' })
  for (const mark of [1, 1, 1, 1, -1, 1, 1, 1, 1, 1]) {
    s = await store.dispatch(s, submission(mark))
    s = await store.dispatch(s, { type: 'next' })
  }
  assert.deepEqual(progress(s), [2, 0, null])
  assert.equal(new Set(s.history.map(h => h.worldId)).size, 10)
  assert(s.history.every(h => h.level === 1 && h.fixed === null))
})

test('fixed results are separate across reloads and preserve four adaptive wins', async t => {
  const open = fixture(t)
  let store = await open()
  let s = await store.dispatch(await store.load(), { type: 'start' })
  for (let i = 0; i < 4; i++) {
    s = await store.dispatch(s, submission(1))
    if (i < 3) s = await store.dispatch(s, { type: 'next' })
  }
  s = await store.dispatch(s, { type: 'end' })
  assert.deepEqual(progress(s), [1, 4, null])
  s = await store.dispatch(s, { type: 'start', fixed: 7 })
  const fixedSession = s.session
  for (let i = 0; i < 10; i++) {
    s = await store.dispatch(s, submission(i < 5 ? -1 : 1))
    assert.deepEqual(progress(s), [1, 4, 7])
    assert.equal(activeLevel(s), 7)
    assert.equal(s.trial.fixed, 7)
    if (i === 4) {
      store.close()
      store = await open()
      assert.deepEqual(await store.load(), s)
    }
    assert.equal(s.session, fixedSession)
    if (i !== 9) s = await store.dispatch(s, { type: 'next' })
  }
  assert.deepEqual(s.fixedResults[7], { right: 5, wrong: 5 })
  s = await store.dispatch(s, { type: 'end' })
  s = await store.dispatch(s, { type: 'start' })
  assert.deepEqual(progress(s), [1, 4, null])
  s = await store.dispatch(s, submission(1))
  assert.deepEqual(progress(s), [2, 0, null])
  assert.equal(s.history.filter(h => h.fixed === 7 && h.verdict).length, 10)
})

test('drafts, instrument faults, assists, recognition and corrections never spend a streak', async t => {
  let calls = 0
  const open = fixture(t, { grade: (id, answer) => {
    calls++
    if (calls === 1) throw new Error('instrument failed')
    if (calls === 2) return { result: 0, message: 'Missing prediction' }
    if (calls === 3) return { result: 8 }
    return grade(id, answer)
  } })
  const store = await open()
  let s = await store.dispatch(await store.load(), { type: 'start' })
  await assert.rejects(store.dispatch(s, { type: 'next' }))
  await assert.rejects(store.dispatch(s, { type: 'start', fixed: 2 }))
  for (let i = 0; i < 3; i++) {
    s = await store.dispatch(s, { ...submission(-1), draft: { question: 'What changed?' } })
    assert.equal(s.trial.verdict, null)
    assert.equal(s.trial.pending, false)
    assert.equal(s.trial.feedback.result, 0)
    assert.equal(s.run, 0)
  }
  s = await store.dispatch(s, submission(-1))
  const sealed = s.trial.submission
  assert.equal(s.run, -1)
  s = await store.dispatch(s, { type: 'assist' })
  assert.equal(s.trial.verdict.result, -1)
  s = await store.dispatch(s, { type: 'save', draft: { question: 'Replacement' } })
  assert.deepEqual(s.trial.submission, sealed)
  s = await store.dispatch(s, { type: 'recognise' })
  s = await store.dispatch(s, { type: 'assist' })
  assert.equal(s.trial.practice, true)
  s = await store.dispatch(s, submission(1))
  assert.equal(s.trial.verdict, null)
  assert.equal(calls, 4)
  s = await store.dispatch(s, { type: 'next' })
  s = await store.dispatch(s, { type: 'skip' })
  s = await store.dispatch(s, { type: 'save', draft: { mark: 'abandoned' } })
  s = await store.dispatch(s, { type: 'end' })
  assert.equal(s.session, null)
  assert.deepEqual(progress(s), [1, -1, null])
  assert.deepEqual(s.history.map(h => h.reason), ['recognise', 'next', 'skip', 'end'])
  assert.deepEqual(s.history[3].draft, { mark: 'abandoned' })
  assert.equal(s.history[3].practice, true)
  assert.equal(s.history[3].verdict, null)
  assert.throws(() => { s.history[0].submission.answers.mark = 1 }, TypeError)
  s = await store.dispatch(s, { type: 'review', id: s.history[0].id, draft: { note: 'new' } })
  assert.equal(s.history[0].verdict.result, -1)
  assert.deepEqual(s.history[0].submission, sealed)
  assert.equal(s.history[0].draft.note, 'new')
  assert.deepEqual(await (await open()).load(), s)
})

test('interruption after sealing recovers the first answers once on reload or session change', async t => {
  for (const viaEnd of [true, false]) {
    let evaluations = 0
    const open = fixture(t, { grade: (id, answer) => { evaluations++; return grade(id, answer) } })
    const firstTab = await open()
    const old = await firstTab.dispatch(await firstTab.load(), { type: 'start' })
    // IDB close lets the already-created sealing transaction finish. It
    // prevents the next transaction from opening in this tab.
    const attempt = firstTab.dispatch(old, { ...submission(-1), draft: { drawn: 'x' } })
    firstTab.close()
    await assert.rejects(attempt, { code: 'CLOSED' })
    assert.equal(evaluations, 0)
    const secondTab = await open()
    if (viaEnd) await assert.rejects(secondTab.dispatch(old, { type: 'end' }), { code: 'STALE' })
    let restored = await secondTab.load()
    assert.equal(restored.trial.submission.draft.drawn, 'x')
    assert.equal(restored.trial.verdict.result, -1)
    assert.equal(restored.trial.pending, false)
    restored = await secondTab.dispatch(restored, { type: 'end' })
    assert.equal(restored.history[0].verdict.result, -1)
    assert.equal((await secondTab.load()).run, -1)
    assert.equal(evaluations, 1)
  }
})

test('two writers share a single reservation and only one verdict, even across a late stale delivery', async t => {
  let evaluations = 0
  const open = fixture(t, { grade: (id, answer) => { evaluations++; return grade(id, answer) } })
  const [one, two] = await Promise.all([open(), open()])
  const blank = await one.load()
  const race = (s, a, b) => Promise.allSettled([one.dispatch(s, a), two.dispatch(s, b)])
  for (const results of [await race(blank, { type: 'start' }, { type: 'start', fixed: 3 })]) {
    assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
    assert.equal(results.find(r => r.status === 'rejected').reason.code, 'STALE')
  }
  const loaded = await two.load()
  assert.equal(loaded.trial.worldId, 'u01')
  const oldId = loaded.trial.id
  const firstAction = submission(1)
  const attempts = race(loaded, firstAction, submission(-1))
  firstAction.answers.mark = -1
  const results = await attempts
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
  const stale = results.find(r => r.status === 'rejected').reason
  assert.equal(stale.code, 'STALE')
  const scored = await one.load()
  assert.deepEqual(scored, stale.state)
  assert.equal(scored.trial.id, oldId)
  assert.equal(scored.trial.submission.answers.mark, 1)
  assert.equal(scored.run, 1)
  let s = await one.dispatch(scored, { type: 'end' })
  s = await one.dispatch(s, { type: 'start', fixed: 1 })
  assert.notEqual(s.trial.worldId, 'u01')
  await assert.rejects(two.dispatch(loaded, submission(-1)), { code: 'STALE' })
  await assert.rejects(two.dispatch(loaded, { type: 'save', draft: {} }), { code: 'STALE' })
  assert.equal(evaluations, 1)
  assert.deepEqual(await two.load(), s)
})

test('profiles have independent queues and archives and a caller cannot replace stored state', async t => {
  const open = fixture(t)
  const a = await open({ profile: 'A' })
  const b = await open({ profile: 'B' })
  const start = await a.dispatch(await a.load(), { type: 'start' })
  const draft = { notes: ['x'] }
  const edited = await a.dispatch(start, { type: 'save', draft })
  draft.notes.push('y')
  edited.trial.draft.notes.push('z')
  edited.run = 4
  const saved = await a.dispatch(edited, submission(1))
  assert.equal(saved.run, 1)
  assert.deepEqual(saved.trial.submission.draft.notes, ['x'])
  const ended = await a.dispatch(saved, { type: 'end' })
  const other = await b.dispatch(await b.load(), { type: 'start' })
  assert.equal(other.trial.worldId, 'u01')
  assert.equal(other.history.length, 0)
  await assert.rejects(b.dispatch(start, { type: 'end' }), { code: 'STALE' })
  await assert.rejects(b.dispatch(other, { type: 'review', id: ended.history[0].id, draft: {} }))
  assert.deepEqual(await b.load(), other)
  await assert.rejects(openStore({ catalog: [], grade, indexedDB: null }), { code: 'STORAGE' })
})

// Exercise actual browser transaction scheduling between two independent
// pages, without a server, a deployed game or any outside requests.
if (process.env.MAU_BROWSER) test('Chromium serialises two tabs and recovers a closed submitter', async t => {
  const { chromium } = await import('playwright-core')
  const { fileURLToPath } = await import('node:url')
  const browser = await chromium.launch({
    executablePath: process.env.MAU_BROWSER,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  })
  t.after(() => browser.close())
  const context = await browser.newContext()
  const url = 'http://127.0.0.1:7486/'
  await context.route('**/*', route => {
    const path = route.request().url()
    if (path === url) return route.fulfill({ contentType: 'text/html', body: '<title>Fieldbook check</title>' })
    if (path === url + 'storage.mjs' || path === url + 'progress.mjs') {
      const filename = fileURLToPath(new URL('../src/' + path.slice(url.length), import.meta.url))
      return route.fulfill({ contentType: 'text/javascript', path: filename })
    }
    return route.abort()
  })
  const [one, two] = await Promise.all([context.newPage(), context.newPage()])
  async function open(page) {
    await page.goto(url)
    return page.evaluate(async catalog => {
      const { openStore } = await import('/storage.mjs')
      window.store = await openStore({ catalog, grade: (_, answers) => ({ result: answers.mark }) })
      window.notifications = []
      store.subscribe(change => notifications.push(change.revision))
      window.snapshot = await store.load()
      return snapshot
    }, inventory())
  }
  await Promise.all([open(one), open(two)])
  const initial = await one.evaluate(async () => window.snapshot = await store.dispatch(snapshot, { type: 'start' }))
  await two.waitForFunction(() => notifications.length > 0)
  assert.deepEqual(await two.evaluate(async () => window.snapshot = await store.load()), initial)
  const submit = (page, mark) => page.evaluate(async answers => {
    try {
      await store.dispatch(snapshot, { type: 'submit', answers })
      return 'accepted'
    } catch (e) {
      return e.code
    }
  }, { mark })
  assert.deepEqual((await Promise.all([submit(one, 1), submit(two, -1)])).sort(), ['STALE', 'accepted'])
  const scored = await one.evaluate(async () => window.snapshot = await store.load())
  assert.equal(Math.abs(scored.run), 1)
  assert.equal(scored.trial.verdict.result, scored.run)
  assert.deepEqual(await two.evaluate(() => store.load()), scored)
  const interrupted = await one.evaluate(async () => {
    const next = await store.dispatch(snapshot, { type: 'next' })
    const pending = store.dispatch(next, { type: 'submit', answers: { mark: snapshot.run } })
    store.close()
    try { await pending } catch (e) { return e.code }
  })
  assert.equal(interrupted, 'CLOSED')
  await one.close()
  const restored = await open(two)
  assert.equal(restored.run, scored.run * 2)
  assert.equal(restored.history.length, 1)
  assert.equal(restored.trial.verdict.result, scored.run)
  assert.deepEqual(await two.evaluate(() => store.load()), restored)
})
