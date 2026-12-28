import {createServer} from 'node:http'
import {execFile,spawn} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'

const html=await readFile('examples/demo.html','utf8')
const config=JSON.parse(await readFile('examples/demo.json','utf8'))
let fixed=false
const app=createServer((req,res)=>{
  if(req.url!=='/'||req.method!=='GET'){res.writeHead(404).end();return}
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.end(fixed?html.replace('order.subtotal','order.total'):html)
})
await new Promise<void>(ready=>app.listen(0,'127.0.0.1',ready))
try{
  const address=app.address()
  if(!address||typeof address==='string')throw Error('Could not start the sample server.')
  await mkdir('.fieldswap',{recursive:true})
  const dir=await mkdtemp('.fieldswap/demo-')
  const file=join(dir,'order.json')
  const spec=join(dir,'order.spec.ts')
  await writeFile(file,JSON.stringify({...config,url:'http://127.0.0.1:'+address.port+'/'}))
  console.log('Pay now should show total. Both amounts start at ₹999.')
  console.log('Choose value 1 (Pay now), field 2 (total), then type yes to confirm.')
  const code=await new Promise<number|null>((done,reject)=>{
    spawn(process.execPath,['src/cli.ts',file,'--confirm','--export',spec],{stdio:'inherit'})
      .on('error',reject).on('exit',done)
  })
  if(code!==0){process.exitCode=code??1}
  else{
    console.log('Exported',spec)
    const pw=join(dir,'playwright.config.ts')
    await writeFile(pw,"export default {testDir:'.',respectGitIgnore:false,workers:1,use:{channel:'chrome'}}")
    for(fixed of [false,true]){
      const run=await promisify(execFile)(process.execPath,['node_modules/@playwright/test/cli.js','test','--config',pw,'--reporter=json'],
        {env:{...process.env,FIELDSWAP_CONFIG:resolve(file)}}).then(r=>({...r,code:0}),e=>e)
      const report=JSON.parse(run.stdout)
      const result=report.suites[0]?.specs[0]?.tests[0]?.results[0]
      if(!fixed && result?.status==='passed'){
        console.error('The selected field already matches the broken page. Run npm run demo again and choose field 2 for total.')
        process.exitCode=2
        break
      }
      if(report.errors.length||report.suites.length!==1||(fixed?
        run.code!==0||result?.status!=='passed':
        run.code!==1||result?.status!=='failed'||!result.error?.message.includes('Binding mismatch'))){
        console.error('Unexpected Playwright result. Verify Chrome is installed and run npm ci before retrying.')
        process.exitCode=1
        break
      }
      console.log(fixed?'Fixed page: PASS with the same test.':'Broken page: FAIL as expected (binding mismatch).')
    }
  }
}finally{app.close()}
