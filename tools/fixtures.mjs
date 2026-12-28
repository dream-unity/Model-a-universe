// Dedicated, opt-in loopback server for development material.
// No changes to the player server, domains, service workers or storage.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const files=new Set(['lab/fixtures.html','lab/workshop.mjs','lab/fixtures.mjs','lab/notation.mjs',
  'lab/fixture-readings.mjs','lab/spatial-view.mjs','lab/listening-view.mjs','lab/possibility-view.mjs','src/model.mjs'])
export function laboratory(){
  return createServer(async(req,res)=>{
    try{
      const path=req.url==='/'?'lab/fixtures.html':req.url.slice(1)
      if(!files.has(path)||req.method!=='GET')throw Error()
      const data=await readFile(new URL('../'+path,import.meta.url))
      res.writeHead(200,{'Content-Type':(path.endsWith('html')?'text/html':'text/javascript')+'; charset=utf-8',
        'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"})
      res.end(data)
    }catch{res.writeHead(404);res.end()}
  })
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||4174)
  laboratory().listen(port,'127.0.0.1',()=>console.log('Development fixtures at http://127.0.0.1:'+port+'/'))
}
