import {build} from 'esbuild'
import {readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const root = fileURLToPath(new URL('.', import.meta.url))
process.chdir(root)
const read = file => readFileSync(file, 'utf8')
const rows = read('../资产索引.csv').trim().split(/\r?\n/).slice(1)
const catalog = rows.map(row => row.slice(1,-1).split('","').map(s=>s.replaceAll('""','"')))
  .filter(row => row[4].endsWith('.glb')).map(row=>({
    scope:row[0],category:row[1],label:row[2],id:row[3],path:row[4],clips:Number(row[9]),size:Number(row[11])
  }))
const sample='game/models/coachrig.glb'
const result = await build({
  absWorkingDir:root,entryPoints:['viewer.js'],format:'iife',target:'es2022',
  bundle:true,minify:true,write:false,define:{
    ASSET_ROWS:JSON.stringify(catalog),
    DEMO_MODEL:JSON.stringify(readFileSync('../'+sample).toString('base64')),
    DEMO_PATH:JSON.stringify(sample)
  }
})
const terms = ['LICENSE','ASSETS-LICENSE.md','THIRD_PARTY.md','THIRD_PARTY-LICENSES.txt']
  .map(name=>read('../'+name)).join('\n').replaceAll('--','—')
const file=read('viewer.html').replace('/*VIEWER*/',()=>result.outputFiles[0].text.replace(/<\/script/ig,'<\\/script'))
writeFileSync('../预览模型.html',file+'\n<!--\n'+terms+'\n-->\n')
console.log('预览模型.html',catalog.length,'GLBs indexed')
