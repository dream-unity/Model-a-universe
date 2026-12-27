// Non-musical contact sounds. Count and spacing encode magnitude and direction,
// so a mono listener never has to identify pitch or stereo pan.
export const duration=3200
export const impact=.62
export const sealAt=.84
export function schedule(w,v,out){
  const hits=[]
  function group(at,n,channel,pan){
    const negative=n<0
    for(let i=0;i<=Math.abs(n);i++)hits.push({at:at+i*(negative?.015:.039),pan,rough:negative,channel,texture:((w.kind??0)*7)%11})
  }
  if(w.sense==='sound')v.slice(0,w.history?4:3).forEach((n,i)=>group(.02+i*.136,n,i,Math.sign(n)*.8))
  if(w.sense==='combined')group(.22,v[3],3,Math.sign(v[3])*.8)
  if(out&&w.sense!=='sight'){
    if(out.result!=null)group(impact,out.result,4,0)
    if(out.guard!=null)group(sealAt,out.guard,5,0)
  }
  if(w.level===7&&out?.result!=null)group(.91,out.result?2:0,6,0)
  return hits
}
export function createAudio(){
  let ctx=null,bus=null,cache=[],live=[],gain=.45
  async function enable(){
    try{
      if(!ctx){
        ctx=new AudioContext({latencyHint:'interactive'})
        bus=ctx.createGain()
        bus.gain.value=gain
        bus.connect(ctx.destination)
      }
      if(ctx.state!=='running')await ctx.resume()
      return ctx.state==='running'
    }catch{return false}
  }
  function sample(rough,channel,texture=0){
    const index=texture*16+channel*2+Number(rough)
    if(cache[index])return cache[index]
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*(rough?.034:.053)),ctx.sampleRate)
    const data=buffer.getChannelData(0)
    let seed=139+index,previous=0
    for(let i=0;i<data.length;i++){
      seed=Math.imul(1664525,seed)+1013904223|0
      const white=seed/2147483648,t=i/ctx.sampleRate
      const a=.14+channel*.08+texture*.016
      previous=white*a+previous*(1-a)
      data[i]=(rough?white-previous:previous)*Math.min(1,t*1800)*Math.exp(-t*((rough?145:92)+texture*3))
    }
    cache[index]=buffer
    return buffer
  }
  function cancel(){
    for(const source of live){
      try{source.stop()}catch{}
      source.disconnect()
    }
    live=[]
  }
  function start(events,position,rate){
    cancel()
    if(ctx?.state!=='running'||!gain)return null
    const startAt=ctx.currentTime+.03
    for(const hit of events){
      if(hit.at<position)continue
      const source=ctx.createBufferSource()
      source.buffer=sample(hit.rough,hit.channel,hit.texture)
      if(ctx.createStereoPanner){
        const pan=ctx.createStereoPanner()
        pan.pan.value=hit.pan
        source.connect(pan).connect(bus)
      }else source.connect(bus)
      source.start(startAt+(hit.at-position)*duration/(rate*1000))
      live.push(source)
    }
    // Use the same audio clock for the rendering cursor and the scheduled cues.
    return ()=>ctx.state==='running'?position+(ctx.currentTime-startAt)*rate*1000/duration:null
  }
  return {enable,start,cancel,ready:()=>ctx?.state==='running'&&gain>0,
    volume(v){gain=Math.max(0,Math.min(1,v));if(bus)bus.gain.value=gain},
    close(){cancel();return ctx?.close()}}
}
