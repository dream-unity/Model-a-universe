import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root = fileURLToPath(new URL('../',import.meta.url))
const mime = {html:'text/html',css:'text/css',mjs:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2',webp:'image/webp',json:'application/json'}
export function server(){
  return createServer(async(req,res)=>{
    try {
      const path=new URL(req.url,'http://localhost').pathname
      if(path==='/model-a-universe'){res.writeHead(308,{location:path+'/'});res.end();return}
      const file=path.replace(/^\/(model-a-universe\/)?/,'')||'index.html'
      if(!/^(index\.html|style\.css|favicon\.svg|(?:src|art)\/[a-zA-Z0-9._-]+)$/.test(file)) throw Error()
      const data=await readFile(resolve(root,file))
      res.writeHead(200,{'Content-Type':mime[file.split('.').pop()] || 'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(data)
    } catch { res.writeHead(404);res.end() }
  })
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||4173)
  server().listen(port,'127.0.0.1',()=>console.log('Model a Universe at http://127.0.0.1:'+port+'/model-a-universe/'))
}
