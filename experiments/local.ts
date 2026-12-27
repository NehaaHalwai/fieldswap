import { createServer } from 'node:http'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { scanLocal } from '../src/local.ts'
import { launch } from './browser.ts'
import { classify } from '../src/detect.ts'

const original = { input:{x:1},value:1 }
for (const value of [1,2]) {
  const unclosed = [original, original, {input:{x:2},value}, {input:{x:3},value:value===1 ? 1 : 3}]
  assert.equal(classify(unclosed),'unsure')
}
let leaked = 0
const server = createServer((req,res)=>{
  if (req.url !== '/') { leaked++; res.writeHead(404).end(); return }
  res.setHeader('content-type','text/html')
  res.end(`<link rel="icon" href="data:,"><body><script>
    fetch('/data').then(r=>r.json()).then(d=>{
      document.body.innerHTML='<p id="a:b">'+d.left+'</p><b id="out">'+d.right+'</b><span id="difference">'+(d.right-d.left)+'</span>'
    })</script>`)
})
const browser = await launch()
try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const address = server.address()
  assert(address && typeof address !== 'string')
  const options = {
    url:'http://127.0.0.1:'+address.port, endpoint:'/data',
    baseline:{left:50,right:50}, probes:{left:[30,10],right:[75,120]}
  } as const
  const config = {...options,probes:{left:[30,10],right:[75,120]}} satisfies Parameters<typeof scanLocal>[1]
  await assert.rejects(scanLocal(browser,{...config,endpoint:'https://example.invalid/'}))
  const {findings: results} = await scanLocal(browser,config)
  assert.deepEqual(results.map(r=>[r.key,r.verdict]),[
    ['#a\\:b','followed left'],['#out','followed right'],['#difference','unsure']
  ])
  assert.equal(leaked,0)
  console.log('Loopback scan, CSS escaping, request isolation and closing controls PASS')
} finally {
  server.close()
  await browser.close()
}
