import {$,$$,btn,esc,icon,showSheet,notify,landing,topbar,pressed,options} from './ui.mjs'
import {separation,noteComparison,explanation} from './separation.mjs'
import {openEvidence} from './evidence-view.mjs'
import {openDefinition} from './definition-view.mjs'
import {openMap} from './map-view.mjs'
import {openWitness} from './witness-view.mjs'
import {arm,capture,replay} from './redirect.mjs'
import {createJournal} from './recovery.mjs'
import {openStore} from './storage.mjs'
import {activeLevel} from './progress.mjs'
import {library as catalog} from './editions.mjs'
import {createScene,outcomes} from './scene.mjs'
import {createStage,raw,resultText,position,effects} from './stage.mjs'
import {createAudio,schedule} from './signal.mjs'
import {compile,blank,addRow,combine,describe,signs} from './model.mjs'
import {fresh,pin,observe,seal,reveal,decide,pending,observations,view} from './inquiry.mjs'
import {lane,firstSteps,nextSteps,twoMoves,questions,same,simulate,domain,isReserved,shifted,outcomeEqual} from './physics.mjs'
import {grader,gradeWorld,requirements} from './assess.mjs'
import {tabs,workspace,resultPanel,questionFor,markFor} from './workbench.mjs'
import {settings,comparison,signals,guide,manual,menu,confirmAction,fieldbook,compareNotes} from './dialogs.mjs'

const root=$('#app'),sheet=$('#sheet')
let prefs={volume:.46,raw:false,contrast:false,quality:'auto',reduce:matchMedia('(prefers-reduced-motion: reduce)').matches}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('mau:view:1')||'{}'))}catch{}
const journal=createJournal()
const audio=createAudio()
audio.volume(prefs.volume)
document.documentElement.classList.toggle('contrast',prefs.contrast)
const clone=structuredClone
const close=()=>sheet.close()
let store,state,world,draft,trial,stage,hero,mode=null,fixedChoice=1
let reviewIndex=-1,showResult=null,practice=false,ledger=Promise.resolve(),saving=0,busy=false
let editorState,crossInfo,visit,insight=null
// Replays use the submitted model and evidence. Notes, transfer work and
// new experiments always write to the latest editable draft. IndexedDB
// returns fresh object identities on each save, even for an unchanged verdict.
let submitted=null,redirecting=null
const displayed=()=>submitted||draft
const s=()=>editorState
const review=()=>reviewIndex>=0
const program=()=>s().tab===1?draft.readings[s().reading]:draft.model
function replaceProgram(p){
  if(s().tab===1)draft.readings[s().reading]=p
  else draft.model=p
}
function fail(e){
  console.error(e)
  if(sheet.open)close()
  root.innerHTML=`<main class="waiting"><h2>Fieldbook paused</h2><p>${esc(e.message)}</p>
    <p>Progress has not been reset. Make sure this browser allows local storage, then try again.</p>${btn('reload','Try again','secondary')}</main>`
}
function push(command){
  // Each editor event is bound to the current investigation. Commands are
  // applied in input order against the last successfully persisted revision.
  const epoch=visit,cmd=clone(command)
  const ack=journal.before(state,cmd)
  saving++
  const next=ledger.then(async()=>{
    try{
      if(epoch!==visit)return false
      state=await store.dispatch(state,cmd)
      ack()
      if(!review()&&state.trial?.id===trial?.id)trial=state.trial
      return true
    }catch(e){
      if(e.code==='STALE'){
        ack()
        state=e.state
        redraw()
        notify('Another tab saved a change. You are looking at the latest record.')
        return false
      }
      visit++
      fail(e)
      return false
    }finally{saving--}
  })
  ledger=next.catch(fail)
  return next
}
function save(){
  return push({type:review()?'review':'save',id:trial.id,draft})
}
function stop(){
  hero?.destroy();hero=null
  stage?.destroy();stage=null
}
function bar(){
  const live=review()?'Review':practice&&!showResult?'Practice':trial.fixed?'Fixed':'Adaptive'
  const n=trial.level
  const original=trial.verdict&&!showResult?`<small>Original · ${trial.verdict.result===1?'correct':'incorrect'}</small>`:''
  const status=trial.fixed||review()?'':`<span class="run ${state.run<0?'wrong':''}" aria-label="${Math.abs(state.run)} ${state.run<0?'wrong':'correct'} in a row" title="${Math.abs(state.run)} ${state.run<0?'wrong':'correct'} in a row">${[1,2,3,4,5].map(i=>`<i class="${i<=Math.abs(state.run)?'lit':''}"></i>`).join('')}</span>`
  return `<div class="statusline"><span>${live} · Level ${n}</span>${original}${status}${!review()&&!trial.fixed&&state.level!==n?`<small>Next · Level ${state.level}</small>`:''}</div>`
}
function lobby(){
  stop()
  root.className='lobby'
  root.innerHTML=landing(state,mode,fixedChoice)
  hero=createScene($('#hero'),{hero:true,motion:!prefs.reduce,quality:prefs.quality,contrast:prefs.contrast})
}
function exhausted(){
  root.className='empty'
  root.innerHTML=topbar()+`<main class="emptyView"><div class="eyebrow line">${state.fixed?'Fixed':'Adaptive'} · Level ${activeLevel(state)}</div>
    <h2>Every available world here has a record.</h2>
    <p>Your level, mode and streak are saved. Review without scoring, or check again when a new world is available.</p>
    ${btn('fieldbook','Open fieldbook','primary full')}${btn('continue','Check for fresh worlds','secondary full')}${btn('confirm:end','End session','textbtn')}</main>`
}
function redraw(){
  stop();visit=(visit||0)+1
  insight=null;submitted=null;redirecting=null
  if(sheet.open)close()
  if(!state.session&&!review()){lobby();return}
  trial=review()?state.history[reviewIndex]:state.trial
  if(!trial){exhausted();return}
  world=catalog.find(w=>w.id===trial.worldId&&w.version===trial.version)
  if(!world){fail(Error('This saved world needs its original edition.'));return}
  draft=clone(trial.draft)||fresh(world,trial.startedAt)
  practice=review()||!!trial.verdict||trial.practice
  showResult=trial.verdict||null
  if(showResult)submitted=clone(trial.submission?.answers||draft)
  editorState={tab:pending(draft)?1:draft.tab||0,reading:draft.reading||0,open:new Set(),undo:[],scaffold:null}
  root.className='play'
  root.innerHTML=topbar(bar(),true)+`<main class="lab">
    <section id="instrument" aria-label="Spatial instrument"></section>
    <section class="bench" aria-label="Investigation"><div id="tabs"></div><div id="work"></div></section>
  </main>`
  stage=createStage($('#instrument'),world,displayed(),prefs,audio,{move,signal:notify,
    onResult:()=>!!showResult,maskChanged:()=>panel(),returned:()=>{if(showResult)feedback()}
  })
  if(!trial.draft&&!showResult)save()
  panel(true)
  if(showResult)feedback()
  else {stage.refresh(draft,!prefs.reduce);if(prefs.reduce)stage.seek(1)}
  if(trial.feedback?.message)notify(trial.feedback.message)
  scrollTo(0,0)
}
function panel(reset=false){
  if(!stage)return
  const mask=stage.masking()
  const area=$('#work'),top=area.scrollTop
  const folds=reset?[]:$$('details.fold[open]',area).map(el=>el.querySelector('summary')?.textContent)
  $('#tabs').innerHTML=showResult?'':tabs(s())
  $('#tabs').hidden=!!showResult
  area.innerHTML=showResult?resultPanel(world,displayed(),showResult,
    trial.verdict,mask,!submitted):workspace(world,draft,s(),mask,practice)
  if(redirecting){
    area.insertAdjacentHTML('afterbegin',`<div class="summary"><span>Just before the change, move X, Y or Z. Run the intervention to change the opening effect.</span>${btn('cancelRedirect','Stop','compact')}</div>`)
  }else if(draft.intervention&&!pending(draft)&&(showResult||s().tab===0)){
    const clip=draft.intervention
    area.insertAdjacentHTML('afterbegin',`<div class="summary"><span>${esc(clip.mark)} · Saved intervention</span>${btn('replayChange','Before &amp; after','compact')}</div>
      <details class="fold"><summary>Model at the intervention</summary><p>${esc(clip.question)}</p>
      <div class="notation">${notation(clip.model).map(r=>`<div class="between"><strong>${esc(r.name)}</strong><span>${esc(r.expression)}</span></div>`).join('')}</div>
      ${btn('compareChange','Run this model against the change','secondary full')}</details>`)
  }
  for(const el of $$('details.fold',area))if(folds.includes(el.querySelector('summary')?.textContent))el.open=true
  area.scrollTop=reset?0:top
}
function cancelRedirect(){
  if(!redirecting)return
  redirecting=null;stage.reset();stage.refresh(draft)
}
function goTab(n){
  if(n!==0)cancelRedirect()
  if(stage.hasPair())stage.action(['exitPair'])
  if(pending(draft)&&n!==1){notify('Reveal your sealed test first.');return}
  s().tab=n;draft.tab=n
  s().open.clear();s().undo=[];s().scaffold=null
  save();panel(true)
}
function move(v){
  if(showResult||pending(draft))return
  draft.v=v.slice()
  stage.refresh(draft)
  save()
  panel()
}
function mutate(fn,redrawPanel=true){
  const p=program()
  s().undo.push(clone(p))
  if(s().undo.length>40)s().undo.shift()
  fn(p);save()
  if(redrawPanel)panel()
}
function focusStep(id){
  const row=$('[data-row="'+id+'"]')
  row?.scrollIntoView({block:'nearest'})
  row?.querySelector('select')?.focus({preventScroll:true})
}
async function changeSession(action){
  if(busy)return
  busy=true
  try{
    close()
    if(action.type==='start'&&prefs.volume)await audio.enable()
    if(await push(action)){
      reviewIndex=-1;redraw()
    }
  }finally{busy=false}
}
function feedback(){
  const m=showResult.mismatch
  const record=showResult.challenge.at(-1)
  if(m)stage.compare(m.v,m.actual,m.predicted)
  else stage.compare(record.v,record.actual,record.model)
}
async function submit(){
  if(busy)return
  close()
  const reason=requirements(world,draft)
  if(reason){notify(reason);return}
  if(!practice){
    busy=true
    try{
      if(await push({type:'submit',draft,answers:draft})){
        if(state.trial?.verdict)redraw()
        else if(state.trial?.feedback?.reason==='ambiguity'){
          showSheet('Unresolved evidence',`<p>${esc(state.trial.feedback.message)}</p>${btn('close','Keep investigating','primary full')}${btn('confirm:ambiguous','Flag for unscored review','secondary full')}`)
        }else notify(state.trial?.feedback?.message||'No verdict recorded.')
      }
    }finally{busy=false}
  }else{
    const result=gradeWorld(world,draft)
    if(!result.result){notify(result.message);return}
    draft.lastPractice=clone(result)
    save();showResult=result;panel(true);feedback()
  }
}
function toPractice(action){
  const success=action==='redirect'&&showResult.result===1&&!pending(draft)
  redirecting=success?arm(displayed()):null
  submitted=null;insight=null
  showResult=null;practice=true;stage.reset()
  $('.statusline').outerHTML=bar()
  if(pending(draft)){
    stage.refresh(draft)
    goTab(1)
    return
  }
  if(action==='redirect')draft.v=world.opening.slice()
  if(redirecting)stage.hold(draft)
  else stage.refresh(draft,true)
  goTab(action==='redirect'?0:2)
  if(redirecting)notify('Paused just before the event. Change a placement. There is no time limit.')
  else if(action==='redirect')notify('The first moment is restored. Move the focus, then run the event to redirect it.')
}
function tryModel(){
  const calculated=compile(program(),world).run(draft.v)
  if(calculated.result==null){notify('The selected output is still unknown.');return}
  const actual=view(world,draft)
  if(actual)stage.compare(draft.v,actual,calculated)
  else if(stage.masking()){
    stage.pause()
    audio.start(schedule(world,draft.v,calculated),0,1)
    notify('Your model only. The actual event is still hidden.')
  }else notify('Your prediction is '+resultText(world,calculated)+'. The world has not run here yet.')
}
function editOpen(){
  s().open=new Set($$('details[data-row][open]').map(e=>e.dataset.row))
}
function currentPracticeHelp(){
  if(!draft.help.includes('editor')){draft.help.push('editor');save()}
  manual()
}
async function handle(parts,target){
  const [cmd,a,b,c]=parts
  if(busy)return
  if(stage&&stage.action(parts))return
  switch(cmd){
    case 'reload':location.reload();break
    case 'close':close();break
    case 'adaptive':mode=null;lobby();$('[data-do=adaptive]').focus();break
    case 'fixed':mode=fixedChoice;lobby();$('#fixed').focus();break
    case 'levels':comparison();break
    case 'settings':case 'sound':stage?.pause();settings(prefs);break
    case 'signals':signals();break
    case 'toggleTrace':{
      if(stage.masking()){prefs.raw=true;rememberPrefs()}
      else if(await audio.enable()&&audio.ready()){
        prefs.raw=false;stage.recoverAudio();rememberPrefs();stage.start(true)
      }else settings(prefs)
      break
    }
    case 'hearReading':{
      const lock=draft.events.findLast(e=>e.kind==='seal')
      const bit=showResult?showResult.distinction.predictions[+a]:pending(draft)||lock&&!draft.decision?lock.predictions[+a]:compile(draft.readings[+a],world).run(draft.v).result
      stage.pause()
      if(!audio.ready())stage.rawFallback()
      else audio.start(schedule(world,draft.v,{result:bit,guard:null}).filter(h=>h.channel===4).map(h=>({...h,at:h.at-.62})),0,1)
      break
    }
    case 'enable':{
      const playing=await audio.enable()
      if(playing&&audio.ready()){
        audio.start([{at:.02,channel:3,rough:true,pan:-.6},{at:.04,channel:3,rough:true,pan:-.6},{at:.29,channel:4,rough:false,pan:.65}],0,1)
        target.textContent='Sound enabled · Test again'
        stage?.recoverAudio()
      }else target.textContent='Use a trace or raise the sound level'
      break
    }
    case 'begin':await changeSession({type:'start',fixed:mode});break
    case 'distinguish':{
      stage.pause()
      const info=separation(world,draft)
      if(noteComparison(draft,info))save()
      showSheet('Can these readings be separated?',`<p>${esc(explanation(info))}</p>
        <p class="hint">This compares your own predictions only. It reveals no new event.</p>
        ${btn('close','Return to readings','primary full')}
        ${info.kind==='unresolved'&&!practice?btn('confirm:ambiguous','Flag for unscored review','secondary full'):''}`)
      break
    }
    case 'define':{
      stage.pause()
      if(stage.hasPair())stage.action(['exitPair'])
      if(!draft.help.includes('definition')){draft.help.push('definition');save()}
      openDefinition(world,draft,program(),stage.masking(),audio,p=>{
        close()
        s().open=new Set([p.out])
        mutate(()=>replaceProgram(p))
        focusStep(p.out)
      })
      break
    }
    case 'map':{
      stage.pause()
      if(stage.hasPair())stage.action(['exitPair'])
      openMap(world,draft,program(),{
        onDraw:p=>{
          close()
          s().open=new Set([p.out])
          mutate(()=>replaceProgram(p))
          focusStep(p.out)
        },
        onMove:v=>{close();move(v);$('#space').focus()}
      })
      break
    }
    case 'evidence':stage.pause();openEvidence(world,displayed(),stage.masking());break
    case 'listenBack':{
      close();cancelRedirect();panel()
      const d=displayed(),e=d.events[+a]
      stage.compare(e.v,e.outcome,compile(d.model,world).run(e.v))
      $('#space').focus()
      break
    }
    case 'evidenceTracer':case 'witness':
      if(sheet.open)close()
      if(pending(draft)){notify('Reveal the sealed practice test before sending another tracer.');break}
      stage.pause();openWitness(world,draft,{audio,mask:stage.masking(),save:()=>{save();panel()}})
      break
    case 'guide':stage.pause();guide(world);break
    case 'manual':stage.pause();currentPracticeHelp();break
    case 'menu':stage.pause();menu(trial,review());break
    case 'fieldbook':stage?.pause();fieldbook(state);break
    case 'review':case 'leaveReview':{
      await ledger;reviewIndex=cmd==='review'?+a:-1;redraw()
      break
    }
    case 'cross':{
      const i=+$('#left').value,j=+$('#right').value
      if(i===j){$('#right').focus();break}
      const earlier=state.history[i],later=state.history[j]
      const forward=comparisonOf(earlier,later,catalog),reverse=comparisonOf(later,earlier,catalog)
      crossInfo=[{j,earlier,failure:forward},{j:i,earlier:later,failure:reverse}]
      compareNotes(earlier,later,forward,reverse)
      break
    }
    case 'crossReplay':{
      const {j,earlier,failure}=crossInfo[+a]
      reviewIndex=j;redraw()
      const p=(earlier.submission?.answers||earlier.draft).model
      stage.compare(failure.v,failure.outcome,compile(p,world).run(failure.v),null,['World','Imported model'])
      break
    }
    case 'confirm':confirmAction(a);break
    case 'yes':{
      if(a==='submit')await submit()
      else if(a==='ambiguous'){
        draft.ambiguity={at:Date.now(),kind:trial.feedback?.reason||'unresolved'}
        if(await save())await changeSession({type:'skip'})
      }else await changeSession({type:a})
      break
    }
    case 'continue':if(review()){await ledger;reviewIndex=-1;redraw()}else await changeSession({type:'next'});break
    case 'tab':goTab(+a);break
    case 'reset':
      stage.reset();move(world.opening)
      if(redirecting)stage.hold(draft)
      else stage.start(true)
      break
    case 'cancelRedirect':cancelRedirect();panel();break
    case 'replayChange':case 'compareChange':{
      const pair=replay(world,draft)
      if(!pair){notify('This recording needs the original events.');break}
      const {before,after,first,last}=pair
      if(cmd==='replayChange')stage.compare(before,first,last,after)
      else stage.compare(after,last,compile(draft.intervention.model,world).run(after))
      $('#space').focus()
      break
    }
    case 'sample':{
      const unseen=!view(world,draft)
      if(unseen)observe(world,draft)
      if(redirecting){
        const clip=capture(world,draft,redirecting)
        if(clip){
          draft.intervention=clip
          redirecting=null
          if(!await save())break
          panel(true)
          stage.compare(clip.before,view(world,draft,clip.before),view(world,draft,clip.after),clip.after)
          notify('The opening changed. Both events and your model are in the fieldbook.')
          break
        }
        notify('The opening effect stayed the same. Try another placement.')
      }
      if(unseen&&!await save())break
      stage.refresh(draft,true);panel()
      break
    }
    case 'record':case 'recall':{
      cancelRedirect();stage.reset()
      const p=cmd==='recall'?draft.pins[+a]:null
      draft.v=draft.events[p?.event??+a].v.slice()
      save();stage.refresh(draft,!p);if(p)stage.seek(p.phase)
      panel();break
    }
    case 'pin':{
      const index=draft.events.findLastIndex(e=>e.outcome&&same(e.v,draft.v))
      pin(draft,index,+a);stage.seek(+a);save();panel();break
    }
    case 'glyph':draft.mark=markFor(+a);save();panel();break
    case 'question':draft.question=questionFor(draft,+a);save();panel();break
    case 'read':
      s().reading=+a;draft.reading=+a;s().open.clear();s().undo=[];s().scaffold=null
      save();panel();break
    case 'copyOther':
      mutate(()=>replaceProgram(clone(draft.readings[1-s().reading])))
      break
    case 'row':{
      let id
      mutate(p=>{
        id=addRow(p,p.rows.length?'':draft.mark)
        if(!p.out)p.out=id
        s().open=new Set([id])
      });focusStep(id);break
    }
    case 'undo':{
      const prior=s().undo.pop()
      if(prior){replaceProgram(prior);s().scaffold=null;save();panel()}
      break
    }
    case 'remove':mutate(p=>{
      const id=p.rows[+a].id
      p.rows.splice(+a,1)
      for(const r of p.rows)for(const k of ['a','b'])if(r[k]===id)r[k]=''
      for(const k of ['out','guard'])if(p[k]===id)p[k]=''
    });break
    case 'up':case 'down':mutate(p=>{
      const i=+a,j=i+(cmd==='up'?-1:1);[p.rows[i],p.rows[j]]=[p.rows[j],p.rows[i]]
    });break
    case 'shuffle':{
      mutate(p=>{
        s().scaffold=clone(p)
        const target=p.rows.find(r=>r.a.startsWith('@')||r.b.startsWith('@'))||p.rows.at(-1)
        if(target.b.startsWith('@'))target.b='';else target.a=''
        if(p.rows.length<56)addRow(p,'Alternative','abs',p.rows[0].a||'x')
        p.rows.reverse();s().open=new Set([target.id])
      });break
    }
    case 'restorePuzzle':replaceProgram(s().scaffold);s().scaffold=null;save();panel();break
    case 'acceptPuzzle':s().scaffold=null;panel();break
    case 'preview':tryModel();break
    case 'seal':{
      seal(world,draft)
      if(await save()){stage.pause();stage.refresh(draft);panel(true)}
      break
    }
    case 'reveal':{
      reveal(world,draft)
      if(await save()){stage.refresh(draft,true);panel(true)}
      break
    }
    case 'keep':{
      const [left,right]=draft.events[draft.events.findLastIndex(e=>e.kind==='seal')].readings
      const p=a==='combine'?combine(left,right):a==='revise'?blank():clone(a==='A'?left:right)
      decide(draft,a);draft.model=p;goTab(2);break
    }
    case 'prediction':draft.predictions[+a][b]=+c;save();panel();break
    case 'waypoint':{
      draft.via=firstSteps(world.goal)[+a]
      draft.plan=null
      draft.predictions[3]={result:null,guard:null}
      draft.predictions[4]={result:null,guard:null}
      save();panel();stage.compare(draft.via,null,null);break
    }
    case 'plan':{
      const choices=twoMoves(world.goal)?nextSteps(world.goal,draft.via):lane(world.goal)
      draft.plan=choices[+a]
      draft.predictions[draft.predictions.length-1]={result:null,guard:null}
      save();panel();stage.compare(draft.plan,null,null);break
    }
    case 'inspect':{
      const v=questions(world,draft)[+a]
      stage.compare(v,null,null)
      break
    }
    case 'submit':if(practice)await submit();else confirmAction('submit');break
    case 'mismatch':feedback();break
    case 'decisive':case 'original':{
      const v=cmd==='decisive'?showResult.distinction.test:world.opening
      stage.compare(v,simulate(world,v),compile(displayed().model,world).run(v));break
    }
    case 'revise':case 'redirect':toPractice(cmd);break
    case 'insight':openInsight();break
    case 'addMove':if(insight.moves.length<12)insight.moves.push($('#transform').value);openInsight();break
    case 'dropMove':insight.moves.splice(+a,1);openInsight();break
    case 'proof':prove();break
    case 'proofReplay':{
      const witness=draft.transfer?.proof?.full?.first
      if(!witness)break
      close();stage.hide(false)
      stage.compare(witness.v,witness.a,witness.b,witness.q,['Start','Transformed'])
      break
    }
    case 'imagine':case 'checkMind':rehearse(cmd==='checkMind');break
  }
}
sheet.addEventListener('close',()=>{if(stage&&insight?.mind)stage.hide(false)})
function rememberPrefs(){
  try{localStorage.setItem('mau:view:1',JSON.stringify(prefs))}catch{}
  document.documentElement.classList.toggle('contrast',prefs.contrast)
  audio.volume(prefs.volume)
  hero?.set({motion:!prefs.reduce,quality:prefs.quality,contrast:prefs.contrast})
  if(stage){stage.pause();stage.refresh(displayed());panel()}
}
function update(t){
  if(t.id==='claim'){insight.flip=t.value==='1';$('#proofResult').replaceChildren();return}
  if(t.id==='fixed'){fixedChoice=mode=+t.value;return}
  if(t.dataset.pref){
    prefs[t.dataset.pref]=t.type==='checkbox'?t.checked:t.type==='range'?Number(t.value):t.value
    rememberPrefs();return
  }
  if(!stage)return
  editOpen()
  if(t.dataset.step&&t.dataset.key!=='name'){
    const selector='[data-step="'+t.dataset.step+'"][data-key="'+t.dataset.key+'"]'
    mutate(p=>{
      const r=p.rows.find(r=>r.id===t.dataset.step)
      r[t.dataset.key]=t.value
    })
    $(selector)?.focus({preventScroll:true})
  }
  if(t.dataset.output){
    mutate(p=>p[t.dataset.output]=t.value)
    $('[data-output="'+t.dataset.output+'"]')?.focus({preventScroll:true})
  }
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-do]')
  if(!target||target.disabled)return
  if(stage)editOpen()
  const wasFocused=target===document.activeElement,cmd=target.dataset.do
  handle(cmd.split(':'),target).then(()=>{
    if(wasFocused&&document.activeElement===document.body&&!sheet.open){
      $$('[data-do]').find(el=>el.dataset.do===cmd)?.focus({preventScroll:true})
    }
  }).catch(err=>{notify(err.message);console.error(err)})
})
// A closed definition has no live selects. Mount its inputs on first open,
// so a large graph does not rebuild thousands of unused options per edit.
document.addEventListener('toggle',({target:t})=>{
  if(!stage||!t.open||!t.dataset?.row||!t.isConnected||t.querySelector('.rowBody'))return
  const focus=t.contains(document.activeElement)
  editOpen()
  panel()
  const newlyOpened=$('[data-row="'+t.dataset.row+'"]')
  if(focus)newlyOpened?.querySelector('summary')?.focus({preventScroll:true})
},true)
document.addEventListener('change',e=>update(e.target))
document.addEventListener('input',({target:t})=>{
  if(t.type==='range'&&t.dataset.pref){prefs.volume=Number(t.value);audio.volume(prefs.volume)}
  if(!draft)return
  if(t.dataset.step&&t.dataset.key==='name'){
    const p=program(),r=p.rows.find(row=>row.id===t.dataset.step)
    if(r){
      r.name=t.value
      const label=describe(p,r.id)
      t.closest('details').querySelector('.written>span').textContent=label
      for(const o of $$('#work option'))if(o.value===r.id)o.textContent=label
      save()
    }
  }
  if(['mark','question','notes'].includes(t.id)){draft[t.id]=t.value;save()}
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&stage&&!sheet.open&&stage.hasPair()&&!showResult)stage.action(['exitPair'])
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stage?.pause()})
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)close()})
async function init(){
  // Let the first title paint while the game stylesheet and scene arrive.
  // The single-file build has both embedded and needs no external requests.
  const presentation=document.getElementById('presentation')
  if(presentation){
    presentation.media='all'
    if(!presentation.sheet&&document.readyState!=='complete'){
      await new Promise(done=>{
        presentation.addEventListener('load',done,{once:true})
        window.addEventListener('load',done,{once:true})
      })
    }
    if(!presentation.sheet)throw Error('The interface failed to load. Reload to resume.')
  }
  store=await openStore({catalog,grade:grader(catalog)})
  state=await journal.recover(store,await store.load())
  fixedChoice=state.fixed||state.level
  store.subscribe(async({revision})=>{
    if(revision<=state.revision||saving)return
    const latest=await store.load()
    if(latest.revision>state.revision&&!saving){
      state=latest;redraw();notify('The fieldbook has been updated in another tab.')
    }
  })
  redraw()
}
init().catch(fail)

import {notation,checkClaim,transforms,transform,comparison as comparisonOf} from './transfer.mjs'
function openInsight(){
  stage.pause()
  const saved=draft.transfer?.proof
  if(!insight)insight={moves:saved?.sequence?.slice()||[],flip:saved?.flip||false}
  const {model}=displayed(),{active}=compile(model,world)
  const rows=notation(model).filter((item,i)=>active.has(model.rows[i].id))
  showSheet('What must always be true?',`
    <p>Your marks are on the left. The right side writes the same relationships in conventional notation.</p>
    <div class="notation">${rows.map(r=>`<div class="between"><strong>${esc(r.name)}</strong><span>${esc(r.expression)}</span></div>`).join('')}</div>
    <p>Choose a change or a sequence of changes. Predict what happens to the main event in every legal setup.</p>
    <div class="moves">${insight.moves.map((m,i)=>btn('dropMove:'+i,esc(transforms(world).find(t=>t[0]===m)[1])+' ×','compact')).join('')}</div>
    <div class="inline"><select aria-label="Transformation" id="transform">${options(transforms(world),'flipX')}</select>${btn('addMove','Add','compact')}</div>
    <label class="stack">My claim<select id="claim">${options([[0,'The result always stays the same'],[1,'The result always reverses']],+insight.flip)}</select></label>
    ${btn('proof','Check my argument','primary full')}
    <div id="proofResult" aria-live="polite"></div>
    ${draft.transfer?.mind?`<p class="hint">Last rehearsal · ${draft.transfer.mind.answer===draft.transfer.mind.actual.result?'Matched':'Different'} · You predicted ${esc(effects(world)[draft.transfer.mind.answer])}. The event was ${esc(resultText(world,draft.transfer.mind.actual))}.</p>`:''}
    <label class="stack">What changed your mind?<textarea id="notes" rows="2" maxlength="1200" placeholder="Keep a note in your fieldbook">${esc(draft.notes)}</textarea></label>
    ${btn('imagine','Try a mental rehearsal','secondary full')}
    `,'wide')
  if(saved&&same(saved.sequence,insight.moves)&&saved.flip===insight.flip)
    displayProof(checkClaim(world,displayed(),insight.moves,insight.flip))
}
function prove(){
  if(!insight.moves.length)insight.moves.push($('#transform').value)
  insight.flip=$('#claim').value==='1'
  const r=checkClaim(world,displayed(),insight.moves.slice(),insight.flip)
  draft.transfer={...draft.transfer,proof:r};save()
  openInsight()
}
function displayProof(r){
  const s=r.full
  $('#proofResult').innerHTML=`<div class="prose need"><div>
    <p>Starting from your recordings, the claim holds in ${r.subset.count} of ${r.subset.total} cases.</p>
    ${s.first?`<p>One counterexample is enough. Try ${esc(position(world,s.first.v))} and then ${esc(position(world,s.first.q))}. The predictions are ${resultText(world,s.first.a)} and ${resultText(world,s.first.b)}.</p>${btn('proofReplay','Replay the counterexample','secondary full')}`:
      `<p>Your claim follows for every one of the ${s.total} legal setups. We can prove it here by exhausting the finite space. This says nothing about positions beyond the instrument.</p>`}
    ${s.changed===0?'<p>Your changes cancel everywhere. Try a transformation that moves a point.</p>':''}</div></div>`
}
function rehearse(check){
  if(!check){
    const from=world.opening
    const move=insight?.moves?.length?insight.moves:['flipX']
    let v=move.reduce(transform,from)
    if(same(v,from))v=shifted(from,0,from[0]===2?1:from[0]+1)
    stage.hide(true);insight={...insight,mind:v}
    showSheet('Rehearse the change',`<p>Picture the first event at ${esc(position(world,from))}. Move the focus to ${esc(position(world,v))} in your mind. What will it do?</p>
      <label class="stack">Event<select id="mental">${options([['','Choose your answer'],...effects(world).map((n,i)=>[i,n])],'')}</select></label>
      ${btn('checkMind','See the outcome','primary full')}`)
    return
  }
  const val=$('#mental').value
  if(!val){$('#mental').focus();return}
  const v=insight.mind,actual=simulate(world,v)
  draft.transfer={...draft.transfer,mind:{v,answer:+val,actual}};save()
  close();stage.hide(false)
  stage.compare(v,actual,compile(displayed().model,world).run(v))
  notify((+val===actual.result?'Your prediction held. ':'The world differed. ')+resultText(world,actual))
}
