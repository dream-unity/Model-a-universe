import test from 'node:test'
import assert from 'node:assert/strict'
import {createScene} from '../src/scene.mjs'

// Instrument paint submissions and the clock independently. The Chromium
// suite covers pixels and pointer placement with the real drawing API.
function instrument(t){
  const empty=()=>{}
  const gradient=()=>({addColorStop:empty})
  let paints=0,skies=0,now=1,resize,frame,transfer
  const pen={
    arc:empty,beginPath:empty,bezierCurveTo:empty,closePath:empty,ellipse:empty,
    createLinearGradient:gradient,createRadialGradient:gradient,fill:empty,
    fillRect:empty,fillText:empty,lineTo:empty,moveTo:empty,resetTransform:empty,
    restore:empty,rotate:empty,save:empty,setLineDash:empty,setTransform:empty,
    stroke:empty,translate:empty,drawImage(layer,...rect){
      paints++
      transfer=[layer.width,layer.height,...rect]
    }
  }
  const canvas={clientWidth:1920,clientHeight:1080,getContext:()=>pen,
    addEventListener:empty,removeEventListener:empty}
  const mocks={
    window:{devicePixelRatio:2},performance:{now:()=>now},
    document:{createElement:()=>({getContext(){skies++;return pen}})},
    requestAnimationFrame(fn){frame=fn;return 1},cancelAnimationFrame:empty,
    ResizeObserver:class{constructor(fn){resize=fn}observe(){}disconnect(){}}
  }
  for(const [key,value] of Object.entries(mocks)){
    const original=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{value,configurable:true})
    t.after(()=>original?Object.defineProperty(globalThis,key,original):delete globalThis[key])
  }
  return {canvas,transfer:()=>transfer,paints:()=>paints,skies:()=>skies,advance:dt=>now+=dt,
    resize:()=>resize(),tick:dt=>frame(now+=dt)}
}

test('a cached lead-in cannot promote a replay or downsample it under pressure',t=>{
  const f=instrument(t)
  const scene=createScene(f.canvas,{progress:0,result:1})
  for(const elapsed of [16,65])for(let i=1;i<60;i++){
    f.advance(elapsed)
    scene.set({progress:i/200})
  }
  assert.equal(f.paints(),1)
  assert.equal(f.skies(),1)
  assert.equal(f.canvas.height,2160)
  for(let i=0;i<7;i++){
    f.advance(65)
    scene.set({progress:.4+i/100})
  }
  assert.equal(f.paints(),8)
  assert.equal(f.canvas.height,1440,'actual moving frames still adjust detail before density')
  scene.set({quality:'max'})
  assert.equal(f.canvas.height,2160)
  scene.destroy()
})

test('the initial size notification shares a title frame and real resizes still paint',t=>{
  const f=instrument(t)
  const scene=createScene(f.canvas,{hero:true,quality:'max'})
  f.advance(2)
  f.resize()
  assert.equal(f.paints(),1)
  f.tick(16)
  assert.equal(f.paints(),2)
  f.canvas.clientWidth=1024
  f.resize()
  f.tick(16)
  assert.equal(f.paints(),3)
  assert.equal(f.canvas.width,2048)
  scene.set({motion:false})
  f.resize()
  scene.draw(0)
  assert.equal(f.paints(),4)
  scene.destroy()
})

test('the sky omits only transparent margins at native resolution in both orientations',t=>{
  const f=instrument(t)
  const scene=createScene(f.canvas,{quality:'max',hero:true,motion:false})
  assert.deepEqual([f.canvas.width,f.canvas.height],[3840,2160])
  assert.deepEqual(f.transfer(),[3348,2160,492,0,2856,2160,492,0,2856,2160])
  scene.set({hero:false})
  assert.deepEqual(f.transfer(),[3046,2160,794,0,2252,2160,794,0,2252,2160])
  scene.set({contrast:true,kind:2})
  assert.equal(f.skies(),2)
  f.canvas.clientWidth=1080
  f.canvas.clientHeight=1920
  f.resize()
  assert.deepEqual([f.canvas.width,f.canvas.height],[2160,3840])
  assert.deepEqual(f.transfer(),[2160,3046,0,794,2160,2252,0,794,2160,2252])
  scene.destroy()
})

test('persistent title pressure parks only the ornament and preserves a sharp, resizable still',t=>{
  const f=instrument(t)
  const scene=createScene(f.canvas,{hero:true,quality:'auto'})
  for(let i=0;i<10;i++)f.tick(120)
  const still=f.paints()
  assert.ok(still<10)
  assert.equal(f.canvas.height,2160)
  f.resize()
  f.tick(200)
  assert.equal(f.paints(),still)
  f.canvas.clientWidth=1300
  f.resize()
  assert.equal(f.canvas.width,2600)
  assert.equal(f.paints(),still+1)
  scene.set({hero:false,result:1,progress:0})
  const before=f.paints()
  for(let i=0;i<10;i++){
    f.advance(120)
    scene.set({progress:.4+i*.04})
  }
  assert.equal(f.paints(),before+10)
  scene.destroy()
})
