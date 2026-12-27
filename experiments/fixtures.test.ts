import { createServer } from 'node:http'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import type { Browser } from 'playwright'
import { launch } from './browser.ts'
import { scanLocal } from '../src/local.ts'

let browser: Browser
let url = ''
let script = ''
let unexpected = 0
const server = createServer((req,res)=>{
  if (req.url !== '/') { unexpected++; res.writeHead(404).end(); return }
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.end('<link rel="icon" href="data:,"><body><script>'+script+'</script></body>')
})
before(async()=>{
  browser = await launch()
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const address = server.address()
  assert(address && typeof address !== 'string')
  url = 'http://127.0.0.1:'+address.port
})
after(async()=>{ server.close(); await browser?.close() })

const template = {
  cart:{items:[{price:99, sku:'007'}, {price:99,sku:'B'}], note:null},
  tags:['indigo', '₹'], enabled:true, 'a/b~c':11
}
const probes:Record<string,[number,number]> = {
  '/cart/items/0/price':[115,140], '/cart/items/1/price':[75,81], '/a~1b~0c':[17,19]
}

test('nested JSON and a second GET support an unchanged two-call page', async()=>{
  unexpected = 0
  const original = structuredClone(template)
  script = `
    Promise.all(['/cart','/settings?lang=en'].map(u=>fetch(u).then(r=>r.json())))
      .then(([d,prefs])=>{
        const [a,b]=d.cart.items
        if (a.sku!=='007' || b.sku!=='B' || d.cart.note!==null || !d.enabled ||
            d.tags.join()!=='indigo,₹' || prefs.region.name!=='East' || prefs.rates[0]!==42 ||
            [a.price!==99,b.price!==99,d['a/b~c']!==11].filter(Boolean).length>1) return
        document.body.innerHTML='<b id="a">'+a.price+'</b><b id="b">'+b.price+'</b>'+
          '<b id="code">'+d['a/b~c']+'</b><b id="rate">'+prefs.rates[0]+'</b>'
      })
  `
  const result = await scanLocal(browser,{url, endpoint:'/cart', template, probes,
    fixtures:{'/settings?lang=en':{region:{name:'East'},rates:[42]}}})
  assert.deepEqual(result.findings.map(r=>r.verdict),[
    'followed /cart/items/0/price','followed /cart/items/1/price','followed /a~1b~0c','never moved'
  ])
  assert.deepEqual(template,original)
  assert.deepEqual(result.blocked,[])
  assert.equal(unexpected,0)
})

test('secondary GET is synthetic; undeclared assets, query variants and writes are blocked and reported',async()=>{
  unexpected = 0
  script = `
    const img = new Image(); img.src='/pixel'
    fetch('/side?secret=fake-marker').catch(()=>{})
    fetch('/side',{method:'POST'}).catch(()=>{})
    fetch('http://127.0.0.1:1/outside').catch(()=>{})
    Promise.all(['/data','/side'].map(u=>fetch(u).then(r=>r.json()))).then(([d,s])=>{
      if(s==='ready') document.body.innerHTML='<span id="n">'+d.n+'</span>'
    })
  `
  const result = await scanLocal(browser,{url, endpoint:'/data', baseline:{n:4},
    probes:{n:[5,6]},fixtures:{'/side':'ready'}})
  assert.equal(unexpected,0,'a non-allowlisted request reached the local server')
  assert.equal(result.findings[0]?.verdict,'followed n')
  assert.ok(result.blocked.some(b=>b.method==='POST' && b.reason==='method'))
  assert.ok(result.blocked.some(b=>b.type==='image' && b.reason==='unlisted'))
  assert.ok(result.blocked.some(b=>b.type==='fetch' && b.reason==='unlisted'))
  assert.doesNotMatch(JSON.stringify(result.blocked),/fake-marker|secret|127\.0\.0\.1/)
})

test('a required secondary GET renders with a flat primary response',async()=>{
  script = `
    Promise.all(['/data','/options'].map(u=>fetch(u).then(r=>r.json()))).then(([d,s])=>{
      if(s.enabled) document.body.innerHTML='<span id="n">'+d.n+'</span>'
    })
  `
  const result = await scanLocal(browser,{url,endpoint:'/data',baseline:{n:4},
    probes:{n:[5,6]}, fixtures:{'/options':{enabled:true}}})
  const findings = Array.isArray(result) ? result : result.findings
  assert.equal(findings[0]?.verdict,'followed n')
})
