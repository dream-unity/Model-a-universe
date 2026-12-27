// Edition 02 development instruments. Never import this module into the campaign.
// reset and act produce independent branches. observe copies data out of the branch.
function requireThat(condition, message) {
  if (!condition) throw new RangeError(message)
}
function index(value, limit, name) {
  requireThat(Number.isInteger(value) && value >= 0 && value < limit, 'Invalid ' + name)
}
function triple(v) {
  requireThat(Array.isArray(v) && v.length === 3 &&
    Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]), 'Expected a finite triple')
  return [...v]
}
function shape(action, length) {
  requireThat(Array.isArray(action) && action.length === length, 'Wrong action shape')
}
const copyPoints = points => points.map(point => [...point])
const immutablePoints = points => Object.freeze(points.map(point => Object.freeze(point)))
const minus = (a,b) => a.map((n,i) => n - b[i])
const distance = (a,b) => Math.hypot(...minus(a,b))
const unit = v => {
  const length = Math.hypot(...triple(v))
  requireThat(length > 0 && Number.isFinite(length), 'Direction must have a finite, positive length')
  return v.map(x => x / length)
}
const cross = ([a,b,c], [x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x]
const pairs = list => list.flatMap((a,i) => list.slice(i+1).map(b => [a,b]))

export function replay(machine, actions, options) {
  let state = machine.reset(options)
  const recording = [machine.observe(state)]
  for (const action of actions) {
    state = machine.act(state, action)
    recording.push(machine.observe(state))
  }
  return recording
}
function run(machine, actions, options) {
  let state = machine.reset(options)
  for (const action of actions) state = machine.act(state, action)
  return state
}

// §08. Occupancy of a sheet is a property of the whole nine-site plane.
const square = Array.from({length:9}, (_,n) => [n % 3, Math.floor(n/3)])
function validShard(point) {
  const [x,y,z] = triple(point)
  index(x,4,'shard x')
  index(y,4,'shard y')
  index(z,2,'shard depth')
  return [x,y,z]
}
export const layer = Object.freeze({
  reset({pearls = [[0,0,2]], shard = [2,1,0]} = {}) {
    const occupied = new Set()
    requireThat(pearls.length > 0 && pearls.length <= 9, 'Place one to nine pearls')
    const high = Array.from(pearls, point => {
      const [x,y,z] = triple(point)
      index(x,3,'pearl x')
      index(y,3,'pearl y')
      requireThat(z === 2 && !occupied.has(x+3*y), 'Use distinct high sites')
      occupied.add(x+3*y)
      return [x,y,z]
    })
    return {pearls:high, shard:validShard(shard), sheets:[0,1,2], struck:false}
  },
  act(state, action) {
    requireThat(!state.struck, 'Reset after one chime')
    if (action[0] === 'place') {
      shape(action,2)
      return {...state, shard:validShard(action[1])}
    }
    shape(action,1)
    requireThat(action[0] === 'chime', 'Unknown layer action')
    const [x,y,z] = state.shard
    const occupied = z === 1 && square.some(([u,v]) => x === u && y === v)
    const sheets = occupied ? state.sheets : [0,2]
    const pearls = state.pearls.map(([u,v]) => [u,v,sheets.length - 1])
    return {...state, pearls, sheets, struck:true}
  },
  observe({pearls,shard,sheets,struck}) {
    const outlines = sheets.map(z => [[0,0,z],[2,0,z],[2,2,z],[0,2,z]])
    return {pearls:copyPoints(pearls), shard:[...shard], depthScale:[0,1,2], outlines, struck}
  },
  preserves(pearls, shard) {
    const after = run(layer,[['chime']],{pearls,shard})
    return after.pearls.every(([x,y,z]) => z === 2 && (x !== shard[0] || y !== shard[1]))
  },
  plans(pearls) {
    return square.map(([x,y]) => [x,y,1]).filter(site => layer.preserves(pearls,site))
  }
})
export function pearlDepth(shard) {
  return run(layer,[['chime']],{shard}).pearls[0][2]
}

// §19. Intersect the moving circle's plane with the fixed disc's plane.
// In the moving plane, u is horizontal and v points uphill. At z = 0 the
// displacement along v is fixed, leaving two, one, or zero solutions along u.
const tolerance = 1e-10
function passages(centre, normal) {
  const horizontal = Math.hypot(normal[0],normal[1])
  if (horizontal < tolerance) {
    if (Math.abs(centre[2]) < tolerance) {
      const gap = Math.hypot(centre[0],centre[1])
      requireThat(gap < 1-tolerance || gap > 3+tolerance, 'The loops touch')
    }
    return []
  }
  const u = [-normal[1]/horizontal,normal[0]/horizontal,0]
  const v = cross(normal,u)
  const rise = -centre[2]/v[2]
  if (Math.abs(rise) > 1+tolerance) return []
  const foot = centre.map((c,i) => c+rise*v[i])
  if (Math.abs(rise) >= 1-tolerance) {
    requireThat(Math.hypot(foot[0],foot[1]) > 2+tolerance, 'Grazing a film is ambiguous')
    return []
  }
  const run = Math.sqrt(1-rise*rise)
  const crossings = []
  for (const sign of [-1,1]) {
    const [x,y] = foot.map((n,i) => n+sign*run*u[i])
    const radius = Math.hypot(x,y)
    requireThat(Math.abs(radius-2) > tolerance, 'The loops touch')
    if (radius < 2) crossings.push([x,y,0])
  }
  return crossings
}
export const threads = Object.freeze({
  reset({centre = [2,0,0], normal = [0,1,0]} = {}) {
    const point = triple(centre), axis = unit(normal)
    return {centre:point, normal:axis, open:false, film:false, pearl:null, crossings:passages(point,axis)}
  },
  act(state, action) {
    const [name,value,orientation] = action
    switch (name) {
      case 'film':
        shape(action,1)
        return {...state, film:!state.film}
      case 'open':
        shape(action,1)
        requireThat(!state.open && state.pearl === null, 'Only an empty sealed loop can open')
        return {...state, open:true, crossings:[]}
      case 'move':
        requireThat(state.open && [2,3].includes(action.length), 'Open the seam to move the loop')
        return {...state, centre:triple(value), normal:action.length === 3 ? unit(orientation) : state.normal}
      case 'seal':
        shape(action,1)
        requireThat(state.open, 'The seam is already sealed')
        return {...state, open:false, crossings:passages(state.centre,state.normal)}
      case 'put':
      case 'take':
        shape(action,2)
        index(value,2,'loop')
        requireThat(!state.open && state.crossings.length === 1, 'No shared room')
        requireThat((name === 'put') === (state.pearl === null), 'Invalid pearl transfer')
        return {...state, pearl:name === 'put' ? value : null}
      default: throw new RangeError('Unknown loop action')
    }
  },
  observe(state) {
    return {
      centre:[...state.centre], normal:[...state.normal], open:state.open,
      shared:!state.open && state.crossings.length === 1, filled:state.pearl !== null,
      film:state.film && !state.open ? copyPoints(state.crossings) : null
    }
  }
})
export function room(centre) {
  return threads.observe(threads.reset({centre})).shared
}

// §20. Store one bit per SITE, keeping even vacant copies in synchrony. Derive
// the masks from the surfaces, without a table of which sites belong together.
export const gardenSites = immutablePoints([
  [0,0,2],[0,0,-2],[0,0,0],[4,0,0],[1,0,0],[-1,0,0],[0,0,-1.7],[0,6,0]
])
const attributes = gardenSites.map(([x,y,z]) => [Math.hypot(x,y,z)<3, Math.hypot(x/5,y/5,z)<1])
const masks = attributes.map(([a,b]) => attributes.reduce((bits,[c,d],i) =>
  a === c && b === d ? bits | (1 << i) : bits, 0))
const rustles = (state,bud) => Boolean(state.sitesOn & (1 << state.places[bud]))
function sounds(state) {
  return state.places.map((_,i) => rustles(state,i) ? 'r' : 'c').join('')
}
export const garden = Object.freeze({
  reset() { return {places:[0,1,2,3], sitesOn:0} },
  act(state, action) {
    const [bud,site] = action
    index(bud,4,'bud')
    if (action.length === 1) {
      return {places:state.places, sitesOn:state.sitesOn ^ masks[state.places[bud]]}
    }
    shape(action,2)
    index(site,gardenSites.length,'site')
    requireThat(!state.places.includes(site), 'Choose a vacant site')
    const places = [...state.places]
    places[bud] = site
    return {places, sitesOn:state.sitesOn}
  },
  listen(state, bud) {
    index(bud,4,'bud')
    return {pan:0, timbre:rustles(state,bud) ? 'rustle' : 'click'}
  },
  observe(state) {
    return {sight:state.places.map(site => [...gardenSites[site]]), sound:sounds(state)}
  }
})
export function buds(edits) {
  return sounds(run(garden,edits))
}

// §21. A sound-only observer receives a sequence of rests and timbres, plus
// individual ranges to known listening positions. No mouth positions are shown.
const listeners = immutablePoints([[-5,-5,-5],[5,-5,-5],[-5,5,-5],[-5,-5,5]])
const mouths = [0,1,2,3]
const timbres = ['sigh','whisper','swell','puff']
function volume6(s,a,b,c) {
  const [i,j,k] = minus(a,s), [l,m,n] = minus(b,s), [p,q,r] = minus(c,s)
  return i*(m*r-n*q) - j*(l*r-n*p) + k*(l*q-m*p)
}
export const choir = Object.freeze({
  reset({points = [[0,0,0],[2,0,0],[0,3,0],[1,1,4]], quiet = 0} = {}) {
    shape(points,4)
    index(quiet,4,'quiet mouth')
    const xyz = Array.from(points,triple)
    const diameter = Math.max(...pairs(xyz).map(([a,b]) => distance(a,b)))
    const volume = volume6(...xyz)
    requireThat(Number.isFinite(volume) && Math.abs(volume) > 1e-6 * diameter**3, 'Nearly flat layout')
    return {points:xyz,quiet}
  },
  act(state, action) {
    shape(action,2)
    const [a,b] = action
    index(a,4,'mouth')
    index(b,4,'mouth')
    const s = state.quiet
    requireThat(a !== b && s !== a && s !== b, 'Pick two different sounding mouths')
    const turn = volume6(...[s,a,b,6-s-a-b].map(i => state.points[i]))
    return {...state, quiet:turn > 0 ? a : b}
  },
  locate(state, mouth, listener) {
    index(mouth,4,'mouth')
    index(listener,4,'listener')
    return distance(state.points[mouth],listeners[listener])
  },
  observe(state) {
    return {
      breaths:timbres.map((name,i) => i === state.quiet ? 'rest' : name),
      listeners:copyPoints(listeners),
      ranges:mouths.map(m => listeners.map((_,i) => choir.locate(state,m,i)))
    }
  },
  plans(state, target) {
    index(target,4,'target')
    return pairs(mouths.filter(i => i !== state.quiet)).filter(pair => choir.act(state,pair).quiet === target)
  }
})
export function voice(S,A,B,C) {
  const state = choir.reset({points:[S,A,B,C]})
  return choir.act(state,[1,2]).quiet === 1 ? 'A' : 'B'
}

// §22. Backtrack over the nine xy lines. Choosing one cell marks two other
// lines unavailable. Nine compatible choices then cover all 27 lines once.
const cells = immutablePoints(Array.from({length:27}, (_,i) => [Math.floor(i/9),Math.floor(i/3)%3,i%3]))
const configurations = []
function cover(line=0, usedXZ=0, usedYZ=0, occupied=0) {
  if (line === 9) {
    configurations.push(occupied)
    return
  }
  const x = Math.floor(line/3), y = line%3
  for (let z=0; z<3; z++) {
    const xz = 1 << (3*x+z), yz = 1 << (3*y+z)
    if ((xz & usedXZ) || (yz & usedYZ)) continue
    cover(line+1,usedXZ | xz,usedYZ | yz,occupied | (1 << (3*line+z)))
  }
}
cover()
Object.freeze(configurations)
function cellBit(cell) {
  const [x,y,z] = triple(cell)
  for (const n of cell) index(n,3,'coordinate')
  return 1 << (9*x+3*y+z)
}
function selected(mask) {
  return copyPoints(cells.filter((_,i) => mask & (1 << i)))
}
export const lattice = Object.freeze({
  reset() { return {sealed:0, remaining:configurations} },
  act(state, cell) {
    const bit = cellBit(cell)
    const remaining = state.remaining.filter(mask => !(bit & mask))
    requireThat(remaining.length > 0, 'At least one arrangement must survive')
    return {sealed:state.sealed | bit, remaining}
  },
  fraction(state,cell) {
    const bit = cellBit(cell)
    return {count:state.remaining.filter(mask => mask & bit).length, total:state.remaining.length}
  },
  glimpse(state,i) {
    index(i,state.remaining.length,'arrangement')
    return selected(state.remaining[i])
  },
  observe(state) {
    return {seals:selected(state.sealed), weights:cells.map(cell => ({cell:[...cell],...lattice.fraction(state,cell)}))}
  },
  plans(target = [2,2,2]) {
    cellBit(target)
    const remote = cells.filter(cell => cell.filter((x,i) => x === target[i]).length < 2)
    return pairs(remote).filter(seals => {
      const {count,total} = lattice.fraction(run(lattice,seals),target)
      return 2*count > total
    }).map(copyPoints)
  }
})
export function weight(seals,cell) {
  const {count,total} = lattice.fraction(run(lattice,seals),cell)
  return count / total
}

// §23. Resolve every aperture geometrically, including in the starting layout.
// Ray parameters are distances along a unit vector. Tangency has no interior.
const labels = ['A0','A1','A2','A3','A4','B0','B1','B2','B3','B4','X','Y']
const apertures = ['wide','narrow']
const radius = 0.38
const table = make => Object.fromEntries(labels.map(label => [label,make(label)]))
const layout = table(id => {
  if (id === 'X' || id === 'Y') return [5,id === 'X' ? 9 : -9,0]
  return [3*Number(id[1]),id[0] === 'A' ? 3 : -3,0]
})
const frosted = id => id === 'A4' || id === 'B4'
const chamber = id => requireThat(labels.includes(id),'Unknown chamber')
function nextOf(id, aperture) {
  if (id === 'X') return 'X'
  if (id === 'Y') return aperture === 'wide' ? 'X' : 'Y'
  if (aperture === 'narrow') return id[0] === 'A' ? 'X' : 'Y'
  return id[0]+Math.min(4,Number(id[1])+1)
}
function hit(centres, id, direction) {
  const ray = unit(direction)
  let first = id, depth = Infinity
  for (const target of labels) {
    if (target === id) continue
    const delta = minus(centres[target],centres[id])
    const near = Math.hypot(...cross(delta,ray))
    if (near >= radius) continue
    const along = delta.reduce((sum,n,i) => sum+n*ray[i],0)
    const entering = along - Math.sqrt(radius**2-near**2)
    if (entering > 0 && entering < depth) {
      first = target
      depth = entering
    }
  }
  return first
}
function link(centres,id,ray) {
  return {direction:triple(ray),to:hit(centres,id,ray)}
}
const successor = (state,id,port) => state.paths[id][port].to
function partition(state) {
  let colours = table(id => Number(frosted(id)))
  for (;;) {
    const split = new Map()
    const next = table(id => {
      const key = [colours[id],...apertures.map(k => colours[successor(state,id,k)])].join('/')
      if (!split.has(key)) split.set(key,[])
      const block = split.get(key)
      block.push(id)
      return block[0]
    })
    if (labels.every(id => next[id] === colours[id])) return [...split.values()]
    colours = next
  }
}
function witness(state,left,right) {
  chamber(left)
  chamber(right)
  const seen = new Set(), queue = [[left,right,[]]]
  for (let i=0; i<queue.length; i++) {
    const [a,b,path] = queue[i]
    if (frosted(a) !== frosted(b)) return path
    if (seen.has(a+'/'+b)) continue
    seen.add(a+'/'+b)
    for (const k of apertures) queue.push([successor(state,a,k),successor(state,b,k),[...path,k]])
  }
  return null
}
function reachesFrost(state,from) {
  chamber(from)
  const reachable = new Set([from])
  for (const id of reachable) {
    if (frosted(id)) return true
    for (const port of apertures) reachable.add(successor(state,id,port))
  }
  return false
}
export const orchard = Object.freeze({
  reset({centres = layout} = {}) {
    const xyz = table(id => triple(centres[id]))
    for (const [a,b] of pairs(Object.values(xyz))) requireThat(distance(a,b) > 2*radius, 'Chambers overlap')
    const paths = table(id => Object.fromEntries(apertures.map(k => {
      const dest = nextOf(id,k)
      const ray = id === dest ? [0,0,1] : minus(xyz[dest],xyz[id])
      return [k,link(xyz,id,ray)]
    })))
    return {centres:xyz,paths}
  },
  act(state, action) {
    const [id,port,ray] = action
    chamber(id)
    const before = state.paths[id]
    if (port === 'swap') {
      shape(action,2)
      return {...state,paths:{...state.paths,[id]:{wide:before.narrow,narrow:before.wide}}}
    }
    shape(action,3)
    requireThat(apertures.includes(port),'Unknown aperture')
    const after = {...before,[port]:link(state.centres,id,ray)}
    return {...state,paths:{...state.paths,[id]:after}}
  },
  observe(state) {
    return table(id => ({
      centre:[...state.centres[id]], frosted:frosted(id),
      wide:[...state.paths[id].wide.direction], narrow:[...state.paths[id].narrow.direction]
    }))
  },
  members(state,id) {
    chamber(id)
    return partition(state).find(group => group.includes(id))
  },
  follow(state,id,word) {
    chamber(id)
    const journey = [{id,frosted:frosted(id)}]
    for (const port of word) {
      requireThat(apertures.includes(port),'Unknown aperture')
      id = successor(state,id,port)
      journey.push({id,frosted:frosted(id)})
    }
    return journey
  },
  reunites(state, left, right, protectedId, edits) {
    if (!edits.length || witness(state,left,right) === null || !reachesFrost(state,protectedId)) return false
    for (const edit of edits) {
      if (edit[0] === left || edit[0] === right) return false
      state = orchard.act(state,edit)
      if (!reachesFrost(state,protectedId)) return false
    }
    return witness(state,left,right) === null
  },
  partition, witness, reachesFrost
})
export function sameOrganism(left,right,edits) {
  chamber(right)
  return orchard.members(run(orchard,edits),left).includes(right)
}
