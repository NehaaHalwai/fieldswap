import type { Scenario, Data } from './model.ts'

export const publicRoot = "https://nehaahalwai.github.io/fieldswap/"

// Only synthetic fixture keys and numeric samples can enter the downloaded source.
export function exportTest(scenario:Scenario, label:string, field:string, samples:Data[], currency:boolean, published=false) {
  if (!/^[A-Za-z ]+$/.test(label) || !/^[a-zA-Z]+$/.test(field) ||
      samples.some(row=>!Object.hasOwn(row,field) || Object.entries(row).some(([k,v])=>
        !/^[a-zA-Z]+$/.test(k) || !Number.isSafeInteger(v)))) throw Error('Unsupported test inputs')
  const base=published?publicRoot:'http://127.0.0.1:5173/'
  return [
    "import { test, expect } from '@playwright/test'",
    "",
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
    "    await page.route(endpoint, route => route.fulfill({json:sample}), {times:1})",
    "    const delivered = page.waitForResponse(endpoint)",
    "    await page.goto(url.href)",
    "    expect(await (await delivered).json()).toEqual(sample)",
    "    const value = sample."+field,
    currency ? "    const expected = '₹' + value.toLocaleString('en-US')" : "    const expected = String(value)",
    "    await expect(page.getByLabel('"+label+"', {exact:true}), 'binding mismatch: "+label+" must follow "+field+"').toHaveText(expected,{timeout:2000})",
    "  }",
    "})",""
  ].join('\n')
}
