// Developer instruments for the reserved listening experiments. Never imported
// by the campaign. All irreversible world changes go through the fixture API.
import {garden,gardenSites,choir} from './fixtures.mjs'

const ids=[0,1,2,3]
const names=['sigh','whisper','swell','puff']
const button=(key,label)=>`<button type="button" data-ear="${key}">${label}</button>`
const options=(values,chosen=0)=>values.map((v,i)=>`<option value="${i}" ${i===chosen?'selected':''}>${v}</option>`).join('')
const coord=p=>'('+p.join(', ')+')'
const deg=Math.PI/180
const dist=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]))
const delay=r=>r*.04
const decimal=n=>Number(n.toFixed(3))
const view=(label,content)=>`<svg viewBox="0 0 560 440" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`

// A contact, a rustle and four different filtered noise envelopes. No oscillator,
// tune, pan or position-dependent pitch. The probe's time of flight survives mono.
function soundRack(volume,status){
  let context,master,disposed=false,request=0
  const live=new Set(),buffers=new Map()
  function stop(){
    request++
    for(const node of live){node.stop();node.disconnect()}
    live.clear()
  }
  function buffer(t){
    if(buffers.has(t))return buffers.get(t)
    const [length,colour,seed]={
      click:[.061,.83,25],rustle:[.55,.68,239],sigh:[.70,.16,839],
      whisper:[.59,.92,994],swell:[.67,.07,185],puff:[.27,.37,385]
    }[t]
    const rate=context.sampleRate
    const b=context.createBuffer(1,Math.ceil(rate*length),rate)
    const data=b.getChannelData(0)
    let x=seed,smooth=0,last=0,peak=.01
    for(let i=0;i<data.length;i++){
      x=(Math.imul(x,1664525)+1013904223)>>>0
      const noise=x/2147483648-1
      smooth+=colour*(noise-smooth)
      const u=i/data.length
      const env=t==='click'?Math.exp(-9*u):
        t==='rustle'?.1+.9*Math.abs(Math.sin(47*u)*Math.cos(33*u*u)):
        t==='sigh'?(1-u)**1.9:t==='swell'?Math.sin(Math.PI*u)**2:
        t==='whisper'?.24+.76*Math.sin(u*9)**2:Math.exp(-4*u)
      const edge=Math.min(1,i/(rate*(t==='click'?.0007:.016)),(data.length-1)/(rate*.016))
      data[i]=edge*env*(t==='whisper'?noise-last:smooth)
      last=noise
      peak=Math.max(peak,Math.abs(data[i]))
    }
    for(let i=0;i<data.length;i++)data[i]*=.74/peak
    buffers.set(t,b)
    return b
  }
  function level(){
    if(master)master.gain.setTargetAtTime(Number(volume.value)/100,context.currentTime,.008)
  }
  async function play(events){
    if(disposed)return
    stop()
    const token=request
    try{
      if(!context){
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
        context=new Audio({latencyHint:'interactive'})
        master=context.createGain()
        master.gain.value=Number(volume.value)/100
        master.connect(context.destination)
      }
      if(context.state!=='running')await context.resume()
      if(disposed||token!==request)return
      if(context.state!=='running')throw Error('Audio unavailable')
      const queue=events.map(([time,timbre,strength=1])=>[time,buffer(timbre),strength])
      const start=context.currentTime+.025
      for(const [time,b,gain] of queue){
        const node=context.createBufferSource(),amp=context.createGain()
        amp.gain.value=gain
        node.buffer=b
        node.connect(amp).connect(master)
        live.add(node)
        node.onended=()=>{live.delete(node);node.disconnect();amp.disconnect()}
        node.start(start+time)
      }
      status.textContent='Playing in mono.'
    }catch{
      if(!disposed&&token===request)status.textContent='Audio unavailable. Turn on the signal trace to inspect this recording.'
    }
  }
  return {play,stop,level,close(){
    disposed=true
    stop()
    buffers.clear()
    if(context&&context.state!=='closed')context.close().catch(()=>{})
  }}
}

// Analytic orthographic projection of both surfaces. A section uses their
// actual intersection with y=0. All buds have the same pale surface.
function membrane(sight,azimuth,elevation,section){
  const a=azimuth*deg,b=elevation*deg
  const p=([x,y,z])=>{
    const u=x*Math.cos(a)-z*Math.sin(a),l=z*Math.cos(a)+x*Math.sin(a)
    return [280+32*u,229-32*(y*Math.cos(b)+l*Math.sin(b)),l*Math.cos(b)-y*Math.sin(b)]
  }
  const path=pts=>pts.map((v,i)=> (i?'L':'M')+p(v).slice(0,2).map(n=>n.toFixed(2)).join(' ')).join(' ')
  const ring=(f,n=80)=>path(Array.from({length:n+1},(_,i)=>f(2*Math.PI*i/n)))
  function surface(r,h,tone){
    const clip=section?`<ellipse cx="280" cy="229" rx="${r*32}" ry="${h*32}"/>`:''
    let lines=''
    if(!section){
      for(const lat of [-60,-30,0,30,60].map(n=>n*deg)){
        lines+=ring(t=>[r*Math.cos(lat)*Math.cos(t),r*Math.cos(lat)*Math.sin(t),h*Math.sin(lat)])
      }
      for(let j=0;j<6;j++)lines+=ring(t=>[r*Math.cos(t)*Math.cos(j*Math.PI/6),r*Math.cos(t)*Math.sin(j*Math.PI/6),h*Math.sin(t)])
    }
    // z projects onto both screen axes after the two camera rotations.
    const ux=-Math.sin(a),uy=-Math.cos(a)*Math.sin(b)
    const theta=Math.atan2(uy,ux)/deg
    const radius=Math.sqrt(Math.max(0,r*r+(h*h-r*r)*(ux*ux+uy*uy)))
    const shell=clip||`<ellipse cx="280" cy="229" rx="${32*radius}" ry="${32*r}" transform="rotate(${theta} 280 229)"/>`
    return `<g stroke="${tone}" fill="${tone}" fill-opacity=".075" stroke-width="1.65">${shell}</g>
      <path d="${lines}" fill="none" stroke="${tone}" opacity=".23"/>`
  }
  const points=gardenSites.map((xyz,i)=>({xyz,i,q:p(xyz),bud:sight.findIndex(s=>s.every((n,j)=>xyz[j]===n))}))
    .filter(t=>!section||t.xyz[1]===0).sort((l,r)=>l.q[2]-r.q[2])
  const faint=points.filter(t=>t.bud===-1).map(({q:[x,y]})=>
    `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#92d5cd" opacity=".7" stroke-dasharray="3 2"/>`).join('')
  const buds=points.filter(t=>t.bud!==-1)
  let body='',legs='',labels=''
  for(const {q:[x,y],bud} of buds){
    const tx=[101,101,459,459][bud],ty=[99,343,343,99][bud]
    legs+=`<path d="M${x} ${y} L${tx} ${ty}" fill="none" stroke="#cadfd7" opacity=".65" stroke-width="1.3"/>`
    labels+=`<circle cx="${tx}" cy="${ty}" r="15" fill="#153739" stroke="#d4efe1"/>
      <text x="${tx}" y="${ty+6}" text-anchor="middle" fill="#fff" font-size="18">${'PQRS'[bud]}</text>`
    body+=`<g transform="translate(${x} ${y})"><ellipse rx="6.5" ry="8.3" fill="#f6ebd1" stroke="#1b3843" stroke-width="1.5"/>
      <path d="M0 -7Q-6 0 0 7Q5 1 0 -7" fill="#fff8e9" stroke="#a99f86" stroke-width=".7"/></g>`
  }
  let grid=''
  for(let j=-6;j<=6;j++){
    const flat=(u,v)=>section?[u,0,v]:[u,v,0]
    grid+=path([flat(-6,j),flat(6,j)])+path([flat(j,-6),flat(j,6)])
  }
  const axes=['X','Y','Z'].map((label,i)=>{
    const basis=[0,0,0]
    basis[i]=1
    const [x,y]=p(basis)
    if(Math.hypot(x-280,y-229)<.1)return ''
    return `<path d="M48 384 l${x-280} ${y-229}" stroke="#9ecdc3"/>
      <text x="${48+(x-280)*1.38}" y="${389+(y-229)*1.38}" fill="#d7ede8" text-anchor="middle" font-size="13">${label}</text>`
  }).join('')
  return view(section?'Section at y equals zero':'View of the buds and two membranes',
    `<rect width="560" height="440" rx="16" fill="#0a1a21"/><path d="${grid}" fill="none" stroke="#779799" opacity=".13"/>
      ${surface(5,1,'#8cbcff')}${surface(3,3,'#75e4c5')}${faint}${legs}${body}${labels}${axes}
      <text x="16" y="27" fill="#c5e6df" font-size="15">${section?'Section · y = 0':'Orthographic · '+azimuth+'° / '+elevation+'°'}</text>`)
}

function layoutSketch(points,side){
  const coords=points.map(([x,y,z])=>side?[x,z]:[x,y])
  const limits=[0,1].map(i=>[Math.min(...coords.map(p=>p[i])),Math.max(...coords.map(p=>p[i]))])
  const scale=310/Math.max(...limits.map(([l,h])=>h-l),1e-6)
  const dots=coords.map(([x,y])=>[280+(x-(limits[0][0]+limits[0][1])/2)*scale,220-(y-(limits[1][0]+limits[1][1])/2)*scale])
  let svg='<rect width="560" height="440" rx="15" fill="#0a1a21"/>',captions=''
  for(const [i,[x,y]] of dots.entries()){
    for(const [u,v] of dots.slice(i+1))svg+=`<path d="M${x} ${y}L${u} ${v}" stroke="#69bcae" stroke-width="2"/>`
    const ty=y+(i%2?28:-12)
    captions+=`<ellipse cx="${x}" cy="${y}" rx="12" ry="7" stroke="#fff2d5" stroke-width="5" fill="#714e40"/><text x="${x+16}" y="${ty}" fill="#fff" font-size="20">${'SABC'[i]}</text>`
  }
  return view(side?'Projection along y':'Projection along z',svg+captions)
}

const gardenPanel=()=>`
  <p>Can a bud inherit a sound in a place where nothing is left? Move one bud at a time. Listening leaves the garden untouched.</p>
  <div class="columns"><div>
    <div data-ear="scene"></div>
    <div class="row">${button('front','Front')}${button('section','Section Y = 0')}${button('orbit','Oblique')}</div>
    <div class="row">
      <label>Orbit <input data-ear="az" type="range" min="-180" max="180" value="0"></label>
      <label>Elevation <input data-ear="el" type="range" min="-90" max="90" value="0"></label>
    </div>
    <small data-ear="slice"></small>
  </div><div>
    <label>Move to an empty site <select data-ear="site"></select></label>
    ${[...'PQRS'].map(letter=>`
      <div class="earLine"><strong>${letter}</strong> <span data-ear="position-${letter}"></span>
        <div class="row">${button('listen-'+letter,'Listen '+letter)}${button('touch-'+letter,'Touch '+letter)}${button('move-'+letter,'Move '+letter)}</div>
      </div>`).join('')}
    <div class="row">${button('all','Listen P → S')}${button('check','Check the visitor')}</div>
    <small>Try to bring a new visitor into an empty site. Start with four clicks, move one untouched bud and make just that bud rustle.</small>
  </div></div>`

function choirPanel(listeners,points){
  return `<p>Three mouths breathe together. Can you send the rest to a mouth of your choice? The letters stay with the mouths throughout a run.</p>
    <div class="columns"><div>
      <h3>Locate the mouths</h3>
      <label>Listen from <select data-ear="station">${options(listeners.map((p,i)=>'L'+(i+1)+' · '+coord(p)))}</select></label>
      <p>A click starts each probe. Every 40 ms before the breath corresponds to one unit of distance. A sweep visits L1 to L4. A quiet mouth still answers its own probe.</p>
      ${[...'SABC'].map((letter,i)=>`<div class="earLine"><strong>${letter} · ${names[i]}</strong><div class="row">
        ${button('probe-'+letter,'Probe '+letter)}${button('sweep-'+letter,'Sweep '+letter)}${button('pick-'+letter,'Pick '+letter)}
      </div></div>`).join('')}
      <div class="row">${button('pulse','Hear pulse')}${button('reference','Calibrate 5 / 10 units')}</div>
      <h3>Check depth in mono</h3>
      <p>Sweep one mouth, then estimate its depth relative to the XY plane. Try again after reflection with the signal trace off.</p>
      <div class="row">
        <label>Mouth <select data-ear="which">${options([...'SABC'],3)}</select></label>
        <label>Depth <select data-ear="estimate">
          <option value="">Choose a side</option><option value="1">Positive Z</option>
          <option value="0">On the plane</option><option value="-1">Negative Z</option>
        </select></label>
        ${button('check-depth','Check depth')}
      </div>
      <p data-ear="depth-result" role="status"></p>
    </div><div>
      <h3>Mark a turn</h3>
      <p>Pick two sounding mouths in order. Draw the turn from the resting mouth through the pair, then mark where you think the remaining mouth lies.</p>
      <div data-ear="turn"></div>
      <div class="row">${button('reverse','Reverse order')}${button('clear','Clear pair')}</div>
      <label>Fourth mouth <select data-ear="side"><option value="">No mark</option><option value="1">Above the turn (+)</option><option value="-1">Below the turn (−)</option></select></label>
      <p><small>Imagine curling the fingers of your right hand along the arrow. Your thumb points above the turn. Your mark is recorded before the event.</small></p>
      <div class="row">${button('target','Give me a target')}${button('send','Send silence and listen')}</div>
      <p data-ear="task" role="status"></p>
      <h3>Between runs</h3>
      <div class="row">${button('base','Original layout')}${button('mirror','Reflect C')}${button('rotate','Rotate all')}</div>
      <small>Reflect C changes the depth of C alone. Rotate all cycles the three axes. Either starts a fresh run.</small>
    </div></div>
    <details data-ear="geometry"><summary>Developer geometry and orientation checks</summary>
      <p>Open only after a sound-only trial. These tools reveal coordinates and compare projections.</p>
      <div class="columns"><div>
        <div data-ear="projection"></div>
        <div class="row">${button('xy','Along Z')}${button('xz','Along Y')}</div>
        <p data-ear="edges"></p>
      </div><div>
        <p>Choose the four corners in X, Y, Z order. Applying a layout starts another run.</p>
        ${points.map((p,i)=>`<div class="row"><strong>${'SABC'[i]}</strong>${p.map((n,j)=>`<input aria-label="${'SABC'[i]} ${'XYZ'[j]}" data-ear="v${i}${j}" type="number" step="any" value="${n}" min="-20" max="20">`).join('')}</div>`).join('')}
        ${button('apply','Apply layout')}
        <p data-ear="review"></p>
      </div></div>
    </details>`
}

// The diagram shows the observer's chosen turn rather than the true geometry.
function diagram(pair,side){
  const labels=pair.map(n=>'SABC'[n])
  const arrow=pair.length===2?'<path d="M58 110L176 110L125 35" stroke="#89ede0" stroke-width="3" fill="none"/><path d="M125 35l1 15 12-8Z" fill="#89ede0"/>':''
  return `<svg viewBox="0 0 320 150" role="img" aria-label="Your turn through ${labels.join(' then ')||'no mouth yet'}">
    <rect width="320" height="150" rx="15" fill="#0a1a21"/>
    <path d="M58 110L176 110L125 35Z" stroke="#86b3b3" stroke-dasharray="4 5" fill="#132e34"/>${arrow}
    <g fill="#fff" font-size="16" text-anchor="middle">
      <text x="51" y="131">Rest</text>
      <text x="187" y="131">${labels[0]||'1'}</text>
      <text x="125" y="23">${labels[1]||'2'}</text>
      <text x="253" y="62">Fourth</text>
      <text x="253" y="99" font-size="30">${side==='1'?'+':side==='-1'?'−':'?'}</text>
    </g></svg>`
}

export function mount(root,id){
  if(!['garden','choir'].includes(id))throw Error('Unknown listening fixture')
  const isGarden=id==='garden',machine=isGarden?garden:choir
  const symbols=isGarden?'PQRS':'SABC'
  const initial=machine.reset()
  const wrapper=document.createElement('div')
  wrapper.className='earScope'
  wrapper.innerHTML=`<style>
    .earScope {overflow-wrap:anywhere;line-height:1.52}
    .earScope button,.earScope select {min-height:44px;max-width:100%}
    .earScope label,.earScope input {max-width:100%}
    .earScope .row{gap:.45rem;margin:.4rem 0}
    .earScope .columns>*{min-width:0}
    .earScope svg{width:100%;height:auto;display:block}
    .earScope [data-ear="turn"] svg{max-width:325px}
    .earScope .earLine{border-bottom:1px solid #618c884a;margin:.5rem 0;padding:.32rem 0}
    .earScope button[aria-pressed="true"]{outline:2px solid #79e6c6;outline-offset:-3px}
    .earScope input[type="number"]{width:5em;min-width:0}
    .earScope .earSignal{padding:.8rem 1rem;border-left:3px solid #a9dfcc;background:#0b2028;color:#eef9f3;margin:.8rem 0}
    .earScope summary{cursor:pointer;padding:.8rem 0}
    .earScope .earNotes{max-height:21rem;overflow:auto}
    .earScope [data-ear="notice"]{min-height:1.8em}
    .earScope [hidden]{display:none!important}
  </style>
    <div class="row">
      ${button('reset','Reset run')}${button('undo','Undo')}${button('stop','Stop audio')}
      <label>Level <input data-ear="volume" aria-label="Sound level" type="range" min="0" max="100" value="44"></label>
      <label><input type="checkbox" data-ear="trace"> Signal trace</label>
    </div>
    <div data-ear="notice" role="status"></div>
    <div data-ear="signal" class="earSignal" role="status" hidden></div>
    <small data-ear="speaker" role="status">No audio until you listen.</small>
    ${isGarden?gardenPanel():choirPanel(choir.observe(initial).listeners,initial.points)}
    <details><summary>Recordings and decisions</summary><div class="earNotes" data-ear="notes"></div></details>`
  root.replaceChildren(wrapper)
  const $=key=>wrapper.querySelector('[data-ear="'+key+'"]')
  const audio=soundRack($('volume'),$('speaker'))
  const journal=[{state:initial,action:'Opening',heard:[],start:true}]
  const current=()=>journal.at(-1)
  let section=false,depth=false,pair=[],target=null,nextTarget=0
  const announce=text=>{$('notice').textContent=text}
  function traces(){
    const active=$('trace').checked
    $('signal').hidden=!active
    $('signal').textContent=current().heard.at(-1)||'Use a listening control to record a signal.'
    $('notes').innerHTML=journal.map(({action,heard},i)=>
      `<p><strong>${i+1} · ${action}</strong>${active&&heard.length?'<br>'+heard.join('<br>'):''}${(journal[i].estimates||[]).map(text=>'<br>'+text).join('')}</p>`).reverse().join('')
  }
  function hear(signal,events){
    if(current().heard.at(-1)!==signal)current().heard.push(signal)
    traces()
    audio.play(events)
  }
  function frame(){
    const s=current().state
    $('scene').innerHTML=membrane(garden.observe(s).sight,Number($('az').value),Number($('el').value),section)
    const absent=s.places.map((k,i)=>gardenSites[k][1]===0?'':symbols[i]).filter(Boolean)
    $('slice').textContent=section?'Section at Y = 0. '+(absent.length?'Outside the section · '+absent.join(', '):'All four buds lie in this plane.'):'Open rings indicate unoccupied sites.'
  }
  function turn(){
    $('turn').innerHTML=diagram(pair,$('side').value)
    for(const [i,l] of [...symbols].entries()){
      const rank=pair.indexOf(i)
      $('pick-'+l).setAttribute('aria-pressed',String(rank!==-1))
      $('pick-'+l).textContent=rank===-1?'Pick '+l:(rank+1)+' · '+l
    }
    $('send').disabled=pair.length!==2
    $('reverse').disabled=pair.length!==2
    $('task').textContent=target===null?'':'Send silence to '+symbols[target]+'.'
  }
  function geometry(){
    if(!$('geometry').open)return
    const points=current().state.points
    $('projection').innerHTML=layoutSketch(points,depth)
    $('edges').textContent=points.flatMap((a,i)=>points.slice(i+1).map((b,j)=>symbols[i]+symbols[i+j+1]+' '+decimal(dist(a,b)))).join(' · ')
    $('review').textContent=current().review||'Play a turn with a side marked to compare its orientation.'
  }
  function render(){
    const state=current().state
    $('undo').disabled=journal.length===1
    if(isGarden){
      const site=$('site'),old=site.value
      site.innerHTML=gardenSites.map((p,i)=>state.places.includes(i)?'':`<option value="${i}">Site ${i+1} · ${coord(p)}</option>`).join('')
      if(old&&!state.places.includes(Number(old)))site.value=old
      for(const [i,l] of [...symbols].entries())$('position-'+l).textContent=coord(gardenSites[state.places[i]])
      frame()
    }else{
      pair=[]
      target=null
      $('side').value=''
      $('estimate').value=''
      $('depth-result').textContent=''
      for(const [i,point] of state.points.entries())for(const [j,n] of point.entries())$('v'+i+j).value=String(n)
      geometry()
      turn()
    }
    traces()
    announce(current().action)
  }
  function commit(state,action,other={}){
    audio.stop()
    $('speaker').textContent='Ready to listen.'
    journal.push({state,action,heard:[],...other})
    render()
  }
  function gardenAction(key,state){
    if(['front','orbit','section'].includes(key)){
      section=key==='section'
      $('az').value=key==='orbit'?'32':'0'
      $('el').value=section?'90':key==='orbit'?'41':'0'
      frame()
      return
    }
    const [verb,letter]=key.split('-'),bud=symbols.indexOf(letter)
    if(key==='all'||verb==='listen'){
      const chosen=key==='all'?ids:[bud]
      const signals=chosen.map(i=>garden.listen(state,i).timbre)
      hear(chosen.map((i,n)=>symbols[i]+' · '+signals[n]).join('   /   '),signals.map((t,n)=>[n*.8,t]))
    }else if(verb==='touch'){
      commit(garden.act(state,[bud]),'Touched '+letter+'.',{touch:bud})
    }else if(verb==='move'){
      const site=Number($('site').value)
      commit(garden.act(state,[bud,site]),'Moved '+letter+' to '+coord(gardenSites[site])+'.',{move:bud})
    }else if(key==='check'){
      const visitor=current().move,previous=journal.at(-2)
      if(visitor===undefined)return announce('Make a move, then check the visitor.')
      const run=journal.slice(journal.findLastIndex(e=>e.start))
      const untouched=!run.some(e=>e.touch===visitor)
      const before=garden.observe(previous.state).sound
      const after=garden.observe(state).sound
      const ok=untouched&&before==='cccc'&&after==='cccc'.split('').map((_,i)=>i===visitor?'r':'c').join('')
      announce(ok?'Visitor test passed. '+symbols[visitor]+' changed without a touch.':'Try again. Start the move with four clicks. Listen again after moving an untouched bud.')
    }
  }
  function pulse(state){
    const {breaths}=choir.observe(state)
    hear(breaths.map((t,i)=>symbols[i]+' · '+t).join('   /   '),
      breaths.filter(t=>t!=='rest').map(t=>[0,t,.45]))
  }
  function voices(key,state){
    if(key==='pulse')return pulse(state)
    if(key==='reference'){
      return hear('5 units · 200 ms   /   10 units · 400 ms',[[0,'click'],[.2,'sigh'],[1.25,'click'],[1.65,'sigh']])
    }
    const [verb,letter]=key.split('-'),mouth=symbols.indexOf(letter)
    if(verb==='probe'||verb==='sweep'){
      const stations=verb==='sweep'?ids:[Number($('station').value)]
      const events=[],trace=[]
      let at=0
      for(const j of stations){
        const range=choir.locate(state,mouth,j)
        events.push([at,'click'],[at+delay(range),names[mouth]])
        trace.push('L'+(j+1)+' · '+decimal(range)+' units · '+decimal(delay(range)*1000)+' ms')
        at+=delay(range)+1
      }
      if(verb==='sweep'){
        const probes=current().swept??=new Set()
        probes.add(mouth)
        $('which').value=String(mouth)
        $('depth-result').textContent=''
      }
      return hear(letter+' · '+names[mouth]+'   /   '+trace.join('   /   '),events)
    }
    if(key==='check-depth'){
      const i=Number($('which').value),answer=$('estimate').value
      const output=$('depth-result')
      if(!current().swept?.has(i)){output.textContent='Sweep '+symbols[i]+' from this layout first.';return}
      if(!answer){output.textContent='Choose a depth first.';return}
      // Listeners L1 and L4 are reflections of one another in the XY plane.
      // Grade using only the two observed ranges, including a zero depth.
      const z=Math.sign(choir.locate(state,i,0)-choir.locate(state,i,3))
      const mark=Number(answer)
      const verdict=symbols[i]+' · '+(mark===0?'on plane':mark>0?'positive Z':'negative Z')+
        (mark===z?' · matched.':' · estimate missed.')
      const attempts=current().estimates??=[]
      if(attempts.at(-1)!==verdict)attempts.push(verdict)
      output.textContent=verdict
      traces()
      return
    }
    if(verb==='pick'){
      if(pair.includes(mouth))pair=pair.filter(i=>i!==mouth)
      else if(pair.length===2)return announce('Clear the pair or deselect a mouth first.')
      else pair.push(mouth)
      turn()
      return announce(pair.length?'Your turn starts at rest, then '+pair.map(i=>symbols[i]).join(' → ')+'.':'Pair cleared.')
    }
    if(key==='reverse'){pair.reverse();turn();return announce('Turn reversed · '+pair.map(i=>symbols[i]).join(' → ')+'.')}
    if(key==='clear'){pair=[];$('side').value='';turn();return announce('Pair cleared.')}
    if(key==='target'){
      const available=ids.filter(i=>i!==state.quiet)
      target=available[nextTarget++%available.length]
      turn()
      return
    }
    if(key==='send'){
      const [a,b]=pair,side=Number($('side').value)
      const plan='Turn '+symbols[a]+' → '+symbols[b]+(side?' · marked '+(side>0?'above':'below'):'')
      const next=choir.act(state,pair)
      const success=target===null?'':(' · target '+symbols[target]+(next.quiet===target?' reached':' missed'))
      // Swapping order changes the winding. The physical event is evaluated by
      // the fixture alone. Keep the orientation check in developer tools.
      const orientation=next.quiet===a?1:-1
      const review=side?'The marked side was '+(orientation===side?'correct.':'opposite to the measured side.'):''
      commit(next,plan+success+'.',{review})
      return pulse(next)
    }
    if(key==='xy'||key==='xz'){depth=key==='xz';geometry();return}
    if(key==='base')return commit(choir.reset(),'Original layout.',{start:true})
    if(key==='mirror'){
      const points=state.points.map(([x,y,z],i)=>[x,y,i===3?-z:z])
      return commit(choir.reset({points}),'Reflected C in the XY plane.',{start:true})
    }
    if(key==='rotate'){
      const points=state.points.map(([x,y,z])=>[z,x,y])
      return commit(choir.reset({points}),'Rotated all mouths.',{start:true})
    }
    if(key==='apply'){
      const points=ids.map(i=>[0,1,2].map(j=>{
        const input=$('v'+i+j)
        if(!input.value||!input.validity.valid)throw Error('Choose a number from −20 to 20 for every coordinate.')
        return input.valueAsNumber
      }))
      return commit(choir.reset({points}),'Applied the new layout.',{start:true})
    }
  }

  function click(e){
    const b=e.target.closest('button[data-ear]')
    if(!b||!wrapper.contains(b))return
    const key=b.dataset.ear,state=current().state
    try{
      if(key==='stop'){audio.stop();$('speaker').textContent='Audio stopped.';return}
      if(key==='reset'){
        const fresh=isGarden?garden.reset():choir.reset({points:state.points})
        return commit(fresh,'Reset run.',{start:true})
      }
      if(key==='undo'){
        if(journal.length>1)journal.pop()
        audio.stop()
        $('speaker').textContent='Ready to listen.'
        return render()
      }
      if(isGarden)gardenAction(key,state)
      else voices(key,state)
    }catch(error){announce(error.message)}
  }
  function input(e){
    const key=e.target.dataset.ear
    if(key==='volume')audio.level()
    if(key==='trace')traces()
    if(key==='side')turn()
    if(key==='estimate'||key==='which')$('depth-result').textContent=''
    if(key==='az'||key==='el'){section=false;frame()}
  }
  wrapper.addEventListener('click',click)
  wrapper.addEventListener('input',input)
  if(!isGarden)$('geometry').addEventListener('toggle',geometry)
  render()
  return ()=>{
    wrapper.removeEventListener('click',click)
    wrapper.removeEventListener('input',input)
    if(!isGarden)$('geometry').removeEventListener('toggle',geometry)
    audio.close()
    wrapper.remove()
  }
}
