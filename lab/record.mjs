// Deterministic recorded player. No privileged state enters the construction.
// The replay file emitted by the author command includes both pre-outcome snapshots.
import {recordWitness} from '../src/witness.mjs'
import {fresh,observe,pin,contrast,seal,reveal,decide,observations,evidence,boundaryStep} from '../src/inquiry.mjs'
import {build} from './notation.mjs'
import {simulate,domain,key,same,isReserved,lane,achieves} from '../src/physics.mjs'
import {compile} from '../src/model.mjs'
export function buildSolution(w,alt=false){
  return alt?build(w.alternative,w.alternativeSeal,'Field'):build(w.model,w.seal,'Trace')
}
// Compare the readings' own forecasts before playing either setup. At level
// nine seek a shared anchor where only one reading expects an edge reversal.
function experiment(w,probes,run,guess){
  const disagrees=v=>guess(v).result!==run(v).result
  if(w.level!==9)return {point:probes.find(disagrees)}
  const controls=[w.opening,...probes].filter(v=>!disagrees(v))
  for(const point of probes.filter(disagrees)){
    const control=controls.find(v=>boundaryStep(v,point)&&run(v).result!==run(point).result)
    if(control)return {control,point}
  }
  return {}
}
// Plan follow-up controls from the proposed model. Reversed visits also
// change which preparation / rim condition gets investigated first.
function followUp(w,d,probes,training,run,alt){
  const cases=[]
  if(w.level===7){
    for(const measured of probes){
      if(measured[3]===0)continue
      const rest=[...measured.slice(0,3),0]
      if(isReserved(w,rest)||run(rest).result===run(measured).result)continue
      cases.push(...(alt?[measured,rest]:[rest,measured]))
      break
    }
  }
  if(w.level===9){
    const inside=probes.find(v=>v[3]===d.v[3]&&v.slice(0,3).every(n=>Math.abs(n)<2)&&
      !d.events.some(e=>same(e.v,v)))
    if(inside)cases.push(inside)
  }
  if(w.shield){
    const goals=[[1,1],[0,1],[null,0]]
    if(alt)goals.reverse()
    for(const [effect,rim] of goals){
      const meets=({result,guard})=>guard===rim&&(effect===null||result===effect)
      if(observations(d).some(e=>meets(e.outcome)))continue
      const proposed=probes.find(v=>meets(run(v)))
      if(proposed)cases.push(proposed)
    }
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
  const choices=lane(w.goal)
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
  d.plan=choices.find(v=>achieves(w,w.goal,v,run))
  if(!d.plan)throw Error(w.id+' no plan')
  d.predictions=[...w.forecast,w.goal.from,d.plan].map(v=>run(v))
  return d
}
export function attempt(w,d){
  const run=compile(d.model,w).run
  return {trial:w.id,entries:d.events.length,observed:observations(d).length,first:simulate(w,w.opening),
    plan:key(d.plan),forecast:d.predictions,alternative:run(w.forecast[0])}
}
