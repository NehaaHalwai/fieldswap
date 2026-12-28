import { readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { listAssets } from './assets.ts'
import type { ScanOptions } from './local.ts'
import { planProbes } from './template.ts'

export class InputError extends Error {}

export async function loadConfig(file:string) {
  const raw=await readFile(file,'utf8').catch((e:NodeJS.ErrnoException)=>{
    if(e.code==='ENOENT')throw new InputError('Config file not found. Try npm run demo or copy examples/scan.json to the requested path and edit it for your app.')
    if(e.code==='EISDIR')throw new InputError('Config path is a directory. Supply a JSON file.')
    throw new InputError('Cannot read the config file. Check file permissions and path.')
  })
  let config:ScanOptions & {assetDirectory?:string}
  try { config=JSON.parse(raw.replace(/^\uFEFF/,'')) }
  catch(e){
    const location=String(e).match(/line \d+ column \d+/)?.[0]
    throw new InputError('Invalid JSON'+(location?' at '+location:'')+'. Use double quotes and remove trailing commas and comments.')
  }
  if(!config || typeof config.url!=='string'||!config.url)throw new InputError('Missing or invalid url. Set url to your running local HTTP page.')
  if(typeof config.endpoint!=='string'||!config.endpoint.trim())throw new InputError('Missing endpoint. Set endpoint to the exact GET path including its query.')
  if(config.onBlocked!==undefined)throw new InputError('Remove onBlocked. It is only available in the programmatic API.')
  if(config.assets!==undefined&&(!Array.isArray(config.assets)||config.assets.some(a=>typeof a!=='string')))throw new InputError('Use an array of URL strings for assets.')
  if(config.fixtures!==undefined&&(!config.fixtures||typeof config.fixtures!=='object'||Array.isArray(config.fixtures)))throw new InputError('Use an object mapping GET paths to JSON for fixtures.')
  let fields:string[]
  try{fields=Object.keys(planProbes(config)[0].input)}
  catch(e){
    const reasons=['Choose template or baseline','Use a JSON object or array as the root','Use template for nested JSON','Supply exactly one probe pair per numeric leaf','Expected two distinct finite alternatives per leaf']
    const reason=e instanceof Error&&reasons.includes(e.message)?e.message:'Invalid synthetic data'
    throw new InputError(reason+'. Use numeric pairs different from the baseline, with JSON pointers for template fields. See examples/scan.json.')
  }
  if (config.assetDirectory!==undefined) {
    if(typeof config.assetDirectory!=='string'||!config.assetDirectory)throw new InputError('Set assetDirectory to a directory name or omit it.')
    const paths=await listAssets(resolve(dirname(file),config.assetDirectory)).catch((err:NodeJS.ErrnoException)=>{
      const problem=err.code==='ENOENT'?'missing':err.code==='EACCES'?'not readable':'not a readable static directory'
      throw new InputError('assetDirectory is '+problem+'. Resolve it relative to the config file or omit it.')
    })
    config.assets=[...new Set([...(config.assets??[]),...paths])]
  }
  return {config,fields}
}

// Avoid writing selectors or JSON pointers to the test. This is not encryption.
export function fingerprint(salt:string,value:string){
  return createHash('sha256').update(salt).update(value).digest('hex')
}
