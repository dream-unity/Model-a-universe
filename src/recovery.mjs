// Synchronous handoff for a reload before IndexedDB opens the transaction.
// Only store.dispatch can commit a draft, seal a submission or award credit.
const prefix = profile => 'mau.pending.v2.' + JSON.stringify(profile) + '.'
const noop = () => {}
const unique = () => globalThis.crypto?.randomUUID?.() ??
  Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
const positive = n => Number.isSafeInteger(n) && n > 0
const object = x => x && typeof x === 'object' && !Array.isArray(x)

function identity(t) {
  return t && [t.id, t.session, t.startedAt, t.worldId, t.lawId, t.version,
    t.level, t.fixed, t.practice, t.verdict?.result, t.submission?.revision]
}

// Reviews are attached to a particular archive record, even when the player
// has no open session. An edit also belongs to the current live timeline.
function target(s, command) {
  if (!['save', 'review', 'submit'].includes(command?.type)) return null
  const review = command.type === 'review'
  const entry = review ? s.history.find(t => t.id === command.id) : s.trial
  if (!entry || entry.pending || (command.id !== undefined && command.id !== entry.id)) return null
  const matches = d => object(d) &&
    (d.worldId === undefined || d.worldId === entry.worldId) &&
    (d.version === undefined || d.version === entry.version)
  if (command.type === 'submit') {
    if (entry.verdict || entry.practice || !matches(command.answers) ||
        (command.draft !== undefined && !matches(command.draft))) return null
  } else if (!matches(command.draft)) return null
  return {
    scope: JSON.stringify([s.profile, s.generation, s.session, s.fixed, identity(s.trial),
      review ? identity(entry) : null]),
    last: entry.draft?.lastEdit
  }
}

// The first queued edit follows revision R. A reload can compress several
// such edits into one write, so retain the origin and actual commit revision
// of that write. A later edit elsewhere leaves the marker out of date.
function marker(t, actual) {
  const predicted = t.revision + (t.serial - t.first) + 1
  const mark = {writer: t.writer, serial: t.serial, revision: actual ?? predicted}
  if (mark.revision !== predicted) mark.compactedFrom = t.revision - t.first
  return mark
}

function nextSerial(t, target, revision) {
  if (!target || t.scope !== target.scope) return null
  const k = revision - t.revision
  if (k === 0) return t.first
  const last = target.last
  if (k < 0 || last?.writer !== t.writer || last.revision !== revision ||
      !positive(last.serial) || last.serial > t.serial) return null
  const expected = t.first + k - 1
  const packed = last.serial > expected && last.compactedFrom === t.revision - t.first
  return last.serial === expected || packed ? last.serial + 1 : null
}

function removeIfCurrent(storage, key, text) {
  try {
    if (storage.getItem(key) === text) storage.removeItem(key)
  } catch { /* IndexedDB is still authoritative. */ }
}

function validTicket(t) {
  return object(t) && typeof t.writer === 'string' && t.writer &&
    positive(t.first) && positive(t.serial) && t.first <= t.serial &&
    positive(t.revision) && Number.isFinite(t.at) && typeof t.scope === 'string' &&
    (t.command?.type === 'submit' ||
      (['save', 'review'].includes(t.command?.type) &&
       t.command.draft?.lastEdit?.writer === t.writer &&
       t.command.draft.lastEdit.serial === t.serial &&
       t.command.draft.lastEdit.revision === marker(t).revision))
}

export function createJournal(areas = globalThis) {
  const writer = unique()
  let serial = 0, previous, timestamp = 0
  function before(state, command) {
    const dest = target(state, command)
    if (!dest) { previous = null; return noop }
    const final = command.type === 'submit'
    const first = previous && nextSerial(previous, dest, state.revision)
    serial++
    const header = {writer, serial, first: first ?? serial, scope: dest.scope, revision: state.revision}
    previous = final ? null : header
    try {
      if (!final) command.draft = {...command.draft, lastEdit: marker(header)}
      timestamp = Math.max(timestamp, Date.now())
      const text = JSON.stringify({...header, at: timestamp, command})
      // Separate immutable final keys prevent an old acknowledgement from
      // removing another submission. Only the newest full draft is needed.
      const key = prefix(state.profile) + (final ? 'submit.' + writer + '.' + serial : 'draft')
      const choices = final ? ['localStorage', 'sessionStorage'] : ['sessionStorage']
      for (const name of choices) {
        try {
          const storage = areas[name]
          storage.setItem(key, text)
          return () => removeIfCurrent(storage, key, text)
        } catch { /* A blocked or full area can still have a usable fallback. */ }
      }
    } catch { /* The main transaction can still commit without a handoff. */ }
    return noop
  }

  async function recover(store, state) {
    const all = []
    const owner = prefix(state.profile)
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const storage = areas[name]
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i)
          if (!key?.startsWith(owner)) continue
          const text = storage.getItem(key)
          let t
          try { t = JSON.parse(text) } catch { continue }
          if (!validTicket(t)) continue
          const final = t.command.type === 'submit'
          if (final ? key !== owner + 'submit.' + t.writer + '.' + t.serial :
              name !== 'sessionStorage' || key !== owner + 'draft') continue
          all.push({storage, key, text, t, final})
        }
      } catch { /* Some browsers allow IndexedDB but disable Web Storage. */ }
    }
    all.sort((a, b) => Number(b.final) - Number(a.final) ||
      a.t.at - b.t.at || a.t.writer.localeCompare(b.t.writer) || a.t.serial - b.t.serial)
    for (const {storage, key, text, t, final} of all) {
      for (;;) {
        const next = nextSerial(t, target(state, t.command), state.revision)
        if (next === null || next > t.serial) break
        try { if (storage.getItem(key) !== text) break } catch { break }
        try {
          if (!final) t.command.draft.lastEdit = marker(t, state.revision + 1)
          state = await store.dispatch(state, t.command)
          break
        } catch (error) {
          if (error.code !== 'STALE' || !error.state) throw error
          // A request from the unloading page may have won the lock since
          // load(). Retry only on a strictly advancing, proven queue prefix.
          const prior = state
          state = error.state
          if (state.revision <= prior.revision) break
        }
      }
      removeIfCurrent(storage, key, text)
    }
    // A different page can acknowledge the ticket between scanning and
    // dispatch. Return the authoritative state even in that case.
    return all.length ? store.load() : state
  }
  return {before, recover}
}
