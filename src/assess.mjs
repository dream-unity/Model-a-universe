import {hasWitness} from './witness.mjs'
import {compile} from './model.mjs'
import {domain,simulate,achieves,outcomeEqual,isReserved,isRoute,questions,twoMoves} from './physics.mjs'
import {replayEvidence,observations,evidence,demands,pending} from './inquiry.mjs'

const bit=v=>v===0||v===1
const complete=(w,t)=>bit(t?.result)&&(w.shield?bit(t.guard):t.guard===null)
export function requirements(w,d){
  if(pending(d))return 'Reveal your sealed experiment.'
  if(!d.decision)return 'Test two readings, then choose what to keep or revise.'
  if(!evidence(w,observations(d)))return demands[w.level]
  if(!hasWitness(w,d))return 'Send a tracer along the same path at the same site, once untouched and once measured. Find a change in its destination.'
  const machine=compile(d.model,w)
  if(!machine.valid||!machine.sources.length)return 'Connect an observation to a final output in your model.'
  if(!domain(w).every(v=>complete(w,machine.run(v))))return 'Finish the model so it always produces 0 or 1. Check for a cycle or an undefined operation.'
  if(!isRoute(w.goal,d.plan,d.via))return twoMoves(w.goal)?'Choose both moves. Change each indicated setting once.':'Choose a different legal position for the intervention.'
  if(d.predictions?.length!==questions(w,d).length||!d.predictions.every(t=>complete(w,t)))return 'Give a forecast for each setup, including before and after your chosen move.'
  if(!replayEvidence(w,d))return 'The record does not establish a fair test. Preserve this page and check your experiment.'
  return ''
}
export function gradeWorld(w,d){
  const message=requirements(w,d)
  if(message)return {result:0,reason:'draft',message}
  const {run}=compile(d.model,w)
  const explicit=questions(w,d)
  const judge=(v,via)=>{
    const actual=simulate(w,v),predicted=run(v)
    return outcomeEqual(actual,predicted)?null:{v,actual,predicted,via}
  }
  // Replay in observed order before examining the unseen portion. Each legal
  // preparation + placement is a full reachable trace through the one-event horizon.
  const ordered=[...observations(d).map(e=>e.v),...explicit,...domain(w)]
  let mismatch=null,observableFailure=false
  const seen=new Set()
  for(const v of ordered){
    const k=v.join(',')
    if(seen.has(k))continue
    seen.add(k)
    const err=judge(v,'model')
    if(err&&!isReserved(w,v))observableFailure=true
    if(!mismatch&&err)mismatch=err
  }
  // A model that matches every possible discovery experiment but differs
  // on protected placements exposes an identification problem. Keep the
  // record without releasing an unseen outcome or changing the streak.
  if(mismatch&&!observableFailure)return {result:0,reason:'ambiguity',
    message:'Your model fits every exploratory case. This test needs more evidence. Your streak is unchanged. You can flag the question for review.'}
  const wrong=explicit.findIndex((v,i)=>!outcomeEqual(simulate(w,v),d.predictions[i]))
  const plan=achieves(w,w.goal,d.plan,undefined,d.via)&&achieves(w,w.goal,d.plan,run,d.via)
  const checks={inquiry:true,model:!mismatch,forecast:wrong<0,intervention:plan}
  if(!mismatch&&wrong>=0){
    const v=explicit[wrong]
    mismatch={v,actual:simulate(w,v),predicted:d.predictions[wrong],via:'forecast',index:wrong}
  }
  if(!mismatch&&!plan){
    const broken=twoMoves(w.goal)&&!simulate(w,d.via).guard
    const v=broken?d.via:d.plan
    const actual=simulate(w,v)
    mismatch={v,actual,predicted:{result:broken?actual.result:w.goal.target,guard:w.shield?1:null},
      via:'intervention',stage:broken?'intermediate':'destination'}
  }
  const lock=d.events[d.decision.index-1],outcome=d.events[d.decision.index].outcome
  return {result:mismatch?-1:1,checks,mismatch,covered:seen.size,
    distinction:{mark:lock.mark,question:lock.question,predictions:lock.predictions,
      retained:d.decision.action,observed:outcome.result,test:lock.v},
    challenge:explicit.map(v=>({v,actual:simulate(w,v),model:run(v)}))}
}
export function grader(catalog) {
  return (id,d,trial)=>{
    const w=catalog.find(x=>x.id===id&&x.version===trial.version)
    if(!w||w.level!==trial.level||d.worldId!==id||d.version!==trial.version)
      return {result:0,reason:'version',message:'This record belongs to another edition.'}
    return gradeWorld(w,d)
  }
}
