// The primary event alone has to survive scrutiny. New guards, decoration,
// labels, experimental order, presentation differences or dead state cannot
// rescue a copied law. A missing historical channel is lifted across all H.
import {domain,simulate,isReserved} from '../src/physics.mjs'
const points=domain({history:true}),n=points.length
const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const transforms=[]
const index=([x,y,z,h])=>(((x+2)*5+y+2)*5+z+2)*3+h+1
for(const perm of permutations)for(let signs=0;signs<8;signs++)for(const t of permutations){
  const apply=v=>[...perm.map((i,j)=>v[i]*((signs>>j)&1?-1:1)||0),t[v[3]+1]-1]
  const label=perm.map((k,i)=>(signs>>i&1?'-':'')+'XYZ'[k]).join(' ')+', H '+t.map(q=>q-1).join('/')
  transforms.push({indices:Uint16Array.from(points,v=>index(apply(v))),label,apply})
}
const words=Math.ceil(n/32)
function pack(vals,indices){
  const bits=new Uint32Array(words)
  for(let i=0;i<n;i++)bits[i>>5]|=vals[indices[i]]<<(i%32)
  return bits
}
function count(v){
  v-=v>>>1&0x55555555
  v=(v&0x33333333)+(v>>>2&0x33333333)
  return ((v+(v>>>4)&0x0f0f0f0f)*0x01010101)>>>24
}
function diff(a,b){
  let k=0
  for(let i=0;i<a.length;i++)k+=count(a[i]^b[i])
  return k
}
function axisFingerprint(vals,inverse=false){
  // A necessary invariant under arbitrary re-labelling of individual ticks.
  // Retain row degrees in each dimension and the distribution of co-occurrence.
  const axes=[0,1,2,3].map(i=>{
    const groups=Array.from({length:i===3?3:5},()=>[])
    for(let j=0;j<n;j++)groups[points[j][i]+(i===3?1:2)].push(vals[j]^Number(inverse))
    const sums=groups.map(line=>line.reduce((s,v)=>s+v,0)).sort((a,b)=>a-b)
    const pairs=[]
    for(let j=0;j<groups.length;j++)for(let k=0;k<j;k++){
      pairs.push(groups[j].reduce((s,v,l)=>s+(v&groups[k][l]),0))
    }
    return sums.join('/')+':'+pairs.sort((a,b)=>a-b).join('/')
  })
  return axes.sort().join('|')
}
function fingerprint(w){
  const values=Uint8Array.from(points,p=>simulate(w,w.history?p:[...p.slice(0,3),0]).result)
  const mass=values.reduce((a,b)=>a+b,0)
  if(!mass||mass===n)throw Error(w.id+' has no effect contrast')
  // Deduplicate symmetries of a candidate before all-pairs comparisons.
  const seen=new Map()
  for(const transform of transforms){
    const bits=pack(values,transform.indices),k=bits.join(',')
    if(!seen.has(k))seen.set(k,{bits,transform})
  }
  return {w,values,mass,bits:pack(values,transforms[0].indices),rotations:[...seen.values()],
    invariant:[axisFingerprint(values),axisFingerprint(values,true)].sort()[0]}
}
export function compare(a,b){
  let best=Infinity,chosen=null,inverted=false,correlation=0
  const denom=Math.sqrt(a.mass*(n-a.mass)*b.mass*(n-b.mass))
  for(const {bits,transform} of b.rotations){
    const d=diff(a.bits,bits)
    const miss=Math.min(d,n-d)
    const phi=Math.abs(((a.mass+b.mass-d)*n/2-a.mass*b.mass)/denom)
    if(miss<best){best=miss;chosen=transform;inverted=d>n-d}
    correlation=Math.max(correlation,phi)
  }
  // The minimal domains of two candidate laws need not have the same shape.
  // A match of the coarse non-monotone invariant is sent for manual review.
  const invariant=a.invariant===b.invariant
  return {left:a.w.id,right:b.w.id,misses:best,phi:+correlation.toFixed(4),inverted,transform:chosen.label,
    status:!best?'duplicate':invariant?'quarantine':'distinct'}
}
function counterexample(a,b,match){
  const t=transforms.find(t=>t.label===match.transform)
  let any
  for(const [i,v] of points.entries()){
    const actual=a.values[i],imported=b.values[t.indices[i]]^Number(match.inverted)
    if(actual===imported)continue
    const point=a.w.history?v:[...v.slice(0,3),0]
    const other=t.apply(v)
    if(!b.w.history)other[3]=0
    const evidence={point,other,actual,imported}
    any??=evidence
    if((!a.w.hidden||!isReserved(a.w,point))&&(!b.w.hidden||!isReserved(b.w,other)))return evidence
  }
  return any
}
export function screen(current,old=[]){
  const items=[...current,...old].map(fingerprint),pairs=[],nearest={},uncertain=[]
  const ids=new Set()
  for(let i=0;i<items.length;i++){
    const a=items[i]
    if(ids.has(a.w.id))throw Error('Duplicate identifier '+a.w.id)
    ids.add(a.w.id)
    if(i>=current.length)continue
    for(let j=i+1;j<items.length;j++){
      const b=items[j],r=compare(a,b)
      pairs.push(r)
      if(r.status!=='distinct')uncertain.push(r)
      for(const [x,y] of (j<current.length?[[a,b],[b,a]]:[[a,b]])){
        const prev=nearest[x.w.id]
        const better=!prev||r.phi>prev.phi||r.phi===prev.phi&&r.misses<prev.misses
        if(better){
          const c=x===a?r:compare(x,y)
          nearest[x.w.id]={...c,difference:counterexample(x,y,c)}
        }
      }
    }
  }
  const total=current.length*(current.length-1)/2
  return {pairs,nearest,uncertain,total,current:current.length,earlier:pairs.length-total,orientations:transforms.length}
}
