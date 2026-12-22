// Build one searchable row for each source GLB or environment map.
import {readFileSync, readdirSync, writeFileSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {roster} from './roster.js'
import {flora,items} from './catalog.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const records = path => new Map(JSON.parse(readFileSync(path,'utf8')).map(f=>[f.file,f]))
const labels = new Map([
  ...flora.map(f=>[f.id, [['资源植物','主武器','自动植物'][f.slot],f.name]]),
  ...items.map(f=>[f.id,['道具',f.name]]),
  ...roster.map(f=>[f.id,[f.id.startsWith('boss')?'首领':'追兵',f.name]])
])
const aliases = {coach:'skater',collector:'shield',gardener:'mower',journal:'paper',
  courier:'cart',bossdeluxe:'boss1',sunbow:'bow',dewbell:'bell',frost:'ice',fruithd:'pomegranate',lotushd:'lotus'}
const other = {
  monsoon:'双炮水塔车',solstice:'巡游花车',teal:'皮卡',breaker:'快艇',marzipan:'草莓锅炉车',checkout:'收银车',pilot:'司机',
  arch:'花拱门',barn:'谷仓',bedliner:'车厢内衬',beetle:'小汽车',berry:'草莓',billboard:'广告牌',birch:'白桦树',
  bluebox:'蓝色信箱',boardwalk:'木栈道',bush:'灌木',canteen:'水壶',cartstand:'小摊车',cedarhouse:'木屋',fence:'围栏',
  fieldbox:'随车工具箱',funwheel:'摩天轮',gardenwall:'花园围墙',home:'住宅',house:'房屋',hydrant:'消防栓',
  leafhedge:'绿篱',light:'路灯',mail:'信箱',maplehouse:'住宅',mapletree:'枫树',market:'市场',mill:'风车',
  mitten:'手套',oak:'橡树',orchard:'果树',palm:'棕榈树',palmtree:'棕榈树',parasolstand:'遮阳伞摊位',parked:'路边车',
  picket:'栅栏',pickup:'皮卡',pine:'松树',pipe:'水管',plank:'木板',pool:'水池',pump:'水泵',redbarn:'红谷仓',
  redtower:'红水塔',roses:'玫瑰丛',shop:'商铺',signboard:'路牌',slide:'滑梯',sprinkler:'洒水器',stall:'摊位',
  store:'商店',sycamore:'梧桐树',tent:'帐篷',tentreal:'帐篷',tower:'水塔',tree:'树',truck:'卡车',twine:'麻绳',
  waterslide:'水滑梯',wheel:'车轮'
}
const mapNames={day:'白昼环境',eve:'黄昏环境',grass:'草地',road:'沥青',wood:'木板',tile:'铺面'}
const mapTypes={hdri:'环境光',Diffuse:'颜色',arm:'遮蔽 / 粗糙度 / 金属度',nor_gl:'法线'}
const headers = ['来源','用途','名称','文件 ID','仓库相对路径','生成或转换方式','基础模型 ID','网格数','骨架数','动画剪辑数','游戏紧凑版路径','字节数','SHA-256']
const rows = []
const groups = [
  ['游戏','models',records('Tripo素材清单.json')],
  ['影片','cinema/cast',records('cinema/cast/来源.json')],
  ['环境','surfaces',new Map()]
]
let clips=0,models=0,total=0,packed=0
for (const [category,folder,manifest] of groups) {
  for (const file of readdirSync(folder).filter(s=>/\.(glb|jpg|hdr)$/i.test(s)).sort()) {
    const path=folder+'/'+file, bytes=readFileSync(path), id=file.split('.')[0]
    const rec=manifest.get(file) || {}
    const isModel=file.endsWith('.glb')
    const base=rec.source || id.replace(/rig$/,'')
    const key=aliases[base] || base.replace(/pro$/,'')
    let usage,name,mode,counts=['','','']
    if (isModel) {
      if (bytes.toString('ascii',0,4)!=='glTF' || bytes.readUInt32LE(4)!==2 ||
          bytes.readUInt32LE(8)!==bytes.length || bytes.toString('ascii',16,20)!=='JSON') throw Error(path)
      const g=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
      counts=[g.meshes?.length||0,g.skins?.length||0,g.animations?.length||0]
      if(counts[2]) clips++
      models++
      const label=labels.get(key)
      usage=label?.[0] || (category==='影片'?'影片专用':'场景与道具')
      name=label?.[1] || other[key] || id
      mode=rec.origin || rec.kind || ''
    } else {
      const [code,...type]=id.split('_')
      usage=mapTypes[type.join('_')] || '环境'
      name=mapNames[code] || code
      mode='Poly Haven CC0'
    }
    const candidate='compact/'+file.replace(/\.jpg$/,'.webp')
    const compact=category!=='影片' && existsSync(candidate)?'game/'+candidate:''
    if (compact && isModel) packed++
    total+=bytes.length
    rows.push([category,usage,name,id,'game/'+path,mode,rec.source || (rec.kind==='re-export'?id:''),
      ...counts,compact,bytes.length,createHash('sha256').update(bytes).digest('hex')])
  }
}
const quote=value=>'"'+String(value).replaceAll('"','""')+'"'
writeFileSync('../资产索引.csv','\uFEFF'+[headers,...rows].map(row=>row.map(quote).join(',')).join('\n')+'\n')
console.log({files:rows.length,bytes:total,models,animatedGLBs:clips,compactGLBs:packed})
