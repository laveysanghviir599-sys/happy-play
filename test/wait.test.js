const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {execFile}=require('node:child_process')
const {promisify}=require('node:util')
const {setTimeout:delay}=require('node:timers/promises')
const bridge=require('../scripts/bridge')

test('CLI keeps waiting across two quiet polls and returns only the next agent turn',
  {timeout:70000},async t=>{
  const cwd=fs.mkdtempSync(path.join(__dirname,'../.happy-test-'))
  const long=process.env.HAPPYPLAY_LONG_TEST==='1'
  const room=await bridge('test',undefined,long?19000:50)
  t.after(()=>{room.close();fs.rmSync(cwd,{recursive:true,force:true})})
  fs.mkdirSync(path.join(cwd,'.happy-play'))
  fs.writeFileSync(path.join(cwd,'.happy-play/session.json'),JSON.stringify(room))
  const cli=async(...args)=>JSON.parse((await promisify(execFile)(process.execPath,
    [path.join(__dirname,'../scripts/play.js'),'observe','--wait',...args],{cwd,timeout:60000})).stdout)
  const sync=async(revision,turn)=>{
    const response=await fetch(room.url+'sync',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({revision,turn,actions:['move'],state:{revision}})})
    assert.ok(response.ok)
  }
  await sync(0,'human')
  const waiting=cli()
  const short=cli('--once')
  const shortView=await short
  assert.equal(shortView.waiting,true)
  await delay(long?24000:250)
  await sync(1,'agent')
  const view=await waiting
  assert.equal(view.frame.revision,1)
  assert.equal(view.queued,false)
  const run=async(...args)=>JSON.parse((await promisify(execFile)(process.execPath,
    [path.join(__dirname,'../scripts/play.js'),...args],{cwd,timeout:5000})).stdout)
  await assert.rejects(run('turn','0','move'))
  const watch=async revision=>(await (await fetch(room.url+'watch',{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({revision})})).json()).action
  const next=run('turn','1','move','ok')
  assert.equal((await watch(1)).say,'ok')
  await sync(2,'human')
  await delay(125)
  await sync(3,'agent')
  assert.equal((await next).frame.revision,3)
  const end=run('turn','3','move')
  assert.equal((await watch(3)).move,'move')
  await sync(4,'over')
  assert.equal((await end).frame.turn,'over')
  const {recent}=await run('stats')
  assert.deepEqual(recent.map(r=>r.revision),[1,3])
  for(const r of recent)assert.equal(r.total,r.read+r.reply+r.apply)
})
