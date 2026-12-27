import { classify, readAmount } from './detect.ts'

export type Target = { key: string, text: string, ambiguous: boolean, context: string }
export type Trial = { input: Record<string, number>, valid: boolean, frames: Target[][] }
export type Finding = { key: string, verdict: string, reason: string }

// In-memory only. Selectors and surrounding text may identify private data.
export function discover(): Target[] {
  const found: Target[] = []
  const visible = (el: Element) => el.checkVisibility({
    opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true
  }) && Array.from(el.getClientRects()).some(rect => rect.width > 0 && rect.height > 0)
  const directText = (el: Element) => Array.from(el.childNodes)
    .filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join(' ').trim()
  const clean = (s:string) => s.replace(/\s+/g,' ').trim()
  const labels = new Map<Element,string>()
  function describe(node: Element): string {
    if (labels.has(node)) return labels.get(node)!
    // Exclude amounts from identity. Use local text and non-numeric captions,
    // never the order in which the test happens to change the values.
    const parts = [node.getAttribute('aria-label') ?? '', directText(node).replace(/[\d.,]+/g,' ')]
    for (const child of node.children) {
      if (!(child instanceof HTMLElement) || !visible(child)) continue
      const text = clean(child.innerText)
      if (text && !/\d/.test(text)) parts.push(text)
    }
    const label = clean(parts.join(' '))
    labels.set(node,label)
    return label
  }
  function nearby(node:Element) {
    const prev = node.previousElementSibling
    if (prev instanceof HTMLElement && visible(prev) && !/\d/.test(prev.innerText)) return clean(prev.innerText)
    return ''
  }
  for (const el of [document.body, ...document.body.querySelectorAll<HTMLElement>('*')]) {
    if (!(el instanceof HTMLElement) || el.matches('script,style,noscript,template') || !visible(el)) continue
    const direct = directText(el)
    if (!/\d/.test(direct)) continue
    const path: string[] = []
    const identity: string[] = []
    let node: Element | null = el
    let ambiguous = false
    while (node && node !== document.body) {
      identity.push(node.localName, describe(node), nearby(node))
      if (node.id) { path.unshift('#' + CSS.escape(node.id)); break }
      const parent: Element = node.parentElement!
      const siblings: Element[] = Array.from(parent.children).filter(s => s.tagName === node!.tagName)
      // A position among repeated, unkeyed numeric rows is not a durable identity.
      const peers = siblings.filter(s => !s.id && visible(s) && /\d/.test((s as HTMLElement).innerText))
      if (peers.length > 1) {
        const names = peers.map(describe)
        if (names.some(s => !/\p{L}/u.test(s)) || new Set(names).size !== peers.length) ambiguous = true
      }
      path.unshift(node.localName + ':nth-of-type(' + (siblings.indexOf(node) + 1) + ')')
      node = parent
    }
    const key = node === document.body ? ['body', ...path].join(' > ') : path.join(' > ')
    const context = JSON.stringify([identity,direct.replace(/[\d,.]+/g,'#')])
    // Direct text and a delimited child are separate displays. Adjacent pieces
    // without a separator could be one formatted number, so stay conservative.
    const denominator = /^\/\s*(?=[₹$€£\d-])/
    const children = Array.from(el.children).filter(c => c instanceof HTMLElement &&
      visible(c) && /\d/.test(c.innerText))
    if (children.length && !(children.length === 1 && denominator.test(directText(children[0])))) {
      ambiguous = true
    }
    if (el.parentElement && /\d/.test(directText(el.parentElement)) && !denominator.test(direct)) {
      ambiguous = true
    }
    found.push({ key, text: direct, context, ambiguous: ambiguous || document.querySelectorAll(key).length !== 1 })
  }
  return found
}

function amount(text: string) {
  const numeric = text.replace(/^\/\s*/, '').replace(/^[a-zA-Z ]+:?\s*(?=[₹$€£\d-])/, '').replace(/^[$€£]\s*/, '')
  return readAmount(numeric)
}

export function summarize(trials: Trial[]): Finding[] {
  const frames = trials.map(t => t.frames.map(frame => {
    const index = new Map<string, Target | null>()
    for (const el of frame) index.set(el.key, index.has(el.key) ? null : el)
    return index
  }))
  const keys = new Set(frames.flatMap(series => series.flatMap(f => [...f.keys()])))
  return [...keys].map(key => {
    let reason = ''
    let context: string | undefined
    const rows = trials.map(({input, valid}, i) => {
      if (!valid || frames[i].length < 3) reason ||= 'Incomplete observation'
      const values = frames[i].map(frame => {
        const hit = frame.get(key)
        if (!hit || hit.ambiguous) {
          reason ||= 'Missing or ambiguous target'
          return null
        }
        context ??= hit.context
        if (hit.context !== context) reason ||= 'Display label or format changed'
        const value = amount(hit.text)
        if (value === null) reason ||= 'Ambiguous or unsupported number'
        return value
      })
      if (values.some(v => v !== values[0])) reason ||= 'Unstable display'
      return {input, value: values[0] ?? null}
    })
    const verdict = reason ? 'unsure' : classify(rows)
    return {key, verdict, reason: reason || (verdict === 'unsure' ? 'No consistent direct match' :
      verdict === 'never moved' ? 'Constant during these probes' : 'Exact match across probes')}
  })
}

// An observation alone never declares a bug. Only a human-confirmed mismatch can do so.
export function assess(finding: Finding, intent?: { confirmed: boolean, field: string }) {
  if (!intent?.confirmed || !intent.field.trim() || !finding.verdict.startsWith('followed ')) return 'unconfirmed'
  return finding.verdict === 'followed ' + intent.field ? 'consistent' : 'bug'
}
