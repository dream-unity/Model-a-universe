// Local instruments for the two reserved examples. All changes to a world
// go through its fixture. The camera, hypotheses and notes live outside it.
import {layer,threads} from './fixtures.mjs'

const tau=2*Math.PI
const {cos,sin}=Math
const round=x=>Number(x.toFixed(4))
const xyz=v=>'('+v.map(round).join(', ')+')'
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<1e-8)
const btn=(action,label,off=false)=>`<button type="button" data-action="${action}" ${off?'disabled':''}>${label}</button>`
const choice=(key,label,values,value,off=false)=>`<label>${label} <select data-field="${key}" ${off?'disabled':''}>${values.map(([v,t])=>`<option value="${v}" ${String(v)===String(value)?'selected':''}>${t}</option>`).join('')}</select></label>`
const range=n=>Array.from({length:n},(_,i)=>i)
const site=i=>[i%3,Math.floor(i/3),2]
const siteNames=range(9).map(i=>[i,xyz(site(i))])
const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
const amber='#ffca85',blue='#78dfd6',ivory='#fffae8'
const loop=(v,t)=>{
  const [x,y,z]=v.normal,r=Math.hypot(x,y)
  const a=r>1e-10?[y/r,-x/r,0]:[1,0,0]
  const b=[-z*a[1],z*a[0],x*a[1]-y*a[0]]
  return v.centre.map((p,i)=>p+a[i]*cos(t)+b[i]*sin(t))
}
let serial=0
function picture(id,o,yaw,pitch,key,marks){
  const sheets=id==='layer', focus=sheets?[1.3,1.3,1]:[1.35,0,0]
  const k=sheets?85:Math.min(49,204/(1+Math.hypot(o.centre[0]-focus[0],...o.centre.slice(1))))
  // A diagnostic Z projection deliberately suppresses all depth sorting.
  // A second outline cannot disclose which setup is nearer the viewer.
  const axial=yaw===0&&pitch===0
  const project=p=>{
    const [x,y,z]=p.map((c,i)=>c-focus[i])
    const u=cos(yaw)*x+sin(yaw)*z, d=-sin(yaw)*x+cos(yaw)*z
    return [round(310+u*k),round(222-k*(cos(pitch)*y+sin(pitch)*d)),axial?0:round(cos(pitch)*d-sin(pitch)*y)]
  }
  const items=[]
  function segment(a,b,tint,w=1,opacity=1,metal=false){
    const [x,y,d]=project(a),[u,v,e]=project(b)
    const path=`d="M${x} ${y} L${u} ${v}"`
    items.push([(d+e)/2,`<g opacity="${opacity}">${metal?`<path ${path} stroke="#051d24" stroke-width="${w+3}"/>`:''}<path ${path} stroke-linecap="round" stroke="${tint}" stroke-width="${w}"/>${metal?`<path ${path} stroke="#ffffef" stroke-width="1"/>`:''}</g>`])
  }
  function disc(p,r,tint,ghost=false,action=''){
    const [x,y,d]=project(p)
    items.push([ghost||action?20:d+.02,`<circle cx="${x}" cy="${y}" r="${r}" fill="${ghost?'none':tint}" stroke="${ghost?tint:ivory}" stroke-width="${ghost?2:1}" ${ghost?'stroke-dasharray="5 3"':''} ${action?`data-action="${action}" style="cursor:pointer"`:''}/>`])
  }
  let top=''
  if(sheets){
    for(const outline of o.outlines){
      const z=outline[0][2]
      for(let i=0;i<=2;i++){
        segment([0,i,z],[2,i,z],blue,1.4,.56)
        segment([i,0,z],[i,2,z],blue,1.4,.56)
        for(let j=0;j<=2;j++)disc([i,j,z],2,blue)
      }
    }
    for(const p of o.pearls)disc(p,12,`url(#${key})`)
    const [u,v,d]=project(o.shard)
    items.push([d+.03,`<path d="M${u} ${v-15}l10 16-10 12-10-12Z" fill="${amber}" stroke="#fff5cf"/>`])
    for(const {points,ghosts,color,r} of marks){
      for(const p of points)disc(p,r,color,true)
      for(const p of ghosts)disc(p,r+11,color,true)
    }
    top='<text x="16" y="28">Depth</text><path d="M30 51V171" stroke="#7b9997"/>'
    for(const z of o.depthScale){
      const y=171-60*z
      top+=`<path d="M24 ${y}h12" stroke="${ivory}"/><text x="43" y="${y+5}">${z}</text>`
      if(o.outlines.some(poly=>poly[0][2]===z))top+=`<circle cx="30" cy="${y}" r="4" fill="${blue}"/>`
    }
  }else{
    const ring=t=>[2*cos(t),2*sin(t),0]
    if(o.film){
      const pts=range(120).map(i=>project(ring(tau*i/120)).slice(0,2).join(',')).join(' ')
      items.push([0,`<polygon points="${pts}" fill="#84e9e9" opacity=".22"/>`])
    }
    for(let i=0;i<144;i++){
      const t=tau*i/144,u=tau*(i+1)/144
      segment(ring(t),ring(u),blue,5,1,true)
      if(!o.open||i>8)segment(loop(o,t),loop(o,u),amber,5,1,true)
    }
    if(o.film)o.film.forEach((p,i)=>{
      disc(p,7,amber,false,'mark-'+i)
      if(marks===i)disc(p,13,ivory,true)
    })
    if(o.filled)disc(o.centre.map(x=>x/2),11,`url(#${key})`)
    top=`<text x="20" y="28" fill="${blue}">A · radius 2</text><text x="20" y="52" fill="${amber}">B · radius 1</text>`
  }
  for(let i=0;i<3;i++){
    const [x,y]=project(focus.map((v,j)=>v+(j===i?.54:0)))
    const u=round(554+(x-310)*42/k), v=round(380+(y-222)*42/k)
    if(Math.hypot(u-554,v-380)>3)top+=`<path d="M554 380L${u} ${v}" stroke="#a3cac2"/><text x="${u+3}" y="${v+5}">${'XYZ'[i]}</text>`
  }
  return `<defs><radialGradient id="${key}" cx=".32" cy=".25" r=".78"><stop stop-color="white"/><stop offset=".42" stop-color="#f9e4be"/><stop offset=".87" stop-color="#aa7456"/><stop offset="1" stop-color="#fff6dd"/></radialGradient></defs>${items.sort(([a],[b])=>a-b).map(x=>x[1]).join('')}<g fill="${ivory}" font-size="16">${top}</g>`
}

function layerBench(){
  let s=layer.reset(), A=null,B=null,ghosts=[[],[]],verified=null,exam=null
  let opened=false,report='',trace=[]
  const seen=new Set()
  const key=(ps,p)=>JSON.stringify([ps.slice().sort((a,b)=>a[0]+3*a[1]-b[0]-3*b[1]),p])
  function reservePair(){
    for(let a=0;a<8;a++)for(let b=8;b>a;b--){
      const ps=[site(a),site(b)]
      if(!range(32).some(i=>seen.has(key(ps,[i%4,(i>>2)%4,i>>4]))))return ps
    }
    throw Error('All two-pearl arrangements have been explored in this session.')
  }
  const positions=(m,ps)=>m==='ahead'?ps.map(([x,y])=>[x,y,1]):(m||[]).map(i=>[...site(i).slice(0,2),1])
  const predict=(m,ps,shard)=>!m||!m.length?[]:ps.map(p=>positions(m,[p]).some(q=>same(q,shard))?2:1)
  const forecasts=()=>[A,B].map(m=>predict(m,s.pearls,s.shard))
  const ids=()=>s.pearls.map(([x,y])=>x+3*y)
  const setup=(pearls,shard)=>{
    s=layer.reset({pearls:pearls.map(([x,y])=>[x,y,2]),shard})
    ghosts=[[],[]]
  }
  function reserve(){
    for(const i of [2,...range(9).filter(i=>i!==2)])for(const x of [1,0,2])for(const y of [2,0,1]){
      if(i===x+3*y)continue
      const ps=[site(i)], sequence=[[x,y,1],[3,y,1],[x,3,1],[x,y,0]]
      if(sequence.every(p=>!seen.has(key(ps,p))))return {ps,sequence}
    }
    throw Error('All fresh one-coordinate sets have been explored in this session.')
  }
  function change(k,v){
    const n=Number(v)
    if(k.startsWith('ghost')){ghosts[+k[5]][+k[6]]=n;return}
    if(k.startsWith('axis')){
      const p=s.shard.slice()
      p[+k[4]]=n
      s=layer.act(s,['place',p])
      ghosts=[[],[]]
    }else if(k.startsWith('pearl')){
      const list=ids()
      list[+k[5]]=n
      setup(list.filter(i=>i>=0).map(site),s.shard)
    }
  }
  function act(a){
    if(a==='reset'){exam=null;setup(s.pearls,s.shard);return 'Fresh branch. The recorded evidence is unchanged.'}
    if(a==='opening'||a==='twin'){
      setup([site(0)],[2,1,Number(a==='twin')]);return 'Inspect along Z, then orbit to resolve the depth.'
    }
    if(a==='spot'||a==='expand'||a.startsWith('cell-')){
      if(a==='spot')A='ahead'
      else if(a==='expand')B=range(9)
      else{
        const i=Number(a.split('-')[1])
        B=(B||[]).includes(i)?B.filter(j=>j!==i):[...(B||[]),i]
      }
      ghosts=[[],[]];verified=null
      return 'A pearl moves when its marked region is empty. Place a ghost for each reading.'
    }
    if(a==='trial'){
      const {ps,sequence}=reserve()
      exam={sequence,index:0,model:verified,correct:0,pair:reservePair()}
      setup(ps,sequence[0])
      return 'Predict each fresh placement. The marks are locked for the sequence.'
    }
    if(a==='next'){
      if(++exam.index===4){
        setup(exam.pair,[2,1,0])
        return 'Keep both pearls high. Neither may have a shard directly ahead.'
      }
      setup(s.pearls,exam.sequence[exam.index]);return 'Only one coordinate differs from the first placement.'
    }
    if(a==='chime'){
      const {pearls:ps,shard}=s, predicted=forecasts()
      const id=key(ps,shard), fresh=!seen.has(id)
      const declared=ghosts.map(g=>ps.map((_,j)=>g[j]||0))
      const after=layer.act(s,['chime'])
      const actual=layer.observe(after).pearls.map(p=>p[2])
      const fits=predicted.map(p=>same(p,actual))
      if(exam){
        const right=fits[exam.model]&&same(declared[exam.model],actual)
        if(exam.index<4){
          if(right)exam.correct++
          report=`Fresh trials correct · ${exam.correct} of ${exam.index+1}`
        }else{
          const placed=layer.preserves(ps,shard)
          report=`Placement ${placed?'met':'missed'} · model ${right?'met':'missed'} · ${placed&&right&&exam.correct===4?'complete investigation':'incomplete investigation'}`
        }
      }else{
        const opening=id===key([site(0)],[2,1,0])
        if(opening)opened=true
        const matched=[A,B].every(m=>same(predict(m,[site(0)],[2,1,0]),[1]))
        if(opened&&fresh&&matched&&!same(...predicted)&&predicted.every((p,i)=>same(p,declared[i]))&&fits.filter(Boolean).length===1){
          verified=fits.indexOf(true)
          report='Distinct predictions verified. Reading '+('AB'[verified])+' matched.'
        }else report=opening?'What made the pearl move? Mark the site ahead, then expand a copy.':'Observed. A comparison needs two accurate ghost placements on an untested disagreement.'
      }
      seen.add(id)
      trace.unshift(`Pearls ${ps.map(xyz).join(' ')} · shard ${xyz(shard)} · ghosts A / B ${declared.map(g=>g.map(x=>x||'–').join(',')).join(' / ')} · depths ${actual.join(', ')}`)
      s=after
      return report
    }
  }
  function render(){
    const o=layer.observe(s),frozen=o.struck||!!exam&&exam.index<4
    const ps=ids().map(site)
    const guesses=[A,B].map(m=>predict(m,ps,o.shard))
    const controls=row(btn('opening','Opening',!!exam),btn('twin','Depth twin',!!exam),btn('reset',exam?'Leave trial':'Reset branch'))
      +row(...ids().map((n,i)=>choice('pearl'+i,'Pearl '+(i+1),i===0?siteNames:[[-1,'None'],...siteNames],n,frozen||!!exam)),...(ps.length===1?[choice('pearl1','Second pearl',[[-1,'None'],...siteNames],-1,frozen||!!exam)]:[]))
      +row(...o.shard.map((n,i)=>choice('axis'+i,'Shard '+'XYZ'[i],range(i===2?2:4).map(j=>[j,j]),n,frozen)))
      +row(btn('chime','Chime',o.struck||!!exam&&!ps.every((_,i)=>ghosts[exam.model][i])),exam&&o.struck&&exam.index<4?btn('next',exam.index===3?'Two-pearl intervention':'Next placement'):'')
    const model=`<h3>What made the pearl move?</h3><p>Both readings predict movement where their region is empty. Mark the site one step ahead of each pearl. Expand a copy or choose your own sites on the shared plane.</p>`
      +row(btn('spot','A · Mark ahead',!!exam),btn('expand','B · Expand copy',!A||!!exam))
      +row(...range(9).map(i=>btn('cell-'+i,(B?.includes(i)?'✓ ':'')+xyz(positions([i],ps)[0]),!!exam)))
      +guesses.map((p,i)=>`<p>${'AB'[i]} · ${i?'Shared region':'Ahead'} · predicted depths ${p.join(', ')||'unmarked'}</p>`+row(...ps.map((_,j)=>choice('ghost'+i+j,'Ghost '+'AB'[i]+(j+1),[[0,'Place…'],[1,'Depth 1'],[2,'Depth 2']],ghosts[i][j]||0,o.struck||!p.length||!!exam&&exam.model!==i)))).join('')
      +row(btn('trial','Fresh one-coordinate trials',verified==null||!!exam),exam?`Reading ${'AB'[exam.model]} · ${exam.index===4?'two-pearl intervention':'trial '+(exam.index+1)+' of 4'}`:'')
    const marks=[A,B].map((m,i)=>({points:positions(m,ps),color:i?amber:blue,r:8+i*4,
      ghosts:ps.flatMap(([x,y],j)=>ghosts[i][j]?[[x,y,ghosts[i][j]]]:[])}))
    return {o,marks,controls,model,raw:`Pearls ${o.pearls.map(xyz).join(' ')} · shard ${xyz(o.shard)} · sheets ${o.outlines.map(p=>p[0][2]).join(', ')}`,trace}
  }
  return {act,change,render}
}

function placement({c,l,h,turn,tilt}){
  const a=turn*tau/360,b=tilt*tau/360
  return {centre:[c*cos(a)-l*sin(a),c*sin(a)+l*cos(a),h],normal:[-sin(a)*cos(b),cos(a)*cos(b),sin(b)]}
}
function inspect(s){
  // Stretch the film on an independent branch for a recorded observation.
  const o=threads.observe(s.film?s:threads.act(s,['film']))
  // The silhouette rival inspects the same polyline as the axial drawing.
  const radii=range(144).map(i=>{
    const [x,y]=loop(o,tau*i/144)
    return Math.hypot(x,y)
  })
  return {...o,overlap:Math.min(...radii)<2&&Math.max(...radii)>2}
}
function threadBench(){
  const initial={c:2,l:0,h:0,turn:0,tilt:0}
  let s=threads.reset(),pose={...initial},draft={...initial},marked=null,pattern=null
  let trial=null,serial=0,trace=[],records=[],features=new Set(['count'])
  const tested=new Set(),names=[['count','Same count'],['point','Same marked position'],['normal','Same orientation'],['view','Same axial overlap']]
  function match(o){
    if(!pattern||!features.size)return null
    const checks={count:o.film.length===pattern.film.length,
      point:o.film.some(p=>same(p,pattern.point)),normal:same(o.normal,pattern.normal),view:o.overlap===pattern.overlap}
    return [...features].every(k=>checks[k])
  }
  const answer=value=>value==null?'undecided':value?'room':'no room'
  function apply(i){
    if(!pattern||!features.size)throw Error('Mark a passage and choose at least one feature first.')
    const target=records[i]
    if(!target)throw Error('Choose a recording first.')
    target.preview={match:match(target.o),label:names.filter(([k])=>features.has(k)).map(([,v])=>v).join(' + ')}
    return target.preview.match?'Pattern matches this recording.':'The marked pattern does not recur here.'
  }
  function change(key,value){
    if(key.startsWith('feature-')){
      const k=key.slice(8)
      if(value)features.add(k)
      else features.delete(k)
    }else if(key==='forecast')trial.forecast=value
    else{
      const n=Number(value)
      if(!Number.isFinite(n)||value===''||Math.abs(n)>(key==='turn'?180:key==='tilt'?90:key==='l'?2:4))
        throw Error('Use the displayed range.')
      draft[key]=n
    }
  }
  function act(a){
    if(a==='reset'){
      if(s.pearl!==null)throw Error('Retrieve the pearl before resetting.')
      trial=null;s=threads.reset();draft={...initial};pose={...initial};marked=null
      return 'Restored the original loops. Your pattern and recordings remain.'
    }
    if(a==='film'){
      s=threads.act(s,['film']);marked=null
      return s.film?'Inspect and mark a passage.':'Film removed.'
    }
    if(a==='open'){
      s=threads.act(s,['open']);marked=null
      return 'Move loop B, then seal the seam.'
    }
    if(a.startsWith('pose-')||a==='lift'||a==='move'){
      const next=a==='move'?draft:a==='lift'?{...draft,c:2,l:0,h:2}:{...draft,c:Number(a.slice(5)),l:0,h:0}
      const {centre,normal}=placement(next)
      if(Math.hypot(...centre)>4.5)throw Error('Keep the centre within 4.5 units.')
      s=threads.act(s,['move',centre,normal]);pose={...next};draft={...next}
      if(trial){trial.moved=true;trial.forecast=''}
      return 'Centre and orientation updated. Reseal to inspect.'
    }
    if(a==='seal'){
      if(trial&&(!trial.moved||!trial.forecast))throw Error('Move the loop and lock a forecast first.')
      if(Object.keys(pose).some(k=>draft[k]!==pose[k]))throw Error('Use Move loop B to apply the edited coordinates before sealing.')
      const after=threads.act(s,['seal'])
      const o=inspect(after)
      const preview=match(o)
      s=after
      if(trial){
        const ok=o.shared===trial.goal&&answer(o.shared)===trial.forecast&&preview===o.shared
        const note=`${trial.goal?'Creation':'Prevention'} · forecast ${trial.forecast} · pattern ${answer(preview)} · observed ${answer(o.shared)} · ${ok?'verified':'not verified'}`
        trace.unshift(note)
        if(ok)tested.add(trial.goal)
        records.unshift({o})
        trial=null
        return note
      }
      trace.unshift(`Sealed at ${xyz(o.centre)} · normal ${xyz(o.normal)} · ${answer(o.shared)}`)
      return 'Seam sealed.'
    }
    if(a.startsWith('put-')||a.startsWith('take-')){
      const [verb,i]=a.split('-')
      s=threads.act(s,[verb,+i])
      const note=(verb==='put'?'Inserted through ':'Retrieved through ')+'AB'[i]+(verb==='take'?' · both loops empty':'')
      trace.unshift(note);return note
    }
    if(a.startsWith('mark-')){
      const index=Number(a.slice(5)),o=threads.observe(s)
      if(!o.film?.[index])throw Error('Stretch the film across the sealed loops first.')
      marked=index
      pattern={...inspect(s),point:o.film[index]}
      return 'Pattern marked. Choose the features that should recur.'
    }
    if(a==='record'){
      if(s.open)throw Error('Seal the loop before recording a room.')
      records.unshift({o:inspect(s)})
      return 'Captured the set-up, temporary film and shared-room reading.'
    }
    if(a==='references'){
      for(const [c,h] of [[2,2],[4,0],[0,0],[2,0]])records.unshift({o:inspect(threads.reset({centre:[c,0,h]}))})
      return 'Four independent reference recordings added. Compare the lifted pair and the two-passage case.'
    }
    if(a.startsWith('apply-'))return apply(+a.slice(6))
    if(a==='preview'){
      for(const i of records.keys())apply(i)
      return 'Each preview is saved with the selected recurrence criteria.'
    }
    if(a==='create'||a==='prevent'){
      if(!pattern||!features.size||s.pearl!==null)throw Error('Mark a passage, select a feature and retrieve any pearl first.')
      // Distinct oblique orientations. Keep the orientation fixed across
      // each intervention, and leave the choice of translation open.
      const goal=a==='create'
      const angle=19+(++serial*37)%139
      pose={c:goal?4:2,l:0,h:0,turn:angle,tilt:12+serial%7}
      draft={...pose}
      const base=threads.reset(placement(pose))
      s=threads.act(base,['open']);marked=null
      trial={goal,moved:false,forecast:''}
      return `Started with ${answer(threads.observe(base).shared)}. The seam is open. Change the position and predict the result.`
    }
  }
  function render(){
    const o=threads.observe(s)
    const off=o.filled||!!trial
    const number=(key,label,mx)=>`<label>${label} <input type="number" min="${-mx}" max="${mx}" step="any" style="width:5em" data-field="${key}" value="${draft[key]}" ${!o.open||trial&&['turn','tilt'].includes(key)?'disabled':''}></label>`
    const controls=row(btn('open','Open seam',o.open||o.filled),btn('film',o.film?'Remove film':'Stretch film',o.open),btn('reset',trial?'Leave trial':'Reset loops',o.filled))
      +`<p>Loop A lies in XY. Rotate B about Z. The offset c runs along its horizontal diameter, lateral drift runs across it and height h follows Z.</p>`
      +row(number('c','c',4),number('l','Lateral',2),number('h','h',4),number('turn','Rotation °',180),number('tilt','Tilt °',90))
      +row(btn('move','Move loop B',!o.open),...(!trial?[0,2,4].map(n=>btn('pose-'+n,'c = '+n,o.open===false)):[]),...(!trial?[btn('lift','Lift to h = 2',!o.open)]:[]))
      +(trial?`<h3>${trial.goal?'Create':'Prevent'} a room</h3>`+row(choice('forecast','Forecast',[['','Choose…'],['room','Room'],['no room','No room']],trial.forecast,!trial.moved)):'')
      +row(btn('seal',trial?'Lock and reseal':'Reseal',!o.open||trial&&!trial.forecast),
        ...['A','B'].map((name,i)=>btn((o.filled?'take-':'put-')+i,(o.filled?'Retrieve through ':'Put through ')+name,!o.shared)))
    const raw=`Centre ${xyz(o.centre)} · normal ${xyz(o.normal)} · ${o.open?'open seam':'sealed · '+answer(o.shared)+' · '+(o.filled?'pearl inside':'empty')} · ${o.film?'passages '+o.film.length+' '+o.film.map(xyz).join(' '):'film absent'}`
    const model='<h3>Mark a passage</h3>'+row(...(o.film||[]).map((p,i)=>btn('mark-'+i,'Mark '+xyz(p))),btn('record','Record room',o.open),btn('references','Reference recordings',!!trial))
      +`<p>${pattern?`<button type="button" draggable="true" data-pattern style="cursor:grab">◈ ${xyz(pattern.point)} · ${pattern.film.length} passage(s)</button> Drag this mark to a recording or use Apply.`:'Stretch the film over A and mark a crossing. Choose which features must recur.'}</p>`
      +row(...names.map(([k,name])=>`<label><input type="checkbox" data-field="feature-${k}" ${features.has(k)?'checked':''} ${trial?'disabled':''}> ${name}</label>`))
      +row(btn('preview','Preview all',!records.length||!pattern||!features.size),btn('create','Create in a new orientation',off||!pattern||!features.size),btn('prevent','Prevent in a new orientation',off||!pattern||!features.size))
      +`<p>New orientations verified · ${tested.size} of 2</p>`
      +records.map(({o:r,preview:p},i)=>`<article data-card="${i}" style="padding:.75rem;border:1px dashed #588b88;margin:.6rem 0;border-radius:.7rem"><strong>${xyz(r.centre)} · ${answer(r.shared)}</strong><p>Normal ${xyz(r.normal)} · ${r.film.length} passage(s) ${r.film.map(xyz).join(' ')} · XY overlap ${r.overlap?'yes':'no'}</p>${btn('apply-'+i,'Apply',!pattern||!features.size)} ${p?`${p.match?'Match':'No match'} · ${p.label}`:''}</article>`).join('')
    return {o,marks:marked,controls,model,raw,trace}
  }
  return {act,change,render}
}

export function mount(root,id){
  if(id!=='layer'&&id!=='threads')throw new RangeError('Unknown spatial instrument')
  const isLayer=id==='layer',bench=isLayer?layerBench():threadBench()
  const uid='spatial-pearl-'+(++serial)
  const events=new AbortController()
  const on=(type,listener)=>root.addEventListener(type,listener,{signal:events.signal})
  const find=selector=>root.querySelector(selector)
  const initial=[-.61,-.51]
  let [yaw,pitch]=initial,drag=null,view,audio=null
  root.innerHTML=`<div class="columns"><section>
    <svg data-scene role="img" aria-label="${isLayer?'Three-dimensional sheets, pearls and shard':'Two metallic loops in space'}" viewBox="0 0 620 444" style="display:block;width:100%;background:radial-gradient(ellipse,#23474b,#071921 90%);border-radius:1rem;touch-action:none;cursor:grab"></svg>
    ${row(btn('left','Orbit left'),btn('right','Orbit right'),btn('up','Tilt up'),btn('down','Tilt down'),btn('axial','Along Z'),btn('side','Along X'),btn('home','Reset view'))}
    <p data-raw></p><div data-controls></div><p data-status role="status" style="color:#ffda9e"></p>
    </section><section data-model></section></div><details><summary>Experiment log</summary><ol data-log></ol></details>`
  const svg=find('[data-scene]'),status=find('[data-status]')
  function paint(){svg.innerHTML=picture(id,view.o,yaw,pitch,uid,view.marks)}
  function render(msg){
    view=bench.render()
    paint()
    find('[data-controls]').innerHTML=view.controls
    find('[data-model]').innerHTML=view.model
    find('[data-raw]').textContent=view.raw
    find('[data-log]').replaceChildren(...view.trace.map(note=>{
      const entry=document.createElement('li')
      entry.textContent=note
      return entry
    }))
    if(msg!=null)status.textContent=msg
  }
  function chime(){
    // Short procedural cue on an explicit button press. The visual change
    // and log carry the entire observation with audio unavailable.
    try{
      const Context=window.AudioContext||window.webkitAudioContext
      if(!Context)return
      audio??=new Context()
      audio.resume().catch(()=>{})
      const oscillator=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
      oscillator.frequency.value=740
      gain.gain.setValueAtTime(.0001,now)
      gain.gain.exponentialRampToValueAtTime(.05,now+.014)
      gain.gain.exponentialRampToValueAtTime(.0001,now+.66)
      oscillator.connect(gain).connect(audio.destination)
      oscillator.start(now);oscillator.stop(now+.67)
    }catch{}
  }
  function move(dx,dy){
    yaw+=dx;pitch=Math.min(1.55,Math.max(-1.55,pitch+dy));paint()
  }
  function run(action){
    if(action==='left'||action==='right')return move(action==='left'?-.27:.27,0)
    if(action==='up'||action==='down')return move(0,action==='up'?.23:-.23)
    if(['home','axial','side'].includes(action)){
      ;[yaw,pitch]=action==='home'?initial:[action==='axial'?0:Math.PI/2,0]
      paint();return
    }
    try{
      if(action==='move'||action==='seal'){
        for(const input of root.querySelectorAll('input[type="number"]:enabled'))bench.change(input.dataset.field,input.value)
      }
      const message=bench.act(action)
      if(action==='chime')chime()
      render(message)
    }catch(error){status.textContent=error.message}
  }
  on('click',e=>{
    const target=e.target.closest('[data-action]')
    if(!target||target.disabled)return
    const action=target.dataset.action
    run(action)
    if(e.detail===0)find('[data-action="'+action+'"]')?.focus({preventScroll:true})
  })
  on('change',e=>{
    const input=e.target,k=input.dataset.field
    if(!k)return
    try{
      bench.change(k,input.type==='checkbox'?input.checked:input.value)
      if(input.type==='number')return
      render()
    }catch(error){render(error.message)}
    find('[data-field="'+k+'"]')?.focus({preventScroll:true})
  })
  on('pointerdown',e=>{
    if(!e.isPrimary||!svg.contains(e.target)||e.target.closest('[data-action]'))return
    svg.setPointerCapture(e.pointerId)
    drag=[e.pointerId,e.clientX,e.clientY]
  })
  on('pointermove',e=>{
    if(!drag||e.pointerId!==drag[0])return
    move((e.clientX-drag[1])*.009,(e.clientY-drag[2])*.009)
    drag=[e.pointerId,e.clientX,e.clientY]
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(type,()=>{drag=null})
  on('dragstart',e=>{
    if(e.target.closest('[data-pattern]'))e.dataTransfer.setData('text/plain',uid)
  })
  on('dragover',e=>{if(e.target.closest('[data-card]'))e.preventDefault()})
  on('drop',e=>{
    const card=e.target.closest('[data-card]')
    if(!card||e.dataTransfer.getData('text/plain')!==uid)return
    e.preventDefault()
    run('apply-'+card.dataset.card)
  })
  render(isLayer?'Sound the chime, then compare the opening with its depth twin.':'Stretch the film, or put a pearl through A and retrieve it through B.')
  return ()=>{
    events.abort()
    audio?.close().catch(()=>{})
    root.replaceChildren()
  }
}
