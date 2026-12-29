import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { extname,join,resolve } from 'node:path'
import { execFile,execFileSync,spawn } from 'node:child_process'
import { promisify } from 'node:util'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { scanLocal } from '../src/local.ts'

const git=(...args:string[])=>execFileSync('git',args,{encoding:'utf8'}).trim()
const root='.fieldswap/third-party'
const {revision,files,page,patch,options}=JSON.parse(readFileSync('experiments/unseen.json','utf8'))
assert.equal(git('-C',root,'rev-parse','HEAD'),revision)
assert.equal(git('-C',root,'status','--porcelain'),'')
for(const file of ['src/scan.ts','src/detect.ts','src/observe.ts','src/local.ts','src/template.ts']){
  assert.equal(git('hash-object',file),git('rev-parse','bc83a87:'+file))
}
const mode=process.argv[2]
assert.ok(['first','challenge'].includes(mode))
let planted=mode==='challenge'
const mime:Record<string,string>={'.html':'text/html','.css':'text/css','.js':'text/javascript',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'}
const resources=new Map<string,Buffer>()
for(const [url,file] of Object.entries<string>(files))resources.set(url,readFileSync(join(root,file)))
const clean=resources.get(patch.path)!.toString()
assert.equal(clean.split(patch.before).length,2)
const broken=Buffer.from(clean.replace(patch.before,()=>patch.after))
let loads=0,failures=0
const server=createServer((req,res)=>{
  const path=req.url!
  if(req.method!=='GET'||!resources.has(path)){failures++;res.writeHead(404).end();return}
  if(path===page)loads++
  res.setHeader('content-type',(path===page?'text/html':mime[extname(path)])||'application/octet-stream')
  res.end(planted&&path===patch.path?broken:resources.get(path))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
try{
  const address=server.address()
  assert.ok(address&&typeof address==='object')
  const config={...options,url:'http://127.0.0.1:'+address.port+page,assets:[...resources.keys()].filter(k=>k!==page)}
  if(mode==='first'){
    const browser=await chromium.launch({channel:'chrome'})
    const events={pages:0,domReady:0,pageErrors:0,consoleErrors:0,apiResponses:0}
    browser.on('context',context=>context.on('page',p=>{
      events.pages++
      p.on('domcontentloaded',()=>events.domReady++)
      p.on('pageerror',()=>events.pageErrors++)
      p.on('console',m=>{if(m.type()==='error')events.consoleErrors++})
      p.on('response',r=>{if(r.url()===new URL(config.endpoint,config.url).href&&r.ok())events.apiResponses++})
    }))
    const start=Date.now()
    try{
      console.log(browser.version())
      const report=await scanLocal(browser,config)
      console.log(JSON.stringify({findings:report.findings.map(({verdict,reason},i)=>[i+1,verdict,reason]),blocked:report.blocked}))
    }finally{console.log(events,'ms',Date.now()-start);await browser.close()}
  }else{
    const dir=mkdtempSync('.fieldswap/unseen-')
    const file=join(dir,'config.json')
    const spec=join(dir,'binding.spec.ts')
    writeFileSync(file,JSON.stringify(config))
    const child=spawn(process.execPath,['src/cli.ts',file,'--confirm','--export',spec],{stdio:['pipe','inherit','inherit']})
    child.stdin.end(process.argv[3]+'\n'+process.argv[4]+'\nyes\n')
    const [code]=await once(child,'exit')
    assert.equal(code,0,'Challenge confirmation failed')
    const source=readFileSync(spec,'utf8')
    const pw=join(dir,'playwright.config.ts')
    writeFileSync(pw,"export default {testDir:'.',respectGitIgnore:false,workers:1,use:{channel:'chrome'}}")
    for(planted of [true,false]){
      const result=await promisify(execFile)(process.execPath,['node_modules/@playwright/test/cli.js','test','--config',pw,'--reporter=json'],
        {env:{...process.env,FIELDSWAP_CONFIG:resolve(file)}}).then(r=>({...r,code:0}),e=>e)
      const report=JSON.parse(result.stdout)
      const test=report.suites[0]?.specs[0]?.tests[0]?.results[0]
      console.log(planted?'planted':'restored',result.code,test?.status,'binding assertion',!!test?.error?.message.includes('Binding mismatch'))
      assert.equal(readFileSync(spec,'utf8'),source)
      assert.equal(report.errors.length,0)
      assert.equal(result.code,planted?1:0)
      assert.equal(test.status,planted?'failed':'passed')
      if(planted)assert.match(test.error.message,/Binding mismatch/)
    }
  }
}finally{server.close();console.log({loads,failures})}
