import assert from 'node:assert/strict'
import { assess } from '../src/scan.ts'
import { launch, runTrials, inputs } from './browser.ts'

const browser = await launch()
const short = process.argv.includes('--short')
const series = inputs.map(d => short && d.total === 1598 ? {...d,total:1136} : d)
let failures = 0
try {
  const results = await runTrials(browser, (_, i) => `
    <body><main></main><script>
    fetch('/quote').then(r=>r.json()).then(d=>{
      document.querySelector('main').innerHTML =
        '<div>Pay <b id="direct">'+d.total+'</b></div>'+
        '<p id="wrong">Pay ₹'+d.subtotal+'</p>'+
        '<i id="constant">999</i>'+
        '<div id="fee">'+(d.total-d.subtotal)+'</div>'+
        '<div id="scaled">'+(d.total*2)+'</div>'+
        '<div id="unstable">999</div>'+
        '<div id="duplicate">999</div><div id="duplicate">'+d.total+'</div>'+
        '<div hidden>999</div><div id="shown">'+d.total+'</div>'+
        '<div id="currency">₹'+d.total.toLocaleString("en-US",{minimumFractionDigits:2})+'</div>'+
        '<div id="range">'+d.total+' / '+d.subtotal+'</div>'+
        '<div id="rounded">'+(Math.round(d.total/100)*100)+'</div>'+
        '<div id="capped">'+Math.min(d.total,1200)+'</div>'+
        '<div id="late">'+d.total+'</div>'+
        '<div id="controls">'+(${i}===1 ? 1000 : d.total)+'</div>'+
        (${i}===2 ? '' : '<div id="conditional">'+d.total+'</div>')+
        '<section><strong>'+d.total+'</strong></section>'+
        '<article><p>999</p><p>'+d.total+'</p></article>'+
        '<div id="label">'+(${i}===2 ? 'Tax ' : 'Total ')+d.total+'</div>'+
        '<div id="status">'+(${i}===2 ? 'Sold ' : 'Left ')+999+'</div>'+
        '<div id="timed"></div>'
      setInterval(()=>document.getElementById('unstable').textContent=performance.now().toFixed(2),20)
      setTimeout(()=>document.getElementById('late').textContent=d.subtotal,250)
      setTimeout(()=>document.getElementById('timed').textContent=d.total,180)
    })</script>`, -1, series, short)
  const expected: Record<string,string> = {
    '#direct':'followed total','#wrong':'followed subtotal','#constant':'never moved',
    '#fee':'unsure','#scaled':'unsure','#unstable':'unsure','#duplicate':'unsure',
    '#shown':'followed total','#currency':'followed total','#range':'unsure',
    '#rounded':'unsure','#capped':'unsure','#late':'unsure','#controls':'unsure',
    '#conditional':'unsure','#timed':'unsure','#label':'unsure','#status':'unsure',
    'body > main:nth-of-type(1) > section:nth-of-type(1) > strong:nth-of-type(1)':'followed total',
    'body > main:nth-of-type(1) > article:nth-of-type(1) > p:nth-of-type(1)':'unsure',
    'body > main:nth-of-type(1) > article:nth-of-type(1) > p:nth-of-type(2)':'unsure'
  }
  for (const [key,want] of Object.entries(expected)) {
    const actual = results.find(r=>r.key===key)?.verdict ?? 'absent'
    if (actual !== want) failures++
    console.log(key,want,actual,actual===want?'PASS':'FAIL')
  }
  assert.equal(results.length,Object.keys(expected).length)
  const wrong = results.find(r=>r.key==='#wrong')!
  assert.equal(assess(wrong),'unconfirmed')
  assert.equal(assess(wrong,{confirmed:false,field:'total'}),'unconfirmed')
  assert.equal(assess(wrong,{confirmed:true,field:'total'}),'bug')
  assert.equal(assess(wrong,{confirmed:true,field:'subtotal'}),'consistent')
  const invalid = await runTrials(browser,()=>'<body><b id="fixed">999</b><script>fetch("/quote")</script>',2)
  assert.equal(invalid.find(r=>r.key==='#fixed')?.verdict,'unsure')
  console.log('missing response and intent checks PASS')
} finally { await browser.close() }
if (failures) process.exitCode=1
