import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
const $ = id=>document.getElementById(id)
const canvas=document.querySelector('canvas'), stage=$('stage')
const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,0.01,125)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.15
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
const controls=new OrbitControls(camera,canvas)
controls.enableDamping=true
controls.autoRotateSpeed=1.7
controls.maxPolarAngle=Math.PI*.96
const env=new RoomEnvironment(), pmrem=new T.PMREMGenerator(renderer)
scene.environment=pmrem.fromScene(env,.04).texture
env.dispose()
pmrem.dispose()
scene.environmentIntensity=.86
const key=new T.DirectionalLight(0xffecc5,1.9),rim=new T.DirectionalLight(0xeaffe4,2.5)
key.position.set(4,7,5)
rim.position.set(-4,3,-5)
scene.add(key,rim,new T.HemisphereLight(0xfffde5,0xcadcb6,.78))
const shadow=document.createElement('canvas')
shadow.width=shadow.height=256
const ctx=shadow.getContext('2d'), gradient=ctx.createRadialGradient(128,128,0,128,128,128)
gradient.addColorStop(0,'#1833297a')
gradient.addColorStop(.53,'#163b332e')
gradient.addColorStop(1,'#163b3300')
ctx.fillStyle=gradient
ctx.fillRect(0,0,256,256)
const puddle=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false
}))
puddle.rotation.x=-Math.PI/2
scene.add(puddle)
let body, mixer, clips=[], running=true, generation=0, active, entries=[], buttons=new Map()
const catalog=ASSET_ROWS
const manager=new T.LoadingManager()
manager.setURLModifier(uri=>{
  if(!/^(data:|blob:)/.test(uri)) throw Error('请选择贴图已内嵌的 GLB')
  return uri
})
const loader=new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder)
function frameCamera(){
  const distance=4.45/Math.min(camera.aspect,1)
  controls.target.set(0,0,0)
  controls.minDistance=.45
  controls.maxDistance=distance*5
  camera.position.set(.35,.14,1).normalize().multiplyScalar(distance)
  controls.update()
}
new ResizeObserver(()=>{
  camera.aspect=stage.clientWidth/stage.clientHeight
  renderer.setSize(stage.clientWidth,stage.clientHeight,false)
  camera.updateProjectionMatrix()
  frameCamera()
}).observe(stage)
function discard(root){
  if(!root)return
  const unique=new Set()
  root.traverse(node=>{
    if(node.geometry)unique.add(node.geometry)
    if(node.skeleton)unique.add(node.skeleton)
    for(const m of [].concat(node.material||[])){
      unique.add(m)
      for(const value of Object.values(m))if(value?.isTexture)unique.add(value)
    }
  })
  for(const item of unique)item.dispose()
  root.removeFromParent()
}
function wire(){
  const enabled=$('wire').ariaPressed==='true'
  body?.traverse(o=>{for(const m of [].concat(o.material||[]))m.wireframe=enabled})
}
function playClip(){
  if(!mixer)return
  mixer.stopAllAction()
  mixer.clipAction(clips[+$('clip').value||0]).play()
  running=true
  $('play').textContent='暂停'
}
async function load(row){
  if(!row)return
  const current=++generation
  $('note').textContent='正在读取 '+row.id+'…'
  let gltf
  try{
    const bytes=row.file?await row.file.arrayBuffer():Uint8Array.from(atob(DEMO_MODEL),c=>c.charCodeAt(0)).buffer
    gltf=await loader.parseAsync(bytes,'')
    if(current!==generation){discard(gltf.scene);return}
    const next=new T.Group()
    next.add(gltf.scene)
    next.updateMatrixWorld(true)
    const box=new T.Box3().setFromObject(next,true), size=box.getSize(new T.Vector3())
    const extent=Math.max(...size.toArray())
    if(!Number.isFinite(extent)||extent<=0)throw Error('没有可预览的网格')
    const scale=2/extent
    next.scale.setScalar(scale)
    next.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-scale)
    puddle.scale.set(Math.max(1.1,scale*size.x*1.55),Math.max(1.15,scale*size.z*1.7),1)
    puddle.position.y=-.5*size.y*scale-.006
    mixer?.stopAllAction()
    discard(body)
    body=next
    scene.add(body)
    clips=gltf.animations
    $('clip').replaceChildren(...clips.map((c,i)=>new Option(c.name||'片段 '+(i+1),String(i))))
    $('clip').hidden=clips.length<2
    mixer=clips.length?new T.AnimationMixer(gltf.scene):null
    $('play').disabled=!mixer
    $('play').textContent=mixer?'暂停':'静态'
    playClip()
    frameCamera()
    wire()
    if(active)buttons.get(active)?.classList.remove('chosen')
    active=row
    buttons.get(row)?.classList.add('chosen')
    $('name').textContent=row.label
    $('category').textContent=row.scope+'　/　'+row.category+(clips.length?'　·　'+clips.length+' 段动画':'')
    $('detail').textContent=row.path+'　'+(bytes.byteLength/1e6).toFixed(2)+' MB'
    $('note').textContent=row.file?'':'选择解压后的「game」目录浏览全部模型，或直接拖入 GLB。文件只在本机读取。'
  }catch(e){
    if(current===generation)$('note').textContent='读取失败，请选择带内嵌贴图的 GLB。'+e.message.slice(0,110)
  }
}
function list(){
  const word=$('search').value.trim().toLowerCase(), group=$('kind').value
  const matches=entries.filter(r=>(!group||r.category===group)&&(!$('animated').checked||r.clips)&&
    [r.id,r.scope,r.label,r.category,r.path].join(' ').toLowerCase().includes(word))
  $('count').textContent=matches.length+' / '+entries.length+' 个模型'
  buttons=new Map()
  $('list').replaceChildren(...matches.map(row=>{
    const button=document.createElement('button'), tag=document.createElement('i'),file=document.createElement('small')
    button.textContent=row.label
    tag.textContent=row.scope+(row.clips?'  ▶':'')
    file.textContent=row.id+'.glb'
    button.append(tag,file)
    button.title=row.path
    button.onclick=()=>load(row)
    button.classList.toggle('chosen',row===active)
    buttons.set(row,button)
    return button
  }))
}
function browse(rows){
  entries=rows
  $('kind').replaceChildren(new Option('全部分类',''),...Array.from(new Set(rows.map(r=>r.category))).map(g=>new Option(g,g)))
  $('animated').checked=false
  $('search').value=''
  list()
  load(entries.find(r=>r.path===DEMO_PATH)||entries[0])
}
function choose(files){
  const rows=[]
  for(const file of files){
    if(!/\.glb$/i.test(file.name)||file.webkitRelativePath.includes('node_modules/'))continue
    const path=file.webkitRelativePath||file.name
    const id=file.name.slice(0,-4)
    const options=catalog.filter(r=>r.id===id)
    const compact=path.includes('compact/')
    const found=options.find(r=>path.endsWith(r.path.split('/').slice(1).join('/'))) || options.find(r=>r.size===file.size) || options[0]
    rows.push({...found,id,file,path,scope:compact?'紧凑':found?.scope||'本地',label:found?.label||id,category:found?.category||'其他'})
  }
  if(!rows.length){$('note').textContent='没有找到 GLB。请先解压，再选择「game」目录。';return}
  if(rows.some(r=>r.scope==='游戏'))browse(rows.filter(r=>r.scope!=='紧凑'))
  else browse(rows)
}
for(const id of ['files','folder'])$(id).onchange=e=>{choose(e.target.files);e.target.value=''}
for(const id of ['search','kind','animated'])$(id).oninput=list
$('home').onclick=frameCamera
$('turn').onclick=()=>{$('turn').ariaPressed=String(controls.autoRotate=!controls.autoRotate)}
$('wire').onclick=()=>{$('wire').ariaPressed=String($('wire').ariaPressed!=='true');wire()}
$('clip').onchange=playClip
$('play').onclick=()=>{running=!running;$('play').textContent=running?'暂停':'播放'}
document.ondragover=e=>{e.preventDefault();stage.classList.add('drag')}
document.ondragleave=()=>stage.classList.remove('drag')
document.ondrop=e=>{e.preventDefault();stage.classList.remove('drag');choose(e.dataTransfer.files)}
let last=performance.now()
renderer.setAnimationLoop(t=>{
  const dt=Math.min(.1,Math.max(0,(t-last)/1000))
  last=t
  if(running&&mixer)mixer.update(dt)
  controls.update(dt)
  renderer.render(scene,camera)
})
browse(catalog.filter(row=>row.path===DEMO_PATH))
