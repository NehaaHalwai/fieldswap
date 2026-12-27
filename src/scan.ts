import { classify, readAmount } from './detect.ts'

export type Target = { key: string, text: string, ambiguous: boolean }
export type Trial = { input: Record<string, number>, valid: boolean, frames: Target[][] }
export type Finding = { key: string, verdict: string, reason: string }

// Self-contained so the same observer can execute in a browser or via page.evaluate.
export function discover(): Target[] {
  const found: Target[] = []
  for (const el of document.body.querySelectorAll<HTMLElement>('*')) {
    if (!(el instanceof HTMLElement) || el.matches('script,style,noscript,template')) continue
    if (!el.checkVisibility({opacityProperty:true, visibilityProperty:true}) ||
        !el.getBoundingClientRect().width || !el.getBoundingClientRect().height) continue
    const text = Array.from(el.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE)
      .map(n=>n.textContent).join(' ').trim()
    if (!/\d/.test(text)) continue
    const path: string[] = []
    let node: Element | null = el
    while (node && node!==document.body) {
      if (node.id) { path.unshift('#'+CSS.escape(node.id)); break }
      const siblings = Array.from(node.parentElement!.children).filter(s=>s.tagName===node!.tagName)
      path.unshift(node.localName+':nth-of-type('+(siblings.indexOf(node)+1)+')')
      node=node.parentElement
    }
    const key = path.join(' > ')
    found.push({key,text,ambiguous:document.querySelectorAll(key).length !== 1})
  }
  return found
}

function amount(text: string) {
  const numeric = text.replace(/^[a-zA-Z ]+:?\s*(?=[₹$€£\d-])/, '').replace(/^[$€£]\s*/, '')
  return readAmount(numeric)
}

export function summarize(trials: Trial[]): Finding[] {
  const keys = new Set(trials.flatMap(t=>t.frames.flatMap(f=>f.map(e=>e.key))))
  return [...keys].map(key=>{
    let reason = ''
    const rows = trials.map(({input,valid,frames})=>{
      const values = frames.map(frame=>{
        const hits = frame.filter(e=>e.key===key)
        if (hits.length!==1 || hits[0].ambiguous) {
          reason ||= 'Missing or ambiguous target'
          return null
        }
        const value = amount(hits[0].text)
        if (value===null) reason ||= 'Ambiguous or unsupported number'
        return value
      })
      if (!valid || frames.length < 3) reason ||= 'Incomplete observation'
      if (values.some(v=>v!==values[0])) reason ||= 'Unstable display'
      return {input,value:values[0] ?? null}
    })
    const verdict = reason ? 'unsure' : classify(rows)
    return {key,verdict,reason:reason || (verdict==='unsure' ? 'No consistent direct match' :
      verdict==='never moved' ? 'Constant during these probes' : 'Exact match across probes')}
  })
}

// No intent is inferred from text, fixtures or field names.
export function assess(finding: Finding, confirmedField?: string) {
  if (!confirmedField || !finding.verdict.startsWith('followed ')) return 'unconfirmed'
  return finding.verdict === 'followed '+confirmedField ? 'consistent' : 'bug'
}
