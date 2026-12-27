import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {library} from '../src/editions.mjs'
import {gradeWorld} from '../src/assess.mjs'
import {lastLock,replayEvidence} from '../src/inquiry.mjs'
const load=path=>JSON.parse(readFileSync(new URL('../docs/'+path,import.meta.url),'utf8'))
const world=d=>library.find(w=>w.id===d.worldId&&w.version===d.version)
test('recorded UI handoff contains the same pre-event commitment on both sides of reload',()=>{
  const {frozen,answers,submittedAt,result,resolvedAt,covered}=load('browser-investigation.json')
  const w=world(answers)
  assert.equal(frozen.kind,'seal')
  assert.ok(!Object.hasOwn(frozen,'outcome'))
  assert.deepEqual(frozen,lastLock(answers))
  const revealed=answers.events[answers.decision.index]
  assert.ok(frozen.at<revealed.at&&revealed.at<=answers.decision.at)
  assert.ok(answers.decision.at<submittedAt&&submittedAt<=resolvedAt)
  assert.ok(replayEvidence(w,answers))
  const verdict=gradeWorld(w,answers)
  assert.equal(result,1)
  assert.equal(verdict.covered,covered)
  assert.equal(verdict.result,result)
})
test('workshop investigation can be replayed from its complete editable model',()=>{
  const {trial,result}=load('investigation.json')
  assert.deepEqual(gradeWorld(world(trial),trial),result)
})
