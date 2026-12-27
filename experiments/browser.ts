import { chromium, type Browser } from 'playwright'
import { summarize, type Trial } from '../src/scan.ts'
import { observe } from '../src/observe.ts'

export const base = { subtotal:999, total:999 }
export const inputs = [base, base, {...base,total:1049}, {...base,subtotal:949},
  {...base,total:1598}, {...base,subtotal:812},base]

export async function runTrials(browser:Browser, html:(input:typeof base,i:number)=>string,
    missing=-1, series=inputs, short=false) {
  const ctx = await browser.newContext({serviceWorkers:'block'})
  const url='http://127.0.0.1:39871/'
  const endpoint = url+'quote'
  try {
    const observations:Trial[] = []
    for(const [i,input] of series.entries()){
      const page = await ctx.newPage()
      await page.route('**/*',route=>{
        const target = route.request().url()
        if(target===url) return route.fulfill({contentType:'text/html;charset=utf-8',body:html(input,i)})
        if(target===endpoint && i!==missing) return route.fulfill({json:input})
        return route.abort()
      })
      observations.push(await observe(page,url,endpoint,input,short))
      await page.close()
    }
    return summarize(observations)
  } finally { await ctx.close() }
}

export async function launch() {
  return chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'})
}
