import { advance, newProfile, resolveSubmission } from './progress.mjs'

// Read and compare the revision under the same IndexedDB write lock as the
// update. Notifications only refresh other views. They never grant a verdict.
const PROFILE = 'profiles'
const ARCHIVE = 'fieldbook'

function error(code, message, extras = {}) {
  return Object.assign(new Error(message), { code }, extras)
}

function openDatabase(factory, name) {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, 1)
    let blocked = false
    request.onupgradeneeded = () => {
      const db = request.result
      db.createObjectStore(PROFILE, { keyPath: 'profile' })
      const records = db.createObjectStore(ARCHIVE, { keyPath: ['profile', 'id'] })
      records.createIndex('profile', 'profile')
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => {
      blocked = true
      reject(error('BLOCKED', 'Close other copies of this game to finish opening the fieldbook.'))
    }
    request.onsuccess = () => {
      if (blocked) request.result.close()
      else resolve(request.result)
    }
  })
}

// Frozen, shared archive entries keep editing cost independent of the size of
// old recordings. The active draft is always a new copy from the transaction.
function freeze(record) {
  if (!record || typeof record !== 'object' || Object.isFrozen(record) || ArrayBuffer.isView(record)) return record
  Object.freeze(record)
  for (const value of Object.values(record)) freeze(value)
  return record
}

function key(s) {
  return [s.profile, s.generation, s.revision, s.session, s.trial?.id, s.trial?.version, s.trial?.worldId]
}

const generation = () => globalThis.crypto?.randomUUID?.() ??
  Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)

function writeTransaction(db) {
  try {
    return db.transaction([PROFILE, ARCHIVE], 'readwrite', { durability: 'strict' })
  } catch (e) {
    if (!(e instanceof TypeError)) throw e
    return db.transaction([PROFILE, ARCHIVE], 'readwrite')
  }
}

export async function openStore({
  catalog, grade, profile = 'local', name = 'model-a-universe',
  indexedDB = globalThis.indexedDB, random = Math.random, now = Date.now
}) {
  if (!indexedDB) throw error('STORAGE', 'Browser storage is unavailable. No session was opened.')
  if (!Array.isArray(catalog) || typeof grade !== 'function') throw new TypeError('A catalog and a synchronous grade function are required.')
  const blank = newProfile(profile)
  const db = await openDatabase(indexedDB, name)
  let closed = false
  let cached = { revision: 0, history: Object.freeze([]) }
  const listeners = new Set()
  let channel
  try {
    channel = new BroadcastChannel(JSON.stringify([name, profile]))
    channel.unref?.()
    channel.onmessage = ({ data }) => {
      if (!closed && data?.profile === profile) for (const fn of listeners) fn(data)
    }
  } catch {
    // Some embedded browsers disable messaging. The database lock and
    // revision checks still make stale writes harmless.
  }

  function close() {
    if (closed) return
    closed = true
    db.close()
    channel?.close()
    listeners.clear()
  }
  db.onversionchange = close

  function transact(token, action) {
    return new Promise((resolve, reject) => {
      if (closed) throw error('CLOSED', 'The fieldbook has been closed.')
      const tx = writeTransaction(db)
      const profiles = tx.objectStore(PROFILE)
      const archive = tx.objectStore(ARCHIVE)
      let state, failed, stale, changed, archiveRevision
      tx.onabort = () => reject(failed || tx.error || error('STORAGE', 'The fieldbook could not be saved.'))
      tx.oncomplete = () => {
        cached = { generation: state.generation, revision: archiveRevision, history: freeze(state.history) }
        freeze(state.trial?.submission)
        freeze(state.trial?.verdict)
        if (changed && !closed) {
          try { channel?.postMessage({ profile, revision: state.revision }) } catch { /* already committed */ }
        }
        if (stale) reject(error('STALE', 'This investigation changed in another view. Use the current version.', { state }))
        else resolve(state)
      }

      function commit(row, history) {
        try {
          if (row.archiveSize !== history.length || row.schema !== 1) {
            throw error('INTEGRITY', 'The fieldbook is incomplete. No progress was changed.')
          }
          const { archiveSize, archiveRevision: savedRevision, ...core } = row
          archiveRevision = savedRevision
          const previous = { ...core, history }
          // A crash can leave a durable submission with no feedback. Settle
          // it before even deciding whether to admit an edit or session end.
          const options = { grade, catalog, random, now: now() }
          const settled = resolveSubmission(previous, options)
          stale = token && key(settled).some((part, i) => part !== token[i])
          state = !action || stale ? settled : advance(settled, action, options)
          // Distinguish recreated databases even if session numbers and
          // timestamps repeat. Existing records adopt an identity in place
          // under the same lock, without advancing their progress revision.
          if (state.revision > 0 && !state.generation) state = {...state, generation: generation()}
          changed = previous !== state
          if (!changed) return
          if (state.history !== history) {
            state.history.forEach((record, i) => {
              if (record !== history[i]) archive.put(record)
            })
            archiveRevision = state.revision
          }
          // The profile stores only the current investigation and a pointer
          // to the revision of its archive, never a second copy of the latter.
          const { history: entries, ...profileRow } = state
          profiles.put({ ...profileRow, archiveRevision, archiveSize: entries.length })
        } catch (e) {
          failed = e
          tx.abort()
        }
      }

      const read = profiles.get(profile)
      read.onsuccess = () => {
        const row = read.result ?? { ...structuredClone(blank), archiveRevision: 0, archiveSize: 0 }
        if (row.generation === cached.generation && row.archiveRevision === cached.revision) return commit(row, cached.history)
        const records = archive.index('profile').getAll(profile)
        records.onsuccess = () => commit(row, records.result.sort((a, b) => a.order - b.order))
      }
    })
  }

  const load = () => transact(null, null)
  async function dispatch(snapshot, command) {
    const action = structuredClone(command)
    const saved = await transact(key(snapshot), action)
    // The first transaction seals the answers. The second one atomically
    // records the outcome and progression. Both commit before feedback.
    if (action.type === 'submit' && saved.trial?.pending) return load()
    return saved
  }
  function subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }
  return { load, dispatch, close, subscribe }
}
