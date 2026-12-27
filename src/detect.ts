type Fields = Record<string, number>
export type Observation = { input: Fields, value: number | null }

export function readAmount(text: string): number | null {
  const s = text.trim()
  if (!/^(?:₹\s*)?-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/.test(s)) return null
  const value = Number(s.replace(/[₹,\s]/g, ''))
  return Number.isSafeInteger(Math.round(value * 100)) ? value : null
}

// This function sees only numeric inputs and stable observations.
export function classify(rows: Observation[]): string {
  const first = rows[0]
  if (!first || first.value === null || !Number.isFinite(first.value)) return 'unsure'
  const keys = Object.keys(first.input)
  if (!keys.length) return 'unsure'
  const probes = new Map(keys.map(k => [k, new Set<number>()]))
  let controls = 0
  for (const {input, value} of rows) {
    if (!Number.isFinite(value) || keys.length !== Object.keys(input).length ||
        keys.some(k => !Object.hasOwn(input,k) || !Number.isFinite(input[k]))) return 'unsure'
    const changed = keys.filter(k => input[k] !== first.input[k])
    if (changed.length > 1) return 'unsure'
    if (!changed.length) {
      if (value !== first.value) return 'unsure'
      controls++
    } else probes.get(changed[0])!.add(input[changed[0]])
  }
  // Require a closing control so late drift cannot look like a binding.
  if (keys.some(k => rows.at(-1)!.input[k] !== first.input[k])) return 'unsure'
  if (controls < 2 || [...probes.values()].some(p => p.size < 2)) return 'unsure'
  if (rows.every(r => r.value === first.value)) return 'never moved'
  const matches = keys.filter(k => rows.every(r => r.input[k] === r.value))
  return matches.length === 1 ? 'followed ' + matches[0] : 'unsure'
}
