// Explore the difference between two PLAYER constructions. No world output
// is read. A hidden case is only counted and is never shown as a prompt.
import {domain,same,isReserved} from './physics.mjs'
import {compile} from './model.mjs'

export function separation(w,d){
  const [a,b]=d.readings.map(p=>compile(p,{...w,shield:false}))
  if(!a.valid||!b.valid)return {kind:'incomplete'}
  const available=[],known=[],hidden=[]
  let unknown=0
  for(const v of domain(w)){
    const x=a.run(v).result,y=b.run(v).result
    if(x===null||y===null){unknown++;continue}
    if(x===y)continue
    if(isReserved(w,v))hidden.push(v)
    else if(d.events.some(e=>e.outcome&&same(e.v,v)))known.push(v)
    else available.push(v)
  }
  const kind=available.length?'open':known.length?'explored':unknown?'partial':hidden.length?'unresolved':'equivalent'
  return {kind,available:available.length,known:known.length,unknown}
}

export function noteComparison(d,analysis,at=Date.now()){
  // Avoid logging repeated presses, and retain the constructions as they were.
  if(!['unresolved','equivalent','explored'].includes(analysis.kind))return false
  const notes=d.comparisons??=[]
  const ids=d.readings.map(p=>compile(p).signature)
  if(notes.some(n=>n.kind===analysis.kind&&same(n.signatures,ids)))return false
  if(notes.length>=20)notes.shift()
  notes.push({at,kind:analysis.kind,signatures:ids,readings:structuredClone(d.readings),recordings:d.events.filter(e=>e.outcome).length})
  return true
}

export function explanation({kind,available,known,unknown}){
  return ({
    incomplete:'Choose an output for each reading first.',
    open:'There '+(available===1?'is one unplayed position':'are '+available+' unplayed positions')+' where your readings disagree. Design a change and compare the predictions before running the experiment.',
    explored:'Your readings diverge on '+known+' recorded '+(known===1?'case':'cases')+'. None of the remaining exploratory positions separates them. Reframe one of your ideas for a fresh test.',
    partial:'The two readings agree wherever both speak. There are '+unknown+' positions with an unknown output. Complete a missing relationship or change a definition.',
    unresolved:'You found a limit of the instrument. These readings agree on every exploratory position. A distinction exists only in the reserved set. The fieldbook keeps both readings. Try another question or flag the ambiguity for unscored review.',
    equivalent:'Your readings predict the same event at every legal position. You can use either construction as a final model. A creative test needs a different pair.'
  })[kind]
}
