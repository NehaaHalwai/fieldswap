import type { Browser } from 'playwright'
import { observe } from './observe.ts'
import { summarize, type Trial } from './scan.ts'

type Fields = Trial['input']
type ScanOptions = {
  url: string
  endpoint: string
  baseline: Fields
  probes: Record<string, [number, number]>
}

// Only developer-supplied synthetic values. No session state or response capture.
export async function scanLocal(browser: Browser, options: ScanOptions) {
  const url = new URL(options.url)
  const endpoint = new URL(options.endpoint, url)
  if (url.protocol !== 'http:' || !['127.0.0.1','[::1]','localhost'].includes(url.hostname) ||
      url.origin !== endpoint.origin || url.username || url.password || endpoint.username ||
      endpoint.password || endpoint.hash || endpoint.href === url.href) {
    throw new Error('Use a local HTTP page and a separate same-origin endpoint')
  }
  const { baseline, probes } = options
  const fields = Object.keys(baseline)
  if (!fields.length) throw new Error('Provide numeric fields')
  const series = [baseline, baseline]
  for (const k of fields) {
    const pair = probes[k]
    if (!Array.isArray(pair) || pair.length !== 2 ||
        ![baseline[k], ...pair].every(Number.isFinite) || new Set([baseline[k], ...pair]).size !== 3) {
      throw new Error('Each numeric field requires two different probes distinct from baseline')
    }
    for (const value of pair) series.push({...baseline, [k]:value})
  }
  series.push(baseline)
  const trials: Trial[] = []
  for (const input of series) {
    const context = await browser.newContext({serviceWorkers:'block',acceptDownloads:false})
    try {
      await context.routeWebSocket('**/*', socket => socket.close())
      await context.route('**/*', async route => {
        const request = route.request()
        const target = new URL(request.url())
        if (request.method() !== 'GET' || target.origin !== url.origin) return route.abort()
        if (target.href === endpoint.href) return route.fulfill({json:input})
        // Do not follow a server redirect outside the approved origin.
        if (!['document','script','stylesheet','image','font'].includes(request.resourceType())) return route.abort()
        const response = await route.fetch({maxRedirects:0})
        if (response.status() >= 300 && response.status() < 400) return route.abort()
        return route.fulfill({response})
      })
      const page = await context.newPage()
      trials.push(await observe(page,url.href,endpoint.href,input))
    } finally { await context.close() }
  }
  return summarize(trials)
}
