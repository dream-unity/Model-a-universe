// Check the controls printed in the review, including the direction in
// which each solution fails. The brute force loop does not use packed bits,
// symmetry pruning or the transform table from the admission screen.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog} from '../src/catalog.mjs'
import {register} from '../lab/history.mjs'
import {domain,distance,isReserved} from '../src/physics.mjs'
import {screen} from '../lab/similarity.mjs'

const doc=readFileSync(new URL('../docs/close-matches.md',import.meta.url),'utf8')
const rows=doc.split('\n').filter(s=>s.startsWith('| u')||s.startsWith('| B11 / ')).map(s=>
  s.replaceAll('−','-').split('|').slice(1,-1).map(s=>s.trim()))
const names=new Map([...catalog,...register].map(w=>[w.id.replace('retired-',''),w]))
const points=domain({history:true})
const all=screen(catalog,register)
const realPoint=(w,p)=>[...p.slice(0,3),w.history?p[3]:0]
const run=(w,p)=>Number(w.rule(...realPoint(w,p))[0])
function reportPair(left,right){
  const id=w=>names.get(w).id
  return all.pairs.find(p=>p.left===id(left)&&p.right===id(right)||
    p.left===id(right)&&p.right===id(left))??screen([names.get(left),names.get(right)]).pairs[0]
}
function translate(text,p){
  const [x,y,z,h]=p
  const keys={x,y,z,h,'R(h)':[0,1,-1][h+1],'S(h)':[-1,1,0][h+1]}
  const v=text.slice(text.indexOf('(')+1,-1).split(',').map(k=>
    k.startsWith('-')?-keys[k.slice(1)]||0:keys[k])
  if(v.length===3)v.push(0)
  assert.ok(v.length===4&&v.every(Number.isInteger))
  return v
}
test('§12 • every printed comparison works through publicly available changes of one input',()=>{
  assert.equal(rows.length,39)
  const listed=new Set(rows.map(r=>r[0]))
  for(const pair of all.pairs)if(pair.right.startsWith('u')&&pair.phi>=.59)
    assert.ok(listed.has(pair.left+' / '+pair.right)||listed.has(pair.right+' / '+pair.left),pair.left+' '+pair.right)
  for(const [pair,map,phi,delta,...experiments] of rows){
    const [a,b]=pair.split(' / '),w=names.get(a),z=names.get(b)
    const r=reportPair(a,b)
    assert.equal(r.phi,+phi,pair)
    assert.equal(r.misses,+delta,pair)
    const flip=Number(map.startsWith('flip'))
    assert.equal(points.filter(v=>run(w,v)!==(run(z,translate(map,v))^flip)).length,+delta,pair)
    let previous,prior
    assert.equal(experiments.length,3)
    for(const [i,control] of experiments.entries()){
      const [triple,observations]=control.split(' ')
      const v=triple.slice(1,-1).split(',').map(Number)
      if(v.length===3)v.push(0)
      const u=translate(map,v)
      if(w.hidden)assert.ok(!isReserved(w,realPoint(w,v)),pair+' first '+v)
      if(z.hidden)assert.ok(!isReserved(z,realPoint(z,u)),pair+' second '+u)
      const actual=[run(w,v),run(z,u)^flip]
      assert.equal(actual.join(''),observations,pair+' '+v)
      if(i){
        assert.equal(distance(previous,v),1,pair)
        assert.notEqual(actual[i-1],prior[i-1],pair)
        assert.equal(actual[2-i],prior[2-i],pair)
      }
      previous=v
      prior=actual
    }
  }
})

const cube=new Map([...names].map(([n,w])=>[n,points.map(p=>run(w,p))]))
const permutations=[]
for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a!==b)permutations.push([a,b,3-a-b])
const mappings=[]
for(const [a,b,c] of permutations)for(const X of [-1,1])for(const Y of [-1,1])
  for(const Z of [-1,1])for(const T of permutations){
    mappings.push(points.map(p=>75*(2+X*p[a])+15*(2+Y*p[b])+3*(2+Z*p[c])+T[p[3]+1]))
  }
function brute(a,b){
  const p=cube.get(a),q=cube.get(b),N=p.length
  const m=p.reduce((s,n)=>s+n,0),n=q.reduce((s,n)=>s+n,0)
  let errors=N,best=0
  for(const permutation of mappings){
    let joint=0,diff=0
    for(let i=0;i<N;i++){
      const u=p[i],v=q[permutation[i]]
      joint+=u*v
      diff+=Number(u!==v)
    }
    errors=Math.min(errors,diff,N-diff)
    best=Math.max(best,Math.abs(N*joint-m*n)/Math.sqrt(m*n*(N-m)*(N-n)))
  }
  return [errors,+best.toFixed(4)]
}
test('§12 • direct enumeration reproduces the close comparisons in both directions',()=>{
  assert.equal(mappings.length,288)
  const pairs=[...rows.map(r=>r[0].split(' / ')),['u40','H2']]
  for(const [a,b] of pairs){
    const ref=reportPair(a,b)
    assert.deepEqual(brute(a,b),[ref.misses,ref.phi],a+' → '+b)
    assert.deepEqual(brute(b,a),[ref.misses,ref.phi],b+' → '+a)
  }
})
