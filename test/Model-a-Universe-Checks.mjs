/**
 * Emergent Mathematics · Model a Universe
 * Edition 02 • Developer checks for the master prompt
 *
 * Run with Node.js 20 or newer. No packages needed.
 *   node Model-a-Universe-Checks.mjs
 *   node Model-a-Universe-Checks.mjs ./adapter.mjs
 *
 * With no argument, this file checks its own reference calculations.
 * To test a build, write a local ES module exporting all seven functions
 * named below. Point them at the real game logic. Use the six worked
 * worlds in an isolated development profile, never in the campaign.
 *
 * Every function is synchronous, deterministic and starts from a fresh
 * fixture. Keep inputs unchanged. All coordinates are [x, y, z].
 *
 * applyResult(state, result) -> {level, run, fixed}
 *   See section 11. Return the three state fields, excluding unrelated data.
 * pearlDepth(shard) -> 1 or 2
 *   Section 08. Return the depth of the high pearls after one chime.
 * room(centre) -> boolean
 *   Section 19. Keep the large circle fixed. Translate the closed small
 *   circle in its original orientation. Return whether a shared room exists.
 * buds(edits) -> four lower-case letters in P,Q,R,S order
 *   Section 20. Each edit is [bud] to touch, or [bud, site] to relocate.
 *   Use zero-based indices. Site order is given by gardenSites below.
 *   'r' means rustle and 'c' means click. Return the final sounds.
 * voice(S, A, B, C) -> 'A' or 'B'
 *   Section 21. Return which selected mouth receives the silence.
 * weight(seals, cell) -> number
 *   Section 22. Seals is an array of coordinate triples. Return the weight.
 * sameOrganism(left, right, edits) -> boolean
 *   Section 23. Left and right are chamber labels. Each edit is
 *   [chamber, 'wide' or 'narrow', directionVector] in the supplied geometry.
 *
 * This checks numerical examples and the pure progression function.
 * Separately verify original laws, human discovery, the real interface,
 * session storage, duplicate protection, sensory access and rendering.
 * A successful reference run cannot certify a game.
 */
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// The following function is also printed in section 11.
function applyResult(s, result) {
  if (![1, 0, -1].includes(result)) throw new TypeError()
  if (s.fixed != null || result === 0) return s
  const run = s.run * result > 0 ? s.run + result : result
  if (Math.abs(run) < 5) return { ...s, run }
  const level = Math.min(10, Math.max(1, s.level + result))
  return { ...s, level, run: 0 }
}

function pearlDepth([x, y, z]) {
  return z === 1 && x >= 0 && y >= 0 && x <= 2 && y <= 2 ? 2 : 1
}

function room([x, y, z]) {
  if (Math.abs(z) >= 1) return false
  const dx = Math.sqrt(1 - z * z)
  const inside = u => u * u + y * y < 4
  return inside(x - dx) !== inside(x + dx)
}

export const gardenSites = [
  [0, 0, 2], [0, 0, -2], [0, 0, 0], [4, 0, 0],
  [1, 0, 0], [-1, 0, 0], [0, 0, -1.7], [0, 6, 0]
]
function buds(edits) {
  const location = [0, 1, 2, 3]
  const memory = [false, false, false, false]
  function region(site) {
    const [x, y, z] = gardenSites[site]
    const r2 = x*x + y*y
    return Number(r2 + z*z < 9) + 2 * Number(r2/25 + z*z < 1)
  }
  for (const [bud, site] of edits) {
    if (site === undefined) {
      const key = region(location[bud])
      memory[key] = !memory[key]
    } else {
      assert.ok(!location.includes(site), 'The destination is occupied')
      location[bud] = site
    }
  }
  return location.map(s => memory[region(s)] ? 'r' : 'c').join('')
}

const minus = (a,b) => a.map((x,i) => x - b[i])
const dot = (a,b) => a.reduce((sum,x,i) => sum + x*b[i], 0)
function voice(S, A, B, C) {
  const [u,v,w] = minus(A,S)
  const [x,y,z] = minus(B,S)
  const turn = dot([v*z - w*y, w*x - u*z, u*y - v*x], minus(C,S))
  assert.notEqual(turn, 0, 'Use noncoplanar mouths')
  return turn > 0 ? 'A' : 'B'
}

// The unique solid along z in each (x,y) column is a Latin square entry.
// Every row is a permutation. Each remaining column must be a permutation.
const perm = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const arrangements = []
for (const a of perm) for (const b of perm) for (const c of perm) {
  if (a.every((x,i) => new Set([x,b[i],c[i]]).size === 3)) {
    arrangements.push([a,b,c])
  }
}
function weight(seals, [x,y,z]) {
  const legal = arrangements.filter(m => seals.every(([i,j,k]) => m[i][j] !== k))
  assert.ok(legal.length, 'The final possibility cannot be sealed away')
  return legal.filter(m => m[x][y] === z).length / legal.length
}

const centres = {X:[5,9,0], Y:[5,-9,0]}
for (let i=0; i<5; i++) {
  centres['A'+i] = [3*i,3,0]
  centres['B'+i] = [3*i,-3,0]
}
const names = Object.keys(centres)
function firstHit(from, direction) {
  const scale = Math.sqrt(dot(direction,direction))
  assert.ok(scale > 0)
  const unit = direction.map(x => x / scale)
  let nearest = Infinity, destination = from
  for (const label of names) {
    if (label === from) continue
    const gap = minus(centres[label], centres[from])
    const along = dot(gap, unit)
    const inside = 0.38 ** 2 - (dot(gap,gap) - along * along)
    if (along <= 0 || inside <= 0) continue
    const distance = along - Math.sqrt(inside)
    if (distance < nearest) {
      nearest = distance
      destination = label
    }
  }
  return destination
}
function sameOrganism(left, right, edits) {
  const exits = {X:{wide:'X',narrow:'X'}, Y:{wide:'X',narrow:'Y'}}
  for (const side of ['A','B']) for (let i=0; i<5; i++) {
    exits[side+i] = {wide:side + Math.min(4,i+1), narrow:side === 'A' ? 'X' : 'Y'}
  }
  for (const [start, aperture, ray] of edits) {
    exits[start][aperture] = firstHit(start, ray)
  }
  // Try to distinguish the two starting chambers by a finite word.
  const todo = [[left,right]], seen = new Set()
  const frost = x => x === 'A4' || x === 'B4'
  while (todo.length) {
    const [a,b] = todo.pop()
    if (frost(a) !== frost(b)) return false
    const mark = a + '/' + b
    if (seen.has(mark)) continue
    seen.add(mark)
    for (const k of ['wide','narrow']) todo.push([exits[a][k],exits[b][k]])
  }
  return true
}

export const reference = Object.freeze({
  applyResult, pearlDepth, room, buds, voice, weight, sameOrganism
})

// Independent streak oracle. Build strings of like results and consume
// complete groups of five. A neutral event contributes no letter.
function expected(s, values) {
  let level = s.level
  let trail = (s.run < 0 ? 'W' : 'R').repeat(Math.abs(s.run))
  if (s.fixed === null) for (const value of values) {
    if (!value) continue
    const mark = value > 0 ? 'R' : 'W'
    trail = trail.endsWith(mark) ? trail + mark : mark
    if (trail === 'RRRRR' || trail === 'WWWWW') {
      if (mark === 'R' && level < 10) level++
      if (mark === 'W' && level > 1) level--
      trail = ''
    }
  }
  return {level, run:trail.startsWith('W') ? -trail.length : trail.length, fixed:s.fixed}
}
function checkProgression(step) {
  const levels = Array.from({length:10}, (_,i) => i+1)
  let checks = 0
  for (const level of levels) for (let run=-4; run<=4; run++) {
    for (const fixed of [null,...levels]) for (const value of [-1,0,1]) {
      const start = Object.freeze({level,run,fixed})
      assert.deepEqual(step(start,value), expected(start,[value]),
        'Progression from ' + JSON.stringify(start) + ' on ' + value)
      checks++
    }
  }
  assert.equal(checks,2970)
  const follow = (s, values) => values.reduce((current,value) => step(current,value),s)
  const from = level => ({level,run:0,fixed:null})
  let paths = 0
  // Every length-10 history involving three result values and every
  // length-15 binary history, from each of the ten starting levels.
  for (const [width, alphabet] of [[10,[-1,0,1]], [15,[-1,1]]]) {
    for (let n=0; n<alphabet.length ** width; n++) {
      let code = n
      const values = Array.from({length:width}, () => {
        const value = alphabet[code % alphabet.length]
        code = Math.floor(code / alphabet.length)
        return value
      })
      for (const level of levels) {
        const actual = follow(from(level),values)
        const want = expected(from(level),values)
        if (actual.level !== want.level || actual.run !== want.run || actual.fixed !== null) {
          assert.deepEqual(actual,want,'History at level ' + level + ' ' + JSON.stringify(values))
        }
        paths++
      }
    }
  }
  assert.equal(paths,918170)
  const words = word => Array.from(word, c => ({R:1,W:-1,P:0})[c])
  const examples = [
    [4,'RRRRWRRRR',4,4], [4,'RRRRWRRRRR',5,0],
    [4,'RRRRRWWWWW',4,0], [4,'RRRRRRRRRR',6,0],
    [6,'WWWWPW',5,0], [1,'WWWWW',1,0], [10,'RRRRR',10,0],
    [1,'R'.repeat(45),10,0], [10,'W'.repeat(45),1,0], [5,'RW'.repeat(10000),5,-1]
  ]
  for (const [level,word,ending,run] of examples) {
    assert.deepEqual(follow(from(level),words(word)),{level:ending,run,fixed:null})
  }
  const locked = {level:4,run:4,fixed:7}
  assert.deepEqual(follow(locked,words('WWWWWRRRRR')),locked)
  assert.deepEqual(step({...locked,fixed:null},1),from(5))
  console.log('Progression passed for',checks,'states and events,',paths,'histories and all boundary examples.')
}

function checkLayer(model) {
  const coords = [0,1,2], positions = coords.flatMap(x => coords.map(y=>[x,y]))
  const options = []
  for (const x of [0,1,2,3]) for (const y of [0,1,2,3]) for (const z of [0,1]) {
    const actual = model.pearlDepth([x,y,z])
    const blocks = z === 1 && positions.some(([i,j]) => i === x && j === y)
    assert.equal(actual, blocks ? 2 : 1, 'Layer at '+[x,y,z])
    if (actual === 2) options.push([x,y])
  }
  let pairs = 0, plans = 0
  for (let a=0; a<9; a++) for (let b=a+1; b<9; b++) {
    const free = options.filter(([x,y]) => [a,b].every(i => positions[i][0] !== x || positions[i][1] !== y))
    assert.equal(free.length,7)
    pairs++
    plans += free.length
  }
  assert.equal(pairs,36)
  assert.equal(plans,252)
  console.log('Layer passed for 32 shard positions. Derived 252 legal placements across 36 pearl pairs.')
}

// A small development example of creative evidence, sections 06–08 and 14.
// These functions represent marks made by a player in a test recording.
// Never give them to the player as an answer menu. In the game, use its
// own validated model editor and record event order at the time of play.
// This example checks only the contrast, model, forecast and intervention
// in this fixture. It cannot infer personal originality or creative capacity.
function checkRecordedInvestigation(model) {
  const local = ([x,y,z]) => x === 0 && y === 0 && z === 1 ? 2 : 1
  const sheet = ([x,y,z]) => z === 1 && x < 3 && y < 3 ? 2 : 1
  const alternate = ([x,y,z]) => z === 0 || Math.max(x,y) === 3 ? 1 : 2
  const anyDepthOne = ([x,y,z]) => z === 1 ? 2 : 1
  const baseline = [2,1,0], probe = [2,1,1]
  const query = [1,2,1], changed = [3,2,1]
  const trial = {
    readings:[local,sheet], predicted:[1,2], lockedAt:3, revealedAt:4,
    previewed:false, finalModel:sheet, forecast:[2,1], placement:[2,1,1]
  }
  function judge(update) {
    const t = {...trial,...update}
    // Incomplete creative work does not change a streak.
    if (t.previewed || t.lockedAt >= t.revealedAt || t.readings.length !== 2) return 'draft'
    if (t.predicted[0] === t.predicted[1]) return 'draft'
    for (const [i,reading] of t.readings.entries()) {
      if (reading(baseline) !== model.pearlDepth(baseline)) return 'draft'
      if (reading(probe) !== t.predicted[i]) return 'draft'
    }
    // A complete but incorrect submission does count.
    const positions = [0,1,2,3]
    for (const x of positions) for (const y of positions) for (const z of [0,1]) {
      const shard = [x,y,z]
      if (t.finalModel(shard) !== model.pearlDepth(shard)) return 'wrong'
    }
    if (t.forecast[0] !== model.pearlDepth(query) ||
        t.forecast[1] !== model.pearlDepth(changed)) return 'wrong'
    const [x,y] = t.placement
    const obstructsPearl = (x === 0 && y === 0) || (x === 1 && y === 1)
    return !obstructsPearl && model.pearlDepth(t.placement) === 2 ? 'right' : 'wrong'
  }
  assert.equal(judge({}),'right')
  assert.equal(judge({finalModel:alternate,placement:[1,2,1]}),'right')
  assert.equal(judge({readings:[sheet,sheet]}),'draft')
  assert.equal(judge({predicted:[2,1]}),'draft')
  assert.equal(judge({lockedAt:5}),'draft')
  assert.equal(judge({previewed:true}),'draft')
  assert.equal(judge({finalModel:anyDepthOne}),'wrong')
  assert.equal(judge({forecast:[1,1]}),'wrong')
  assert.equal(judge({placement:[1,1,1]}),'wrong')
  assert.equal(judge({placement:[3,1,1]}),'wrong')
  console.log('The example grading rule distinguished two valid, four incomplete and four incorrect records.')
}

function checkRoom(model) {
  for (const [p,want] of [
    [[0,0,0],false], [[2,0,0],true], [[4,0,0],false],
    [[2,3,0],false], [[2,0,2],false], [[-2,0,0],true],
    [[2,0,0.6],true], [[0,0,0.6],false],
    [[1.5,1,0],true], [[1.5,1,0.99],false]
  ]) assert.equal(model.room(p),want,'Room at '+p)
  console.log('Room passed for zero, one and two passages, and shifts on all three axes.')
}

function checkGarden(model) {
  const trial = [[0],[0,4],[1,5],[3,6],[3]]
  for (const [n,want] of ['cccc','rrcc','crcc','cccc','cccr','cccc'].entries()) {
    assert.equal(model.buds(trial.slice(0,n)),want,'Garden replay step '+n)
  }
  assert.equal(model.buds([[2],[2,6],[0,2]]),'rccc','Vacant region lost its memory')
  // Vacate P and S so the three alternative sites are all free.
  const start = [[0,4],[3,5],[2]]
  assert.equal(model.buds(start),'rcrr')
  for (const next of [3,7,0]) assert.equal(model.buds([...start,[2,next]]),'rccr')
  // Independently store state at each individual site. Sites sharing a
  // property change together, including those with no occupants.
  // Visit a shortest history for each reachable state and each one-step
  // extension. A candidate with extra hidden memory may need further tests.
  const group = [0,0,1,2,1,1,0,3]
  const toggle = group.map(key => group.reduce((bits,g,i) => g === key ? bits + (1<<i) : bits,0))
  const todo = [], seen = new Set()
  let actions = 0
  function inspect(pos,bits,path) {
    const sounds = pos.map(site => bits & (1<<site) ? 'r' : 'c').join('')
    const result = model.buds(path)
    if (sounds !== result) assert.equal(result,sounds,'Garden path ' + JSON.stringify(path))
    const state = pos.join('') + '/' + bits
    if (seen.has(state)) return
    seen.add(state)
    todo.push({pos,bits,path})
  }
  inspect([0,1,2,3],0,[])
  for (let next=0; next<todo.length; next++) {
    const {pos,bits,path} = todo[next]
    for (let i=0; i<4; i++) {
      inspect(pos,bits ^ toggle[pos[i]],[...path,[i]])
      actions++
      for (let j=0; j<8; j++) {
        if (pos.includes(j)) continue
        const moved = pos.slice()
        moved[i] = j
        inspect(moved,bits,[...path,[i,j]])
        actions++
      }
    }
  }
  assert.equal(seen.size,26880)
  assert.equal(actions,537600)
  console.log('Garden passed for',seen.size,'reachable states and',actions,'single-action extensions.')
}

function checkVoice(model) {
  const initial = [[0,0,0],[2,0,0],[0,3,0],[1,1,4]]
  // Cyclic permutations of axes preserve handedness. A single mirror reverses it.
  for (let axis=0; axis<3; axis++) {
    const vec = initial.map(p => p.map((_,i) => p[(i + 2 - axis + 3) % 3]))
    const [s,a,b,c] = vec
    const mirror = c.slice()
    assert.equal(c[axis],4)
    mirror[axis] *= -1
    assert.equal(model.voice(s,a,b,c),'A','Voice before mirroring axis '+axis)
    assert.equal(model.voice(s,b,a,c),'B')
    assert.equal(model.voice(s,a,b,mirror),'B','Voice after mirroring axis '+axis)
    assert.equal(model.voice(s,b,a,mirror),'A')
  }
  // Every odd permutation reverses the sign of an oriented volume.
  let count = 0
  for (let n=0; n<256; n++) {
    const order = [0,1,2,3].map(i => (n >> (2*i)) & 3)
    if (new Set(order).size !== 4) continue
    let inversions = 0
    for (let i=0;i<4;i++) for (let j=0;j<i;j++) if (order[j] > order[i]) inversions++
    assert.equal(model.voice(...order.map(j => initial[j])),inversions % 2 ? 'B' : 'A')
    count++
  }
  assert.equal(count,24)
  console.log('Voice passed for rotations, mirror images and all 24 permutations.')
}

function checkWeights(model) {
  const a = [0,0,0], b = [1,1,1], t = [2,2,2]
  const equal = (x,y) => assert.ok(typeof x === 'number' && Math.abs(x-y)<1e-10,
    'Expected weight ' + y + ' but got ' + x)
  assert.equal(arrangements.length,12)
  equal(model.weight([],t),1/3)
  equal(model.weight([a],a),0)
  equal(model.weight([a],[1,1,0]),1/4)
  equal(model.weight([a],t),3/8)
  equal(model.weight([b],t),3/8)
  equal(model.weight([a],[1,0,0]),1/2)
  equal(model.weight([a,b],t),3/5)
  for (const v of [[2,0,0],[0,2,0],[0,0,2]]) equal(model.weight([v,b],t),1/5)
  const three = [0,1,2]
  for (const seals of [[],[a],[b],[a,b],[[0,0,2],b]]) {
    for (const i of three) for (const j of three) for (const k of three) {
      const total = three.reduce((sum,m) => {
        const cell = [i,j]
        cell.splice(k,0,m)
        return sum + model.weight(seals,cell)
      },0)
      equal(total,1)
    }
  }
  console.log('Weight passed for the target changes and 135 unit line sums.')
}

function checkFutures(model) {
  const before = [['A0','B0'],['A1','B1'],['A2','B2'],['A3','B3'],['A4','B4'],['X','Y']]
  const after = [['A0'],['A1'],['A2'],['A3'],['A4','B4'],['X','Y','B0','B1','B2','B3']]
  const checkPartition = (groups,edits) => {
    for (const a of names) for (const b of names) {
      const expected = groups.some(group => group.includes(a) && group.includes(b))
      assert.equal(model.sameOrganism(a,b,edits),expected,'Futures '+a+'/'+b+' '+JSON.stringify(edits))
    }
  }
  checkPartition(before,[])
  for (const ray of [[-3,0,0],[3,1,0],[3,0,1]]) checkPartition(after,[['B3','wide',ray]])
  // Exchanging the destinations at A3 preserves shortest distance to frost,
  // yet four wide steps no longer give the same result from A0 and B0.
  const swap = [['A3','wide',[-4,6,0]], ['A3','narrow',[3,0,0]]]
  assert.equal(model.sameOrganism('A0','B0',swap),false,'Futures after exchanging the two A3 destinations')
  assert.equal(model.sameOrganism('A4','B4',swap),true)
  console.log('Futures passed for four complete partitions and the equal-distance counterexample.')
}

export function runChecks(model) {
  for (const fn of Object.keys(reference)) {
    assert.equal(typeof model[fn],'function','Missing named export '+fn)
  }
  checkProgression((s,r) => model.applyResult(s,r))
  checkLayer(model)
  checkRecordedInvestigation(model)
  checkRoom(model)
  checkGarden(model)
  checkVoice(model)
  checkWeights(model)
  checkFutures(model)
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const file = process.argv[2]
  if (process.argv.length > 3) throw new Error('Pass at most one adapter path.')
  const candidate = file ? await import(pathToFileURL(resolve(file)).href) : reference
  console.log(file ? 'Testing adapter ' + file : 'Testing the built-in reference calculations only.')
  runChecks(candidate)
  console.log('Passed the progression and six simulation checks. See section 26 for remaining tests.')
}
