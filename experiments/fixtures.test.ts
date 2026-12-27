import { createServer } from 'node:http'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import type { Browser } from 'playwright'
import { planProbes } from '../src/template.ts'
import { launch } from './browser.ts'
import { scanLocal } from '../src/local.ts'

let browser: Browser
let url = ''
let script = ''
let unexpected = 0
const server = createServer((req,res)=>{
  if (req.url === '/allowed.js') {
    res.setHeader('Content-Type','application/javascript')
    res.end('window.scriptLoaded=true')
    return
  }
  if (req.url === '/redirect') { res.writeHead(302,{Location:'/undeclared'}).end(); return }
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
    fetch('http://127.0.0.1:41234/outside').catch(()=>{})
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
  const findings = result.findings
  assert.equal(findings[0]?.verdict,'followed n')
})

test('only exact declared static resources reach the server; redirects do not escape',async()=>{
  unexpected = 0
  const diagnostics:string[] = []
  script = `
    const dep = document.createElement('script')
    dep.src='/allowed.js'
    dep.onload=()=>fetch('/data').then(r=>r.json()).then(d=>{
      if(window.scriptLoaded) document.body.innerHTML='<output>'+d[0]+'</output>'
    })
    document.head.append(dep)
    const img = new Image(); img.src='/redirect'
    fetch('/unlisted?private=fake').catch(()=>{})
    fetch('http://127.0.0.1:41234/not-local').catch(()=>{})
  `
  const result = await scanLocal(browser,{url,endpoint:'/data',template:[12,'keep'],
    probes:{'/0':[11,13]},assets:['/allowed.js','/redirect'],
    onBlocked:event=>diagnostics.push(event.pathname)})
  assert.equal(unexpected,0)
  assert.equal(result.findings[0]?.verdict,'followed /0')
  assert.ok(result.blocked.some(b=>b.reason==='redirect' && b.count===5))
  assert.ok(result.blocked.some(b=>b.reason==='origin'))
  assert.ok(diagnostics.includes('/unlisted'))
  assert.doesNotMatch(JSON.stringify(result.blocked),/unlisted\?|fake|private|allowed\.js|not-local/)
})

test('preserve JSON shape and mutate one leaf per probe, even for shared references',()=>{
  const shared = {x:1}
  const source = [shared,shared,'1',false,null]
  const trials = planProbes({template:source,probes:{'/0/x':[2,3],'/1/x':[4,5]}})
  assert.deepEqual(trials.map(t=>JSON.parse(t.body).slice(0,2).map((v:{x:number})=>v.x)),
    [[1,1],[1,1],[2,1],[3,1],[1,4],[1,5],[1,1]])
  for (const trial of trials) assert.deepEqual(JSON.parse(trial.body).slice(2),['1',false,null])
  assert.equal(shared.x,1)
})

test('reject invalid JSON, missing or extra probes and conflicting routes before scanning',async()=>{
  const config = {url,endpoint:'/cart',template,probes}
  for(const bad of [NaN, Infinity, new Array(2), '12', {}, ['42']]) {
    assert.throws(()=>planProbes({...config,template:bad}))
  }
  assert.throws(()=>planProbes({...config,probes:{}}))
  assert.throws(()=>planProbes({...config,probes:{...probes,extra:[2,3]}}))
  assert.throws(()=>planProbes({...config,probes:{...probes,'/cart/items/0/price':[99,102]}}))
  await assert.rejects(scanLocal(browser,{...config,fixtures:{'/cart':[]}}))
  await assert.rejects(scanLocal(browser,{...config,assets:['https://example.invalid/']}))
  await assert.rejects(scanLocal(browser,{...config,fixtures:{'/a':null},assets:['/a']}))
})
