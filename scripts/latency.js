// Local synthetic comparison. No model calls or browser rendering.
const fs=require('node:fs')
const path=require('node:path')
const exec=require('node:util').promisify(require('node:child_process').execFile)
const bridge=require('./bridge')
async function measure(combined){
  const work=fs.mkdtempSync(path.resolve('.happy-test-'))
  const room=await bridge('test')
  try{
    fs.mkdirSync(path.join(work,'.happy-play'))
    fs.writeFileSync(path.join(work,'.happy-play/session.json'),JSON.stringify(room))
    const cli=async(...args)=>JSON.parse((await exec(process.execPath,
      [path.join(__dirname,'play.js'),...args],{cwd:work,timeout:12000})).stdout)
    const post=async(route,body)=>{
      const res=await fetch(room.url+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
      if(!res.ok)throw Error(await res.text())
      return res.json()
    }
    const sync=(revision,turn)=>post('sync',{revision,turn,state:{revision},actions:['go']})
    await sync(0,'human')
    const observe=()=>cli('observe','--wait')
    let waiting=combined?cli('turn'):observe()
    for(let revision=1;revision<=13;revision+=2){
      await sync(revision,'agent')
      const {frame}=await waiting
      if(frame.revision!==revision)throw Error('wrong turn')
      const watch=post('watch',{revision})
      const action=cli(combined?'turn':'action',String(revision),'go')
      waiting=combined?action:action.then(observe)
      if((await watch).action.move!=='go')throw Error('missing move')
      await sync(revision+1,revision===13?'over':'human')
    }
    if((await waiting).frame.turn!=='over')throw Error('no terminal frame')
    const {recent}=await cli('stats')
    const samples=recent.slice(1)
    const median=key=>{
      const sorted=samples.map(s=>s[key]).sort((a,b)=>a-b)
      return (sorted[2]+sorted[3])/2
    }
    return {mode:combined?'turn':'action + observe',samples:samples.length,
      readMs:median('read'),replyMs:median('reply'),applyMs:median('apply'),totalMs:median('total')}
  }finally{
    room.close()
    fs.rmSync(work,{recursive:true,force:true})
  }
}
async function main(){console.table([await measure(false),await measure(true)])}
main().catch(e=>{console.error(e.message);process.exitCode=1})
