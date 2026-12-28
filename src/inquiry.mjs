import {related} from './comparisons.mjs'
import {distinctionProblem} from './distinction.mjs'
import {compile,blank} from './model.mjs'
import {twoMoves,domain,simulate,legal,same,distance,isReserved,key,shifted} from './physics.mjs'

const distinctionVersion=2
export const demands=[
  '',
  'Find a placement where the first effect disappears.',
  'Keep one effect while changing at least two directions. Then break the match by changing just one direction at either position.',
  'Start from a recording both readings explain. Change just one direction, seal different predictions and find a changed event.',
  'Start from one recording. Change only H to alter the outcome. Return to that recording and alter the outcome by changing one spatial direction alone.',
  'Find a change of H that switches the result. Reproduce that same switch with the same two H settings at a second site differing in at least two directions.',
  'Change only H until the effect changes. Keeping that new H, find another position where the original effect returns.',
  'Compare a site with and without measurement. Send a tracer along the same path on both recordings and find a change in its destination.',
  'Use one control in two settings. In one pair change only the rim. In the other change only the event while the rim stays sealed.',
  'Start from a recording both readings explain. Move one axis between 1 and 2 or −1 and −2. Seal different predictions and find a changed event. Check a separate position with every axis inside the edges.',
  'Use one control both to switch the rim alone and, in another pair, to change the distant event while keeping the seal. Also isolate an effect of H.'
]
export function fresh(w,at=Date.now()){
  const v=w.opening.slice()
  return {worldId:w.id,version:w.version,v,mark:'',question:'',pins:[],readings:[blank(),blank()],
    model:blank(),events:[{kind:'opening',distinctionVersion,at,v:v.slice(),outcome:simulate(w,v)}],decision:null,
    via:null,predictions:Array.from({length:twoMoves(w.goal)?5:4},()=>({result:null,guard:null})),plan:null,
    notes:'',help:[],revisions:[],transfer:null}
}
export const observations=d=>d.events.filter(e=>e.outcome)
export const lastLock=d=>d.events.findLast(e=>e.kind==='seal')
export const pending=d=>d.events.at(-1)?.kind==='seal'
export function view(w,d,v=d.v){
  if(!legal(w,v))return null
  return d.events.findLast(e=>e.outcome&&same(e.v,v))?.outcome??null
}
export function observe(w,d,at=Date.now()){
  if(pending(d))throw Error('Reveal the sealed test first.')
  if(!legal(w,d.v)||isReserved(w,d.v))throw Error('This placement is reserved for the final test. Try another.')
  const recorded=view(w,d)
  if(recorded)return recorded
  const event={kind:'sample',v:d.v.slice(),at,outcome:simulate(w,d.v)}
  d.events.push(event)
  return event.outcome
}
export function pin(d,event,phase){
  if(!d.events[event]?.outcome||![0,1].includes(phase))return
  const i=d.pins.findIndex(p=>p.event===event&&p.phase===phase)
  if(i>=0)d.pins.splice(i,1)
  else d.pins=[...d.pins.slice(-1),{event,phase}]
}
// A single spatial step onto or off either outer tick. The preparation and
// the other two axes must stay fixed. A jump across the centre cannot qualify.
export function boundaryStep(a,b){
  if(a[3]!==b[3]||distance(a,b)!==1)return false
  const i=a.findIndex((n,j)=>n!==b[j])
  return Math.abs(a[i]-b[i])===1&&Math.max(Math.abs(a[i]),Math.abs(b[i]))===2
}
function boundaryEvidence(obs){
  const interior=obs.filter(e=>e.v.slice(0,3).every(n=>Math.abs(n)<2))
  if(!interior.length)return false
  const prior=new Map()
  for(const e of obs){
    if(e.kind==='reveal'&&e.boundary&&boundaryStep(e.boundary,e.v)){
      const control=prior.get(key(e.boundary))
      if(control&&control.outcome.result!==e.outcome.result&&
        interior.some(other=>!same(other.v,e.v)&&!same(other.v,e.boundary)))return true
    }
    prior.set(key(e.v),e)
  }
  return false
}
export function evidence(w,obs) {
  return w.level===9?boundaryEvidence(obs):!!related(w,obs)
}
const controlled=w=>w.level===3||w.level===9
const adjacent=(w,a,b)=>w.level===9?boundaryStep(a,b):distance(a,b)===1
const bit=n=>n===0||n===1
const ink=s=>typeof s==='string'&&!!s.trim()&&s.length<=160
const seen=(list,v)=>list.some(e=>e.outcome&&same(e.v,v))
const validPins=(log,pins)=>Array.isArray(pins)&&pins.length===2&&
  pins.every(p=>Number.isInteger(p.event)&&log[p.event]?.outcome&&bit(p.phase))&&
  (pins[0].event!==pins[1].event||pins[0].phase!==pins[1].phase)
// Earlier saves have no distinction version. Keep their original acceptance
// criteria, including pending experiments that have yet to be revealed.
function legacyInformative(w,a,b) {
  if(!a.sources.length||!b.sources.length||a.structure===b.structure)return false
  const varied=[false,false]
  const outputs=[[],[]]
  const points=domain(w)
  for(const v of points){
    for(const [i,c] of [a,b].entries()){
      const r=c.run(v).result
      outputs[i].push(r)
      if(r===0)varied[i]=true
    }
  }
  if(!varied.every(Boolean))return false
  // A single ad hoc exception anywhere in the domain cannot establish a
  // repeatable distinction. Unknown outputs cannot supply a disagreement.
  let disagreements=0
  for(let i=0;i<points.length;i++){
    const left=outputs[0][i],right=outputs[1][i]
    if(bit(left)&&bit(right)&&left!==right)disagreements++
    if(disagreements>=2)break
  }
  if(disagreements<2)return false
  // A constant shift of one one-dimensional threshold is a knob adjustment.
  const relevant=outputs.map(vals=>[0,1,2,3].filter(j=>{
    const groups=new Map()
    for(const [i,v] of points.entries()){
      const k=key(shifted(v,j,0))
      if(groups.has(k)&&groups.get(k)!==vals[i])return true
      groups.set(k,vals[i])
    }
    return false
  }))
  if(relevant[0].length===1&&same(relevant[0],relevant[1])){
    return !outputs.every(col=>{
      const seq=[...new Map(points.map((v,i)=>[v[relevant[0][0]],col[i]])).values()]
      return seq.filter((n,i)=>i&&n!==seq[i-1]).length===1
    })
  }
  return true
}
// A reading is a construction, not a field where a player can type its answer.
export function contrast(w,d) {
  return checkContrast(w,d,distinctionVersion)
}
function checkContrast(w,d,version) {
  if(!ink(d.mark)||!ink(d.question)||!validPins(d.events,d.pins))
    return {reason:'Pin two moments, name your mark and choose a question.'}
  if(!legal(w,d.v)||isReserved(w,d.v))return {reason:'Choose an unreserved test position.'}
  if(seen(d.events,d.v))return {reason:'This result is already known. Change at least one reading on the instrument.'}
  if(!Array.isArray(d.readings)||d.readings.length!==2)return {reason:'Build two readings of the opening.'}
  const models=d.readings.map(p=>compile(p,{...w,shield:false}))
  if(models.some(c=>!c.valid||!c.sources.length))return {reason:'Connect both readings to observations and choose their outputs.'}
  if(models.some(c=>c.run(w.opening).result!==d.events[0].outcome.result))return {reason:'Both readings need to explain the opening. Check them on the first recording.'}
  const predictions=models.map(c=>c.run(d.v).result)
  if(!predictions.every(bit))return {reason:'Each reading must predict 0 or 1 here. Try a comparison.'}
  if(predictions[0]===predictions[1])return {reason:'Both readings predict the same event here. Find a different experiment.'}
  const reason=version===distinctionVersion?distinctionProblem(w,d.readings,models):
    legacyInformative(w,...models)?'':'This record does not show a repeatable distinction.'
  if(reason)return {reason}
  if(controlled(w)){
    // Never consult the future. Keep every adjacent recording explained by
    // both ideas, so a test next to multiple edges can use any of them.
    const controls=[]
    for(const [i,e] of d.events.entries()){
      if(e.outcome&&adjacent(w,e.v,d.v)&&models.every(m=>m.run(e.v).result===e.outcome.result))controls.push(i)
    }
    return {predictions,controls}
  }
  return {predictions}
}
export function seal(w,d,at=Date.now()){
  if(pending(d))throw Error('A test is already sealed.')
  const check=contrast(w,d)
  if(check.reason)throw Error(check.reason)
  const {mark,question,pins,v,readings}=d
  d.events.push(structuredClone({kind:'seal',distinctionVersion,at,mark,question,pins,v,readings,...check}))
  d.decision=null
}
function changedControl(log,lock,outcome){
  const i=lock.controls.find(j=>log[j].outcome.result!==outcome.result)
  return i===undefined?null:log[i].v.slice()
}
export function reveal(w,d,at=Date.now()){
  if(!pending(d))throw Error('Seal the predictions first.')
  const index=d.events.length-1, lock=d.events[index]
  d.v=lock.v.slice()
  const event={kind:'reveal',at:Math.max(at,lock.at+1),v:d.v.slice(),index,outcome:simulate(w,d.v)}
  if(controlled(w))event[w.level===9?'boundary':'control']=changedControl(d.events,lock,event.outcome)
  d.events.push(event)
  return event
}
export function decide(d,action,at=Date.now()){
  const index=d.events.findLastIndex(e=>e.kind==='reveal')
  if(pending(d)||index<0||!['A','B','combine','revise'].includes(action))throw Error('Compare the two readings first.')
  d.decision={index,action,at:Math.max(at,d.events[index].at)}
  d.revisions.push(structuredClone({...d.decision,prior:d.model}))
}
export function replayEvidence(w,d) {
  if(d.worldId!==w.id||d.version!==w.version||!Array.isArray(d.events)||!d.events.length||d.events.length>domain(w).length*2)return false
  const log=[]
  let time=-Infinity,modern=false
  for(const [i,e] of d.events.entries()){
    if(!Number.isFinite(e.at)||e.at<time||!legal(w,e.v)||isReserved(w,e.v))return false
    time=e.at
    if(i===0&&(e.kind!=='opening'||!same(e.v,w.opening)))return false
    if(log.at(-1)?.kind==='seal'&&e.kind!=='reveal')return false
    if(e.kind==='opening'||e.kind==='seal'){
      // An existing investigation may be continued under newer rules. Once
      // a current entry appears, no later seal can drop back to the old rules.
      if(e.distinctionVersion===distinctionVersion)modern=true
      else if(modern||e.distinctionVersion!==undefined)return false
    }
    if(e.kind==='seal'){
      const check=checkContrast(w,{...e,events:log},e.distinctionVersion)
      if(check.reason||!same(e.predictions,check.predictions)||e.outcome)return false
      if(controlled(w)&&(!Array.isArray(e.controls)||!same(e.controls,check.controls)))return false
    } else {
      if(!['sample','opening','reveal'].includes(e.kind)||i&&e.kind==='opening'||seen(log,e.v))return false
      const real=simulate(w,e.v)
      if(real.result!==e.outcome?.result||real.guard!==e.outcome?.guard)return false
      if(e.kind==='reveal'){
        const lock=log.at(-1)
        if(lock?.kind!=='seal'||lock.at>=e.at||e.index!==i-1||!same(lock.v,e.v))return false
        if(controlled(w)){
          const expected=changedControl(log,lock,real)
          const preceding=w.level===9?e.boundary:e.control
          const matches=expected?Array.isArray(preceding)&&same(preceding,expected):preceding===null
          if(!matches)return false
        }
      }
    }
    log.push(e)
  }
  const last=log.findLastIndex(e=>e.kind==='reveal')
  const choice=d.decision
  if(last<0||pending(d)||choice?.index!==last||!Number.isFinite(choice.at)||choice.at<log[last].at||
    !['A','B','combine','revise'].includes(choice.action))return false
  return evidence(w,observations(d))
}
