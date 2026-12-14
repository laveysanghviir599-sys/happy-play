const fs=require('node:fs')
const path=require('node:path')
const {spawn}=require('node:child_process')
const [cmd,...args]=process.argv.slice(2)
const dir=path.resolve('.happy-play'), file=path.join(dir,'session.json')
async function main(){
  if(cmd==='start'){
    const input=args.find(a=>a!=='--open') || path.resolve(__dirname,'../game.html')
    const html=fs.readFileSync(input,'utf8')
    fs.mkdirSync(dir,{recursive:true,mode:0o700})
    if(fs.existsSync(file)){
      const {pid}=JSON.parse(fs.readFileSync(file))
      try{process.kill(pid,0)}catch(e){
        if(e.code!=='ESRCH') throw e
        fs.unlinkSync(file)
      }
      if(fs.existsSync(file)) throw Error('Session active. Use stop first.')
    }
    const room=await require('./bridge')(html,()=>fs.rmSync(file,{force:true}))
    try{
      fs.writeFileSync(file,JSON.stringify({...room,pid:process.pid}),{flag:'wx',mode:0o600})
    }catch(e){console.error(e.message);process.exit(1)}
    for(const sig of ['SIGINT','SIGTERM']) process.on(sig,room.close)
    console.log(room.url)
    if(args.includes('--open')){
      const win=process.platform==='win32'
      const child=spawn(win?'rundll32.exe':process.platform==='darwin'?'open':'xdg-open',
        win?['url.dll,FileProtocolHandler',room.url]:[room.url],{stdio:'ignore',windowsHide:true})
      child.on('error',()=>console.error('Open the printed URL manually.'))
      child.unref()
    }
    return
  }
  if(!['observe','action','stop'].includes(cmd))
    throw Error('start [game.html] [--open] | observe [--wait] | action REV MOVE [SAY] | stop')
  const {origin,control}=JSON.parse(fs.readFileSync(file))
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('Invalid origin')
  const body=cmd==='action'?{revision:Number(args[0]),move:args[1],say:args.slice(2).join(' ')}:
    {wait:args.includes('--wait')}
  const res=await fetch(origin+'/'+cmd,{method:'POST',redirect:'error',
    headers:{authorization:'Bearer '+control,'content-type':'application/json'},
    body:JSON.stringify(body),signal:AbortSignal.timeout(25000)})
  console.log(await res.text())
  if(!res.ok)process.exitCode=1
}
main().catch(e=>{console.error(e.code==='ENOENT'?'Missing game or session. Run build then start.':e.message);process.exitCode=1})
