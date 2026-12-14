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
  await fetch(room.origin+'/action',{method:'POST',headers:{
    authorization:'Bearer '+room.control,'Content-Type':'application/json'},
    body:JSON.stringify({revision:1,move:'move'})})
  const end=cli()
  await sync(2,'over')
  assert.equal((await end).frame.turn,'over')
})
