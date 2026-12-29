import { createInterface } from 'node:readline'
import { randomBytes } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { assess, type Finding } from './scan.ts'
import { fingerprint } from './config.ts'

export async function choose(findings:Finding[],fields:string[],ask:(question:string)=>Promise<string>){
  const number=await ask('Visible value number (Enter to cancel): ')
  const row=findings[Number(number)-1]
  if(!row?.verdict.startsWith('followed ') || !/^\d+$/.test(number))return
  const options=fields.map((key,i)=>(i+1)+' '+JSON.stringify(key)).join('\n')
  const index=await ask(options+'\nExpected field number: ')
  const field=fields[Number(index)-1]
  if(!field?.trim() || !/^\d+$/.test(index))return
  const intent=await ask('Confirm value '+number+' should follow '+JSON.stringify(field)+'? Type yes: ')
  if(intent!=='yes')return
  return {row,field,result:assess(row,{field,confirmed:true})}
}

async function generate(key:string,field:string){
  const {build}=await import('vite')
  const salt=randomBytes(16).toString('hex')
  // Bundle the same route policy, probes and frozen classifier without application data.
  const output=await build({
    configFile:false,envFile:false,publicDir:false,logLevel:'silent',
    define:{BINDING:JSON.stringify({salt,target:fingerprint(salt,key),field:fingerprint(salt,field)})},
    build:{write:false,minify:false,target:'node24',
      lib:{entry:fileURLToPath(new URL('./regression.ts',import.meta.url)),formats:['es']},
      rollupOptions:{external:[/^node:/,'@playwright/test']}}
  })
  const result=Array.isArray(output)?output[0]:output
  if(!('output' in result))throw Error()
  const chunk=result.output[0]
  if(chunk.type!=='chunk'||chunk.dynamicImports.length)throw Error()
  return '// Run with Playwright Test and your synthetic FIELDSWAP_CONFIG.\n'+chunk.code
}

export async function confirmLocal(findings:Finding[],fields:string[],identities:Map<string,string>,path?:string){
  const lines=createInterface({input:process.stdin,output:process.stdout})
  const answers=lines[Symbol.asyncIterator]()
  try{
    const choice=await choose(findings,fields,async question=>{
      process.stdout.write(question)
      return (await answers.next()).value?.trim()??''
    })
    if(!choice){
      console.log('No confirmation. Choose a followed row, a listed field and type yes to confirm.')
      process.exitCode=2
      return
    }
    const {row,field,result}=choice
    console.log('%s: expected %s, observed %s',result==='bug'?'Mismatch':'Match',
      JSON.stringify(field),JSON.stringify(row.verdict.slice('followed '.length)))
    if(path){
      try{
        const identity=identities.get(row.key)
        if(!identity)throw Error('Missing target identity')
        await writeFile(path,await generate(identity,field),{flag:'wx',mode:0o600})
        console.log('Playwright test exported. Set FIELDSWAP_CONFIG to your synthetic JSON file before running.')
      }catch(e){
        const code=(e as NodeJS.ErrnoException).code
        console.error(code==='EEXIST'?'Export file already exists. Choose a new .spec.ts filename.':
          code==='ENOENT'?'Export folder missing. Create the parent directory first.':
          code==='EACCES'||code==='EPERM'?'Cannot write export. Choose a writable folder.':
          'Could not generate the Playwright file. Run npm ci and check disk space.')
        process.exitCode=1
      }
    }
  }finally{lines.close()}
}
