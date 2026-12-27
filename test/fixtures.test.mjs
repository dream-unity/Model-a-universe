import test from 'node:test'
import assert from 'node:assert/strict'
import {
  replay, layer, threads, garden, choir, lattice, orchard,
  pearlDepth, room, buds, voice, weight, sameOrganism
} from '../lab/fixtures.mjs'

const pairs = values => values.flatMap((a,i) => values.slice(i+1).map(b => [a,b]))
const distance = (a,b) => Math.hypot(...a.map((n,i) => n-b[i]))
const near = (a,b) => Math.abs(a-b)<1e-10
const positions = Array.from({length:9}, (_,i) => [i%3,Math.floor(i/3),2])

test('§08 • every legal non-obstructing two-pearl plan holds both at depth 2', () => {
  const sites = Array.from({length:32},(_,i) => [i%4,Math.floor(i/4)%4,Math.floor(i/16)])
  for (const pearls of pairs(positions)) {
    const plans = layer.plans(pearls)
    assert.equal(plans.length,7)
    for (const p of sites) {
      const [x,y,z] = p
      const legal = x<3 && y<3 && z===1 && pearls.every(q => q[0] !== x || q[1] !== y)
      assert.equal(layer.preserves(pearls,p),legal)
      assert.equal(plans.some(q => distance(p,q) === 0),legal)
    }
  }
  const [setup,changed,observed] = replay(layer,[['place',[3,2,1]],['chime']],{pearls:[[2,0,2]]})
  assert.equal(setup.outlines.length,3)
  assert.deepEqual(changed.shard,observed.shard)
  assert.deepEqual(observed.pearls,[[2,0,1]])
  assert.equal(observed.outlines.length,2)
  assert.throws(() => layer.reset({pearls:[[1,1,2],[1,1,2]]}),/distinct/)
  assert.throws(() => replay(layer,[['chime'],['chime']]),/Reset/)
  assert.throws(() => pearlDepth([0,1,2]),/depth/)
})

test('§19 • a pearl can cross a room, never an open seam or a tangent', () => {
  const sequence = [['film'],['put',0],['take',1],['open'],['move',[2,0,2]],['seal']]
  const [empty,inspected,full,again,open,,lifted] = replay(threads,sequence)
  assert.deepEqual(inspected,again)
  assert.equal(empty.film,null)
  assert.deepEqual(inspected.film,[[1,0,0]])
  assert.ok(full.filled && !open.shared && !lifted.shared)
  assert.equal(replay(threads,[['film']],{centre:[0,0,0]})[1].film.length,2)
  assert.throws(() => replay(threads,[['put',1],['open']]),/empty/)
  assert.throws(() => replay(threads,[['move',[0,0,0]]]),/Open/)
  assert.throws(() => replay(threads,[['put',0]],{centre:[0,0,0]}),/No shared/)
  assert.throws(() => room([1,0,0]),/touch/)
  assert.throws(() => room([0,0,1]),/Grazing/)
  assert.throws(() => threads.reset({centre:[2,0,0],normal:[0,0,1]}),/touch/)
  assert.equal(threads.observe(threads.reset({centre:[0,0,0],normal:[0,0,1]})).shared,false)
})

// Cut the LARGE circle with the SMALL disc, the reciprocal measurement.
function reversePassage([x,y,z],[a,b,c]) {
  const norm = Math.hypot(a,b), d = (a*x+b*y+c*z)/norm
  if (Math.abs(d) >= 2) return false
  const length = Math.sqrt(4-d*d)
  const inside = t => distance([x,y,z],[(d*a-t*b)/norm,(d*b+t*a)/norm,0]) < 1
  return inside(length) !== inside(-length)
}
test('§19 • 500 rotations and offsets agree with reciprocal film inspection', () => {
  let count = 0, rooms = 0
  for (const normal of [[0,1,0],[1,0,0],[2,3,4],[-4,8,-1]]) {
    for (const x of [-2.12,-1.65,0.08,1.58,2.11]) for (const y of [-1.59,-0.28,0.27,1.55,2.8]) {
      for (const z of [-1.3,-0.48,0.01,0.79,1.7]) {
        const centre = [x,y,z]
        const shared = threads.observe(threads.reset({centre,normal})).shared
        assert.equal(shared,reversePassage(centre,normal))
        count++
        if (shared) rooms++
      }
    }
  }
  assert.equal(count,500)
  assert.ok(rooms>20 && rooms<480)
})

test('§20 • projections hide memory and location independently, listening is passive', () => {
  const initial = garden.reset(), touched = garden.act(initial,[0]), moved = garden.act(initial,[0,4])
  const frame = garden.observe(initial)
  assert.deepEqual(frame.sight,garden.observe(touched).sight)
  assert.equal(frame.sound,garden.observe(moved).sound)
  assert.deepEqual(garden.listen(touched,1),{pan:0,timbre:'rustle'})
  assert.deepEqual(garden.listen(touched,2),{pan:0,timbre:'click'})
  assert.deepEqual(garden.observe(initial),frame)
  assert.equal(garden.observe(touched).sound,'rrcc')
  assert.equal(garden.observe(garden.act(moved,[0])).sound,'rcrc')
  assert.throws(() => buds([[0,1]]),/vacant/)
  assert.throws(() => buds([[1,8]]),/site/)
  assert.throws(() => buds([[4]]),/bud/)
})

test('§20 • all 26,880 states and 537,600 actions match a four-memory machine', () => {
  // Classify using integer tenths, independently of the floating-point masks.
  const region = [[0,0,20],[0,0,-20],[0,0,0],[40,0,0],[10,0,0],[-10,0,0],[0,0,-17],[0,60,0]]
    .map(([x,y,z]) => Number(x*x+y*y+z*z<900) + 2*Number(x*x+y*y+25*z*z<2500))
  const queue = [], seen = new Set()
  function check(state,positions,memory) {
    const key = positions.reduce((n,p) => 8*n+p,memory)
    const sound = positions.map(p => memory & (1 << region[p]) ? 'r' : 'c').join('')
    assert.equal(garden.observe(state).sound,sound)
    if (seen.has(key)) return
    seen.add(key)
    queue.push({state,positions,memory})
  }
  check(garden.reset(),[0,1,2,3],0)
  let steps = 0
  for (const {state,positions,memory} of queue) {
    for (let bud=0; bud<4; bud++) {
      check(garden.act(state,[bud]),positions,memory ^ (1 << region[positions[bud]]))
      steps++
      for (let site=0; site<8; site++) {
        if (positions.includes(site)) continue
        const next = [...positions]
        next[bud] = site
        check(garden.act(state,[bud,site]),next,memory)
        steps++
      }
    }
  }
  assert.equal(seen.size,26880)
  assert.equal(steps,537600)
})

const baseVoices = [[0,0,0],[2,0,0],[0,3,0],[1,1,4]]
const mirrored = [...baseVoices.slice(0,3),[1,1,-4]]
test('§21 • mono ranges locate every mouth, including the one at rest', () => {
  assert.deepEqual(pairs(baseVoices).map(pair => distance(...pair)),pairs(mirrored).map(pair => distance(...pair)))
  for (const points of [baseVoices,mirrored]) {
    for (let quiet=0; quiet<4; quiet++) {
      const state = choir.reset({points,quiet})
      const {listeners,ranges,breaths} = choir.observe(state)
      assert.equal(breaths.indexOf('rest'),quiet)
      ranges.forEach(([d,...others],mouth) => {
        others.forEach((m,axis) => {
          const a = listeners[0][axis], b = listeners[axis+1][axis]
          const recovered = (d*d-m*m+b*b-a*a)/(2*(b-a))
          assert.ok(near(recovered,points[mouth][axis]))
        })
      })
      for (let target=0; target<4; target++) {
        const plans = choir.plans(state,target)
        assert.equal(plans.length,quiet === target ? 0 : 1)
        for (const [a,b] of plans) {
          const next = choir.act(state,[a,b])
          assert.equal(next.quiet,target)
          assert.equal(choir.act(state,[b,a]).quiet,target)
          assert.deepEqual(choir.observe(next).ranges,ranges)
        }
      }
    }
  }
  assert.throws(() => choir.act(choir.reset(),[0,1]),/sounding/)
  assert.throws(() => choir.act(choir.reset(),[1,1]),/sounding/)
  assert.throws(() => voice(...baseVoices.slice(0,3),[1,1,1e-8]),/flat/)
})

test('§22 • compare every reachable set of arrangements with an affine construction', () => {
  const all = lattice.observe(lattice.reset()).weights.map(entry => entry.cell)
  const legal = []
  for (const a of [1,2]) for (const b of [1,2]) for (const c of [0,1,2]) {
    legal.push(all.filter(([x,y,z]) => z === (a*x+b*y+c)%3).map(cell => cell.join('')))
  }
  const id = mask => mask.map(x => x.join('')).join('/')
  const queue = [], seen = new Set()
  const visit = (state,expected) => {
    const key = expected.map(arr => legal.indexOf(arr)).join(',')
    if (seen.has(key)) return
    seen.add(key)
    const actual = Array.from({length:expected.length}, (_,i) => id(lattice.glimpse(state,i)))
    assert.deepEqual(actual.sort(),expected.map(pattern => pattern.join('/')).sort())
    queue.push({state,expected})
  }
  visit(lattice.reset(),legal)
  let blocked = 0, accepted = 0
  for (const {state,expected} of queue) {
    const frame = lattice.observe(state)
    const lines = new Map()
    for (const {cell,count,total} of frame.weights) {
      const remaining = expected.filter(pattern => !pattern.includes(cell.join('')))
      assert.equal(total,expected.length)
      assert.equal(count,total-remaining.length)
      for (let axis=0; axis<3; axis++) {
        const line = cell.map((v,i) => axis===i ? '*' : v).join('')
        lines.set(line,(lines.get(line) || 0)+count)
      }
      if (!remaining.length) {
        assert.throws(() => lattice.act(state,cell),/survive/)
        blocked++
      } else {
        visit(lattice.act(state,cell),remaining)
        accepted++
      }
    }
    assert.equal(lines.size,27)
    for (const sum of lines.values()) assert.equal(sum,expected.length)
  }
  assert.deepEqual([queue.length,accepted,blocked],[1267,33804,405])
  for (const cell of all) {
    const plans = lattice.plans(cell)
    assert.equal(plans.length,4)
    for (const [a,b] of plans) {
      assert.ok([a,b].every(seal => seal.filter((v,i) => v === cell[i]).length < 2))
      assert.equal(weight([a,b],cell),3/5)
      assert.equal(weight([b,a],cell),3/5)
    }
  }
})

const tilt = ['B3','wide',[3,0,1]]
test('§23 • first-hit geometry, shortest distinction and a protected remote repair', () => {
  const initial = orchard.reset()
  const broken = orchard.act(initial,tilt)
  assert.deepEqual(orchard.witness(broken,'A0','B0'),Array(4).fill('wide'))
  assert.equal(orchard.witness(initial,'A0','B0'),null)
  assert.deepEqual(orchard.observe(initial).B3.wide.slice(0,2),orchard.observe(broken).B3.wide.slice(0,2))
  assert.deepEqual(orchard.members(broken,'B0'),['B0','B1','B2','B3','X','Y'])
  const aligned = orchard.act(initial,['A0','wide',[12,0,0]])
  assert.equal(orchard.follow(aligned,'A0',['wide']).at(-1).id,'A1')
  const repair = ['B3','wide',[3,0,0]]
  assert.equal(orchard.reunites(broken,'A0','B0','A2',[repair]),true)
  assert.equal(orchard.reunites(broken,'A0','B0','A2',[['A3','wide',[0,0,1]]]),false)
  assert.equal(orchard.reunites(broken,'A0','B0','A2',[['A3','swap'],repair]),false)
  assert.equal(orchard.reunites(broken,'A0','B0','A2',[['A0','wide',[0,0,1]]]),false)
  assert.throws(() => orchard.act(initial,['B3','wide',[0,0,0]]),/positive length/)
  // A second layout changes origin, scale and transverse axes.
  const rotated = Object.fromEntries(Object.entries(initial.centres).map(([id,[x,y,z]]) =>
    [id,[1-1.5*y,2+1.5*x,z-3]]))
  const shifted = orchard.reset({centres:rotated})
  assert.deepEqual(orchard.partition(initial),orchard.partition(shifted))
  const missed = orchard.act(shifted,['B3','wide',[0,4.5,1]])
  assert.equal(orchard.reunites(missed,'A0','B0','A2',[['B3','wide',[0,4.5,0]]]),true)
})

test('§23 • check refinement against paired journeys on 300 edited chamber graphs', () => {
  const state = orchard.reset(), ids = Object.keys(state.centres)
  let graphs = 0
  const verify = edited => {
    graphs++
    const groups = orchard.partition(edited)
    for (const a of ids) for (const b of ids) {
      const word = orchard.witness(edited,a,b)
      assert.equal(groups.some(group => group.includes(a) && group.includes(b)),word === null)
      if (word) {
        const last = id => orchard.follow(edited,id,word).at(-1).frosted
        assert.notEqual(last(a),last(b))
      }
    }
  }
  for (const a of ids) {
    verify(orchard.act(state,[a,'swap']))
    for (const k of ['narrow','wide']) for (const b of ids) {
      const ray = a === b ? [0,0,1] : state.centres[b].map((x,i) => x-state.centres[a][i])
      verify(orchard.act(state,[a,k,ray]))
    }
  }
  assert.equal(graphs,300)
})

// Reserve cases only. This checks the proposed experiments. The campaign's
// editor and scoring path are separate, and must be tested in their own right.
test('§§08,24 • six pairs fit common evidence, separate and meet a new observation', () => {
  function contrast(opening, probe, rival, improved, machine) {
    const common = machine(opening)
    assert.equal(rival(opening),common)
    assert.equal(improved(opening),common)
    const locked = Object.freeze([rival(probe),improved(probe)])
    assert.notEqual(...locked)
    assert.equal(machine(probe),locked[1])
  }
  contrast([2,1,0],[2,1,1],
    ([x,y,z]) => x===0 && y===0 && z===1 ? 2 : 1,
    ([x,y,z]) => z===1 && x<3 && y<3 ? 2 : 1,pearlDepth)
  contrast([2,0,0],[2,0,2],
    ([x]) => Math.abs(x-2)<1, centre => replay(threads,[['film']],{centre}).at(-1).film.length === 1, room)
  const area = [0,0,1,2,1,1,0,3]
  const gardenReading = persists => edits => {
    const at = [0,1,2,3], opened = new Set()
    for (const [i,p] of edits) {
      const old = area[at[i]]
      if (p === undefined) {
        if (opened.has(old)) opened.delete(old)
        else opened.add(old)
      } else {
        at[i] = p
        if (!persists && !at.some(site => area[site] === old)) opened.delete(old)
      }
    }
    return at.map(site => opened.has(area[site]) ? 'r' : 'c').join('')
  }
  contrast([[0]],[[0],[0,4],[1,5],[3,6]],gardenReading(false),gardenReading(true),buds)
  contrast(baseVoices,mirrored,
    ([s,a,b]) => distance(s,a)<distance(s,b) ? 'A' : 'B',
    points => {
      const {ranges} = choir.observe(choir.reset({points}))
      const [s,a,b,c] = ranges.map(([d,...ds]) => ds.map(m => (d*d-m*m)/20))
      const side = [0,1,2].reduce((sum,i) => {
        const j = (i+1)%3, k = (i+2)%3
        return sum+(a[i]-s[i])*((b[j]-s[j])*(c[k]-s[k])-(c[j]-s[j])*(b[k]-s[k]))
      },0)
      return side>0 ? 'A' : 'B'
    },points => voice(...points))
  const a = [0,0,0], b = [1,1,1], target = [2,2,2]
  const fraction = seals => {
    const cube = lattice.reset()
    const sets = Array.from({length:12},(_,i) => lattice.glimpse(cube,i))
      .filter(pattern => !pattern.some(cell => seals.some(s => distance(cell,s)===0)))
    return sets.filter(pattern => pattern.some(cell => distance(cell,target)===0)).length/sets.length
  }
  contrast([a],[a,b],seals => (8+seals.length)/24, fraction, seals => weight(seals,target))
  const equalDistances = edits => {
    const state = edits.reduce(orchard.act,orchard.reset())
    const shortest = id => {
      let queue = [[]]
      while (queue.length) {
        const word = queue.shift()
        if (orchard.follow(state,id,word).at(-1).frosted) return word.length
        if (word.length < 4) queue.push(...['wide','narrow'].map(k => [...word,k]))
      }
    }
    const left = shortest('A0'), right = shortest('B0')
    assert.equal(left,4)
    assert.equal(right,4)
    return left === right
  }
  contrast([],[['A3','swap']],equalDistances,
    edits => orchard.witness(edits.reduce(orchard.act,orchard.reset()),'A0','B0') === null,
    edits => sameOrganism('A0','B0',edits))
})

test('Replays branch without consuming actions or writing through observations', () => {
  for (const [machine,actions] of [
    [layer,[['chime']]],[threads,[['film']]],[garden,[[1],[0,4]]],
    [choir,[[1,2]]],[lattice,[[1,2,1]]],[orchard,[tilt]]
  ]) {
    const from = machine.reset(), saved = structuredClone(from), original = structuredClone(actions)
    actions.reduce(machine.act,from)
    assert.deepEqual(from,saved)
    const frames = replay(machine,actions)
    assert.deepEqual(actions,original)
    assert.deepEqual(frames,replay(machine,original))
    const view = machine.observe(from)
    const first = Object.keys(view)[0]
    if (Array.isArray(view[first])) view[first].length = 0
    else view[first] = null
    assert.deepEqual(from,saved)
  }
})
