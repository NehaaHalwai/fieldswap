import { chromium } from 'playwright'
import { scanLocal } from './local.ts'
import { loadConfig, InputError } from './config.ts'
import { confirmLocal } from './confirm.ts'

async function run(file:string,confirm:boolean,path?:string) {
  const {config,fields}=await loadConfig(file)
  const browser=await chromium.launch({channel:'chrome'}).catch(()=>{
    throw new InputError('Chrome failed to launch. Install Google Chrome and check that this user can start it.')
  })
  const identities=new Map<string,string>()
  const {findings,blocked}=await scanLocal(browser,config,identities).finally(()=>browser.close())
  for (const [i,row] of findings.entries()) {
    const label=process.stdout.isTTY ? JSON.stringify(row.key) : 'Value '+(i+1)
    console.log('%s  %s  (%s)',process.stdout.isTTY?(i+1)+' '+label:label,JSON.stringify(row.verdict),row.reason)
  }
  for (const b of blocked) console.log('Blocked',b.target,b.method,b.type,b.reason,b.count)
  if (!findings.length) {
    console.error('No visible numbers. Check the page and its required assets.')
    process.exitCode=2
  }
  if(confirm && findings.length)await confirmLocal(findings,fields,identities,path)
}

const [file,mode,flag,path,...extra]=process.argv.slice(2)
if(!file || (mode!==undefined && mode!=='--confirm') || extra.length ||
  (flag!==undefined && (flag!=='--export' || !path?.endsWith('.spec.ts')))){
  console.error('Usage: npm run scan -- .fieldswap/config.json [--confirm [--export binding.spec.ts]]')
  process.exitCode=1
} else {
  try {await run(file,mode==='--confirm',path)}
  catch (e) {
    const message=e instanceof Error?e.message:''
    const hint=e instanceof InputError?message:
      message==='Expected an HTTP loopback page'||message==='Invalid URL'?'Invalid URL. Use an HTTP loopback page on localhost without credentials or fragment.':
      message==='Expected a distinct same-origin GET URL'?'Use distinct same-origin GET paths. Remove duplicate page, endpoint, fixture or asset declarations.':
      /^Local page HTTP [0-9]{3}$/.test(message)?message+'. Verify the configured document route before scanning.':
      /ECONNREFUSED|ERR_CONNECTION_REFUSED/.test(message)?'Connection refused. Start your local app and verify the port in url.':
      /Timeout|timed out/.test(message)?'Navigation timed out. Verify that the page loads within five seconds on the configured port.':
      /page.goto/.test(message)?'Page navigation failed. Open the configured URL directly and remove redirects.':
      'Browser observation failed. Check for a closed browser or a page that navigates during the scan.'
    console.error(hint)
    process.exitCode=1
  }
}
