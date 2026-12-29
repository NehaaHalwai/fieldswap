import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdir, mkdtemp, writeFile, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { listAssets } from '../src/assets.ts'

import { publicRoot, exportTest } from '../web/export.ts'
import { makeProbes } from '../web/model.ts'
import { planProbes } from '../src/template.ts'

const execute=promisify(execFile)
await mkdir('.fieldswap',{recursive:true})
const dir=await mkdtemp('.fieldswap/check-')
const live=process.argv.includes('--live')
const root=live?publicRoot:'http://127.0.0.1:4173/'
const server=live?undefined:await preview()
const browser=await chromium.launch({channel:'chrome'})
try {
  const p=await browser.newPage()
  p.setDefaultTimeout(10000)
  const errors:string[]=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/api/checkout.json',async route=>{
    await new Promise(r=>setTimeout(r,300))
    await route.continue()
  })
  await p.goto(root)
  await p.getByText(/attached units such as 3hrs are unsupported/).waitFor()
  await p.setViewportSize({width:375,height:812})
  await p.getByRole('button',{name:'Run locally'}).click()
  const guide=p.getByRole('dialog')
  assert.match(await guide.innerText(),/npm run demo/)
  assert.match(await guide.innerText(),/--confirm --export binding.spec.ts/)
  assert.ok(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth))
  await p.getByLabel('Close').click()
  await p.setViewportSize({width:1280,height:720})
  await p.getByLabel('total',{exact:true}).fill('10')
  const scan=p.getByRole('button',{name:'Scan',exact:true})
  await scan.click()
  await p.getByRole('alert').waitFor()
  await p.getByLabel('Reset sample').click()
  await p.getByLabel('total',{exact:true}).fill('48271')
  for (const [scenario,label,actual,expected] of [
    ['checkout','Pay now','subtotal','total'],['inventory','Available','onHand','available']
  ]) {
    if(scenario==='inventory') {
      await p.setViewportSize({width:375,height:820})
      await p.getByText('Inventory',{exact:true}).click()
      await p.getByLabel('incoming',{exact:true}).waitFor()
    }
    const row=p.locator('.result button.gridrow').filter({has:p.locator('.name').filter({hasText:label})})
    await p.locator('button.primary:enabled').waitFor()
    const started=Date.now()
    await scan.focus()
    await p.keyboard.press('Enter')
    await p.locator('.changing').first().waitFor()
    await row.waitFor()
    assert.equal(await p.locator('.result').count(),5)
    for(const [kind,count] of [['followed',3],['never',1],['unsure',1]] as const)
      assert.equal(await p.locator('.tag.'+kind).count(),count)
    assert.equal(await row.locator('code').innerText(),actual)
    await p.locator('.result button.gridrow:focus').waitFor()
    assert.equal(await row.evaluate(el=>el===document.activeElement),true)
    assert.ok(Date.now()-started<30000)
    console.log(label,'focused in',Date.now()-started,'ms')
    assert.equal(await p.getByText('Is this the expected field?',{exact:true}).count(),3)
    assert.match(await p.locator('.result').filter({has:p.locator('.unsure')}).innerText(),/minus.*Both fields/)
    await p.keyboard.press('Tab')
    assert.equal(await p.locator(':focus').innerText(),'Yes')
    await p.keyboard.press('Tab')
    await p.keyboard.press('Enter')
    await p.locator('select:focus').waitFor()
    assert.equal(await p.locator('.evidence div').count(),9)
    await p.getByRole('combobox').selectOption(expected)
    assert.equal(await p.getByText(/Bug|Export Playwright/).count(),0)
    await p.keyboard.press('Tab')
    await p.keyboard.press('Enter')
    await p.getByText(/Bug confirmed/).waitFor()
    assert.equal(await row.locator('.tag.bug').count(),1)
    assert.doesNotMatch(await row.innerText(),/Followed/)
    assert.match(await p.locator('.intent pre').innerText(),/npx playwright install chromium/)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const download=p.waitForEvent('download')
    await p.getByText('Export Playwright test').click()
    const file=await download
    if(scenario!=='checkout' && scenario!=='inventory')throw Error('Unknown sample')
    assert.equal(file.suggestedFilename(),'fieldswap-'+scenario+'.spec.ts')
    const data=JSON.parse(await readFile('public/api/'+scenario+'.json','utf8'))
    const samples=planProbes({baseline:data,probes:makeProbes(data)}).map(t=>t.input)
    // Never execute an unverified remote download, even on a signed-out check.
    const source=await readFile(await file.path(),'utf8')
    assert.ok(source===exportTest(scenario,label,expected,samples,scenario==='checkout',live),'Unexpected export source')
    await file.saveAs(join(dir,file.suggestedFilename()))
    assert.doesNotMatch(await readFile(join(dir,file.suggestedFilename()),'utf8'),/48271|cookie|token|authorization|#primary/i)
    await p.locator('.switch').click()
    await scan.click()
    await row.waitFor()
    assert.equal(await row.locator('code').innerText(),expected)
    assert.equal(await p.getByText(/Bug/).count(),0)
    await p.getByRole('group',{name:label+' follows '+expected}).getByText('Yes').click()
    await p.getByText('Matches your expected field.').waitFor()
    await p.locator('.intent button:focus').waitFor()
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    console.log(scenario,actual,'->',expected,'verified')
  }
  assert.deepEqual(errors,[])
  const config=join(dir,'playwright.config.ts')
  await writeFile(config,"export default {testDir:'.',respectGitIgnore:false,workers:1,use:{channel:'chrome'}}")
  for(const version of ['original','fixed']){
    const result=await execute(process.execPath,['node_modules/@playwright/test/cli.js','test','--config',config,'--reporter=json'],
      {env:{...process.env,FIELDSWAP_URL:live?undefined:root,FIELDSWAP_VERSION:version}})
      .then(r=>({...r,code:0}),e=>e)
    const report=JSON.parse(result.stdout)
    assert.deepEqual(report.errors,[])
    assert.equal(result.code,version==='original'?1:0)
    assert.equal(report.suites.length,2)
    for(const field of ['total','available']){
      const label=field==='total'?'Pay now':'Available'
      const specs=report.suites.flatMap((s:{specs:unknown[]})=>s.specs)
      const test=specs.find((s:{title:string})=>s.title.endsWith(label+' follows '+field)).tests[0].results[0]
      assert.equal(test.status,version==='original'?'failed':'passed')
      if(version==='original')assert.ok(test.error.message.includes('binding mismatch: '+label+' must follow '+field))
      console.log('Downloaded test',field,version,test.status,'as expected')
    }
  }
} finally {await browser.close();await server?.close()}

const folder=join(dir,'dist')
await mkdir(join(folder,'assets'),{recursive:true})
for(const file of ['app.js','.hidden.js','secret.json','app.js.map','index.html'])
  await writeFile(join(folder,'assets',file),'')
assert.deepEqual(await listAssets(folder),['/assets/app.js'])
const seen:string[]=[]
const app=createServer((req,res)=>{
  seen.push(req.url!)
  if(req.url==='/assets/app.js'){
    res.setHeader('Content-Type','text/javascript')
    res.end(`fetch('/assets/app.js').catch(()=>{})
      fetch('/api/private').catch(()=>{})
      fetch('/data').then(r=>r.json()).then(d=>document.querySelector('b').textContent=d.qty)`)
  }else res.end('<b id="privateName"></b><script src="/assets/app.js"></script>')
})
await new Promise<void>(r=>app.listen(0,'127.0.0.1',r))
try{
  const address=app.address()
  assert.ok(address && typeof address==='object')
  const file=join(dir,'config.json')
  await writeFile(file,JSON.stringify({url:'http://127.0.0.1:'+address.port+'/',assetDirectory:'dist',
    endpoint:'/data',baseline:{qty:8},probes:{qty:[3,6]}}))
  const {stdout}=await execute(process.execPath,['src/cli.ts',file])
  assert.match(stdout,/followed qty/)
  assert.doesNotMatch(stdout,/private|127\.0\.0\.1|app\.js/i)
  assert.equal(stdout.match(/GET fetch unlisted 5/g)?.length,2)
  assert.deepEqual(seen,Array(5).fill(['/','/assets/app.js']).flat())
  console.log('CLI loaded exact scripts and blocked both undeclared fetches on all five loads')
} finally {app.close()}
