import {define,onRecordings,relations} from './definition.mjs'
import {inputs} from './model.mjs'
import {observations} from './inquiry.mjs'
import {showSheet,esc,btn} from './ui.mjs'
import {effects,raw} from './stage.mjs'
import {schedule,impact} from './signal.mjs'

export function openDefinition(w,d,p,mask,audio,accept){
  const records=observations(d),axes=inputs.slice(0,w.history?4:3)
  const examples=records.map((e,i)=>[String(i),[
    d.pins.some(pin=>d.events[pin.event]===e)?'Pinned':'Recording',i+1,'·',raw(w,e.v,mask)
  ].join(' ')])
  const state={name:d.mark,join:'replace'}
  const fields=[
    ['record','Which recording?','Start with a moment you remember. The rule will also run on placements you have never tried.',()=>examples],
    ['axis','What should your mark read?','Choose one direction to follow as the scene changes.',()=>axes.map(a=>[a,a==='h'?'H · Earlier pulse':a.toUpperCase()])],
    ['reference','What should it compare with?','Keep the setting you observed, or replace it with another direction that moves.',()=>{
      const x=state.axis.toUpperCase(),v=records[state.record].v[axes.indexOf(state.axis)]
      return [['fixed',mask?'Recorded '+x:'Recorded '+x+' · '+v],...axes.filter(a=>a!==state.axis).map(a=>[a,'Moving '+a.toUpperCase()])]
    }],
    ['op','Which relationship matters?','Decide what the mark will recognise.',()=>relations],
    ['event','When that holds, what happens?','The opposite event is predicted everywhere else. You can revise either idea.',()=>effects(w).map((name,i)=>[String(i),name])],
    ...(p.out?[['join','How should the two ideas work together?','Keep your earlier steps in the editor.',()=>[
      ['replace','Use this output alone'],['and','Require both'],['or','Allow either or both'],['xor','Require exactly one']
    ]]]:[])
  ]
  let index=0
  const dialog=document.querySelector('#sheet')
  function render(){
    const current=fields[index],e=records[state.record]
    const selections=fields.slice(0,index).map(([key,,,choices])=>choices().find(([v])=>v===state[key])?.[1])
    let next=null,body
    if(current){
      const [key,title,tip,choices]=current
      body=`<h3>${title}</h3><p>${tip}</p><div class="two">${choices().map(([v,label])=>
        `<button type="button" class="compact" data-pick="${esc(v)}" aria-pressed="${v===state[key]}">${esc(label)}</button>`).join('')}</div>`
    }else{
      try{
        next=define(w,p,e,{...state,event:Number(state.event)})
        const scores=onRecordings(w,next,d.events)
        const label=n=>n==null?'Unknown':effects(w)[n]
        body=`<h3>Check your idea</h3><p>These are your own recordings. A disagreement is a reason to look again. You can still keep the idea.</p>
          <label class="stack">Name this meaning<input maxlength="32" id="definition-name" value="${esc(state.name)}"></label>
          <p class="hint">Prediction → observation</p>
          <div class="tape">${scores.map(({prediction,observed,match},i)=>`<div class="summary"><span>${i+1} · ${mask?'':esc(label(prediction)+' → '+label(observed))}</span>
            <strong>${match===null?'Unknown':match?'Match':'Different'}</strong>${mask?`<button class="compact" data-audition="${i}">Listen to pair ${i+1}</button>`:''}</div>`).join('')}</div>
          <button id="use-definition" class="primary full">Use these editable steps</button><p class="hint">Undo removes this entire edit.</p>`
      }catch(error){body=`<p>${esc(error.message)}</p>`}
    }
    showSheet('Define a mark',`<div class="eyebrow">Step ${index+1} of ${fields.length+1}</div>
      ${selections.length?`<p class="hint">${esc(selections.join(' · '))}</p>`:''}
      ${e&&index&&mask?'<button id="hear-example" class="textbtn">Listen to this recording</button>':''}
      ${body}
      <div class="between">${index?'<button type="button" id="definition-back" class="textbtn">Back one step</button>':''}${btn('close','Leave unchanged','textbtn')}</div>`)
    const get=id=>dialog.querySelector('#'+id)
    if(index)get('definition-back').onclick=()=>{audio.cancel();index--;render()}
    if(get('hear-example'))get('hear-example').onclick=()=>audio.start(schedule(w,e.v,e.outcome),0,1)
    for(const button of dialog.querySelectorAll('[data-pick]'))button.onclick=()=>{
      audio.cancel()
      state[current[0]]=button.dataset.pick
      if(current[0]==='axis'&&state.axis===state.reference)delete state.reference
      index++;render()
    }
    if(next){
      get('definition-name').oninput=event=>state.name=event.target.value
      get('use-definition').onclick=()=>accept(define(w,p,e,{...state,event:Number(state.event)}))
      for(const b of dialog.querySelectorAll('[data-audition]'))b.onclick=()=>{
        const r=records[b.dataset.audition]
        const {prediction}=onRecordings(w,next,[r])[0]
        const cue=(result,at)=>schedule(w,r.v,{result}).filter(x=>x.channel===4).map(x=>({...x,at:x.at-impact+at}))
        audio.start([...cue(prediction,.04),...cue(r.outcome.result,.42)],0,1)
      }
    }
    const focus=dialog.querySelector('[data-pick],#definition-name,#definition-back')
    focus?.focus({preventScroll:true})
  }
  render()
  dialog.addEventListener('close',()=>audio.cancel(),{once:true})
}
