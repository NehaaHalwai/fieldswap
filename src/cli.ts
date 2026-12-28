import { readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { chromium } from 'playwright'
import { listAssets } from './assets.ts'
import { scanLocal, type ScanOptions } from './local.ts'
import { planProbes } from './template.ts'

async function run(file:string) {
  const config:ScanOptions & {assetDirectory?:string}=JSON.parse(await readFile(file,'utf8'))
  if (typeof config.url!=='string' || typeof config.endpoint!=='string' || !config.endpoint ||
      config.onBlocked!==undefined) throw Error()
  planProbes(config)
  if (config.assetDirectory) {
    const paths=await listAssets(resolve(dirname(file),config.assetDirectory))
    config.assets=[...new Set([...(config.assets??[]),...paths])]
  }
  const browser=await chromium.launch({channel:'chrome'})
  try {
    const {findings,blocked}=await scanLocal(browser,config)
    for (const [i,row] of findings.entries()) {
      const label=process.stdout.isTTY ? JSON.stringify(row.key) : 'Value '+(i+1)
      console.log('%s  %s  (%s)',label,JSON.stringify(row.verdict),row.reason)
    }
    for (const b of blocked) console.log('Blocked',b.target,b.method,b.type,b.reason,b.count)
    if (!findings.length) {
      console.error('No visible numbers. Check the page and its required assets.')
      process.exitCode=2
    }
  } finally {await browser.close()}
}

if (!process.argv[2]) {
  console.error('Usage: npm run scan -- .fieldswap/config.json (see examples/scan.json)')
  process.exitCode=1
} else {
  try {await run(process.argv[2])}
  catch {
    console.error('Scan failed. Check JSON, probe pairs, asset directory, Chrome and the loopback page. See docs/local-runner.md.')
    process.exitCode=1
  }
}
