import { readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { listAssets } from './assets.ts'
import type { ScanOptions } from './local.ts'
import { planProbes } from './template.ts'

export async function loadConfig(file:string) {
  const config:ScanOptions & {assetDirectory?:string}=JSON.parse(await readFile(file,'utf8'))
  if (typeof config.url!=='string' || typeof config.endpoint!=='string' || !config.endpoint ||
      config.onBlocked!==undefined) throw Error()
  const fields=Object.keys(planProbes(config)[0].input)
  if (config.assetDirectory) {
    const paths=await listAssets(resolve(dirname(file),config.assetDirectory))
    config.assets=[...new Set([...(config.assets??[]),...paths])]
  }
  return {config,fields}
}

// Avoid writing selectors or JSON pointers to the test. This is not encryption.
export function fingerprint(salt:string,value:string){
  return createHash('sha256').update(salt).update(value).digest('hex')
}
