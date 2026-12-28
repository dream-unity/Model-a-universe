import {chromium} from 'playwright-core'
import {laboratory} from '../tools/fixtures.mjs'
import assert from 'node:assert/strict'

const http=laboratory()
await new Promise(done=>http.listen(0,'127.0.0.1',done))
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
try{
  const errors=[]
  for(const mobile of [false,true]){
    const page=await browser.newPage({viewport:mobile?{width:360,height:800}:{width:1366,height:900},hasTouch:mobile,isMobile:mobile})
    page.setDefaultTimeout(12000)
    page.on('pageerror',e=>errors.push(e.stack))
    page.on('response',r=>{if(!r.ok())errors.push(r.url())})
    await page.goto('http://127.0.0.1:'+http.address().port+'/')
    const layout=async name=>{
      const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      assert.ok(extra<=1,name+' overflow '+extra)
    }
    const hit=sel=>page.locator(sel).first().click()
    for(const id of ['layer','threads','garden','choir','lattice','orchard']){
      if(id!=='layer')await hit('nav [data-id="'+id+'"]')
      await page.locator('#instrument button').first().waitFor()
      await layout(id)
      await hit('#comparison>summary')
      await hit('#graphs details summary')
      await layout(id+' editor')
      await hit('#seal')
      const report=page.locator('#report')
      assert.match(await report.innerText(),/Sealed predictions/)
      assert.equal(await page.locator('#graphs select:enabled').count(),0)
      assert.doesNotMatch(await report.innerText(),/Observed/)
      await hit('#reveal')
      assert.match(await report.innerText(),/A differed · B matched/)
      await hit('#again')
      assert.ok(await page.locator('#probe').isEnabled())
      await hit('#comparison>summary')
      const run=async(...actions)=>{
        for(const action of actions){
          const group=['layer','threads'].includes(id)?'action':['choir','garden'].includes(id)?'ear':'act'
          const selector='button[data-'+group+'="'+action+'"]'
          await hit(selector)
        }
      }
      const field=k=>page.locator('[data-field="'+k+'"]')
      const select=(key,value)=>field(key).selectOption(value)
      const status=()=>page.locator('#instrument').innerText()
      if(id==='layer'){
        await run('chime','twin','spot','expand')
        await select('ghost00','1');await select('ghost10','2')
        await run('chime','trial')
        for(const z of ['2','1','1','1']){
          await select('ghost10',z)
          await run('chime','next')
        }
        await select('axis2','1');await select('ghost10','2');await select('ghost11','2')
        await run('chime')
        assert.match(await status(),/· complete investigation/)
      }
      if(id==='threads'){
        await run('put-0','take-1','film','mark-0','record','references','preview','apply-1')
        assert.match(await status(),/No match/)
        await run('open','lift','seal')
        for(const [mode,c,answer] of [['create','2','room'],['prevent','4','no room']]){
          await run(mode);await field('c').fill(c);await field('c').dispatchEvent('change')
          await run('move');await select('forecast',answer);await run('seal')
        }
        assert.match(await status(),/verified · 2 of 2/)
      }
      const ear=key=>page.locator('[data-ear="'+key+'"]')
      if(id==='garden'){
        await ear('trace').check();await run('section','touch-P','all')
        assert.match(await ear('signal').innerText(),/P · rustle.*Q · rustle/)
        for(const [n,b] of [['4','P'],['5','Q'],['6','S']]){
          await ear('site').selectOption(n)
          await run('move-'+b,'all')
          if(b==='Q')assert.doesNotMatch(await ear('signal').innerText(),/rustle/)
        }
        assert.match(await ear('signal').innerText(),/S · rustle/)
        await run('check')
        assert.match(await ear('notice').innerText(),/Visitor test passed/)
      }
      if(id==='choir'){
        await ear('trace').check();await run('pulse','sweep-C')
        await ear('estimate').selectOption('1');await run('check-depth')
        assert.match(await ear('depth-result').innerText(),/matched/)
        await run('pick-A','pick-B','send')
        assert.match(await ear('signal').innerText(),/A · rest/)
        await run('mirror','sweep-C')
        await ear('estimate').selectOption('-1');await run('check-depth')
        assert.match(await ear('depth-result').innerText(),/matched/)
        await run('pick-A','pick-B','send')
        assert.match(await ear('signal').innerText(),/B · rest/)
      }
      if(id==='lattice'){
        for(const c of ['000','111']){await select('cell',c);await run('seal')}
        const target=()=>page.locator('[data-show="target"]').innerText()
        assert.match(await target(),/3\s*\/\s*5/)
        await run('check');assert.match(await status(),/Solved/)
        await run('depth');assert.match(await target(),/1\s*\/\s*5/)
        await run('reset','markAll','generate')
        assert.match(await status(),/12/)
      }
      if(id==='orchard'){
        await run('repair','witness')
        for(const [node,group] of Object.entries({A0:1,A1:2,A2:3,A3:4,A4:5,B4:5,B0:6,B1:6,B2:6,B3:6,X:6,Y:6})){
          await select('group'+node,String(group))
        }
        await run('groups')
        await field('rayZ').fill('0');await run('ray','assess')
        assert.match(await status(),/Solved/)
        await run('fresh')
      }
      await layout(id+' after')

      assert.deepEqual(errors,[])
    }
    console.log(mobile?'360px':'1366px','passed six developer instruments and frozen readings')
    await page.close()
  }
}finally{await browser.close();http.close()}
