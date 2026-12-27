import assert from 'node:assert/strict'
import { launch, runTrials } from './browser.ts'

const browser = await launch()
try {
  const results = await runTrials(browser, (_,index) => `
    <body><script>
    fetch('/quote').then(r=>r.json()).then(d=>{
      document.body.innerHTML =
        '<ul id="zones"><li><b>North</b><i>'+d.total+'</i></li><li><b>South</b><i>'+d.subtotal+'</i></li></ul>'+
        '<div id="units">'+d.total+'<small> / 2000</small></div>'+
        '<div id="ratio">'+d.total+'<small> / '+d.subtotal+'</small></div>'+
        '<div id="split">12<span>.50</span></div>'+
        '<dl id="change"><dt>'+(${index}===2?'Beta':'Alpha')+'</dt><dd>'+d.total+'</dd></dl>'+
        '<ol id="duplicates"><li>East '+d.total+'</li><li>East '+d.subtotal+'</li></ol>'+
        '<table id="rows"><tbody><tr><th>'+(${index}===3?'Blue':'Red')+'</th><td>'+d.total+'</td></tr>'+
        '<tr><th>'+(${index}===3?'Red':'Blue')+'</th><td>'+d.subtotal+'</td></tr></tbody></table>'+
        '<div id="quota"><strong>'+d.subtotal+'</strong><span> / 2000</span></div>'
    })</script>`)
  const checks:Record<string,string[]> = {
    zones:['followed total','followed subtotal'],
    units:['followed total','never moved'],
    ratio:['followed total','followed subtotal'],
    split:['unsure','unsure'],
    change:['unsure'],
    duplicates:['unsure','unsure'],
    rows:['unsure','unsure'],
    quota:['followed subtotal','never moved']
  }
  const failures:string[]=[]
  for(const [name,want] of Object.entries(checks)){
    const got=results.filter(r=>r.key==='#'+name || r.key.startsWith('#'+name+' > ')).map(r=>r.verdict)
    console.log(name,got)
    if(JSON.stringify(got)!==JSON.stringify(want)) failures.push(name)
  }
  assert.deepEqual(failures,[])
} finally {await browser.close()}
