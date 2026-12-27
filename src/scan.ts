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
  for (const el of [document.body, ...document.body.querySelectorAll<HTMLElement>('*')]) {
    if (!(el instanceof HTMLElement) || el.matches('script,style,noscript,template') || !visible(el)) continue
    const direct = Array.from(el.childNodes).filter(n => n.nodeType === Node.TEXT_NODE)
      .map(n => n.textContent).join(' ').trim()
    if (!/\d/.test(direct)) continue
    const path: string[] = []
    let node: Element | null = el
    let ambiguous = false
    while (node && node !== document.body) {
      if (node.id) { path.unshift('#' + CSS.escape(node.id)); break }
      const parent: Element = node.parentElement!
      const siblings: Element[] = Array.from(parent.children).filter(s => s.tagName === node!.tagName)
      // A position among repeated, unkeyed numeric rows is not a durable identity.
      const peers = siblings.filter(s => !s.id && visible(s) && /\d/.test((s as HTMLElement).innerText))
      if (peers.length > 1) ambiguous = true
      path.unshift(node.localName + ':nth-of-type(' + (siblings.indexOf(node) + 1) + ')')
      node = parent
    }
    const key = node === document.body ? ['body', ...path].join(' > ') : path.join(' > ')
    const label = el.getAttribute('aria-label') || ''
    const context = el.tagName + ':' + label + ':' + direct.replace(/[\d,.]+/g, '#')
    if (Array.from(el.children).some(child => visible(child) && /\d/.test((child as HTMLElement).innerText))) {
      ambiguous = true
    }
    found.push({ key, text: direct, context, ambiguous: ambiguous || document.querySelectorAll(key).length !== 1 })
  }
  return found
}

function amount(text: string) {
  const numeric = text.replace(/^[a-zA-Z ]+:?\s*(?=[₹$€£\d-])/, '').replace(/^[$€£]\s*/, '')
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
