import { chromium } from 'playwright'
import { scanLocal } from './local.ts'
import { loadConfig } from './config.ts'
import { confirmLocal } from './confirm.ts'

async function run(file:string,confirm:boolean,path?:string) {
  const {config,fields}=await loadConfig(file)
  const browser=await chromium.launch({channel:'chrome'})
  const {findings,blocked}=await scanLocal(browser,config).finally(()=>browser.close())
  for (const [i,row] of findings.entries()) {
    const label=process.stdout.isTTY ? JSON.stringify(row.key) : 'Value '+(i+1)
    console.log('%s  %s  (%s)',process.stdout.isTTY?(i+1)+' '+label:label,JSON.stringify(row.verdict),row.reason)
  }
  for (const b of blocked) console.log('Blocked',b.target,b.method,b.type,b.reason,b.count)
  if (!findings.length) {
    console.error('No visible numbers. Check the page and its required assets.')
    process.exitCode=2
  }
  if(confirm && findings.length)await confirmLocal(findings,fields,path)
}

const [file,mode,flag,path,...extra]=process.argv.slice(2)
if(!file || (mode!==undefined && mode!=='--confirm') || extra.length ||
  (flag!==undefined && (flag!=='--export' || !path?.endsWith('.spec.ts')))){
  console.error('Usage: npm run scan -- .fieldswap/config.json [--confirm [--export binding.spec.ts]]')
  process.exitCode=1
} else {
  try {await run(file,mode==='--confirm',path)}
  catch {
    console.error('Scan failed. Check JSON, probe pairs, asset directory, Chrome and the loopback page. See docs/local-runner.md.')
    process.exitCode=1
  }
}
