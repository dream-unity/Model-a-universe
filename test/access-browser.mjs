// Keyboard, signal loss, small mobile screens and accessible raw equivalents.
import {chromium} from 'playwright-core'
import {server} from '../tools/serve.mjs'
import {catalog} from '../src/catalog.mjs'
import {emit} from '../lab/export.mjs'
import {simulate} from '../src/physics.mjs'
import assert from 'node:assert/strict'
const service=server()
await new Promise(r=>service.listen(0,'127.0.0.1',r))
const origin='http://127.0.0.1:'+service.address().port+'/model-a-universe/'
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
const errors=[]
let checks=0
try{
  for(const [width,height] of [[320,640],[360,800],[430,932],[844,390],[768,1024],[1280,720]]){
    for(const [id,mode] of [['u01','normal'],['u16','normal'],['u34','normal'],['u71','normal'],['u100','normal'],['u109','missing']]){
      const world=catalog.find(w=>w.id===id)
      const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:true,isMobile:true})
      try{
        const page=await ctx.newPage()
        page.setDefaultTimeout(6000)
        page.on('pageerror',e=>errors.push(e.stack))
        await page.route('**/src/catalog.mjs',r=>r.fulfill({contentType:'text/javascript',body:emit([world])}))
        if(mode==='missing')await page.addInitScript(()=>{window.AudioContext=undefined})
        await page.goto(origin)
        const el=k=>page.locator('[data-do="'+k+'"]').filter({visible:true}).last()
        const tap=async k=>el(k).tap()
        const layout=async tag=>{
          const report=await page.evaluate(()=>{
            const modal=document.querySelector('dialog[open]')
            const work=document.querySelector('#work')
            const place=document.querySelector('#place')
            const widths=[document.documentElement,modal||work,...(modal?[]:[place])].filter(Boolean)
            const controls=Array.from(document.querySelectorAll('button,input,select,textarea,canvas'))
            return {overflow:widths.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.tagName,e.clientWidth,e.scrollWidth]),
              unnamed:controls.filter(e=>e.getClientRects().length&&!e.getAttribute('aria-label')&&
              !e.labels?.length&&!(e.tagName==='BUTTON'&&e.textContent.trim())).map(e=>e.outerHTML.slice(0,90))}
          })
          assert.deepEqual(report,{overflow:[],unnamed:[]},[id,width,height,tag,JSON.stringify(report)].join(' '))
          checks++
        }
        await el('begin').waitFor();await layout('lobby')
        await tap('fixed')
        await page.selectOption('#fixed',String(world.level))
        await tap('begin');await el('pin:0').waitFor()
        await layout('instrument')
        if(world.sense!=='sight'){
          const noSound=mode==='missing'
          const masked=world.sense==='sound'?0:3
          if(!noSound){
            assert.ok(await el('listen:'+masked).count())
            assert.equal(await el('coord:'+masked+':0').count(),0)
            assert.match(await page.locator('#reading').innerText(),/Listen/)
            await tap('listen:'+masked)
            await tap('step:'+masked+':1');await tap('step:'+masked+':-1')
            await tap('toggleTrace')
          }
          const n=world.opening[masked]
          assert.equal(await el('coord:'+masked+':'+n).getAttribute('aria-pressed'),'true')
          await tap('pin:1')
          assert.match(await page.locator('#reading').innerText(),new RegExp('^'+(simulate(world,world.opening).result+1)+' click'))
          await layout('trace')
          if(!noSound){
            await tap('toggleTrace')
            await el('listen:'+masked).waitFor()
            await tap('sound')
            await page.locator('[data-pref="volume"]').focus()
            await page.keyboard.press('Home')
            await tap('close')
            await el('coord:'+masked+':0').waitFor()
            await layout('muted')
          }
        }
        await tap('guide');await layout('guide');await page.keyboard.press('Escape')
        if(world.level===7){await tap('witness');await layout('tracer');await page.keyboard.press('Escape')}
        await tap('tab:1');await tap('row');await layout('editor')
        await tap('tab:3');await layout('test')
        await tap('menu');await layout('menu')
      }finally{await ctx.close()}
    }
  }
  assert.deepEqual(errors,[])
  console.log(checks,'viewport, accessible name and signal checks across 36 browser profiles')
}finally{await browser.close();service.close()}
