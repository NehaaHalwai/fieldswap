import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {execFile} from 'node:child_process'
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {scanLocal} from '../src/local.ts'
import {exportTest} from '../web/export.ts'

await mkdir('.fieldswap',{recursive:true})
const dir=await mkdtemp('.fieldswap/audit-')
let mode='normal'
const app=createServer((req,res)=>{
  res.writeHead(mode==='error'?404:200,{'content-type':'text/html; charset=utf-8'})
  if(req.url?.startsWith('/fixture.html')){
    res.end(`<b aria-label="Pay now" ${mode==='hidden'?'hidden':''}></b>
      <script>fetch('/api/checkout.json',{method:'${mode==='post'?'POST':'GET'}'}).then(r=>r.json()).then(d=>{
        document.querySelector('b').textContent=${mode==='private'?"'privateTextMarker'":"'₹'+d.total"}
      })</script>`)
    return
  }
  res.end(`<b aria-label="${mode==='reused'?'Store credit':'Pay now'}" id="due"></b>
    <script>fetch('/order').then(r=>r.json()).then(d=>document.querySelector('b').textContent=d.due)
    fetch('/other',{method:'SensitiveMarker'}).catch(()=>{})</script>`)
})
app.listen(0,'127.0.0.1')
await once(app,'listening')
const addr=app.address()
assert.ok(addr&&typeof addr==='object')
const url='http://127.0.0.1:'+addr.port+'/'
const config={url,endpoint:'/order',baseline:{due:7},probes:{due:[8,9] as [number,number]}}
const file=dir+'/config.json'
const pw=dir+'/playwright.config.ts'
await writeFile(file,JSON.stringify(config))
await writeFile(pw,"export default {testDir:'.',respectGitIgnore:false,workers:1,use:{channel:'chrome'}}")
const invoke=(args:string[],input='')=>new Promise<{code:number,out:string}>((done,reject)=>{
  const child=execFile(process.execPath,args,{env:{...process.env,FIELDSWAP_CONFIG:file,FIELDSWAP_URL:url}},(e,out)=>{
    if(e&&typeof e.code!=='number')return reject(e)
    done({code:Number(e?.code??0),out})
  })
  child.stdin!.end(input)
})
async function run(name:string){
  const run=await invoke(['node_modules/@playwright/test/cli.js','test',name,'--config',pw,'--reporter=json'])
  const report=JSON.parse(run.out)
  assert.equal(report.errors.length,0)
  assert.equal(report.suites.length,1)
  return report.suites[0].specs[0].tests[0].results[0]
}
const samples=[7,8,9].map(total=>({items:2,subtotal:7,total}))
await writeFile(dir+'/public.spec.ts',exportTest('checkout','Pay now','total',samples,true))
try{
  await test('blocked summaries omit arbitrary method strings',async()=>{
    const browser=await chromium.launch({channel:'chrome'})
    try{
      const result=await scanLocal(browser,config)
      assert.ok(result.blocked.some(b=>b.reason==='method'))
      assert.doesNotMatch(JSON.stringify(result.blocked),/sensitivemarker/i)
    }finally{await browser.close()}
  })
  await test('an HTTP error page cannot establish a followed binding',async()=>{
    mode='error'
    const browser=await chromium.launch({channel:'chrome'})
    try{await assert.rejects(scanLocal(browser,config),/HTTP 404/)}
    finally{await browser.close()}
  })
  await test('a different labeled target reusing the same selector cannot pass',async()=>{
    mode='normal'
    const result=await invoke(['src/cli.ts',file,'--confirm','--export',dir+'/local.spec.ts'],'1\n1\nyes\n')
    assert.equal(result.code,0)
    mode='reused'
    const replay=await run('local.spec.ts')
    assert.equal(replay.status,'failed')
    assert.match(replay.error.message,/identity/)
  })
  for(const [variant,reason] of [['post',/expected a GET/i],['error',/fixture page/i]] as const){
    await test('playground export refuses '+variant+' responses',async()=>{
      mode=variant
      const replay=await run('public.spec.ts')
      assert.equal(replay.status,'failed')
      assert.match(replay.error.message,reason)
    })
  }
  await test('a hidden playground target cannot pass',async()=>{
    mode='hidden'
    const replay=await run('public.spec.ts')
    assert.equal(replay.status,'failed')
    assert.match(replay.error.message,/visible/)
  })
  await test('playground assertion failure omits unexpected rendered text',async()=>{
    mode='private'
    const replay=await run('public.spec.ts')
    assert.equal(replay.status,'failed')
    assert.match(replay.error.message,/binding mismatch/)
    assert.doesNotMatch(replay.error.message,/privateTextMarker/)
  })
  await test('playground export rejects extra response fields',()=>{
    assert.throws(()=>exportTest('checkout','Pay now','total',samples.map(s=>({...s,privateMarker:123})),true))
  })
}finally{app.close()}
