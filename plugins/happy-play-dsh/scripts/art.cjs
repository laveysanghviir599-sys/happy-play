const fs=require('node:fs')
const path=require('node:path')
const catalog=require('../references/assets.json')
const shared=path.join(__dirname,'../references/assets')
const types={'.webp':'webp','.png':'png','.jpg':'jpeg','.jpeg':'jpeg'}

function embed(source,local){
  const cache=new Map()
  let bytes=0
  const output=source.replace(/\{\{asset:([a-zA-Z0-9_.-]+)\}\}/g,(_,name)=>{
    if(!local){
      if(!Object.hasOwn(catalog,name))throw Error('Unknown asset: '+name)
      bytes+=fs.statSync(path.join(shared,name)).size
      if(bytes>16*1024*1024)throw Error('Too many embedded images. Reuse image variables.')
    }
    if(cache.has(name))return cache.get(name)
    const type=types[path.extname(name).toLowerCase()]
    if(!type)throw Error('Expected PNG, JPEG or WebP: '+name)
    const override=local&&fs.existsSync(path.join(local,name))
    if(!override&&!Object.hasOwn(catalog,name))throw Error('Unknown asset: '+name)
    const folder=override?local:shared
    const file=path.join(folder,name)
    if(fs.lstatSync(folder).isSymbolicLink()||!fs.lstatSync(file).isFile())throw Error('Use local files only')
    const uri='data:image/'+type+';base64,'+fs.readFileSync(file).toString('base64')
    cache.set(name,uri)
    return uri
  })
  if(output.includes('{{asset:'))throw Error('Invalid asset name. Use ASCII letters, digits, dot, dash or underscore.')
  return output
}
module.exports={catalog,embed}
