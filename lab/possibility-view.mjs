import {lattice,orchard} from './fixtures.mjs'

// Reserved development examples. All observations, permissible edits and
// results come from the fixture machines. Only the player's hypothesis about
// permitted alignments is enumerated independently below.
let serial=0
const button=(action,label)=>`<button type="button" data-act="${action}">${label}</button>`
const options=(values,name=v=>v)=>values.map(v=>`<option value="${v}">${name(v)}</option>`).join('')
const select=(key,label,choices)=>`<label>${label} <select data-field="${key}" aria-label="${label}">${choices}</select></label>`
const note=key=>`<div class="pv-note" data-show="${key}"></div>`
const code=v=>v.join('')
const tuple=v=>'('+v.join(', ')+')'
const gcd=(a,b)=>b?gcd(b,a%b):a
const ratio=(n,d)=>{const f=gcd(n,d);return n/f+'/'+d/f}
const weightText=({count,total})=>ratio(count,total)+' · '+count+' of '+total
const amber='#ffcb82',mint='#7cf2cf',sky='#9dc8ff',rose='#ff9c9b'
const style=`<style>
.pv-study{--edge:#30535a;--ink:#e0f6ec;color:var(--ink);font:inherit;line-height:1.45}
.pv-study *{box-sizing:border-box;min-width:0}
.pv-study .pv-layout{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(17rem,1fr);gap:1rem;align-items:start}
.pv-study h3,.pv-study h4{margin:.25rem 0 .5rem;line-height:1.25;color:#d9f5ed}
.pv-study p{margin:.38rem 0 .7rem}.pv-study .row{gap:.45rem;align-items:center;margin:.35rem 0}
.pv-study .pv-panel,.pv-study .pv-stage{padding:.85rem;border:1px solid var(--edge);border-radius:14px;background:#0c222a}
.pv-study .pv-panel+.pv-panel{margin-top:.75rem}
.pv-study .pv-stage{background:#091d25}
.pv-study .pv-stage svg{display:block;width:100%;height:auto;border-radius:10px;background:#081a21;user-select:none;touch-action:pan-y}
.pv-study [data-pick]{cursor:pointer}
.pv-study [data-pick]:focus-visible{outline:3px solid #ffcc69;outline-offset:3px}
.pv-study [data-pick]:hover .pv-hot{stroke:white;stroke-width:3}
.pv-study [data-field=rayX],.pv-study [data-field=rayY],.pv-study [data-field=rayZ]{width:5rem}
.pv-study output{display:block;padding:.6rem .75rem;color:#ffdc97;line-height:1.5;min-height:2.7rem;background:#102f36;border-radius:8px;margin:.6rem 0}
.pv-study .pv-note,.pv-study summary{font-size:.94rem;color:#c1d9dd;overflow-wrap:anywhere;margin:.5rem 0}
.pv-study .pv-primary{font-weight:650;font-variant-numeric:tabular-nums;color:#8bf7d5}
.pv-study details{border-top:1px solid var(--edge);padding-top:.25rem;margin-top:.6rem}.pv-study summary{cursor:pointer}
.pv-study .pv-sliders{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}
.pv-study .pv-sliders label{display:grid;gap:.25rem}.pv-study input[type=range]{width:100%;min-height:1.5rem;padding:0;accent-color:#82e6c5}
.pv-study .pv-sliders span{font-size:.9rem}.pv-study .pv-group{display:grid;grid-template-columns:repeat(auto-fit,minmax(6.4rem,1fr));gap:.45rem}
.pv-study .pv-group select{padding:.35rem}.pv-study .pv-group label{display:flex;gap:.25rem;align-items:center}
.pv-study button:disabled{opacity:.48;cursor:default}.pv-study button[aria-pressed=true]{outline:2px solid #91ebcb}
.pv-study ul{margin:.4rem 0;padding-left:1.4rem}.pv-study .pv-muted{color:#a8c5cb;font-size:.92rem}
@media(max-width:820px){.pv-study .pv-layout{grid-template-columns:1fr}.pv-study .pv-panel,.pv-study .pv-stage{padding:.65rem}}
</style>`

// Orthographic camera. A frontal view leaves the x,y projection intact.
// Sort by camera depth each time the two angles change.
function camera(origin,vertices,yaw,pitch){
  const theta=yaw*Math.PI/180,phi=pitch*Math.PI/180
  const turn=v=>{
    const [x,y,z]=v.map((n,i)=>n-origin[i])
    const d=x*Math.sin(theta)+z*Math.cos(theta)
    return [x*Math.cos(theta)-z*Math.sin(theta),-y*Math.cos(phi)+d*Math.sin(phi),y*Math.sin(phi)+d*Math.cos(phi)]
  }
  const extent=vertices.map(turn)
  const radius=i=>Math.max(...extent.map(v=>Math.abs(v[i])),.01)
  const scale=Math.min(278/radius(0),199/radius(1),origin[0]===1?150:36)
  const project=v=>{
    const [x,y,d]=turn(v)
    return [340+scale*x,246+scale*y,d]
  }
  const compass=[[1,0,0],[0,1,0],[0,0,1]].map((v,i)=>{
    const [x,y]=turn(origin.map((n,j)=>n+v[j]))
    const colour=[amber,mint,sky][i]
    return `<path stroke="${colour}" stroke-width="2" d="M50 450l${30*x} ${30*y}"/><text x="${50+42*x}" y="${455+42*y}" fill="${colour}" text-anchor="middle" font-size="15">${'XYZ'[i]}</text>`
  }).join('')
  return {project,scale,compass}
}
function svg(prefix,title,body){
  const material=(name,a,b,c)=>`<radialGradient id="${prefix}${name}" cx="32%" cy="24%" r="78%">
    <stop stop-color="${a}"/><stop offset=".4" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`
  return `<svg viewBox="0 0 680 510" role="group" aria-label="${title}">
    <defs>${material('metal','#bbcaca','#273944','#02070a')}${material('frost','#fff','#cbf1ff','#6397af')}${material('glass','#70a1ac','#164051','#0c222b')}
    <pattern id="${prefix}grid" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#446973"/></pattern></defs>
    <rect width="680" height="510" fill="url(#${prefix}grid)" opacity=".42"/>
    ${body}</svg>`
}
function point(id,hint,x,y,art){
  return `<g data-pick="${id}" tabindex="0" role="button" aria-label="${hint}" transform="translate(${x} ${y})">
    <title>${hint}</title><circle r="22" fill="transparent"/>${art}</g>`
}
function label(text,x,y,colour='#d6eef0',size=16){
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${colour}" text-anchor="middle" stroke="#081a21" stroke-width="4" paint-order="stroke" pointer-events="none">${text}</text>`
}

function instrument(root,id){
  if(!['lattice','orchard'].includes(id))throw Error('Unknown development instrument')
  const prefix='pv'+(++serial)+'-'
  const controller=new AbortController()
  const el=document.createElement('div')
  el.className='pv-study'
  const cube=id==='lattice'
  // Keep all 27 projected centres separated in the opening view.
  const defaults=cube?[-29,13]:[22,30]
  const slider=(key,title,min,max)=>`<label><span>${title} <b data-show="${key}"></b></span>
    <input type="range" min="${min}" max="${max}" data-field="${key}" aria-label="${title}"/></label>`
  el.innerHTML=style+`<div class="pv-layout">
    <div class="pv-stage">
      <div class="pv-primary" data-show="heading"></div>
      <div data-show="scene"></div>
      <div class="pv-sliders">${slider('yaw','Orbit',-180,180)}${slider('pitch','Elevation',-90,90)}</div>
      <div class="row">${button('front','Along Z')}${button('side','Along Y')}${button('angle','Oblique')}</div>
      ${note('legend')}${note('detail')}
      <div data-show="lower"></div>
    </div>
    <div><output aria-live="polite" data-show="message"></output><div data-show="controls"></div></div>
  </div>`
  root.replaceChildren(el)
  const show=k=>el.querySelector('[data-show="'+k+'"]')
  const field=k=>el.querySelector('[data-field="'+k+'"]')
  const act=k=>el.querySelector('[data-act="'+k+'"]')
  const say=text=>{show('message').textContent=text}
  const machine=(cube?cubeView:orchardView)({show,field,act,say,prefix})
  const paint=()=>{
    const yaw=Number(field('yaw').value),pitch=Number(field('pitch').value)
    show('yaw').textContent=yaw+'°'
    show('pitch').textContent=pitch+'°'
    show('scene').innerHTML=machine.draw(yaw,pitch)
  }
  const angles=([yaw,pitch])=>{
    field('yaw').value=yaw
    field('pitch').value=pitch
    paint()
  }
  const views={front:[0,0],side:[0,90],angle:defaults}
  const handle=(kind,value)=>{
    try{
      if(Object.hasOwn(views,kind))return angles(views[kind])
      machine.handle(kind,value)
      machine.update()
      paint()
    }catch(error){say(error.message)}
  }
  const listen=(type,fn)=>el.addEventListener(type,fn,{signal:controller.signal})
  listen('click',event=>{
    const node=event.target.closest('[data-act],[data-pick]')
    if(!node||node.disabled)return
    if(node.dataset.pick)handle('pick',node.dataset.pick)
    else handle(node.dataset.act)
  })
  listen('keydown',event=>{
    const key=event.target.dataset.pick
    if(!key||!['Enter',' '].includes(event.key))return
    event.preventDefault()
    handle('pick',key)
    show('scene').querySelector('[data-pick="'+key+'"]')?.focus({preventScroll:true})
  })
  listen('input',event=>{if(event.target.type==='range')paint()})
  listen('change',event=>{
    const key=event.target.dataset.field
    if(key&&event.target.type!=='range')handle(key,event.target.value)
  })
  machine.update()
  angles(defaults)
  return ()=>{controller.abort();machine.destroy?.();el.remove()}
}


const allCells=lattice.observe(lattice.reset()).weights.map(w=>w.cell)
const digits=[0,1,2]
const lineKey=(cell,i)=>'XYZ'[i]+cell.map((n,j)=>i===j?'*':n).join('')
const alignments=allCells.flatMap(v=>[0,1,2].filter(i=>v[i]===0).map(i=>({
  axis:i,key:lineKey(v,i),cells:digits.map(n=>v.map((a,j)=>j===i?n:a))
})))
// A mandatory first family gives at most 3^9 leaves. All further lines are
// hypotheses. No fixture arrangements are used to construct a prediction.
function generate(marked,blocked){
  const rows=alignments.filter(l=>l.axis===0).map(l=>l.cells.filter(v=>!blocked.has(code(v))))
  const occupied=new Set(),chosen=[],result=[]
  function fill(i){
    if(i===rows.length){
      if(occupied.size===marked.size)result.push([...chosen])
      return
    }
    for(const v of rows[i]){
      const active=[lineKey(v,1),lineKey(v,2)].filter(k=>marked.has(k))
      if(active.some(k=>occupied.has(k)))continue
      for(const k of active)occupied.add(k)
      chosen.push(code(v))
      fill(i+1)
      chosen.pop()
      for(const k of active)occupied.delete(k)
    }
  }
  fill(0)
  return result
}

function cubeView({show,field,act,say,prefix}){
  const goal=[2,2,2]
  let seals=[],state=lattice.reset(),selected=allCells[0],mode='weight',index=0
  let predicted=null,marked=new Set(),lit=new Set()
  const blocked=()=>new Set(seals.map(code))
  const blockedLine=v=>v.filter((x,i)=>x===goal[i]).length>=2
  const matches=v=>code(v)===code(selected)
  const available=()=>lattice.fraction(state,goal).total
  const count=()=>mode==='guess'?predicted.length:available()
  const invalidate=()=>{predicted=null;mode='weight';index=0;lit.clear()}
  function replace(next){
    if(new Set(next.map(code)).size!==next.length)throw Error('That cell already has a seal.')
    // Commit only after all edits passed. An impossible final seal therefore
    // leaves the previous arrangement, evidence and undo history intact.
    const proposed=next.reduce(lattice.act,lattice.reset())
    state=proposed
    seals=next
    invalidate()
  }
  show('controls').innerHTML=`
    <div class="pv-panel">
      <h3>Inspect a form</h3>
      <div class="row">${select('cell','Cell',options(allCells.map(code),k=>tuple(k.split(''))))}${button('target','Inspect target')}</div>
      <div class="pv-primary" data-show="weight"></div>
      <div class="row">${button('seal','Seal cell')}${button('undo','Undo seal')}${button('reset','Reset cube')}</div>
      ${note('seals')}
      <h4>Two distant seals</h4>
      <p>Raise the weight at (2, 2, 2) above 1/2. Neither seal may share an axis line with the target.</p>
      <div class="pv-primary" data-show="target"></div>
      <div class="row">${button('check','Check two seals')}${button('depth','Move first seal in depth')}</div>
    </div>
    <div class="pv-panel">
      <h3>Inspect a possibility</h3>
      <div class="row">${button('glimpse','Glimpse arrangement')}${button('all','Show weights')}</div>
      <div class="row">${button('prev','Previous')}${button('next','Next')}</div>
      ${note('mode')}
      <details><summary>List solid forms</summary>${note('solid')}</details>
    </div>
    <div class="pv-panel">
      <h3>Propose a constraint</h3>
      <p>Start with one solid on each X line. Mark any Y or Z lines that should also have exactly one. Try to reproduce the full set of arrangements.</p>
      <div class="row">${button('mark1','Mark Y line')}${button('mark2','Mark Z line')}</div>
      <div class="row">${button('markAll','Require all lines')}${button('clear','Clear marks')}</div>
      ${note('marks')}${button('generate','Generate possibilities')}${note('model')}
    </div>`
  show('lower').innerHTML=`<details open><summary>Line evidence through the selected cell</summary>${note('lines')}</details>
    <details><summary>All 27 exact weights</summary>${note('table')}</details>`
  show('legend').textContent='Select a form in the cube or the Cell list. Gold marks the target, mint marks your selection and a cross marks a seal. Each wire bends with the weight of its form.'
  say('Turn the cube to separate forms that overlap from the front.')
  function handle(key,value){
    switch(key){
      case 'target':
      case 'pick':
      case 'cell':
        selected=allCells.find(v=>code(v)===(key==='target'?'222':value))
        say('Inspecting '+tuple(selected)+'.')
        break
      case 'seal':
        replace([...seals,selected])
        say('Sealed '+tuple(selected)+'. '+available()+' arrangements remain.')
        break
      case 'undo':
        replace(seals.slice(0,-1))
        say('Removed the most recent seal.')
        break
      case 'reset':
        marked.clear()
        selected=allCells[0]
        replace([])
        say('Restored all arrangements and cleared your marks.')
        break
      case 'depth':{
        const [x,y,z]=seals[0]
        const moved=[x,y,z===0?2:0]
        const old=lattice.fraction(state,goal)
        replace([moved,...seals.slice(1)])
        selected=moved
        say('First seal moved to '+tuple(moved)+'. Target weight changed from '+ratio(old.count,old.total)+' to '+weightText(lattice.fraction(state,goal))+'.')
        break
      }
      case 'check':{
        const {count,total}=lattice.fraction(state,goal)
        say(seals.length!==2?'Place exactly two different seals.':
          seals.some(blockedLine)?'One seal shares a line with the target.':
          2*count>total?'Solved. Two distant seals lift the target to '+ratio(count,total)+'.':
          'Both seals are remote. The target is still at or below half.')
        break
      }
      case 'glimpse':mode='real';index=0;say('Nine solid forms are lit. Step through the surviving arrangements.');break
      case 'all':mode='weight';index=0;say('All forms show their current weights.');break
      case 'prev':
      case 'next':index=(index+(key==='next'?1:-1)+count())%count();break
      case 'mark1':
      case 'mark2':{
        const line=lineKey(selected,Number(key.at(-1)))
        if(marked.has(line))marked.delete(line)
        else marked.add(line)
        invalidate()
        say('Your alignment constraints changed. Generate again to compare.')
        break
      }
      case 'markAll':
      case 'clear':
        marked=new Set(key==='clear'?[]:alignments.filter(l=>l.axis!==0).map(l=>l.key))
        invalidate()
        say(key==='clear'?'Only the starting X rule remains.':'All 27 lines are required.')
        break
      case 'generate':
        predicted=generate(marked,blocked())
        if(!predicted.length)throw Error('No possibilities meet those constraints.')
        mode='guess'
        index=0
        say(predicted.length===available()?'Every surviving arrangement is recovered exactly.':'The marked lines allow extra arrangements. Check a generated candidate against the line evidence.')
        break
    }
  }
  function update(){
    field('cell').value=code(selected)
    const {weights}=lattice.observe(state)
    const fraction=lattice.fraction(state,selected)
    show('heading').textContent='Weight of possibility · '+available()+' arrangements'
    show('weight').textContent='Selected weight '+weightText(fraction)
    show('target').textContent='Target weight '+weightText(lattice.fraction(state,goal))
    show('seals').textContent=seals.length?'Seals in order · '+seals.map(tuple).join(' → '):'No seals placed'
    act('undo').disabled=act('depth').disabled=!seals.length
    act('next').disabled=act('prev').disabled=mode==='weight'||count()===1
    lit=new Set(mode==='real'?lattice.glimpse(state,index).map(code):mode==='guess'?predicted[index]:[])
    const lineCount=l=>l.cells.filter(v=>lit.has(code(v))).length
    const bad=alignments.filter(l=>lineCount(l)!==1)
    show('mode').textContent=mode==='weight'?'All forms · the wire bends farther under a greater weight.':
      (mode==='real'?'Actual arrangement ':'Generated candidate ')+(index+1)+' of '+count()+
      ' · '+(bad.length?bad.length+' lines differ from the one-solid rule.':'One solid on every axis line.')
    show('solid').textContent=lit.size?[...lit].map(k=>tuple(k.split(''))).join(' · '):'Choose a glimpse or generate a candidate.'
    show('marks').textContent=marked.size?marked.size+' additional lines · '+[...marked].join(', '):'No additional lines marked.'
    for(const i of [1,2]){
      const on=marked.has(lineKey(selected,i))
      act('mark'+i).setAttribute('aria-pressed',String(on))
      act('mark'+i).textContent=(on?'Unmark ':'Mark ')+'XYZ'[i]+' line'
    }
    show('model').textContent=predicted?'Your rule permits '+predicted.length+' arrangements. Predicted weight here is '+
      ratio(predicted.filter(c=>c.includes(code(selected))).length,predicted.length)+'. Actual weight is '+ratio(fraction.count,fraction.total)+'.':''
    show('detail').textContent=mode==='weight'?'Selected '+tuple(selected)+' · '+weightText(fraction):
      'Selected '+tuple(selected)+' · '+(lit.has(code(selected))?'solid':'empty')+' in this '+(mode==='real'?'arrangement.':'candidate.')
    show('lines').innerHTML=alignments.filter(l=>l.cells.some(matches)).map(l=>{
      const sums=l.cells.map(v=>lattice.fraction(state,v))
      const pieces=sums.map(f=>ratio(f.count,f.total))
      const total=sums.reduce((s,f)=>s+f.count,0)
      return `<p><strong>${l.key}</strong> · ${pieces.join(' + ')} = ${total/fraction.total}${lit.size?' · '+lineCount(l)+' solid':''}</p>`
    }).join('')
    show('table').textContent=weights.map(f=>tuple(f.cell)+' '+ratio(f.count,f.total)).join(' · ')
  }
  function draw(yaw,pitch){
    const {project,compass}=camera([1,1,1],allCells,yaw,pitch)
    let mesh=''
    for(const line of alignments){
      const [a,,b]=line.cells.map(project)
      const active=line.cells.some(matches),pinned=marked.has(line.key)
      mesh+=`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" fill="none" stroke="${active?[amber,mint,sky][line.axis]:pinned?'#5aa8b6':'#324951'}" stroke-width="${active?2.6:1.3}" opacity="${active ? .9 : .75}"/>`
    }
    const cells=lattice.observe(state).weights.map(f=>({...f,xyz:project(f.cell)})).sort((a,b)=>a.xyz[2]-b.xyz[2])
    const sealed=blocked()
    const art=cells.map(({cell,count,total,xyz:[x,y]})=>{
      const k=code(cell),fraction=count/total,sag=17*fraction
      const solid=lit.has(k),chosen=matches(cell),target=k==='222'
      const radius=solid?14:lit.size?6:10+fraction*4
      const metal=lit.size&&!solid?'none':'url(#'+prefix+(solid?'frost':'metal')+')'
      return point(k,'Cell '+tuple(cell)+' weight '+ratio(count,total),x,y,
        `<path d="M-20 -14 Q0 ${26+2*sag} 20 -14" fill="none" stroke="#a2d5d2" stroke-width="1.6" opacity="${.28+.7*fraction}"/>
        <g transform="translate(0 ${sag})">
          ${target?'<circle r="22" fill="none" stroke="'+amber+'" stroke-width="2"/>':''}
          ${chosen?'<circle r="18" fill="none" stroke="'+mint+'" stroke-width="3"/>':''}
          <circle class="pv-hot" r="${radius}" fill="${metal}" stroke="${solid?'#f1faff':'#87a4ab'}"/>
          ${sealed.has(k)?'<path d="M-10 -10L10 10 M-10 10L10 -10" stroke="'+rose+'" stroke-width="3.5"/>':''}
          ${chosen||target?label(k,0,-26,chosen?mint:amber):''}
        </g>`)
    }).join('')
    return svg(prefix,'Rotatable cube of 27 metal forms',mesh+art+compass)
  }
  return {draw,handle,update}
}


const ports=['wide','narrow']
const names=Object.keys(orchard.observe(orchard.reset()))
const destination=(state,id,port)=>orchard.follow(state,id,[port]).at(-1).id
const vector=(a,b)=>a.map((n,i)=>n-b[i])
const skin=p=>p.frosted?'frosted':'clear'
const tidy=v=>v.map(n=>Number(n.toFixed(4)))
const pathText=word=>word.length?word.join(' → '):'Start'

// Vary both the viewing geometry and the obstruction for a new exercise.
// For every rotated layout the chains remain parallel to X. Their vertical
// separation is large enough that a +Z miss never strikes a second centre.
function layout(number){
  const angle=(number%5+1)*Math.PI/19
  const scale=1+(number%3+1)/10
  const centres=Object.fromEntries(Object.entries(orchard.observe(orchard.reset())).map(([id,{centre:[x,y]}])=>
    [id,[scale*x+1,scale*y*Math.cos(angle),scale*y*Math.sin(angle)-2]]))
  return orchard.reset({centres})
}
function hasFrost(state){
  const queue=['A2'],seen=new Set()
  const frame=orchard.observe(state)
  for(const id of queue){
    if(frame[id].frosted)return true
    if(seen.has(id))continue
    seen.add(id)
    for(const port of ports)queue.push(destination(state,id,port))
  }
  return false
}
function orchardView({show,field,act,say,prefix}){
  let baseline=orchard.reset(),state=baseline,edits=[],serial=0
  let selected='B3',left='A0',right='B0',word=[],challenge=false,grouped=false
  let touched=[],timer
  const rayInput=k=>`<label>${k} <input aria-label="Ray ${k}" type="number" step="any" data-field="ray${k}"></label>`
  const nameList=options(names)
  show('controls').innerHTML=`
    <div class="pv-panel">
      <h3>Inspect a chamber</h3>
      <div class="row">${select('chamber','Chamber',nameList)}${button('touch','Touch organism')}</div>
      ${note('skin')}
      <div class="row">${select('port','Aperture',options(ports))}${button('swap','Swap ports')}</div>
      <div class="row">${['X','Y','Z'].map(rayInput).join('')}</div>
      <div class="row">${button('ray','Apply ray')}${button('undo','Undo edit')}</div>
      <div class="row">${select('aim','Aim toward',nameList)}${button('prepare','Load direction')}</div>
      ${note('rays')}
      <details><summary>Edit history</summary>${note('edits')}</details>
    </div>
    <div class="pv-panel">
      <h3>Remote repair</h3>
      <p>Group the damaged layout, then reunite A0 and B0 without editing either. A2 must keep a path to frost after every edit.</p>
      <div class="row">${button('repair','Start repair')}${button('fresh','Fresh layout')}${button('reset','Reset orchard')}</div>
      ${note('protection')}
      <div class="row">${button('assess','Check repair')}${button('restore','Undo all edits')}</div>
      <details open><summary>Group the starting chambers</summary>
        <p>Give chambers in one organism the same number. Different numbers mean different organisms. Submit before editing.</p>
        <div class="pv-group">${names.map(n=>select('group'+n,n,options(['',...names.map((_,i)=>i+1)],v=>v||'–'))).join('')}</div>
        <div class="row">${button('groups','Check grouping')}</div>
        ${note('groupResult')}
      </details>
    </div>`
  show('lower').innerHTML=`<div class="pv-panel">
    <h3>Compare journeys</h3>
    <p>Follow the same choices from two starts. Watch the skin at every step.</p>
    <div class="row">${select('left','First start',nameList)}${select('right','Second start',nameList)}</div>
    <div class="row">${button('wide','Wide')}${button('narrow','Narrow')}${button('back','Back one')}${button('clear','Clear path')}</div>
    ${note('word')}${note('paths')}
    <div class="row">${button('witness','Shortest difference')}</div>
  </div>`
  show('legend').textContent='White chambers are frosted. Dark chambers are clear. Gold shows the wide ray and dashed blue shows the narrow ray. Mint and pink rings track the two journeys. Touch a chamber to highlight its organism.'
  field('left').value=left
  field('right').value=right
  field('aim').value='B4'
  field('port').value='wide'
  say('Follow four wide choices from A0 and B0. Then try a depth edit at B3.')
  const currentPort=()=>field('port').value
  function setRay(v){
    for(const [i,k] of ['X','Y','Z'].entries())field('ray'+k).value=String(v[i])
  }
  function inspect(){
    field('chamber').value=selected
    setRay(orchard.observe(state)[selected][currentPort()])
  }
  function darken(){
    clearTimeout(timer)
    touched=[]
  }
  function touch(){
    darken()
    touched=orchard.members(state,selected)
    say('Organism containing '+selected+' · '+touched.join(', ')+'.')
    timer=setTimeout(()=>{
      touched=[]
      for(const mark of show('scene').querySelectorAll('[data-seam]'))mark.remove()
    },3500)
  }
  function install(kind){
    darken()
    challenge=kind!=='reset'
    let start=kind==='fresh'?layout(++serial):orchard.reset()
    if(challenge){
      const index=kind==='fresh'?1+(serial-1)%3:3
      start=orchard.act(start,['B'+index,'wide',[3,0,1]])
    }
    baseline=state=start
    grouped=false
    word=[]
    edits=[]
    left='A0'
    right='B0'
    selected=kind==='fresh'?'B0':'B3'
    field('left').value=left
    field('right').value=right
    field('port').value='wide'
    field('aim').value='B4'
    for(const id of names)field('group'+id).value=''
    inspect()
    say(kind==='reset'?'Original layout restored.':kind==='fresh'?'A new damaged layout is ready to group and repair.':
      'The B3 wide ray now rises in depth. Inspect the starting groups and plan a remote repair.')
  }
  function edit(action){
    const next=orchard.act(state,action)
    darken()
    state=next
    edits.push(action)
    inspect()
    const hit=destination(state,selected,currentPort())
    say(selected+' '+currentPort()+(hit===selected?' misses and stays here.':' now reaches '+hit+'.'))
  }
  function gradeGroup(){
    if(edits.length){say('Use Undo all edits before grouping the starting layout.');return}
    const entries=names.map(id=>field('group'+id).value)
    if(entries.includes('')){say('Choose a group number for every chamber.');return}
    const truth=orchard.partition(baseline)
    const group=id=>truth.findIndex(block=>block.includes(id))
    grouped=names.every((a,i)=>names.every((b,j)=>(group(a)===group(b))===(entries[i]===entries[j])))
    say(grouped?'Grouping correct · '+truth.length+' organisms.':'Some chambers are joined or separated incorrectly. Compare their journeys.')
  }
  function gradeRepair(){
    if(!challenge){say('Choose Start repair or Fresh layout for a damaged starting pair.');return}
    if(!edits.length){say('Make at least one remote edit before checking the repair.');return}
    if(edits.some(([id])=>id==='A0'||id==='B0')){say('A starting chamber was edited. Undo that edit to make a remote repair.');return}
    const success=orchard.reunites(baseline,'A0','B0','A2',edits)
    say(success?(grouped?'Solved. Starting groups correct, A0 and B0 reunited and A2 protected.':
      'Repair succeeds. A0 and B0 are reunited and A2 was protected. Submit the starting groups for a complete result.'):
      orchard.witness(state,'A0','B0')!==null?'The two starts still differ on at least one journey.':
      'The starts agree, but A2 lost its path to frost during the repair.')
  }
  function handle(key,value){
    if(key.startsWith('group')&&key!=='groups'){
      grouped=false
      return
    }
    switch(key){
      case 'repair':
      case 'fresh':
      case 'reset':install(key);break
      case 'pick':
      case 'chamber':
        selected=value
        inspect()
        if(key==='pick')touch()
        else{darken();say('Inspecting '+selected+'.')}
        break
      case 'touch':touch();break
      case 'port':inspect();break
      case 'swap':edit([selected,'swap']);break
      case 'prepare':{
        const frame=orchard.observe(state),toward=field('aim').value
        setRay(toward===selected?[0,0,1]:vector(frame[toward].centre,frame[selected].centre))
        say('Direction loaded. Apply ray to test the first chamber it meets.')
        break
      }
      case 'ray':{
        const direction=['X','Y','Z'].map(axis=>field('ray'+axis).valueAsNumber)
        if(!direction.every(Number.isFinite)||!Number.isFinite(Math.hypot(...direction)))throw Error('Enter three finite ray components.')
        edit([selected,currentPort(),direction])
        break
      }
      case 'undo':
      case 'restore':
        darken()
        edits=key==='restore'?[]:edits.slice(0,-1)
        state=edits.reduce(orchard.act,baseline)
        inspect()
        say(edits.length?'Removed the most recent edit.':'Returned to the starting layout.')
        break
      case 'groups':gradeGroup();break
      case 'assess':gradeRepair();break
      case 'left':
      case 'right':left=field('left').value;right=field('right').value;word=[];break
      case 'wide':
      case 'narrow':word.push(key);break
      case 'back':word.pop();break
      case 'clear':word=[];break
      case 'witness':{
        const path=orchard.witness(state,left,right)
        word=path??[]
        say(path===null?'Every possible journey from these starts has matching skins.':
          path.length?'Shortest distinguishing journey · '+pathText(path)+'.':'The starting skins already differ.')
        break
      }
    }
  }
  function update(){
    const frame=orchard.observe(state),f=frame[selected]
    show('heading').textContent=(challenge?'Repair layout':'Chamber orchard')+' · '+edits.length+' edit'+(edits.length===1?'':'s')
    show('skin').textContent=selected+' · '+skin(f)+' · centre '+tuple(tidy(f.centre))
    show('rays').innerHTML=ports.map(port=>{
      const to=destination(state,selected,port)
      return '<div>'+port+' '+tuple(tidy(f[port]))+' → '+to+(to===selected?' (miss)':'')+'</div>'
    }).join('')
    show('edits').textContent=edits.length?edits.map(([id,port,v])=>id+' '+port+(v?' '+tuple(tidy(v)):'')).join(' · '):'No edits yet.'
    show('protection').textContent=(hasFrost(state)?'A2 currently reaches frost.':'A2 currently has no path to frost.')+
      (edits.some(([id])=>id==='A0'||id==='B0')?' A starting chamber has been edited.':'')
    show('groupResult').textContent=grouped?'Starting groups verified.':edits.length?'Undo all edits to group the starting layout.':'Awaiting your grouping.'
    for(const id of names)field('group'+id).disabled=!!edits.length
    act('groups').disabled=!!edits.length
    act('restore').disabled=act('undo').disabled=!edits.length
    act('back').disabled=act('clear').disabled=!word.length
    const first=orchard.follow(state,left,word),second=orchard.follow(state,right,word)
    const different=first.findIndex((p,i)=>p.frosted!==second[i].frosted)
    const format=path=>path.map(p=>p.id+' '+skin(p)).join(' → ')
    show('word').textContent=pathText(word)
    show('paths').innerHTML='<p>'+format(first)+'</p><p>'+format(second)+'</p>'
    show('detail').textContent=different<0?'Skins match throughout this journey.':'First different skin at step '+different+'.'
  }
  function draw(yaw,pitch){
    const frame=orchard.observe(state)
    const centres=names.map(n=>frame[n].centre)
    const origin=centres[0].map((_,i)=>(Math.min(...centres.map(v=>v[i]))+Math.max(...centres.map(v=>v[i])))/2)
    const {project,scale,compass}=camera(origin,centres,yaw,pitch)
    const radius=.38*scale
    const p=id=>project(frame[id].centre)
    const trace=origin=>orchard.follow(state,origin,word)
    const trails=[trace(left),trace(right)]
    const trail=trails.map((path,i)=>`<polyline points="${path.map(o=>p(o.id).slice(0,2).join(',')).join(' ')}" 
      stroke="${i===0?mint:rose}" stroke-width="5" opacity=".4" fill="none"/>`).join('')
    // The machine determines first contact. Draw the ray ending on the near
    // surface of the same sphere, or continue past a miss to show the depth.
    function ray(port){
      const to=destination(state,selected,port)
      const here=frame[selected].centre
      const d=frame[selected][port],length=Math.hypot(...d),unit=d.map(n=>n/length)
      let span=4.5
      if(to!==selected){
        const delta=vector(frame[to].centre,here)
        const along=unit.reduce((sum,n,i)=>sum+n*delta[i],0)
        const offset=delta.reduce((sum,n,i)=>sum+(n-along*unit[i])**2,0)
        span=along-Math.sqrt(Math.max(0,.38**2-offset))
      }
      const endpoint=here.map((n,i)=>n+span*unit[i])
      const [x,y]=p(selected),[a,b]=project(endpoint),[u,v]=project([endpoint[0],endpoint[1],here[2]])
      const colour=port==='wide'?amber:sky
      return `<path d="M${u} ${v} L${a} ${b}" stroke="${colour}" opacity=".55" stroke-dasharray="3 4"/>
        <path d="M${x} ${y} L${a} ${b}" stroke="${colour}" ${port==='wide'?'stroke-width="4"':'stroke-width="2.5" stroke-dasharray="8 5"'}/>
        <circle cx="${a}" cy="${b}" r="4" fill="${colour}"/>`
    }
    const seams=touched.map(id=>`<path data-seam="" d="M${p(selected)[0]} ${p(selected)[1]}L${p(id)[0]} ${p(id)[1]}" stroke="${mint}" stroke-width="2" opacity=".55"/>`).join('')
    const nodes=[...names].sort((a,b)=>p(a)[2]-p(b)[2]).map(id=>{
      const [x,y]=p(id)
      const frost=frame[id].frosted
      const ring=(r,c,extra='')=>`<circle ${extra} r="${r}" stroke="${c}" stroke-width="2.5" fill="none"/>`
      return point(id,id+' '+skin(frame[id]),x,y,
        `<circle class="pv-hot" r="${radius}" fill="url(#${prefix}${frost?'frost':'glass'})" stroke="${frost?'#f9ffff':'#68a0ad'}" stroke-width="1.6"/>
         ${frost?`<path d="M-5 0h10M0 -5v10" stroke="#154355" stroke-width="1.7"/>`:''}
         ${trails[0].at(-1).id===id?ring(radius+4,mint):''}
         ${trails[1].at(-1).id===id?ring(radius+7,rose):''}
         ${id===selected?ring(radius+10,amber):''}
         ${touched.includes(id)?ring(radius+14,mint,'data-seam=""'):''}
         ${label(id,0,radius+24,id===selected?amber:'#e3f5f6',18)}`)
    }).join('')
    return svg(prefix,'Chambers in three dimensions with wide and narrow rays',trail+ray('wide')+ray('narrow')+seams+nodes+compass)
  }
  inspect()
  return {draw,handle,update,destroy:darken}
}

export function mount(root,id){return instrument(root,id)}
