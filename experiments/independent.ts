import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { extname, join } from 'node:path'
import { launch } from './browser.ts'
import { scanLocal } from '../src/local.ts'

const mode = process.argv[2] ?? 'pristine'
const postFix = mode==='post-fix' || mode==='post-fix-challenge'
const clean = mode==='pristine' || mode==='post-fix'
if (!postFix && !['pristine','manual','sealed'].includes(mode)) throw Error('Invalid run mode')
if (postFix) console.log('Post-fix rerun only:', mode)
const frozen = 'ebca8435e23ee12343b8aacd8f6d8191a8ee7b0c'
const revision = '8a3dea3a59d66ea6b370985c9ac5ab779f830504'
const git = (...args:string[])=>execFileSync('git',args,{encoding:'utf8'}).trim()
const folder = clean ? '.fieldswap/upstream' : '.fieldswap/challenge'
for (const file of ['src/detect.ts','src/scan.ts','src/observe.ts','src/local.ts','src/template.ts']) {
  if (postFix && file==='src/scan.ts') continue
  if (git('hash-object',file)!==git('rev-parse',frozen+':'+file)) throw Error('Baseline mismatch: '+file)
}
if (clean) {
  if (git('-C',folder,'rev-parse','HEAD')!==revision || git('-C',folder,'status','--porcelain'))
    throw Error('Use a clean pinned upstream checkout')
}
const assets = ['/js/main.js','/assets/css/style.css','/assets/images/favicon-32x32.png',
  ...['reaction','memory','verbal','visual'].map(name=>'/assets/images/icon-'+name+'.svg')]
const files = new Set(['/index.html','/data.json',...assets])
const mime:Record<string,string> = {'.html':'text/html','.css':'text/css','.js':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml','.png':'image/png'}
const server = createServer((req,res)=>{
  const path = req.url==='/' ? '/index.html' : req.url!
  if (req.method!=='GET' || !files.has(path)) { res.writeHead(404).end(); return }
  try {
    const body = readFileSync(join(folder,path))
    res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store',
      'Content-Security-Policy':"default-src 'self'; connect-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com"})
    res.end(body)
  } catch { res.writeHead(404).end() }
})
server.listen(mode==='manual'?4179:0,'127.0.0.1')
await once(server,'listening')
const address = server.address()
if (!address || typeof address==='string') throw Error('No loopback port')
const url = 'http://127.0.0.1:'+address.port+'/'
if (mode==='manual') {
  console.log('Ready at '+url+' — edit .fieldswap/challenge/data.json, save and refresh. Ctrl+C stops the server.')
} else {
  try {
    const template = JSON.parse(readFileSync(join(folder,'data.json'),'utf8'))
    const probes = Object.fromEntries([0,1,2,3].map(i=>['/'+i+'/score',[31+i,91-i] as [number,number]]))
    const browser = await launch()
    try {
      const started = performance.now()
      const result = await scanLocal(browser,{url,endpoint:'/data.json',template,probes,assets})
      const record = {browser:browser.version(),ms:Math.round(performance.now()-started),...result}
      if (clean || postFix) console.log(JSON.stringify(record,null,2))
      else {
        const summary = {browser:record.browser,ms:record.ms,blocked:record.blocked,
          observations:record.findings.map(({verdict,reason})=>({verdict,reason}))}
        writeFileSync('.fieldswap/sealed.json',JSON.stringify(summary),{flag:'wx'})
        console.log('Private comparison recorded.')
      }
    } finally {await browser.close()}
  } finally {server.close()}
}
