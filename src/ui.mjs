export const $=(s,from=document)=>from.querySelector(s)
export const $$=(s,from=document)=>Array.from(from.querySelectorAll(s))
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const glyphs={
  book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  tune:'<path d="M3 6h4m4 0h10M3 12h11m4 0h3M3 18h2m4 0h12"/><circle cx="9" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="7" cy="18" r="2"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>', back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  star:'<path d="M12 1Q12 12 1 12q11 0 11 11 0-11 11-11Q12 12 12 1Z"/>',
  loop:'<path d="M5 7A8.5 8.5 0 1 1 4 15M5 2v6h6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  sound:'<path d="M4 9h4l5-5v16l-5-5H4zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  pin:'<path d="m10 3 11 11m-3-3-6 6-1 4-8-8 4-1 6-6M7 17l-5 5"/>',
  more:'<circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/>',
  camera:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="4"/>',
  play:'<path d="M7 4v16l12-8z"/>',pause:'<path d="M8 4v16m8-16v16"/>',
  prev:'<path d="M5 5v14m14-14L8 12l11 7z"/>',next:'<path d="M19 5v14M5 5l11 7-11 7z"/>',
  layers:'<path d="m12 3-10 5 10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  fit:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/>',
  levels:'<path d="M4 20v-4m5 4v-8m6 8V8m5 12V4"/>',
  eye:'<path d="M1 12Q12-3 23 12 12 27 1 12Z"/><circle cx="12" cy="12" r="4"/>',
  undo:'<path d="m10 4-7 7 7 7M3 11h10q8 0 8 8"/>',
  up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
  split:'<path d="M3 12h6m0 0 6-7h6M9 12l6 7h6"/><circle cx="9" cy="12" r="2"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M7 17l3-7 7-3-3 7z"/>'
}
export const icon=(k,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[k]??''}</svg>`
export const btn=(id,body,cls='',attr='')=>`<button type="button" data-do="${id}" class="${cls}" ${attr}>${body}</button>`
export const ib=(id,k,title,cls='',attr='')=>btn(id,icon(k),'iconbtn '+cls,`title="${esc(title)}" aria-label="${esc(title)}" ${attr}`)
export const options=(items,selected)=>items.map(item=>{
  const [value,label]=Array.isArray(item)?item:[item,item]
  return `<option value="${esc(value)}"${String(selected)===String(value)?' selected':''}>${esc(label)}</option>`
}).join('')
export const pressed=state=>'aria-pressed="'+!!state+'"'
export const disabled=state=>state?'disabled':''
export const levels=Array.from({length:10},(_,i)=>i+1)
export const difficulty=['','Easy','Easy','Moderate','Moderate','Challenging','Challenging','Hard','Hard','Very hard','Extra hard']
export const goals=['','Notice a relationship. Make the effect appear and disappear.','Preserve a property, then break it while keeping a resemblance.','Separate two causes with a controlled comparison.','Bring incomplete observations together.','Find a hidden condition behind conflicting events.','Decide what counts as one thing after a change.','Detect what the act of measuring has changed.','Change one result while protecting another.','Use a counterexample to uncover a deeper constraint.','Invent a unit and use it to change a distant event without harming another.']
export function topbar(status='',play=false){
  return `<header class="mast"><div class="brand"><img src="./favicon.svg" width="43" height="43" alt=""><span>Emergent Mathematics</span></div>${status}<div class="actions">
    ${btn('fieldbook',icon('book')+'<span>Fieldbook</span>','quiet words','aria-label="Fieldbook"')}
    ${ib('settings','tune','Settings')}${play?ib('menu','more','Investigation menu'):''}
  </div></header>`
}
export function showSheet(title,content,cls=''){
  const s=$('#sheet')
  s.className=cls
  s.innerHTML=`<div class="sheethead"><h2 id="sheet-title">${title}</h2>${ib('close','close','Close')}</div><div class="inside">${content}</div>`
  if(!s.open)s.showModal()
  s.scrollTop=0
}
let noticeTimer
export function notify(s){
  clearTimeout(noticeTimer)
  $('#notice').textContent=s
  noticeTimer=setTimeout(()=>$('#notice').textContent='',5200)
}
export function landing(state,mode,level){
  return `${topbar()}
  <main class="landing">
    <div class="sky"><canvas id="hero" role="img" aria-label="Fine threads of light curve around a bright form that divides and reunites."></canvas></div>
    <div class="intro"><div class="eyebrow line">A game of discovery</div>
      <h1>Model a<br><em>Universe</em></h1>
      <p>Step into an unfamiliar world. Discover its laws and put your own ideas to the test.</p>
    </div>
    <div class="chooser">
      <div class="between"><span class="eyebrow">Session mode</span>${btn('levels','Compare levels '+icon('levels',15),'textbtn')}</div>
      <div class="modes" role="group" aria-label="Session mode">
        ${btn('adaptive',`<span class="dot"></span><span>Adaptive<small>Level ${state.level} · ${difficulty[state.level]}</small></span>`,'choice',pressed(mode===null))}
        ${btn('fixed',`<span class="dot"></span><span>Fixed level<small>Choose a level</small></span>`,'choice',pressed(mode!==null))}
      </div>
      ${mode!==null?`<label class="inline fixed">Stay on<select id="fixed">${options(levels.map(n=>[n,'Level '+n+' · '+difficulty[n]]),level)}</select></label>`:''}
      ${btn('begin','Begin investigation '+icon('arrow',22),'primary begin')}
    </div>
  </main>`
}
