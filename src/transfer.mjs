// Translate a player's own construction, then test an argument about it.
// A universal claim is always qualified by its explicit finite domain.
import {compile,describe,signs,inputs} from './model.mjs'
import {domain,simulate,outcomeEqual,isReserved,distance} from './physics.mjs'
import {observations} from './inquiry.mjs'

export function notation(p){
  const steps=[]
  const name=id=>inputs.includes(id)?id.toUpperCase():describe(p,id)
  for(const row of p.rows){
    const a=name(row.a),b=name(row.b),op=row.op
    const special={
      take:a,abs:'|'+a+'|',neg:'−('+a+')',sign:'sgn('+a+')',sq:'('+a+')²',not:'¬('+a+')',zero:a+' = 0',nz:a+' ≠ 0',
      even:a+' mod 2 = 0',min:'min('+a+', '+b+')',max:'max('+a+', '+b+')',gap:'|'+a+' − '+b+'|',
      if:'['+a+' ≠ 0] × '+b,rem:'|'+a+'| mod |'+b+'|'
    }
    steps.push({name:name(row.id),expression:special[op]??(a+' '+signs[op]+' '+b),used:row.id===p.out||row.id===p.guard})
  }
  return steps
}
export function transforms(w){
  const list=[['flipX','Reverse X'],['flipY','Reverse Y'],['flipZ','Reverse Z'],['swapXY','Exchange X and Y'],
    ['swapYZ','Exchange Y and Z'],['swapXZ','Exchange X and Z'],['cycle','Cycle X, Y, Z'],['cutX','Remove X'],['cutY','Remove Y'],['cutZ','Remove Z']]
  if(w.history)list.push(['flipH','Reverse H'],['cutH','Remove H'])
  return list
}
export function transform([x,y,z,h],move){
  const result={
    flipX:[-x,y,z,h],flipY:[x,-y,z,h],flipZ:[x,y,-z,h],flipH:[x,y,z,-h],
    swapXY:[y,x,z,h],swapYZ:[x,z,y,h],swapXZ:[z,y,x,h],cycle:[z,x,y,h],
    cutX:[0,y,z,h],cutY:[x,0,z,h],cutZ:[x,y,0,h],cutH:[x,y,z,0]
  }[move]
  if(!result)throw Error('Choose a transformation.')
  return result.map(n=>n||0)
}
export function checkClaim(w,d,sequence,flip=false){
  const run=compile(d.model,w).run
  const audit=points=>{
    let count=0,first=null,changed=0
    for(const v of points){
      const q=sequence.reduce(transform,v)
      if(q.some((x,i)=>x!==v[i]))changed++
      const a=run(v),b=run(q)
      const same=flip?a.result!==b.result:a.result===b.result
      if(same)count++
      else first??={v,q,a,b}
    }
    return {total:points.length,count,changed,first}
  }
  return {sequence,flip,subset:audit(observations(d).map(e=>e.v)),full:audit(domain(w))}
}

// Review two archived discoveries. Look at recordings first. Only after
// two successful submissions may the fieldbook construct a new public
// counterexample, using those frozen models to propose a placement.
export function comparison(a,b,catalog){
  const source=a.submission?.answers||a.draft
  const target=b.submission?.answers||b.draft
  const w=catalog.find(x=>x.id===b.worldId&&x.version===b.version)
  if(!source?.model||!target?.events||!w||a.id===b.id)return {reason:'Choose two investigations with recorded evidence.'}
  const model=compile(source.model,{...w,shield:false})
  if(!model.valid)return {reason:'The first model needs a missing input or an unfinished step. Try the other direction.'}
  const disagrees=(v,outcome)=>{
    const p=model.run(v)
    return p.result!=null&&p.result!==outcome.result
  }
  for(const e of observations(target))if(!isReserved(w,e.v)&&disagrees(e.v,e.outcome))
    return {v:e.v.slice(),outcome:e.outcome,recorded:true}
  if(a.reviewOnly&&b.reviewOnly&&a.verdict?.result===1&&b.verdict?.result===1&&
    a.submission?.answers&&b.submission?.answers&&target.model){
    const second=compile(target.model,w)
    const legal=domain(w).filter(v=>!isReserved(w,v))
    // Minimise changes from the opening. Avoid already reserved placements
    // even if the two completed models would disagree there.
    legal.sort((x,y)=>distance(x,w.opening)-distance(y,w.opening))
    for(const v of legal){
      const expected=second.run(v)
      if(expected.result==null||!disagrees(v,expected))continue
      const outcome=simulate(w,v)
      if(outcome.result===expected.result)return {v:v.slice(),outcome,recorded:false}
    }
    return {reason:'No different event was predicted on a comparable public placement. That does not prove the two worlds are the same.'}
  }
  return {reason:'These recordings give no directly comparable disagreement.'}
}
