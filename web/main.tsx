import { useRef, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeftRight, ArrowUpRight, Boxes, Braces, Check, CheckCircle2, ChevronRight,
  CircleHelp, CodeXml, Copy, Download, ExternalLink, Info, Monitor, Minus, Pencil,
  RotateCcw, ScanLine, ShoppingCart, Terminal, Waypoints, X, AlertTriangle, Activity
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './style.css'
import { summarize, assess, type Finding, type Trial } from '../src/scan.ts'
import { planProbes } from '../src/template.ts'
import { makeProbes, type Data, type Scenario } from './model.ts'
import type { Sample } from './fixture.ts'
import { exportTest, publicRoot } from './export.ts'

const published=new URL('./',location.href).href===publicRoot
const repo='https://github.com/NehaaHalwai/fieldswap'
const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))
type Display = Finding & {label:string,currency:boolean}
const kind=(r:Finding)=>r.verdict.split(' ')[0]
const wording=(r:Finding)=>kind(r)==='followed'?'Followed':kind(r)==='never'?'Never moved':'Unsure'
function why(r:Display) {
  if(r.reason==='No consistent direct match'){
    if(r.label==='Shipping') return 'Shipping is total minus subtotal. Both fields affect it.'
    if(r.label==='Reserved') return 'Reserved is stock on hand minus available stock. Both fields affect it.'
  }
  if(kind(r)==='followed') return 'Matched this field exactly on every change.'
  if(kind(r)==='never') return 'Stayed the same through all probes.'
  return r.reason==='No consistent direct match'?'No single field matched. It may be calculated.':r.reason
}
function Wires({active}:{active:boolean}){
  return <div className={'wires '+(active?'flow':'')} aria-hidden="true">
    <svg viewBox="0 0 140 260" preserveAspectRatio="none">
      {[0,1,2].map((i)=><g key={i}>
        <path d={'M 0 '+(85+i*45)+' C 44 '+(85+i*45)+' 32 130 70 130 S 98 '+(70+i*60)+' 140 '+(70+i*60)}/>
        <circle cx="3" cy={85+i*45} r="3"/><circle cx="137" cy={70+i*60} r="3"/>
      </g>)}
    </svg><span><ArrowLeftRight size={20}/></span>
  </div>
}
function LocalGuide({close}:{close:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null)
  const [copied,setCopied]=useState('')
  const demo='npm run demo'
  const scan='npm run scan -- .fieldswap/config.json --confirm --export binding.spec.ts'
  function command(value:string,name:string){
    return <div className="command"><code>{value}</code>
      <button aria-label={'Copy '+name} onClick={async()=>{
        try{await navigator.clipboard.writeText(value);setCopied(value)}
        catch{setCopied('Select the command to copy')}
      }}>{copied===value?'Copied':<Copy size={16}/>}</button></div>
  }
  useEffect(()=>{ref.current?.showModal()},[])
  return <dialog ref={ref} onClose={close} aria-labelledby="local-title">
    <div className="flex justify-between items-center"><h2 id="local-title">Run locally</h2>
      <button className="icon" aria-label="Close" onClick={close}><X size={18}/></button></div>
    <p>Install Node 24 and Chrome. Clone <a href={repo} target="_blank" rel="noreferrer">FieldSwap</a> and run <code>npm ci</code> once.</p>
    <strong>Try the bundled demo</strong>
    {command(demo,'demo command')}
    <p>Enter <b>1</b> for Pay now, <b>2</b> for total, then <b>yes</b>. The same exported test fails on the broken page and passes on the fix.</p>
    <strong>Check your own app</strong>
    <p>Start your app on localhost. Copy <code>examples/scan.json</code> to <code>.fieldswap/config.json</code>. Set the page, GET path, synthetic JSON and probes.</p>
    {command(scan,'scan and export command')}
    {copied==='Select the command to copy'&&<p role="status">{copied}</p>}
    <p>Select a followed value and its expected field. Type <b>yes</b> to confirm and export. Run <code>npx playwright install chromium</code> once, then <code>npx playwright test binding.spec.ts</code>.</p>
    <p>GET only. Undeclared API calls stay blocked. Local data stays on your machine.</p>
    <a href={repo+'/blob/main/docs/local-runner.md'} target="_blank" rel="noreferrer">Read runner guide <ExternalLink size={14}/></a>
  </dialog>
}

function Playground({scenario}:{scenario:Scenario}){
  const [fixed,setFixed]=useState(false)
  const frame=useRef<HTMLIFrameElement>(null)
  const [baseline,setBaseline]=useState<Data>({})
  const [live,setLive]=useState<Data>({})
  const [step,setStep]=useState(0)
  const [error,setError]=useState('')
  const [results,setResults]=useState<Display[]>([])
  const [trials,setTrials]=useState<Trial[]>([])
  const [opened,setOpened]=useState('')
  const [choices,setChoices]=useState<Record<string,string>>({})
  const [confirmed,setConfirmed]=useState<Record<string,string>>({})
  const first=scenario==='checkout'?'Pay now':'Available'
  const answer=(id:string,value:string)=>{
    setChoices(prev=>({...prev,[id]:value}))
    setConfirmed(prev=>({...prev,[id]:value}))
    setOpened(id)
    requestAnimationFrame(()=>document.getElementById('export'+id)?.focus())
  }
  useEffect(()=>{
    if(results.length) document.querySelector<HTMLButtonElement>('.result button.gridrow')?.focus()
  },[results])
  const running=step>0
  const loaded=Object.keys(baseline).length>0
  const current=()=>frame.current?.contentWindow?.sample
  const changed=Object.keys(live).find(k=>live[k]!==baseline[k])
  const count=Object.keys(baseline).length*2+3
  const clear=()=>{setResults([]);setTrials([]);setOpened('');setChoices({});setConfirmed({});setError('')}
  const setData=(data:Data)=>{clear();setBaseline({...data});setLive({...data});current()?.paint(data)}
  async function onLoad(){
    const doc=frame.current?.contentDocument
    await frame.current?.contentWindow?.ready
    if(doc!==frame.current?.contentDocument)return
    const sample=current()
    if(!sample) {setError('Preview failed to load. Reload the page to try again.');return}
    setData(loaded?baseline:sample.initial)
  }
  async function scan() {
    const sample:Sample|undefined=current()
    if(!sample || running) return
    clear()
    try{
      if((baseline.total<baseline.subtotal)||(baseline.available>baseline.onHand))
        throw Error('Use a total at least as large as subtotal, or available stock no higher than on hand.')
      const series=planProbes({baseline,probes:makeProbes(baseline)})
      const observations:Trial[]=[]
      for(const [i,trial] of series.entries()){
        if(sample!==current())return
        setStep(i+1)
        const input=JSON.parse(trial.body)
        setLive(input)
        sample.paint(input)
        const frames=[]
        for(const delay of [80,110,140]){
          await wait(delay)
          if(sample!==current())return
          frames.push(sample.discover())
        }
        observations.push({input,valid:true,frames})
      }
      const found=summarize(observations).map(row=>{
        const el=frame.current!.contentDocument!.querySelector<HTMLElement>(row.key)
        return {...row,label:el?.getAttribute('aria-label')||row.key,currency:el?.dataset.format==='currency'}
      })
      if(!found.length)throw Error('No visible values were found. Reset the sample and retry.')
      setTrials(observations)
      setResults(found.sort((a,b)=>Number(b.label===first)-Number(a.label===first)))
    } catch(e){setError(e instanceof Error?e.message:'Scan interrupted. Please reset and retry.')}
    finally {setStep(0); setLive(baseline); current()?.paint(baseline)}
  }
  function download(row:Display){
    if(!confirmed[row.key])return
    const defaults={...current()!.initial}
    const samples=planProbes({baseline:defaults,probes:makeProbes(defaults)})
    let code:string
    try{code=exportTest(scenario,row.label,confirmed[row.key],samples.map(t=>t.input),row.currency,published)}
    catch{setError('Unexpected sample data. Reload the playground before exporting.');return}
    const blob=URL.createObjectURL(new Blob([code],{type:'text/plain'}))
    const a=document.createElement('a')
    a.href=blob;a.download='fieldswap-'+scenario+'.spec.ts';a.click()
    setTimeout(()=>URL.revokeObjectURL(blob),1000)
  }
  const status=running ? (changed?'Changing '+changed:'Checking baseline') : results.length?'Scan complete':'Ready to scan'
  return <>
    <p className="tour">Start with <strong>Scan</strong>, then check <strong>{first}</strong>. Does it follow the field you expect?</p>
    <div className="toolbar">
      <div className="tabs" aria-label="Sample page">
        {(['checkout','inventory'] as const).map(s=><button key={s} disabled={running} aria-pressed={scenario===s}
          onClick={()=>{if(s!==scenario)location.hash=s}}>{s==='checkout'?<ShoppingCart/>:<Boxes/>}{s==='checkout'?'Checkout':'Inventory'}</button>)}
      </div>
      <div className="actions">
        <button className="icon reset" title="Reset sample" aria-label="Reset sample" disabled={running}
          onClick={()=>{const data=current()?.initial;if(data)setData(data);if(fixed){setLive({});setFixed(false)}else if(!data)location.reload()}}><RotateCcw size={17}/></button>
        <button className="primary" onClick={scan} disabled={!loaded||!Object.keys(live).length||running}><ScanLine size={18}/>{running?'Scanning…':'Scan'}</button>
      </div>
    </div>
    <section className="lab">
      <article className="pane">
        <div className="paneTitle"><Braces/>API response <span className="pill">JSON</span></div>
        <div className="codebox">
          <div className="endpoint"><strong>GET</strong> /api/{scenario}.json</div>
          <div className="editor">
            <div className="line"><i>1</i>{'{'}</div>
            {Object.entries(live).map(([field,n],i)=>
              <div key={field} className={'line '+(changed===field?'changing':'')}>
                <i>{i+2}</i><span className="field">"{field}"</span>:&nbsp;
                <input type="number" disabled={running} aria-label={field} value={n} min="0" max="99999"
                  onFocus={e=>e.target.select()} style={{width:(String(n).length+0.6)+'ch'}}
                  onChange={e=>{const v=Number(e.target.value);if(Number.isSafeInteger(v)&&v>=0&&v<=99999)setData({...baseline,[field]:v})}}/>
                {i<Object.keys(live).length-1?',':''}
                {changed===field&&<span className="was">was {baseline[field]}</span>}
              </div>)}
            <div className="line"><i>{Object.keys(live).length+2}</i>{'}'}</div>
          </div>
          <div className="hint"><Pencil size={13}/>Edit a number to try your own values.</div>
        </div>
      </article>
      <Wires active={running}/>
      <article className="pane">
        <div className="paneTitle"><Monitor/>Live preview
          <label className="switch"><input type="checkbox" checked={fixed} disabled={running}
            onChange={()=>{clear();setLive({});setFixed(!fixed)}}/><span/>Fixed version</label></div>
        <iframe ref={frame} key={String(fixed)} title="Sample page" onLoad={onLoad}
          src={'./fixture.html?scenario='+scenario+'&version='+(fixed?'fixed':'original')}/>
      </article>
    </section>
    {error&&<p className="error" role="alert">{error}</p>}
    <section className="results">
      <div className="resultsTitle"><h2><Activity size={19}/>Scan results</h2>
        <span className="status" aria-live="polite"><i/>{status}{running?' · '+step+'/'+count:results.length?' · '+results.length+' values':''}</span></div>
      {!results.length?<div className="empty">
        {running?<><progress max={count} value={step}/>Reading visible values after each change…</>:
          <><ScanLine size={23}/><span>Scan to see what changes when two matching numbers pull apart.</span></>}
      </div>:<>
        <div className="head gridrow"><span>Visible value</span><span>Observed</span><span>Why</span><span/></div>
        {results.map(row=>{
          const id=row.key, selected=choices[id], expected=confirmed[id]
          const assessment=assess(row,{field:expected,confirmed:!!expected})
          const open=opened===id
          const field=row.verdict.slice('followed '.length)
          const bug=assessment==='bug'
          return <div key={id} className={'result '+(open?'open ':'')+(bug?'mismatch':'')}>
            <button className="gridrow" aria-expanded={open} onClick={()=>setOpened(open?'':id)}>
              <span className="name">{row.label}{assessment==='consistent'&&<CheckCircle2 size={15}/>}</span>
              <span className={'tag '+(bug?'bug':kind(row))}>
                {bug?<AlertTriangle/>:kind(row)==='followed'?<Waypoints/>:kind(row)==='never'?<Minus/>:<CircleHelp/>}
                {bug?'Bug':wording(row)}{kind(row)==='followed'&&<code>{field}</code>}
              </span><span className="why">{bug?'Expected '+expected+', observed '+field:why(row)}</span><ChevronRight className="chevron" size={17}/>
            </button>
            {kind(row)==='followed'&&!expected&&<div className="question" role="group" aria-label={row.label+' follows '+field}>
              <span>Is this the expected field?</span>
              <button className="outline" onClick={()=>answer(id,field)}>Yes</button>
              <button className="outline" onClick={()=>{
                setOpened(id)
                requestAnimationFrame(()=>document.getElementById('intent'+id)?.focus())
              }}>No</button>
            </div>}
            {open&&<div className="detail">
              <div className="evidence"><strong>Probe observations</strong>
                {trials.map((t,i)=>{
                  const key=Object.keys(t.input).find(k=>t.input[k]!==baseline[k])
                  return <div key={i}><span>{key?key+' → '+t.input[key]:'Baseline'}</span><b>{t.frames.at(-1)?.find(v=>v.key===id)?.text||'—'}</b></div>
                })}
              </div>
              <div className="intent">
                {kind(row)==='followed'?<>
                  <label htmlFor={'intent'+id}>Which field should {row.label} display?</label>
                  <div className="choose"><select id={'intent'+id} value={selected||''} onChange={e=>{
                    setChoices({...choices,[id]:e.target.value});setConfirmed({...confirmed,[id]:''})
                  }}><option value="">Choose expected field</option>{Object.keys(baseline).map(f=><option key={f}>{f}</option>)}</select>
                    <button disabled={!selected} className="outline" onClick={()=>answer(id,selected)}><Check size={15}/>Confirm</button></div>
                  {!expected?<p>Only you can confirm what this value should follow.</p>:<>
                    {assessment==='bug'?<p className="error" role="status"><AlertTriangle size={16}/>Bug confirmed. Expected {expected}, observed {field}.</p>:<p className="good">Matches your expected field.</p>}
                    <button id={'export'+id} className="outline" onClick={()=>download(row)}><Download size={15}/>Export Playwright test</button><p>Uses fresh sample numbers. Your edits stay here.</p>
                    <strong>Run the downloaded test</strong>
                    <p>Save it in the FieldSwap project root. {published?'This test targets the live playground.':'Keep npm run dev running on port 5173.'} In a terminal run</p>
                    <pre>npx playwright install chromium{'\n'}npx playwright test fieldswap-{scenario}.spec.ts</pre>
                    <p>Tests use the original page by default. For the fixed page in PowerShell, set <code>$env:FIELDSWAP_VERSION='fixed'</code> and repeat the test command.</p>
                  </>}
                </>:<><strong>{wording(row)}</strong><p>{why(row)} {kind(row)==='never'?'This does not prove the number is hardcoded.':'Only a direct numeric binding can be confirmed.'}</p></>}
              </div>
            </div>}
          </div>
        })}
      </>}
    </section>
    {results.length>0&&<div className="tip">Expand a value to inspect its probes, confirm the expected field and export a test.</div>}
  </>
}
function App(){
  const read=():Scenario=>location.hash==='#inventory'?'inventory':'checkout'
  const [scenario,setScenario]=useState(read)
  const [guide,setGuide]=useState(false)
  useEffect(()=>{const change=()=>setScenario(read()); window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[])
  return <>
    <header className="top"><div className="wrap">
      <div className="brand"><img src="./mark.svg" alt=""/>FieldSwap</div>
      <nav><button onClick={()=>setGuide(true)}><Terminal/>Run locally</button>
        <a href={repo} target="_blank" rel="noreferrer"><CodeXml/>GitHub<ArrowUpRight size={14}/></a></nav>
    </div></header>
    <main className="wrap">
      <h1>Binding playground</h1>
      <p className="intro">Two equal numbers can hide a wrong binding. Change one API field at a time to see which moves.</p>
      <Playground key={scenario} scenario={scenario}/>
      <aside><Info size={16}/>Scans directly visible numbers. Numbers with attached units such as 3hrs are unsupported, as are calculated, hover-only or ambiguous values.</aside>
    </main>
    {guide&&<LocalGuide close={()=>setGuide(false)}/>}
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
