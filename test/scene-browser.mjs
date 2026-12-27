// Renderer verification. Only the public spatial coordinates of each
// exploration pair cross into the isolated scene, never a law or a solution.
// MAU_BROWSER=/path/to/chromium node test/scene-browser.mjs
// Add MAU_SCENE_BENCH=1 for the optional, hardware-dependent frame report.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {server} from '../tools/serve.mjs'
import {makeMaterial, outcomes} from '../src/materials.mjs'
import {distance,isReserved,simulate} from '../src/physics.mjs'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {portrait} from '../lab/portraits.mjs'

const kinds=books.length
const captures=[]
const portraits=new Set()
for(const spec of books){
  const w=prepare(spec)
  assert.equal(captures[w.kind],undefined,'Repeated geometry '+w.kind)
  const report=portrait(w)
  assert.ok(Object.values(report).every(t=>t&&!/undefined|NaN|Infinity/.test(t)))
  portraits.add(JSON.stringify(report))
  captures[w.kind]=w.training.slice(0,3).map(([a,b],axis)=>{
    assert.equal(distance(a,b),1)
    assert.notEqual(a[axis],b[axis])
    assert.notEqual(simulate(w,a).result,simulate(w,b).result)
    assert.ok(!isReserved(w,a)&&!isReserved(w,b))
    return [a.slice(0,3),b.slice(0,3)]
  })
}
assert.equal(portraits.size,kinds)
assert.equal(captures.length,kinds)
for(let kind=0;kind<kinds;kind++)for(let level=0;level<=2;level++){
  const {parts,lights}=makeMaterial(kind,level)
  assert.ok(parts.length)
  assert.equal(new Set(outcomes(kind)).size,2)
  for(const p of [...parts,...lights]){
    for(const a of [p.a,p.delta,p.curve]){
      assert.equal(a.length,p.n*p.m*3)
      assert.ok(a.every(Number.isFinite),'Non-finite geometry in '+kind)
    }
  }
}

const serverInstance=server()
await new Promise(resolve=>serverInstance.listen(0,'127.0.0.1',resolve))
const root='http://127.0.0.1:'+serverInstance.address().port+'/model-a-universe/'
const pageErrors=[]
let browser
async function stage(width,height,deviceScaleFactor){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor})
  const page=await context.newPage()
  page.on('pageerror',e=>pageErrors.push(e.stack))
  // Replace the application shell, retaining real module URLs and MIME types.
  await page.route(root,route=>route.fulfill({contentType:'text/html',body:
    '<!doctype html><style>body{margin:0;background:#041315}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>'}))
  await page.goto(root)
  return {page,context}
}

try {
  browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--disable-dev-shm-usage']})
  const {page,context}=await stage(352,318,1)
  const report=await page.evaluate(async captures=>{
    const n=captures.length
    const {createScene}=await import('./src/scene.mjs')
    const {impact,sealAt}=await import('./src/signal.mjs')
    const canvas=document.querySelector('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const scene=createScene(canvas,{motion:false})
    const snap=patch=>{
      scene.set(patch)
      return ctx.getImageData(0,0,canvas.width,canvas.height).data
    }
    // Composite against the actual page colour before comparing luminance.
    const luma=(a,i)=>(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]-16)*a[i+3]/255+16
    const minChanges={effect:Infinity,guard:Infinity,orbit:Infinity,section:Infinity,elevation:Infinity}
    const minMask={...minChanges}
    function identical(a,b,label){
      if(a.length!==b.length||!a.every((value,index)=>value===b[index]))throw Error(label)
    }
    function distinct(a,b,label,kind){
      let pixels=0, silhouette=0
      for(let p=0;p<a.length;p+=4){
        const A=luma(a,p), B=luma(b,p)
        if(Math.abs(A-B)>=8)pixels++
        if((A>=72)!==(B>=72))silhouette++
      }
      if(pixels<40||silhouette<10)throw Error('Indistinct '+label+' in material '+kind)
      minChanges[label]=Math.min(pixels,minChanges[label])
      minMask[label]=Math.min(silhouette,minMask[label])
    }
    const oblique={yaw:-.63,pitch:.33}
    const projections=[{yaw:Math.PI/2,pitch:0},{yaw:0,pitch:Math.PI/2},{yaw:0,pitch:0}]
    let pairs=0
    const listenerOutlines=new Set()
    for(let kind=0;kind<n;kind++){
      for(const [axis,view] of projections.entries()){
        const [from,to]=captures[kind][axis]
        const a=snap({kind,point:from,prior:null,...view,progress:0,result:null,guard:null,soundOnly:false})
        identical(a,snap({point:to}),'Extraneous depth clue '+kind+' axis '+axis)
        const b=snap({...oblique})
        distinct(b,snap({point:from}),'orbit',kind)
        pairs++
      }
      const a=snap({point:[-2,1,2],prior:[1,-2,0],result:1,guard:1})
      identical(a,snap({result:0,guard:0}),'Premature reveal '+kind)
      const b=snap({progress:1})
      const d=snap({result:1})
      distinct(b,d,'effect',kind)
      const e=snap({guard:1})
      distinct(d,e,'guard',kind)
      const undecided=snap({progress:impact})
      identical(undecided,snap({guard:0}),'Rim revealed during first event '+kind)
      const open=snap({progress:sealAt})
      distinct(open,snap({guard:1}),'guard',kind)
      identical(e,snap({progress:1}),'Replay differs '+kind)
      const dark=snap({soundOnly:true})
      identical(dark,snap({point:[-1,2,-1],prior:[-2,-1,1],result:0,guard:0,progress:.56}),
        'Sound-only scene leaks visible information '+kind)
      identical(dark,snap({point:null,prior:null,result:null,guard:null,progress:null}),
        'Listening field requires visible inputs '+kind)
      // Discard colour and luminance. Compare just the outer boundary of
      // the engraved receiver case, sampled on horizontal scan lines.
      const edge=[]
      for(let row=0;row<canvas.height;row+=3){
        let x=0
        while(x<canvas.width&&luma(dark,4*(row*canvas.width+x))<44)x++
        edge.push(x)
      }
      listenerOutlines.add(edge.join(','))
      distinct(dark,snap({pitch:-oblique.pitch}),'elevation',kind)
      if(scene.pick(170,156)!==null)throw Error('Listener leaked a fixed coordinate')
    }
    // The material is translucent behind the selected plane. The two
    // outcomes should still differ in this high-contrast inspection mode.
    for(let kind=0;kind<n;kind++){
      const a=snap({kind,...oblique,point:[0,0,0],prior:null,result:0,guard:1,
        progress:1,soundOnly:false,section:true,contrast:true,quality:'max'})
      const b=snap({result:1})
      distinct(a,b,'section',kind)
    }
    const restored=snap({quality:'auto',section:false,contrast:false})
    ctx.resetTransform()
    ctx.clearRect(0,0,canvas.width,canvas.height)
    canvas.dispatchEvent(new Event('contextrestored'))
    identical(restored,snap({}),'Context restoration lost the settled frame')
    // Independent spherical camera projections with a 5×5×5 lattice.
    // Include all principal views, poles and intermediate orientations.
    let picks=0
    for(let i=0;i<40;i++){
      const yaw=i*Math.PI/7, pitch=(i%9-4)*Math.PI/8
      const s=Math.sin(yaw),t=Math.cos(yaw),p=Math.sin(pitch),q=Math.cos(pitch)
      const fit=Math.max(1.24,Math.abs(s)+Math.abs(t),Math.abs(q)+Math.abs(p)*(Math.abs(s)+Math.abs(t)))
      const {left,top,width,height}=canvas.getBoundingClientRect()
      const unit=197/fit*Math.min(width,height)/1000
      for(let v=-2;v<=2;v++){
        scene.set({yaw,pitch,point:[v,v,v],soundOnly:false,result:0,progress:1,guard:null,section:true})
        for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
          const point=[j,k]
          point.splice(scene.plane(),0,v)
          const [x,y,z]=point
          const col=left+width/2+unit*(x*t+z*s)
          const row=top+height/2+unit*(-x*p*s-y*q+z*p*t)
          if(String(scene.pick(col,row))!==String(point))throw Error('Failed to recover '+point)
          picks++
        }
      }
    }
    scene.destroy()
    if(scene.pick(170,156)!==null)throw Error('Disposed scene still accepts placements')
    const title=createScene(canvas,{hero:true,motion:false})
    title.draw(-1)
    title.draw(0)
    const source=ctx.getImageData(0,0,canvas.width,canvas.height).data
    title.draw(3200)
    const resolved=ctx.getImageData(0,0,canvas.width,canvas.height).data
    if(source.every((value,index)=>value===resolved[index]))throw Error('Intro is static')
    title.destroy()
    return {kinds:n,pairs,picks,listenerOutlines:listenerOutlines.size,minChanges,minMask}
  },captures)
  assert.equal(report.pairs,3*kinds)
  assert.equal(report.picks,5000)
  assert.equal(report.listenerOutlines,kinds)
  console.log('Renderer checks passed in Chromium',browser.version(),report)
  await context.close()

  if(process.env.MAU_SCENE_BENCH==='1'){
    const cases=[
      [false,760,680,1,0,'auto',240],
      [false,390,390,2,0,'auto',240],
      [false,960,810,2,1,'auto',240],
      [true,960,860,1,0,'auto',240],
      [true,390,350,3,0,'auto',240],
      [true,1560,1360,2,0,'auto',150],
      [false,960,810,2,1,'max',120],
      [false,390,390,3,0,'max',120],
      [false,1920,1080,2,1,'max',120]
    ]
    for(const [hero,width,height,dpr,kind,quality,n] of cases){
      const {page,context}=await stage(width,height,dpr)
      const measurement=await page.evaluate(async({hero,kind,quality,n})=>{
        const {createScene}=await import('./src/scene.mjs')
        const canvas=document.querySelector('canvas')
        const scene=createScene(canvas,{hero,kind,quality,point:[2,-1,0],result:1,guard:1,progress:0})
        const intervals=[]
        await new Promise(resolve=>{
          let previous
          function tick(ms){
            if(previous!=null)intervals.push(ms-previous)
            previous=ms
            if(!hero)scene.set({progress:(intervals.length%120)/119})
            if(intervals.length<n)requestAnimationFrame(tick)
            else resolve()
          }
          requestAnimationFrame(tick)
        })
        scene.destroy()
        const fps=values=>1000*values.length/values.reduce((a,b)=>a+b,0)
        const round=x=>Math.round(10*x)/10
        const ordered=intervals.slice().sort((a,b)=>a-b)
        const slowest=ordered.slice(-Math.ceil(n/100))
        return {
          pixels:canvas.width+'×'+canvas.height,
          fps:round(fps(intervals)),settled:round(fps(intervals.slice(n/2))),
          medianMs:round(ordered[Math.floor(n/2)]),
          p99ms:round(ordered[Math.ceil(.99*n)-1]),
          slowestOnePercentMs:round(1000/fps(slowest))
        }
      },{hero,kind,quality,n})
      console.log(JSON.stringify({hero,width,height,dpr,kind,quality,n,...measurement}))
      await context.close()
    }
  }
  assert.deepEqual(pageErrors,[])
} finally {
  await browser?.close()
  serverInstance.close()
}
