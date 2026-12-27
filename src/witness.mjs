import {domain, isReserved, legal, same} from './physics.mjs'

// A local three-dimensional chamber remains at the site after the measuring
// tool is removed. A tracer is launched from a face, never from the tool.
const radius = 3
const ray = (title, from, velocity) => Object.freeze({
  title, from: Object.freeze(from), velocity: Object.freeze(velocity)
})
export const paths = Object.freeze({
  left:   ray('From the left',       [-3, 0, 0], [ 1, 0, 0]),
  right:  ray('From the right',      [ 3, 0, 0], [-1, 0, 0]),
  near:   ray('From the near side',  [ 0, 0, 3], [ 0, 0,-1]),
  far:    ray('From the far side',   [ 0, 0,-3], [ 0, 0, 1]),
  edge:   ray('From the left · low and off centre', [-3,-1, 1], [1, 0, 0]),
  high:   ray('From the left · high',               [-3, 2, 0], [1, 0, 0]),
  wide:   ray('From the left · wide',               [-3, 0, 2], [1, 0, 0])
})

// Two independent branches share the world's physical law. A recording can
// be rebuilt from its setup, even if the original display is disconnected.
// No observed or predicted bit, presentation setting or world ID enters here.
export function settle(w, v) {
  if (w?.level !== 7 || !legal(w, v) || ![...v].every(Number.isInteger)) {
    throw new RangeError('Choose a legal Level 7 placement.')
  }
  const [turn] = w.rule(...v)
  if (![false, true, 0, 1].includes(turn)) throw new Error('The chamber has no settled orientation.')
  // The hinge locks in one of two positions. Only the local geometry persists.
  return Object.freeze({normal: Object.freeze([1, 0, turn ? -1 : 1]), height: 1, depth: 1})
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const move = (p, v, t) => p.map((x, i) => x + t * v[i])
const flight = (p, v) => Math.min(...v.map((u, i) =>
  u === 0 ? Infinity : (Math.sign(u) * radius - p[i]) / u))

// Ray/plane intersection, clipping to a finite vane and specular reflection.
// A miss reaches the opposite wall. A hit leaves the plane, so a second
// collision with this one flat surface is impossible.
export function launch(chamber, path) {
  if (typeof path !== 'string' || !Object.hasOwn(paths, path)) throw new RangeError('Choose a launch path.')
  const {from, velocity} = paths[path]
  const {normal, height, depth} = chamber
  const projection = dot(velocity, normal)
  const t = -dot(from, normal) / projection
  const contact = move(from, velocity, t)
  const points = [from.slice()]
  let direction = velocity
  if (t > 0 && t < flight(from, velocity) &&
      Math.abs(contact[1]) <= height && Math.abs(contact[2]) <= depth) {
    points.push(contact)
    direction = move(velocity, normal, -2 * projection / dot(normal, normal))
  }
  const last = points.at(-1)
  const end = move(last, direction, flight(last, direction))
  points.push(end)
  const port = end[0] === -radius ? 'left' : end[0] === radius ? 'right' :
    end[2] === -radius ? 'far' : 'near'
  return {points, port}
}

function source(w, d, i) {
  if (w?.level !== 7 || d?.worldId !== w.id || d.version !== w.version ||
      !Array.isArray(d.events) || !Number.isInteger(i) || i < 0) return null
  const e = d.events[i]
  if (!e?.outcome || !Number.isFinite(e.at) || !['opening', 'sample', 'reveal'].includes(e.kind) ||
      !legal(w, e.v) || ![...e.v].every(Number.isInteger) || isReserved(w, e.v)) return null
  if ((i === 0) !== (e.kind === 'opening') || (!i && !same(e.v, w.opening))) return null
  if (e.kind === 'reveal') {
    const lock = d.events[i - 1]
    if (lock?.kind !== 'seal' || e.index !== i - 1 || !same(e.v, lock.v) || e.at <= lock.at) return null
  }
  return e
}

// This action is available only on an already observed, unreserved fork.
// The experiment log contains the path actually taken, never the hinge normal.
export function recordWitness(w, d, event, path = 'left', at = Date.now()) {
  const e = source(w, d, event)
  if (!e || d.events.at(-1).kind === 'seal') throw new Error('Reveal a recording before sending a tracer.')
  if (!Number.isFinite(at)) throw new RangeError('A launch needs a time.')
  const track = launch(settle(w, e.v), path)
  const log = d.witnesses ??= []
  const prior = log.find(r => r.event === event && r.path === path)
  if (prior) return {...prior, ...track}
  at = Math.max(at, d.events.at(-1).at + 1, (log.at(-1)?.at ?? e.at) + 1)
  const record = {event, path, at, v: e.v.slice(), ...track}
  log.push(record)
  return record
}

// Reconstruct every physical trajectory from its independent setup. The
// ordinary inquiry verifier separately replays and validates the event log.
export function hasWitness(w, d) {
  if (w.level !== 7) return true
  const log = d?.witnesses
  if (!Array.isArray(log) || log.length < 2 || log.length > domain(w).length * Object.keys(paths).length) return false
  const groups = new Map(), used = new Set()
  let contrast = false, last = -Infinity
  for (const r of log) {
    const e = source(w, d, r?.event)
    if (!e || typeof r.path !== 'string' || !Object.hasOwn(paths, r.path) ||
        !Array.isArray(r.v) || !same(e.v, r.v) || !Number.isFinite(r.at) ||
        r.at <= last || r.at <= e.at) return false
    last = r.at
    const id = r.event + '/' + r.path
    if (used.has(id)) return false
    used.add(id)
    const {points, port} = launch(settle(w, e.v), r.path)
    if (r.port !== port || !Array.isArray(r.points) || r.points.length !== points.length ||
        points.some((point, i) => !Array.isArray(r.points[i]) || !same(point, r.points[i]))) return false
    const key = r.v.slice(0, 3).join(',') + '/' + r.path
    if (!groups.has(key)) groups.set(key, {measured: new Set()})
    const group = groups.get(key)
    if (r.v[3] === 0) group.untouched = port
    else group.measured.add(port)
    if (group.untouched && [...group.measured].some(p => p !== group.untouched)) contrast = true
  }
  return contrast
}
