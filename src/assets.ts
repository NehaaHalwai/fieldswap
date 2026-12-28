import { lstat, readdir } from 'node:fs/promises'
import { join } from 'node:path'

// Convert a trusted static build tree into exact public paths. Never serve files.
export async function listAssets(root:string, prefix=''):Promise<string[]> {
  if (!(await lstat(root)).isDirectory()) throw Error('Expected a static directory')
  const assets:string[]=[]
  for (const entry of await readdir(root,{withFileTypes:true})) {
    if (entry.name.startsWith('.') || entry.name==='node_modules' || entry.isSymbolicLink()) continue
    const path=prefix+'/'+encodeURIComponent(entry.name)
    if (entry.isDirectory()) assets.push(...await listAssets(join(root,entry.name),path))
    else if (entry.isFile() && /\.(?:m?js|css|png|jpe?g|webp|avif|gif|svg|woff2?)$/i.test(entry.name))
      assets.push(path)
  }
  return assets.sort()
}
