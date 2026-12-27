// Two-way reuse on a finite instrument. Collapse only ticks with identical
// complete behaviour, then test isomorphism of the remaining event tables.
// This is independent of the ordinary similarity and shared-scale screens.
import {pathToFileURL} from 'node:url'
import {simulate,space,beats} from '../src/physics.mjs'

const axes=[0,1,2]
const indices=n=>Array.from({length:n},(_,i)=>i)
const permute=xs=>xs.length===0?[[]]:xs.flatMap((x,i)=>
  permute(xs.filter((_,j)=>j!==i)).map(rest=>[x,...rest]))
const permutations=indices(space.length+1).map(n=>permute(indices(n)))
const strides=shape=>[shape[1]*shape[2],shape[2],1]
const grid=shape=>indices(shape[0]).flatMap(x=>indices(shape[1]).flatMap(y=>indices(shape[2]).map(z=>[x,y,z])))
const full=grid([5,5,5])

function value(w,xyz){
  if(!w.history)return 7*simulate(w,[...xyz,0]).result
  let digit=0
  for(const h of beats)digit|=simulate(w,[...xyz,h]).result<<(h+1)
  return digit
}

// Each digit is the three outcomes in the original pulse order. Never sort
// these slices before grouping. Equal counts alone cannot justify a merger.
function compress(w){
  const data=full.map(p=>value(w,p.map(i=>space[i])))
  const groups=axes.map(j=>{
    const slices=space.map(()=>'')
    for(const [i,p] of full.entries())slices[p[j]]+=String(data[i])
    const bins=new Map()
    for(const [i,key] of slices.entries()){
      if(!bins.has(key))bins.set(key,[])
      bins.get(key).push(space[i])
    }
    return [...bins.values()]
  })
  const shape=groups.map(a=>a.length),points=grid(shape)
  const digits=points.map(p=>{
    const [x,y,z]=p.map((k,i)=>groups[i][k][0])
    return data[(x+2)*25+(y+2)*5+z+2]
  })
  return {id:w.id,history:w.history,groups,shape,points,digits,step:strides(shape)}
}

function orientation(q,pulse,inverted){
  const map=indices(8).map(mask=>pulse.reduce((n,k,i)=>n|((mask>>k&1)<<i),0)^(inverted?7:0))
  const digits=q.digits.map(v=>map[v])
  const rows=q.shape.map(n=>indices(n).map(()=>[]))
  for(const [i,p] of q.points.entries())for(const j of axes)rows[j][p[j]].push(digits[i])
  // Sorting within a slice gives a cheap necessary invariant. Preserve the
  // individual ordered cells in digits for the subsequent exact comparison.
  const hist=rows.map(axis=>axis.map(row=>row.sort().join('')))
  const key=hist.map(axis=>axis.slice().sort().join('/')).sort().join('|')
  return {pulse,inverted,digits,hist,key}
}

function profile(w,relabelPulse){
  const q=compress(w), variants=new Map(), seen=new Set()
  let base
  for(const pulse of relabelPulse&&w.history?permutations[3]:[axes]){
    for(const inverted of [false,true]){
      const v=orientation(q,pulse,inverted)
      if(!inverted&&pulse.every((k,i)=>k===i))base=v
      const id=v.digits.join('')
      if(seen.has(id))continue
      seen.add(id)
      if(!variants.has(v.key))variants.set(v.key,[])
      variants.get(v.key).push(v)
    }
  }
  return {...q,variants,base}
}

// Each target axis goes to a separate source axis. Try the two most
// constrained class bijections first. Once both are fixed there can be
// at most one matching third slice, since duplicates were merged.
function bijection(a,b,v,to){
  const options=axes.map(i=>{
    const left=a.base.hist[i],right=v.hist[to[i]]
    if(left.length!==right.length)return []
    return permutations[left.length].filter(p=>p.every((k,j)=>left[j]===right[k]))
  })
  if(options.some(o=>!o.length))return null
  const [x,y,z]=axes.slice().sort((i,j)=>options[i].length-options[j].length)
  const [nx,ny,nz]=[a.shape[x],a.shape[y],a.shape[z]]
  const dx=a.step[x],dy=a.step[y],dz=a.step[z]
  const sx=b.step[to[x]],sy=b.step[to[y]],sz=b.step[to[z]]
  for(const fx of options[x])for(const fy of options[y]){
    const fz=[]
    for(let i=0;i<nz;i++){
      let match=-1
      candidate:for(let k=0;k<nz;k++){
        if(a.base.hist[z][i]!==v.hist[to[z]][k])continue
        for(let u=0;u<nx;u++)for(let t=0;t<ny;t++){
          if(a.digits[dx*u+dy*t+dz*i]!==v.digits[sx*fx[u]+sy*fy[t]+sz*k])continue candidate
        }
        match=k
        break
      }
      if(match<0||fz.includes(match))break
      fz.push(match)
    }
    if(fz.length===nz){
      const images=[]
      images[x]=fx
      images[y]=fy
      images[z]=fz
      return images
    }
  }
  return null
}

const inverse=p=>p.map((_,i)=>p.indexOf(i))
function witness(a,b,to,images,pulse,inverted){
  const coordinates=a.groups.map((groups,i)=>space.map(n=>{
    const k=groups.findIndex(group=>group.includes(n))
    const source=b.groups[to[i]][images[i][k]]
    return source.slice().sort((r,s)=>Math.abs(r)-Math.abs(s)||s-r)[0]
  }))
  return {target:a.id,source:b.id,sourceStatic:!b.history,to:to.slice(),coordinates,
    pulse:pulse.map(i=>beats[i]),inverted}
}

export function applyQuotient(mapping,p){
  const q=[]
  for(const i of axes)q[mapping.to[i]]=mapping.coordinates[i][p[i]+2]
  q[3]=mapping.sourceStatic?0:mapping.pulse[p[3]+1]
  return q
}

function compare(a,b,variants){
  for(const v of variants)for(const to of permutations[3]){
    const images=bijection(a,b,v,to)
    if(!images)continue
    const back=inverse(to)
    return {
      left:a.id,right:b.id,leftClasses:a.groups,rightClasses:b.groups,
      forward:witness(a,b,to,images,v.pulse,v.inverted),
      reverse:witness(b,a,back,back.map(j=>inverse(images[j])),inverse(v.pulse),v.inverted)
    }
  }
  return null
}

export function quotient(worlds,{relabelPulse=true}={}){
  if(new Set(worlds.map(w=>w.id)).size!==worlds.length)throw Error('Duplicate register identifier')
  const items=worlds.map(w=>profile(w,relabelPulse))
  let candidates=0
  const matches=[]
  for(let i=0;i<items.length;i++)for(let j=0;j<i;j++){
    const a=items[j],b=items[i],variants=b.variants.get(a.base.key)
    if(!variants)continue
    candidates++
    const match=compare(a,b,variants)
    if(match)matches.push(match)
  }
  return {worlds:items.length,pairs:items.length*(items.length-1)/2,
    relabelPulse,candidates,matches}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {books}=await import('./books.mjs')
  const {register}=await import('./history.mjs')
  const extended=quotient([...books,...register])
  console.log(JSON.stringify({active:quotient(books),extended},null,2))
}
