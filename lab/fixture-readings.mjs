// Development fixtures only. Each instrument supplies raw placements or edits.
// The host sequences ordinary editor graphs over those inputs. It never gives
// the graphs the simulator's predicted answer or a campaign identifier.
function requireTest(valid,message='Invalid experiment'){
  if(!valid)throw new RangeError(message)
}
import {build} from './notation.mjs'
import {compile} from '../src/model.mjs'
import {gardenSites,pearlDepth,room,buds,voice,lattice,sameOrganism} from './fixtures.mjs'

function freeze(value){
  if(value&&typeof value==='object'){
    for(const part of Object.values(value))freeze(part)
    Object.freeze(value)
  }
  return value
}

const positions=[[0,0,0],[2,0,0],[0,3,0],[1,1,4]]
const target=[2,2,2]
export const examples=freeze({
  layer:[[2,1,0],[2,1,1]],
  threads:[[2,0,0],[2,0,2]],
  garden:[[[0]],[[0],[0,4],[1,5],[3,6]]],
  choir:[positions,[...positions.slice(0,3),[1,1,-4]]],
  lattice:[[[0,0,0]],[[0,0,0],[1,1,1]]],
  orchard:[[],[['A3','swap']]]
})

// A quantity is an editable intermediate row. The final "is present" step
// keeps each graph's output binary. Read the quantity from the normal trace.
const quantity=expression=>({expression})
const radius='(+ (sq x) (sq y))'
const five='(+ 2 3)',ten='(* 2 '+five+')'
// For an upright loop the squared distances of the crossings to the
// disc centre are x²+y²+r²−z² ± 2x√(r²−z²). The squared disc radius must fall
// strictly between them. All distances are in tenths of a unit.
const chord='(- (sq '+ten+') (sq z))'
const offset='(- (+ '+radius+' '+chord+') (sq (* 2 '+ten+')))'
const passage='(and (> '+chord+' 0) (< (sq '+offset+') (* (sq (* 2 x)) '+chord+')))'
const boundaries={
  sphere:'(< (+ '+radius+' (sq z)) (sq (* 3 '+ten+')))',
  oval:'(< (+ '+radius+' (* (sq '+five+') (sq z))) (sq (* '+five+' '+ten+')))',
  touch:'(not x)'
}
const cells={}
for(const a of [1,2])for(const b of [1,2]){
  cells['plane'+a+b]='(= z (rem (+ (+ (* '+a+' x) (* '+b+' y)) h) 3))'
}
const move={
  toggle:'(not x)',
  // x = stage (−1 is the clear sink), y = port, z = parity of swaps.
  step:quantity('(+ (if (and (>= x 0) (= y z)) (min (+ x 1) (+ 2 2))) (if (or (< x 0) (!= y z)) -1))')
}
const expressions={
  layer:[
    {held:'(and (= z 1) (and (zero x) (zero y)))'},
    {held:'(and (= z 1) (and (< x 3) (< y 3)))'}
  ],
  threads:[
    {shared:'(< (gap x (* 2 '+ten+')) '+ten+')'},
    {shared:passage}
  ],
  garden:[
    {...boundaries,retain:'(and x y)'},
    {...boundaries,retain:'(take x)'}
  ],
  choir:[
    {delta:quantity('(- x y)'),range:quantity('(+ (+ (sq x) (sq y)) (sq z))'),choose:'(< x y)'},
    {delta:quantity('(- x y)'),scale:quantity('(* x y)'),minor:quantity('(- (* x y) (* z h))'),choose:'(> (+ (+ x y) z) 0)'}
  ],
  lattice:[
    {count:quantity('(+ (* 2 (sq 2)) x)'),total:quantity('(* 3 (* 2 (sq 2)))')},
    {...cells,add:quantity('(+ x y)')}
  ],
  orchard:[
    {...move,frost:'(= x (+ 2 2))',equal:'(= x y)'},
    {...move,equal:'(= (= x (+ 2 2)) (= y (+ 2 2)))'}
  ]
}

// Fresh, editable row sets. The two readings may be edited independently.
export function readings(id){
  return expressions[id].map(stages=>Object.fromEntries(Object.entries(stages).map(([name,expr])=>{
    const graph=build(typeof expr==='string'?expr:'(nz '+expr.expression+')','',name)
    return [name,graph]
  })))
}
function program(graphs,template){
  const compiled={}
  for(const [name,expr] of Object.entries(template)){
    const graph=graphs[name],editor=compile(graph)
    requireTest(editor.valid,name+' is incomplete')
    const intermediate=typeof expr==='string'?null:graph.rows.find(row=>row.id===graph.out)?.a
    if(typeof expr!=='string')requireTest(editor.active.has(intermediate),name+' needs a quantity row')
    compiled[name]=(...inputs)=>{
      const answer=editor.run(inputs,!!intermediate)
      const value=intermediate?answer.trace[intermediate]:answer.result
      requireTest(Number.isSafeInteger(value),name+' needs an integer result')
      return value
    }
  }
  return compiled
}

function tenths(point){
  return point.map(n=>{
    requireTest(Number.isSafeInteger(n*10),'Place this instrument on a tenth-unit mark')
    return n*10
  })
}
function gardenPrediction(p,actions){
  const areas=gardenSites.map(site=>{
    const scaled=tenths(site)
    return 2*p.oval(...scaled)+p.sphere(...scaled)
  })
  const place=[0,1,2,3],memory=[0,0,0,0]
  for(const [bud,site] of actions){
    requireTest(Number.isInteger(bud)&&bud>=0&&bud<4,'Choose a bud')
    const from=areas[place[bud]]
    if(site===undefined)memory[from]=p.touch(memory[from])
    else{
      requireTest(areas[site]!==undefined&&!place.includes(site),'Move to an empty garden site')
      place[bud]=site
      memory[from]=p.retain(memory[from],Number(place.some(i=>areas[i]===from)))
    }
  }
  return place.map(i=>memory[areas[i]]?'r':'c').join('')
}
function voicePrediction(p,[s,...points]){
  const [a,b,c]=points.map(v=>v.map((n,i)=>p.delta(n,s[i])))
  if(p.range)return p.choose(p.range(...a),p.range(...b))?'A':'B'
  const terms=a.map((n,i)=>{
    const j=(i+1)%3,k=(i+2)%3
    return p.scale(n,p.minor(b[j],c[k],b[k],c[j]))
  })
  return p.choose(...terms)?'A':'B'
}
function weightPrediction(p,seals){
  const count=new Set(seals.map(s=>s.join(','))).size
  if(p.count)return [p.count(count),p.total()]
  let total=0,accepted=0
  for(const a of [1,2])for(const b of [1,2])for(const c of [0,1,2]){
    const contains=v=>p['plane'+a+b](...v,c)
    if(seals.some(contains))continue
    total=p.add(total,1)
    accepted=p.add(accepted,contains(target))
  }
  requireTest(total>0,'A seal must leave a possible arrangement')
  return [accepted,total]
}
function orchardPrediction(p,edits){
  const swaps=new Map()
  for(const [id,op] of edits){
    requireTest(op==='swap'&&/^[AB][0-4]$/.test(id),'This reading covers port swaps along the two chains')
    swaps.set(id,p.toggle(swaps.get(id)??0))
  }
  // In the original layout a wrong exit leads to X or Y. Neither sink
  // can ever reach frost. Keep the self-loop on each terminal chamber.
  const advance=(chain,i,port)=>{
    const next=p.step(i,port,swaps.get(chain+i)??0)
    requireTest(next>=-1&&next<=4,'A stage must name a chamber or the clear sink')
    return next
  }
  function shortest(chain){
    const queue=[[0,0]],seen=new Set()
    for(const [i,d] of queue){
      if(p.frost(i))return d
      if(seen.has(i))continue
      seen.add(i)
      for(const port of [0,1])queue.push([advance(chain,i,port),d+1])
    }
    throw Error('No route to frost')
  }
  if(p.frost)return !!p.equal(shortest('A'),shortest('B'))
  const queue=[[0,0]],seen=new Set()
  for(const [a,b] of queue){
    if(!p.equal(a,b))return false
    const key=a+','+b
    if(seen.has(key))continue
    seen.add(key)
    for(const port of [0,1])queue.push([advance('A',a,port),advance('B',b,port)])
  }
  return true
}
const predictWith={
  layer:(p,v)=>1+p.held(...v),threads:(p,v)=>!!p.shared(...tenths(v)),
  garden:gardenPrediction,choir:voicePrediction,lattice:weightPrediction,orchard:orchardPrediction
}
export function predict(id,graphs,input){
  return graphs.map((g,i)=>predictWith[id](program(g,expressions[id][i]),input))
}

// This comparator is separate from both proposed readings. It receives two
// exact ratios only after the readings have been evaluated.
const fractionTest=compile(build('(= (* x h) (* y z))'))
export function equivalent(id,a,b){
  if(id!=='lattice')return a===b
  for(const pair of [a,b])requireTest(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isSafeInteger)&&pair[1]>0)
  const answer=fractionTest.run([...a,...b]).result
  requireTest(answer!==null,'Fraction comparison exceeds the editor range')
  return answer===1
}

// These are the only calls to the reference instruments. A graph never receives
// an observation from this table, including the common opening observation.
const observe={
  layer:pearlDepth,threads:room,garden:buds,choir:points=>voice(...points),
  lattice:seals=>{
    const {count,total}=lattice.fraction(seals.reduce(lattice.act,lattice.reset()),target)
    return [count,total]
  },
  orchard:edits=>sameOrganism('A0','B0',edits)
}
const sealed=new WeakSet()
export function seal(id,graphs=readings(id),change=examples[id][1]){
  const opening=examples[id][0],probe=structuredClone(change)
  requireTest(graphs.length===2)
  const shared=predict(id,graphs,opening)
  const common=observe[id](opening)
  requireTest(shared.every(v=>equivalent(id,v,common)),id+' must fit the opening')
  const forecasts=predict(id,graphs,probe)
  requireTest(!equivalent(id,...forecasts),id+' needs a separating test')
  const record=freeze({id,graphs:structuredClone(graphs),opening,common,shared,probe,forecasts})
  sealed.add(record)
  return record
}
export function reveal(record){
  requireTest(sealed.has(record),'Seal predictions before testing the changed case')
  const {id,probe,forecasts}=record
  const observed=observe[id](probe)
  return freeze({observed,matches:forecasts.map(value=>equivalent(id,value,observed))})
}
