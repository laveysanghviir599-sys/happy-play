const http = require('node:http')
const { randomBytes } = require('node:crypto')
const key = () => randomBytes(24).toString('hex')

function bridge(html, onClose = () => {}, pollMs=19000, clock=()=>Math.round(performance.now())) {
  const room = key(), control = key()
  let origin, frame, pending, closing = false
  let timing
  const recent=[]
  const now=clock
  const playerBudget=5*60*1000
  let progress=now()
  const remaining=()=>Math.max(0,playerBudget-(now()-progress))
  const listeners = new Set()
  function notify() {
    for (const end of [...listeners]) end()
  }
  function close() {
    if (closing) return
    closing = true
    clearTimeout(idle)
    notify()
    server.close(onClose)
    setTimeout(() => server.closeAllConnections(), 1500).unref()
  }
  const idle = setTimeout(close, 30*60*1000)
  const server = http.createServer(async (req,res) => {
    const send = (body, code=200) => {
      res.writeHead(code, {'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(body))
    }
    const error = (message,code=400) => send({error:message},code)
    if (!origin || 'http://'+req.headers.host !== origin ||
        (req.headers.origin && req.headers.origin !== origin)) return error('Forbidden',403)
    const download=req.url==='/'+room+'/game.html'
    if (req.method==='GET' && (req.url==='/'+room+'/' || download)) {
      if(download)res.setHeader('Content-Disposition','attachment; filename="happy-play.html"')
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer',
        'Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"})
      return res.end(html)
    }
    const page = req.url==='/'+room+'/sync'
    if(req.method==='POST' && req.url==='/'+room+'/leave' && req.headers['content-type']==='application/json'){
      send({stopped:true})
      return close()
    }
    const watch = req.url==='/'+room+'/watch'
    if (req.method!=='POST' || (!page && !watch && req.headers.authorization!=='Bearer '+control))
      return error('Not found',404)
    if (req.headers['content-type']!=='application/json') return error('Expected JSON')
    let body
    try {
      let raw=''
      req.setEncoding('utf8')
      for await(const chunk of req) {
        raw+=chunk
        if(raw.length>65536) return error('Too large',413)
      }
      body=JSON.parse(raw)
      if(!body || typeof body!=='object') throw Error()
    } catch {return error('Invalid JSON')}
    if(page || req.url==='/action')idle.refresh()
    function wait(done,ms=20000) {
      const timer=setTimeout(finish,ms)
      function clean(){clearTimeout(timer);listeners.delete(finish);res.off('close',clean)}
      function finish(){clean();done()}
      listeners.add(finish)
      res.on('close',clean)
    }
    const view = () => {
      if(timing&&!pending&&!closing)timing.observed??=now()
      const paused=!closing&&frame?.turn!=='over'&&(frame?.turn!=='agent'||!!pending)&&remaining()===0
      const visible=frame?.agentState?{revision:frame.revision,turn:frame.turn,
        actions:frame.actions,state:frame.agentState}:frame
      send({frame:visible||null,queued:!!pending,closing,...(paused?{paused:true}:{})})
    }
    if(req.url==='/stats')return send({unit:'ms',recent})
    if (page) {
      if(body.resume) return send({frame:frame||null})
      const {revision,turn,actions,state,agentState} = body
      if (!['human','agent','round','over'].includes(turn) || !Array.isArray(actions) ||
          (turn==='round'&&!actions.length) ||
          (agentState!==undefined&&(!agentState||typeof agentState!=='object')) ||
          !actions.every(a=>typeof a==='string' && a.length>0) ||
          (turn==='agent' && !actions.length) || !state || typeof state!=='object')
        return error('Invalid frame')
      if (frame?.turn==='over' || revision!==(frame?.revision??-1)+1 || (frame?.turn==='agent' && !pending))
        return error('Stale revision',409)
      const at=now()
      progress=at
      if(timing&&pending){
        const {start,observed,submitted}=timing
        recent.push({revision:frame.revision,read:observed==null?null:observed-start,
          reply:observed==null?null:submitted-observed,apply:at-submitted,total:at-start})
        if(recent.length>20)recent.shift()
      }
      timing=turn==='agent'?{start:at}:null
      frame={revision,turn,actions,state,...(agentState?{agentState}:{})}
      pending=null
      notify()
      if(turn==='over') setTimeout(close, 10000).unref()
      return send({ok:true})
    }
    if(watch && frame?.turn==='agent' && body.revision===frame.revision) {
      const result=()=>send({action:pending,closing})
      return pending ? result() : wait(result)
    }
    if(req.url==='/observe') {
      if(body.wait && !((frame?.turn==='agent' && !pending)||frame?.turn==='over')){
        // Recheck after human moves and action acknowledgements.
        const duration=Number.isInteger(body.waitMs)?Math.max(1,Math.min(body.waitMs,pollMs)):pollMs
        const deadline=Date.now()+duration
        function check(){
          if(closing || !remaining() || Date.now()>=deadline || frame?.turn==='over' ||
            (frame?.turn==='agent' && !pending)) return view()
          wait(check,Math.min(remaining(),deadline-Date.now()))
        }
        return check()
      }
      return view()
    }
    if(req.url==='/action'){
      if(frame?.turn!=='agent'||pending||body.revision!==frame.revision||
          !frame.actions.includes(body.move))return error('Illegal, stale or duplicate move',409)
      timing.submitted=now()
      progress=timing.submitted
      pending={revision:body.revision,move:body.move,say:String(body.say||'').slice(0,160)}
      notify()
      return send({queued:true})
    }
    if(req.url==='/stop'){send({stopped:true});return close()}
    error('Unknown request',404)
  })
  return new Promise((resolve,reject)=>{
    server.on('error',reject)
    server.listen(0,'127.0.0.1',()=>{
      origin='http://127.0.0.1:'+server.address().port
      resolve({origin,control,url:origin+'/'+room+'/',close})
    })
  })
}
module.exports=bridge
