// A setup is a preparation event h followed by placing a focus in 3-space.
// The full time horizon ends at the first settling of the material. Repeating
// resets the apparatus. A fork copies the preparation, never a future result.
export const space = Object.freeze([-2,-1,0,1,2])
export const beats = Object.freeze([-1,0,1])
export function legal(w,v) {
  return Array.isArray(v)&&v.length===4&&v.every((x,i)=>Number.isInteger(x)&&
    (i===3?w.history?beats.includes(x):x===0:space.includes(x)))
}
export const key=v=>v.join(',')
export const same=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i])
export const distance=(a,b)=>a.reduce((n,x,i)=>n+Number(x!==b[i]),0)
export const shifted=(v,axis,value)=>v.map((x,i)=>axis===i?value:x)
const all=[]
for(const x of space)for(const y of space)for(const z of space)for(const h of beats)all.push(Object.freeze([x,y,z,h]))
const staticPoints=all.filter(v=>v[3]===0)
export const domain=w=>w.history?all:staticPoints
export function simulate(w,v){
  if(!legal(w,v))throw RangeError('This placement is outside the instrument.')
  const [effect,guard]=w.rule(...v)
  if(![0,1,false,true].includes(effect)||w.shield&&![0,1,false,true].includes(guard))throw Error('The signal is ambiguous.')
  const result=Number(effect)
  return {result,guard:w.shield?Number(guard):null}
}
// Calls made by the editor pass only a placement. Sensor traces are separate
// from inputs, so a model cannot read the answer it is being asked to predict.
export function trace(w,v,event=simulate(w,v)){
  const [x,y,z,h]=v
  const {result,guard}=event
  const exposed=w.sense!=='sound', visible=w.sense==='sight'
  const pulses=w.sense==='sound'?(w.history?[x,y,z,h]:[x,y,z]):w.sense==='combined'?[h]:[]
  return {
    frame:exposed?[x,y,z]:null, setting:visible?h:null,
    streams:pulses.map((n,i)=>({slot:i,side:Math.sign(n),count:Math.abs(n)+1})),
    change:visible?result:null,seal:visible?guard:null,
    echo:visible?[]:[result,...(guard===null?[]:[guard])],
    witness:w.level===7?{before:0,after:result?3:1}:null
  }
}
export function outcomeEqual(real,other){
  return real.result===other.result&&real.guard===other.guard
}
export function lane(task){
  return (task.axis===3?beats:space).map(t=>shifted(task.from,task.axis,t))
}
export const twoMoves=task=>Number.isInteger(task?.turn)
export const firstSteps=task=>(twoMoves(task)?[task.axis,task.turn]:[task.axis])
  .flatMap(axis=>lane({...task,axis})).filter(v=>!same(v,task.from))
export function nextSteps(task,via){
  if(!twoMoves(task)||!firstSteps(task).some(v=>same(v,via)))return []
  const axis=via[task.axis]===task.from[task.axis]?task.axis:task.turn
  return lane({axis,from:via}).filter(v=>!same(v,via))
}
export function routeOptions(task){
  const starts=firstSteps(task)
  if(!twoMoves(task))return starts.map(to=>({via:null,to}))
  return starts.flatMap(via=>nextSteps(task,via).map(to=>({via,to})))
}
export function isRoute(task,to,via){
  if(!Array.isArray(to))return false
  return twoMoves(task)?Array.isArray(via)&&nextSteps(task,via).some(v=>same(v,to)):
    via==null&&firstSteps(task).some(v=>same(v,to))
}
export function questions(w,d){
  return [...w.forecast,w.goal.from,...(twoMoves(w.goal)?[d.via]:[]),d.plan]
}
export function achieves(w,task,v,run=p=>simulate(w,p),via=null){
  if(!legal(w,v)||!isRoute(task,v,via))return false
  const a=run(task.from),b=run(v)
  return a.result===1-task.target&&b.result===task.target&&
    (!w.shield||a.guard===1&&b.guard===1&&(!twoMoves(task)||run(via).guard===1))
}
export function witnesses(w,axis){
  const out=[]
  for(const v of domain(w)){
    const start=simulate(w,v)
    for(const x of (axis===3?beats:space)){
      if(x<=v[axis])continue
      const b=shifted(v,axis,x)
      if(start.result!==simulate(w,b).result)out.push([v,b])
    }
  }
  return out
}
export function isReserved(w,v){return w.hidden.some(p=>same(p,v))}
