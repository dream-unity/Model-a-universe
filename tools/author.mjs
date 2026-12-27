import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {editions} from '../src/editions.mjs'
import {versions} from '../lab/versions.mjs'
import {portrait} from '../lab/portraits.mjs'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {recodeSummary} from '../lab/recode.mjs'
import {screen} from '../lab/similarity.mjs'
import {review} from '../lab/review.mjs'
import {record} from '../lab/record.mjs'
import {register} from '../lab/history.mjs'
import {emit} from '../lab/export.mjs'
import {evaluate,demonstration,sharedMechanisms} from '../lab/admission.mjs'
import {domain,simulate} from '../src/physics.mjs'
import {gradeWorld} from '../src/assess.mjs'
import assert from 'node:assert/strict'
const print=data=>console.log(JSON.stringify(data,null,2))
const [mode='--check',item]=process.argv.slice(2)
const file=path=>new URL('../'+path,import.meta.url)
if(mode==='--candidate'){
  // Candidate modules contain executable code. Only import trusted local files.
  const {default:candidate}=await import(pathToFileURL(resolve(item)))
  const test=evaluate(candidate)
  print(test)
  if(test.result==='rejected')process.exitCode=1
}else if(mode==='--recode')print(recodeSummary(books.map(prepare),register))
else if(mode==='--demo')print(demonstration())
else if(['--check','--write','--inspect','--pairs'].includes(mode)){
  const worlds=books.map(prepare)
  const {total,earlier,orientations,nearest,uncertain,pairs}=screen(worlds,register)
  uncertain.push(...sharedMechanisms(worlds,register))
  if(uncertain.length){
    print(uncertain)
    throw Error('Quarantined. Review duplicate or ambiguous mechanisms before returning to play.')
  }
  if(mode==='--pairs')print(pairs)
  else if(mode==='--inspect'){
    const w=worlds.find(w=>item===w.id)
    if(!w)throw Error('Unknown id. Try --inspect u01')
    const attempt=record(w)
    print({...review(w),art:portrait(w),rule:String(w.rule),nearest:nearest[w.id],attempt,judgement:gradeWorld(w,attempt)})
  }else{
    const records=worlds.map(review)
    const counts=Array.from({length:10},(_,i)=>records.filter(r=>r.level===i+1).length)
    assert.ok(counts.every(n=>n>=11),'Insufficient replacement capacity')
    const runtime=emit(worlds)
    // Treat emitted code as a separate implementation. Catch unbound helper
    // names and differences in closures before replacing a known-good build.
    const {catalog}=await import('data:text/javascript;base64,'+Buffer.from(runtime).toString('base64'))
    for(const [i,w] of worlds.entries())for(const v of domain(w)){
      assert.deepEqual(simulate(catalog[i],v),simulate(w,v),w.id)
    }
    const previous=JSON.parse(await readFile(file('lab/versions.json'),'utf8'))
    const manifest=versions(catalog,editions,previous)
    const first=worlds[0],trial=record(first)
    const recording={clock:'Monotonic ticks in a reproducible editor replay. No human data.',trial,result:gradeWorld(first,trial)}
    const rows=records.map(r=>{
      const near=nearest[r.id],example=near.difference
      const relation=near.transform+(near.inverted?' · inverse':'')
      return '| '+[r.level,r.id,r.channels,r.creativeDemand,r.premise,near.right,near.phi,relation,example.point.join(',')+
        ' → '+example.actual+' vs '+example.imported].join(' | ')+' |'
    })
    const table=[
      '# Local originality register','',
      'This development file contains answers. The player build excludes it.','',
      'Every live candidate was compared with every other candidate and the historical register. The index shows the strongest absolute correlation across the tested transformations. The listed transformation minimises disagreements and may differ from the one maximising correlation. The last column is a legal intervention where the translated rule fails. See the authoring guide for the limits of this comparison and the review procedure.','',
      'Run `npm run author -- --inspect u01` with any ID for its full executable record. `npm run author -- --pairs` reports every comparison.','',
      '| Level | ID | Evidence | Demand | Mechanism | Closest | Max abs φ | Translation | Case → actual vs imported |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
      ...rows,'','## Reserved and retired','',
      ...register.map(r=>'- **'+r.id+'** — '+r.premise),''
    ].join('\n')
    const files=[['src/catalog.mjs',runtime],['lab/versions.json',JSON.stringify(manifest,null,2)+'\n'],['docs/register.md',table],['docs/investigation.json',JSON.stringify(recording,null,2)+'\n']]
    for(const [path,data] of files){
      if(mode==='--write')await writeFile(file(path),data)
      else if(await readFile(file(path),'utf8')!==data)throw Error(path+' is stale. Run npm run author -- --write')
    }
    print({worlds:worlds.length,perLevel:counts,accessibleAndHidden:records.reduce((s,r)=>s+r.cases,0),editorSolutions:records.length*2,
      livePairs:total,historicalPairs:earlier,transformations:orientations,quarantined:uncertain.length,mode})
  }
}else throw Error('Options: --write, --check, --inspect ID, --pairs, --candidate PATH, --recode or --demo')
