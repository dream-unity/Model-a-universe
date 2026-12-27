import {showSheet,esc,options,btn,icon} from './ui.mjs'
import {observations} from './inquiry.mjs'
import {planes,indices,draw,atlas,bounds,contains,extent} from './maps.mjs'
import {inputs,compile} from './model.mjs'
import {same} from './physics.mjs'
export function openMap(w,d,p,{onDraw,onMove}){
  const events=observations(d)
  let plane='xy',point=d.v.slice(),corners=[],cells=[]
  const label=v=>v.slice(0,w.history?4:3).map((n,i)=>inputs[i].toUpperCase()+' '+n).join(' · ')
  const axes=inputs.slice(0,w.history?4:3)
  const row=(key,title,values,selected)=>'<label class="stack">'+title+'<select id="map-'+key+'">'+options(values,selected)+'</select></label>'
  showSheet('Draw a region',`<p>Pick two opposite corners. Tap the same place twice for one point. The region extends through other slices unless you limit it.</p>
    <div class="mapLayout">
      <section>
        <div class="two">
          ${row('plane','Plane',planes(w).map(id=>[id,id.toUpperCase()]),plane)}
          ${row('from','View from',[['','Current'],...events.map((e,i)=>[i,'Recording '+(i+1)])],'')}
        </div>
        <div id="map-slices" class="two"></div>
        <div id="map-paper" aria-label="Spatial slice"></div>
        <p class="hint">Columns run to the right. Rows rise upwards. The faint number is your output. A dot marks a recording. A dashed border marks a missed recording.</p>
        <div class="between"><button id="map-clear" type="button" class="textbtn">Clear corners</button><button id="map-move" type="button" class="textbtn" disabled>Explore this point ${icon('arrow',15)}</button></div>
      </section>
      <section>
        <p id="map-position" class="hint"></p>
        <div id="map-limits"></div>
        <label class="between pref">Mark the outside<input id="map-outside" type="checkbox"></label>
        <label class="stack">Name this region<input id="map-name" maxlength="32" value="${esc(d.mark)}"></label>
        ${p.out?row('join','Use with current output',[['replace','Use only the new region'],['or','Either or both'],['and','Where both meet'],['xor','One but not the other']],'replace'):''}
        <div id="map-match" class="need" aria-live="polite"></div>
        <button type="button" class="primary full" id="map-add" disabled>Use this region</button>
        ${btn('close','Return without changes','textbtn')}
      </section>
    </div>`,'wide')
  const el=id=>document.getElementById('map-'+id)
  const checked=()=>Array.from(el('limits').querySelectorAll('input:checked'),x=>+x.value)
  const settings=()=>({plane,start:corners[0],end:corners[1],extra:checked(),outside:el('outside').checked,
    name:el('name').value,joint:el('join')?.value??'replace'})
  function preview(){
    el('position').textContent=corners.length?corners.map(label).join('  →  '):'Choose the first corner.'
    el('move').disabled=!corners.length
    el('add').disabled=true
    let ranges
    if(corners.length===2)ranges=bounds(w,plane,...corners,checked())
    for(const b of el('paper').querySelectorAll('button')){
      const v=cells[+b.dataset.point].v
      const selected=ranges?contains(ranges,v)!==el('outside').checked:corners.some(v0=>same(v0,v))
      b.setAttribute('aria-pressed',String(selected))
    }
    if(!ranges){
      el('match').textContent=corners.length?'Choose the opposite corner.':'A region will become a set of steps you can edit.'
      return
    }
    try{
      const next=draw(w,p,settings())
      const run=compile(next,w).run
      const votes=events.map(e=>[run(e.v).result,e.outcome.result])
      const hits=votes.filter(([a,b])=>a===b).length
      const unknown=votes.filter(([a])=>a==null).length
      el('match').textContent=hits+' matches · '+(events.length-hits-unknown)+' misses · '+unknown+' unknown on your recordings'
      el('add').disabled=false
    }catch(e){el('match').textContent=e.message}
  }
  function plot(){
    corners=[]
    const [i,j]=indices(plane)
    cells=atlas(w,p,events,plane,point)
    let html='<span class="corner">'+inputs[j].toUpperCase()+' ↑</span>'
    html+=extent(i).map(x=>'<span>'+x+'</span>').join('')
    for(const [k,{v,forecast,observed}] of cells.entries()){
      if(k%extent(i).length===0)html+='<span>'+v[j]+'</span>'
      const title=label(v)+', model '+(forecast??'unknown')+(observed==null?'':', recorded '+observed)
      const status=observed==null?'':forecast!=null&&forecast!==observed?'recorded missed':'recorded'
      html+='<button data-point="'+k+'" aria-label="'+esc(title)+'" title="'+esc(title)+'" class="'+status+'" type="button">'+(forecast??'·')+'</button>'
    }
    el('paper').innerHTML=html+'<small>'+inputs[i].toUpperCase()+' →</small>'
    preview()
  }
  function controls(){
    const axesOff=axes.map((x,i)=>i).filter(i=>!indices(plane).includes(i))
    el('slices').innerHTML=axesOff.map(i=>row('axis'+i,axes[i].toUpperCase(),extent(i).map(t=>[t,t]),point[i])).join('')
    el('limits').innerHTML=axesOff.map(i=>'<label class="between pref">Only on this '+axes[i].toUpperCase()+' slice<input type="checkbox" value="'+i+'"></label>').join('')
    for(const i of axesOff)el('axis'+i).onchange=e=>{
      point[i]=+e.target.value;el('from').value='';plot()
    }
    plot()
  }
  el('plane').onchange=()=>{plane=el('plane').value;controls()}
  el('from').onchange=()=>{const s=el('from').value;point=(s===''?d.v:events[+s].v).slice();controls()}
  el('paper').onclick=e=>{
    const cell=e.target.closest('button[data-point]')
    if(!cell)return
    if(corners.length===2)corners=[]
    corners.push(cells[+cell.dataset.point].v)
    preview()
  }
  el('clear').onclick=()=>{corners=[];preview()}
  el('move').onclick=()=>onMove(corners.at(-1).slice())
  el('limits').onchange=el('outside').onchange=preview
  if(el('join'))el('join').onchange=preview
  el('add').onclick=()=>onDraw(draw(w,p,settings()))
  controls()
}
