// The state machine has no storage or DOM dependencies. Only settling a sealed,
// fair submission can change the adaptive streak or the fixed-session record.
const isLevel = value => Number.isInteger(value) && value >= 1 && value <= 10
const isText = value => typeof value === 'string' && !!value.trim()
const validResult = value => value === 1 || value === 0 || value === -1

function validateProgress(s) {
  if (!isLevel(s?.level) || !(s.fixed === null || isLevel(s.fixed)) ||
      !Number.isInteger(s.run) || Math.abs(s.run) > 4) {
    throw new RangeError('Levels must be 1–10 and the signed streak must be −4 to 4.')
  }
}

export function applyResult(s, result) {
  validateProgress(s)
  if (!validResult(result)) throw new TypeError('A result must be −1, 0 or 1.')
  if (s.fixed !== null || result === 0) return s
  const run = s.run * result > 0 ? s.run + result : result
  if (Math.abs(run) < 5) return { ...s, run }
  return { ...s, level: Math.max(1, Math.min(10, s.level + result)), run: 0 }
}

export const activeLevel = s => s.fixed ?? s.level

export function newProfile(profile = 'local') {
  if (!isText(profile)) throw new TypeError('A profile needs an identifier.')
  return {
    schema: 1, profile, revision: 0,
    level: 1, run: 0, fixed: null, fixedResults: {},
    session: null, trial: null, history: []
  }
}

const lastTrial = s => s.trial ?? s.history.at(-1)

// Only permanent identities go into the fieldbook. A reissue cannot refill
// the queue, nor can an explicit alias, a different level or a new mode.
function supply(s, catalog) {
  const seen = new Set()
  for (const t of s.trial ? [...s.history, s.trial] : s.history) {
    seen.add(t.worldId)
    seen.add(t.lawId)
  }
  const latest = new Map()
  for (const world of catalog) {
    if (!isText(world.id) || !Number.isSafeInteger(world.version) || world.version < 1) {
      throw new TypeError('Each world needs a permanent ID and a positive integer version.')
    }
    const known = latest.get(world.id)
    if (!known || known.version < world.version) latest.set(world.id, world)
  }
  const fresh = []
  for (const w of latest.values()) {
    const lawId = w.lawId ?? w.id
    if (seen.has(w.id) || seen.has(lawId) || w.approved === false ||
        w.retired || w.quarantined || w.reserved ||
        ['draft', 'retired', 'quarantined', 'reserved', 'rejected'].includes(w.status)) continue
    if (!isText(lawId) || !isLevel(w.level) || !isText(w.demand)) {
      throw new TypeError('A playable world needs a law ID, a level and a creative demand.')
    }
    fresh.push(w)
    seen.add(lawId)
    seen.add(w.id)
  }
  return fresh
}

// A conservative low-stock warning uses the faster quartile of recent draws.
// Pass the actual review lead time in ms when planning a content release.
export function queueReport(s, catalog, reviewMs = 0) {
  if (!Number.isFinite(reviewMs) || reviewMs < 0) throw new RangeError('Invalid review time.')
  const fresh = supply(s, catalog)
  const intervals = s.history.slice(-12).map(t => t.endedAt - t.startedAt)
    .filter(ms => ms > 0).sort((a, b) => a - b)
  const pace = intervals[Math.floor(intervals.length / 4)]
  const reserve = pace ? 2 + Math.ceil(reviewMs / pace) : 2
  const previous = lastTrial(s)?.demand
  return Array.from({ length: 10 }, (_, i) => {
    const level = i + 1
    const pool = fresh.filter(w => w.level === level)
    const ready = pool.filter(w => w.demand !== previous).length
    const near = Math.abs(activeLevel(s) - level) <= (s.fixed === null ? 1 : 0)
    return { level, remaining: pool.length, ready, reserve, near, replenish: !ready || pool.length <= reserve }
  })
}

export function drawWorld(s, catalog, random = Math.random) {
  const pool = supply(s, catalog).filter(w => w.level === activeLevel(s))
  const previous = lastTrial(s)?.demand
  let eligible = pool.filter(w => w.demand !== previous)
  if (!eligible.length) return null
  if (activeLevel(s) === 1 && !s.history.some(t => t.level === 1)) {
    const first = eligible.find(w => w.id === 'u01')
    if (first) return first
  }
  // If one demand occupies more than half the pool we must take it now
  // whenever allowed, or the remaining draws could end on a forced repeat.
  const counts = new Map()
  for (const w of pool) counts.set(w.demand, (counts.get(w.demand) ?? 0) + 1)
  const mandatory = eligible.filter(w => counts.get(w.demand) * 2 > pool.length)
  if (mandatory.length) eligible = mandatory
  const r = random()
  if (!(r >= 0 && r < 1)) throw new RangeError('The random source must return a fraction in [0, 1).')
  return eligible[Math.floor(r * eligible.length)]
}

function draw(s, catalog, random, now) {
  const world = drawWorld(s, catalog, random)
  if (!world) return s
  const trial = {
    id: s.profile + '/trial/' + s.revision, profile: s.profile,
    session: s.session, level: activeLevel(s), fixed: s.fixed,
    worldId: world.id, lawId: world.lawId ?? world.id,
    version: world.version, demand: world.demand, startedAt: now,
    practice: false, draft: null, submission: null,
    pending: false, verdict: null, feedback: null
  }
  return { ...s, trial }
}

function archive(s, reason, now) {
  if (!s.trial) return s
  const entry = {
    ...s.trial, reason, endedAt: now, order: s.history.length,
    reviewOnly: true, practice: !s.trial.verdict, recognised: reason === 'recognise'
  }
  return { ...s, history: [...s.history, entry], trial: null }
}

// The store calls this with the record read inside the transaction. Never
// merge a whole state snapshot supplied by an editor or a different tab.
export function advance(s, action, { catalog = [], random = Math.random, now = Date.now() } = {}) {
  validateProgress(s)
  const t = s.trial
  if (t?.pending) throw new Error('Resolve the sealed submission first.')
  const next = { ...s, revision: s.revision + 1 }
  switch (action.type) {
    case 'start': {
      if (s.session !== null) throw new Error('End the current session first.')
      const fixed = action.fixed === undefined ? null : action.fixed
      if (fixed !== null && !isLevel(fixed)) throw new RangeError('Choose a level from 1 to 10.')
      const session = s.profile + '/session/' + next.revision
      return draw({ ...next, fixed, session }, catalog, random, now)
    }
    case 'end': {
      if (!s.session) return s
      return { ...archive(next, 'end', now), session: null, fixed: null }
    }
    case 'review': {
      const index = s.history.findIndex(h => h.id === action.id)
      if (index < 0 || action.draft === undefined) throw new Error('Choose a recorded investigation to edit.')
      const history = s.history.slice()
      history[index] = { ...history[index], draft: structuredClone(action.draft), reviewedAt: now }
      return { ...next, history }
    }
    case 'next':
    case 'skip':
    case 'recognise': {
      if (!s.session) throw new Error('Choose a session first.')
      if (!t && action.type !== 'next') throw new Error('There is no active investigation.')
      if (t && action.type === 'next' && !t.verdict && !t.practice) {
        throw new Error('Finish the investigation or choose to skip it.')
      }
      return draw(archive(next, action.type, now), catalog, random, now)
    }
  }
  if (!t) throw new Error('There is no active investigation.')
  switch (action.type) {
    case 'save':
      if (action.draft === undefined) throw new TypeError('A draft is required.')
      return { ...next, trial: { ...t, draft: structuredClone(action.draft), feedback: null } }
    case 'assist':
      if (t.verdict || t.practice) return s
      return { ...next, trial: { ...t, practice: true, assistedAt: now } }
    case 'submit': {
      if (t.verdict || t.practice) return s
      if (action.answers === undefined) throw new TypeError('Answers are required.')
      const draft = action.draft === undefined ? t.draft : structuredClone(action.draft)
      const submission = {
        profile: s.profile, session: s.session, trialId: t.id,
        worldId: t.worldId, version: t.version, level: t.level,
        fixed: t.fixed, mode: t.fixed === null ? 'adaptive' : 'fixed',
        revision: next.revision, submittedAt: now,
        answers: structuredClone(action.answers), draft: structuredClone(draft)
      }
      return { ...next, trial: { ...t, draft, pending: true, submission, feedback: null } }
    }
    default:
      throw new TypeError('Unknown fieldbook action.')
  }
}

function evaluate(t, catalog, grade) {
  if (!catalog.some(w => w.id === t.worldId && w.version === t.version)) {
    return { result: 0, reason: 'version', message: 'This version is unavailable. Your work is saved.' }
  }
  try {
    const snapshot = structuredClone(t)
    const outcome = grade(t.worldId, snapshot.submission.answers, snapshot)
    if (validResult(outcome?.result)) return structuredClone(outcome)
  } catch {
    // An internal exception must never be converted to an incorrect answer.
  }
  return { result: 0, reason: 'fault', message: 'This submission could not be judged. Your streak is unchanged.' }
}

export function resolveSubmission(s, { catalog, grade, now = Date.now() }) {
  validateProgress(s)
  const t = s.trial
  if (!t?.pending) return s
  const seal = t.submission
  if (!seal || seal.profile !== s.profile || seal.session !== s.session ||
      seal.trialId !== t.id || seal.revision !== s.revision ||
      seal.worldId !== t.worldId || seal.version !== t.version ||
      seal.level !== activeLevel(s) || seal.fixed !== s.fixed ||
      t.session !== s.session || t.profile !== s.profile || t.level !== seal.level ||
      t.fixed !== seal.fixed || t.verdict || t.practice) {
    throw new Error('The pending record does not match this investigation.')
  }
  const outcome = evaluate(t, catalog, grade)
  const next = { ...s, revision: s.revision + 1 }
  if (outcome.result === 0) {
    // A draft is editable. A broken instrument, ambiguous case or missing
    // version must not cost the player a verdict either.
    const unjudged = { ...seal, feedback: outcome }
    return { ...next, trial: { ...t, feedback: outcome, unjudged, pending: false, submission: null } }
  }
  if (t.fixed !== null) {
    const tally = next.fixedResults[t.level] ?? { right: 0, wrong: 0 }
    const field = outcome.result === 1 ? 'right' : 'wrong'
    next.fixedResults = { ...next.fixedResults, [t.level]: { ...tally, [field]: tally[field] + 1 } }
  }
  const verdict = { ...outcome, resolvedAt: now }
  next.trial = { ...t, pending: false, verdict }
  return applyResult(next, verdict.result)
}
