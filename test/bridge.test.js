const test=require('node:test')
const assert=require('node:assert/strict')
const bridge=require('../scripts/bridge')
const fs=require('node:fs')
const vm=require('node:vm')

test('local session, long polling, turn validation and resume',async t=>{
  const room=await bridge('page')
  t.after(room.close)
  const call=(route,data={},token=room.control)=>fetch(new URL(route,room.url),{
    method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},
    body:JSON.stringify(data)})
  assert.equal((await call('/observe',{},'bad')).status,404)
  assert.equal((await fetch(room.url,{headers:{origin:'https://example.org'}})).status,403)
  assert.equal(await (await fetch(room.url)).text(),'page')
  const observed=call('/observe',{wait:true})
  const frame={turn:'human',state:{},revision:0,actions:['a']}
  assert.ok((await call('sync',frame)).ok)
  assert.equal((await call('/action',{revision:0,move:'a'})).status,409)
  const agent={...frame,turn:'agent',revision:1}
  assert.ok((await call('sync',agent)).ok)
  assert.deepEqual((await (await observed).json()).frame,agent)
  assert.equal((await call('sync',{...frame,revision:2})).status,409)
  const watch=call('watch',{revision:1})
  const move={move:'a',revision:1,say:'hello'}
  for(const bad of [{...move,revision:0},{...move,move:'b'}])
    assert.equal((await call('/action',bad)).status,409)
  assert.ok((await call('/action',move)).ok)
  assert.equal((await call('/action',move)).status,409)
  assert.deepEqual((await (await watch).json()).action,move)
  assert.deepEqual((await (await call('sync',{resume:true})).json()).frame,agent)
  assert.ok((await call('sync',{...frame,turn:'over',revision:2})).ok)
  assert.ok((await call('/stop')).ok)
})

test('game logic detects all axes, blocks wins and removes full columns',()=>{
  const src=fs.readFileSync(__dirname+'/../examples/orbit.html','utf8')
  const logic=src.slice(src.indexOf('const columns='),src.indexOf('const slots='))+
    src.slice(src.indexOf('function initial'),src.indexOf("let result="))
  const {line,initial,apply,bot}=vm.runInNewContext(logic+';({line,initial,apply,bot})')
  for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
    const board=Array.from({length:6},()=>Array(7).fill('.'))
    for(let i=0;i<4;i++)board[i*dr][3+i*dc]='A'
    assert.equal(line(board,dr,3+dc).length,4)
  }
  const play=moves=>[...moves].reduce((f,m)=>apply(f,m),initial())
  assert.equal(bot(play('12121')),'1')
  assert.equal(play('1212121').turn,'over')
  assert.equal(play('111111').actions.includes('1'),false)
  assert.throws(()=>play('1111111'))
})
