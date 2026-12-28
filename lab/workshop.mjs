import {readings,seal,reveal,examples} from './fixture-readings.mjs'
import {addRow,inputs,constants,operators} from '../src/model.mjs'

const instruments={
  layer:['The layer','spatial','Enter the shard as [x,y,z]. X and Y range from 0 to 3. Z is 0 or 1.'],
  threads:['The room','spatial','Enter the centre of the upright loop in tenths of a unit or whole units, for example [2,0,2]. Avoid grazing or touching.'],
  garden:['The garden','listening','Use a list of edits. [bud] touches a bud and [bud,site] moves it. Buds and sites start at zero.'],
  choir:['The voice','listening','Four integer positions in S, A, B, C order. The first two sounding mouths are chosen.'],
  lattice:['The weights','possibility','Use the two named seals, in either order. The additive reading assumes each seal raises the target by 1/24.'],
  orchard:['The futures','possibility','Use a list of chamber swaps. For example, [["B3","swap"]] changes the exits of B3.']
}
const $=q=>document.querySelector(q)
const element=(tag,label,parent)=>{
  const e=document.createElement(tag)
  if(label!=null)e.textContent=label
  parent.append(e)
  return e
}
const button=(label,fn,parent)=>{
  const b=element('button',label,parent)
  b.type='button';b.onclick=fn
  return b
}
const text=x=>Array.isArray(x)&&x.length===2&&x.every(Number.isInteger)?x.join('/'):JSON.stringify(x)
const container=$('#instrument'),graphs=$('#graphs'),report=$('#report'),probe=$('#probe')
let clean,active,ideas,record,session=0
function choice(parent,name,options,chosen,onchange){
  const select=element('select',null,parent)
  select.setAttribute('aria-label',name)
  for(const [value,label] of options)select.add(new Option(label,value,false,value===chosen))
  select.onchange=()=>onchange(select.value)
  return select
}
function drawGraphs(){
  graphs.replaceChildren()
  for(const [i,reading] of ideas.entries()){
    const block=element('div',null,graphs)
    element('h3',i?'Reading B':'Reading A',block)
    for(const [name,p] of Object.entries(reading)){
      const part=element('details',null,block)
      const show=()=>{
        part.replaceChildren()
        element('summary',name+' · '+p.rows.length+' steps',part)
        const targets=p.rows.map(r=>[r.id,r.id])
        for(const r of p.rows){
          const row=element('div',null,part)
          row.className='row'
          element('span',r.id,row)
          const label=(i?'B ':'A ')+name+' '+r.id+' '
          const refs=[['','Input'],...[...inputs,...constants].map(x=>[x,x]),...targets.filter(([x])=>x!==r.id)]
          choice(row,label+'operation',[['','Operation'],...Object.entries(operators).map(([op,[title]])=>[op,title])],r.op,x=>{r.op=x;show()})
          for(const k of operators[r.op]?.[1]===2?['a','b']:['a'])choice(row,label+k,refs,r[k],x=>{r[k]=x})
        }
        const line=element('div',null,part)
        line.className='row'
        button('Add step',()=>{if(p.rows.length<56){p.out=addRow(p,name);show()}},line).disabled=p.rows.length>=56
        element('span','Output',line)
        choice(line,name+' output',targets,p.out,x=>{p.out=x})
      }
      show()
    }
  }
}
function reset(){
  record=null;ideas=readings(active)
  probe.value=JSON.stringify(examples[active][1])
  $('#seal').disabled=probe.disabled=false
  $('#reveal').disabled=true
  report.textContent=''
  $('#prompt').textContent='Opening setup · '+JSON.stringify(examples[active][0])+' · '+instruments[active][2]
  drawGraphs()
}
function fail(error){report.textContent=error.message}
$('#again').onclick=reset
$('#seal').onclick=()=>{
  try{
    const change=JSON.parse(probe.value)
    if(!Array.isArray(change)||change.length>64)throw Error('Enter a short list of settings or actions.')
    if(active==='lattice'){
      const keys=change.map(c=>JSON.stringify(c)).sort()
      if(keys.length!==2||keys[0]!=='[0,0,0]'||keys[1]!=='[1,1,1]')throw Error('This additive estimate is defined for the two named seals.')
    }
    if(active==='choir'&&(change.length!==4||!change.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isSafeInteger))))throw Error('Use four triples of integer coordinates.')
    if(active==='threads'&&(change.length!==3||change[1]!==0))throw Error('The worked loop moves in the XZ plane.')
    record=seal(active,ideas,change)
    $('#seal').disabled=probe.disabled=true
    for(const x of graphs.querySelectorAll('select,button'))x.disabled=true
    $('#reveal').disabled=false
    report.textContent='Opening · '+text(record.common)+'\nSealed predictions · A '+text(record.forecasts[0])+' · B '+text(record.forecasts[1])
  }catch(error){fail(error)}
}
$('#reveal').onclick=()=>{
  try{
    const result=reveal(record)
    $('#reveal').disabled=true
    report.textContent+='\nObserved · '+text(result.observed)+'\n'+result.matches.map((v,i)=>(i?'B':'A')+(v?' matched':' differed')).join(' · ')
  }catch(error){fail(error)}
}
async function switchTo(id){
  ++session
  const version=session
  if(typeof clean==='function')clean()
  clean=null;active=id;container.replaceChildren()
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(b.dataset.id===id))
  $('#comparison').open=false
  reset()
  try{
    const view=await import('./'+instruments[id][1]+'-view.mjs')
    if(version===session)clean=view.mount(container,id)
  }catch(error){container.textContent=error.message;throw error}
}
for(const [id,[name]] of Object.entries(instruments)){
  button(name,()=>switchTo(id),$('nav')).dataset.id=id
}
switchTo('layer')
