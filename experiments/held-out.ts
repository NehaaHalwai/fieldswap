type Quote = { subtotal: number, total: number }

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const cases: Array<{
  name: string
  render: (d: Quote, index: number) => string
  expected: Record<string, string>
}> = [
  {
    name: 'Invoice footer',
    render: d => `<table><tfoot><tr><th>Balance</th><td id="balance">${usd.format(d.total)}</td></tr></tfoot></table>`,
    expected: { balance: 'followed total' },
  },
  {
    name: 'Packing slip',
    render: d => `<dl><dt>Grand total</dt><dd id="grand">${d.subtotal.toFixed(2)}</dd></dl>`,
    expected: { grand: 'followed subtotal' },
  },
  {
    name: 'Warehouse badge',
    render: d => `<p>Available <strong id="stock:east">${d.subtotal}</strong> units</p>`,
    expected: { 'stock:east': 'followed subtotal' },
  },
  {
    name: 'Credit limit',
    render: () => '<aside>Limit <span id="limit">$999.00</span></aside>',
    expected: { limit: 'never moved' },
  },
  {
    name: 'Handling included',
    render: d => `<section>Delivered <b id="delivered">${d.total + 8}</b></section>`,
    expected: { delivered: 'unsure' },
  },
  {
    name: 'Blended estimate',
    render: d => `<p>Estimate <span id="estimate">${((d.total + d.subtotal) / 2).toFixed(2)}</span></p>`,
    expected: { estimate: 'unsure' },
  },
  {
    name: 'Price range',
    render: d => `<div>Range <span id="range">$${d.subtotal} – $${d.total}</span></div>`,
    expected: { range: 'unsure' },
  },
  {
    name: 'Rolling inventory',
    render: (d, index) => `<div>Remaining <output id="remaining">${d.total + index}</output></div>`,
    expected: { remaining: 'unsure' },
  },
  {
    name: 'Reordered summary',
    render: d => {
      const merchandise = `<p>Goods <b id="goods">${d.subtotal}</b></p>`
      const due = `<p>Due <b id="due">${d.total}</b></p>`
      return d.total > d.subtotal ? due + merchandise : merchandise + due
    },
    expected: { goods: 'followed subtotal', due: 'followed total' },
  },
  {
    name: 'Conditional breakdown',
    render: d => `<section>Quote ${d.subtotal < 999 ? '' : `<span id="quote">${d.total}</span>`}</section>`,
    expected: { quote: 'unsure' },
  },
  {
    name: 'Collapsed drawer',
    render: d => `<details><summary>Breakdown</summary><div><strong id="drawer">${d.total}</strong></div></details>`,
    expected: { drawer: 'absent' },
  },
  {
    name: 'Print copy',
    render: d => `<div style="opacity:0"><span id="print">${d.subtotal}</span></div>
      <p>Pay now <span id="pay">${d.total}</span></p>`,
    expected: { print: 'absent', pay: 'followed total' },
  },
  {
    name: 'Changing promotion',
    render: d => `<p>Offer <b id="offer">${d.subtotal < 999 ? d.subtotal : d.total}</b></p>`,
    expected: { offer: 'unsure' },
  },
]
