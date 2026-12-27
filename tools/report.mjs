// Build release evidence only from complete logs. Durations and frame rates
// are measured numbers, never thresholds for admitting a player's answer.
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {catalog} from '../src/catalog.mjs'
const [cases,environment,endurance,secondRun]=process.argv.slice(2)
if(!cases||!environment||!endurance)throw Error('Pass the editor, performance and endurance JSON files in that order.')
const load=async path=>JSON.parse(await readFile(path,'utf8'))
const [paths,{browser,profiles},race]=await Promise.all([cases,environment,endurance].map(load))
const guarded=secondRun?await load(secondRun):null
if(guarded){
  assert.ok(guarded.elapsedSeconds>=1080&&guarded.accepted>0&&guarded.stale&&guarded.restores&&guarded.late)
  assert.equal(guarded.submissions,guarded.accepted)
}
const stages=['opening','comparison','result']
const one=x=>x.toFixed(1)
const median=values=>{
  const v=values.slice().sort((a,b)=>a-b)
  return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2
}
const row=a=>'| '+a.join(' | ')+' |'
const table=(keys,data)=>[row(keys),row(keys.map(()=>'---')),...data.map(row)].join('\n')
const output=(name,value)=>writeFile(new URL('../docs/'+name,import.meta.url),value)
const csv=[['world','edition','level','stream','view','construction','stage','width_px','height_px','elapsed_ms','frames','fps','p99_ms','slowest_1pct_mean_ms']]
const labels=['desktop','desktop-max','phone','phone-max','uhd','uhd-max','slow-phone']
assert.equal(paths.length,catalog.length*2)
assert.deepEqual(profiles.map(p=>p.name),labels)
assert.ok(race.accepted>0&&race.elapsedSeconds>=5400)
assert.equal(race.submissions,race.accepted)
assert.ok(race.late&&race.stale&&race.restores)
for(const w of catalog)for(const alt of [false,true]){
  const group=paths.filter(p=>p.id===w.id&&p.alt===alt&&p.version===w.version)
  assert.equal(group.length,1,w.id+' must have both complete editor traces')
  const p=group[0]
  assert.ok(p.feedback.some(t=>t.includes('Discovery recorded')),w.id+' has no earned discovery')
  assert.equal(p.width,alt?375:1366)
  for(const stage of stages){
    const s=p.timing[stage]
    assert.ok(s.px[0]>0&&s.px[1]>0&&s.ms>=2500&&s.frames>0&&s.fps>0&&s.slowestPercentMs>=s.p99ms)
    csv.push([p.id,w.version,w.level,w.sense,alt?'mobile':'desktop',alt?'alternative':'primary',stage,...s.px,
      s.ms,s.frames,s.fps,s.p99ms,s.slowestPercentMs])
  }
}
const summary=[]
for(const alt of [false,true])for(const stage of stages){
  const samples=paths.filter(p=>p.alt===alt).map(p=>p.timing[stage])
  const values=samples.map(s=>s.fps)
  summary.push([alt?'Mobile':'Desktop',stage,samples.length,one(median(values)),one(Math.min(...values)),one(median(samples.map(s=>s.slowestPercentMs)))])
}
const m=[]
for(const p of profiles)for(const name of ['title','opening','decisive','result']){
  const s=p[name],f=s.frameMs
  const resized=s.initial.join('×')!==s.raster.join('×')
  m.push([p.name,name,(resized?s.initial.join('×')+' → ':'')+s.raster.join('×'),s.fps,s.movingFps??'—',f.n,f.median,f.p99,f.worstPercentMean,f.max])
}
const overall=table(['Profile','CSS view','Density','First paint¹','Menu ready','Input queue median','Next frame median','Next frame P99','Peak sampled JS MiB','Clock offset'],
  profiles.map(p=>[p.name,p.width+'×'+p.height,p.dpr,p.cold.firstContent??'—',p.cold.lobby,p.inputQueueMs.median,p.inputToFrameMs.median,
    p.inputToFrameMs.p99,Math.max(...['title','opening','decisive','result'].map(k=>p[k].heapMiB)),p.clockOffset]))
const totals=csv.slice(1).reduce((a,r)=>({ms:a.ms+r[9],frames:a.frames+r[10]}),{ms:0,frames:0})
const markdown=`# Local browser measurements

Two tests answer different questions. The full catalogue run measures every investigation at two sizes. The reference run compares the same session across display densities, quality settings and a throttled connection. These are headless Chromium ${browser} observations on a shared Linux host. They do not certify a physical phone, human perception, a particular graphics card or a guaranteed frame rate.

## Entire local catalogue

[Per-world measurements](frames.csv) contain ${csv.length-1} event windows from ${paths.length} complete editor sessions. They comprise ${totals.frames.toLocaleString('en-US')} frame callbacks over ${one(totals.ms/60000)} minutes of measured playback. Every run started a new synthetic profile, used the displayed editor controls and ended in a successful verdict. The test selected one real world at a time by restricting the available queue. It never populated a model by writing application state.

${table(['Layout','Moment','Worlds','Median FPS','Lowest session FPS','Median slowest 1% in ms'],summary)}

Desktop used the first construction at 1366 × 768 with density 1. Mobile used the alternative at 375 × 812 with density 2 and a touch-capable viewport. Both used maximum graphics, full motion and the raw equivalent signal option. The harness activated the controls using DOM click and change events. Separate tests used browser taps and the keyboard. Each frame sample begins when the view is present and ends when the replay control returns to rest. The frame count includes the first callback, so a short trace can produce a value slightly above the display cadence. Static frames and sound-only scenes place less demand on rendering. The persistence run and some other checks shared the host during sampling. After the extra originality review, both constructions of u01, u07 and u21 were retested at version 2. The table includes only the measurements of the current versions. Other investigations ran before a change to the initial loading styles and practice restoration. Those changes were checked separately on the final build.

## Cold start and interaction

${overall}

¹ All times are milliseconds. First paint here means the browser’s first contentful paint. Menu ready is the first appearance of the Begin button. This is a different milestone from the final font load. The cache was disabled in a fresh context for each run. The slow-phone profile imposed 150 ms latency, 1.5 Mbit/s down and 0.75 Mbit/s up through Chromium’s network emulation. The other profiles used the loopback server. Profiles ending in max select maximum detail before the frame samples. Others use adaptive quality.

Input queue is the interval from the pointer event timestamp to its handling. Next frame measures from the same event timestamp to the next animation callback, including work done by the page. The test sampled ${profiles.map(p=>p.inputToFrameMs.n).join(', ')} pointer events in profile order. JS memory is the largest of four heap samples from Chromium. It excludes native and graphics memory, and depends on garbage collection.

Clock offset measures the first Level 4 event label on the audio clock against the first scheduled result click. A positive value means the label arrived after the scheduled click. This measures scheduling and browser presentation logic. It cannot measure speaker, headset or display latency. The deterministic checks also decode every audio signal at three playback speeds and validate the raw equivalent.

## Reference session frame intervals

${table(['Profile','Moment','Canvas pixels','FPS','Moving FPS','Intervals','Median ms','P99 ms','Worst 1% mean ms','Max ms'],m)}

The viewport includes the interface, so the experiment canvas takes only part of the display. The UHD profile is 1920 × 1080 CSS pixels at density 2. The [renderer report](scene.md) separately covers a 3840 × 2160 canvas. Arrowed sizes are actual adaptive changes. Opening, decisive comparison and result windows last approximately 3.25 seconds. Moving FPS uses the intervals whose event cursor is between 30% and 96%. The title has no event cursor. The slowest 1% is the arithmetic mean of the longest ceiling of one percent of the sampled intervals. These measurements include frame scheduling overhead. Sustained 60 FPS was not demonstrated on all configurations.

## Long-lived storage

Chromium ${race.engine} exercised the storage and grading layers in two real tabs for ${race.elapsedSeconds} seconds. Across ${race.profiles} synthetic profiles, ${race.accepted} of ${race.submissions} intended submissions were committed once. There were ${race.stale} simultaneous stale attempts, ${race.late} late attempts and ${race.restores} refresh checks. This run started with an earlier Level 1 catalogue and kept that edition fixed as the remaining development work proceeded. It tested persistence and progression independently of rendering. Separate fresh-profile tests exercised the subsequent generation safeguard, latest laws and UI reload path.

${guarded?`A second run used the current store with its generation check and the revised seam experiment. It preceded the replacement of the opening law. The uninterrupted offline campaign subsequently checked all 110 current editions in one fieldbook. Over ${guarded.elapsedSeconds} seconds, ${guarded.accepted} of ${guarded.submissions} intended submissions committed exactly once across ${guarded.profiles} new profiles. The store rejected ${guarded.stale} competing attempts and ${guarded.late} delayed attempts. There were ${guarded.restores} reload checks. The two runs overlapped and their elapsed times cannot be added to measure the duration of the development session.` : ''}

## Reproduction

Use a recent Chromium executable and export its path as MAU_BROWSER. Run these commands from the repository root after installing development dependencies. The measurements are for this execution and will vary on another machine.

\`\`\`sh
MAU_MOTION=1 MAU_REPORT=editor.json node test/editor-browser.mjs
MAU_REPORT=profile.json node test/performance.mjs
node test/endurance.mjs 90 > endurance.json
node test/endurance.mjs 18 > guarded.json
node tools/report.mjs editor.json profile.json endurance.json guarded.json
\`\`\`
`
await output('frames.csv',csv.map(r=>r.join(',')).join('\n')+'\n')
await output('performance.md',markdown)
console.log({worlds:catalog.length,recordings:paths.length,windows:csv.length-1,...totals})
