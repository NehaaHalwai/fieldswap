import type { Page } from 'playwright'
import { discover, type Trial } from './scan.ts'

// Register before navigation. Verify actual bytes delivered, including a closing
// control in the caller's series. A response alone cannot prove app consumption.
export async function observe(page: Page, url: string, endpoint: string,
    input: Trial['input'], short = false, expectedBody = JSON.stringify(input)): Promise<Trial> {
  let count = 0
  const track = (r: {url():string}) => { if (r.url() === endpoint) count++ }
  page.on('request', track)
  try {
    const response = page.waitForResponse(r => r.url() === endpoint, {timeout:2500}).catch(() => null)
    await page.goto(url, {waitUntil:'domcontentloaded',timeout:5000})
    const res = await response
    const payload = res?.ok() && res.request().method() === 'GET' ? await res.json().catch(() => null) : null
    const verified = JSON.stringify(payload) === expectedBody
    const frames: Trial['frames'] = []
    // Allow initial paint, then sample across a bounded window. No app hooks.
    for (const delay of short ? [50,55,55] : [80,100,140,160,170]) {
      await page.waitForTimeout(delay)
      const frame = await page.evaluate(discover)
      if (frame.length || frames.length) frames.push(frame)
    }
    return {input,valid:Boolean(verified && count === 1 && page.url() === url),frames}
  } finally {
    page.off('request', track)
  }
}
