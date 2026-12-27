// Construct a challenge whose two legal orders can reach the very same
// endpoint, but one crosses an open rim. No search takes place during play.
import {simulate,domain,key,shifted,space,beats,routeOptions,achieves} from '../src/physics.mjs'
const levels=i=>i===3?beats:space
export function protectRoute(w,base,points){
  const occupied=new Set([base.opening,...base.training.flat(),...base.withheld.flat(),...base.forecast].map(key))
  const values=new Map(domain(w).map(v=>[key(v),simulate(w,v)]))
  const read=v=>values.get(key(v))
  const candidates=[]
  for(const v of points){
    const initial=read(v)
    if(!initial.guard||occupied.has(key(v)))continue
    for(let a=0;a<3;a++)for(let b=a+1;b<=3;b++){
      const plane=levels(a).flatMap(i=>levels(b).map(j=>shifted(shifted(v,a,i),b,j)))
      if(plane.some(p=>occupied.has(key(p))))continue
      const task={from:v,axis:a,turn:b,target:1-initial.result}
      const options=routeOptions(task)
      const safe=options.filter(r=>achieves(w,task,r.to,read,r.via))
      if(safe.length<2)continue
      const good=new Set(safe.map(r=>key(r.to)))
      const order=options.filter(r=>good.has(key(r.to))&&!read(r.via).guard)
      if(!order.length)continue
      const trap=options.some(r=>read(r.to).result===task.target&&!read(r.to).guard)
      if(!trap)continue
      const fromEither=safe.some(r=>r.via[a]!==v[a])&&safe.some(r=>r.via[b]!==v[b])
      const distant=plane.every(p=>p.slice(0,3).some(n=>n!==0))
      const merit=Number(fromEither)*12+Number(distant)*8+Math.min(order.length,4)+Number(b===3)*2
      candidates.push({merit,task,plane})
    }
  }
  if(!candidates.length)throw Error(w.id+' cannot separate path safety from destination safety')
  const {task,plane}=candidates.sort((a,b)=>b.merit-a.merit)[0]
  return {...base,goal:task,hidden:[...plane,...base.withheld.flat(),...base.forecast]}
}
