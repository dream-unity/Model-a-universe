import test from 'node:test'
import assert from 'node:assert/strict'
import {IDBFactory} from 'fake-indexeddb'
import {openStore} from '../src/storage.mjs'
import {createJournal} from '../src/recovery.mjs'

// Only the small synchronous handoff uses this stand-in. All state changes
// and verdicts go through the real IndexedDB transaction adapter.
class Area {
  data = new Map()
  get length() { return this.data.size }
  key(i) { return [...this.data.keys()][i] ?? null }
  getItem(key) { return this.data.get(key) ?? null }
  setItem(key, text) { this.data.set(key, String(text)) }
  removeItem(key) { this.data.delete(key) }
}

async function fixture(t, profile = 'local') {
  const areas = {sessionStorage: new Area(), localStorage: new Area()}
  const journal = createJournal(areas)
  const graded = []
  const indexedDB = new IDBFactory()
  const name = t.name
  const open = async (options = {}) => {
    const store = await openStore({
      profile, indexedDB, name, now: () => 42, random: () => 0,
      catalog: ['u01', 'u02', 'u03'].map(id => ({id, level: 1, version: 1, demand: id})),
      grade: (id, answers) => { graded.push(answers); return {result: answers.mark} },
      ...options
    })
    t.after(() => store.close())
    return store
  }
  const store = await open()
  const initial = await store.dispatch(await store.load(), {type: 'start'})
  const tab = await open()
  const recover = async (other = tab) => createJournal(areas).recover(other, await other.load())
  return {areas, journal, store, initial, tab, recover, graded, open, indexedDB, name}
}

const draft = (entry, mark) => ({worldId: entry.worldId, version: entry.version, mark})
const save = (s, n) => ({type: 'save', id: s.trial.id, draft: draft(s.trial, n)})
const review = (entry, n) => ({type: 'review', id: entry.id, draft: draft(entry, n)})
function submit(s, n) {
  const answers = draft(s.trial, n)
  return {type: 'submit', draft: answers, answers}
}
function queue(journal, s, count, command = n => save(s, n)) {
  return Array.from({length: count}, (_, i) => {
    const action = command(i + 1)
    return {action, ack: journal.before(s, action)}
  })
}
function empty(areas) {
  assert.equal(areas.sessionStorage.length, 0)
  assert.equal(areas.localStorage.length, 0)
}

test('a fast reload restores exactly the newest draft after every possible committed prefix', async t => {
  for (let committed = 0; committed <= 6; committed++) {
    const {journal, initial, store, recover, areas} = await fixture(t)
    const edits = queue(journal, initial, 6)
    let s = initial
    for (const {action, ack} of edits.slice(0, committed)) {
      s = await store.dispatch(s, action)
      if (action.draft.mark !== 6) ack()
      assert.equal(areas.sessionStorage.length, 1)
    }
    const latest = await recover()
    assert.equal(latest.trial.draft.mark, 6)
    assert.equal(latest.revision, s.revision + Number(committed !== 6))
    assert.deepEqual(await recover(), latest)
    empty(areas)
  }
})

test('edits issued while the queue drains retain the exact predecessor at the new revision', async t => {
  const {journal, initial, store, recover, areas} = await fixture(t)
  const [one, two, three] = queue(journal, initial, 3)
  let s = await store.dispatch(initial, one.action)
  one.ack()
  const ackFour = journal.before(s, save(s, 4))
  s = await store.dispatch(s, two.action)
  two.ack()
  journal.before(s, save(s, 5))
  s = await store.dispatch(s, three.action)
  three.ack()
  ackFour()
  const restored = await recover()
  assert.equal(restored.trial.draft.mark, 5)
  assert.equal(restored.revision, s.revision + 1)
  empty(areas)
})

test('final tickets survive a tab close, beat pending drafts, freeze answers and score once', async t => {
  for (let committed = 0; committed <= 4; committed++) {
    const {journal, initial, store, tab, recover, areas, graded} = await fixture(t)
    const edits = queue(journal, initial, 4)
    const original = submit(initial, 1)
    journal.before(initial, original)
    original.answers.mark = -1
    journal.before(initial, submit(initial, -1))
    let s = initial
    for (const {action} of edits.slice(0, committed)) s = await store.dispatch(s, action)
    store.close()
    const newTab = createJournal({...areas, sessionStorage: new Area()})
    const latest = await newTab.recover(tab, await tab.load())
    assert.equal(latest.revision, s.revision + 2)
    assert.equal(latest.run, 1)
    assert.equal(latest.trial.submission.answers.mark, 1)
    assert.equal(latest.trial.draft.mark, 1)
    assert.deepEqual(await recover(), latest)
    assert.equal(graded.length, 1)
    empty(areas)
  }
})

test('a previous page can commit a queued predecessor between recovery load and dispatch', async t => {
  const {journal, initial, store, tab, graded, areas} = await fixture(t)
  const edits = queue(journal, initial, 3)
  journal.before(initial, submit(initial, -1))
  let latest = initial, attempts = 0
  const competing = {
    ...tab,
    async dispatch(snapshot, action) {
      const next = edits[attempts++]
      if (next) latest = await store.dispatch(latest, next.action)
      return tab.dispatch(snapshot, action)
    }
  }
  const restored = await createJournal(areas).recover(competing, await tab.load())
  assert.equal(attempts, 4)
  assert.equal(restored.run, -1)
  assert.equal(graded.length, 1)
  empty(areas)
})

test('a different writer invalidates queued saves and submissions, even with an unchanged draft marker', async t => {
  for (const change of ['replace', 'copy', 'archive']) {
    const {journal, initial, store, tab, graded, areas} = await fixture(t)
    const base = await store.dispatch(initial, {type: 'skip'})
    const edits = queue(journal, base, 6)
    journal.before(base, submit(base, 1))
    const prefix = await store.dispatch(base, edits[0].action)
    const other = change === 'archive' ? review(prefix.history[0], 'other review') :
      change === 'copy' ? {type: 'save', draft: {...prefix.trial.draft, mark: 'other edit'}} :
        save(prefix, 'fresh')
    const authoritative = await tab.dispatch(prefix, other)
    // Start from a snapshot that was current when recover() read it. The
    // stale response must be checked again before considering a retry.
    const recovered = await createJournal(areas).recover(store, prefix)
    assert.deepEqual(recovered, authoritative, change)
    assert.equal(graded.length, 0)
    assert.deepEqual(await store.load(), authoritative)
    empty(areas)
  }
})

test('two recoveries race the same ticket under the transaction lock', async t => {
  const {initial, store, tab, journal, areas, graded} = await fixture(t)
  journal.before(initial, submit(initial, 1))
  const results = await Promise.all([store, tab].map(page => createJournal(areas).recover(page, initial)))
  const committed = await store.load()
  assert.deepEqual(results, [committed, committed])
  assert.equal(committed.run, 1)
  assert.equal(graded.length, 1)
  empty(areas)
})

test('a compressed draft is a valid predecessor only at its actual commit revision', async t => {
  for (const intervening of [0, 1, 4]) {
    const {initial, store, tab, journal, areas, graded, recover} = await fixture(t)
    const base = await store.dispatch(initial, {type: 'skip'})
    queue(journal, base, 5)
    journal.before(base, submit(base, 1))
    // Simulate a first recovery that cannot see persistent storage. Five
    // pending text edits compress to one actual IndexedDB write.
    const onlyDraft = createJournal({sessionStorage: areas.sessionStorage})
    let s = await onlyDraft.recover(tab, base)
    assert.equal(s.trial.draft.mark, 5)
    assert.equal(s.revision, base.revision + 1)
    for (let i = 0; i < intervening; i++) {
      s = await store.dispatch(s, review(s.history[0], 'different writer ' + i))
    }
    const restored = await recover()
    if (intervening) assert.deepEqual(restored, s)
    else assert.equal(restored.run, 1)
    assert.equal(graded.length, Number(!intervening))
    empty(areas)
  }
})

test('archived practice survives reload without an active trial and never replaces a verdict', async t => {
  const {initial, journal, store, recover, graded, areas} = await fixture(t)
  const done = await store.dispatch(initial, submit(initial, -1))
  const closed = await store.dispatch(done, {type: 'end'})
  const edits = queue(journal, closed, 3, n => review(closed.history[0], 'review ' + n))
  await store.dispatch(closed, edits[0].action)
  const restored = await recover()
  assert.equal(restored.session, null)
  assert.equal(restored.trial, null)
  assert.equal(restored.history[0].draft.mark, 'review 3')
  assert.equal(restored.history[0].submission.answers.mark, -1)
  assert.equal(restored.run, -1)
  assert.equal(graded.length, 1)
  empty(areas)
})

test('wrong profile, session, trial, target, start time or edition cannot receive a handoff', async t => {
  const {initial, journal, open, store, recover, areas, graded} = await fixture(t)
  journal.before(initial, {...save(initial, 'wrong trial'), id: 'other'})
  journal.before(initial, {...save(initial, 'wrong world'), draft: {worldId: 'u02'}})
  journal.before(initial, {...submit(initial, 1), answers: {mark: 1, version: 2}})
  empty(areas)
  journal.before(initial, save(initial, 'old'))
  journal.before(initial, submit(initial, 1))
  const different = await open({profile: 'local.another'})
  const own = await different.dispatch(await different.load(), {type: 'start'})
  assert.deepEqual(await recover(different), own)
  assert.equal(areas.localStorage.length, 1)
  const ended = await store.dispatch(initial, {type: 'end'})
  const next = await store.dispatch(ended, {type: 'start'})
  assert.deepEqual(await recover(), next)
  empty(areas)
  journal.before(initial, submit(initial, 1))
  const restarted = await open({name: 'new timeline', now: () => 43})
  const second = await restarted.dispatch(await restarted.load(), {type: 'start'})
  assert.equal(initial.trial.id, second.trial.id)
  assert.equal(initial.revision, second.revision)
  assert.deepEqual(await recover(restarted), second)
  assert.equal(graded.length, 0)
  empty(areas)
})

test('a failed recovery keeps the frozen ticket and unavailable Web Storage leaves IndexedDB usable', async t => {
  const {initial, store, tab, areas, graded} = await fixture(t)
  const partial = {sessionStorage: areas.sessionStorage, get localStorage() { throw Error('Denied') }}
  const ticket = submit(initial, 1)
  createJournal(partial).before(initial, ticket)
  assert.equal(areas.sessionStorage.length, 1)
  await assert.rejects(createJournal(partial).recover({
    ...tab, dispatch() { throw Error('Temporarily unavailable') }
  }, initial), /Temporarily unavailable/)
  assert.equal(areas.sessionStorage.length, 1)
  const restored = await createJournal(partial).recover(store, initial)
  assert.equal(restored.run, 1)
  assert.equal(graded.length, 1)
  const blocked = createJournal(new Proxy({}, {get() { throw Error('Denied') }}))
  const cmd = save(restored, 'practice')
  const ack = blocked.before(restored, cmd)
  const active = await store.dispatch(restored, cmd)
  ack()
  assert.deepEqual(await blocked.recover(tab, active), active)
  assert.equal(active.trial.draft.mark, 'practice')
  empty(areas)
})

test('a recreated fieldbook cannot receive old tickets or delayed writes even with identical IDs and times', async t => {
  const {initial, journal, open, recover, graded, areas} = await fixture(t)
  assert.equal(typeof initial.generation, 'string')
  journal.before(initial, save(initial, 'stale'))
  journal.before(initial, submit(initial, 1))
  const replacement = await open({indexedDB: new IDBFactory()})
  const current = await replacement.dispatch(await replacement.load(), {type: 'start'})
  assert.notEqual(current.generation, initial.generation)
  assert.deepEqual({...current, generation: initial.generation}, initial)
  assert.deepEqual(await recover(replacement), current)
  await assert.rejects(replacement.dispatch(initial, submit(initial, 1)), {code: 'STALE'})
  assert.deepEqual(await replacement.load(), current)
  assert.equal(graded.length, 0)
  empty(areas)
})

test('a legacy profile acquires one generation without a revision change or archive loss', async t => {
  const {initial, store, tab, open, graded, indexedDB, name} = await fixture(t)
  const submitted = await store.dispatch(initial, submit(initial, 1))
  const next = await store.dispatch(submitted, {type: 'next'})
  const live = await store.dispatch(next, save(next, 'continued'))
  store.close()
  tab.close()
  // Build a schema-1 row exactly as persisted before the generation field.
  await new Promise((resolve, reject) => {
    const request = indexedDB.open(name)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction('profiles', 'readwrite')
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onabort = () => { db.close(); reject(tx.error) }
      const profiles = tx.objectStore('profiles')
      const read = profiles.get(live.profile)
      read.onsuccess = () => {
        const row = read.result
        delete row.generation
        profiles.put(row)
      }
    }
  })
  const [one, two] = await Promise.all([open(), open()])
  const [a, b] = await Promise.all([one.load(), two.load()])
  assert.equal(typeof a.generation, 'string')
  assert.notEqual(a.generation, live.generation)
  assert.deepEqual(a, b)
  assert.deepEqual({...a, generation: live.generation}, live)
  assert.equal(graded.length, 1)
  const edited = await one.dispatch(a, save(a, 'new draft'))
  assert.equal(edited.generation, a.generation)
  assert.deepEqual(await two.load(), edited)
})
