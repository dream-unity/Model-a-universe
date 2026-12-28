// A second solution made entirely with rectangular gestures. Also exercises
// small touch targets, keyboard activation, failed forecasts and practice.
import {chromium} from 'playwright-core'
import {server} from '../tools/serve.mjs'
import {catalog} from '../src/catalog.mjs'
import {lane,simulate,achieves} from '../src/physics.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const service=server()
await new Promise(r=>service.listen(0,'127.0.0.1',r))
const origin='http://127.0.0.1:'+service.address().port+'/'
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
const images=process.env.MAU_CAPTURE
if(images)await mkdir(images,{recursive:true})
const errors=[]
try{
for(const phone of [true,false]){
  const context=await browser.newContext({viewport:phone?{width:360,height:800}:{width:1280,height:900},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  page.setDefaultTimeout(9000)
  const $=q=>page.locator(q).filter({visible:true}).last()
  const btn=k=>$('[data-do="'+k+'"]')
  const press=async element=>{
    if(phone)await element.tap()
    else {await element.focus();await page.keyboard.press('Enter')}
  }
  const hit=k=>press(btn(k))
  const select=async(q,value)=>$(q).selectOption(String(value))
  const snap=async key=>{
    if(images)await page.screenshot({path:images+'/'+(phone?'phone':'keyboard')+'-'+key+'.png'})
    const widths=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,...(document.querySelector('dialog[open]')?
      [document.querySelector('dialog').scrollWidth,document.querySelector('dialog').clientWidth]:[])])
    assert.ok(widths[0]<=widths[1]+1&&(!widths[2]||widths[2]<=widths[3]+1),key+' overflow '+widths)
  }
  const rectangle=async(plane,from,to,joint,tag)=>{
    await hit('map')
    await select('#map-plane',plane)
    if(joint)await select('#map-join',joint)
    await press($('[data-point="'+from+'"]'))
    await press($('[data-point="'+to+'"]'))
    await $('#map-name').fill(tag)
    await snap('map-'+plane)
    await press($('#map-add'))
  }
  const w=catalog[0]
  try{
    await page.goto(origin)
    await hit('settings')
    await page.check('[data-pref="contrast"]')
    await hit('close')
    await hit('begin');await btn('pin:0').waitFor()
    await page.focus('#space')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowUp')
    await hit('pin:0');await hit('pin:1')
    await $('#mark').fill('◎ <script>');await hit('question:0');await hit('tab:1')
    const choose=key=>press($('[data-pick="'+key+'"]'))
    await hit('define');await choose('0');await choose('x');await choose('fixed')
    await press($('#definition-back'));await choose('y');await choose('=');await choose('1')
    await snap('meaning')
    assert.equal(await $('#definition-name').inputValue(),'◎ <script>')
    assert.match(await $('#sheet').innerText(),/Match/)
    await press($('#use-definition'))
    assert.equal(await page.locator('[data-row]').count(),1)
    assert.equal(await $('[data-step="@1"][data-key="b"]').inputValue(),'y')
    await hit('undo')
    assert.equal(await page.locator('[data-row]').count(),0)
    await rectangle('xy',2,7,null,'one')
    await rectangle('yz',2,7,'or','two')
    await rectangle('xz',13,14,'or','three')
    assert.equal(await page.locator('[data-row]').count(),11)
    await hit('read:1');await hit('copyOther')
    await hit('distinguish')
    assert.match(await $('#sheet').innerText(),/same event at every legal position/)
    await hit('close')
    await hit('undo')
    await rectangle('xy',3,24,null,'part')
    await hit('coord:2:1')
    await hit('seal');await hit('reveal');await hit('keep:A')
    await hit('tab:3')
    const k=lane(w.goal).findIndex(v=>achieves(w,w.goal,v))
    const cases=[...w.forecast,w.goal.from,lane(w.goal)[k]]
    await hit('plan:'+k)
    for(const [i,v] of cases.entries()){
      const r=simulate(w,v).result
      await hit('prediction:'+i+':result:'+(!phone&&i===0?1-r:r))
    }
    await hit('submit');await hit('yes:submit')
    if(!phone){
      await btn('revise').waitFor()
      assert.match(await $('#work').innerText(),/One result differs/)
      assert.equal(await page.locator('.run.wrong .lit').count(),1)
      await hit('revise')
      assert.match(await $('.statusline').innerText(),/Practice · Level 1\s+Original · incorrect/)
      await hit('tab:3')
      await hit('prediction:0:result:'+simulate(w,cases[0]).result)
      await hit('submit')
      await btn('insight').waitFor()
      assert.match(await $('#work').innerText(),/Original verdict · incorrect/)
      await page.reload()
      await btn('revise').waitFor()
      assert.match(await $('#work').innerText(),/One result differs/)
      assert.equal(await page.locator('.run.wrong .lit').count(),1)
    }else{
      await btn('insight').waitFor()
      assert.match(await $('#work').innerText(),/Discovery recorded/)
    }
    await snap('verdict')
    if(phone){
      // Keep a distinct practice model and mark. On reopening the first
      // verdict, proof and notes belong to this encounter, but the original
      // model is for replay only. Check both a live and an archived trial.
      await hit('revise')
      assert.match(await $('.statusline').innerText(),/Practice · Level 1\s+Original · correct/)
      await press($('[data-row="@1"] summary'))
      await $('[data-step="@1"][data-key="name"]').fill('Practice rectangle')
      await hit('tab:0')
      await $('#mark').fill('Practice mark')
      await page.reload()
      await btn('insight').waitFor()
      for(const archived of [false,true]){
        if(archived){
          await hit('menu');await hit('confirm:end');await hit('yes:end')
          await btn('begin').waitFor()
          await hit('fieldbook');await hit('review:0')
          await btn('insight').waitFor()
        }
        await hit('insight')
        assert.doesNotMatch(await $('.notation').innerText(),/Practice rectangle/)
        if(archived)assert.equal(await $('#notes').inputValue(),'Live reflection')
        await $('#notes').fill(archived?'Archive reflection':'Live reflection')
        await hit('proof');await hit('imagine');await select('#mental','1');await hit('checkMind')
        // Force the result panel to render again after asynchronous saves.
        await hit('settings');await press($('[data-pref="contrast"]'));await hit('close')
        assert.match(await $('#work').innerText(),/Discovery recorded/)
        await hit('revise')
        const label=archived?'Review':'Practice'
        assert.match(await $('.statusline').innerText(),new RegExp(label+' · Level 1\\s+Original · correct'))
        assert.match(await $('.rowList').innerText(),/Practice rectangle/)
        await hit('tab:0')
        assert.equal(await $('#mark').inputValue(),'Practice mark')
        await snap(archived?'review':'practice')
      }
      await hit('menu');await hit('leaveReview');await btn('begin').waitFor()
      await page.reload()
      await hit('fieldbook');await press($('#sheet details.fold summary'))
      assert.match(await $('#sheet').innerText(),/of 1 latest mental rehearsals/)
      assert.match(await $('#sheet').innerText(),/1 investigations include a tested claim/)
      await hit('review:0');await hit('insight')
      assert.equal(await $('#notes').inputValue(),'Archive reflection')
      await hit('close');await hit('revise')
      assert.match(await $('.rowList').innerText(),/Practice rectangle/)
    }else{
      // A sealed practice experiment also survives an original-result
      // replay. Intervene must route back to Reveal before allowing a move.
      await hit('revise');await hit('tab:1');await hit('coord:0:2')
      await hit('seal');await btn('reveal').waitFor()
      await page.reload()
      await hit('redirect');await btn('reveal').waitFor()
      assert.match(await $('.statusline').innerText(),/Practice · Level 1\s+Original · incorrect/)
      await hit('reveal');await hit('keep:A')
      assert.match(await $('#work').innerText(),/Check on recordings \(3\)/)
      await hit('fieldbook');await press($('#sheet details.fold summary'))
      assert.match(await $('#sheet').innerText(),/1 corrections that passed in practice/)
      await hit('close')
    }
    assert.deepEqual(errors,[])
    console.log(phone?'Touch drawing, high contrast, reflection and retained practice passed':'Keyboard drawing, correction and protected original verdict passed')
  }catch(e){
    console.error(errors,(await page.locator('body').innerText()).slice(-650))
    if(images)await page.screenshot({path:images+'/path-error.png',fullPage:true})
    throw e
  }finally{await context.close()}
}
}finally{await browser.close();service.close()}
