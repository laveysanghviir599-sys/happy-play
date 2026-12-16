// Materialize the standalone native plugin for installation or packaging.
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
function build(dest){
  const files={'package.json':'dsh/manifest.json','cordis.patch.yml':'dsh/cordis.patch.yml',
    'scripts/bridge.cjs':'scripts/bridge.js','icon.svg':'dsh/icon.svg',
    'locale/zh.json':'dsh/locale/zh.json','locale/en.json':'dsh/locale/en.json'}
  for(const name of ['dsh/index.mjs','dsh/guide.md','sdk/game.js','scripts/art.cjs','references/assets.json',
    'scripts/live-build.cjs','sdk/live.js','sdk/pilot.cjs','references/live.md'])files[name]=name
  for(const name of Object.keys(require('../references/assets.json'))){
    if(!/^[\w.-]+\.(png|webp)$/.test(name))throw Error('Invalid image name')
    files['references/assets/'+name]='references/assets/'+name
  }
  for(const [name,src] of Object.entries(files)){
    const file=path.join(dest,name)
    fs.mkdirSync(path.dirname(file),{recursive:true})
    let data=fs.readFileSync(path.join(root,src))
    if(name==='dsh/index.mjs')data=data.toString().replace('../scripts/bridge.js','../scripts/bridge.cjs')
    fs.writeFileSync(file,data)
  }
  return files
}
module.exports=build
if(require.main===module)console.log(JSON.stringify(build(path.join(root,'dist/HappyPlay-DSH'))))
