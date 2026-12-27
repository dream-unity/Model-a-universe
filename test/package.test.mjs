import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {server} from '../tools/serve.mjs'
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')
test('standalone review document embeds its own resources, omits solution data and retains the font licence',async()=>{
  const html=await read('Model-a-Universe.html')
  assert.ok(html.includes('data:font/woff2;base64,'))
  assert.ok(html.includes('SIL OPEN FONT LICENSE'))
  assert.ok(html.includes('data:image/svg+xml;base64,'))
  assert.doesNotMatch(html,/(?:src|href)="\.\//)
  assert.doesNotMatch(html,/https?:\/\/[^\s"'<>]+\.(?:js|woff|png|webp|svg)\b/i)
  assert.doesNotMatch(html,/oldRule|candidate\.rule|workshop\/|testing adapter|A missing span owns|pearlDepth|The room between threads/i)
})
test('the local server serves only the playable application and keeps both URL roots functional',async()=>{
  const http=server()
  await new Promise(r=>http.listen(0,'127.0.0.1',r))
  const base='http://127.0.0.1:'+http.address().port+'/'
  try{
    for(const root of ['', 'model-a-universe/']){
      const index=await fetch(base+root)
      assert.equal(index.status,200)
      assert.equal(await index.text(),await read('index.html'))
      const resources=['src/app.mjs','src/scene.mjs','src/editions.mjs','style.css','favicon.svg','art/Regular.woff2']
      for(const file of resources){
        const r=await fetch(base+root+file)
        assert.equal(r.status,200)
        assert.equal(r.headers.get('x-content-type-options'),'nosniff')
        await r.arrayBuffer()
      }
      for(const file of ['README.md','lab/record.mjs','worlds/near.mjs','test/adapter.mjs','docs/register.md','tools/author.mjs','package.json','.git/config']){
        assert.equal((await fetch(base+root+file)).status,404)
      }
    }
    const r=await fetch(base+'model-a-universe',{redirect:'manual'})
    assert.equal(r.status,308)
    assert.equal(r.headers.get('location'),'/model-a-universe/')
  }finally{http.close()}
})
