import assert from 'node:assert/strict'
import test from 'node:test'
import {separation,noteComparison} from '../src/separation.mjs'
import {gradeWorld} from '../src/assess.mjs'
import {contrast,lastLock} from '../src/inquiry.mjs'
import {domain,isReserved,same} from '../src/physics.mjs'
import {build} from '../lab/notation.mjs'
import {record} from '../lab/record.mjs'
import {prepare} from '../lab/setup.mjs'
import {pilots} from '../worlds/pilots.mjs'
const w=prepare(pilots[0])
const exclusive=v=>build('(xor '+w.model+' (and (= x '+v[0]+') (and (= y '+v[1]+') (= z '+v[2]+'))))')
test('a new reading, a second derivation, a partial construction and a question that cannot be answered',()=>{
  const d=record(w)
  const safe={...w,rule(){throw Error('Accessed simulator')}}
  assert.equal(separation(safe,d).kind,'open')
  d.readings[1]=build(w.alternative)
  assert.equal(separation(safe,d).kind,'equivalent')
  d.readings[1]=build('(rem 1 z)')
  assert.ok(separation(safe,d).unknown>0)
  d.readings[1]=exclusive(w.hidden[0])
  const analysis=separation(safe,d)
  assert.equal(analysis.kind,'unresolved')
  assert.ok(noteComparison(d,analysis))
  assert.equal(noteComparison(d,analysis),false)
  assert.equal(d.comparisons.length,1)
  d.model=d.readings[1]
  const verdict=gradeWorld(w,d)
  assert.equal(verdict.result,0)
  assert.equal(verdict.reason,'ambiguity')
  assert.equal(verdict.challenge,undefined)
})
test('a single cell exception cannot pass as an invented alternative',()=>{
  const d=record(w)
  const point=domain(w).find(v=>!isReserved(w,v)&&!same(v,w.opening))
  const first=lastLock(d)
  const proposed={...first,readings:[build(w.model),exclusive(point)],v:point,events:[d.events[0]]}
  assert.match(contrast(w,proposed).reason,/single exception/)
  d.readings=proposed.readings
  d.events.push({outcome:{result:1},v:point})
  assert.equal(separation(w,d).kind,'explored')
})
