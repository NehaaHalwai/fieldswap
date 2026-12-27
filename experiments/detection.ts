import { chromium } from 'playwright'
import { classify, readAmount, type Observation } from '../src/detect.ts'

const short = process.argv.includes('--short')
const base = { subtotal: 999, total: 999 }
const trials = [base, base, {...base,total:1049}, {...base,subtotal:949},
  {...base,total:short ? 1136 : 1598}, {...base,subtotal:812}, base]

const fixtures = [
  ['direct', 'd.total', 'followed total'],
  ['wrong binding', 'd.subtotal', 'followed subtotal'],
  ['constant', '999', 'never moved'],
  ['computed fee', 'd.total - d.subtotal', 'unsure'],
  ['scaled', 'd.total * 2', 'unsure'],
  ['unstable', 'd.total', 'unsure'],
  ['duplicate', 'd.total', 'unsure'],
  ['hidden duplicate', 'd.total', 'followed total'],
  ['delayed', 'd.total', 'followed total'],
  ['currency', 'd.total.toLocaleString("en-US",{minimumFractionDigits:2})', 'followed total'],
  ['missing response', 'd.total', 'unsure'],
  ['missing target', 'd.total', 'unsure'],
  ['two numbers', 'd.total + " / " + d.subtotal', 'unsure'],
  ['rounded', 'Math.round(d.total/100)*100', 'unsure'],
  ['capped total', 'Math.min(d.total,1200)', 'unsure'],
  ['late update', 'd.total', 'unsure'],
  ['unstable controls', 'd.total', 'unsure'],
] as const

function fixture(name: string, expression: string, index: number) {
  const extra = name === 'duplicate' ? '<output>999</output>' :
    name === 'hidden duplicate' ? '<output hidden>999</output>' : ''
  return '<meta charset="utf-8"><output></output>' + extra + '<script>' +
    'fetch("/quote").then(r=>r.json()).then(d=>setTimeout(()=>{' +
    'const el=document.querySelector("output"); el.textContent=' +
    (name === 'currency' ? '"₹"+' : '') + expression + ';' +
    (name === 'late update' ? 'setTimeout(()=>el.textContent=d.subtotal,250);' : '') +
    (name === 'unstable' ? 'setInterval(()=>el.textContent=++d.total,20);' : '') +
    (name === 'unstable controls' && index === 1 ? 'el.textContent=1000;' : '') +
    (name === 'missing target' ? 'el.remove();' : '') +
    'document.body.dataset.ready="true"},' + (name === 'delayed' ? 180 : 0) + '))</script>'
}

const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'})
let failures = 0
try {
  const ctx = await browser.newContext({serviceWorkers:'block'})
  const page = await ctx.newPage()
  let body = '', current = base, requests = 0, missing = false
  await page.route('**/*', async route => {
    const url = route.request().url()
    if (url === 'http://127.0.0.1:39871/') return route.fulfill({contentType:'text/html',body})
    if (url !== 'http://127.0.0.1:39871/quote') return route.abort()
    requests++
    if (missing) return route.abort()
    return route.fulfill({json:current})
  })
  const start = performance.now()
  console.log('Browser',browser.version())
  for (const [name, expression, expected] of fixtures) {
    const observations: Observation[] = []
    const started = performance.now()
    for (const [index,input] of trials.entries()) {
      body = fixture(name,expression,index)
      current = input
      missing = name === 'missing response' && index === 2
      requests = 0
      await page.goto('http://127.0.0.1:39871/')
      const ready = await page.locator('body[data-ready=true]').waitFor({state:'attached',timeout:850})
        .then(()=>true, (e:Error)=>{if(e.name==='TimeoutError') return false; throw e})
      const samples: (number|null)[] = []
      if (ready) for (let i=0;i<3;i++) {
        if(i) await page.waitForTimeout(short ? 55 : 175)
        const texts = await page.locator('output:visible').allInnerTexts()
        samples.push(texts.length === 1 ? readAmount(texts[0]) : null)
      }
      const value = ready && requests === 1 && samples.every(x=>x===samples[0]) ? samples[0] : null
      observations.push({input,value})
    }
    const result = classify(observations)
    if (result !== expected) failures++
    console.log(name, '|', expected, '|', result, '|', Math.round(performance.now()-started), 'ms')
  }
  console.log('failures',failures,'elapsed ms',Math.round(performance.now()-start))
} finally {
  await browser.close()
}
if (failures) process.exitCode=1
