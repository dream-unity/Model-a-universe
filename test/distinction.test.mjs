import assert from 'node:assert/strict'
import test from 'node:test'
import {catalog} from '../src/catalog.mjs'
import {contrast,fresh,pin,seal,reveal,decide,lastLock,replayEvidence} from '../src/inquiry.mjs'
import {addRow} from '../src/model.mjs'
import {build} from '../lab/notation.mjs'
import {gradeWorld} from '../src/assess.mjs'
import {record} from '../lab/record.mjs'
import {prepare} from '../lab/setup.mjs'
import {pilots} from '../worlds/pilots.mjs'

const w=catalog[0]
const testSite=[-1,1,1,0],secondSite=[1,1,1,0]
const cell=([x,y,z])=>'(and (= x '+x+') (and (= y '+y+') (= z '+z+')))'
function pair(a,b,v=testSite,world=w){
  const d=fresh(world,1)
  pin(d,0,0)
  pin(d,0,1)
  d.mark='?'
  d.question='Will this recur?'
  d.v=v
  d.readings=[build(a),build(b)]
  return d
}
const blind={...w,rule(){throw Error('Read an unseen answer')}}
const check=(...args)=>contrast(blind,pair(...args))

test('a shifted cut remains a parameter change under reordered, inverted and rescaled expressions',()=>{
  for(const [a,b,v] of [
    ['(> (+ x y) 0)','(>= (+ y x) 0)'],
    ['(> (+ x y) 0)','(not (< (* 2 (+ y x)) 0))'],
    ['(> (+ x y) 0)','(take (<= (neg y) x))'],
    ['(>= x z)','(> (- x z) 0)',secondSite],
    ['(< (gap x y) 2)','(>= 2 (abs (- y x)))'],
    ['(>= x 1)','(>= x 0)',[0,1,1,0]],
    ['(>= x 1)','(not (< x 0))',[0,1,1,0]]
  ]){
    assert.match(check(a,b,v).reason,/threshold/,a+' versus '+b)
    assert.throws(()=>seal(blind,pair(b,a,v)),/threshold/)
  }
})

test('opposite orientations, different axes, partial readings, a second boundary and genuine gates remain available',()=>{
  for(const [a,b,v] of [
    ['(>= x 1)','(<= x 1)'],
    ['(>= x 1)','(>= y 1)'],
    ['(take x)','(zero z)',secondSite],
    ['(> y 0)','(and (> y 0) (<= y 1))',[0,2,0,0]],
    ['(zero z)','(xor (zero z) (< x 0))'],
    ['(>= (+ x y) 0)','(>= (+ (* x 2) y) 0)']
  ]){
    const d=pair(a,b,v)
    const before=structuredClone(d)
    const result=contrast(blind,d)
    assert.equal(result.reason,undefined,a+' versus '+b)
    assert.notEqual(...result.predictions)
    assert.deepEqual(d,before)
    seal(blind,d,2)
  }
})

test('point switches cannot justify each other, including a second switch only on a reserved test',()=>{
  for(const q of [secondSite,w.hidden[0]]){
    const switches='(or '+cell(testSite)+' '+cell(q)+')'
    for(const b of ['(xor (zero z) '+switches+')','(!= (zero z) '+switches+')',
      '(not (xor (nz z) '+switches+'))']){
      assert.match(check('(zero z)',b).reason,/exception/)
      assert.match(check(b,'(zero z)').reason,/exception/)
    }
  }
  const lookup='(or '+cell(w.opening)+' '+cell(testSite)+')'
  assert.match(check(lookup,'(zero z)').reason,/exception/)
  assert.match(check('(not '+cell(w.hidden[0])+')','(zero z)').reason,/both outcomes/)
})

test('constant zero cannot masquerade as a reading in an investigation with a negative opening',()=>{
  const world={...w,rule:()=>[0,null]}
  const d=pair('(- x x)','(nz z)',testSite,world)
  assert.match(contrast(world,d).reason,/both outcomes/)
})

test('unused rows and arbitrary names cannot trigger exclusion of a genuine comparison',()=>{
  const d=pair('(> x 0)','(> y 0)')
  const p=d.readings[0]
  const x=addRow(p,'','=', 'x','-1')
  const y=addRow(p,'','=', 'y','1')
  const z=addRow(p,'','=', 'z','1')
  addRow(p,'','and',x,addRow(p,'','and',y,z))
  p.rows.reverse()
  for(const r of p.rows)r.name='◇'
  assert.deepEqual(contrast(blind,d).predictions,[0,1])
})

test('a current seal must replay its actual contrast, older sealed and interrupted work remains usable',()=>{
  const d=pair('(> y 0)','(> x 0)')
  seal(blind,d,2)
  const lock=lastLock(d)
  assert.equal(lock.distinctionVersion,2)
  reveal(w,d,3)
  decide(d,'revise',4)
  assert.ok(replayEvidence(w,d))
  lock.readings=pair('(>= (+ x y) 0)','(> (+ y x) 0)').readings
  assert.equal(replayEvidence(w,d),false)
  lock.distinctionVersion=3
  assert.equal(replayEvidence(w,d),false)
  delete lock.distinctionVersion
  assert.equal(replayEvidence(w,d),false)
  delete d.events[0].distinctionVersion
  assert.ok(replayEvidence(w,d))
  d.events.pop()
  d.decision=null
  reveal(w,d,5)
  decide(d,'A',6)
  assert.ok(replayEvidence(w,d))
  d.v=secondSite
  assert.throws(()=>seal(blind,{...d,v:[1,-1,1,0],readings:lock.readings},7),/threshold/)
  d.readings=pair('(zero z)','(> x 0)').readings
  seal(blind,d,7)
  reveal(w,d,8)
  decide(d,'B',9)
  assert.ok(replayEvidence(w,JSON.parse(JSON.stringify(d))))
})

test('a forged alternative that only changes two sites cannot earn a result even with a perfect final model',()=>{
  const world=prepare(pilots[0])
  const d=record(world),lock=lastLock(d)
  assert.equal(gradeWorld(w,d).result,1)
  const q=lock.v.join()===testSite.join()?secondSite:testSite
  lock.readings[1]=build('(xor '+world.model+' (or '+cell(lock.v)+' '+cell(q)+'))')
  assert.match(contrast(w,{...lock,events:[d.events[0]]}).reason,/exception/)
  assert.equal(replayEvidence(w,d),false)
  assert.equal(gradeWorld(w,d).result,0)
})
