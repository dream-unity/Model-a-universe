import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../src/catalog.mjs'
import {domain, isReserved, key, same, shifted, simulate, space, trace} from '../src/physics.mjs'
import {createAudio, duration, impact, schedule, sealAt} from '../src/signal.mjs'

// This decoder knows the listening guide and clock, never the law, placement
// or answer. Its only observation is a list of mono onset times in whole ms.
const witnessAt = .91
const rates = [1, .5, .25]
function listen({sense, history, shield, level}, times, rate, setupOnly = false) {
  const slots = []
  if (sense === 'sound') {
    for (const at of [.02, .156, .292, .428].slice(0, history ? 4 : 3)) slots.push([at, 'input'])
  } else if (sense === 'combined') slots.push([.22, 'input'])
  if (!setupOnly) {
    if (sense !== 'sight') {
      slots.push([impact, 'event'])
      if (shield) slots.push([sealAt, 'event'])
    }
    if (level === 7) slots.push([witnessAt, 'marks'])
  }

  const ms = at => Math.round(at * duration / rate)
  const decoded = {input: [], event: [], marks: 0}
  let next = 0
  for (const [i, [start, type]] of slots.entries()) {
    const end = ms(slots[i + 1]?.[0] ?? 1)
    const first = next
    assert.equal(times[first], ms(start), 'Missing or mistimed ' + type)
    while (next < times.length && times[next] < end) next++
    const count = next - first
    const short = count > 1 && times[first + 1] - times[first] < ms(.027)
    for (let j = first + 1; j < next; j++) {
      const spacing = times[j] - times[j - 1]
      assert.ok(Math.abs(spacing - ms(short ? .015 : .039)) <= 1, 'Irregular pulse spacing')
    }
    if (type === 'input') {
      assert.ok(count <= 3)
      decoded.input.push(short ? 1 - count : count - 1)
    } else if (type === 'event') {
      assert.ok(!short && count <= 2)
      decoded.event.push(count - 1)
    } else {
      assert.ok(count === 1 || count === 3)
      decoded.marks = count
    }
  }
  assert.equal(next, times.length, 'Unexpected pulse outside the listening guide')
  return decoded
}

function mono(events, rate) {
  return events.map(({at}) => Math.round(at * duration / rate))
}

test('Every real placement has a repeatable projection and equivalent raw and mono evidence', t => {
  const counts = {sight: 0, sound: 0, combined: 0}
  let guards = 0
  for (const w of catalog) {
    assert.ok(Object.hasOwn(counts, w.sense))
    const sight = w.sense === 'sight'
    for (const v of domain(w)) {
      counts[w.sense]++
      const tag = w.id + ' at ' + key(v)
      const outcome = simulate(w, v)
      const events = schedule(w, v, outcome)
      const input = w.sense === 'sound' ? v.slice(0, w.history ? 4 : 3) : sight ? [] : [v[3]]
      const event = sight ? [] : w.shield ? [outcome.result, outcome.guard] : [outcome.result]
      const marks = w.level === 7 ? 1 + 2 * outcome.result : 0
      const raw = trace(w, v)
      assert.deepEqual(raw, {
        frame: w.sense === 'sound' ? null : v.slice(0, 3),
        setting: sight ? v[3] : null,
        streams: input.map((x, slot) => ({slot, side: Math.sign(x), count: Math.abs(x) + 1})),
        change: sight ? outcome.result : null,
        seal: sight ? outcome.guard : null,
        echo: event, witness: marks ? {before: 0, after: marks} : null
      }, tag)
      assert.deepEqual(events, schedule(w, v.slice(), simulate(w, v.slice())), tag)
      assert.deepEqual(raw, trace(w, v.slice(), outcome), tag)
      const setup = schedule(w, v, null)
      assert.deepEqual(schedule(w, v, {result: null, guard: null}), setup, tag)
      assert.deepEqual(events.filter(hit => hit.at < impact), setup, tag)
      // The player can listen to one measurement at a time. Verify its
      // routing separately, without sending the channel labels to listen().
      assert.deepEqual(setup.map(hit => hit.channel),
        input.flatMap((x, i) => Array(Math.abs(x) + 1).fill(w.sense === 'combined' ? 3 : i)), tag)
      assert.deepEqual(events.slice(setup.length).map(hit => hit.channel),
        [...event.flatMap((x, i) => Array(x + 1).fill(4 + i)), ...Array(marks).fill(6)], tag)
      assert.deepEqual(listen(w, mono(setup, 1), 1, true), {input, event: [], marks: 0}, tag)
      if (w.shield && !sight) guards++
      for (const rate of rates) {
        const heard = listen(w, mono(events, rate), rate)
        assert.deepEqual(heard, {input, event, marks}, tag)
        const xyz = raw.frame ?? heard.input.slice(0, 3)
        const h = !w.history ? 0 : raw.setting ?? heard.input.at(-1)
        assert.deepEqual([...xyz, h], v, tag)
        assert.deepEqual({
          result: raw.change ?? heard.event[0],
          guard: raw.seal ?? heard.event[1] ?? null
        }, outcome, tag)
      }
    }
  }
  assert.ok(Object.values(counts).every(n => n > 0) && guards > 0)
  t.diagnostic(JSON.stringify({...counts, audibleGuards: guards, rates}))
})

test('Every Level 7 tool leaves a delayed witness, including in sight-led worlds', t => {
  assert.ok(impact < sealAt && sealAt < witnessAt)
  let checked = 0
  for (const w of catalog.filter(w => w.level === 7)) {
    const accessible = new Set()
    for (const v of domain(w)) {
      const tag = w.id + ' at ' + key(v)
      const out = simulate(w, v)
      const events = schedule(w, v, out)
      const after = events.filter(hit => hit.channel === 6)
      assert.equal(after.length, out.result ? 3 : 1, tag)
      assert.equal(after[0].at, witnessAt, tag)
      assert.deepEqual(events.filter(hit => hit.at >= witnessAt), after, tag)
      assert.ok(after.at(-1).at < 1, tag)
      assert.ok(events.every(hit => hit.channel === 6 || hit.at < witnessAt), tag)
      if (!isReserved(w, v)) accessible.add(after.length)
      checked++
    }
    assert.deepEqual(accessible, new Set([1, 3]), w.id)
  }
  assert.ok(checked > 0)
  t.diagnostic(checked + ' complete post-tool traces')
})

const picture = ({frame, setting, change, seal}) => ({frame, setting, change, seal})
const audio = (w, v, out) => JSON.stringify(schedule(w, v, out))
const unreserved = (w, v) => !isReserved(w, v)

// Shift the registration by one site on a whole five-site line for all three
// preparations. This is a bijection fixing the opening and every withheld site.
function registration(w, available) {
  for (const v of available) {
    for (let i = 0; i < 3; i++) {
      const onLine = p => p.slice(0, 3).every((n, j) => j === i || n === v[j])
      if (onLine(w.opening)) continue
      const next = p => shifted(p, i, space[(space.indexOf(p[i]) + 1) % space.length])
      const q = next(v)
      if (simulate(w, v).result === simulate(w, q).result) continue
      if (w.hidden.some(onLine)) continue
      return {v, q, map: p => onLine(p) ? next(p) : p}
    }
  }
  throw Error('Missing a spatial contrast for ' + w.id)
}

test('Each combined investigation has a rival for each missing stream and accessible separating tests', t => {
  let worlds = 0, recordings = 0
  for (const w of catalog.filter(w => w.sense === 'combined')) {
    const available = domain(w).filter(v => unreserved(w, v))
    const frozen = v => shifted(v, 3, w.opening[3])
    const {v, q, map} = registration(w, available)
    assert.ok(same(frozen(w.opening), w.opening) && same(map(w.opening), w.opening))
    const displaced = available.map(map)
    assert.deepEqual(new Set(displaced.map(key)), new Set(available.map(key)), w.id)
    const heard = [], rival = []
    let difference
    for (const p of available) {
      const actual = simulate(w, p)
      const staticOutcome = simulate(w, frozen(p))
      const shiftedOutcome = simulate(w, map(p))
      // No sound. A model that ignores H yields the identical visual record.
      assert.deepEqual(picture(trace(w, p, staticOutcome)), picture(trace(w, p, actual)), w.id)
      if (unreserved(w, frozen(p)) && staticOutcome.result !== actual.result) difference = p
      // No picture. All sound groups, their multiplicities, timbres and pan
      // survive a consistent reassignment of the unseen spatial coordinates.
      heard.push(audio(w, p, actual))
      rival.push(audio(w, p, shiftedOutcome))
      assert.equal(audio(w, p, shiftedOutcome), audio(w, map(p), shiftedOutcome), w.id)
    }
    assert.deepEqual(heard.sort(), rival.sort(), w.id)
    assert.ok(difference, 'No accessible H contrast for ' + w.id)
    const original = frozen(difference)
    assert.deepEqual(picture(trace(w, original)), picture(trace(w, difference)), w.id)
    assert.notEqual(simulate(w, original).result, simulate(w, difference).result, w.id)
    assert.notEqual(audio(w, original, simulate(w, original)), audio(w, difference, simulate(w, difference)), w.id)
    assert.deepEqual(schedule(w, v, null), schedule(w, q, null), w.id)
    assert.notDeepEqual(picture(trace(w, v)), picture(trace(w, q)), w.id)
    assert.notEqual(simulate(w, v).result, simulate(w, q).result, w.id)
    assert.notEqual(audio(w, v, simulate(w, v)), audio(w, q, simulate(w, q)), w.id)
    if (process.env.MAU_CONTRASTS) t.diagnostic([w.id, key(original), key(difference), key(v), key(q)].join(' | '))
    recordings += available.length
    worlds++
  }
  assert.ok(worlds > 0)
  t.diagnostic(worlds + ' combined worlds, ' + recordings + ' accessible recordings per rival')
})

test('The audio adapter seeks, cancels, detects interruptions and refuses unavailable or muted starts', async t => {
  // Exercise the actual buffer synthesis, cancellation and scheduling adapter.
  // This controllable clock deliberately has no stereo panner or audio device.
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'AudioContext')
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'AudioContext', prior)
    else delete globalThis.AudioContext
  })
  let context, blocked = true
  const sources = []
  globalThis.AudioContext = class {
    constructor() {
      if (blocked) throw Error('Audio unavailable')
      context = this
      this.currentTime = 42
      this.sampleRate = 48000
      this.state = 'suspended'
    }
    resume() { this.state = 'running' }
    close() { this.state = 'closed' }
    createGain() { return {gain: {}, connect() {}} }
    createBuffer(channels, length) {
      assert.equal(channels, 1)
      const samples = new Float32Array(length)
      return {getChannelData: () => samples}
    }
    createBufferSource() {
      return {
        connect() {},
        start(at) {
          this.at = at
          const samples = this.buffer.getChannelData(0)
          assert.ok(samples.every(Number.isFinite) && samples.some(x => x !== 0))
          sources.push(this)
        },
        stop() { this.stopped = true },
        disconnect() { this.disconnected = true }
      }
    }
  }
  const sound = createAudio()
  const w = catalog.find(world => world.sense === 'sound' && world.shield)
  const v = [-2, 0, 2, 1]
  const hits = schedule(w, v, simulate(w, v))
  assert.equal(sound.ready(), false)
  assert.equal(sound.start(hits, 0, 1), null)
  assert.equal(await sound.enable(), false)
  assert.equal(sound.start(hits, 0, 1), null)
  assert.equal(sources.length, 0)
  blocked = false
  assert.equal(await sound.enable(), true)
  assert.equal(sound.ready(), true)
  for (const rate of rates) {
    for (const position of [0, .35, impact, sealAt]) {
      const start = sources.length
      const cursor = sound.start(hits, position, rate)
      assert.ok(sources.slice(0, start).every(source => source.stopped && source.disconnected))
      const active = sources.slice(start)
      const expected = hits.filter(hit => hit.at >= position)
      assert.equal(active.length, expected.length)
      for (const [i, source] of active.entries()) {
        context.currentTime = source.at
        assert.ok(Math.abs(cursor() - expected[i].at) < 1e-10, 'Cursor drift at ' + rate)
      }
      context.state = 'suspended'
      assert.equal(cursor(), null)
      assert.equal(sound.ready(), false)
      assert.equal(await sound.enable(), true)
    }
  }
  sound.volume(0)
  assert.equal(sound.ready(), false)
  assert.equal(sound.start(hits, 0, 1), null)
  assert.ok(sources.every(source => source.stopped && source.disconnected))
  sound.volume(.5)
  assert.equal(sound.ready(), true)
  await sound.close()
  assert.equal(sound.ready(), false)
})
