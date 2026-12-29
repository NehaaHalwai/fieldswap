import type { Scenario, Data } from './model.ts'

export const publicRoot = "https://nehaahalwai.github.io/fieldswap/"

// Only synthetic fixture keys and numeric samples can enter the downloaded source.
export function exportTest(scenario:Scenario, label:string, field:string, samples:Data[], currency:boolean, published=false) {
  const keys=scenario==='checkout'?['items','subtotal','total']:['incoming','onHand','available']
  const labels=scenario==='checkout'?['Items','Subtotal','Pay now']:['Incoming','On hand','Available']
  if (!['checkout','inventory'].includes(scenario) || !labels.includes(label) || !keys.includes(field) || !samples.length ||
      samples.some(row=>!Object.hasOwn(row,field) || Object.entries(row).some(([k,v])=>
        !keys.includes(k) || !Number.isSafeInteger(v)))) throw Error('Unsupported test inputs')
  const base=published?publicRoot:'http://127.0.0.1:5173/'
  return [
    "import { test, expect } from '@playwright/test'",
    "",
    "test.use({trace:'off',video:'off',screenshot:'off'})",
    "// Set FIELDSWAP_URL to the playground root (with trailing slash).",
    "// Set FIELDSWAP_VERSION=fixed to check the corrected page.",
    "test('"+scenario+" "+label+" follows "+field+"', async ({page}) => {",
    "  const base = process.env.FIELDSWAP_URL || '"+base+"'",
    "  const url = new URL('fixture.html', base)",
    "  url.searchParams.set('scenario', '"+scenario+"')",
    "  url.searchParams.set('version', process.env.FIELDSWAP_VERSION || 'original')",
    "  const endpoint = new URL('api/"+scenario+".json', base).href",
    "  const samples = "+JSON.stringify(samples),
    "  for (const sample of samples) {",
    "    await page.route(endpoint, route => route.request().method()==='GET'",
    "      ? route.fulfill({json:sample}) : route.fulfill({status:405,body:''}))",
    "    const delivered = page.waitForResponse(endpoint,{timeout:5000}).catch(()=>null)",
    "    const documentResponse = await page.goto(url.href)",
    "    expect(documentResponse?.ok() && page.url()===url.href, 'Fixture page did not load successfully').toBe(true)",
    "    const response = await delivered",
    "    if(!response || response.request().method()!=='GET')throw Error('Expected a GET for the synthetic fixture')",
    "    await page.unroute(endpoint)",
    "    const matches = response.ok() && JSON.stringify(await response.json().catch(()=>null)) === JSON.stringify(sample)",
    "    expect(matches, 'Synthetic response was not delivered').toBe(true)",
    "    const value = sample."+field,
    currency ? "    const expected = '₹' + value.toLocaleString('en-US')" : "    const expected = String(value)",
    "    const target = page.getByLabel('"+label+"', {exact:true})",
    "    const visible = () => target.evaluate(el => el.checkVisibility({opacityProperty:true,visibilityProperty:true}) && el.getClientRects().length>0,undefined,{timeout:1000}).catch(()=>false)",
    "    await expect.poll(visible,{message:'Target must be visible',timeout:2500}).toBe(true)",
    "    const matchesText = async () => await visible() && (await target.textContent({timeout:1000}).catch(()=>null))?.trim() === expected",
    "    await expect.poll(matchesText,{message:'binding mismatch: "+label+" must follow "+field+"',timeout:2000}).toBe(true)",
    "  }",
    "})",""
  ].join('\n')
}
