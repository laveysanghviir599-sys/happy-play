// The HTML owns the rules. Only publish immutable JSON snapshots.
window.HappyPlay = function({initial, render, apply, bot, status, saveKey, observe}) {
  let live=location.hostname==='127.0.0.1' && /^\/[0-9a-f]{48}\/$/.test(location.pathname)
  let frame, busy=true, generation=0
  async function post(route, body) {
    const res=await fetch(route,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:AbortSignal.timeout(25000)})
    if(!res.ok) throw Error('同步失败 '+res.status)
    return res.json()
  }
  function draw(){
    render(structuredClone(frame),busy,live)
  }
  function next(move,say){
    if (!frame.actions.includes(move)) throw Error('无效动作')
    const result=apply(structuredClone(frame),move,say)
    return {...result,revision:frame.revision+1}
  }
  function failed(e){
    busy=true
    draw()
    status(e.message+' · 请刷新或切换到离线模式')
  }
  async function run(current,resumed=false) {
    const id=++generation
    frame=current
    busy=true
    draw()
    try{
      if(live && !resumed){
        const snapshot=observe?{...frame,agentState:observe(structuredClone(frame))}:frame
        await post('sync',snapshot)
      }
      if(id!==generation)return
      if(!live && saveKey)try{localStorage.setItem(saveKey,JSON.stringify(frame))}catch{}
      busy=!['human','round'].includes(frame.turn)
      draw()
      if(frame.turn==='over'){status('本局结束');return}
      if(frame.turn==='round'){status('本轮结束，选择下一轮或结束本局');return}
      if(!busy){status('轮到你了');return}
      status(live?'等待 Agent 行动…':'离线对手正在思考…')
      if(!live){
        await new Promise(r=>setTimeout(r,540))
        if(id===generation) return run(next(bot(structuredClone(frame)),''))
        return
      }
      while(id===generation){
        const {action,closing}=await post('watch',{revision:frame.revision})
        if(id!==generation)return
        if(closing)throw Error('连接已关闭')
        if(action && action.revision===frame.revision)return run(next(action.move,action.say))
      }
    }catch(e){if(id===generation)failed(e)}
  }
  async function start(){
    let saved
    if(live){
      try{
        saved=(await post('sync',{resume:true})).frame
        if(saved)delete saved.agentState
      }
      catch(e){frame={...initial(),revision:0};failed(e);return}
    }else if(saveKey){
      try{saved=JSON.parse(localStorage.getItem(saveKey))}catch{}
    }
    run(saved||{...initial(),revision:0},!!saved)
  }
  start()
  return {
    play(move,text=''){
      if(!busy&&['human','round'].includes(frame.turn)&&frame.actions.includes(move))
        run(next(move,String(text).slice(0,500)))
    },
    reset(){if(!live)run({...initial(),revision:0})},
    offline(){
      if(live&&frame){
        post('leave',{}).catch(()=>{})
        live=false
        run(frame.turn==='over'?{...initial(),revision:0}:frame)
      }
    }
  }
}
