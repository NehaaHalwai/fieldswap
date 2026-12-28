import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join, resolve } from 'node:path'

function invoke(args:string[],input='',env=process.env){
  return new Promise<{code:number,output:string}>((done,reject)=>{
    const child=execFile(process.execPath,args,{env},(error,out,err)=>{
      if(error && typeof error.code!=='number')return reject(error)
      done({code:Number(error?.code??0),output:out+err})
    })
    child.stdin!.end(input)
  })
}

await mkdir('.fieldswap',{recursive:true})
const dir=await mkdtemp('.fieldswap/regression-')
const file=join(dir,'private.json')
const spec=join(dir,'binding.spec.ts')
let fixed=false
const unexpected:string[]=[]
const app=createServer((req,res)=>{
  if(req.url!=='/private-order'){unexpected.push('unexpected server request');res.writeHead(404).end();return}
  res.setHeader('content-type','text/html')
  res.end(`<main><p>Amount due <b id="privateValue"></b></p><i id="constant">15</i></main>
    <script>
    fetch('/undeclared').catch(()=>{})
    fetch('/write',{method:'POST'}).catch(()=>{})
    Promise.all(['/private-cart','/private-settings'].map(path=>fetch(path).then(r=>r.json())))
      .then(([cart,settings])=>document.querySelector('b').textContent=settings.symbol+cart.lines[0].${fixed?'due':'base'})
    </script>`)
})
await new Promise<void>(r=>app.listen(0,'127.0.0.1',r))
try{
  const addr=app.address()
  assert.ok(addr && typeof addr==='object')
  const config={url:'http://127.0.0.1:'+addr.port+'/private-order',endpoint:'/private-cart',
    template:{lines:[{base:79241,due:79241,description:'syntheticMarker'}]},
    probes:{'/lines/0/base':[80001,80002],'/lines/0/due':[90001,90002]},
    fixtures:{'/private-settings':{symbol:'₹'}}}
  await writeFile(file,JSON.stringify(config))
  const cli=await invoke(['src/cli.ts',file,'--confirm','--export',spec],'1\n2\nyes\n')
  assert.equal(cli.code,0)
  assert.match(cli.output,/Mismatch.*expected .*\/lines\/0\/due.*observed .*\/lines\/0\/base/)
  assert.doesNotMatch(cli.output,/privateValue|private-order|syntheticMarker/)
  const source=await readFile(spec,'utf8')
  assert.doesNotMatch(source,/privateValue|private-order|private-cart|private-settings|syntheticMarker|79241|90001|127\.0\.0\.1:|\/lines\/0|[A-Z]:[\\/]|\/Users\/|\/home\//i)
  assert.doesNotMatch(source,/from ["'](?:\.|fieldswap|vite)/)
  console.log('Confirmed mismatch and verified export privacy')
  const pw=join(dir,'playwright.config.ts')
  await writeFile(pw,"export default {testDir:'.',respectGitIgnore:false,workers:1,use:{channel:'chrome'}}")
  for(fixed of [false,true]){
    const run=await invoke(['node_modules/@playwright/test/cli.js','test','--config',pw,'--reporter=line'],'',
      {...process.env,FIELDSWAP_CONFIG:resolve(file)})
    assert.equal(run.code,fixed?0:1)
    if(fixed)assert.match(run.output,/1 passed/)
    else assert.match(run.output,/Binding mismatch/)
    assert.doesNotMatch(run.output,/privateValue|private-order|syntheticMarker/)
    console.log(fixed?'Same test passed after correcting binding':'Broken page failed the binding assertion')
  }
  assert.deepEqual(unexpected,[])
  assert.equal(await readFile(spec,'utf8'),source)
}finally{app.close()}
