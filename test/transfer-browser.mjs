// Offline fieldbook, two earned models, no injection of editor or profile state.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {record} from '../lab/record.mjs'
import {exercise} from './editor-exercise.mjs'

const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
try{
  const context=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'})
  await context.setOffline(true)
  const page=await context.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.stack))
  await page.addInitScript(()=>{Math.random=()=>0})
  const ui=key=>page.locator('[data-do="'+key+'"]').filter({visible:true}).last()
  const hit=key=>ui(key).click()
  await page.goto(new URL('../Model-a-Universe.html',import.meta.url).href)
  await ui('begin').waitFor()
  for(const i of [0,1]){
    const w=prepare(books[i])
    if(i)await ui('pin:0').waitFor()
    await exercise(page,w,record(w),{inPlay:!!i})
    await page.locator('#timeline').press('End')
    await page.waitForFunction(()=>document.querySelector('#timeline').value==='100')
    await ui('both').waitFor()
    assert.ok(await page.evaluate(()=>{
      const [a,b]=['space','secondSpace'].map(id=>document.getElementById(id))
      return a.width>300&&a.width===b.width&&a.height===b.height&&a.toDataURL()===b.toDataURL()
    }))
    if(!i){
      await hit('insight');await hit('proof')
      await hit('proofReplay')
      assert.equal(await ui('twin').innerText(),'Transformed')
      await page.waitForFunction(()=>document.querySelector('#timeline').value==='100')
      assert.notEqual(await page.locator('#reading').innerText(),await page.locator('#secondReading').innerText())
      await page.setViewportSize({width:390,height:844})
      await ui('both').waitFor({state:'hidden'})
      const [canvas,toggle,timeline]=await Promise.all(['#space','#compareView','.transport'].map(sel=>page.locator(sel).boundingBox()))
      assert.ok(toggle.y>=canvas.y+canvas.height&&toggle.y+toggle.height<=timeline.y+1)
      await hit('twin')
      assert.equal(await page.locator('#timeline').inputValue(),'100')
      await page.setViewportSize({width:1366,height:900})
      await hit('continue')
    }
  }
  await hit('menu');await hit('confirm:end');await hit('yes:end');await ui('begin').waitFor()
  await page.reload();await hit('fieldbook')
  await page.getByText('Compare two investigations',{exact:true}).click()
  await hit('cross')
  await ui('crossReplay:1').waitFor()
  await hit('crossReplay:0')
  await page.waitForFunction(()=>document.querySelector('#timeline').value==='100')
  assert.equal(await ui('twin').innerText(),'Imported model')
  assert.notEqual(await page.locator('#reading').innerText(),await page.locator('#secondReading').innerText())
  await hit('continue');await ui('begin').waitFor()
  await hit('fieldbook');await hit('review:0');await hit('insight')
  assert.match(await page.locator('#proofResult').innerText(),/One counterexample/)
  assert.deepEqual(errors,[])
  console.log('Passed two sealed investigations, pixel agreement, changed camera layout, proof recall and imported counterexample.')
}finally{await browser.close()}
