// Find independent training and challenge witnesses before admitting a law.
// Nothing here runs in the player or picks tests in response to a submission.
import {protectRoute} from './routes.mjs'
import {simulate, witnesses, domain, key, same, lane, achieves, distance, space} from '../src/physics.mjs'
export function randomFor(n){
  return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
export function shuffle(a,random){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
export function design(w){
  const seed=Number(w.id.slice(1))
  const rng=randomFor(1931+seed*109)
  const points=shuffle([...domain(w)],rng)
  const primary=v=>simulate(w,v).result
  const required=(n,msg)=>{if(!n)throw Error(w.id+': '+msg);return n}
  const isolated=Array.from({length:w.history?4:3},(_,i)=>shuffle(witnesses(w,i),rng))
  for(const [i,pairs] of isolated.entries())required(pairs.length>=2,'too little independent evidence along '+i)
  const hidden=[],saved=new Set()
  const free=v=>!saved.has(key(v))
  const reserve=(...ps)=>{for(const p of ps){if(free(p)){hidden.push(p);saved.add(key(p))}}}
  const occupied=new Set()
  const viable=points.filter(v=>primary(v)===1&&v.slice(0,3).some(Boolean))
  // The first event is simple enough to reconstruct by hand.
  const opening=w.id==='u01'?[1,1,0,0]:required(viable.sort((a,b)=>Number(b[3]===0)-Number(a[3]===0))[0],'no opening')
  const protect=(...ps)=>ps.forEach(v=>occupied.add(key(v)))
  protect(opening)
  const allowed=v=>!occupied.has(key(v))
  const plans=[]
  for(const v of points){
    if(!allowed(v)||w.shield&&!simulate(w,v).guard)continue
    for(let axis=0;axis<(w.history?4:3);axis++){
      if(w.level===7&&axis!==3)continue
      const task={from:v,axis,target:1-primary(v)}
      const variants=lane(task)
      if(!variants.every(allowed))continue
      const n=variants.filter(p=>achieves(w,task,p)).length
      if(n>0&&n<variants.length-1){
        const trade=w.shield&&variants.some(p=>primary(p)===task.target&&!simulate(w,p).guard)
        plans.push({task,merit:(trade?5:0)+(n>=2?2:0)+(axis!==3?1:0)})
      }
    }
  }
  if(!plans.length){
    for(const v of points)for(let axis=0;axis<3;axis++){
      const task={from:v,axis,target:1-primary(v)}
      if(lane(task).every(allowed)&&lane(task).some(p=>achieves(w,task,p)))plans.push({task,merit:0})
    }
  }
  const goal=required(plans.sort((a,b)=>b.merit-a.merit)[0],'no achievable intervention').task
  reserve(...lane(goal))
  const withheld=[]
  for(const pairs of isolated){
    const pair=required(pairs.find(p=>p.every(v=>allowed(v)&&free(v))),'no independent withheld pair')
    withheld.push(pair)
    reserve(...pair)
  }
  // The explicit forecast is chosen independently of the truth variation.
  // Players cannot succeed merely by predicting a reversal on every pair.
  let forecast
  const axes=shuffle(isolated.map((_,i)=>i),rng)
  for(const v of points){
    if(!allowed(v)||!free(v))continue
    const b=points.find(p=>allowed(p)&&free(p)&&distance(v,p)===1&&v[axes[0]]!==p[axes[0]]&&
      (primary(p)!==primary(v))===(seed%3!==0))
    if(b){forecast=[v,b];break}
  }
  required(forecast,'forecast')
  reserve(...forecast)
  const training=isolated.map(pairs=>required(pairs.find(pair=>pair.every(free)),'no learning example'))
  const base={opening,goal,forecast,hidden,training,withheld}
  return w.level===10&&w.version>=2?protectRoute(w,base,points):base
}
