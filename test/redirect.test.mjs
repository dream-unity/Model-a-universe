import assert from 'node:assert/strict'
import test from 'node:test'
import {arm,capture,replay} from '../src/redirect.mjs'
import {fresh,observe} from '../src/inquiry.mjs'
import {simulate,domain,isReserved} from '../src/physics.mjs'
import {books} from '../lab/books.mjs'
import {buildSolution} from '../lab/record.mjs'
import {catalog} from '../src/catalog.mjs'

test('every opening has a spatial redirection with the past fixed, for both successful models',()=>{
  let count=0
  for(const [index,w] of catalog.entries()){
    const d=fresh(w)
    const first=simulate(w,w.opening)
    const v=domain(w).find(v=>v[3]===w.opening[3]&&!isReserved(w,v)&&simulate(w,v).result!==first.result)
    assert.ok(v,w.id)
    d.v=v.slice()
    for(const alt of [false,true]){
      d.mark='◇'
      d.model=buildSolution(books[index],alt)
      const reading=arm(d)
      d.model.rows.length=0
      d.mark=''
      if(!alt)assert.equal(capture(w,d,reading),null)
      const last=observe(w,d)
      d.intervention=capture(w,d,reading)
      assert.equal(d.intervention?.mark,'◇',w.id)
      reading.model.rows.length=0
      assert.deepEqual(replay(w,JSON.parse(JSON.stringify(d))),{before:w.opening,after:v,first,last},w.id)
      count++
    }
    const saved=structuredClone(d.intervention)
    for(const edit of [{version:-1},{id:'other'},{after:w.opening},{after:domain(w).find(v=>isReserved(w,v))}]){
      d.intervention={...saved,...edit}
      assert.equal(replay(w,d),null)
    }
    d.intervention=saved
    d.events.push({kind:'seal'})
    assert.equal(replay(w,d),null)
  }
  assert.equal(count,220)
})
