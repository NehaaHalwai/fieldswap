import type { Browser } from 'playwright'
import { observe } from './observe.ts'
import { summarize, type Trial } from './scan.ts'
import { assertJson, planProbes, type Json, type ProbeOptions } from './template.ts'

type BlockReason = 'method' | 'origin' | 'unlisted' | 'redirect' | 'websocket'
type Block = { target:string, method:string, type:string, reason:BlockReason, count:number }
export type ScanOptions = ProbeOptions & {
  url: string
  endpoint: string
  fixtures?: Record<string,Json>
  assets?: string[]
  // Optional local diagnostics only. Never persist or send these pathnames.
  onBlocked?: (event: Omit<Block,'count'> & {pathname:string}) => void
}

export async function scanLocal(browser: Browser, options: ScanOptions, identities?: Map<string,string>) {
  const url = new URL(options.url)
  if (url.protocol !== 'http:' || !['127.0.0.1','[::1]','localhost'].includes(url.hostname) ||
      url.username || url.password || url.hash) throw new Error('Expected an HTTP loopback page')
  const declared = new Set([url.href])
  function declare(input:string) {
    const target = new URL(input,url)
    if (target.origin!==url.origin || target.username || target.password || target.hash ||
        declared.has(target.href)) throw new Error('Expected a distinct same-origin GET URL')
    declared.add(target.href)
    return target.href
  }
  const endpoint = declare(options.endpoint)
  const fixtures = new Map<string,string>()
  for (const [path,value] of Object.entries(options.fixtures ?? {})) {
    assertJson(value)
    fixtures.set(declare(path),JSON.stringify(value))
  }
  const assets = new Set((options.assets ?? []).map(declare))
  const blocked = new Map<string,Block>()
  function record(target:URL, method:string, type:string, reason:BlockReason) {
    const key = JSON.stringify([target.href,method,type,reason])
    const existing = blocked.get(key)
    if (existing) {existing.count++; return}
    if(!['GET','POST','PUT','DELETE','OPTIONS','HEAD','PATCH'].includes(method))method='OTHER'
    const summary = {target:'request-'+(blocked.size+1),method,type,reason}
    blocked.set(key,{...summary,count:1})
    options.onBlocked?.({...summary,pathname:target.pathname})
  }
  const trials: Trial[] = []
  for (const {input,body} of planProbes(options)) {
    const context = await browser.newContext({serviceWorkers:'block',acceptDownloads:false})
    try {
      await context.routeWebSocket('**/*', socket => {
        record(new URL(socket.url()),'GET','websocket','websocket')
        return socket.close()
      })
      const page = await context.newPage()
      let loaded = false
      let documentError=0
      await context.route('**/*', async route => {
        const request = route.request()
        const target = new URL(request.url())
        const type = request.resourceType()
        const deny = (reason:BlockReason) => {
          record(target,request.method(),type,reason)
          return route.abort()
        }
        if (request.method() !== 'GET') return deny('method')
        if (target.origin !== url.origin || target.username || target.password) return deny('origin')
        const synthetic = target.href === endpoint ? body : fixtures.get(target.href)
        if (synthetic !== undefined) {
          return route.fulfill({contentType:'application/json',body:synthetic})
        }
        if (!loaded && type==='document' && target.href===url.href && request.frame()===page.mainFrame()) {
          loaded = true
        } else if (!assets.has(target.href) || !['script','stylesheet','image','font'].includes(type)) {
          return deny('unlisted')
        }
        const response = await route.fetch({maxRedirects:0,timeout:4500}).catch(async error=>{
          // A rejected route handler otherwise prints Playwright's private request log.
          const reason=/ECONNREFUSED/.test(String(error))?'connectionrefused':
            /timeout/i.test(String(error))?'timedout':'failed'
          await route.abort(reason).catch(()=>{})
          return null
        })
        if(!response)return
        if (response.status() >= 300 && response.status() < 400) return deny('redirect')
        if(type==='document'&&!response.ok()){
          documentError=response.status()
          return route.fulfill({status:200,contentType:'text/html',body:'<body></body>'})
        }
        return route.fulfill({response})
      })
      const trial=await observe(page,url.href,endpoint,input,false,body)
      if(documentError)throw Error('Local page HTTP '+documentError)
      trials.push(trial)
    } finally { await context.close() }
  }
  // Reuse the frozen observer's identity evidence across scans. Keep it in memory.
  if(identities){
    identities.clear()
    for(const item of trials[0].frames[0]??[])identities.set(item.key,JSON.stringify([item.key,item.context]))
  }
  return {findings:summarize(trials),blocked:[...blocked.values()]}
}
