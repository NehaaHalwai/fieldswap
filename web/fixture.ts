import '@fontsource-variable/inter/index.css'
import './fixture.css'
import { discover } from '../src/scan.ts'
import { format, type Data } from './model.ts'

const params = new URLSearchParams(location.search)
const inventory = params.get('scenario')==='inventory'
const fixed = params.get('version')==='fixed'
const root = document.querySelector('main')!
const rows = inventory ? ['Incoming','On hand','Reserved','Reorder point','Available'] :
  ['Items','Subtotal','Shipping','Reward points','Pay now']
const ids = ['count','base','difference','constant','primary']
const product = inventory ? 'Warehouse stock' : 'Order summary'

root.innerHTML = '<header><img alt="" src="./'+(inventory?'box':'headphones')+'.svg"><div><strong>'+product+
  '</strong><small>'+(inventory?'Central depot':'Studio headphones')+'</small></div></header>'+
  rows.map((label,i)=>'<div class="row"><span>'+label+'</span><b id="'+ids[i]+'" aria-label="'+label+'"></b></div>').join('')

function paint(data:Data) {
  // Deliberately misbind a direct display in each original sample.
  const numbers = inventory ?
    [data.incoming,data.onHand,data.onHand-data.available,25,fixed ? data.available : data.onHand] :
    [data.items,data.subtotal,data.total-data.subtotal,40,fixed ? data.total : data.subtotal]
  numbers.forEach((value,i)=>{
    const el=document.getElementById(ids[i])!
    const money = !inventory && [1,2,4].includes(i)
    const text = format(value,money)
    if(el.textContent && el.textContent!==text)
      el.animate([{backgroundColor:'#24dbe84a',color:'#85faff'},{backgroundColor:'transparent'}],{duration:420})
    el.dataset.format = money ? 'currency' : 'integer'
    el.textContent=text
  })
}
export type Sample = {
  initial: Data
  paint: typeof paint
  discover: typeof discover
}
declare global {interface Window { sample?: Sample; ready?: Promise<void> }}
async function load(){
  const response = await fetch('./api/'+(inventory?'inventory':'checkout')+'.json',{credentials:'omit'})
  if(!response.ok) throw Error('Missing fixture')
  const initial:Data=await response.json()
  paint(initial)
  window.sample={initial,paint,discover}
}
window.ready=load().catch(()=>{root.textContent='Could not load sample data. Reload to retry.'})
