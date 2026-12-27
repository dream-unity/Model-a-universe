import test from 'node:test'
import assert from 'node:assert/strict'
import {recode,recodeSummary,applyRecode} from '../lab/recode.mjs'
import {books} from '../lab/books.mjs'
import {register} from '../lab/history.mjs'
import {prepare} from '../lab/setup.mjs'
import {domain,simulate,distance,isReserved} from '../src/physics.mjs'

const points=domain({history:true})
const at=(w,p)=>simulate(w,w.history?p:[...p.slice(0,3),0]).result
const law=(id,rule)=>({id,rule,history:true})
function verify(report,worlds){
  const byId=new Map(worlds.map(w=>[w.id,w]))
  for(const {target,source,matches} of report.matches){
    for(const {classes,example} of matches){
      assert.equal(example.values.length,classes)
      assert.equal(example.cuts.length,classes-1)
      for(const p of points){
        const q=applyRecode(example,p)
        assert.equal(q[3],p[3])
        assert.equal(at(byId.get(target),p),at(byId.get(source),q)^Number(example.inverted),
          target+' reusing '+source+' on '+p)
      }
    }
  }
}

// Independent direct enumeration for one deliberately asymmetric example.
// Generate all five-entry arrays and discard the non-monotone ones. This
// does not use classifier cuts, tick transitions, or compressed tables.
function bruteForce(target,source){
  const totals={2:0,3:0}
  const real=points.map(p=>at(target,p))
  for(let code=0;code<5**5;code++){
    const f=Array.from({length:5},(_,i)=>Math.floor(code/5**i)%5-2)
    const classes=new Set(f).size
    if(!(classes in totals)||f.some((n,i)=>i&&f[i-1]>n))continue
    for(const order of ['012','021','102','120','201','210']){
      for(let mask=0;mask<64;mask++){
        let invert,ok=true
        for(let i=0;i<points.length;i++){
          const p=points[i]
          const q=[0,1,2].map(j=>{
            const axis=Number(order[j])
            const bin=(mask>>axis&1)?-p[axis]:p[axis]
            return (mask>>(3+j)&1)?-f[bin+2]:f[bin+2]
          })
          const diff=real[i]^at(source,[...q,p[3]])
          if(i===0)invert=diff
          else if(invert!==diff){ok=false;break}
        }
        if(ok)totals[classes]++
      }
    }
  }
  return totals
}

test('§12 • classification counts agree with direct exhaustive re-evaluation',()=>{
  const source=law('source',(x,y,z,h)=>[x<0?y===h:x===0?z>h:z<y])
  const relief=v=>v===-2?-2:v<=0?0:1
  const target=law('target',(x,y,z,h)=>[!source.rule(relief(y),-relief(-z),-relief(-x),h)[0]])
  const report=recode([target],[source])
  const expected=bruteForce(target,source)
  assert.equal(expected[2],0)
  assert.ok(expected[3]>0)
  const pair=report.activeMatches.find(r=>r.target==='target'&&r.source==='source')
  assert.equal(pair.matches.length,1)
  assert.equal(pair.matches[0].classes,3)
  assert.equal(pair.matches[0].count,expected[3])
  verify(report,[source,target])
})

test('§12 • a single scale must work on every spatial axis and leave the pulse alone',()=>{
  const central=law('central',(x,y,z,h)=>[h===0])
  const positive=law('positive',(x,y,z,h)=>[h>0])
  const differentCuts=law('cuts',(x,y,z)=>[x===-1&&y===0])
  const report=recode([differentCuts,central,positive])
  assert.deepEqual(report.matches,[])
  const profile=report.profiles.find(r=>r.id==='cuts')
  assert.deepEqual(profile.boundaries,[[-2,-1],[-1,0],[]])
  assert.deepEqual(profile.eligible,[0,0])
  assert.throws(()=>recode([central],[central]),/Duplicate register/)
})

test('§12 • a stationary target cannot hide an imported dependence on the pulse',()=>{
  const old=law('old',(x,y,z,h)=>[(x+y+z>0)!==(h===1)])
  const target={id:'vote',history:false,rule:(x,y,z)=>[[x,y,z].filter(t=>t>0).length>=2]}
  assert.deepEqual(recode([target],[old]).matches,[])
  const staticSource={...old,history:false}
  const report=recode([target],[staticSource])
  assert.ok(report.activeMatches.length)
  verify(report,[target,staticSource])
})

test('§12 • the summary distinguishes transfers in both directions from one-way restrictions',()=>{
  const first=law('first',(x,y,z)=>[Math.max(x,y,z)>0])
  const second=law('second',(x,y,z)=>[Math.min(x,y,z)>=0])
  const report=recodeSummary([first,second])
  assert.equal(report.exactDirections,2)
  assert.ok(report.activeMatches.every(m=>m.reverseFound))
})

test('§12 • the supplementary parity restriction loses a public spacing distinction',()=>{
  const [a,b]=['u05','u15'].map(id=>prepare(books.find(w=>w.id===id)))
  const parity=p=>[...p.slice(0,3).map(x=>x%2===0?1:-1),0]
  for(const v of domain(a))assert.equal(at(a,v),at(b,parity(v)))
  const report=recode([a,b])
  assert.deepEqual(report.matches,[])
  assert.deepEqual(report.profiles.map(p=>p.slices),[[2,2,2],[5,5,5]])
  const controls=[[-2,0,2,0],[2,0,2,0],[-1,0,1,0]]
  for(const p of controls){
    assert.ok(!isReserved(a,p)&&!isReserved(b,p)&&!isReserved(b,parity(p)))
  }
  assert.deepEqual(controls.map(p=>[at(a,p),at(b,p)]),[[1,1],[1,0],[0,1]])
})

test('§12 • old majority and all other registered pairs receive a directed check',()=>{
  const prepared=books.map(prepare)
  const report=recode(prepared,register)
  const all=[...prepared,...register]
  assert.equal(report.directed,all.length*(all.length-1))
  assert.equal(new Set(report.pairs.map(r=>r.target+' '+r.source)).size,report.directed)
  assert.deepEqual(report.testsPerDirection,[{classes:2,settings:30720},{classes:3,settings:46080}])
  const found=report.matches.find(r=>r.target==='retired-B6'&&r.source==='u02')
  assert.ok(found?.matches.some(m=>m.classes===2))
  assert.equal(found.reverseFound,false)
  const one=report.matches.find(r=>r.target==='retired-B8'&&r.source==='retired-B1')
  assert.ok(one?.matches.some(m=>m.classes===2))
  const vote=all.find(w=>w.id==='retired-B6'),sum=all.find(w=>w.id==='u02')
  for(const p of domain(vote)){
    const q=p.slice(0,3).map(n=>n>0?1:-1)
    assert.equal(at(vote,p),at(sum,[...q,0]))
  }
  verify(report,all)
  for(const transfer of report.activeMatches){
    const source=all.find(w=>w.id===transfer.source)
    const target=all.find(w=>w.id===transfer.target)
    for(const {example,contrast:c} of transfer.matches){
      if(!c||!c.checkedReservations)continue
      assert.equal(distance(...c.before),1)
      assert.notEqual(...c.sourceBefore)
      assert.equal(...c.targetBefore)
      assert.deepEqual(c.imported,c.targetBefore)
      for(const [i,p] of c.before.entries()){
        assert.ok(!isReserved(source,p)&&!isReserved(target,p))
        assert.ok(!isReserved(source,c.recoded[i]))
        assert.deepEqual(applyRecode(example,p),c.recoded[i])
        assert.equal(at(source,p),c.sourceBefore[i])
        assert.equal(at(target,p),c.targetBefore[i])
        assert.equal(at(source,c.recoded[i]),c.sourceAfter[i])
      }
    }
  }
})
