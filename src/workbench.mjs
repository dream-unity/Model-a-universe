import {witnessButton} from './witness-view.mjs'
import {hasWitness} from './witness.mjs'
import {btn,ib,esc,options,pressed,disabled,icon} from './ui.mjs'
import {compile,operators,signs,constants,inputs,describe} from './model.mjs'
import {observations,contrast,view,evidence,demands,pending,lastLock} from './inquiry.mjs'
import {outcomes} from './scene.mjs'
import {raw,description,names,resultText} from './stage.mjs'
import {lane,twoMoves,firstSteps,nextSteps,isReserved,same,simulate} from './physics.mjs'
import {requirements} from './assess.mjs'
const muted=x=>`<p class="hint">${x}</p>`
const head=(s,k='')=>`<div class="panelTitle"><h2>${s}</h2>${k}</div>`
const glyphs=['◇','⌁','◌','⦿','✧','∿']
const sealNames=['Open','Sealed']
const introHelp=()=>btn('manual','How to use the editor','textbtn')
const named=(w,model,atom)=>atom==='h'?(w.level===7?'H · Measure':'H · Past'):inputs.includes(atom)?atom.toUpperCase():describe(model,atom)
const codes=w=>outcomes(w.kind).map((s,i)=>`<b>${i}</b> ${w.sense==='sight'?s:i===0?'One click':'Two clicks'}`).join(' <span>·</span> ')+(w.shield?'<br>Rim &nbsp; <b>0</b> Open · <b>1</b> Sealed':'')
export const ruleKey=w=>`<div class="ruleKey">${codes(w)}</div>`
function recordTable(w,d,mask,p,model=false){
  const run=p?compile(p,w).run:null
  return `<div class="tape">${d.events.map((e,i)=>{
    if(!e.outcome)return ''
    const r=run?.(e.v)
    const tag=i===0?'Opening':e.kind==='reveal'?'Test':'Observation'
    const msg=description(w,e.outcome,mask)
    const status=run&&!mask?(r.result==null||model&&w.shield&&r.guard==null?'?':r.result===e.outcome.result&&(!model||r.guard===e.outcome.guard)?'Match':'Miss'):''
    const trace=mask?'Listen to recording '+(i+1):raw(w,e.v,false)
    return btn('record:'+i,`<span><small>${tag} · ${trace}</small><strong>${msg}</strong></span>${run?`<span class="${status==='Match'?'good':'warm'}">${status}</span>`:icon('loop',16)}`,'replay',pressed(same(d.v,e.v)))
  }).reverse().join('')}</div>`
}
function rowText(mark,op,a,b){
  return `<span>${esc(mark)}</span><span>←</span><span>${esc(a)} ${esc(op)} ${esc(b)}</span>`
}
function editor(w,d,p,model,mask,editorState){
  const from=inputs.slice(0,w.history?4:3)
  const refs=p.rows.map(r=>r.id)
  const {active,run}=compile(p,{...w,shield:w.shield&&model})
  const output=run(d.v,true)
  const optionsFor=(selected,id='',end=false)=>options([['',end?'Choose a mark':'…'],
    ...refs.filter(k=>k!==id).map(k=>[k,describe(p,k)]),
    ...(end?[]:[...from.map(k=>[k,named(w,p,k)]),...constants])],selected)
  const ops=[['','Choose a relationship'],...Object.entries(operators).map(([k,[n]])=>[k,n])]
  const rows=p.rows.map((r,i)=>{
    const op=operators[r.op],title=describe(p,r.id)
    const label=rowText(title,signs[r.op]||'…',named(w,p,r.a),op?.[1]===2?named(w,p,r.b):'')
    const tag=active.has(r.id)?'':'loose'
    const open=editorState.open.has(r.id)
    const result=mask?'♪':output.trace[r.id]
    const pick=(s,desc)=>`<select data-step="${r.id}" data-key="${s}" aria-label="${desc} for step ${i+1}">${optionsFor(r[s],r.id)}</select>`
    const actions=`<div class="inline reorder">${ib('up:'+i,'up','Move step up','',disabled(!i))}${ib('down:'+i,'down','Move step down','',disabled(i===p.rows.length-1))}${ib('remove:'+i,'close','Remove step')}</div>`
    return `<details class="formula ${tag}" data-row="${r.id}" ${open?'open':''}>
      <summary><span class="seq">${i+1}</span><span class="written">${label}</span><output>${result??'?'}</output></summary>
      ${open?`<div class="rowBody">
        <div class="inline"><input aria-label="Name step ${i+1}" data-step="${r.id}" data-key="name" maxlength="32" placeholder="Name or mark" value="${esc(r.name)}">${actions}</div>
        <select aria-label="Relationship for step ${i+1}" data-step="${r.id}" data-key="op">${options(ops,r.op)}</select>
        <div class="args">${pick('a','First input')}${op?.[1]===2?pick('b','Second input'):''}</div>
        <small>${active.has(r.id)?'In use':'Outside the output or incomplete'} · ${esc(title)} gives ${result??'an unknown value'}</small>
      </div>`:''}
    </details>`
  }).join('')
  const jump=editorState.scaffold&&p.rows.length>=2?
    `<div class="puzzle">${muted('Find the missing input, reorder your marks and discard unused steps. Independent steps may stay in either order.')}
      ${btn('restorePuzzle','Restore my steps','textbtn')}${btn('acceptPuzzle','Keep this version','textbtn')}</div>`:''
  return `${ruleKey(w)}<div class="rowList">${rows||`<div class="blank">${icon('split',24)}<p>Choose Add step to work freely, or define a mark from one recording, one choice at a time.</p></div>`}</div>
  <div class="between addstep">${btn('row',icon('plus',16)+' Add step','secondary','aria-label="Add step"')}${p.rows.length>1&&!editorState.scaffold?btn('shuffle','Untangle steps','textbtn'):''}
    ${ib('undo','undo','Undo edit','',disabled(!editorState.undo.length))}</div>
  ${btn('define',icon('pin',15)+' Define a mark from a recording','secondary full')}
  ${mask?btn('toggleTrace','Show a trace to draw on a map','textbtn'):btn('map',icon('layers',16)+' Draw a region','secondary full')}
  ${jump}
  ${p.rows.length?`<div class="outputs"><label>Event output<select data-output="out">${optionsFor(p.out,'',true)}</select></label>${w.shield&&model?`<label>Rim output<select data-output="guard">${optionsFor(p.guard,'',true)}</select></label>`:''}</div>
    <div class="summary"><div><small>Here · ${esc(raw(w,d.v,mask))}</small><h4>${mask?'Listen to your model':resultText(w,output)}</h4></div>${btn('preview','Run model','compact')}</div>
    <details class="fold"><summary>Check on recordings (${observations(d).length})</summary>${recordTable(w,d,mask,p,model)}</details>`:''}`
}
function noticePanel(w,d,mask){
  const count=observations(d).length
  const i=d.events.findLastIndex(e=>e.outcome&&same(e.v,d.v))
  const recorded=i>=0
  const pins=[0,1].map(n=>{
    const done=d.pins.some(p=>p.phase===n&&p.event===i)
    return btn('pin:'+n,icon(done?'check':'pin',16)+(n?'After':'Before'),'compact',pressed(done)+' '+disabled(!recorded))
  }).join('')
  const first=count===1&&d.pins.length===0
  const intro=w.sense==='sight'?'Drag to look around the event. Pin its beginning and end, or change a coordinate to try another placement.':w.sense==='combined'?'Look at the position and listen to its pulse. The answer arrives as clicks. Use the signal key or turn on a trace.':'Listen to each direction. Play the whole event to hear the response. Use the signal key or turn on a trace.'
  return `${head('What changed?',ib('guide','compass','Investigation guide'))}
    <p>${first?intro:'Pin two moments worth comparing. For each test, the instrument starts again from rest.'}</p>
    <div class="pins"><div class="between"><strong>Pin a moment</strong><small>${d.pins.length} / 2</small></div>
      <div class="two">${pins}</div>
      ${d.pins.length?`<div class="pinlog">${d.pins.map((p,n)=>btn('recall:'+n,icon('pin',13)+(p.phase?'After':'Before')+' · '+esc(raw(w,d.events[p.event].v,mask)),'textbtn')).join('')}</div>`:''}
      ${!recorded?muted(isReserved(w,d.v)?'This is a future test. Choose another placement.':'Run an experiment here to save its moments.'):''}
    </div>
    ${witnessButton(w,d)}
    <label class="stack">Give the difference a mark
      <input id="mark" maxlength="32" placeholder="Your own name or symbol" value="${esc(d.mark)}">
    </label>
    <div class="glyphs">${glyphs.map((g,i)=>btn('glyph:'+i,g,'',`aria-label="Use ${g} as my mark"`)).join('')}</div>
    <label class="stack">What do you want to find out?
      <input id="question" maxlength="160" placeholder="Write or choose a question" value="${esc(d.question)}">
    </label>
    <div class="questions">${btn('question:0','When does it recur?','textbtn')}${btn('question:1','Can I prevent it?','textbtn')}</div>
    ${btn('tab:1','Compare readings '+icon('arrow',18),'primary full')}
    <details class="fold" ${count>1?'open':''}><summary>Recordings · ${count}</summary>${recordTable(w,d,mask)}</details>`
}
export function questionFor(d,n){return n===0?'When does '+(d.mark||'this')+' recur?':'Can I prevent '+(d.mark||'this')+'?'}
export const markFor=n=>glyphs[n]
function testPanel(w,d,mask,s){
  const i=s.reading,p=d.readings[i]
  const seal=lastLock(d),stored=seal&&d.events[d.events.indexOf(seal)+1]
  if(pending(d))return head('Predictions sealed')+muted('The two readings are saved. The outcome has not been shown.')+
    resultGrid(w,seal.predictions,mask)+btn('reveal','Reveal experiment','primary full')
  if(stored&&!d.decision){
    const crowded=seal.readings.reduce((n,r)=>n+r.rows.length,0)>56
    return head('What survived?')+muted('The readings were saved before the event. Choose what to carry into your model.')+
      resultGrid(w,seal.predictions,mask)+`<div class="summary"><span>World</span><strong>${description(w,stored.outcome,mask)}</strong></div>
      <div class="two">${['A','B','combine','revise'].map((k,j)=>btn('keep:'+k,['Keep A','Keep B','Combine both','Build anew'][j],'secondary',disabled(k==='combine'&&crowded))).join('')}</div>
      ${crowded?muted('Together these readings exceed 56 steps. Keep one or rebuild with shared marks.'):''}
      ${w.level===3?muted(stored.control?'A change in just one direction altered the event.':'The recording is saved. Try another comparison where just one direction changes the outcome.'):''}
      ${w.level===9?muted(stored.boundary?'Your boundary test changed the event. Compare with another recording away from the edge.':'This test is saved. You can still design a one-step boundary challenge.'):''}
      ${btn('record:'+d.events.indexOf(stored),'Replay the test','textbtn')}`
  }
  const check=contrast(w,d)
  const guesses=d.readings.map(m=>compile(m,w).run(d.v).result)
  return `${head('Two readings',ib('manual','compass','How to use the editor'))}
    <p>Give ${d.mark?'“'+esc(d.mark)+'”':'your mark'} two meanings. Both must fit the opening and disagree somewhere new.</p>
    <div class="two selector">${['A','B'].map((name,j)=>btn('read:'+j,'Reading '+name,'compact',pressed(i===j))).join('')}</div>
    <div class="between">${introHelp()}${btn('copyOther','Copy '+(i?'A':'B')+' here','textbtn',disabled(!d.readings[1-i].rows.length))}</div>
    ${editor(w,d,p,false,mask,s)}
    <div class="divider"></div><h3>Make a distinction</h3>
    ${muted('Move the instrument to an untested position. Leave the experiment unplayed until you seal both predictions.')}
    ${resultGrid(w,guesses,mask)}
    ${d.readings.every(r=>r.out)?btn('distinguish','Can I tell these readings apart?','textbtn'):''}
    ${check.controls&&w.level===3?muted(check.controls.length?'You have a controlled comparison with an earlier recording.':'For a controlled comparison, move one direction from a recording both readings explain.'):''}
    ${check.controls&&w.level===9?muted(check.controls.length?'This placement is a boundary step from a recording that both readings explain.':'Free experiment. For a boundary challenge, start from a recording both explain and move one step onto or off an outer tick.'):''}
    ${check.reason?muted(esc(check.reason)):''}
    ${btn('seal',icon('lock',16)+'Seal predictions','primary full',disabled(check.reason))}
    ${d.decision?btn('tab:2','Return to model','secondary full'):''}`
}
function resultGrid(w,vals,mask){
  if(mask)return '<div class="two">'+vals.map((v,i)=>btn('hearReading:'+i,icon('sound')+' Reading '+(i?'B':'A'),'secondary',disabled(v==null))).join('')+'</div>'
  return `<div class="two prediction">${vals.map((value,i)=>`<div><small>Reading ${i?'B':'A'}</small><strong>${value==null?'Unknown':w.sense==='sight'?outcomes(w.kind)[value]:value+1+' click'+(value?'s':'')}</strong></div>`).join('')}</div>`
}
function modelPanel(w,d,mask,s){
  const data=observations(d),enough=evidence(w,data)&&hasWitness(w,d)
  return `${head('Your model',ib('manual','compass','How to use the editor'))}
    <p>${d.decision?'Refine your idea. Switch between your prediction and the actual event on any recording.':'Start from any idea. You can return to the two readings when you are ready.'}</p>
    ${editor(w,d,d.model,true,mask,s)}
    ${introHelp()}
    ${witnessButton(w,d)}
    ${d.decision?btn('evidence',icon('book',15)+' My evidence','secondary full'):''}
    <div class="need ${enough?'done':''}">${icon(enough?'check':'compass',20)}<div><strong>${enough?'Evidence recorded':'Still to observe'}</strong>${muted(esc(demands[w.level]))}</div></div>
    ${btn('tab:3','Forecast and intervene '+icon('arrow'),'primary full')}
    ${!d.decision?btn('tab:1','Test two readings','secondary full'):''}`
}
function prediction(w,d,v,i,mask){
  const values=w.sense==='sight'?outcomes(w.kind):['One click','Two clicks']
  const make=(set,key)=>`<div class="two">${set.map((name,k)=>btn('prediction:'+i+':'+key+':'+k,esc(name),'compact',pressed(d.predictions[i][key]===k))).join('')}</div>`
  return `<div class="forecast">
    <div class="between"><div><strong>${['First placement','With one change','Before your move',twoMoves(w.goal)?'After the first move':'After your move','At the destination'][i]}</strong>
    <small>${esc(raw(w,v,mask))}</small></div>${ib('inspect:'+i,w.sense==='sight'?'eye':'sound','Inspect setup '+(i+1))}</div>
    ${make(values,'result')}${w.shield?make(sealNames,'guard'):''}</div>`
}
function commitPanel(w,d,mask,practice){
  const plan=w.goal,ready=requirements(w,d)
  const multi=twoMoves(plan)
  const setting=(axis,v,i)=>names[axis]+' '+(mask&&(axis===3||w.sense==='sound')?'· Site '+(i+1):v[axis])
  const steps=(list,cmd,from,chosen)=>list.map((v,i)=>{
    const axis=v.findIndex((n,j)=>n!==from[j])
    const valid=axis>=0
    return btn(cmd+':'+i,setting(valid?axis:plan.axis,v,i),'compact',disabled(!valid)+' '+pressed(!!same(v,chosen)))
  }).join('')
  const first=multi?steps(firstSteps(plan),'waypoint',plan.from,d.via):''
  const choices=multi?d.via?steps(nextSteps(plan,d.via),'plan',d.via,d.plan):'':steps(lane(plan),'plan',plan.from,d.plan)
  const action=multi?'Change '+names[plan.axis]+' and '+names[plan.turn]+' once each, in either order,':'Move only '+names[plan.axis]
  return `${head(practice?'Practice test':'The unseen test')}
    <p>Make your own forecasts. The instrument can show each setup, but the result stays hidden.</p>
    ${w.forecast.map((v,i)=>prediction(w,d,v,i,mask)).join('')}
    <h3>Cause a change</h3>
    <p>${action} to produce <strong>${w.sense==='sight'?outcomes(w.kind)[plan.target]:plan.target?'two clicks':'one click'}</strong>${w.shield?' while keeping the rim sealed':''}. ${multi?'Protect it at the start, between moves and at the end. Forecast all three states.':'Forecast both moments.'}</p>
    ${prediction(w,d,plan.from,2,mask)}
    ${multi?`<h3>First move</h3><div class="planOptions">${first}</div>
      ${d.via?prediction(w,d,d.via,3,mask)+'<h3>Second move</h3>':''}`:''}
    ${choices?`<div class="planOptions">${choices}</div>`:''}
    ${d.plan?prediction(w,d,d.plan,multi?4:3,mask):''}
    ${ready?`<div class="need">${icon('compass')}<span>${esc(ready)}</span></div>`:muted(practice?'This rehearsal has no effect on progress.':'Your first complete submission is final. You can revise it afterwards as practice.')}
    ${btn('submit',icon('lock')+(practice?'Check practice':'Submit investigation'),'primary full',disabled(ready))}`
}
export function tabs(s){
  return `<nav class="sections" aria-label="Investigation workspace">${['Observe','Compare','Model','Test'].map((name,i)=>btn('tab:'+i,name,'',pressed(i===s.tab))).join('')}</nav>`
}
export function workspace(w,d,s,mask,practice){
  switch(s.tab){
    case 0:return noticePanel(w,d,mask)
    case 1:return testPanel(w,d,mask,s)
    case 2:return modelPanel(w,d,mask,s)
    case 3:return commitPanel(w,d,mask,practice)
  }
}
export function resultPanel(w,d,verdict,original,mask,rehearsal=false){
  const pass=verdict.result===1,mis=verdict.mismatch
  const heading=rehearsal?(pass?'Practice matched':'Practice differs'):pass?'Discovery recorded':'One result differs'
  return `<div class="eyebrow line">${rehearsal?'Unscored rehearsal':'Level '+w.level+' · '+(pass?'Correct':'Incorrect')}</div>
  ${head(heading)}${rehearsal&&original?muted('Original verdict · '+(original.result===1?'correct':'incorrect')+' at level '+w.level):''}
  ${pass?`<p>Your model matched the world in all ${verdict.covered} legal setups. Your intervention worked.</p>`:
    `<p>${mis.stage==='intermediate'?'Your first move opened the rim.':'The first disagreement is in your '+mis.via+'.'} Compare this event with the world, then revise it in practice.</p>
    <div class="summary"><span>${esc(raw(w,mis.v,mask))}</span>${btn('mismatch','Replay','compact')}</div>`}
  <div class="report">${Object.entries(verdict.checks).map(([k,ok])=>`<div class="between"><span>${esc(({inquiry:'Experiment',model:'Model',forecast:'Forecast',intervention:'Intervention'})[k])}</span><span class="${ok?'good':'warm'}">${ok?'Matched':'Missed'}</span></div>`).join('')}</div>
  <h3>${esc(verdict.distinction.mark)}</h3>
  <p>${esc(verdict.distinction.question)}</p>
  ${resultGrid(w,verdict.distinction.predictions,mask)}
  <div class="between">${btn('decisive','Replay decisive test','textbtn')}${btn('evidence','My evidence','textbtn')}</div>
  <div class="two">${btn('original','First event','compact')}${btn('redirect','Intervene','compact')}</div>
  ${pass?btn('insight','Explore the mathematics','secondary full'):''}
  ${btn('revise',pass?'Continue in practice':'Revise in practice','secondary full')}
  ${btn('continue','Continue '+icon('arrow'),'primary full')}`
}
