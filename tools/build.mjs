// Reproducible offline review build. Keep the development fixtures, model
// answers and test infrastructure out of the standalone HTML.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const file=path=>new URL('../'+path,import.meta.url)
const read=path=>readFile(file(path),'utf8')
const compiled=await build({entryPoints:['src/app.mjs'],absWorkingDir:root,bundle:true,write:false,
  format:'iife',platform:'browser',target:['es2022'],charset:'utf8',minify:true,metafile:true})
for(const path of Object.keys(compiled.metafile.inputs)){
  if(!/^src\/[a-z0-9-]+\.mjs$/i.test(path))throw Error('Unexpected dependency '+path)
}
const js=compiled.outputFiles[0].text
const embedded=async(path,mime)=>'data:'+mime+';base64,'+(await readFile(file(path))).toString('base64')
let css=await read('style.css')
for(const font of ['Regular','Regular_Italic']){
  const path='art/'+font+'.woff2'
  css=css.replace('./'+path,await embedded(path,'font/woff2'))
}
const icon=await embedded('favicon.svg','image/svg+xml')
const license=await read('art/OFL.txt')
const html=(await read('index.html'))
  .replaceAll('./favicon.svg',icon)
  .replace(/^  <link rel="(?:preload|modulepreload)"[^>]*>\n/gm,'')
  .replace('  <link id="presentation" rel="stylesheet" href="./style.css" media="print">',()=>'<style>/*\n'+license+'\n*/\n'+css+'</style>')
  .replace('  <script type="module" src="./src/app.mjs"></script>','')
  .replace('</body>',()=>'<script>\n'+js.replaceAll('./favicon.svg',icon)+'\n</script>\n</body>')
if(/(?:src|href)="\.\//.test(html)||/url\(['"]?\.\//.test(html))throw Error('Unbundled resource')
const target='Model-a-Universe.html'
if(process.argv.includes('--check')){
  if(await read(target)!==html)throw Error('Rebuild the offline file with npm run build')
}else await writeFile(file(target),html)
console.log(target,Buffer.byteLength(html),'bytes including fonts and local application')
