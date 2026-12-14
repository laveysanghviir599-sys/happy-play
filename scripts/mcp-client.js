// Minimal process client used only for integration tests.
const fs=require('node:fs')
const path=require('node:path')
const {spawn}=require('node:child_process')
const {createInterface}=require('node:readline')
module.exports=function client(root){
  let config={command:process.execPath,args:[path.resolve(__dirname,'../chatgpt/server.mjs')]}
  if(root){
    const manifest=JSON.parse(fs.readFileSync(path.join(root,'mcp.json')))
    const {command,args,cwd}=manifest.mcpServers.happyplay
    const expand=s=>s.replace('${PLUGIN_ROOT}',root)
    config={command,args:args.map(expand),cwd:expand(cwd)}
  }
  const proc=spawn(config.command,config.args,{cwd:config.cwd,windowsHide:true,stdio:['pipe','pipe','inherit']})
  const pending=new Map()
  let id=0
  const exited=new Promise(resolve=>proc.once('exit',code=>{
    for(const {reject} of pending.values())reject(Error('MCP exited'))
    resolve(code)
  }))
  createInterface({input:proc.stdout}).on('line',line=>{
    const msg=JSON.parse(line)
    const callback=pending.get(msg.id)
    pending.delete(msg.id)
    if(msg.error)callback.reject(Error(msg.error.message))
    else callback.resolve(msg.result)
  })
  function rpc(method,params={}){
    return new Promise((resolve,reject)=>{
      pending.set(++id,{resolve,reject})
      proc.stdin.write(JSON.stringify({jsonrpc:'2.0',method,id,params})+'\n')
    })
  }
  async function invoke(args){
    const result=await rpc('tools/call',{name:'happyplay',arguments:args})
    const text=result.content[0].text
    if(result.isError)throw Error(text)
    return text
  }
  async function initialize(){
    const response=await rpc('initialize',{protocolVersion:'2025-11-25',clientInfo:{name:'test',version:'1'},capabilities:{}})
    proc.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n')
    return response
  }
  return {rpc,invoke,initialize,close(){proc.stdin.end();return exited}}
}
