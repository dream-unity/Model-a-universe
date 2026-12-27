import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../src/catalog.mjs'
import {domain, isReserved, same, shifted, simulate} from '../src/physics.mjs'
import {fresh, observe} from '../src/inquiry.mjs'
import {paths, settle, launch, recordWitness, hasWitness} from '../src/witness.mjs'
import {witnessButton} from '../src/witness-view.mjs'

const worlds = catalog.filter(w => w.level === 7)
const unmeasured = v => shifted(v, 3, 0)
const contrasts = w => domain(w).filter(v =>
  v[3] !== 0 && !isReserved(w, v) && !isReserved(w, unmeasured(v)) &&
  simulate(w, v).result !== simulate(w, unmeasured(v)).result)
function experiment(w) {
  const d = fresh(w, 1)
  const v = contrasts(w)[0]
  const indexes = [unmeasured(v), v].map(point => {
    d.v = point.slice()
    observe(w, d, d.events.length + 1)
    return d.events.findIndex(e => same(e.v, point))
  })
  return {d, indexes}
}

test('Every chamber persists without the instrument and obeys reversible 3D reflections', t => {
  const ends = {
    left: ['far', 'near'], right: ['near', 'far'],
    near: ['right', 'left'], far: ['left', 'right'],
    edge: ['far', 'near'], high: ['right', 'right'], wide: ['right', 'right']
  }
  let flights = 0
  assert.ok(worlds.length >= 10)
  for (const w of worlds) {
    for (const v of domain(w)) {
      const setup = { ...w }
      const chamber = settle(setup, v)
      const {result} = simulate(w, v)
      setup.rule = () => { throw new Error('A post-tool flight consulted the original law.') }
      assert.ok(Object.isFrozen(chamber) && Object.isFrozen(chamber.normal))
      for (const [path, {from}] of Object.entries(paths)) {
        const flight = launch(chamber, path)
        const {points, port} = flight
        assert.deepEqual(points[0], from)
        assert.equal(port, ends[path][result], w.id + ' ' + path + ' at ' + v)
        assert.equal(points.length, ['high', 'wide'].includes(path) ? 2 : 3)
        assert.ok(points.every(p => p.every(x => Number.isInteger(x) && Math.abs(x) <= 3)))
        let distance = 0
        for (let i = 1; i < points.length; i++) {
          const delta = points[i].map((x, j) => x - points[i - 1][j])
          assert.equal(delta.filter(Boolean).length, 1)
          distance += Math.hypot(...delta)
        }
        assert.equal(distance, 6)
        if (points.length === 3) {
          const [x, y, z] = points[1]
          assert.equal(x, z * (result ? 1 : -1) || 0)
          assert.ok(Math.abs(y) <= 1 && Math.abs(z) <= 1)
        }
        if (['left', 'right', 'near', 'far'].includes(path)) {
          const reverse = launch(chamber, port)
          assert.equal(reverse.port, path)
          assert.deepEqual(reverse.points, points.slice().reverse())
        }
        assert.deepEqual(launch(chamber, path), flight)
        flights++
      }
    }
  }
  t.diagnostic(flights + ' legal trajectories after the tool is disconnected')
})

test('A display-only disturbance cannot explain a matched downstream intervention in either direction', t => {
  let pairs = 0, decisive = 0
  for (const w of worlds) {
    const signs = new Set()
    for (const v of domain(w)) {
      const control = unmeasured(v)
      if (v[3] === 0 || isReserved(w, v) || isReserved(w, control)) continue
      pairs++
      const changed = simulate(w, v).result !== simulate(w, control).result
      // The rival can reproduce every ordinary display and sound by
      // changing the readout, while leaving the material in its passive state.
      const displayOnly = settle(w, control)
      const actual = settle(w, v)
      for (const path of Object.keys(paths)) {
        const trial = launch(actual, path), rival = launch(displayOnly, path)
        const miss = path === 'high' || path === 'wide'
        assert.equal(trial.port !== rival.port, changed && !miss)
        if (!changed || miss) assert.deepEqual(trial.points, rival.points)
      }
      if (changed) { signs.add(v[3]); decisive++ }
    }
    assert.deepEqual(signs, new Set([-1, 1]), w.id)
  }
  t.diagnostic(decisive + ' accessible changes across ' + pairs + ' paired preparations')
})

test('Only a matched route with a different arrival establishes the contrast', () => {
  for (const w of worlds) {
    const {d, indexes: [i, j]} = experiment(w)
    const events = structuredClone(d.events)
    assert.ok(witnessButton(w, d).includes('data-do="witness"'))
    assert.equal(hasWitness(w, d), false)
    recordWitness(w, d, i, 'high', 10)
    recordWitness(w, d, j, 'high', 11)
    assert.equal(hasWitness(w, d), false)
    const before = recordWitness(w, d, i, 'left', 12)
    recordWitness(w, d, j, 'near', 13)
    assert.equal(hasWitness(w, d), false)
    const after = recordWitness(w, d, j, 'left', 14)
    assert.notEqual(before.port, after.port)
    assert.equal(hasWitness(w, d), true)
    assert.deepEqual(recordWitness(w, d, j, 'left', 15), after)
    assert.equal(d.witnesses.length, 5)
    assert.deepEqual(d.events, events)
    assert.equal(hasWitness(w, JSON.parse(JSON.stringify(d))), true)
    const fork = structuredClone(d)
    delete fork.witnesses
    // Distort only the instrument reading. The tracer never reads it.
    fork.events[j].outcome.result ^= 1
    const second = recordWitness(w, fork, j, 'left', 14)
    assert.deepEqual(second, after)
    recordWitness(w, fork, i, 'left', 15)
    assert.equal(hasWitness(w, fork), true)
    // Reverse recording order is legal. The separate inquiry verifier
    // remains responsible for validating the original instrument readings.
  }
})

test('No pre-reveal measurements, held-out site queries, invented trajectories or substituted editions', () => {
  const w = worlds[0]
  const {d, indexes: [i, j]} = experiment(w)
  assert.throws(() => settle(w, [3, 0, 0, 0]))
  assert.throws(() => settle(w, [0, 0, 0, 2]))
  assert.throws(() => settle(catalog[0], catalog[0].opening))
  assert.equal(witnessButton(catalog[0], fresh(catalog[0])), '')
  assert.equal(hasWitness(catalog[0], fresh(catalog[0])), true)
  for (const path of ['other', 'constructor', '__proto__', ['left']]) {
    assert.throws(() => recordWitness(w, d, i, path))
  }
  assert.throws(() => recordWitness(w, d, 12345))
  assert.throws(() => recordWitness(w, d, i, 'right', NaN))
  d.events.push({kind: 'seal', v: d.v, at: 6})
  assert.throws(() => recordWitness(w, d, i))
  assert.throws(() => recordWitness(w, d, d.events.length - 1))
  assert.match(witnessButton(w, d), /disabled/)
  d.events.pop()
  d.events.push({kind: 'sample', v: w.hidden[0], at: 7, outcome: {result: 1, guard: null}})
  assert.throws(() => recordWitness(w, d, d.events.length - 1))
  d.events.pop()
  assert.equal(d.witnesses, undefined)
  recordWitness(w, d, i, 'edge', 10)
  recordWitness(w, d, j, 'edge', 11)
  assert.ok(hasWitness(w, d))
  for (const damage of [
    x => x.version++,
    x => x.worldId = 'another world',
    x => x.witnesses[0].event = j,
    x => x.witnesses[0].at = 11,
    x => x.witnesses[0].path = 'left',
    x => x.witnesses[0].v[3] = 1,
    x => x.witnesses[0].port = 'other',
    x => x.witnesses[0].points[1][1]++,
    x => x.witnesses[0].points.pop(),
    x => x.witnesses.push({...x.witnesses[0], at: 12}),
    x => x.events[i].v = w.hidden[0],
    x => delete x.events[j].outcome
  ]) {
    const changed = structuredClone(d)
    damage(changed)
    assert.equal(hasWitness(w, changed), false, String(damage))
  }
})
