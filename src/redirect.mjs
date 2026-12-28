// A practice recording always refers to two observed events in one edition.
// Keep the successful model separate from later edits to the working draft.
import {view,pending} from './inquiry.mjs'
import {compile} from './model.mjs'
import {isReserved,legal,outcomeEqual,same} from './physics.mjs'

export function arm(d) {
  return structuredClone({model:d.model,mark:d.mark,question:d.question})
}
export function capture(w,d,reading) {
  if(!reading||pending(d)||!legal(w,d.v)||isReserved(w,d.v)||d.v[3]!==w.opening[3])return null
  const first=view(w,d,w.opening),after=view(w,d)
  if(!first||!after||first.result===after.result)return null
  const {run}=compile(reading.model,w)
  if(!outcomeEqual(first,run(w.opening))||!outcomeEqual(after,run(d.v)))return null
  return structuredClone({...reading,id:w.id,version:w.version,before:w.opening,after:d.v})
}
export function replay(w,d){
  const clip=d.intervention
  if(!clip||pending(d)||clip.id!==w.id||clip.version!==w.version||!same(clip.before,w.opening))return null
  const saved=capture(w,{...d,v:clip.after},clip)
  if(!saved)return null
  return {before:clip.before,after:clip.after,first:view(w,d,clip.before),last:view(w,d,clip.after)}
}
