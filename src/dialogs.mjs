import {btn,icon,esc,ib,options,levels,goals,difficulty,showSheet,pressed,disabled} from './ui.mjs'
import {description,position} from './stage.mjs'
import {demands,observations} from './inquiry.mjs'
import {compile,signs,describe} from './model.mjs'
import {simulate,domain,shifted,same} from './physics.mjs'
export function settings(p){
  const checkbox=(key,label)=>`<label class="between pref">${label}<input type="checkbox" data-pref="${key}" ${p[key]?'checked':''}></label>`
  showSheet('Settings',`
    <label class="between pref">Graphics<select data-pref="quality">${options([['auto','Adaptive'],['max','Maximum']],p.quality)}</select></label>
    ${checkbox('reduce','Reduce motion')}${checkbox('contrast','High contrast')}
    ${checkbox('raw','Show sound as a trace')}
    <label class="between pref">Sound level<input type="range" min="0" max="1" step=".05" data-pref="volume" value="${p.volume}"></label>
    ${btn('enable','Enable sound and try a signal','secondary full')}
    <p class="hint">These controls never affect credit. A trace shows the same positions, pulse and click counts using marks instead of sound. Your notes stay in this browser.</p>
    ${btn('signals','Learn the signals','textbtn')}`)
}
export function signals(){
  showSheet('Listening guide',`<div class="prose">
  <p>Each group of taps is one measurement. A single tap means zero. Two taps mean one step and three mean two steps.</p>
  <p>Rough, close taps to the left mean a negative step. Smooth, spaced taps to the right mean a positive step. The spacing works in mono.</p>
  <p>Listen in order for X, Y, Z and, when present, the earlier pulse H. With a visible position you hear only H. The event comes next, then the rim if present. One click means 0 and two mean 1.</p>
  <p>The instrument can play each reading separately. Slow it down or turn on the trace for an exact visual copy.</p></div>
  ${btn('settings','Back to settings','secondary full')}`)
}
export function comparison(){
  showSheet('Compare levels',`<p>Adaptive starts at your saved level. Five correct in a row moves you up. Five wrong moves you down. A new direction starts a new streak and each set of five clears it, even at the limits.</p>
    <p class="hint">Fixed level keeps your choice throughout the session. It preserves your adaptive streak. Both modes share the same history.</p>
    <ol class="levels">${levels.map(n=>`<li><span>${n}</span><div><strong>${difficulty[n]}</strong><p>${goals[n]}</p></div></li>`).join('')}</ol>`,'wide')
}
export function guide(w){
  showSheet('Investigating this world',`<div class="prose">
    <p><b>Begin with a difference.</b> ${w.sense==='sound'?'Play X, Y and Z one at a time with the speaker buttons. Use minus and plus to move through each direction. The signal key explains how to hear a position.':'Orbit by dragging, or use the camera controls. Each mark on X, Y and Z is one step. Tap inside the cube to move on a plane, or choose a setting on any axis.'}${w.history?' H selects the earlier event. Each run starts with that preparation.':''}</p>
    ${w.level===7?'<p>H at zero leaves the site untouched. The two other settings apply different measuring actions. In Observe or Model, use <b>Send a tracer</b>. Try the same launch on an untouched and a measured copy. Look for a different arrival after the tool has gone.</p>':''}
    <p><b>Choose two moments.</b> Pin a before and after, or compare two recordings. Give the difference a name or a glyph. Choose a question you could settle.</p>
    <p><b>Build two readings.</b> Both have to explain the opening. Move to a new position where their predictions disagree. Seal them before running that test.</p>
    <p><b>Make the effect yourself.</b> Keep or revise your idea. Forecast two fresh events, then plan a move with its own before and after. Only your first complete submission counts.</p>
    <p><b>Your task here</b><br>${esc(demands[w.level])}</p>
    <p>A reserved position belongs to the unseen test. Exploring elsewhere, turning on a trace and revising your ideas are all free. No time limit applies.</p></div>
    ${btn('manual','Using the editor','secondary full')}`)
}
export function manual(){
  showSheet('From a mark to a rule',`<div class="prose">
    <p>Click <b>Add step</b>. Name a mark and pick a relationship. For each input, choose a direction, an earlier pulse, a number or one of your own marks. A mark follows whichever case you inspect.</p>
    <p>Try a reversible example. Choose <b>Use</b> with any input. Move that direction and watch the number at the end of the row. Press <b>Undo</b> to remove the step again.</p>
    <p><b>Define a mark from a recording</b> walks you through one choice at a time. Pick a setting to compare, then keep it fixed or make it follow another direction. Test the meaning on your recordings and edit or undo it as a group.</p>
    <p><b>Draw a region</b> makes marks from two corners. Choose a plane, then extend the region through other slices or keep it on one. You can combine regions, turn them inside out and edit all the resulting steps.</p>
    <p>Make a new step that uses the first. You can rearrange rows freely. They refer to each other by identity, so changing a name never changes the result. A loop or missing input gives “?”.</p>
    <p>Choose the step that will predict the event. Comparisons give <b>1</b> for true and <b>0</b> for false. A negative value is still present. “Keep if true” returns its second input if its first is nonzero, else zero. Remainder uses absolute sizes. Division by zero gives “?”.</p>
    <p>Reading A and B are your own proposals. Copy one and change what it depends on. Both need to work on the first recording. Pick a new experiment that tells them apart, then seal their predictions.</p>
    <p>To practise reordering your own work, try <b>Untangle steps</b>. Supply the lost connection and discard the extra step. You can restore the original at any time.</p></div>
    ${btn('close','Return to the instrument','primary full')}`)
}
export function menu(t,review){
  showSheet('Investigation',`<div class="prose">
    ${btn('guide',icon('compass')+'Investigation guide','secondary full')}
    ${btn('fieldbook',icon('book')+'Fieldbook','secondary full')}
    ${review?btn('leaveReview','Close review','primary full'):`
      ${!t.verdict&&!t.practice?btn('confirm:skip','Skip this universe','secondary full'):btn('continue','Next universe','secondary full')}
      ${btn('confirm:recognise','I recognise this law','secondary full')}
      ${btn('confirm:end','End session','secondary full')}`}
  </div>`)
}
export function confirmAction(action){
  const [title,info,caption]={
    ambiguous:['Save this ambiguity?','Your work and both readings will move to unscored review. Your adaptive streak stays unchanged.','Save and continue'],
    skip:['Skip this universe?','Your notes will move to the fieldbook for unscored review. This world will never count as fresh again. Your streak stays the same.','Skip'],
    recognise:['Recognise this law?','The fieldbook will flag it for review. Any verdict already earned stays final. The next fresh investigation counts normally.','Flag and replace'],
    end:['End this session?','Unsubmitted work will move to unscored review. Completed results stay in your fieldbook. Closing the page without ending the session lets you resume it.','End session'],
    submit:['Submit investigation?','This saves your model, observations, forecasts and plan. The first complete result is final. You can revise it later in practice.','Submit now']
  }[action]
  showSheet(title,`<p>${info}</p><div class="two confirm">${btn('close','Cancel','secondary')}${btn('yes:'+action,caption,'primary')}</div>`)
}
export function fieldbook(state,active=false){
  const all=state.history
  const stats=all.concat(state.trial||[]),complete=stats.filter(t=>t.verdict)
  const current=state.trial
  const practiceCorrections=complete.filter(t=>t.verdict.result===-1&&t.draft?.lastPractice?.result===1).length
  const experiments=stats.reduce((n,t)=>n+(t.draft?.events?.filter(e=>e.kind==='reveal').length||0),0)
  const mental=complete.filter(t=>t.draft?.transfer?.mind)
  const held=mental.filter(t=>t.draft.transfer.mind.answer===t.draft.transfer.mind.actual.result).length
  const guided=complete.filter(t=>t.submission?.answers?.help?.includes('definition')).length
  const guidance=complete.filter(t=>t.submission?.answers?.help?.includes('editor')).length
  const summary=complete.filter(t=>t.verdict.result>0).length+' discoveries · '+complete.length+' submitted'
  const choices=stats.map((t,i)=>[i,('Level '+t.level+' · '+(t.draft?.mark||'Untitled')+' · '+(i+1))])
  showSheet('Fieldbook',`
    <p>${summary}</p><small>Stored only in this browser. Review never changes a streak.</small>
    ${stats.length?`<details class="fold"><summary>How I investigate</summary>
      <p>${experiments} sealed experiments · ${practiceCorrections} corrections that passed in practice</p>
      <p>${held} of ${mental.length} latest mental rehearsals matched the outcome. ${complete.filter(t=>t.draft?.transfer?.proof).length} investigations include a tested claim.</p>
      <p class="hint">In ${complete.length} submitted investigations you opened the editor guide in ${guidance} and the guided mark builder in ${guided}. Ordinary guidance and accessibility settings have no effect on credit.</p></details>`:''}
    ${current?btn('leaveReview',icon('arrow')+' Return to live investigation','primary full'):''}
    ${!all.length?'<p class="hint">When you finish, skip or leave an investigation, its recordings and marks will appear here.</p>':''}
    ${!state.session&&all.length>1?`<details class="fold"><summary>Compare two investigations</summary>
      <div class="two"><select aria-label="First recording" id="left">${options(choices,0)}</select><select aria-label="Second recording" id="right">${options(choices,1)}</select></div>
      ${btn('cross','Compare recordings','secondary full')}</details>`:''}
    <div class="entries">${all.map((t,i)=>{
      const s=t.verdict?.result
      return btn('review:'+i,`<span><small>Level ${t.level} · ${t.fixed?'Fixed':'Adaptive'} · ${new Date(t.startedAt).toLocaleDateString()}</small>
        <strong>${esc(t.draft?.mark||'Untitled investigation')}</strong>
        <small>${t.recognised?'Recognised · ':t.draft?.ambiguity?'Ambiguity · ':''}${s===1?'Correct':s===-1?'Incorrect':'Unscored'} · ${t.draft?observations(t.draft).length:1} recordings</small></span><span>Review ${icon('arrow',14)}</span>`,'replay')
    }).reverse().join('')}</div>
    ${state.session?'':Object.entries(state.fixedResults).length?`<details class="fold"><summary>Fixed level results</summary>${Object.entries(state.fixedResults).map(([n,t])=>`<p>Level ${n} · ${t.right} correct · ${t.wrong} incorrect</p>`).join('')}</details>`:''}
  `,'wide')
}
export function compareNotes(a,b,catalog){
  const da=a.submission?.answers||a.draft,db=b.submission?.answers||b.draft
  const second=catalog.find(w=>w.id===b.worldId&&w.version===b.version)
  let failure
  if(da?.model&&db?.events&&second){
    const proposed=compile(da.model,second)
    failure=observations(db).find(e=>{
      const answer=proposed.run(e.v)
      return answer.result!=null&&answer.result!==e.outcome.result
    })
  }
  const item=(t,d)=>`<div class="compareNote"><small>Level ${t.level}</small><h3>${esc(d?.mark||'Unmarked')}</h3><p>${esc(d?.question||'No question saved')}</p>
    <p class="hint">${esc(t.draft?.notes||d?.notes||'')}</p></div>`
  showSheet('Between discoveries',`<div class="two">${item(a,da)}${item(b,db)}</div>
    <p>Which question was worth asking again? Which assumption would have misled you?</p>
    ${failure?`<p class="hint">At ${esc(position(second,failure.v))}, the first model disagrees with the second recording.</p>${btn('crossReplay','Replay this disagreement','secondary full')}`:'<p class="hint">These recordings give no directly comparable disagreement.</p>'}`,'wide')
  return failure
}
