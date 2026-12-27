import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../src/catalog.mjs'
import {editions} from '../src/editions.mjs'
import {versions} from '../lab/versions.mjs'
import {readFileSync} from 'node:fs'
test('the exact legal observations and fixed assessments of all local editions are retained',()=>{
  const previous=JSON.parse(readFileSync(new URL('../lab/versions.json',import.meta.url),'utf8'))
  assert.deepEqual(versions(catalog,editions,previous),previous)
  assert.equal(Object.keys(previous).length,catalog.length+editions.length)
})
test('a model revision cannot silently change an old world, plan or sensory contract',()=>{
  const w=catalog[0]
  const previous=versions([w],[])
  const newRule=(x,y,z)=>[x>y&&z===2]
  assert.throws(()=>versions([],[],previous),/Missing previous/)
  for(const change of [{sense:'sound'},{opening:w.forecast[0]},{rule:newRule},{goal:{...w.goal,target:1-w.goal.target}}]){
    assert.throws(()=>versions([{...w,...change}],[],previous),/Changed edition/)
  }
  const next=versions([{...w,version:w.version+1,rule:newRule}],[{...w,retired:true}],previous)
  assert.equal(Object.keys(next).length,2)
  assert.throws(()=>versions([w],[w],previous),/Ambiguous/)
})
