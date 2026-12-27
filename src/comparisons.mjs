// Produce explicit witnesses using ONLY retained recordings. The same
// routines can construct a proposed investigation from a player's model.
// Position, time and channel identities are significant, user terminology is not.
import {key,shifted,same,distance,beats,space} from './physics.mjs'
const differing=(a,b)=>a.outcome.result!==b.outcome.result
const stillSealed=(a,b)=>a.outcome.guard===1&&b.outcome.guard===1
const triple=(a,b,c)=>[a.v,b.v,c.v]
export function related(w,obs){
  if(!obs.length)return null
  const table=new Map(obs.map(e=>[key(e.v),e]))
  function changed(e,axis,predicate=differing){
    for(const x of axis===3?beats:space){
      if(e.v[axis]===x)continue
      const b=table.get(key(shifted(e.v,axis,x)))
      if(b&&predicate(e,b))return b
    }
    return null
  }
  const step=(a,check)=>changed(a,0,check)||changed(a,1,check)||changed(a,2,check)
  if(w.level===1){
    const b=obs.find(e=>differing(e,obs[0]))
    return b?[obs[0].v,b.v]:null
  }
  if(w.level===2){
    for(const a of obs){
      const b=step(a)
      if(!b)continue
      const c=obs.find(e=>!differing(a,e)&&distance(e.v,a.v)>=2)
      if(c)return triple(a,b,c)
    }
  }
  if(w.level===3){
    // Both readings must fit the earlier control, before the single edit.
    for(const b of obs){
      if(b.kind!=='reveal'||!b.control)continue
      const a=table.get(key(b.control))
      if(a&&distance(a.v,b.v)===1&&differing(a,b))return [a.v,b.v]
    }
  }
  if(w.level===4){
    // A common anchor with one distinguishable change in each modality.
    for(const a of obs){
      const b=changed(a,3)
      if(!b)continue
      const c=step(a)
      if(c)return triple(a,b,c)
    }
  }
  if(w.level===5){
    // Transfer a hidden condition to a second position. Repeat the same
    // preparation change and establish that the contrast, not just a bit, recurs.
    const effects=new Map()
    for(const a of obs)for(const h of beats){
      if(h===a.v[3])continue
      const b=table.get(key(shifted(a.v,3,h)))
      if(!b||!differing(a,b))continue
      const k=[a.v[3],h,a.outcome.result].join('/')
      const prior=effects.get(k)??[]
      for(const [p,q] of prior)if(distance(p,a.v)>=2)return [p,q,a.v,b.v]
      prior.push([a.v,b.v])
      effects.set(k,prior)
    }
  }
  if(w.level===6){
    // Find a pairing across a spatial transformation and a changed past.
    // Replacing that past alone must destroy the pairing at the original site.
    for(const a of obs)for(const h of beats){
      if(a.v[3]===h)continue
      const b=table.get(key(shifted(a.v,3,h)))
      if(!b||!differing(a,b))continue
      const c=obs.find(e=>e.v[3]===h&&!same(e.v,b.v)&&!differing(a,e))
      if(c)return triple(a,b,c)
    }
  }
  if(w.level===7){
    for(const a of obs){
      if(a.v[3]!==0)continue
      const b=changed(a,3)
      if(b)return [a.v,b.v]
    }
  }
  if(w.shield){
    // Show two independent uses of one control, with matching counterparts.
    const open=(a,b)=>!differing(a,b)&&a.outcome.guard!==b.outcome.guard
    const event=(a,b)=>differing(a,b)&&stillSealed(a,b)
    let pulse=null
    for(let i=0;i<4;i++){
      let separate=null,protect=null
      for(const a of obs){
        if(!separate){
          const b=changed(a,i,open)
          if(b)separate=[a.v,b.v]
        }
        if(!protect){
          const b=changed(a,i,event)
          if(b)protect=[a.v,b.v]
        }
        if(w.level===10&&!pulse){
          const b=changed(a,3)
          if(b)pulse=[a.v,b.v]
        }
        if(separate&&protect&&(w.level===8||pulse))return [...separate,...protect,...(pulse||[])]
      }
    }
  }
  return null
}
