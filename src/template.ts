export type Json = string | boolean | number | null | Json[] | { [k:string]:Json }
type Fields = Record<string, number>
export type ProbeOptions = { probes: Record<string,[number, number]> } & (
  {template: Json, baseline?: never} | {baseline: Fields, template?: never}
)

// Reject inputs JSON.stringify would silently coerce, omit or expand.
export function assertJson(value: unknown, ancestors = new Set<object>()): asserts value is Json {
  if (value === null || typeof value === 'string' || typeof value === 'boolean' ||
      (typeof value === 'number' && Number.isFinite(value))) return
  if (typeof value !== 'object' || ancestors.has(value)) throw new Error('Expected finite, acyclic JSON')
  if (Array.isArray(value)) {
    if (Object.keys(value).length !== value.length ||
        Object.keys(value).some((k,i)=>String(i)!==k)) throw new Error('Expected a dense JSON array')
  } else if (![Object.prototype,null].includes(Object.getPrototypeOf(value))) {
    throw new Error('Expected plain JSON objects')
  }
  ancestors.add(value)
  for (const child of Object.values(value)) assertJson(child,ancestors)
  ancestors.delete(value)
}

function pointer(path:string[]) {
  return path.map(part=>'/'+part.replaceAll('~','~0').replaceAll('/','~1')).join('')
}

export function planProbes(options: ProbeOptions) {
  const nested = Object.hasOwn(options,'template')
  if (nested === Object.hasOwn(options,'baseline')) throw new Error('Choose template or baseline')
  const source = nested ? options.template : options.baseline
  assertJson(source)
  if (!source || typeof source !== 'object') throw new Error('Use a JSON object or array as the root')
  const leaves = new Map<string,{path:string[],value:number}>()
  function visit(value:Json, path:string[]) {
    if (typeof value === 'number') {
      leaves.set(nested ? pointer(path) : path[0],{path,value})
    } else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) visit(child,[...path,key])
    }
  }
  if (!nested && (Array.isArray(source) || Object.values(source).some(v=>typeof v!=='number'))) {
    throw new Error('Use template for nested JSON')
  }
  visit(source,[])
  const pairs = options.probes
  if (!leaves.size || !pairs || Object.keys(pairs).length!==leaves.size) {
    throw new Error('Supply exactly one probe pair per numeric leaf')
  }
  const baseline = Object.fromEntries([...leaves].map(([key,leaf])=>[key,leaf.value]))
  // Snapshot once, including independent copies of repeated object references.
  const serialized = JSON.stringify(source)
  const control = {input:baseline, body:serialized}
  const series = [control,control]
  for (const [key,{path,value}] of leaves) {
    const pair = Object.hasOwn(pairs,key) ? pairs[key] : undefined
    if (!Array.isArray(pair) || pair.length!==2 || !pair.every(Number.isFinite) ||
        new Set([value,...pair]).size!==3) throw new Error('Expected two distinct finite alternatives per leaf')
    for (const probe of pair) {
      const copy = JSON.parse(serialized)
      let parent = copy
      for (const part of path.slice(0,-1)) parent = parent[part]
      parent[path.at(-1)!] = probe
      series.push({input:{...baseline,[key]:probe},body:JSON.stringify(copy)})
    }
  }
  series.push(control)
  return series
}
