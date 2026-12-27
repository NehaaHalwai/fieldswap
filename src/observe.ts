import type { Page } from 'playwright'
import { discover, type Trial } from './scan.ts'

// Register before navigation so an early response cannot be missed.
export async function observe(page: Page, url: string, endpoint: string,
    input: Trial['input']): Promise<Trial> {
  let count = 0
  const track = (r: {url():string}) => { if (r.url()===endpoint) count++ }
  page.on('request',track)
  try {
    const response = page.waitForResponse(r=>r.url()===endpoint, {timeout:2000}).catch(()=>null)
    await page.goto(url, {waitUntil:'domcontentloaded'})
    const res = await response
    const payload = res?.ok() ? await res.json().catch(()=>null) : null
    const verified = payload && Object.keys(input).every(k=>payload[k]===input[k])
    const frames: Trial['frames'] = []
    for (const delay of [100,175,175]) {
      await page.waitForTimeout(delay)
      frames.push(await page.evaluate(discover))
    }
    return {input,valid:Boolean(verified && count===1),frames}
  } finally {
    page.off('request',track)
  }
}
