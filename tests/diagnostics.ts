import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'

await mkdir('.fieldswap',{recursive:true})
const file=join(await mkdtemp('.fieldswap/errors-'),'privateMarker.json')
const valid={url:'http://127.0.0.1:1/',endpoint:'/privateMarker',baseline:{a:1},probes:{a:[2,3]}}
async function check(data:unknown,message:RegExp){
  if(data!==undefined)await writeFile(file,typeof data==='string'?data:JSON.stringify(data))
  await assert.rejects(promisify(execFile)(process.execPath,['src/cli.ts',file]),(error:{stderr:string})=>{
    assert.doesNotMatch(error.stderr,/privateMarker|127\.0\.0\.1/)
    assert.match(error.stderr,message)
    return true
  })
}
await check(undefined,/Config file not found.*npm run demo/)
await check('{privateMarker',/Invalid JSON/)
await check({},/Missing.*url/)
await check({...valid,url:'https://example.org'},/HTTP loopback/)
await check({...valid,endpoint:''},/endpoint/)
await check({...valid,probes:{}},/probe pair/)
await check({...valid,probes:{a:[1,3]}},/distinct/)
await check({...valid,assetDirectory:'missing'},/assetDirectory.*relative/)
await check({...valid,fixtures:{'/privateMarker':{}}},/duplicate|distinct/)
const socket=createServer()
await new Promise<void>(r=>socket.listen(0,'127.0.0.1',r))
const addr=socket.address()
assert.ok(addr&&typeof addr!=='string')
await new Promise<void>(r=>socket.close(()=>r()))
await check({...valid,url:'http://127.0.0.1:'+addr.port+'/'},/Connection refused.*Start/)
console.log('Ten actionable errors verified without echoing private inputs')
