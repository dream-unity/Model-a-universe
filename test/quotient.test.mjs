import test from 'node:test'
import assert from 'node:assert/strict'
import {quotient,applyQuotient} from '../lab/quotient.mjs'
import {books} from '../lab/books.mjs'
import {register} from '../lab/history.mjs'
import {domain,simulate} from '../src/physics.mjs'

const lookup=id=>[...books,...register].find(w=>w.id===id)
const at=(w,p)=>simulate(w,w.history?p:[...p.slice(0,3),0]).result
const all=domain({history:true})

function verify(a,b){
  const report=quotient([a,b])
  assert.equal(report.pairs,1)
  assert.equal(report.candidates,1)
  assert.equal(report.matches.length,1)
  const [match]=report.matches
  for(const [target,source,mapping] of [[a,b,match.forward],[b,a,match.reverse]]){
    assert.equal(mapping.target,target.id)
    assert.equal(mapping.source,source.id)
    assert.deepEqual(mapping.to.slice().sort(),[0,1,2])
    assert.deepEqual(mapping.pulse.slice().sort((l,r)=>l-r),[-1,0,1])
    for(const p of all){
      const q=applyQuotient(mapping,p)
      assert.equal(at(target,p),simulate(source,q).result^Number(mapping.inverted),target.id+' at '+p)
    }
  }
  return match
}

test('§12 • every active pair survives the two-way classification screen',()=>{
  const check=quotient(books)
  assert.equal(check.pairs,books.length*(books.length-1)/2)
  assert.deepEqual(check.matches,[])
})

test('§12 • original u07 and u01 share a test for a forbidden class',()=>{
  const missing=lookup('retired-B11'),inner=lookup('retired-B9')
  const pair=verify(missing,inner)
  assert.ok(pair.forward.inverted)
  assert.ok(pair.reverse.inverted)
  assert.deepEqual(pair.leftClasses.map(a=>a.length),[2,2,2])
  for(const p of domain(missing)){
    const xyz=p.slice(0,3)
    const moveHole=xyz.map(n=>n===0?2:0)
    const moveWall=xyz.map(n=>Math.abs(n)===2?0:1)
    assert.equal(at(missing,p),1-at(inner,[...moveHole,0]))
    assert.equal(at(inner,p),1-at(missing,[...moveWall,0]))
  }
  assert.deepEqual(quotient([missing,lookup('u07')]).matches,[])
})

test('§12 • original u21 and u18 share an order comparison after separate axis changes',()=>{
  const larger=lookup('u18'),fit=lookup('retired-B10')
  const pair=verify(larger,fit)
  assert.ok(!pair.forward.inverted)
  assert.deepEqual(pair.leftClasses.map(a=>a.length),[3,3,3])
  for(const p of domain(larger)){
    const [a,b,c]=p.map(Math.abs)
    assert.equal(at(larger,p),at(fit,[2-b,a===0?0:3-a,2-c,0]))
    assert.equal(at(fit,p),at(larger,[b===0?0:3-b,2-a,2-c,0]))
  }
  assert.deepEqual(quotient([larger,lookup('u21')]).matches,[])
})

test('§12 • a one-way restriction does not establish mutual reuse',()=>{
  const missing=lookup('retired-B11'),length=lookup('u12')
  for(const p of domain(missing)){
    assert.equal(at(missing,p),1-at(length,p.map(Math.sign)))
  }
  assert.deepEqual(quotient([missing,length]).matches,[])
})

test('§12 • recover a three-axis cycle, unequal class sizes and a permuted pulse',()=>{
  const a={id:'a',history:true,shield:true,rule:(x,y,z,h)=>[
    h===-1||h===1&&(Number(x===0)+Math.abs(y)+(z+2)%4)%4===0, x<0
  ]}
  const b={id:'b',history:true,rule:(x,y,z,h)=>[!a.rule(
    y===-1||y===2?0:1,[0,2,0,1,2][z+2],[1,-1,0,-2,-1][x+2],[0,1,-1][h+1]
  )[0]]}
  const pair=verify(b,a)
  assert.deepEqual(pair.leftClasses.map(a=>a.length),[4,2,3])
  assert.deepEqual(pair.forward.to,[2,0,1])
  assert.deepEqual(pair.forward.pulse,[0,1,-1])
  assert.equal(pair.forward.inverted,true)
  assert.deepEqual(quotient([b,a],{relabelPulse:false}).matches,[])
  assert.throws(()=>quotient([b,b]),/Duplicate/)
})

test('§12 • equal marginal profiles alone cannot establish a transfer',()=>{
  // The tables of the cyclic and Klein groups of order four have identical
  // slice counts but four and twelve intercalates respectively.
  const index=n=>(n+2)%4
  const cyclic={id:'cyclic',history:false,rule:(x,y,z)=>[(index(x)+index(y))%4===index(z)]}
  const klein={id:'klein',history:false,rule:(x,y,z)=>[(index(x)^index(y))===index(z)]}
  const report=quotient([cyclic,klein])
  assert.equal(report.candidates,1)
  assert.deepEqual(report.matches,[])
})

test('§12 • agree with a direct enumeration on all 256 Boolean functions of three bits',()=>{
  // Use three different partitions of the physical ticks. On a binary
  // axis the only reversible relabellings are identity and exchange.
  const tables=Array.from({length:256},(_,id)=>({id,history:false,rule:(x,y,z)=>
    [id>>((x===0)*4+(Math.abs(y)===2)*2+(z>0))&1]}))
  const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
  const canonical=tables.map(({id})=>{
    let best=id
    for(const [a,b,c] of orders)for(let flip=0;flip<8;flip++){
      let pattern=0
      for(let i=0;i<8;i++){
        const k=((i>>a&1)*4+(i>>b&1)*2+(i>>c&1))^flip
        pattern|=(id>>k&1)<<i
      }
      best=Math.min(best,pattern,255-pattern)
    }
    return best
  })
  assert.equal(new Set(canonical).size,14)
  const {matches}=quotient(tables)
  const found=new Set(matches.map(({left,right})=>left*256+right))
  assert.equal(found.size,matches.length)
  for(let i=0;i<256;i++)for(let j=i+1;j<256;j++)
    assert.equal(found.has(i*256+j),canonical[i]===canonical[j],i+' vs '+j)
})

test('§12 • the only active-to-historical transfer is the previously rejected donor draft',()=>{
  const all=[...books,...register]
  const report=quotient(all)
  assert.equal(report.pairs,all.length*(all.length-1)/2)
  const history=new Set(register.map(w=>w.id))
  for(const m of report.matches)assert.ok(history.has(m.forward.source)||history.has(m.forward.target))
  const activeMatches=report.matches.filter(m=>!history.has(m.forward.source)||!history.has(m.forward.target))
  assert.deepEqual(activeMatches.map(m=>[m.forward.source,m.forward.target].sort()),[['retired-B10','u18']])
  verify(lookup('retired-B11'),lookup('example-1'))
})

test('§12 • the authoring gate blocks independent recoding without removing the earlier survivor',async()=>{
  const {evaluate,sharedMechanisms}=await import('../lab/admission.mjs')
  assert.deepEqual(sharedMechanisms(books,register),[])
  const relocated={id:'u9990',history:false,rule:(x,y,z)=>[x===1||y<1||z===-1]}
  const decision=evaluate(relocated)
  assert.equal(decision.result,'rejected')
  assert.ok(decision.matches.some(m=>m.forward?.source==='retired-B11'||m.forward?.target==='retired-B11'))
})
