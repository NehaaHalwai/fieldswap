import { launch, runTrials } from './browser.ts'
import { cases } from './held-out.ts'

const browser = await launch()
let failures = 0
try {
  console.log(browser.version())
  for(const c of cases) {
    const results = await runTrials(browser, (input,i)=>{
      const fragment = JSON.stringify(c.render(input,i)).replaceAll('<','\\u003c')
      return '<body><script>fetch("/quote").then(r=>r.json()).then(()=>{document.body.innerHTML='+fragment+'})</script>'
    })
    const resolver = await browser.newPage()
    const observed = new Map(results.map(r=>[r.key,r.verdict]))
    for(const [id,expected] of Object.entries(c.expected)){
      const key = await resolver.evaluate(id => '#' + CSS.escape(id), id)
      const actual = observed.get(key) ?? 'absent'
      console.log(c.name, id, '|',expected,'|',actual,actual===expected?'PASS':'FAIL')
      if (actual!==expected) failures++
      observed.delete(key)
    }
    await resolver.close()
    for(const [key,verdict] of observed) console.log('unscored',key,verdict)
  }
} finally { await browser.close() }
console.log('failures', failures)
if(failures) process.exitCode=1
