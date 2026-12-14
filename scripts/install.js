// Run from a reviewed checkout. No network downloads or shell commands.
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {createHash,randomUUID}=require('node:crypto')
// Files changed since 1373228. Only replace verified originals, never local edits.
const previous={
  'SKILL.md':'39815fc15d41af81ff858a6050d26c8c5e2ab1bd27995c5cf6971c6528bd1efa',
  'scripts/play.js':'89e8b9cb6e218423512539fb81cb025b55cbaa9e931c5ffaab30ff96c8d294e8',
  'scripts/bridge.js':'428b44ac0c43714f7262cb035726738a6fc319e985bcb2cddabc59150e342284',
  'references/protocol.md':'07fd72535b198a6117676063ed6e64a52e1eb13c3723688a76af7c8a25be9cc2'
}
const hash=data=>createHash('sha256').update(data.toString('utf8').replaceAll('\r\n','\n')).digest('hex')
const waitRelease={
  'sdk/game.js':'095c19b8746752f50d8a6ad753441afa61c96d1989650af0293eef9162656d5e',
  'game.html':'98b5dbf8e16d5f758d06c80d77b67ff981ea58e869980503ae5136e1820f51ef',
  'SKILL.md':'27fa3cb014286f71b43ad9debaf5c0df499c51204ad530691b07e204efd7f281',
  'scripts/play.js':'7f495669e72427910ec3682833901ef151aab77083906028edb4c25c0cfb67b3',
  'scripts/bridge.js':'ff66c503540eaa9da4ba295175d7eeaff7ea01a10708384d75635f37f86cce13',
  'references/protocol.md':'6a82d5778758597cd91d359f58d28cf46ca8c2bb6d51b24bb67640d9d7a01737'
}
const {execFileSync}=require('node:child_process')
const client=require('./mcp-client')
const root=path.resolve(__dirname,'..')
const portable=path.join(root,'plugins/happy-play')
const native=path.join(root,'plugins/happy-play-dsh')
const skill=['SKILL.md','agents/openai.yaml','scripts/play.js','scripts/build.js','scripts/bridge.js',
  'sdk/game.js','references/protocol.md','examples/orbit.html','game.html']

function installSkill(parent){
  if(!parent||!path.isAbsolute(parent))throw Error('Expected an absolute skills directory')
  const target=path.join(parent,'happy-play')
  const files=new Map(skill.map(name=>[name,fs.readFileSync(path.join(root,name))]))
  files.set('package.json',Buffer.from('{"private":true,"type":"commonjs"}\n'))
  fs.mkdirSync(parent,{recursive:true})
  if(fs.existsSync(target)){
    const updates=[]
    if(fs.lstatSync(target).isSymbolicLink())throw Error('Refusing linked destination')
    for(const [name,data] of files){
      const file=path.join(target,name)
      if(!fs.existsSync(file)||fs.lstatSync(file).isSymbolicLink()||
          fs.lstatSync(path.dirname(file)).isSymbolicLink())throw Error('Missing or linked file: '+name)
      const current=hash(fs.readFileSync(file))
      if(current===hash(data))continue
      if(!process.argv.includes('--update')||![previous[name],waitRelease[name]].includes(current))
        throw Error('Different installation exists. Preserved '+target+' ('+name+')')
      updates.push({file,data})
    }
    for(const {file,data} of updates){
      const tmp=file+'.'+randomUUID()
      fs.writeFileSync(tmp,data,{flag:'wx'})
      fs.renameSync(tmp,file)
    }
    return {target,changed:updates.length>0}
  }
  const stage=fs.mkdtempSync(path.join(parent,'.happy-play-stage-'))
  try{
    for(const [name,data] of files){
      const dest=path.join(stage,name)
      fs.mkdirSync(path.dirname(dest),{recursive:true})
      fs.writeFileSync(dest,data,{flag:'wx'})
    }
    execFileSync(process.execPath,['--check',path.join(stage,'scripts/play.js')])
    execFileSync(process.execPath,[path.join(stage,'scripts/build.js'),path.join(stage,'examples/orbit.html'),path.join(stage,'probe.html')])
    fs.unlinkSync(path.join(stage,'probe.html'))
    fs.renameSync(stage,target)
  }catch(err){
    fs.rmSync(stage,{recursive:true,force:true})
    throw err
  }
  return {target,changed:true}
}

async function main(){
  const [major,minor]=process.versions.node.split('.').map(Number)
  if(major<20||major===20&&minor<3)throw Error('HappyPlay requires Node.js 20.3+')
  const mode=process.argv[2]||'check'
  if(!['check','codex','skill','dsh','mcp'].includes(mode))throw Error('check | codex | skill <absolute skills directory> | dsh | mcp')
  const c=client(portable)
  const timeout=setTimeout(()=>{console.error('MCP check timed out');process.exit(1)},15000)
  try{
    await c.initialize()
    const result=await c.invoke({op:'check'})
    console.log(JSON.stringify({preflight:result}))
  }finally{await c.close();clearTimeout(timeout)}
  if(mode==='check')return
  if(mode==='dsh'){
    const pkg=JSON.parse(fs.readFileSync(path.join(native,'package.json')))
    if(!fs.existsSync(path.join(native,pkg.dsh.bundle.patch)))throw Error('Missing patch')
    console.log(JSON.stringify({tool:'plugin_manager',arguments:{action:'install_bundle',target:native},installed:false}))
  }else if(mode==='mcp'){
    console.log(JSON.stringify({mcpServers:{happyplay:{command:process.execPath,args:[path.join(portable,'chatgpt/server.mjs')]}}}))
  }else{
    const parent=mode==='codex'?path.join(os.homedir(),'.agents','skills'):process.argv[3]
    console.log(JSON.stringify(installSkill(parent)))
  }
}
main().catch(err=>{console.error(err.message);process.exitCode=1})
