// Deterministic recorded player. No privileged state enters the construction.
// The replay file emitted by the author command includes both pre-outcome snapshots.
import {related} from '../src/comparisons.mjs'
import {recordWitness} from '../src/witness.mjs'
import {fresh,observe,pin,contrast,seal,reveal,decide,observations,evidence,boundaryStep} from '../src/inquiry.mjs'
import {build} from './notation.mjs'
import {simulate,domain,key,same,distance,isReserved,routeOptions,questions,achieves} from '../src/physics.mjs'
import {compile} from '../src/model.mjs'
export function buildSolution(w,alt=false){
  return alt?build(w.alternative,w.alternativeSeal,'Field'):build(w.model,w.seal,'Trace')
}
// Compare the readings' own forecasts before playing either setup. At level
// nine seek a shared anchor where only one reading expects an edge reversal.
function experiment(w,probes,run,guess){
  const disagrees=v=>guess(v).result!==run(v).result
  if(w.level!==9&&w.level!==3)return {point:probes.find(disagrees)}
  const controls=[w.opening,...probes].filter(v=>!disagrees(v))
  for(const point of probes.filter(disagrees)){
    const control=controls.find(v=>(w.level===9?boundaryStep(v,point):distance(v,point)===1)&&run(v).result!==run(point).result)
    if(control)return {control,point}
  }
  return {}
}
// Plan follow-up controls from the proposed model. Reversed visits also
// change which preparation / rim condition gets investigated first.
function followUp(w,d,probes,training,run,alt){
  const cases=[]
  if(![1,3,9].includes(w.level)){
    const predicted=[...observations(d),...probes.map(v=>({v,outcome:run(v)}))]
    const targets=related(w,predicted)
    if(targets)cases.push(...(alt?targets.reverse():targets))
  }
  if(w.level===9){
    const inside=probes.find(v=>v[3]===d.v[3]&&v.slice(0,3).every(n=>Math.abs(n)<2)&&
      !d.events.some(e=>same(e.v,v)))
    if(inside)cases.push(inside)
  }
  return [...cases,...training,...probes]
}
export function record(w,alt=false) {
  let tick=100
  const d=fresh(w,tick++)
  pin(d,0,0);pin(d,0,1)
  d.mark=alt?'δ':'ϕ'
  d.question=alt?'Can a different arrangement keep my mark?':'When will my mark stop recurring?'
  if(w.level===9)d.question=alt?'Can one step break this agreement?':'Which prediction survives at the edge?'
  const p=buildSolution(w,alt)
  const probes=domain(w).filter(v=>!isReserved(w,v)&&!same(v,w.opening))
  const training=w.training.flat()
  const choices=routeOptions(w.goal)
  if(alt){
    probes.reverse()
    training.reverse()
    choices.reverse()
  }
  const run=compile(p,w).run
  const rivals=w.rival?[w.rival]:['x','y','z',...(w.history?['h']:[])].flatMap((a,i)=>[
    '(= '+a+' '+w.opening[i]+')','(= (abs '+a+') '+Math.abs(w.opening[i])+')'
  ])
  // A consistent partial rival is tested on a point whose future differs.
  let ok=false
  for(const text of rivals){
    const q=build(text,'','Local')
    const guess=compile(q,w).run
    d.readings=[p,q]
    const {control,point}=experiment(w,probes,run,guess)
    if(!point)continue
    d.v=point
    if(contrast(w,d).reason)continue
    if(control){
      d.v=control
      observe(w,d,tick++)
      d.v=point
    }
    ok=true
    break
  }
  if(!ok)throw Error(w.id+' has no separating comparison.')
  seal(w,d,tick++)
  reveal(w,d,tick++)
  decide(d,'A',tick++)
  d.model=structuredClone(p)
  for(const v of followUp(w,d,probes,training,run,alt)){
    if(evidence(w,observations(d)))break
    d.v=v
    observe(w,d,tick++)
  }
  if(!evidence(w,observations(d)))throw Error(w.id+' insufficient exploration')
  if(w.level===7)for(const [i,e] of d.events.entries()){
    if(e.outcome)recordWitness(w,d,i,alt?'far':'left',tick++)
  }
  const selected=choices.find(r=>achieves(w,w.goal,r.to,run,r.via))
  if(!selected)throw Error(w.id+' no plan')
  d.via=selected.via
  d.plan=selected.to
  d.predictions=questions(w,d).map(v=>run(v))
  return d
}
export function attempt(w,d){
  const run=compile(d.model,w).run
  return {trial:w.id,entries:d.events.length,observed:observations(d).length,first:simulate(w,w.opening),
    plan:key(d.plan),forecast:d.predictions,alternative:run(w.forecast[0])}
}
