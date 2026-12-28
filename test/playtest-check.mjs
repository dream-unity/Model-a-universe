import assert from 'node:assert/strict'
import {assignments,openStudy} from '../tools/playtest.mjs'
import {domain,simulate} from '../src/physics.mjs'
import {schedule} from '../src/signal.mjs'
assert.throws(()=>assignments(-1))
assert.throws(()=>assignments(1,'bad'))
assert.throws(()=>assignments(10))
const visited=new Set(),origins=new Set(),runs=[]
let cases=0
try{
  for(let n=0;n<10;n++){
    const pair=assignments(n)
    assert.deepEqual(assignments(n,'BA'),pair.slice().reverse())
    if(n){
      const [a,b]=pair
      assert.equal(a.level,n)
      assert.equal(b.level,n+1)
      assert.equal(a.kind%11,b.kind%11)
      assert.notEqual(a.demand,b.demand)
      assert.equal(a.sense===b.sense,n!==3)
      const [x,y]=pair.map(w=>schedule(w,w.opening,simulate(w,w.opening)).length)
      assert.equal(Math.abs(x-y),[0,0,0,3,0,0,3,1,0,0][n])
    }else assert.deepEqual(pair.map(w=>w.id),['u01'])
    for(const w of pair){
      assert(!visited.has(w.id))
      visited.add(w.id)
      const run=await openStudy(w)
      runs.push(run)
      const url=new URL(run.url)
      assert.equal(url.hostname,'127.0.0.1')
      assert(!origins.has(url.origin))
      origins.add(url.origin)
      const get=(name,init)=>fetch(new URL(name,url),init)
      const source=await (await get('src/catalog.mjs')).text()
      assert.equal(await (await get('/src/catalog.mjs?v=1')).text(),source)
      const {catalog}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
      assert.deepEqual(catalog.map(v=>v.id),[w.id])
      for(const v of domain(w)){
        assert.deepEqual(simulate(catalog[0],v),simulate(w,v))
        cases++
      }
      assert.equal((await get('')).status,200)
      assert.equal((await get('src/app.mjs')).status,200)
      assert.equal((await get('/docs/register.md')).status,404)
      assert.equal((await get('/lab/books.mjs')).status,404)
      assert.equal((await get('',{method:'POST'})).status,405)
    }
  }
  console.log(visited.size,'isolated worlds,',cases,'placements, nine pairs in both orders. No human evidence.')
}finally{for(const r of runs)r.close()}
