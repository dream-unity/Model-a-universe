import {related} from './comparisons.mjs'
import {observations,lastLock,boundaryStep} from './inquiry.mjs'
import {compile,describe} from './model.mjs'
import {same} from './physics.mjs'
import {raw,description} from './stage.mjs'
import {btn,esc,icon,showSheet} from './ui.mjs'

function boundary(obs){
  for(const test of obs){
    if(!test.boundary||!boundaryStep(test.boundary,test.v))continue
    const control=obs.find(e=>same(e.v,test.boundary))
    const interior=obs.find(e=>!same(e.v,test.v)&&!same(e.v,test.boundary)&&e.v.slice(0,3).every(n=>Math.abs(n)<2))
    if(control&&interior)return [control.v,test.v,interior.v]
  }
}
export function usedEvidence(w,d){
  const obs=observations(d)
  const example=w.level===9?boundary(obs):related(w,obs)
  return (example||[]).map(v=>d.events.findIndex(e=>e.outcome&&same(e.v,v)))
}

const captions=[
  [],['First event','Changed effect'],
  ['Kept effect','One change broke the match','Another arrangement preserved it'],
  ['Common evidence','One control changed the outcome'],
  ['Shared starting point','Changed preparation','Changed position'],
  ['First site','New preparation','Other site','Same change in preparation'],
  ['Original unit','Changed past','A new position restored the match'],
  ['Untouched','Measured'],
  ['First condition','Same event, opposite rim','Sealed','Other event, still sealed'],
  ['Earlier agreement','One step at the edge','Separate interior check'],
  ['First condition','Only the rim changed','Sealed','Other event, still sealed','Same site','Changed preparation']
]
const decisions={A:'Kept A',B:'Kept B',combine:'Combined both',revise:'Started a new model'}
function reading(w,d,index,label,mask){
  const item=d.events[index]
  return btn('listenBack:'+index,`<span><small>${esc(label)} · ${esc(raw(w,item.v,mask))}</small>
    <strong>${esc(description(w,item.outcome,mask))}</strong></span>${icon('loop',17)}`,'replay')
}
export function openEvidence(w,d,mask){
  const records=usedEvidence(w,d)
  const lock=lastLock(d),start=lock&&d.events.indexOf(lock)
  const test=lock&&d.events[start+1]
  const groups=d.events.flatMap((e,i)=>e.kind==='seal'&&d.events[i+1]?.kind==='reveal'?[i]:[])
  const trip=w.level===6&&records.length===3?records.map(i=>compile(d.model,w).run(d.events[i].v,true)):null
  // Highlight the player's own reusable definition without requiring a name
  // or privileging a particular internal account of identity.
  const equivalent=trip&&d.model.rows.find(r=>{
    const [a,b,c]=trip.map(v=>v.trace[r.id])
    return a!=null&&b!=null&&a===c&&a!==b&&compile(d.model,w).active.has(r.id)
  })
  const shots=d.witnesses||[]
  const differences=groups.map(i=>{
    const e=d.events[i],next=d.events[i+1]
    const choices=d.revisions.filter(r=>r.index===i+1)
    const choice=choices.at(-1)?.action
    const ids=e.readings.map(p=>describe(p,p.out))
    return `<details class="fold" ${i===start?'open':''}>
      <summary>${esc(e.mark)} · ${esc(e.question)}</summary>
      <p>${new Date(e.at).toLocaleString()} · Predictions saved before the event</p>
      <div class="two">${ids.map((id,j)=>`<div><strong>${j?'B':'A'} · ${esc(id)}</strong><br>${mask?'':esc(description({...w,shield:false},{result:e.predictions[j]},false))}</div>`).join('')}</div>
      ${reading(w,d,i+1,'Sealed experiment',mask)}
      <p>${mask?'':(e.predictions[0]===next.outcome.result?'A':'B')+' predicted this effect. '}${choice?decisions[choice]+'.':''}</p></details>`
  }).reverse().join('')
  showSheet('Your evidence',`
    ${records.length?`<h3>Recordings that worked together</h3><div class="entries">${records.map((id,i)=>reading(w,d,id,captions[w.level][i],mask)).join('')}</div>`:''}
    ${equivalent?`<p>Your mark “${esc(describe(d.model,equivalent.id))}” gives the same value in the first and third recordings and changes in the second.</p>`:''}
    ${shots.length?`<p>${shots.length} tracer paths are preserved with the recordings.</p>${btn('evidenceTracer','Inspect the paths','secondary full')}`:''}
    ${test?differences:''}
    ${d.comparisons?.length?`<p>${d.comparisons.length} earlier checks on whether two readings could be separated.</p>`:''}
    <p class="hint">Only your recordings are used here. Different recorded routes can support the same idea.</p>
    ${btn('close','Return','secondary full')}`)
}
