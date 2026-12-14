"""Build the native directory, npm-compatible tarball and portable skill offline."""
from pathlib import Path
import io, json, zipfile, tarfile

root = Path(__file__).resolve().parents[1]
out = root / 'dist'
bundle = out / 'HappyPlay-DSH'
manifest = json.loads((root/'dsh/manifest.json').read_text(encoding='utf8'))
art=['scripts/art.cjs','references/assets.json','scripts/live-build.cjs','sdk/live.js','sdk/pilot.cjs','references/live.md']
for name in json.loads((root/'references/assets.json').read_text(encoding='utf8')):
    if Path(name).name!=name or Path(name).suffix not in {'.png','.webp'}:
        raise ValueError(name)
    art.append('references/assets/'+name)
native = {
    **{src:src for src in art},
    'package.json':'dsh/manifest.json',
    'cordis.patch.yml':'dsh/cordis.patch.yml',
    'dsh/index.mjs':'dsh/index.mjs',
    'dsh/guide.md':'dsh/guide.md',
    'icon.svg':'dsh/icon.svg',
    'locale/zh.json':'dsh/locale/zh.json',
    'locale/en.json':'dsh/locale/en.json',
    'scripts/bridge.cjs':'scripts/bridge.js',
    'sdk/game.js':'sdk/game.js',
}
out.mkdir(exist_ok=True)
with tarfile.open(out/'happy-play-dsh.tgz','w:gz') as tar:
    for name, src in native.items():
        data = (root/src).read_bytes()
        if name=='dsh/index.mjs':
            data = data.replace(b"../scripts/bridge.js'",b"../scripts/bridge.cjs'")
        path=bundle/name
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(data)
        info=tarfile.TarInfo('package/'+name)
        info.size=len(data)
        tar.addfile(info,io.BytesIO(data))
assert sorted(p.relative_to(bundle).as_posix() for p in bundle.rglob('*') if p.is_file())==sorted(native)
assert (bundle/manifest['exports']['.']).exists()
assert (bundle/manifest['dsh']['bundle']['patch']).exists()
skill=[*art,'references/gallery.html','references/assets/README.md','SKILL.md','agents/openai.yaml','scripts/build.js','scripts/play.js','scripts/bridge.js',
       'examples/collector.html','examples/collector.pilot.json','collector.html',
       'examples/word-duel.html','word-duel.html','references/art-guide.md','references/recipes.md',
       'sdk/game.js','references/protocol.md','examples/orbit.html','game.html']
with zipfile.ZipFile(out/'happy-play-skill.zip','w',zipfile.ZIP_DEFLATED) as z:
    for src in skill:
        z.write(root/src,'happy-play/'+src)
print(bundle)
desktop=out/'HappyPlay-ChatGPT'
entries={
    **{name:bundle/name for name in art},
    'plugin.json':root/'chatgpt/plugin.json',
    'mcp.json':root/'chatgpt/mcp.json',
    'skills/happy-play/SKILL.md':root/'chatgpt/skills/happy-play/SKILL.md',
    'chatgpt/server.mjs':root/'chatgpt/server.mjs',
    **{name:bundle/name for name in ['dsh/index.mjs','dsh/guide.md','sdk/game.js','scripts/bridge.cjs']}
}
with zipfile.ZipFile(out/'happy-play-chatgpt.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name,src in entries.items():
        dest=desktop/name
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(src.read_bytes())
        z.write(dest,name)
print(desktop)

# Tracked, ready-to-install directories for hosts without a build environment.
import sys
if '--sync-plugins' in sys.argv:
    for name,folder,paths in [('happy-play',desktop,entries),('happy-play-dsh',bundle,native)]:
        for item in paths:
            dest=root/'plugins'/name/item
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes((folder/item).read_bytes())
