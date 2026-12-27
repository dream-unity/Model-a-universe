import {quotient} from './quotient.mjs'
import assert from 'node:assert/strict'
import {prepare} from './setup.mjs'
import {screen} from './similarity.mjs'
import {review} from './review.mjs'
import {register} from './history.mjs'
import {advance,newProfile,resolveSubmission} from '../src/progress.mjs'
import {grader} from '../src/assess.mjs'
import {record} from './record.mjs'
import {books} from './books.mjs'

// Comparing both ways discards only indistinguishable input ticks. A draft
// already rejected for copying an earlier survivor stays in the comparison
// set. It cannot retroactively disqualify that survivor or excuse a new copy.
export function sharedMechanisms(active,history) {
  const current=new Set(active.map(w=>w.id))
  const prior=new Map(history.map(w=>[w.id,w]))
  const audit=quotient([...active,...history])
  return audit.matches.filter(({forward:{source,target}})=>{
    if(!current.has(source)&&!current.has(target))return false
    if(prior.get(source)?.rejectedCopyOf===target||prior.get(target)?.rejectedCopyOf===source)return false
    return true
  })
}
export function evaluate(candidate,previous=books) {
  const stripped=screen([candidate],[...previous,...register])
  const closest=stripped.nearest[candidate.id]
  if(stripped.uncertain.length)return {result:'rejected',matches:stripped.uncertain}
  const matches=sharedMechanisms([candidate],[...previous,...register])
  if(matches.length)return {result:'rejected',reason:'Equivalent after regrouping the inputs',matches}
  const inspected=review(prepare(candidate))
  // A behavioural screen can flag, but cannot provide independent design review.
  return {result:'eligible for local testing',closest,inspected}
}
export function demonstration(){
  const previous=books.slice(0,-1)
  const candidate=books.at(-1)
  const admitted=evaluate(candidate,previous)
  assert.equal(admitted.result,'eligible for local testing')
  // Prove replenishment at the exhausted level. This is an isolated profile
  // and queue. There are no writes to a real fieldbook or to the play build.
  const pool=previous.filter(w=>w.level===candidate.level).map(prepare)
  let state=newProfile('workshop')
  const start={random:()=>0,now:50,catalog:pool}
  state=advance(state,{type:'start',fixed:candidate.level},start)
  for(const [i] of pool.entries())state=advance(state,{type:i?'skip':'recognise'},{...start,now:60+i})
  assert.equal(state.trial,null)
  const before=state.history.length
  const extra=prepare(candidate)
  const catalog=[...pool,extra]
  state=advance(state,{type:'next'},{catalog,now:80})
  assert.equal(state.trial.worldId,candidate.id)
  const work=record(extra,true)
  state=advance(state,{type:'submit',answers:work,draft:work},{catalog,now:500})
  state=resolveSubmission(state,{catalog,now:501,grade:grader(catalog)})
  assert.equal(state.trial.verdict.result,1)
  const replenished={exhaustedAfter:before,newWorld:state.trial.worldId,fixed:state.fixed,
    verdict:state.trial.verdict.result,adaptive:[state.level,state.run]}
  const disguise=(id,fields)=>({...candidate,id,...fields})
  const attacks=[
    disguise('u9901',{premise:'A different name',demand:'language',kind:1}),
    disguise('u9902',{sense:'sound',kind:2,rule:(x,y,z,h)=>{
      // The new instrument reports thousandths, mirrors X, rotates the axes
      // and reverses the direction of the preliminary event.
      const readings=[-z*1000,x*1000,y*1000]
      return candidate.rule(...readings.map(v=>v/1000),-h)
    }}),
    disguise('u9903',{kind:3,rule:(x,y,z,h)=>{
      const [main,rim]=candidate.rule(x,y,z,h)
      const decorativeEcho=[x+y+z,h,.5*(x-y)]
      return [main,rim,decorativeEcho]
    }})
  ]
  const refused=attacks.map(attack=>{
    const test=evaluate(attack)
    assert.equal(test.result,'rejected')
    assert.ok(test.matches.some(p=>p.right===candidate.id&&p.misses===0))
    return test.matches
  })
  return {candidate:candidate.id,against:previous.length+register.length,admission:admitted.result,replenished,closest:admitted.closest,refused}
}
