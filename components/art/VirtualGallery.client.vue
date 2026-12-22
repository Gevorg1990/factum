<script setup lang="ts">
import {computed,nextTick,onMounted,onUnmounted,ref} from 'vue'
import * as THREE from 'three'
import {Info,Maximize2,Minimize2,Search} from 'lucide-vue-next'
import {galleryRooms,type GalleryArtwork} from '~/data/art/gallery'
import {galleryCenter,type GalleryPoint} from '~/utils/art/galleryNavigation'
import {galleryBranch,galleryBranchId,galleryBranchName,galleryBranchedRoomAt,galleryBranchedRoute,galleryBranchedWalkable} from '~/utils/art/galleryBranches'
import {galleryPaintedPlacement,galleryPlacement,galleryWallFrames,galleryWallPercent} from '~/utils/art/galleryLayout'
import {smoothJourneyProgress,walkJourneyDuration} from '~/utils/library/navigation'
import {createGalleryClimbingVase} from '~/utils/art/galleryClimbingVase'
import {galleryPlantDirections,galleryPlants,galleryPlantSightlineX} from '~/utils/art/galleryPlants'
import {createRoomImages, wallImage} from '~/utils/art/roomImages'
import {galleryPlantVisibility} from '~/utils/art/galleryPlantVisibility'

const emit = defineEmits<{select:[id:string]; room:[index:number]; ready:[]; error:[]; fullscreen:[element:HTMLElement|null]}>()
const props=defineProps<{coreArtworks?:GalleryArtwork[];cmsArtworks?:GalleryArtwork[];lastRoom:number;branchRooms:number[];detailOpen?:boolean}>()
const extraRooms=computed(()=>Math.max(0,props.lastRoom-5))
const branches=computed(()=>new Set(props.branchRooms))
const host = ref<HTMLElement>()
const canvasHost = ref<HTMLElement>()
const loading = ref(true)
const failed = ref(false)
const activeRoom = ref(0)
const mobile = ref(false)
const fullscreen = ref(false)
const fullscreenFallback = ref(false)
const joystick = ref({x:0,y:0})
const aimPoint=new THREE.Vector2()
const aimArtwork=ref<string>()
const aimProgress=ref(0)
const aimDuration=1400
const aimCompleteDelay=160
let aimStarted=0
let aimActivated=false
let lastAimCheck=-Infinity
const focusedArtwork=ref<string>()
const hoveredArtworkId=ref<string>()
const artworksById=computed(()=>new Map([...(props.coreArtworks??[]),...(props.cmsArtworks??[])].map(work=>[work.id,work] as const)))
const indicatedArtwork=computed(()=>{
  const id=mobile.value?aimArtwork.value:hoveredArtworkId.value
  return id?artworksById.value.get(id):undefined
})
const artworkControls=ref<HTMLElement>()
const artworkLens=ref<HTMLElement>()
const loupeEnabled=ref(false)
const loupeImage=computed(()=>loupeEnabled.value&&focusedArtwork.value?artworksById.value.get(focusedArtwork.value)?.image:undefined)
const loupeBackground=computed(()=>loupeImage.value?`url(${JSON.stringify(loupeImage.value)})`:undefined)
let loupePoint={u:.5,v:.5}
let loupeDrag:{id:number;u:number;v:number}|undefined
const paintingPlane=new THREE.Plane()
const planePoint=new THREE.Vector3()
let renderer: THREE.WebGLRenderer | undefined
let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let observer: ResizeObserver | undefined
let intersection: IntersectionObserver | undefined
let visible = true
let disposed = false
let loadPassageArt: (()=>void) | undefined
let lastTime = 0
let needsFrame = true
let yaw = 0
let pitch = 0
let drag: {id:number;x:number;y:number;moved:boolean} | undefined
let lastTap: {x:number;y:number;time:number;pointerType:string} | undefined
let artworkTapTimer: ReturnType<typeof setTimeout> | undefined
const doubleTapDelay=300
let lookTarget: {yaw:number;pitch:number} | undefined
type CameraView = {yaw:number;pitch:number;fov:number}
const galleryFloorY=-.025
const galleryCeilingY=9.14
const galleryEyeY=(galleryFloorY+galleryCeilingY)/2
const artworkTurnLead = 2000
const artworkTurnAfterArrival = 400
const artworkPreviewDuration = 300
const travelTurnSpeed = Math.PI / 3
const travelTurnEaseDuration = 300
const artworkListSpeed = 8.5
const galleryWalkSpeed = 4.6
const galleryLongWalkSpeed = 8.5
type ArtworkAim={id:string;turnFromStart:boolean;target:CameraView;from?:CameraView}
let journey: {
  points:THREE.Vector3[]
  lengths:number[]
  total:number
  elapsed:number
  duration:number
  aim?:ArtworkAim
} | undefined
const walkVelocity = new THREE.Vector2()
const movementTarget = new THREE.Vector2()
let touchId: number | undefined
const keys = new Set<string>()
const selectable: THREE.Object3D[] = []
const roomImages = createRoomImages()
const loadRoom = roomImages.load
const artworkViews = new Map<string,{room:number;x:number;z:number;rotation:number;width:number;height:number;centerY:number}>()
const textures: THREE.Texture[] = []
const geometries: THREE.BufferGeometry[] = []
const materials: THREE.Material[] = []
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const controlsAnchor=new THREE.Vector3()
const lensAnchor=new THREE.Vector3()
const lensEdge=new THREE.Vector3()
const cleanup: (()=>void)[] = []

function material(color:number, extra:Record<string,unknown>={}) {
  const item = new THREE.MeshStandardMaterial({color,...extra})
  materials.push(item)
  return item
}
function box(w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material) {
  const geometry = new THREE.BoxGeometry(w,h,d)
  geometries.push(geometry)
  const mesh = new THREE.Mesh(geometry,mat)
  mesh.position.set(x,y,z)
  scene.add(mesh)
  return mesh
}
function listen(target:EventTarget,name:string,handler:EventListener) {
  target.addEventListener(name,handler)
  cleanup.push(()=>target.removeEventListener(name,handler))
}
function setRoom(index:number) {
  if(activeRoom.value===index)return
  activeRoom.value=index
  emit('room',index)
}
function moveTo(x:number,z:number) {
  if(galleryBranchedWalkable(x,camera.position.z,extraRooms.value,branches.value))camera.position.x=x
  if(galleryBranchedWalkable(camera.position.x,z,extraRooms.value,branches.value))camera.position.z=z
}
function leaveArtwork(){
  if(!focusedArtwork.value)return
  focusedArtwork.value=undefined
  loupeEnabled.value=false
  loupeDrag=undefined
}
function toggleLoupe(){
  loupeEnabled.value=!loupeEnabled.value
  loupeDrag=undefined
  loupePoint={u:.5,v:.5}
  if(loupeEnabled.value)void nextTick(positionLoupe)
}
function positionLoupe(){
  if(!focusedArtwork.value||!artworkLens.value||!renderer)return
  const view=artworkViews.get(focusedArtwork.value)
  if(!view)return
  const {clientWidth:width,clientHeight:height}=renderer.domElement
  const diameter=Math.min(156,width*.43,height*.36)
  const x=(loupePoint.u-.5)*view.width
  lensAnchor.set(view.x+Math.cos(view.rotation)*x,view.centerY+(loupePoint.v-.5)*view.height,view.z-Math.sin(view.rotation)*x).project(camera)
  const left=THREE.MathUtils.clamp((lensAnchor.x+1)*width/2-diameter/2,0,width-diameter)
  const top=THREE.MathUtils.clamp((1-lensAnchor.y)*height/2-diameter/2,0,height-diameter)
  const aspect=view.width/view.height
  const upper=lensEdge.set(view.x,view.centerY+view.height/2,view.z).project(camera).y
  const lower=lensEdge.set(view.x,view.centerY-view.height/2,view.z).project(camera).y
  const projectedHeight=Math.abs(upper-lower)*height/2
  const imageHeight=Math.max(diameter,diameter/aspect,projectedHeight*4)
  const imageWidth=imageHeight*aspect
  const backgroundX=THREE.MathUtils.clamp(diameter/2-loupePoint.u*imageWidth,diameter-imageWidth,0)
  const backgroundY=THREE.MathUtils.clamp(diameter/2-(1-loupePoint.v)*imageHeight,diameter-imageHeight,0)
  const style=artworkLens.value.style
  style.width=style.height=`${diameter}px`
  style.transform=`translate3d(${left}px,${top}px,0)`
  style.backgroundSize=`${imageWidth}px ${imageHeight}px`
  style.backgroundPosition=`${backgroundX}px ${backgroundY}px`
}
function loupeKeys(event:KeyboardEvent){
  if(!loupeEnabled.value)return
  const dx=Number(event.key==='ArrowRight')-Number(event.key==='ArrowLeft')
  const dy=Number(event.key==='ArrowUp')-Number(event.key==='ArrowDown')
  if(!dx&&!dy)return
  event.preventDefault()
  event.stopPropagation()
  loupePoint={u:THREE.MathUtils.clamp(loupePoint.u+dx*.06,0,1),v:THREE.MathUtils.clamp(loupePoint.v+dy*.06,0,1)}
  positionLoupe()
}
// Use the painting's plane even outside the frame. The pointer can grab
// any part of the lens, and the lens can still reach every edge.
function loupeCoordinates(event:PointerEvent){
  if(!loupeEnabled.value||!focusedArtwork.value||!renderer)return
  const view=artworkViews.get(focusedArtwork.value)
  if(!view)return
  const rect=renderer.domElement.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2)
  raycaster.setFromCamera(pointer,camera)
  const sin=Math.sin(view.rotation),cos=Math.cos(view.rotation)
  paintingPlane.setComponents(sin,0,cos,-sin*view.x-cos*view.z)
  if(!raycaster.ray.intersectPlane(paintingPlane,planePoint))return
  return {
    u:.5+((planePoint.x-view.x)*cos-(planePoint.z-view.z)*sin)/view.width,
    v:.5+(planePoint.y-view.centerY)/view.height,
  }
}
function grabLoupe(event:PointerEvent){
  if(event.button!==0||drag||loupeDrag||!artworkLens.value)return
  const start=loupeCoordinates(event)
  if(!start)return
  clearPendingTap()
  artworkLens.value.setPointerCapture(event.pointerId)
  loupeDrag={id:event.pointerId,u:loupePoint.u-start.u,v:loupePoint.v-start.v}
}
function moveLoupe(event:PointerEvent){
  if(!loupeDrag||loupeDrag.id!==event.pointerId)return
  const point=loupeCoordinates(event)
  if(!point)return
  loupePoint={
    u:THREE.MathUtils.clamp(point.u+loupeDrag.u,0,1),
    v:THREE.MathUtils.clamp(point.v+loupeDrag.v,0,1),
  }
  positionLoupe()
}
function releaseLoupe(event:PointerEvent){
  if(loupeDrag?.id===event.pointerId)loupeDrag=undefined
}
function positionArtworkControls(){
  if(!focusedArtwork.value||!artworkControls.value||!renderer)return
  const view=artworkViews.get(focusedArtwork.value)
  if(!view)return
  controlsAnchor.set(view.x+Math.cos(view.rotation)*view.width/2,view.centerY-view.height/2,view.z-Math.sin(view.rotation)*view.width/2).project(camera)
  const element=artworkControls.value
  const {clientWidth:width,clientHeight:height}=renderer.domElement
  const rightEdge=(controlsAnchor.x+1)*width/2
  const bottomEdge=(1-controlsAnchor.y)*height/2
  const x=THREE.MathUtils.clamp(rightEdge+10,12,Math.max(12,width-element.offsetWidth-12))
  const y=THREE.MathUtils.clamp(bottomEdge-element.offsetHeight,58,Math.max(58,height-element.offsetHeight-14))
  element.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`
}
function routeTo(destination:GalleryPoint,room:number,{artwork=false,speed}: {artwork?:boolean;speed?:number}={}):GalleryPoint|undefined {
  journey=undefined
  const route=galleryBranchedRoute({x:camera.position.x,z:camera.position.z},destination,extraRooms.value,branches.value,artwork)
  if(!route)return
  startJourney(route,room,speed)
  return route.at(-1)
}
function startJourney(route:GalleryPoint[],room:number,speed?:number){
  clearPendingTap()
  leaveArtwork()
  lookTarget=undefined
  const points=[camera.position.clone(),...route.map(item=>new THREE.Vector3(item.x,galleryEyeY,item.z))]
  const lengths:number[]=[]
  let total=0
  for(let index=1;index<points.length;index++){
    const a=points[index-1]!,b=points[index]!,length=Math.hypot(b.x-a.x,b.z-a.z)
    lengths.push(length);total+=length
  }
  const walkSpeed=THREE.MathUtils.lerp(galleryWalkSpeed,galleryLongWalkSpeed,THREE.MathUtils.smoothstep(total,4,16))
  const duration=walkJourneyDuration(total,speed??walkSpeed)
  journey={points,lengths,total,elapsed:0,duration}
  walkVelocity.set(0,0)
  keys.clear()
  loadRoom(room)
  host.value?.focus({preventScroll:true})
}
function loadNearbyRooms(){
  for(let index=0;index<6;index++){
    if(roomImages.has(index))continue
    const center=galleryCenter(index)!
    if(Math.hypot(center.x-camera.position.x,center.z-camera.position.z)<22)loadRoom(index)
  }
  const nearest=Math.round((camera.position.x-34)/17)+6
  for(let index=Math.max(6,nearest-2);index<=Math.min(5+extraRooms.value,nearest+2);index++){
    if(roomImages.has(index))continue
    const center=galleryCenter(index)!
    if(Math.hypot(center.x-camera.position.x,center.z-camera.position.z)<31)loadRoom(index)
  }
  for(let column=Math.max(1,Math.round(camera.position.x/17)-1);column<=Math.round(camera.position.x/17)+1;column++){
    const parent=column===1?1:column+4
    for(const direction of ['north','south'] as const){
      const id=galleryBranchId(parent,direction)
      if(!branches.value.has(id)||roomImages.has(id))continue
      const branch=galleryBranch(id)!
      if(Math.hypot(branch.x-camera.position.x,branch.z-camera.position.z)<25)loadRoom(id)
    }
  }
}
function visit(index:number) {
  if(!camera)return
  const destination=galleryBranch(index)??galleryCenter(index)
  if(destination)routeTo(destination,index)
}
function reset(){visit(0)}
function focusArtwork(id:string,turnFromStart=false) {
  if(focusedArtwork.value===id||journey?.aim?.id===id)return true
  const view=artworkViews.get(id)
  if(!view||!camera){journey=undefined;return false}
  const fov=mobile.value?88:70
  const vertical=THREE.MathUtils.degToRad(fov)
  const horizontal=2*Math.atan(Math.tan(vertical/2)*camera.aspect)
  const top=view.centerY+view.height/2-galleryEyeY
  const bottom=view.centerY-view.height/2-galleryEyeY
  let distance=4.8
  while(distance<11.8) {
    const widthAngle=2*Math.atan(view.width/2/distance)
    const heightAngle=Math.atan2(top,distance)-Math.atan2(bottom,distance)
    if(widthAngle<=horizontal*.9&&heightAngle<=vertical*.9)break
    distance+=.2
  }
  distance=Math.min(distance,11.8)
  const destination={x:view.x+Math.sin(view.rotation)*distance,z:view.z+Math.cos(view.rotation)*distance}
  const endpoint=routeTo(destination,view.room,{artwork:true,speed:turnFromStart?undefined:artworkListSpeed})
  if(!endpoint||!journey)return false
  const actualDistance=Math.hypot(endpoint.x-view.x,endpoint.z-view.z)
  // Aim midway between the top and bottom of the full framed artwork.
  if(!turnFromStart)journey.duration=Math.max(1000,journey.duration)
  journey.aim={
    id,turnFromStart,
    target:{
      yaw:Math.atan2(endpoint.x-view.x,endpoint.z-view.z),
      pitch:(Math.atan2(top,actualDistance)+Math.atan2(bottom,actualDistance))/2,
      fov
    },
  }
  return true
}
defineExpose({visit,reset,focusArtwork})

function syncFullscreen(){fullscreen.value=document.fullscreenElement===host.value||fullscreenFallback.value;emit('fullscreen',fullscreen.value?host.value||null:null)}
async function toggleFullscreen(){
  const element=host.value
  if(!element)return
  if(document.fullscreenElement===host.value){await document.exitFullscreen();return}
  if(fullscreenFallback.value){fullscreenFallback.value=false;syncFullscreen();return}
  if(document.fullscreenEnabled&&element.requestFullscreen){
    try{await element.requestFullscreen();return}catch{}
  }
  fullscreenFallback.value=true
  syncFullscreen()
}

type WallPlacement=ReturnType<typeof galleryPlacement>
type WallWork={artwork:GalleryArtwork;placement:WallPlacement}

function addArtWall(works:WallWork[]) {
  works.sort((a,b)=>a.placement.order-b.placement.order)
  const {room,x,z,rotation,centerY}=works[0]!.placement
  const displayed = new Map<number,{frame:THREE.Mesh;plane:THREE.Mesh}>()
  const sizes = works.map(({artwork})=>({percent:galleryWallPercent(artwork),aspectRatio:1}))
  // Reserve every slot up front so links work before the images arrive.
  // Only this wall needs to be fitted when a photo reveals its aspect ratio.
  function layout() {
    galleryWallFrames(sizes).forEach(({width,height,border,offset},index)=>{
      const view={
        room,x:x+Math.cos(rotation)*offset,z:z-Math.sin(rotation)*offset,rotation,centerY,
        width:width+border,height:height+border,
      }
      artworkViews.set(works[index]!.artwork.id,view)
      const entry=displayed.get(index)
      if(!entry)return
      const {frame,plane}=entry
      frame.scale.set(view.width,view.height,1)
      frame.position.set(view.x,centerY,view.z)
      plane.scale.set(width,height,1)
      plane.position.copy(frame.position)
      plane.translateZ(.095)
    })
  }

  layout()
  works.forEach(({artwork},index)=>roomImages.add(room,async()=>{
    const loader=new THREE.TextureLoader()
    let surface:THREE.MeshBasicMaterial|undefined
    let slot=-1
    function paint(texture:THREE.Texture,preview=false) {
      // A cached detail can beat the preview. Never overwrite it or create
      // a second frame, even if a texture finishes after leaving the page.
      if(disposed || (preview && surface)){texture.dispose();return}
      needsFrame=true
      const image=texture.image as HTMLImageElement
      sizes[index]!.aspectRatio=image.width/image.height
      texture.colorSpace=THREE.SRGBColorSpace
      texture.anisotropy=Math.min(4,renderer?.capabilities.getMaxAnisotropy()||1)
      if(surface) {
        surface.map?.dispose()
        surface.map=texture
        textures[slot]=texture
      } else {
        slot=textures.push(texture)-1
        const frame=box(1,1,.13,x,centerY,z,material(0xa78652,{metalness:.55,roughness:.32}))
        frame.rotation.y=rotation
        frame.userData.artworkId=artwork.id
        surface=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide})
        materials.push(surface)
        const geometry=new THREE.PlaneGeometry(1,1)
        geometries.push(geometry)
        const plane=new THREE.Mesh(geometry,surface)
        plane.rotation.y=rotation
        plane.userData.artworkId=artwork.id
        displayed.set(index,{frame,plane})
        scene.add(plane);selectable.push(plane)
      }
      layout()
    }
    const detail=wallImage(artwork.image,mobile.value,src=>loader.loadAsync(src)).then(texture=>paint(texture))
    if(!artwork.wallPreview)return detail
    const thumb=loader.loadAsync(artwork.wallPreview).then(texture=>paint(texture,true))
    return Promise.any([thumb,detail])
  }))
}

function addGalleryPaintings(){
  const walls=new Map<string,WallWork[]>()
  function place(artwork:GalleryArtwork,placement:WallPlacement){
    const key=`${placement.room}:${placement.wall}`
    if(!walls.has(key))walls.set(key,[])
    walls.get(key)!.push({artwork,placement})
  }
  for(const artwork of props.coreArtworks||[]){
    const placement=galleryPaintedPlacement(artwork.id,artwork.gallerySlot,props.lastRoom,branches.value)
    if(placement)place(artwork,placement)
  }
  props.cmsArtworks?.forEach((artwork,index)=>place(artwork,galleryPlacement(artwork.gallerySlot??index,props.lastRoom,branches.value)))
  walls.forEach(addArtWall)
}

type PassagePanel = GalleryPoint & {rotation:number}

function addInstancedDetail(geometry:THREE.BufferGeometry,material:THREE.Material,placements:THREE.Matrix4[]){
  const mesh=new THREE.InstancedMesh(geometry,material,placements.length)
  placements.forEach((placement,index)=>mesh.setMatrixAt(index,placement))
  geometries.push(geometry)
  cleanup.push(()=>mesh.dispose())
  scene.add(mesh)
}

function addGalleryColumns(columns:GalleryPoint[],stone:THREE.Material,trim:THREE.Material,base:THREE.Material) {
  const halfWidth=.26
  const profile: [number,number][]=[[-halfWidth,-halfWidth]]
  for(const center of [-.136,0,.136]){
    profile.push(
      [center-.034,-halfWidth],[center-.017,-halfWidth+.024],
      [center+.017,-halfWidth+.024],[center+.034,-halfWidth],
    )
  }
  const contour=new THREE.Shape()
  const sides=[[1,0],[0,1],[-1,0],[0,-1]] as const
  const outline=sides.flatMap(([cos,sin])=>profile.map(([x,z])=>[x*cos-z*sin,x*sin+z*cos] as const))
  contour.moveTo(...outline[0]!)
  for(const point of outline.slice(1))contour.lineTo(...point)
  contour.closePath()

  const shaft=new THREE.ExtrudeGeometry(contour,{depth:7.96,bevelEnabled:false})
  shaft.rotateX(-Math.PI/2)
  shaft.translate(0,.47,0)
  const placements=columns.map(({x,z})=>new THREE.Matrix4().makeTranslation(x,0,z))
  addInstancedDetail(shaft,stone,placements)
  addInstancedDetail(new THREE.BoxGeometry(.76,.35,.76).translate(0,.285,0),base,placements)
  addInstancedDetail(new THREE.BoxGeometry(.66,.16,.66).translate(0,8.48,0),trim,placements)
  addInstancedDetail(new THREE.BoxGeometry(.79,.17,.79).translate(0,8.645,0),trim,placements)
}

const passageArchShoulder=5.68

function passageArch(outline:THREE.Path,radius:number,bottom:number){
  outline.moveTo(-radius,bottom)
  outline.lineTo(radius,bottom)
  outline.lineTo(radius,passageArchShoulder)
  outline.absarc(0,passageArchShoulder,radius,0,Math.PI,false)
  outline.closePath()
}

const passageLampHeight=7.52

function addPassageLightWash(placements:THREE.Matrix4[]){
  const size=64
  const pixels=new Uint8Array(size*size*4)
  for(let y=0;y<size;y++){
    const fall=1-y/(size-1)
    const spread=.27+.73*Math.sqrt(Math.min(1,fall/.29))
    const strength=(1-fall)**2.1*THREE.MathUtils.smoothstep(fall,0,.035)
    for(let x=0;x<size;x++){
      const horizontalDistance=Math.abs(2*x/(size-1)-1)
      const edge=1-THREE.MathUtils.smoothstep(horizontalDistance,spread*.54,spread)
      pixels.set([255,255,255,Math.round(255*strength*edge)],(y*size+x)*4)
    }
  }
  const wash=new THREE.DataTexture(pixels,size,size)
  wash.magFilter=THREE.LinearFilter
  wash.minFilter=THREE.LinearFilter
  wash.needsUpdate=true
  textures.push(wash)
  const light=new THREE.MeshBasicMaterial({
    map:wash,color:0xffd6a6,transparent:true,opacity:.36,depthWrite:false,blending:THREE.AdditiveBlending,
  })
  materials.push(light)
  // Project the same pool of light over both the mosaic and its stone surround.
  const top=passageLampHeight-.051
  const bottom=1.16
  const projection=new THREE.PlaneGeometry(3.78,top-bottom).translate(0,(top+bottom)/2,.093)
  addInstancedDetail(projection,light,placements)
}

function addPassageMosaics(geometry:THREE.ShapeGeometry,inset:THREE.MeshStandardMaterial,placements:THREE.Matrix4[]){
  const columns=4,rows=3,padding=.012
  const tileCount=columns*rows
  const tileScale=[(1-padding*2)/columns,(1-padding*2)/rows].map(value=>value.toFixed(8)).join(',')
  const tileOrigin=(tile:number)=>[(tile%columns+padding)/columns,1-(Math.floor(tile/columns)+1-padding)/rows]
  const origins=new Float32Array(placements.length*4)
  const styles=new Float32Array(placements.length)
  placements.forEach((_,index)=>{
    const tile=index%tileCount
    const series=Math.floor(index/tileCount)
    // Additional panels pair a different border with each motif before using mirrored compositions.
    const border=series?(tile+1+(series-1)%(tileCount-1))%tileCount:tile
    origins.set([...tileOrigin(tile),...tileOrigin(border)],index*4)
    if(series)styles[index]=1+Math.floor((series-1)/(tileCount-1))
  })
  geometry.setAttribute('mosaicTileOrigins',new THREE.InstancedBufferAttribute(origins,4))
  geometry.setAttribute('mosaicStyle',new THREE.InstancedBufferAttribute(styles,1))
  const varyings=`varying vec2 vMosaicUv; varying vec2 vMosaicBorderOrigin; varying float vMosaicStyle;`
  inset.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`#include <common>
        attribute vec4 mosaicTileOrigins;
        attribute float mosaicStyle;
        ${varyings}`)
      .replace('#include <uv_vertex>',`#include <uv_vertex>
        #ifdef USE_MAP
          vMosaicUv = vMapUv;
          vMosaicBorderOrigin = mosaicTileOrigins.zw;
          vMosaicStyle = mosaicStyle;
          if (mosaicStyle > 1.5) vMapUv.x = 1.0 - vMapUv.x;
          vMapUv = mosaicTileOrigins.xy + vMapUv * vec2(${tileScale});
        #endif`)
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>\n${varyings}`)
      .replace('#include <map_fragment>',THREE.ShaderChunk.map_fragment.replace(
        'diffuseColor *= sampledDiffuseColor;',
        `
          if (vMosaicStyle > 0.5) {
            float edge = min(min(vMosaicUv.x, 1.0 - vMosaicUv.x), vMosaicUv.y * 2.0);
            float border = 1.0 - smoothstep(0.075, 0.082, edge);
            vec2 borderUv = vMosaicBorderOrigin + vMosaicUv * vec2(${tileScale});
            sampledDiffuseColor = mix(sampledDiffuseColor, texture2D(map, borderUv), border);
          }
          diffuseColor *= sampledDiffuseColor;
        `,
      ))
  }
  addInstancedDetail(geometry,inset,placements)

  loadPassageArt=()=>{
    loadPassageArt=undefined
    new THREE.TextureLoader().load('/images/art/passage-mosaics.webp',texture=>{
      if(disposed){texture.dispose();return}
      texture.colorSpace=THREE.SRGBColorSpace
      texture.anisotropy=Math.min(4,renderer?.capabilities.getMaxAnisotropy()||1)
      textures.push(texture)
      inset.color.setHex(0xffffff)
      needsFrame=true
      inset.map=texture
      inset.needsUpdate=true
    },undefined,()=>{})
  }
}

function addPassagePanels(panels:PassagePanel[],inset:THREE.MeshStandardMaterial,trim:THREE.Material,base:THREE.Material,brass:THREE.Material){
  const placements=panels.map(({x,z,rotation})=>new THREE.Matrix4().makeRotationY(rotation).setPosition(x,0,z))
  const halfWidth=1.36
  const archBottom=1.34
  const skirtingBottom=.17,skirtingTop=.68
  const opening=new THREE.Shape()
  passageArch(opening,halfWidth,archBottom)
  const skirtingInsert=new THREE.Shape([
    new THREE.Vector2(-halfWidth,skirtingBottom),
    new THREE.Vector2(halfWidth,skirtingBottom),
    new THREE.Vector2(halfWidth,skirtingTop),
    new THREE.Vector2(-halfWidth,skirtingTop),
  ])
  const panelGeometry=new THREE.ShapeGeometry([opening,skirtingInsert],16)
  const positions=panelGeometry.getAttribute('position')
  const uv=panelGeometry.getAttribute('uv')
  const archHeight=passageArchShoulder+halfWidth-archBottom
  for(let index=0;index<uv.count;index++){
    const y=positions.getY(index)
    const u=(positions.getX(index)+halfWidth)/(2*halfWidth)
    if(y<1){
      // Sample the bottom of the same tile without flattening it into a strip.
      uv.setXY(index,u,.065+.09*(y-skirtingBottom)/(skirtingTop-skirtingBottom))
      positions.setZ(index,.058)
    }else{
      uv.setXY(index,u,(y-archBottom)/archHeight)
      positions.setZ(index,.009)
    }
  }
  addPassageLightWash(placements)
  addPassageMosaics(panelGeometry,inset,placements)

  const surround=new THREE.Shape()
  const hole=new THREE.Path()
  passageArch(surround,1.51,1.19)
  passageArch(hole,halfWidth,archBottom)
  surround.holes.push(hole)
  const molding=new THREE.ExtrudeGeometry(surround,{
    depth:.052,bevelEnabled:true,bevelThickness:.013,bevelSize:.013,bevelSegments:1,curveSegments:16,
  })
  addInstancedDetail(molding,trim,placements)
  addInstancedDetail(new THREE.BoxGeometry(3.9,.81,.052).translate(0,.405,.026),base,placements)
  const rails=placements.flatMap(wall=>[.86,8.31].map(y=>wall.clone().multiply(new THREE.Matrix4().makeTranslation(0,y,.043))))
  addInstancedDetail(new THREE.BoxGeometry(3.9,.12,.086),trim,rails)
  addInstancedDetail(new THREE.BoxGeometry(1.06,.09,.092).translate(0,passageLampHeight,.046),brass,placements)
  const diffuser=material(0xffe3b4,{emissive:0xffbb72,emissiveIntensity:.55,roughness:.8})
  addInstancedDetail(new THREE.BoxGeometry(.91,.018,.051).translate(0,passageLampHeight-.051,.061),diffuser,placements)
}

function buildScene() {
  scene=new THREE.Scene()
  scene.background=new THREE.Color(0x152130)
  scene.fog=new THREE.Fog(0x152130,30,75)
  scene.add(new THREE.HemisphereLight(0xe9f3ff,0x74644d,2.1))
  const stone=material(0xd9d0bf,{roughness:.86})
  const columnStone=material(0xe0d5c2,{roughness:.85})
  const trimStone=material(0xe9ddc8,{roughness:.82})
  const panelStone=material(0xc6b7a1,{roughness:.94})
  const skirtingStone=material(0xac9d88,{roughness:.83})
  const floor=material(0xddd0b9,{roughness:.72})
  const dark=material(0x35434c,{roughness:.68})
  const gold=material(0xa98850,{metalness:.54,roughness:.34})
  const ceiling=material(0xefe5d3,{roughness:.85})
  const glass=material(0x8baaba,{emissive:0x5b7e94,emissiveIntensity:.28,metalness:.18,roughness:.2})
  const coords=[[0,0],[17,0],[-17,0],[0,-17],[0,17],[-34,0]]
  const columns: GalleryPoint[]=[]
  const passagePanels: PassagePanel[]=[]
  function addPassageWalls(x:number,z:number,alongX:boolean){
    for(const side of [-1,1]){
      const edge=side*3.95
      box(alongX ? 3.9 : .3,9,alongX ? .3 : 3.9,x+(alongX ? 0 : edge),4.5,z+(alongX ? edge : 0),stone)
      // Keep the deepest molding behind the existing clear walking width.
      const face=side*3.8
      passagePanels.push(alongX
        ? {x,z:z+face,rotation:side>0?Math.PI:0}
        : {x:x+face,z,rotation:-side*Math.PI/2})
    }
  }
  for(let index=0;index<extraRooms.value;index++)coords.push([34+index*17,0])
  const roomCoords=new Map(coords.map((coords,index)=>[index,coords]))
  for(const id of branches.value){
    const branch=galleryBranch(id)!
    roomCoords.set(id,[branch.x,branch.z])
  }
  for(const [index,[cx,cz]] of roomCoords) {
    box(14,.25,14,cx,galleryFloorY-.125,cz,floor)
    box(14,.28,14,cx,galleryCeilingY+.14,cz,ceiling)
    box(13.2,.05,13.2,cx,9.09,cz,gold)
    box(11.7,.06,11.7,cx,9.04,cz,glass)
    box(10.6,.05,10.6,cx,9.01,cz,ceiling)
    box(8.9,.04,8.9,cx,8.97,cz,glass)
    const mainLight=new THREE.PointLight(0xffe8c5,85,23,2)
    mainLight.position.set(cx,7.8,cz)
    scene.add(mainLight)
    for(const dx of [-6.35,6.35])for(const dz of [-6.35,6.35]) {
      columns.push({x:cx+dx,z:cz+dz})
    }
    const branch=galleryBranch(index)
    const entrance=branch?(branch.direction==='north'?'south':'north'):index===0?'all':index===1?'west':index===2?'east':index===3?'south':index===4?'north':index===5?'east':'west'
    for(const side of ['north','south','east','west'] as const) {
      const opensToBranch=!branch&&(index===1||index>=6)&&(side==='north'||side==='south')&&branches.value.has(galleryBranchId(index,side))
      const open=entrance==='all'||entrance===side||opensToBranch||(index===2&&side==='west')||(index===1&&side==='east'&&extraRooms.value>0)||(index>=6&&side==='east'&&index<5+extraRooms.value)
      const wallX=side==='east'||side==='west'
      const sign=side==='east'||side==='south'?1:-1
      const wx=cx+(wallX?sign*7:0),wz=cz+(wallX?0:sign*7)
      // Connected halls share their full-width side; no door frames or corridor partitions.
      if(!open){
        if(wallX)box(.3,9,14,wx,4.5,cz,stone)
        else box(14,9,.3,cx,4.5,wz,stone)
      }else if(wallX){
        for(const offset of [-5.35,5.35])box(.3,9,3.3,wx,4.5,cz+offset,stone)
      }else{
        for(const offset of [-5.35,5.35])box(3.3,9,.3,cx+offset,4.5,wz,stone)
      }
      if(wallX) {
        if(!open){box(.1,.15,14,wx-sign*.19,.38,cz,gold);box(.1,.16,14,wx-sign*.19,8.05,cz,gold)}
      } else if(!open) {
        box(14,.15,.1,cx,.38,wz-sign*.19,gold)
        box(14,.16,.1,cx,8.05,wz-sign*.19,gold)
      }
    }
  }
  for(const sign of [-1,1]) {
    box(3.9,.18,14,sign*8.5,-.08,0,floor)
    box(14,.18,3.9,0,-.08,sign*8.5,floor)
    box(3.9,.3,14,sign*8.5,9.27,0,ceiling)
    box(14,.3,3.9,0,9.27,sign*8.5,ceiling)
    addPassageWalls(sign*8.5,0,true)
    addPassageWalls(0,sign*8.5,false)
  }
  box(3.9,.18,14,-25.5,-.08,0,floor)
  box(3.9,.3,14,-25.5,9.27,0,ceiling)
  addPassageWalls(-25.5,0,true)
  for(let index=0;index<extraRooms.value;index++){
    const x=25.5+index*17
    box(3.9,.18,14,x,-.08,0,floor)
    box(3.9,.3,14,x,9.27,0,ceiling)
    addPassageWalls(x,0,true)
  }
  for(const id of branches.value){
    const branch=galleryBranch(id)!
    const z=branch.z/2
    box(14,.18,3.9,branch.x,-.08,z,floor)
    box(14,.3,3.9,branch.x,9.27,z,ceiling)
    addPassageWalls(branch.x,z,false)
  }
  // A circular marble inlay anchors the crossroads without blocking walking.
  const discGeo=new THREE.CylinderGeometry(2.55,2.55,.025,48)
  geometries.push(discGeo)
  const disc=new THREE.Mesh(discGeo,dark)
  disc.position.set(0,.035,0);scene.add(disc)
  const ringGeo=new THREE.RingGeometry(2.1,2.28,48)
  geometries.push(ringGeo)
  const ring=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xc8aa6d,side:THREE.DoubleSide}))
  materials.push(ring.material);ring.rotation.x=-Math.PI/2;ring.position.y=.053;scene.add(ring)
  addGalleryColumns(columns,columnStone,trimStone,skirtingStone)
  addPassagePanels(passagePanels,panelStone,trimStone,skirtingStone,gold)
  const isPlantPointVisible = galleryPlantVisibility(scene)
  const up = new THREE.Vector3(0, 1, 0)
  const target = new THREE.Vector3()
  for (const direction of galleryPlantDirections) {
    const rotation = galleryPlants[direction].rotation
    const viewpoints = [new THREE.Vector3(galleryPlantSightlineX, galleryEyeY, 0)]
    if (direction === 'south') {
      viewpoints.push(new THREE.Vector3(.05, galleryEyeY, 1.9), new THREE.Vector3(-.5, galleryEyeY, -1.4))
    }
    viewpoints.forEach(point => point.applyAxisAngle(up, rotation))
    const climbingVase = createGalleryClimbingVase(galleryFloorY, direction, point => {
      target.copy(point).applyAxisAngle(up, rotation)
      return viewpoints.every(eye => isPlantPointVisible(eye, target))
    })
    scene.add(climbingVase.group)
    cleanup.push(climbingVase.dispose)
  }
  addGalleryPaintings()
}

function galleryHitsAt(clientX:number,clientY:number){
  if(!renderer||!camera)return
  const rect=renderer.domElement.getBoundingClientRect()
  pointer.set((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1)
  raycaster.setFromCamera(pointer,camera)
  return raycaster.intersectObjects(scene.children,true)
}
function resetAim(){
  aimArtwork.value=undefined
  aimProgress.value=0
  lastAimCheck=-Infinity
}
function updateAim(time:number,canActivate:boolean){
  if(!mobile.value||focusedArtwork.value||props.detailOpen){
    resetAim()
    return
  }
  if(time-lastAimCheck<50)return
  lastAimCheck=time
  raycaster.setFromCamera(aimPoint,camera)
  const artwork=raycaster.intersectObjects(selectable,false)[0]
  const id=artwork&&raycaster.intersectObjects(scene.children,true)[0]?.object.userData.artworkId
  const target=typeof id==='string'?id:undefined
  if(target!==aimArtwork.value){
    aimArtwork.value=target
    aimStarted=time
    aimActivated=false
  }
  if(!canActivate)aimStarted=time
  const elapsed=time-aimStarted
  aimProgress.value=target?Math.min(1,elapsed/aimDuration):0
  if(target&&canActivate&&!aimActivated&&elapsed>=aimDuration+aimCompleteDelay){
    aimActivated=true
    focusArtwork(target,true)
  }
}
function clearPendingTap(){
  clearTimeout(artworkTapTimer)
  lastTap=undefined
}
function walkToward(point:THREE.Vector3){
  const {x,z}=point
  routeTo({x,z},galleryBranchedRoomAt(x,z,extraRooms.value,branches.value),{artwork:true})
}
function keyDown(event:KeyboardEvent) {
  if (loading.value || failed.value) return
  if(event.key==='Escape'&&fullscreenFallback.value){fullscreenFallback.value=false;syncFullscreen()}
  if(!host.value?.contains(document.activeElement)||document.activeElement instanceof Element&&document.activeElement.closest('[role="dialog"]'))return
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)) {
    event.preventDefault();clearPendingTap();keys.add(event.code);journey=undefined;leaveArtwork()
  }
}
function keyUp(event:KeyboardEvent){keys.delete(event.code)}
function down(event:PointerEvent){
  if(event.button!==0||drag||loupeDrag)return
  const hit=loupeCoordinates(event)
  if(hit&&hit.u>=0&&hit.u<=1&&hit.v>=0&&hit.v<=1)return
  hoveredArtworkId.value=undefined
  host.value?.focus({preventScroll:true})
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false}
  renderer?.domElement.setPointerCapture(event.pointerId)
}
function move(event:PointerEvent){
  if(!drag){
    if(!renderer||event.pointerType==='touch')return
    if(loupeEnabled.value){hoveredArtworkId.value=undefined;renderer.domElement.style.cursor='default';return}
    const id=galleryHitsAt(event.clientX,event.clientY)?.[0]?.object.userData.artworkId
    hoveredArtworkId.value=typeof id==='string'?id:undefined
    renderer.domElement.style.cursor=hoveredArtworkId.value?'pointer':'grab'
    return
  }
  if(event.pointerId!==drag.id)return
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<3)return
  if(!drag.moved)clearPendingTap()
  drag.x=event.clientX;drag.y=event.clientY
  drag.moved=true
  journey=undefined
  leaveArtwork()
  const target=lookTarget??{yaw,pitch}
  lookTarget={yaw:target.yaw-dx*.004,pitch:THREE.MathUtils.clamp(target.pitch-dy*.003,-.75,.75)}
}
function up(event:PointerEvent){
  if(drag?.id!==event.pointerId)return
  const click=!drag.moved
  drag=undefined
  if(!click)return
  const hit=galleryHitsAt(event.clientX,event.clientY)?.[0]
  const id=hit?.object.userData.artworkId
  if(event.pointerType!=='touch'&&typeof id==='string'){
    clearPendingTap()
    focusArtwork(id,true)
    return
  }
  const tap={x:event.clientX,y:event.clientY,time:event.timeStamp,pointerType:event.pointerType}
  const doubleTap=lastTap&&lastTap.pointerType===tap.pointerType&&tap.time-lastTap.time<=doubleTapDelay&&Math.hypot(tap.x-lastTap.x,tap.y-lastTap.y)<=28
  clearPendingTap()
  if(doubleTap){
    if(typeof id==='string')focusArtwork(id,true)
    else if(hit)walkToward(hit.point)
    return
  }
  lastTap=tap
  if(typeof id==='string')artworkTapTimer=setTimeout(()=>{
    if(!drag&&!props.detailOpen&&!document.hidden)focusArtwork(id,true)
  },doubleTapDelay)
}
function touchStart(event:PointerEvent){event.preventDefault();clearPendingTap();touchId=event.pointerId;host.value?.focus({preventScroll:true});(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);touchMove(event)}
function touchMove(event:PointerEvent){if(event.pointerId!==touchId)return;const rect=(event.currentTarget as HTMLElement).getBoundingClientRect();joystick.value={x:THREE.MathUtils.clamp((event.clientX-rect.left-rect.width/2)/38,-1,1),y:THREE.MathUtils.clamp((event.clientY-rect.top-rect.height/2)/38,-1,1)};journey=undefined;if(Math.abs(joystick.value.x)+Math.abs(joystick.value.y)>.05)leaveArtwork()}
function touchEnd(event:PointerEvent){if(event.pointerId===touchId){joystick.value={x:0,y:0};touchId=undefined}}

onMounted(async()=>{
  try {
    mobile.value=window.matchMedia('(pointer: coarse)').matches
    renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
    renderer.outputColorSpace=THREE.SRGBColorSpace
    renderer.toneMapping=THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.25
    canvasHost.value?.appendChild(renderer.domElement)
    renderer.domElement.setAttribute('aria-label','Եռաչափ արվեստի սրահներ')
    camera=new THREE.PerspectiveCamera(70,1,.1,85)
    camera.position.set(0,galleryEyeY,3.7)
    camera.rotation.order='YXZ'
    buildScene()
    const resize=()=>{if(!canvasHost.value||!renderer)return;const {width,height}=canvasHost.value.getBoundingClientRect();if(!width||!height)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile.value?1.5:2,Math.sqrt(2_400_000/(width*height))));renderer.setSize(width,height);needsFrame=true;camera.aspect=width/height;camera.updateProjectionMatrix()}
    observer=new ResizeObserver(resize);observer.observe(canvasHost.value!);resize()
    intersection=new IntersectionObserver(entries=>{
      const entry=entries[0]
      visible=Boolean(entry?.isIntersecting)
      if(visible)needsFrame=true
      if(!visible)resetAim()
      if(entry&&entry.intersectionRatio>=.2)loadPassageArt?.()
    },{threshold:[.01,.2]})
    intersection.observe(host.value!)
    listen(window,'keydown',keyDown as EventListener);listen(window,'keyup',keyUp as EventListener);listen(window,'blur',(()=>keys.clear()) as EventListener)
    listen(document,'fullscreenchange',syncFullscreen as EventListener)
    listen(document,'visibilitychange',()=>{if(document.hidden){resetAim();clearPendingTap()}})
    listen(renderer.domElement,'pointerdown',down as EventListener);listen(renderer.domElement,'pointermove',move as EventListener);listen(renderer.domElement,'pointerup',up as EventListener)
    listen(renderer.domElement,'pointerleave',()=>{hoveredArtworkId.value=undefined})
    const cancelDrag=(event:Event)=>{
      const id=(event as PointerEvent).pointerId
      if(id===drag?.id){drag=undefined;clearPendingTap()}
    }
    listen(renderer.domElement,'pointercancel',cancelDrag);listen(renderer.domElement,'lostpointercapture',cancelDrag)
    listen(renderer.domElement,'webglcontextlost',((event:Event)=>{event.preventDefault();renderer?.setAnimationLoop(null);failed.value=true;loading.value=false;emit('error')}) as EventListener)
    const firstRoom = galleryBranchedRoomAt(camera.position.x,camera.position.z,extraRooms.value,branches.value)
    // Give the opening view the first requests. The render loop starts
    // nearby-room prefetch once the lobby and north hall are on screen.
    const northHall = 3
    const initialArtwork = Promise.all([loadRoom(firstRoom), loadRoom(northHall)])
    // A slow painting can finish later. Only a rendered room can replace
    // the loader, including when the animation loop is paused off screen.
    let artworkTimeout: ReturnType<typeof setTimeout> | undefined
    try {
      await Promise.race([initialArtwork, new Promise(resolve => { artworkTimeout = setTimeout(resolve, 1_200) })])
    } finally {
      clearTimeout(artworkTimeout)
    }
    if (disposed || failed.value || !renderer) return
    renderer.render(scene, camera)
    renderer.setAnimationLoop(time=>{
      if(disposed||!visible||document.hidden||!renderer)return
      const moving=keys.size>0||Math.abs(joystick.value.x)+Math.abs(joystick.value.y)>.05||Boolean(journey)
      const turning=Boolean(drag?.moved||lookTarget)
      if((moving||turning)&&hoveredArtworkId.value)hoveredArtworkId.value=undefined
      if(moving||drag)loadPassageArt?.()
      if(time-lastTime<(turning?8:moving?16:80))return
      // The loupe is an HTML overlay. Sliding it across a still painting
      // requires no WebGL redraw. Mobile dwell controls still need a clock.
      if(!needsFrame&&!moving&&!turning&&walkVelocity.lengthSq()<=.0001){
        if(mobile.value)updateAim(time,!drag&&touchId===undefined)
        lastTime=time
        return
      }
      needsFrame=false
      const frameDuration=Math.min(50,time-lastTime)
      const dt=frameDuration/1000
      lastTime=time
      let arrivedArtwork: ArtworkAim|undefined
      if(journey){
        // A delayed or skipped frame should not jump ahead in the animation.
        journey.elapsed+=frameDuration
        const {elapsed,duration,aim}=journey
        const distance=smoothJourneyProgress(elapsed/duration)*journey.total
        let travelled=0,index=0
        while(index<journey.lengths.length-1&&travelled+journey.lengths[index]!<distance){travelled+=journey.lengths[index]!;index++}
        const segment=journey.lengths[index]!
        const t=segment?Math.min(1,(distance-travelled)/segment):1
        const from=journey.points[index]!,to=journey.points[index+1]!
        camera.position.lerpVectors(from,to,t)
        const dx=to.x-from.x,dz=to.z-from.z
        // A directly clicked artwork is already visible. Turn toward it from the first frame.
        const turnStart=aim?.turnFromStart?0:Math.max(0,duration-artworkTurnLead)
        const turnEnd=duration+artworkTurnAfterArrival
        const turnProgress=(elapsed-turnStart)/(turnEnd-turnStart)
        if(aim&&turnProgress>=0){
          // Keep centering the artwork as the camera comes to a stop.
          const fromView=aim.from??={yaw,pitch,fov:camera.fov}
          const ease=smoothJourneyProgress(turnProgress)
          const yawDelta=aim.target.yaw-fromView.yaw
          yaw=fromView.yaw+Math.atan2(Math.sin(yawDelta),Math.cos(yawDelta))*ease
          pitch=THREE.MathUtils.lerp(fromView.pitch,aim.target.pitch,ease)
          const fov=THREE.MathUtils.lerp(fromView.fov,aim.target.fov,ease)
          if(fov!==camera.fov){camera.fov=fov;camera.updateProjectionMatrix()}
        }else if(aim&&Math.hypot(dx,dz)>.001){
          const travelYaw=Math.atan2(-dx,-dz)
          const yawDelta=Math.atan2(Math.sin(travelYaw-yaw),Math.cos(travelYaw-yaw))
          const turn=yawDelta*(1-Math.exp(-dt*6))
          const turnLimit=travelTurnSpeed*dt
          const turnEase=smoothJourneyProgress(Math.min(elapsed,turnStart-elapsed)/travelTurnEaseDuration)
          yaw+=THREE.MathUtils.clamp(turn,-turnLimit,turnLimit)*turnEase
        }
        const end=aim?turnEnd+artworkPreviewDuration:duration
        if(elapsed>=end){
          arrivedArtwork=aim
          journey=undefined
        }
      }else {
        if(lookTarget){
          const weight=1-Math.exp(-dt*28)
          yaw=THREE.MathUtils.lerp(yaw,lookTarget.yaw,weight)
          pitch=THREE.MathUtils.lerp(pitch,lookTarget.pitch,weight)
          if(Math.abs(yaw-lookTarget.yaw)+Math.abs(pitch-lookTarget.pitch)<.0005){
            yaw=lookTarget.yaw;pitch=lookTarget.pitch;lookTarget=undefined
          }
        }
        const forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-joystick.value.y
        const strafe=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+joystick.value.x
        const length=Math.max(1,Math.hypot(forward,strafe))
        movementTarget.set(-Math.sin(yaw)*forward+Math.cos(yaw)*strafe,-Math.cos(yaw)*forward-Math.sin(yaw)*strafe).multiplyScalar(4.8/length)
        walkVelocity.lerp(movementTarget,1-Math.exp(-dt*((forward||strafe)?2.6:8)))
        if(walkVelocity.lengthSq()>.0001)moveTo(camera.position.x+walkVelocity.x*dt,camera.position.z+walkVelocity.y*dt)
      }
      camera.rotation.set(pitch,yaw,0,'YXZ')
      loadNearbyRooms()
      const nextRoom=galleryBranchedRoomAt(camera.position.x,camera.position.z,extraRooms.value,branches.value)
      if(nextRoom!==activeRoom.value){setRoom(nextRoom);loadRoom(nextRoom)}
      renderer.render(scene,camera)
      if(arrivedArtwork){
        focusedArtwork.value=arrivedArtwork.id
        void nextTick(positionArtworkControls)
      }else{positionArtworkControls();if(loupeEnabled.value)positionLoupe()}
      updateAim(time,!moving&&!turning&&!drag&&touchId===undefined&&walkVelocity.lengthSq()<=.01)
    })
    loading.value=false;emit('ready')
  } catch(error) {console.error('Art gallery WebGL initialization failed',error);failed.value=true;loading.value=false;emit('error')}
})
onUnmounted(()=>{
  disposed=true
  clearPendingTap()
  emit('fullscreen',null)
  cleanup.forEach(fn=>fn())
  observer?.disconnect();intersection?.disconnect()
  renderer?.setAnimationLoop(null)
  geometries.forEach(item=>item.dispose())
  materials.forEach(item=>item.dispose())
  textures.forEach(item=>item.dispose())
  renderer?.dispose();renderer?.domElement.remove()
})
</script>

<template>
 <Teleport to="body" :disabled="!fullscreenFallback">
  <div ref="host" :class="['virtual-gallery',{expanded:fullscreenFallback}]" :tabindex="loading || failed ? -1 : 0" aria-label="Ինտերակտիվ արվեստի պատկերասրահ">
    <div ref="canvasHost" class="gallery-canvas" />
    <div v-if="failed" class="gallery-loading" role="status">3D ցուցադրությունը հասանելի չէ․ գործերը կարող ես դիտել ներքևում։</div>
    <template v-else-if="!loading">
    <div class="gallery-hud">
      <span class="gallery-room-label">{{galleryRooms[activeRoom]?.name||galleryBranchName(activeRoom)||`Պատկերասրահի նոր սրահ ${activeRoom-5}`}}</span>
      <span v-if="indicatedArtwork" class="gallery-controls-hint gallery-hover-artwork"><strong>{{indicatedArtwork.title}}</strong><small>{{[indicatedArtwork.creator,indicatedArtwork.date].filter(Boolean).join(' · ')}}</small></span>
    </div>
    <div v-if="loupeImage" ref="artworkLens" class="gallery-artwork-lens" :style="{backgroundImage:loupeBackground}" aria-hidden="true"
      @pointerdown.stop.prevent="grabLoupe" @pointermove.stop="moveLoupe" @pointerup="releaseLoupe"
      @pointercancel="releaseLoupe" @lostpointercapture="releaseLoupe"/>
    <div v-if="focusedArtwork" ref="artworkControls" class="gallery-artwork-controls" role="group" aria-label="Նկարը դիտել պատին">
      <button type="button" aria-label="Խոշորացույց" title="Բռնիր ու քաշիր խոշորացույցը կամ շարժիր սլաքներով" :aria-pressed="loupeEnabled" @click="toggleLoupe" @keydown="loupeKeys"><Search :size="19" aria-hidden="true"/></button>
      <button type="button" class="gallery-artwork-info" aria-label="Տեղեկություն" title="Տեղեկություն" @click="emit('select',focusedArtwork)"><Info :size="19" aria-hidden="true"/></button>
    </div>
    <button type="button" class="gallery-fullscreen" :aria-label="fullscreen?'Փակել լիաէկրանը':'Բացել լիաէկրան'" :aria-pressed="fullscreen" :title="fullscreen?'Փակել լիաէկրանը':'Բացել լիաէկրան'" @click="toggleFullscreen"><Minimize2 v-if="fullscreen" :size="19"/><Maximize2 v-else :size="19"/></button>
    <div v-if="mobile" class="gallery-touch-controls">
      <div class="gallery-joystick" aria-label="Քայլելու կառավարում" @pointerdown="touchStart" @pointermove="touchMove" @pointerup="touchEnd" @pointercancel="touchEnd"><span :style="{transform:`translate(${joystick.x*28}px,${joystick.y*28}px)`}"/></div>
    </div>
    <span v-if="mobile&&!focusedArtwork&&!detailOpen" class="gallery-reticle" :class="{'is-aimed':aimArtwork}" aria-hidden="true"><AimProgressRing v-if="aimProgress>0" :progress="aimProgress"/></span>
    </template>
  </div>
 </Teleport>
</template>

<style scoped>
.virtual-gallery{position:relative;height:100%;width:100%;min-height:520px;overflow:hidden;background:#111923;outline:none;touch-action:none}.virtual-gallery:focus-visible{box-shadow:inset 0 0 0 3px #d9bd83}.gallery-canvas{position:absolute;inset:0}.gallery-canvas :deep(canvas){display:block;width:100%;height:100%}.gallery-loading{position:absolute;inset:0;display:grid;place-items:center;padding:30px;text-align:center;background:radial-gradient(circle,#33404b,#111923);color:#f4dfb4;font-size:17px}.gallery-hud{position:absolute;left:20px;right:20px;top:18px;display:flex;justify-content:space-between;align-items:flex-start;gap:15px;pointer-events:none}.gallery-hud span{padding:9px 13px;border:1px solid #e3c88b66;border-radius:8px;background:#0a1724ce;backdrop-filter:blur(8px);color:#f6e4c4;font-size:13px}.gallery-controls-hint{max-width:55%;text-align:right}.gallery-touch-controls{position:absolute;left:18px;right:18px;bottom:18px;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}.gallery-joystick{position:relative;width:108px;height:108px;border:1px solid #dfc18d9c;border-radius:50%;background:#102133ad;pointer-events:auto;touch-action:none}.gallery-joystick span{position:absolute;left:33px;top:33px;width:42px;height:42px;border-radius:50%;background:#e2c38d;box-shadow:0 3px 12px #0008;pointer-events:none}.gallery-turn{display:flex;gap:8px;pointer-events:auto}.gallery-turn button{width:48px;height:48px;border:1px solid #dfc18d9c;border-radius:9px;background:#102133e0;color:#f5dfb6;font-size:28px}.gallery-turn button:focus-visible{outline:2px solid #fff}
.gallery-hover-artwork { display: grid; gap: 3px; }
.gallery-hover-artwork strong { color: #f2d393; }
.gallery-hover-artwork small { font-size: .9em; }
@media(max-width:700px){.gallery-hud{left:12px;right:12px;top:12px;flex-direction:column;align-items:flex-start}.gallery-hud span{font-size:11px;padding:7px 9px}.gallery-controls-hint{max-width:85%;text-align:left}.gallery-touch-controls{bottom:14px;left:12px;right:12px}}
.virtual-gallery:fullscreen{width:100%;height:100%;min-height:0;border-radius:0}
.virtual-gallery.expanded{position:fixed;inset:0;z-index:2147483000;width:100%;height:100vh;height:100dvh;min-height:0;border-radius:0;overscroll-behavior:none}
:global(html:has(.virtual-gallery.expanded)){overflow:hidden;overscroll-behavior:none}
.virtual-gallery.expanded .gallery-fullscreen{top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right))}
.gallery-reticle{position:absolute;z-index:2;left:50%;top:50%;width:17px;height:17px;transform:translate(-50%,-50%);pointer-events:none}
.gallery-reticle::after{content:'';position:absolute;inset:6px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px #14243695}
.gallery-reticle.is-aimed::after{background:#ffd37e}
.gallery-hud{right:76px}
.gallery-fullscreen{position:absolute;right:20px;top:18px;z-index:2;display:grid;place-items:center;width:39px;height:39px;border:1px solid #e3c88b80;border-radius:8px;background:#0a1724e6;color:#f6e4c4;cursor:pointer}
.gallery-fullscreen:hover{background:#263b4c}.gallery-fullscreen:focus-visible{outline:2px solid #fff;outline-offset:2px}
.gallery-artwork-controls{position:absolute;z-index:1;top:0;left:0;display:flex;gap:5px;padding:5px;border:1px solid #dbbd817d;border-radius:9px;background:#0c1928f0;color:#f7e6c6;box-shadow:0 5px 18px #0006}
.gallery-artwork-controls button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #ab92637a;border-radius:6px;background:#253548;color:inherit;cursor:pointer}
.gallery-artwork-controls button:hover:not(:disabled){background:#3a4e64}.gallery-artwork-controls button:disabled{opacity:.48;cursor:default}.gallery-artwork-controls button:focus-visible{outline:2px solid #f6d89e;outline-offset:2px}
.gallery-artwork-controls button[aria-pressed='true']{background:#54462e;border-color:#e8c77f}
.gallery-artwork-lens:active{cursor:grabbing}
.gallery-artwork-lens{box-sizing:border-box;position:absolute;top:0;left:0;z-index:1;touch-action:none;cursor:grab;user-select:none;border:3px solid #f3d695;border-radius:50%;background-color:#15212d;background-repeat:no-repeat;box-shadow:0 6px 20px #000b}
@media(max-width:700px){.gallery-hud{right:63px}.gallery-fullscreen{right:12px;top:12px;width:36px;height:36px}}
</style>
