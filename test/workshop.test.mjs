import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {laboratory} from '../tools/fixtures.mjs'
import {server} from '../tools/serve.mjs'
import {readings,seal,reveal} from '../lab/fixture-readings.mjs'

test('only the separate developer server exposes the six reference instruments',async()=>{
  const privateFiles=['lab/fixtures.html','lab/fixtures.mjs','lab/fixture-readings.mjs','lab/workshop.mjs',
    'lab/spatial-view.mjs','lab/listening-view.mjs','lab/possibility-view.mjs']
  const standalone=await readFile(new URL('../Model-a-Universe.html',import.meta.url),'utf8')
  assert.doesNotMatch(standalone,/The room between threads|Six reference experiments|fixture-readings|data-ear=|spatial-view\.mjs/)
  for(const service of [server,laboratory]){
    const http=service()
    await new Promise(done=>http.listen(0,'127.0.0.1',done))
    try{
      const request=path=>fetch('http://127.0.0.1:'+http.address().port+'/'+path)
      const home=await request('')
      assert.equal((await home.text()).includes('Six reference experiments'),service===laboratory)
      for(const path of privateFiles)assert.equal((await request(path)).status,service===laboratory?200:404,path)
      for(const path of ['docs/register.md','lab/versions.json','lab/books.mjs','worlds/near.mjs','package.json'])
        assert.equal((await request(path)).status,404,path)
    }finally{http.close()}
  }
})
test('authoring a different probe freezes a copy before revealing the new event',()=>{
  const probe=[1,0,1]
  const trial=seal('layer',readings('layer'),probe)
  probe[2]=0
  assert.deepEqual(trial.probe,[1,0,1])
  assert.equal(reveal(trial).observed,2)
  assert.throws(()=>seal('layer',readings('layer'),[3,0,1]),/separating test/)
})
