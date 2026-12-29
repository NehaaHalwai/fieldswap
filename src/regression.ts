import { test, expect } from '@playwright/test'
import { fingerprint, loadConfig } from './config.ts'
import { scanLocal } from './local.ts'
import { assess } from './scan.ts'

declare const BINDING: {salt:string, target:string, field:string}

test.use({trace:'off',video:'off',screenshot:'off'})
test('confirmed visible number follows its expected API field',async ({browser})=>{
  const {salt,target,field}=BINDING
  const setup=await loadConfig(process.env.FIELDSWAP_CONFIG || '.fieldswap/config.json')
    .catch(()=>{throw Error('Check FIELDSWAP_CONFIG and synthetic probe pairs')})
  const expected=setup.fields.find(key=>fingerprint(salt,key)===field)
  if(!expected)throw Error('Expected field missing from synthetic configuration')
  test.setTimeout(30000+10000*(3+2*setup.fields.length))
  const identities=new Map<string,string>()
  const report=await scanLocal(browser,setup.config,identities)
    .catch(()=>{throw Error('Scan failed. Check the loopback page and asset list')})
  const finding=report.findings.find(row=>fingerprint(salt,identities.get(row.key)??'')===target)
  if(!finding)throw Error('Confirmed target missing or identity changed. Scan and confirm again')
  const result=assess(finding,{confirmed:true,field:expected})
  if(result==='unconfirmed')throw Error('Direct binding could not be verified. '+finding.reason)
  expect(result,'Binding mismatch. The selected number followed a different field.').toBe('consistent')
})
