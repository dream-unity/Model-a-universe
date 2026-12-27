import test from 'node:test'
import assert from 'node:assert/strict'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {omissions} from '../lab/omissions.mjs'
import {isReserved} from '../src/physics.mjs'
test('holding any spatial or preparation input at its opening value fails publicly and on its withheld comparison',()=>{
  let count=0
  for(const w of books.map(prepare)){
    const simpler=omissions(w)
    for(const {accessible,withheld} of simpler){
      assert.ok(!isReserved(w,accessible.v))
      assert.ok(isReserved(w,withheld.v))
      assert.notEqual(accessible.forecast,accessible.observed)
      assert.notEqual(withheld.forecast,withheld.observed)
      count++
    }
  }
  assert.equal(count,407)
})
