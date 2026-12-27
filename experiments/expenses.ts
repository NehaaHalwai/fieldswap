import { createServer } from 'node:http'
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { launch } from './browser.ts'
import { scanLocal } from '../src/local.ts'

const start = performance.now()
const folder = '.fieldswap/expenses'
const revision = 'c29d349737bbe6b83cf1c8f54241e19f6dec7d28'
const engine = '8de78de985e6a424535f010e0afbc162d6d0c9e9'
const git = (...args:string[]) => execFileSync('git',args,{encoding:'utf8'}).trim()
if (git('-C',folder,'rev-parse','HEAD') !== revision || git('-C',folder,'status','--porcelain'))
  throw Error('Expected the pinned clean checkout')
if (git('diff','--name-only',engine,'--','src')) throw Error('Engine changed since selection')

const assets = ['/styles.css','/script.js','/images/favicon-32x32.png','/images/logo.svg']
const files = new Set(['/index.html','/data.json',...assets])
const mime: Record<string,string> = {'.css':'text/css','.html':'text/html','.js':'text/javascript',
  '.json':'application/json','.png':'image/png','.svg':'image/svg+xml'}
let loads=0, appErrors=0, fileErrors=0
const server = createServer((req,res)=>{
  const path = req.url==='/' ? '/index.html' : req.url!
  if(req.method!=='GET' || !files.has(path)){fileErrors++; res.writeHead(404).end(); return}
  if(path==='/index.html') loads++
  res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'})
  res.end(readFileSync(join(folder,path)))
})
const template = JSON.parse(readFileSync(join(folder,'data.json'),'utf8'))
const probes = Object.fromEntries(template.map((_:unknown,i:number)=>['/'+i+'/amount',[10+i,70+i]]))
const browser = await launch()
try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const address = server.address()
  if(!address || typeof address==='string') throw Error('No local port')
  // Passive diagnostics only. Do not send the observer any labels or change the app.
  const create = browser.newContext.bind(browser)
  browser.newContext = async options=>{
    const context = await create(options)
    context.on('console',message=>{
      if(message.type()==='error' && message.text().includes('displayCurrentAmount')) appErrors++
    })

    return context
  }
  const scanStart=performance.now()
  const result=await scanLocal(browser,{url:'http://127.0.0.1:'+address.port+'/',endpoint:'/data.json',
    template,probes,assets})
  console.log(JSON.stringify({browser:browser.version(), setupMs:Math.round(scanStart-start),
    scanMs:Math.round(performance.now()-scanStart),loads,fileErrors,appErrors,...result},null,2))
} finally {server.close(); await browser.close()}
