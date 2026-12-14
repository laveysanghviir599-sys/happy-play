const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const root=path.resolve(__dirname,'..')

test('Codex skill installs once and preserves edited files', t=>{
  const home=fs.mkdtempSync(path.join(root,'.happy-test-'))
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}))
  const env={...process.env,HOME:home,USERPROFILE:home}
  const run=(...args)=>spawnSync(process.execPath,[path.join(root,'scripts/install.js'),'codex',...args],
    {cwd:home,env,encoding:'utf8',timeout:25000})
  const first=run()
  assert.equal(first.status,0,first.stderr)
  const dir=path.join(home,'.agents/skills/happy-play')
  assert.equal(JSON.parse(first.stdout.trim().split('\n').pop()).target,dir)
  assert.match(run().stdout,/"changed":false/)
  const file=path.join(dir,'SKILL.md')
  fs.writeFileSync(file,'custom')
  assert.notEqual(run().status,0)
  assert.notEqual(run('--update').status,0)
  assert.equal(fs.readFileSync(file,'utf8'),'custom')
})

test('marketplace and both tracked packages match source',()=>{
  const read=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n')
  const marketplace=JSON.parse(read('.agents/plugins/marketplace.json'))
  assert.equal(marketplace.plugins[0].source.path,'./plugins/happy-play')
  for(const variant of ['happy-play','happy-play-dsh']){
    const base='plugins/'+variant+'/'
    const files={'dsh/guide.md':'dsh/guide.md','scripts/bridge.cjs':'scripts/bridge.js','sdk/game.js':'sdk/game.js'}
    for(const name of ['sdk/pilot.cjs','sdk/live.js','scripts/live-build.cjs','references/live.md'])files[name]=name
    assert.equal(read(base+'dsh/index.mjs'),read('dsh/index.mjs').replace('../scripts/bridge.js','../scripts/bridge.cjs'))
    if(variant==='happy-play'){
      for(const name of ['plugin.json','mcp.json','skills/happy-play/SKILL.md'])files[name]='chatgpt/'+name
      files['chatgpt/server.mjs']='chatgpt/server.mjs'
    }else{
      for(const name of ['cordis.patch.yml','icon.svg','locale/en.json','locale/zh.json'])files[name]='dsh/'+name
      files['package.json']='dsh/manifest.json'
    }
    for(const [name,src] of Object.entries(files))assert.equal(read(base+name),read(src),name)
  }
})
