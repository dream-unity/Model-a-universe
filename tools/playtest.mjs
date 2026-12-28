// Facilitator tool. Each URL serves a single actual world on its own
// loopback origin. Participant input never goes to this server.
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
import {server} from './serve.mjs'
import {catalog} from '../src/catalog.mjs'
import {emit} from '../lab/export.mjs'

const pairs=[
  ['u01'], ['u03','u14'], ['u15','u30'], ['u23','u44'], ['u37','u53'],
  ['u48','u62'], ['u63','u74'], ['u75','u83'], ['u79','u96'], ['u90','u103']
]
export function assignments(index,order='AB'){
  if(!Number.isInteger(index)||!pairs[index]||!['AB','BA'].includes(order))throw Error('Use a pair number from 0 to 9 and AB or BA.')
  const choices=pairs[index].map(id=>catalog.find(w=>w.id===id))
  if(choices.some(w=>!w||w.retired||w.quarantined||w.approved===false))throw Error('Reassess pairings after the catalogue change.')
  return order==='BA'?choices.reverse():choices
}

export async function openStudy(world){
  const assets=server(),source=emit([world])
  const study=createServer((req,res)=>{
    if(req.method!=='GET'){res.writeHead(405);res.end();return}
    let path
    try{path=new URL(req.url,'http://localhost').pathname}catch{res.writeHead(400);res.end();return}
    if(path==='/model-a-universe/src/catalog.mjs'||path==='/src/catalog.mjs'){
      res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(source)
    }else assets.emit('request',req,res)
  })
  await new Promise((ok,fail)=>study.once('error',fail).listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+study.address().port+'/model-a-universe/'
  return {url,close:()=>study.close()}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [number,order]=process.argv.slice(2)
  const worlds=assignments(Number(number),order)
  const sessions=[]
  try{
    console.log('Use a fresh private browser window. Open one address at a time. Stop with Ctrl+C.')
    for(const world of worlds){
      const run=await openStudy(world)
      sessions.push(run)
      console.log('Session '+sessions.length+' · Fixed level '+world.level+' · '+run.url)
    }
  }catch(e){for(const s of sessions)s.close();throw e}
}
