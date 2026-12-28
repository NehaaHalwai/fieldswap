export type Scenario = 'checkout' | 'inventory'
export type Data = Record<string,number>
export function format(value:number, money:boolean){
  return money ? '₹'+value.toLocaleString('en-US') : String(value)
}

export function makeProbes(data:Data) {
  return Object.fromEntries(Object.entries(data).map(([key,n])=>{
    const down = key==='subtotal' || key==='available'
    const offsets = [1,2]
    const step = Math.max(1, Math.round(n/10))
    const changes = offsets.map(i=>n + (down ? -1 : 1)*i*step)
    if (changes.some(v=>v<0)) throw new Error('Subtotal and available must be at least 2.')
    return [key,changes as [number,number]]
  }))
}
