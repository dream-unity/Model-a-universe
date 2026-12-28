import {createScene,outcomes} from './scene.mjs'
import {schedule,duration,impact,sealAt} from './signal.mjs'
import {$,btn,ib,icon,options,disabled,pressed,esc} from './ui.mjs'
import {isReserved,space,beats,same,outcomeEqual} from './physics.mjs'
import {view,pending} from './inquiry.mjs'

export const names=['X','Y','Z','H']
export const position=(w,v)=>v.slice(0,w.history?4:3).map((n,i)=>names[i]+' '+n).join('  ·  ')
export const raw=(w,v,mask)=>mask&&w.sense==='sound'?'Spatial sound':position({...w,history:w.history&&(!mask||w.sense==='sight')},v)
export const effects=w=>w.sense==='sight'?outcomes(w.kind):['One click','Two clicks']
export const resultText=(w,out)=>!out||out.result==null?'Unknown':effects(w)[out.result]+(w.shield?' · '+(['Open','Sealed'][out.guard]??'Unknown'):'')
export const description=(w,out,mask=false)=>mask&&w.sense!=='sight'?'Listen to the event':resultText(w,out)
const initialView=()=>({yaw:-.63,pitch:.33,zoom:1,section:false})
function layout(w){
  return `<div class="viewport">
    <div class="caption"><span class="eyebrow" id="channel"></span><span id="reading"></span></div>
    <canvas id="space" tabindex="0" role="img" aria-label="Spatial experiment. Use arrow keys to orbit, or select a view."></canvas>
    <div id="secondCaption" class="caption" hidden><span class="eyebrow"></span><span id="secondReading"></span></div>
    <canvas id="secondSpace" hidden aria-hidden="true"></canvas>
    <div class="cameraTools">${ib('camera','camera','Camera and section')}${ib('homeCam','fit','Restore viewpoint')}</div>
    <div class="cameraMenu" hidden>
      <div class="minihead">Viewpoint ${ib('camera','close','Hide views')}</div>
      <div class="cameras">${['Front','Side','Top','Orbit'].map((s,i)=>btn('angle:'+i,s,'compact')).join('')}</div>
      <div class="cameras">${ib('zoomOut','minus','Zoom out')}${ib('zoomIn','plus','Zoom in')}${btn('section',icon('layers')+'Section','compact','aria-pressed="false"')}</div>
    </div>
    <div id="compareView" hidden>${btn('real','World','compact')}${btn('both','Both','compact')}${btn('twin','My model','compact')}</div>
    <div id="sceneTip"></div>
  </div>
  <div class="transport">
    ${ib('play','play','Play event')}${ib('prev','prev','Previous moment','moment')}
    <input id="timeline" aria-label="Inspect the event" type="range" min="0" max="100" step="1" value="0">
    ${ib('nextMoment','next','Next moment','moment')}
    <label><select id="rate" aria-label="Replay speed">${options([[.25,'¼×'],[.5,'½×'],[1,'1×']],1)}</select></label>
    ${ib('sound','mute','Sound controls')}
  </div>
  <div id="place"></div>`
}
export function createStage(container,w,d,prefs,audio,callbacks){
  container.innerHTML=layout(w)
  const canvas=$('#space'), opts=initialView()
  let mirror=false
  function matchFrame(){
    if(!mirror)return
    if(second.width!==canvas.width)second.width=canvas.width
    if(second.height!==canvas.height)second.height=canvas.height
    const pen=second.getContext('2d')
    pen.globalCompositeOperation='copy'
    pen.drawImage(canvas,0,0)
    pen.globalCompositeOperation='source-over'
  }
  const scene=createScene(canvas,{onPresent:matchFrame,hero:false,kind:w.kind,...opts,point:d.v,progress:0,quality:prefs.quality,contrast:prefs.contrast,motion:!prefs.reduce,soundOnly:w.sense==='sound'})
  let time=0,playing=false,rate=1,raf=0,clock=null,prev=null,drag=null,pair=null,model=false
  let lastLabel='',needsRaw=!audio.ready()&&w.sense!=='sight',hide=false,disabledInput=false
  const second=$('#secondSpace'),caption=$('#secondCaption')
  second.addEventListener('contextrestored',matchFrame)
  let twin=null,sideBySide=false,armed=false
  const wide=matchMedia('(min-width: 1160px)')
  const canSplit=()=>!!pair?.real&&!!pair.other&&w.sense==='sight'&&wide.matches
  const active=()=>model&&pair?.after||pair?.v||d.v
  function split(enabled){
    sideBySide=enabled&&canSplit()
    canvas.parentElement.classList.toggle('dual',sideBySide)
    second.hidden=caption.hidden=!sideBySide
    // Only reuse pixels after both independent runs give the same
    // position, primary event and rim. Any difference needs two renders.
    mirror=sideBySide&&!pair.after&&outcomeEqual(pair.real,pair.other)
    if((!sideBySide||mirror)&&twin){twin.destroy();twin=null}
    if(mirror)matchFrame()
    if(sideBySide&&!mirror&&!twin)twin=createScene(second,{hero:false,kind:w.kind,...opts,point:active(),progress:0,quality:prefs.quality,contrast:prefs.contrast,motion:!prefs.reduce})
    if(!sideBySide)second.width=second.height=1
  }
  function resizePair(){if(pair){split(!model&&canSplit());controls();paint();places()}}
  wide.addEventListener('change',resizePair)
  const output=()=>pair?model?pair.other:pair.real:view(w,d)
  const suppressed=()=>!prefs.raw&&!needsRaw&&w.sense!=='sight'
  function paint(){
    const v=active(),o=output(),on=w.sense==='sight'
    const instant=prefs.reduce?(time>=impact?1:0):time
    function labelFor(v,o){
      const current=time>=impact&&o&&o.result!=null
      let label=''
      if(hide)label='Imagine the change'
      else if(!o)label=isReserved(w,v)&&!pair?'Reserved':'Ready to test'
      else if(o.result==null)label='Unknown'
      else if(!current)label='Before'
      else if(suppressed())label='Listen'
      else if(w.sense!=='sight')label=(o.result+1)+' click'+(o.result?'s':'')+(w.shield&&time>=sealAt&&o.guard!=null?' · Rim '+(o.guard+1):'')
      else label=outcomes(w.kind)[o.result]+(w.shield&&time>=sealAt?' · '+(['Open','Sealed'][o.guard]||'?'):'')
      if(w.level===7&&time>=.91&&current&&!hide){
        label+=suppressed()?' · Trace':' · '+(o.result?'3 marks':'1 mark')
      }
      return label
    }
    const label=labelFor(v,o)
    if(sideBySide){
      const secondLabel=labelFor(pair.after||v,pair.other)
      if($('#secondReading').textContent!==secondLabel)$('#secondReading').textContent=secondLabel
    }
    if(label!==lastLabel){$('#reading').textContent=label;lastLabel=label}
    $('#timeline').value=String(Math.round(time*100))
    $('#timeline').setAttribute('aria-valuetext',label+' · '+Math.round(time*100)+'%')
    const point=w.sense==='sound'?[0,0,0]:v.slice(0,3)
    const state=(point,o)=>({...opts,point,prior:w.sense==='sound'?null:prev?.slice(0,3)??null,
      result:on?o?.result??null:null,guard:on&&o?.guard!=null?prefs.reduce&&time<sealAt?0:o.guard:null,
      contrast:prefs.contrast,motion:!prefs.reduce,quality:prefs.quality,progress:instant})
    if(!hide){
      scene.set(state(point,o))
      if(twin)twin.set(state((pair.after||v).slice(0,3),pair.other))
    }
    second.style.visibility=canvas.style.visibility=hide?'hidden':''
  }
  function controls(){
    const b=$('[data-do=play]')
    b.innerHTML=icon(playing?'pause':time>=1?'loop':'play')
    const text=playing?'Pause event':time>=1?'Replay event':'Play event'
    b.title=text;b.setAttribute('aria-label',text)
    $('[data-do=sound]').innerHTML=icon(audio.ready()?'sound':'mute')
    const [left,right]=pair?.labels||(pair?.after?['Opening','Changed']:['World','My model'])
    $('[data-do=real]').textContent=left
    $('[data-do=twin]').textContent=right
    caption.firstElementChild.textContent=right
    $('[data-do=both]').hidden=!canSplit()
    $('[data-do=both]').setAttribute('aria-pressed',String(sideBySide))
    $('#channel').textContent=(pair?model?right:left:w.sense==='sight'?'Observation':w.sense==='sound'?'Listening field':'Sight & sound')
    $('#compareView').hidden=!pair||!pair.real&&!pair.other
    $('[data-do=real]').setAttribute('aria-pressed',String(!model&&!sideBySide))
    $('[data-do=twin]').setAttribute('aria-pressed',String(model))
  }
  function places(){
    const v=active(),mask=suppressed(),movement=!disabledInput&&!pending(d)&&!pair
    $('#sceneTip').textContent=w.sense==='sound'?(mask?'Play any direction or listen to all of them.':'X · Y · Z '+(w.history?'· H ':'')+'then the event'):w.level===7?'H measures the site. Listen for a trace after the tool leaves.':w.history?'H sets the earlier pulse.':'Tap to place · Drag to orbit'
    if(pair?.after)$('#sceneTip').textContent=pair.labels?'Matched viewpoint · One clock':'Same preparation · One clock'
    else if(pair)$('#sceneTip').textContent=w.sense==='sight'?'Matched viewpoint · One clock':'Switch at any instant · Replay to hear the full event'
    else if(armed)$('#sceneTip').textContent='Hold the past fixed · Move the focus'
    const help=w.sense!=='sight'?'<div class="between soundHelp">'+btn('signals',icon('sound',16)+' Signal key','textbtn')+btn('toggleTrace',mask?'Show as trace':needsRaw&&!audio.ready()?'Enable listening':'Listen instead','textbtn')+'</div>':''
    if(!movement){
      $('#place').innerHTML=`<div class="frozen"><span>${esc(raw(w,v,mask)+(sideBySide&&pair.after?' → '+raw(w,pair.after,mask):''))}</span>${pair?btn('exitPair',callbacks.onResult?.()?'Return to result':'Return to instrument','compact'):''}</div>${help}`
      return
    }
    const rows=v.slice(0,w.history&&!armed?4:3).map((n,i)=>{
      const conceal=mask&&(w.sense==='sound'||i===3),values=i===3?beats:space
      const title=i===3?w.level===7?'Measure':'Past':names[i]
      return `<div class="rail" role="group" aria-label="${title}"><span>${title}</span>
        ${conceal?ib('step:'+i+':-1','minus','Decrease '+names[i])+
        btn('listen:'+i,icon('sound',17),'listen','aria-label="Listen to '+names[i]+'"')+
        ib('step:'+i+':1','plus','Increase '+names[i]):
        values.map(k=>btn('coord:'+i+':'+k,(i===3&&w.level===7?['−','Off','+'][k+1]:k),'',`aria-label="${names[i]} ${k}" ${pressed(k===n)}`)).join('')}
      </div>`
    }).join('')
    const used=!!view(w,d),reserved=isReserved(w,v)
    $('#place').innerHTML=`<div class="rails ${w.history?'withPast':''}">${rows}</div>
      <div class="testrow">${btn('reset',icon('loop',16)+' Opening','quiet')}${btn('sample',reserved?'Reserved':armed?'Run intervention':used?'Replay this event':'Run experiment','secondary',disabled(reserved))}</div>${help}`

  }
  function pause(){
    cancelAnimationFrame(raf);playing=false;audio.cancel();controls()
  }
  function fallback(){
    pause();needsRaw=true
    places();paint();callbacks.maskChanged()
    callbacks.signal('Sound paused. The equivalent raw trace is available. Replay when ready.')
  }
  function advance(){
    if(!playing)return
    const n=clock()
    if(n==null){fallback();return}
    time=Math.min(1,Math.max(0,n))
    paint()
    if(time>=1){playing=false;controls();return}
    raf=requestAnimationFrame(advance)
  }
  function start(restart=false){
    pause()
    if(restart||time>=1)time=0
    if(!audio.ready()&&w.sense!=='sight'&&!prefs.raw&&!needsRaw){fallback();return}
    const n=time,at=performance.now()
    clock=audio.start(schedule(w,active(),output()),time,rate)||(()=>n+(performance.now()-at)*rate/duration)
    playing=true;controls();advance()
  }
  function seek(t){pause();time=t;paint();controls()}
  function refresh(newD,autoplay=false){
    d=newD
    if(w.sense!=='sight'&&!audio.ready())needsRaw=true
    places()
    if(autoplay)start(true)
    else {controls();paint()}
  }
  function relocate(v){
    if(pair||disabledInput||pending(d)||same(v,d.v))return
    pause();prev=armed?w.opening.slice():d.v.slice();time=armed?impact-.01:0
    callbacks.move(v)
  }
  function camera(dy,dp){
    opts.yaw+=dy;opts.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,opts.pitch+dp))
    paint()
  }
  for(const surface of [canvas,second]){
    surface.addEventListener('pointerdown',e=>{
      if(!e.isPrimary)return
      surface.setPointerCapture(e.pointerId)
      drag=[e.clientX,e.clientY,opts.yaw,opts.pitch,false]
    })
    surface.addEventListener('pointermove',e=>{
      if(!drag||!e.isPrimary)return
      const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
      if(Math.abs(dx)+Math.abs(dy)>5)drag[4]=true
      if(!drag[4])return
      opts.yaw=drag[2];opts.pitch=drag[3];camera(dx*.009,dy*.009)
    })
    surface.addEventListener('pointerup',e=>{
      if(!drag||!e.isPrimary)return
      const moved=drag[4];drag=null
      if(!moved&&!pair){
        const p=scene.pick?.(e.clientX,e.clientY)
        if(p)relocate([...p,d.v[3]])
      }
    })
    surface.addEventListener('pointercancel',()=>drag=null)
  }
  canvas.addEventListener('keydown',e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    camera(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0,e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0)
  })
  $('#timeline').oninput=e=>seek(+e.target.value/100)
  $('#rate').onchange=e=>{rate=+e.target.value;if(playing)start()}
  function action([cmd,a,b]){
    switch(cmd){
      case 'play':playing?pause():start();break
      case 'prev':seek([0,.35,impact,sealAt].filter(n=>n<time-.001).at(-1)??0);break
      case 'nextMoment':seek([.35,impact,sealAt,1].find(n=>n>time+.001)??1);break
      case 'camera':$('.cameraMenu').hidden=!$('.cameraMenu').hidden;break
      case 'homeCam':Object.assign(opts,initialView());$('[data-do=section]').setAttribute('aria-pressed','false');paint();break
      case 'zoomIn':case 'zoomOut':opts.zoom=Math.max(.65,Math.min(2.5,opts.zoom*(cmd==='zoomIn'?1.18:1/1.18)));paint();break
      case 'section':opts.section=!opts.section;$('[data-do=section]').setAttribute('aria-pressed',String(opts.section));paint();break
      case 'angle':[opts.yaw,opts.pitch]=[[0,0],[Math.PI/2,0],[0,Math.PI/2],[-.63,.33]][+a];paint();break
      case 'coord':case 'step':{
        const v=d.v.slice()
        const limit=+a===3?1:2
        v[+a]=cmd==='step'?((v[+a]+Number(b)+3*limit+1)%(2*limit+1))-limit:Number(b)
        relocate(v)
        if(cmd==='step')action(['listen',a])
        break
      }
      case 'listen':if(!audio.ready()){fallback();break}pause();audio.start(schedule(w,d.v,null).filter(hit=>hit.channel===+a).map(hit=>({...hit,at:hit.at-(w.sense==='combined'?.22:.02+Number(a)*.136)})),0,1);break
      case 'real':case 'twin':case 'both':{
        if(!pair)break
        const running=playing
        model=cmd==='twin'
        split(cmd==='both')
        controls();paint();places()
        // Retain the inspection instant across streams, even while paused.
        if(running&&w.sense!=='sight')start(false)
        break
      }
      case 'exitPair':split(false);pair=null;model=false;prev=null;time=1;pause();refresh(d);callbacks.returned();break
      default:return false
    }
    return true
  }
  return {refresh,start,pause,seek,action,
    hide(on){hide=on;paint()},
    hold(newD){armed=true;time=impact-.01;pause();refresh(newD)},
    reset(){split(false);armed=false;prev=null;model=false;pair=null;time=0;hide=false;pause()},
    compare(v,real,other,after=null,labels=null){
      pair={v,real,other,after,labels};prev=null;model=false;hide=false;armed=false
      split(canSplit());refresh(d,true)
    },
    hasPair:()=>!!pair,
    masking:()=>suppressed(),
    recoverAudio(){needsRaw=!audio.ready()&&w.sense!=='sight';refresh(d);callbacks.maskChanged()},
    rawFallback(){needsRaw=true;refresh(d);callbacks.maskChanged()},
    setActive(on){disabledInput=!on;places()},
    destroy(){wide.removeEventListener('change',resizePair);twin?.destroy();cancelAnimationFrame(raf);audio.cancel();scene.destroy()}
  }
}
