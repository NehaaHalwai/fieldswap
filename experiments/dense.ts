import assert from 'node:assert/strict'
import { launch, runTrials } from './browser.ts'

// Render the actual intercepted response in a multi-row order reconciliation page.
// The oracle below is separate from the page and never passed to the observer.
const html = `<!doctype html><meta charset="utf-8"><body>
<table><thead><tr><th>Store</th><th>Goods</th><th>Charged</th><th>Boxes</th><th>Fee</th></tr></thead>
<tbody></tbody></table>
<footer></footer><ul></ul><div hidden id="private"></div>
<script>
fetch('/quote').then(r => r.json()).then(d => {
  const money = n => '₹' + n.toLocaleString('en-IN', {minimumFractionDigits:2})
  const rows = document.querySelector('tbody')
  for (let i=0; i<8; i++) {
    const row = rows.insertRow()
    row.insertCell().textContent = 'Store ' + String.fromCharCode(65+i)
    const values = [money(d.subtotal), money(d.total), i+1, money(d.total-d.subtotal)]
    for (const [j, value] of values.entries()) {
      const cell = row.insertCell()
      cell.id = 'cell-'+i+'-'+j
      cell.textContent = value
    }
  }
  document.querySelector('footer').innerHTML =
    '<b id="due">'+d.total+'</b><span id="goods">'+d.subtotal+'</span>'+
    '<p id="frozen">₹999.00</p><output id="mid">'+money((d.total+d.subtotal)/2)+'</output>'
  // The list has no durable row identifiers. Even identical amounts are ambiguous.
  for (const n of [d.total,d.subtotal,999,999]) {
    const item = document.createElement('li')
    item.textContent = n
    document.querySelector('ul').append(item)
  }
  document.getElementById('private').textContent = d.total
})
</script>`

const oracle = new Map<string,string>([
  ['#due','followed total'], ['#goods','followed subtotal'],
  ['#frozen','never moved'], ['#mid','unsure']
])
for (let i=0; i<8; i++) {
  oracle.set('#cell-'+i+'-0','followed subtotal')
  oracle.set('#cell-'+i+'-1','followed total')
  oracle.set('#cell-'+i+'-2','never moved')
  oracle.set('#cell-'+i+'-3','unsure')
}
for (let i=1; i<=4; i++) oracle.set('body > ul:nth-of-type(1) > li:nth-of-type('+i+')','unsure')
assert.equal(oracle.size,40)

const browser = await launch()
try {
  const start = performance.now()
  const results = await runTrials(browser, () => html)
  const elapsedMs = Math.round(performance.now()-start)
  const followed = results.filter(r=>r.verdict.startsWith('followed '))
  const constants = results.filter(r=>r.verdict==='never moved')
  const unsure = results.filter(r=>r.verdict==='unsure' && oracle.has(r.key))
  const wrong = (row: typeof results[number]) => oracle.get(row.key)!==row.verdict
  const byKey = new Map(results.map(r=>[r.key,r.verdict]))
  const missing = [...oracle.keys()].filter(k=>!byKey.has(k))
  console.log(JSON.stringify({
    browser:browser.version(), elapsedMs, visible:oracle.size, found:results.length,
    missing, hiddenReported:byKey.has('#private'), followed:followed.length,
    falseFollowed:followed.filter(wrong).length, neverMoved:constants.length,
    falseNeverMoved:constants.filter(wrong).length, unsure:unsure.length,
    unsurePercent:100*unsure.length/oracle.size, unexpectedUnsure:unsure.filter(wrong).length,
    mismatches:results.filter(wrong)
  }))
  assert.deepEqual(byKey,oracle)
} finally { await browser.close() }
