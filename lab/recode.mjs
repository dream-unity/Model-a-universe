// Offline exact test for recycling an earlier solution through a coarser
// instrument. The directed question is target(p) = source(recode(p)) XOR bit.
// Input signs apply before the shared classifier. Output-axis signs apply
// after its levels have been selected and permuted. The pulse never moves.
import {pathToFileURL} from 'node:url'
import {simulate,space,beats,domain,distance,isReserved} from '../src/physics.mjs'

const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const signs=Array.from({length:8},(_,n)=>[0,1,2].map(i=>n>>i&1?-1:1))
const offset=([x,y,z])=>(x+2)*25+(y+2)*5+z+2
const axes=[0,1,2]

function subsets(values,n) {
  if(n===0)return [[]]
  return values.flatMap((v,i)=>subsets(values.slice(i+1),n-1).map(rest=>[v,...rest]))
}
function triples(values){
  return values.flatMap(x=>values.flatMap(y=>values.map(z=>[x,y,z])))
}
const positions=triples(space)
const mask=cuts=>cuts.reduce((m,x)=>m|1<<(x+2),0)
const reflect=x=>-1-x
const magnitude=values=>values.reduce((a,n)=>a+Math.abs(n),0)

// Exactly k distinct values. Each cut names the final tick of a bin.
// Every onto monotone classifier is determined by its cuts and levels.
function shapes(k){
  const target=[],source=[]
  for(const before of signs)for(const cuts of subsets(space.slice(0,-1),k-1)){
    const reps=triples([-2,...cuts.map(x=>x+1)])
    const borders=before.map(s=>mask(s>0?cuts:cuts.map(reflect)))
    const indices=Uint8Array.from(reps,p=>offset(p.map((v,j)=>before[j]*v)))
    target.push({borders,indices,cuts,before})
  }
  const levels=subsets(space,k).sort((a,b)=>magnitude(a)-magnitude(b))
  for(const values of levels){
    const samples=triples(values)
    for(const order of permutations)for(const after of signs){
      const indices=Uint8Array.from(samples,p=>offset(order.map((axis,j)=>after[j]*p[axis])))
      source.push({indices,values,order,after})
    }
  }
  return {k,target,source}
}
const sets=[shapes(2),shapes(3)]

export function applyRecode(mapping,p) {
  const {before,cuts,values,order,after}=mapping
  const result=order.map((axis,j)=>{
    const x=before[axis]*p[axis]
    const bin=cuts.reduce((n,b)=>n+Number(x>b),0)
    return after[j]*values[bin]||0
  })
  return [...result,p[3]]
}

// One byte per position, lower three bits in the original pulse order.
// A static law is extended constantly through time, in either role.
function table(w){
  return Uint8Array.from(positions,p=>{
    if(!w.history)return 7*simulate(w,[...p,0]).result
    let v=0
    for(const h of beats)v|=simulate(w,[...p,h]).result<<(h+1)
    return v
  })
}
function transitions(data){
  // Omitting an adjacent boundary is possible exactly when every pair of
  // readings across it agrees for all other coordinates and all pulses.
  return axes.map(j=>{
    let out=0
    for(let i=0;i<positions.length;i++){
      const x=positions[i][j]
      if(x<2&&data[i]!==data[i+[25,5,1][j]])out|=1<<(x+2)
    }
    return out
  })
}
// An arbitrary one-axis input recoding can merge distinguishable slices,
// but can never manufacture a new one. Compare counts up to axis order.
function sliceCounts(data){
  return axes.map(j=>{
    const labels=space.map(()=>'')
    for(const [i,p] of positions.entries())labels[p[j]+2]+=String(data[i])
    return new Set(labels).size
  })
}
function collect(index,data,t){
  // Orient the pattern by its first bit. One octal digit per cell keeps
  // the whole truth table, so no probabilistic fingerprint is involved.
  const inverse=data[t.indices[0]]&1
  const flip=inverse?7:0
  let key=''
  for(const i of t.indices)key+=String(data[i]^flip)
  const known=index.get(key)
  if(known)known.count++
  else index.set(key,{t,inverse,count:1})
}
function analyse(w){
  const data=table(w)
  const required=transitions(data)
  const bySize=sets.map(({target,source})=>{
    const patterns=new Map(),imports=new Map()
    let allowed=0
    for(const t of target){
      if(required.some((b,j)=>b&~t.borders[j]))continue
      collect(patterns,data,t)
      allowed++
    }
    for(const t of source)collect(imports,data,t)
    return {patterns,imports,allowed}
  })
  const boundaries=required.map(m=>space.slice(0,-1).filter(x=>m>>(x+2)&1))
  return {id:w.id,w,bySize,boundaries,slices:sliceCounts(data)}
}
function compare(target,source){
  const matches=[]
  for(const [i,{k}] of sets.entries()){
    const {patterns}=target.bySize[i], {imports}=source.bySize[i]
    let count=0,example
    for(const [key,a] of patterns){
      const b=imports.get(key)
      if(!b)continue
      count+=a.count*b.count
      if(!example){
        const {cuts,before}=a.t, {values,order,after}=b.t
        example={cuts:[...cuts],before:[...before],values:[...values],
          order:[...order],after:[...after],inverted:a.inverse!==b.inverse}
      }
    }
    if(count)matches.push({classes:k,count,example})
  }
  return {target:target.id,source:source.id,matches}
}

// Look for a public one-axis distinction that the source law needs on its
// own instrument and that this exact classifier erases. Only use an input
// accepted by both instruments. The source is also tested after recoding.
function contrast(target,source,mapping){
  const blocked=(w,v)=>w.hidden&&isReserved(w,v)
  let example=null,best=Infinity
  const grouped=new Map()
  for(const p of domain({history:target.history&&source.history})){
    const q=applyRecode(mapping,p)
    if(blocked(target,p)||blocked(source,p)||blocked(source,q))continue
    const key=simulate(target,p).result
    if(!grouped.has(key))grouped.set(key,[])
    const current=simulate(source,p).result
    for(const [v,u,previous] of grouped.get(key)){
      if(previous===current||distance(v,p)!==1)continue
      // Prefer a literal merger of inputs. If it needs a protected site,
      // two different public imports with the same verdict suffice.
      const weight=100*distance(u,q)+magnitude(v)+magnitude(p)
      if(weight>=best)continue
      best=weight
      const after=[simulate(source,u).result,simulate(source,q).result]
      example={
        before:[v,p],sourceBefore:[previous,current],targetBefore:[key,key],
        recoded:[u,q],sourceAfter:after,imported:after.map(b=>b^Number(mapping.inverted)),
        checkedReservations:Array.isArray(target.hidden)&&Array.isArray(source.hidden)
      }
    }
    grouped.get(key).push([p,q,current])
  }
  return example
}

export function recode(current,history=[]){
  const worlds=[...current,...history]
  const active=new Set(current.map(w=>w.id))
  if(new Set(worlds.map(w=>w.id)).size!==worlds.length)throw Error('Duplicate register identifier')
  const profiles=worlds.map(analyse)
  const pairs=[],matches=[],sources=new Map(worlds.map(w=>[w.id,new Set()]))
  for(const a of profiles)for(const b of profiles){
    if(a===b)continue
    const entry=compare(a,b)
    pairs.push(entry)
    if(entry.matches.length){
      matches.push(entry)
      sources.get(a.id).add(b.id)
      entry.targetSlices=a.slices
      entry.sourceSlices=b.slices
      if(active.has(a.id))for(const m of entry.matches)m.contrast=contrast(a.w,b.w,m.example)
    }
  }
  for(const r of matches)r.reverseFound=sources.get(r.source).has(r.target)
  return {
    current:current.length,history:history.length,
    unordered:pairs.length/2,directed:pairs.length,
    testsPerDirection:sets.map(({k,target,source})=>({classes:k,settings:2*target.length*source.length})),
    profiles:profiles.map(w=>({id:w.id,boundaries:w.boundaries,slices:w.slices,
      eligible:w.bySize.map(({allowed})=>allowed)})),
    matches,
    activeMatches:matches.filter(m=>active.has(m.target)),
    pairs
  }
}

// Concise author command. Supply prepared active worlds to exclude their
// protected assessment sites from the illustrative controls.
export function recodeSummary(current,history=[]){
  const {pairs,profiles,matches,...report}=recode(current,history)
  const earlier=new Map(history.map(w=>[w.id,[]]))
  for(const m of matches)earlier.get(m.target)?.push(m.source)
  return {...report,exactDirections:matches.length,
    historicalTargets:Object.fromEntries([...earlier].filter(([,ids])=>ids.length)),
    interpretation:'A transfer may be a one-way special case. Inspect both mechanisms and the distinguishing controls before any admission decision.'}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {books}=await import('./books.mjs')
  const {register}=await import('./history.mjs')
  const {prepare}=await import('./setup.mjs')
  const mode=process.argv[2]
  if(mode&&!['--pairs','--profiles'].includes(mode))throw Error('Use --pairs or --profiles')
  const current=books.map(prepare)
  const selected=mode?recode(current,register)[mode.slice(2)]:recodeSummary(current,register)
  console.log(JSON.stringify(selected,null,2))
}
