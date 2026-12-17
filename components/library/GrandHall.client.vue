<script setup lang="ts">
import BookFace from '~/components/library/BookFace.vue'
import * as THREE from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {Expand,Move,RotateCcw,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Landmark,X,DoorClosed,KeyRound} from 'lucide-vue-next'
import {libraryTopics,type LibraryBook} from '~/data/library/catalog'
import type {BookObject} from '~/utils/library/createRoom'
import {createBookPullout} from '~/utils/library/bookPullout'
import {createLibraryRoom,shelfBookMatrix} from '~/utils/library/createRoom'
import {randomShelfPlacements,libraryShelfEntries,shelfSection,shelfSectionPoint,shelfSlot,migrateLibraryShelfPlacement,type ShelfPlacements,SLOTS_PER_TOPIC} from '~/utils/library/shelfCatalog'
import type {ChamberAnchor,ChamberInscription,ChamberReflectionSource,createChamberScene} from '~/utils/library/chamberScene'
import {constrainPosition,EYE_HEIGHT,MAX_WALK_RADIUS,secretDoorPlacement,isWalkablePoint,findWalkPath,smoothJourneyProgress,walkJourneyDuration,CHAMBER_MIRROR_LAYER} from '~/utils/library/navigation'
import {entrancePuzzles,hiddenBookKey,hiddenHallKey,useChamberProgress} from '~/utils/library/chamberProgress'
const {library,toggleBook}=useProgress()
const {has,grant}=useChamberProgress()
const props=defineProps<{paused?:boolean;secretOpen?:boolean;doorUnlocked?:boolean;hasHiddenKey?:boolean;shelfKeyBookId?:string;books:readonly LibraryBook[]}>()
const keyFragmentAvailable=computed(()=>props.hasHiddenKey&&!props.doorUnlocked&&!has(hiddenHallKey)&&entrancePuzzles.every(id=>has('key:'+id)))
const showBiography=computed(()=>props.books.some(book=>book.topic==='biography'))
const initialView={x:0,z:5.2,pitch:.08}
const hallBackground=new THREE.Color('#c8c5ba'),mirrorBackground=new THREE.Color('#ffffff')
const emit=defineEmits<{ready:[];error:[];read:[id:string];listen:[id:string];door:[];legacy:[]}>()
const host=ref<HTMLElement>(),canvasHost=ref<HTMLElement>(),loading=ref(true),failed=ref(false),walking=ref(false),locked=ref(false),touring=ref(false)
const selectedBook=ref<LibraryBook|null>(null)
const revealingShelfKey=computed(()=>keyFragmentAvailable.value&&!!selectedBook.value&&selectedBook.value.id===props.shelfKeyBookId)
const pullouts=new Map<string,ReturnType<typeof createBookPullout>>()
let selectedCopy:string|undefined
const showingBack=ref(false)
const backTone=ref('')
function turnBook(){
 const book=selectedBook.value
 const copy=selectedCopy && pullouts.get(selectedCopy)
 if(!book || !copy)return
 showingBack.value=!showingBack.value
 backTone.value=copy.mesh.userData.bindingColor || book.color
 copy.setBack(showingBack.value)
}
const doorAimed=ref(false)
const gazeProgress=ref(0)
let doorLookStarted:number|undefined
let doorLastSeen:number|undefined
const keyFragmentAimed=ref(false)
const keyFragmentVisible=ref(false)
const atSecretDoor=ref(false)
const doorClosed=ref(false)
const secretDoorOpen=computed(()=>Boolean(props.doorUnlocked)&&!doorClosed.value)
const chamberPosition=ref<'hall'|'entering'|'inside'|'leaving'>('hall')
const passageTravelling=ref(false)
const chamberMoving=computed(()=>chamberPosition.value==='entering'||chamberPosition.value==='leaving'||passageTravelling.value)
const portalFade=ref<HTMLElement>()
const thresholdPoint=new THREE.Vector3()
const entryCamera=shallowRef<MediaStream>()
const cameraPermissionPending=ref(false),archiveOnEntry=ref(false)
let entryCameraRequest=0
const whiteRoomFullscreen=ref(false)
const nativeScreenVeil=ref(false)
const whiteRoomPresented=ref(false)
let nativeExitPending=false,nativeExitRequested=false,nativeEntryRequested=false
const afterScreenResize=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
function stopEntryCamera(){
 entryCameraRequest++
 cameraPermissionPending.value=false
 entryCamera.value?.getTracks().forEach(track=>track.stop())
 entryCamera.value=undefined
}
async function requestCameraAndEnter(){
 if(cameraPermissionPending.value)return
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){proceedIntoChamber();return}
 const request=++entryCameraRequest
 cameraPermissionPending.value=true
 let stream:MediaStream|undefined
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:640}},audio:false})
 }catch{/* Enter without a reflection if the camera is unavailable or permission is denied. */}
 if(request!==entryCameraRequest||disposed||document.hidden||!atSecretDoor.value||props.paused||props.secretOpen||!secretDoorOpen.value||chamberPosition.value!=='hall'){
  stream?.getTracks().forEach(track=>track.stop())
  if(request===entryCameraRequest)stopEntryCamera()
  return
 }
 cameraPermissionPending.value=false
 stream?.getVideoTracks().forEach(track=>{track.enabled=false})
 entryCamera.value=stream
 proceedIntoChamber()
}
function proceedIntoChamber(){
 archiveOnEntry.value=false
 nativeExitRequested=false
 nativeEntryRequested=false
 // Make the room UI available before the walk ends, without loading the camera model.
 void import('./ChamberWorld.client.vue').catch(()=>{})
 walkThroughDoor(false)
 if(chamberPosition.value==='hall')stopEntryCamera()
}
async function onWhiteRoomReady(){
 const element=host.value
 if(disposed||chamberPosition.value!=='inside'||archiveOnEntry.value||nativeEntryRequested)return
 nativeEntryRequested=true
 // Let the viewport settle before revealing the room. Phones use the fixed in-page layout
 // so the browser does not cover the reflection with its fullscreen exit instructions.
 await afterScreenResize()
 if(disposed||chamberPosition.value!=='inside')return
 if(!mobile.value&&element?.requestFullscreen&&document.fullscreenEnabled&&document.fullscreenElement!==element&&navigator.userActivation?.isActive!==false){
  try{await element.requestFullscreen({navigationUI:'hide'})}catch{}
 }
 await afterScreenResize()
 if(chamberPosition.value==='inside'&&!disposed){
  nativeScreenVeil.value=false
  whiteRoomPresented.value=true
 }
 else if(document.fullscreenElement===element)restoreDeviceScreen()
}
function restoreDeviceScreen(){
 if(nativeExitRequested||document.fullscreenElement!==host.value)return
 nativeExitRequested=true
 nativeExitPending=true
 nativeScreenVeil.value=true
 void document.exitFullscreen().then(afterScreenResize).catch(()=>{}).finally(()=>{
  nativeExitPending=false
  nativeScreenVeil.value=false
 })
}
const worldUI=ref<{open:(object:'passage')=>void}>()
const anchors=shallowRef<ChamberAnchor[]>([])
const inscription=shallowRef<ChamberInscription>()
const chamberReady=ref(false)
let world:ReturnType<typeof createChamberScene>|undefined
let worldLoading:Promise<void>|undefined
let openedPassage:boolean=false,openedLocks=0,orbSurge:boolean=false,inPassage=false
const viewingArchive=ref(false)
let projectAt=0
let mirrorTurn:{yaw:number;pitch:number}|undefined
function setChamberReflection(source:ChamberReflectionSource|null){
 world?.setReflection(source)
}
function faceArchive(){
 if(!world||chamberPosition.value!=='inside'||inPassage)return
 const view=world.front()
 const dx=view.x-camera.position.x,dz=view.z-camera.position.z
 const distance=Math.hypot(dx,dz)
 const target={yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(view.y-camera.position.y,distance)}
 lookAt=undefined
 if(motionPreference?.matches){yaw=target.yaw;pitch=target.pitch;return}
 mirrorTurn=target
}
function setArchive(value:boolean){
 viewingArchive.value=value
 if(chamberPosition.value==='inside'&&!inPassage)faceArchive()
}
function setPassage(value:boolean){openedPassage=value}
function setLocks(value:number){openedLocks=value}
function setSurge(value:boolean){orbSurge=value}

function loadChamber(){
 if(chamberReady.value)return Promise.resolve()
 const door=secretDoors[0]
 if(!door)return Promise.resolve()
 worldLoading??=import('~/utils/library/chamberScene').then(({createChamberScene})=>{
  if(disposed)return
  world=createChamberScene(door.chamber,mobile.value)
  chamberReady.value=true
 }).catch(()=>{worldLoading=undefined})
 return worldLoading
}
let motionPreference:MediaQueryList|undefined
let secretDoors:ReturnType<typeof createLibraryRoom>['secretDoors']=[]
let secretTargets:THREE.Mesh[]=[]
let keyFragment:THREE.Mesh|undefined
const hovered=ref<LibraryBook|null>(null),hoverPosition=ref({x:0,y:0})
const joystick=ref({x:0,y:0}),mobile=ref(false),tip=ref('')
const gazePoint=new THREE.Vector2(0,0)
const gazeHoldMs=1000
let gazeKey:string|undefined,gazeStarted=0,lastGaze=0,gazeBlocked:string|undefined
let environmentTarget:THREE.WebGLRenderTarget|undefined
let renderFrame:((time:number)=>void)|undefined
let renderer:THREE.WebGLRenderer|undefined,camera:THREE.PerspectiveCamera,scene:THREE.Scene,observer:ResizeObserver,intersection:IntersectionObserver
const raycaster=new THREE.Raycaster()
let clickTimer:ReturnType<typeof setTimeout>|undefined
let shelfHoldTimer:ReturnType<typeof setTimeout>|undefined
let destinationMarker:THREE.Mesh|undefined,markerUntil=0
let visible=true,disposed=false,last=0,yaw=0,pitch=initialView.pitch,targetHeight=EYE_HEIGHT,keys=new Set<string>(),lookAt:THREE.Vector3|undefined
let journey:{points:THREE.Vector3[];lengths:number[];total:number;started:number;elapsed:number;duration:number;height:number;onArrive?:()=>void}|undefined
const walkVelocity=new THREE.Vector2()
let hoverMesh:THREE.Object3D|undefined
const hoverTarget=new THREE.Vector3()
const movementTarget=new THREE.Vector2()
let shelfCovers:ReturnType<typeof createLibraryRoom>['covers']|undefined
let bookObjects:BookObject[]=[],pickableBooks:THREE.Object3D[]=[],hoverPoint:THREE.Vector2|undefined,lastHover=0
const placements=ref<ShelfPlacements>({})
let roomPlacements:ShelfPlacements={}
let shelfDrag:{mesh:THREE.InstancedMesh;id:string;topic:string;original:THREE.Matrix4;markers?:THREE.InstancedMesh;slots:number[];target:number|null;travel:number;activated:boolean}|undefined
let colliders:{x:number;z:number;r:number}[]=[],down:{x:number;y:number;id:number;travel:number;dragging:boolean}|undefined,joyId:number|undefined,joyOrigin={x:0,y:0},cleanup:(()=>void)[]=[]
function enter(){walking.value=true;targetHeight=EYE_HEIGHT;host.value?.focus({preventScroll:true})}
function reset(){if(chamberPosition.value!=='hall')return;atSecretDoor.value=false;gazeBlocked=undefined;gazeKey=undefined;hovered.value=null;closeBook();keys.clear();journey=undefined;walkVelocity.set(0,0);touring.value=false;walking.value=false;targetHeight=EYE_HEIGHT;camera?.position.set(initialView.x,EYE_HEIGHT,initialView.z);yaw=0;pitch=initialView.pitch;lookAt=undefined;joystick.value={x:0,y:0};document.exitPointerLock?.()}
function dome(){atSecretDoor.value=false;lookAt=undefined;journey=undefined;walkVelocity.set(0,0);touring.value=false;pitch=1.04;host.value?.focus({preventScroll:true})}
function beginJourney(x:number,z:number,onArrive?:()=>void){
 if(chamberPosition.value!=='hall')return false
 const start=constrainPosition(camera.position.x,camera.position.z)
 camera.position.x=start.x;camera.position.z=start.z
 const route=findWalkPath(start,{x,z},colliders)
 if(!route.length)return false
 atSecretDoor.value=false
 keys.clear();walkVelocity.set(0,0);walking.value=true;targetHeight=EYE_HEIGHT;lookAt=undefined
 startJourney(route,onArrive)
 return true
}
function startJourney(route:readonly {x:number;z:number}[],onArrive?:()=>void){
 const points=[camera.position.clone(),...route.map(p=>new THREE.Vector3(p.x,EYE_HEIGHT,p.z))],lengths:number[]=[]
 let total=0;for(let i=1;i<points.length;i++){const a=points[i-1]!,b=points[i]!;const length=Math.hypot(b.x-a.x,b.z-a.z);lengths.push(length);total+=length}
 journey={points,lengths,total,started:performance.now(),elapsed:0,duration:walkJourneyDuration(total),height:camera.position.y,onArrive}
 touring.value=true
}
function findSecretEntry(shelf:number){
 if(failed.value||!camera||!secretDoors.some(door=>door.shelf===shelf))return false
 if(chamberPosition.value!=='hall')return true
 const {radius,approachRadius,aimHeight}=secretDoorPlacement
 const viewWidth=secretDoorPlacement.width+.6
 const framingDistance=viewWidth/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect)
 const distanceFromCenter=Math.max(3.8,Math.min(approachRadius,radius-framingDistance))
 const approach=shelfSectionPoint(shelf,distanceFromCenter,distanceFromCenter/radius),target=shelfSectionPoint(shelf,radius)
 closeBook()
 const started=beginJourney(approach.x,approach.z,()=>{
  const dx=target.x-camera.position.x,dz=target.z-camera.position.z
  yaw=Math.atan2(-dx,-dz)
  pitch=Math.atan2(aimHeight-camera.position.y,Math.hypot(dx,dz))
  lookAt=undefined
 })
 if(started){
  atSecretDoor.value=true
  lookAt=new THREE.Vector3(target.x,aimHeight,target.z)
 }
 host.value?.focus({preventScroll:true})
 return started
}
function openSecretLock(){
 if(chamberPosition.value!=='hall'||props.secretOpen)return
 closeBook()
 clearInput()
 if(document.fullscreenElement===host.value)void document.exitFullscreen().catch(()=>{})
 if(document.pointerLockElement===renderer?.domElement)document.exitPointerLock()
 atSecretDoor.value=true
 if(!props.doorUnlocked){emit('door');return}
 if(doorClosed.value){doorClosed.value=false;return}
 void requestCameraAndEnter()
}
function toggleSecretDoor(){
 if(!props.doorUnlocked||chamberPosition.value!=='hall')return
 doorClosed.value=!doorClosed.value
 if(doorClosed.value)stopEntryCamera()
}
function leaveSecretRoom(){
 if(chamberPosition.value!=='inside')return
 stopEntryCamera()
 mirrorTurn=undefined
 setChamberReflection(null)
 if(!whiteRoomFullscreen.value&&document.fullscreenElement!==host.value)host.value?.scrollIntoView({behavior:'instant',block:'center'})
 walkThroughDoor(true)
}
function walkThroughDoor(leaving:boolean){
 const door=secretDoors[0]
 if(!door||failed.value||!props.doorUnlocked||chamberPosition.value!==(leaving?'inside':'hall'))return
 clearInput()
 const {radius,approachRadius,interiorRadius}=secretDoorPlacement
 const approach=shelfSectionPoint(door.shelf,approachRadius)
 const threshold=shelfSectionPoint(door.shelf,radius)
 const inside=shelfSectionPoint(door.shelf,interiorRadius)
 const heading=Math.atan2(approach.x-inside.x,approach.z-inside.z)+(leaving?Math.PI:0)
 const arrive=()=>{
  viewingArchive.value=!leaving&&archiveOnEntry.value
  yaw=heading;pitch=0;mirrorTurn=undefined
  whiteRoomPresented.value=false
  chamberPosition.value=leaving?'hall':'inside'
  atSecretDoor.value=leaving
  if(!leaving&&!archiveOnEntry.value){
   nativeScreenVeil.value=true
   whiteRoomFullscreen.value=true
  }else whiteRoomFullscreen.value=false
  if(leaving)restoreDeviceScreen()
  host.value?.focus({preventScroll:true})
 }
 const cross=()=>{
  lookAt=undefined
  const goal=leaving?approach:inside
  if(motionPreference?.matches){yaw=heading;pitch=0;camera.position.set(goal.x,EYE_HEIGHT,goal.z);arrive();return}
  mirrorTurn={yaw:heading,pitch:0}
  startJourney([threshold,goal],arrive)
 }
 if(leaving){
  chamberPosition.value='leaving'
  if(inPassage&&!motionPreference?.matches){
   inPassage=false
   startJourney(passageRoute().slice(0,-1).reverse(),cross)
  }else {inPassage=false;cross()}
  return
 }
 void loadChamber()
 if(!beginJourney(approach.x,approach.z,cross))return
 doorClosed.value=false
 chamberPosition.value='entering'
 if(motionPreference?.matches||Math.hypot(camera.position.x-approach.x,camera.position.z-approach.z)<.25){
  journey=undefined
  touring.value=false
  camera.position.set(approach.x,EYE_HEIGHT,approach.z)
  cross()
 }else lookAt=new THREE.Vector3(threshold.x,EYE_HEIGHT,threshold.z)
}
function enterArchive(){
 if(!camera||failed.value||!secretDoors.length)return false
 if(chamberPosition.value==='hall'){
  stopEntryCamera()
  archiveOnEntry.value=true
  walkThroughDoor(false)
 }
 return true
}
function passageRoute(){
 const chamber=secretDoors[0]!.chamber
 return [[0,-3.2],[1.2,-5.95],[1.15,-8.7],[0,-9.7],[0,-12.1]].map(([x,z])=>chamber.localToWorld(new THREE.Vector3(x,0,z)))
}
function explorePassage(){
 if(!openedPassage||chamberPosition.value!=='inside'||passageTravelling.value)return
 if(inPassage){worldUI.value?.open('passage');return}
 const route=passageRoute()
 clearInput()
 lookAt=route.at(-1)?.clone().setY(EYE_HEIGHT)
 const arrive=()=>{
  inPassage=true;passageTravelling.value=false;lookAt=undefined
  worldUI.value?.open('passage')
 }
 if(motionPreference?.matches){
  const goal=route.at(-1)!
  camera.position.set(goal.x,EYE_HEIGHT,goal.z)
  const before=route.at(-2)!
  yaw=Math.atan2(before.x-goal.x,before.z-goal.z);pitch=-.1
  arrive();return
 }
 passageTravelling.value=true
 startJourney(route.slice(1),arrive)
}
function visit(shelf:number){
 if(!camera)return
 // Frame the full height and width now that any row can contain a book.
 const width=shelfSection(shelf,showBiography.value).width
 const distance=Math.max(7.9,(width+.5)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect))
 const radius=Math.max(4,17.4-distance)
 const point=shelfSectionPoint(shelf,radius,radius/17.4,showBiography.value)
 const target=shelfSectionPoint(shelf,17.4,1,showBiography.value)
 if(beginJourney(point.x,point.z))lookAt=new THREE.Vector3(target.x,4.85,target.z)
 host.value?.focus({preventScroll:true})
}
function keyDown(e:KeyboardEvent){if(props.paused||chamberPosition.value!=='hall')return;if(e.code==='Escape'&&selectedBook.value){closeBook();return}if(!host.value?.contains(document.activeElement)&&!locked.value)return;const key=e.code;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)){e.preventDefault();atSecretDoor.value=false;if(!walking.value)enter();keys.add(key);journey=undefined;touring.value=false;lookAt=undefined}}
function focusBook(id:string){
 const mesh=pickableBooks.find(mesh=>mesh.userData.bookId===id) as THREE.InstancedMesh|undefined
 if(!mesh||chamberPosition.value!=='hall')return false
 const matrix=new THREE.Matrix4();mesh.getMatrixAt(0,matrix)
 const position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();matrix.decompose(position,rotation,scale)
 const goal=position.clone().addScaledVector(new THREE.Vector3(0,0,1).applyQuaternion(rotation),6.6)
 closeBook();const started=beginJourney(goal.x,goal.z,()=>toggleBookCopy({object:mesh,instanceId:0}));if(started)lookAt=position
 host.value?.focus({preventScroll:true})
 return started
}
watch(()=>props.paused,value=>{if(value){clearInput();renderer?.setAnimationLoop(null)}else if(renderFrame&&!disposed){last=performance.now();renderer?.setAnimationLoop(renderFrame)}})
watch(()=>props.doorUnlocked,unlocked=>{
 if(unlocked&&atSecretDoor.value)void nextTick(()=>host.value?.focus({preventScroll:true}))
})
function keyUp(e:KeyboardEvent){keys.delete(e.code)}
function clearInput(){clearTimeout(clickTimer);cancelShelfDrag();if(!chamberMoving.value){journey=undefined;touring.value=false}hovered.value=null;resetDoorHint();keyFragmentAimed.value=false;hoverPoint=undefined;walkVelocity.set(0,0);keys.clear();joystick.value={x:0,y:0};joyId=undefined;down=undefined;gazeKey=undefined;gazeProgress.value=0}
function clearShelfDrag(){
 clearTimeout(shelfHoldTimer);shelfHoldTimer=undefined
 if(!shelfDrag)return
 if(shelfDrag.markers){scene.remove(shelfDrag.markers);shelfDrag.markers.geometry.dispose();const material=shelfDrag.markers.material as THREE.MeshBasicMaterial;material.map?.dispose();material.dispose()}
 shelfDrag=undefined
}
function cancelShelfDrag(){
 if(!shelfDrag)return
 if(shelfDrag.activated){shelfDrag.mesh.setMatrixAt(0,shelfDrag.original);shelfDrag.mesh.instanceMatrix.needsUpdate=true;shelfDrag.mesh.computeBoundingSphere()}
 clearShelfDrag()
}
function activateShelfDrag(){
 if(!shelfDrag||shelfDrag.activated)return
 const {mesh,original}=shelfDrag
 const key=mesh.uuid+':0'
 const animation=pullouts.get(key)
 if(animation){animation.restore();pullouts.delete(key)}
 if(selectedCopy===key)closeBook()
 mesh.getMatrixAt(0,original)
 shelfDrag.activated=true
 clearTimeout(clickTimer)
 journey=undefined;touring.value=false;walkVelocity.set(0,0)
 showShelfTargets()
 tip.value=shelfDrag.markers?'Գիրքը քաշիր դեպի ոսկեգույն ազատ տեղը։':'Այս դարակում ազատ տեղ չկա։'
}
function showShelfTargets(){
 if(!shelfDrag||shelfDrag.markers)return
 const entries=libraryShelfEntries(props.books,roomPlacements),used=new Set(entries.filter(item=>item.book.topic===shelfDrag!.topic).map(item=>item.slot))
 const slots:number[]=[],matrices:THREE.Matrix4[]=[]
 for(let index=0;index<SLOTS_PER_TOPIC;index++){
  const slot=shelfSlot(shelfDrag.topic,index,showBiography.value);if(!slot||used.has(index))continue
  slots.push(index);matrices.push(shelfBookMatrix(slot))
 }
 if(!slots.length)return
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256
 const ctx=canvas.getContext('2d')!
 const glow=ctx.createLinearGradient(0,0,128,256);glow.addColorStop(0,'#f6d89533');glow.addColorStop(.5,'#d6a65016');glow.addColorStop(1,'#a56b2d44')
 ctx.fillStyle=glow;ctx.fillRect(8,7,112,242)
 ctx.strokeStyle='#ffe5a8';ctx.lineWidth=4;ctx.strokeRect(9,8,110,240)
 ctx.strokeStyle='#a97736';ctx.lineWidth=2;ctx.strokeRect(16,16,96,224)
 ctx.fillStyle='#ffe5a8';ctx.beginPath();ctx.moveTo(64,22);ctx.lineTo(71,32);ctx.lineTo(64,42);ctx.lineTo(57,32);ctx.closePath();ctx.fill()
 ctx.fillRect(45,226,38,2)
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4
 const markers=new THREE.InstancedMesh(new THREE.PlaneGeometry(.28,.78),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}),slots.length)
 matrices.forEach((matrix,index)=>{const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();matrix.decompose(p,q,s);p.addScaledVector(new THREE.Vector3(0,0,1).applyQuaternion(q),.34);markers.setMatrixAt(index,new THREE.Matrix4().compose(p,q,new THREE.Vector3(1,1,1)))})
 markers.instanceMatrix.needsUpdate=true;markers.computeBoundingSphere();markers.userData.shelfTargets=true;scene.add(markers)
 shelfDrag.slots=slots;shelfDrag.markers=markers
}
function pointerDown(e:PointerEvent){
 if(e.button!==0||down||chamberMoving.value)return
 if(mobile.value)gazeKey=undefined
 host.value?.focus({preventScroll:true});down={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0,dragging:false};renderer?.domElement.setPointerCapture(e.pointerId)
 if(chamberPosition.value==='inside')return
 const hit=pickBook(e.clientX,e.clientY),mesh=hit?.object
 if(!(mesh instanceof THREE.InstancedMesh))return
 const book=props.books.find(item=>item.id===mesh.userData.bookId);if(!book)return
 shelfDrag={mesh,id:book.id,topic:book.topic,original:new THREE.Matrix4(),slots:[],target:null,travel:0,activated:false}
 clearTimeout(shelfHoldTimer)
 shelfHoldTimer=setTimeout(()=>{if(down?.id===e.pointerId)activateShelfDrag()},350)
}
function pointerMove(e:PointerEvent){
 if(chamberMoving.value)return
 if(renderer&&!mobile.value){const rect=renderer.domElement.getBoundingClientRect();hoverPoint=locked.value?new THREE.Vector2(0,0):new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);hoverPosition.value={x:Math.max(12,Math.min(e.clientX-rect.left+18,rect.width-285)),y:Math.max(14,Math.min(e.clientY-rect.top+18,rect.height-170))}}
 if(!locked.value&&(!down||down.id!==e.pointerId))return
 const dx=locked.value?e.movementX:e.clientX-down!.x,dy=locked.value?e.movementY:e.clientY-down!.y
 if(shelfDrag&&mobile.value&&!shelfDrag.activated){
  if(Math.hypot(dx,dy)<6)return
  clearShelfDrag()
 }
 if(shelfDrag&&down){
  shelfDrag.travel+=Math.hypot(dx,dy);down.x=e.clientX;down.y=e.clientY
  if(shelfDrag.travel>=6&&renderer){
   activateShelfDrag()
   const rect=renderer.domElement.getBoundingClientRect(),point=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1)
   camera.updateMatrixWorld();scene.updateMatrixWorld();raycaster.setFromCamera(point,camera)
   const target=shelfDrag.markers?raycaster.intersectObject(shelfDrag.markers,false)[0]:undefined
   shelfDrag.target=target?.instanceId===undefined?null:shelfDrag.slots[target.instanceId]??null
   const matrix=shelfDrag.target===null?shelfDrag.original:shelfBookMatrix(shelfSlot(shelfDrag.topic,shelfDrag.target,showBiography.value)!)
   if(shelfDrag.target!==null){const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();matrix.decompose(p,q,s);p.addScaledVector(new THREE.Vector3(0,0,1).applyQuaternion(q),.42);matrix.compose(p,q,s)}
   shelfDrag.mesh.setMatrixAt(0,matrix);shelfDrag.mesh.instanceMatrix.needsUpdate=true;shelfDrag.mesh.computeBoundingSphere()
   renderer.domElement.style.cursor=shelfDrag.target===null?'grabbing':'copy'
  }
  return
 }
 if(down){
  down.travel+=Math.hypot(dx,dy);down.x=e.clientX;down.y=e.clientY
  if(!down.dragging){if(down.travel<6)return;down.dragging=true;journey=undefined;touring.value=false;walkVelocity.set(0,0)}
 }
 atSecretDoor.value=false
 mirrorTurn=undefined
 const inChamber=chamberPosition.value==='inside'
 yaw-=dx*.003;pitch=THREE.MathUtils.clamp(pitch-dy*.0025,inChamber?-1.54:-1.15,inChamber?1.54:1.4);lookAt=undefined
}
function pointerUp(event:PointerEvent){
 if(shelfDrag){
  const drag=shelfDrag
  clearTimeout(shelfHoldTimer);shelfHoldTimer=undefined
  if(drag.travel>=6){
   const target=drag.target
   if(target!==null){
    drag.mesh.setMatrixAt(0,shelfBookMatrix(shelfSlot(drag.topic,target,showBiography.value)!))
    roomPlacements[drag.id]=target
    placements.value={...placements.value,[drag.id]:target}
    try{window.localStorage.setItem('factum-library-placements-v2',JSON.stringify(placements.value))}catch{}
    tip.value='Գիրքը տեղափոխվեց ազատ դարակ։'
   }else{drag.mesh.setMatrixAt(0,drag.original);tip.value='Գիրքը դիր ոսկեգույն ազատ տեղում։'}
   drag.mesh.instanceMatrix.needsUpdate=true;drag.mesh.computeBoundingSphere()
   clearShelfDrag();down=undefined;return
  }
  clearShelfDrag()
  if(drag.activated){down=undefined;tip.value='';return}
 }
 const click=down&&down.id===event.pointerId&&down.travel<6&&event.button===0
 down=undefined
 if(click&&chamberPosition.value==='hall'){
  clearTimeout(clickTimer)
  const hit=pickHallTarget(event.clientX,event.clientY)
  if(hit&&props.doorUnlocked&&isSecretDoor(hit.object)){openSecretLock();return}
  if(hit)clickTimer=setTimeout(()=>{
   if(hit.object===keyFragment)collectKeyFragment()
   else if(isSecretDoor(hit.object))openSecretLock()
   else toggleBookCopy(hit)
  },240)
 }
}
function approachPoint(clientX:number,clientY:number){
 if(!renderer||!camera||chamberPosition.value!=='hall')return
 const rect=renderer.domElement.getBoundingClientRect(),point=locked.value?new THREE.Vector2(0,0):new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1)
 camera.updateMatrixWorld();scene.updateMatrixWorld();raycaster.setFromCamera(point,camera)
 const hit=raycaster.intersectObjects(scene.children,true).find(hit=>hit.object instanceof THREE.Mesh&&hit.object.visible&&hit.object!==destinationMarker)
 if(!hit)return
 const radius=Math.hypot(hit.point.x,hit.point.z),goal=hit.point.clone()
 if(radius>MAX_WALK_RADIUS)goal.multiplyScalar((MAX_WALK_RADIUS-1e-6)/radius)
 if(!isWalkablePoint(goal.x,goal.z,colliders)){
  const toward=camera.position.clone().sub(hit.point);toward.y=0;toward.normalize()
  let found=false
  for(let distance=.5;distance<=4;distance+=.25){const candidate=goal.clone().addScaledVector(toward,distance);if(isWalkablePoint(candidate.x,candidate.z,colliders)){goal.copy(candidate);found=true;break}}
  if(!found){tip.value='Այս հատվածին անցանելի մոտեցում չկա։';return}
 }
 closeBook();if(!beginJourney(goal.x,goal.z)){tip.value='Այստեղ անցանելի ճանապարհ չկա։ Ընտրիր մեկ այլ կետ։';return}
 tip.value=''
 if(destinationMarker){
  destinationMarker.position.set(goal.x,.035,goal.z)
  destinationMarker.visible=true
  markerUntil=performance.now()+850
 }
}
function closeBook(){
 showingBack.value=false
 if(selectedCopy)pullouts.get(selectedCopy)?.setOpen(false)
 keyFragmentVisible.value=false
 if(keyFragment)keyFragment.visible=false
 selectedCopy=undefined;selectedBook.value=null
}
function pickHallTarget(clientX:number,clientY:number){
 if(!renderer||!camera)return undefined
 const rect=renderer.domElement.getBoundingClientRect(),point=locked.value?new THREE.Vector2(0,0):new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1)
 camera.updateMatrixWorld();scene.updateMatrixWorld();raycaster.setFromCamera(point,camera)
 return raycastHallTarget()
}
function pickBook(clientX:number,clientY:number){
 const hit=pickHallTarget(clientX,clientY)
 return hit&&(hit.object===keyFragment||isSecretDoor(hit.object))?undefined:hit
}
function isSecretDoor(object:THREE.Object3D){
 return secretDoors.some(door=>door.target===object)
}
function raycastHallTarget(){
 const door=raycaster.intersectObjects(secretTargets,false)[0]
 const book=raycaster.intersectObjects(pickableBooks,false)[0]
 const target=door&&(!book||door.distance<book.distance)?door:book
 const fragment=keyFragment?.visible&&keyFragmentAvailable.value?raycaster.intersectObject(keyFragment,false)[0]:undefined
 if(fragment&&(!target||fragment.distance<target.distance))return fragment
 return target
}
function collectKeyFragment(){
 if(chamberPosition.value!=='hall'||!keyFragmentVisible.value||!keyFragmentAvailable.value||!grant(hiddenHallKey))return
 keyFragmentVisible.value=false
 if(keyFragment)keyFragment.visible=false
 keyFragmentAimed.value=false
 tip.value=has(hiddenBookKey)?'Երկու կեսերն էլ գտար։ Վերադարձիր գաղտնի դռան մոտ։':'Գտար չորրորդ բանալու մի կեսը։'
}
function bookCopyKey(hit:Pick<THREE.Intersection,'object'|'instanceId'>){
 return hit.object.uuid+':'+(hit.instanceId??'single')
}
function resetDoorHint(){
 doorAimed.value=false
 doorLookStarted=undefined
 doorLastSeen=undefined
}
function updateDoorHint(onDoor:boolean,time:number){
 if(onDoor){
  doorLookStarted??=time
  doorLastSeen=time
  if(time-doorLookStarted>=120)doorAimed.value=true
 }else{
  doorLookStarted=undefined
  if(doorLastSeen!==undefined&&time-doorLastSeen>=220)resetDoorHint()
 }
}
function updateGaze(time:number){
 if(props.secretOpen||(selectedBook.value&&!keyFragmentVisible.value)||journey||joyId!==undefined||shelfDrag?.activated){
  hovered.value=null
  resetDoorHint()
  keyFragmentAimed.value=false
  gazeKey=undefined
  gazeProgress.value=0
  return
 }
 if(time-lastGaze<65)return
 lastGaze=time
 raycaster.setFromCamera(gazePoint,camera)
 const hit=raycastHallTarget()
 const key=hit?bookCopyKey(hit):undefined
 if(gazeBlocked!==key)gazeBlocked=undefined
 hoverMesh=hit?.object
 const book=hit?props.books.find(book=>book.id===hit.object.userData.bookId):undefined
 hovered.value=book??null
 const onDoor=Boolean(hit&&isSecretDoor(hit.object))
 if(book)resetDoorHint()
 else updateDoorHint(onDoor,time)
 const onFragment=Boolean(hit&&hit.object===keyFragment)
 keyFragmentAimed.value=onFragment
 if(selectedBook.value&&!onFragment){hovered.value=null;gazeKey=undefined;gazeProgress.value=0;return}
 if(!hit||!key||onDoor||(!book&&!onFragment)||gazeBlocked===key||down||keys.size||walkVelocity.lengthSq()>.004){
  gazeKey=undefined
  gazeProgress.value=0
  return
 }
 if(gazeKey!==key){gazeKey=key;gazeStarted=time}
 const elapsed=time-gazeStarted
 gazeProgress.value=Math.min(1,elapsed/gazeHoldMs)
 if(elapsed>=gazeHoldMs+160){
  gazeProgress.value=0
  if(onFragment)collectKeyFragment()
  else toggleBookCopy(hit)
 }
}
function toggleBookCopy(hit:Pick<THREE.Intersection,'object'|'instanceId'>){
 const mesh=hit.object as THREE.Mesh,book=props.books.find(book=>book.id===mesh.userData.bookId)
 if(!book)return
 const key=bookCopyKey(hit)
 if(selectedCopy===key){closeBook();return}
 closeBook();journey=undefined;touring.value=false;keys.clear();walkVelocity.set(0,0)
 shelfCovers?.select(mesh,book)
 let animation=pullouts.get(key)
 if(!animation){
  // Remove the temporary hover offset before capturing the book's exact resting pose.
  const featured=bookObjects.find(item=>item.mesh===mesh)
  if(featured){mesh.position.copy(featured.rest);mesh.updateMatrix()}
  const shelfClearance=keyFragmentAvailable.value&&book.id===props.shelfKeyBookId ? .62 : 0
  animation=createBookPullout(mesh,hit.instanceId,shelfClearance)
  pullouts.set(key,animation)
 }
 if(keyFragmentAvailable.value&&book.id===props.shelfKeyBookId&&keyFragment){
  keyFragment.position.set(0,0,-.49).applyMatrix4(animation.restMatrix)
  keyFragment.quaternion.setFromRotationMatrix(new THREE.Matrix4().extractRotation(animation.restMatrix))
  keyFragment.rotateZ(Math.PI/2)
  keyFragment.updateMatrixWorld()
 }
 animation.setOpen(true);selectedCopy=key;selectedBook.value=book;hovered.value=null;hoverPoint=undefined
 if(mobile.value){gazeBlocked=key;gazeKey=undefined}
 if(document.pointerLockElement===renderer?.domElement)document.exitPointerLock()
}
function joystickDown(e:PointerEvent){e.preventDefault();if(joyId!==undefined)return;atSecretDoor.value=false;enter();journey=undefined;walkVelocity.set(0,0);lookAt=undefined;touring.value=false;joyId=e.pointerId;const rect=(e.currentTarget as HTMLElement).getBoundingClientRect();joyOrigin={x:rect.left+rect.width/2,y:rect.top+rect.height/2};(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);joystickMove(e)}
function joystickMove(e:PointerEvent){if(e.pointerId!==joyId)return;let x=(e.clientX-joyOrigin.x)/32,y=(e.clientY-joyOrigin.y)/32;const length=Math.hypot(x,y);if(length>1){x/=length;y/=length}joystick.value={x,y}}
function joystickUp(e:PointerEvent){if(e.pointerId===joyId){joystick.value={x:0,y:0};joyId=undefined}}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await host.value?.requestFullscreen()}catch{tip.value='Ամբողջ էկրանով դիտումը այս սարքում հասանելի չէ։'}}
function safeMove(dx:number,dz:number){
 const old=camera.position.clone(),next=constrainPosition(old.x+dx,old.z+dz)
 for(const obstacle of colliders){const x=next.x-obstacle.x,z=next.z-obstacle.z,len=Math.hypot(x,z),radius=obstacle.r+.3;if(len<radius){next.x=obstacle.x+(x/(len||1))*radius;next.z=obstacle.z+(z/(len||1))*radius}}
 camera.position.x=next.x;camera.position.z=next.z
}
onMounted(async()=>{
 motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)')
 mobile.value=window.matchMedia('(pointer: coarse)').matches
 try{
  const saved=window.localStorage.getItem('factum-library-placements-v2')
  const stored=JSON.parse(saved??window.localStorage.getItem('factum-library-placements')??'{}')
  if(stored&&typeof stored==='object'&&!Array.isArray(stored)){
   const topics=new Map(props.books.map(book=>[book.id,book.topic]))
   placements.value=Object.fromEntries(Object.entries(stored).flatMap(([id,slot])=>{
    const topic=topics.get(id)
    if(!topic||!Number.isInteger(slot))return []
    const next=saved===null?migrateLibraryShelfPlacement(topic,Number(slot)):Number(slot)
    return next!==null&&shelfSlot(topic,next,showBiography.value)?[[id,next]]:[]
   })) as ShelfPlacements
   if(saved===null)window.localStorage.setItem('factum-library-placements-v2',JSON.stringify(placements.value))
  }
 }catch{}
 try{
  // A slow font must not prevent the 3D room from opening.
  await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1500))]);if(disposed||!canvasHost.value)return
  renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
  canvasHost.value.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Իրական եռաչափ գրադարանի սրահ')
  scene=new THREE.Scene();scene.background=hallBackground;scene.fog=new THREE.Fog('#c8c5ba',42,90)
  // A small, locally generated environment adds soft reflections without an HDR download.
  const environment=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer)
  try{environmentTarget=pmrem.fromScene(environment,.06,.1,100,{size:256});scene.environment=environmentTarget.texture;scene.environmentIntensity=.38}finally{environment.dispose();pmrem.dispose()}
  camera=new THREE.PerspectiveCamera(70,1,.12,80);camera.position.set(initialView.x,EYE_HEIGHT,initialView.z);camera.rotation.order='YXZ'
  roomPlacements=randomShelfPlacements(props.books,placements.value)
  const room=createLibraryRoom(scene,mobile.value,props.books,roomPlacements);secretDoors=room.secretDoors;secretTargets=secretDoors.map(door=>door.target);for(const texture of room.textures)texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),mobile.value?4:8);colliders=room.colliders;bookObjects=room.selectable;pickableBooks=[...room.selectable.map(book=>book.mesh),...room.stackMeshes]
  shelfCovers=room.covers;cleanup.push(room.covers.dispose)
  keyFragment=room.keyFragment
  destinationMarker=new THREE.Mesh(new THREE.RingGeometry(.28,.4,32),new THREE.MeshBasicMaterial({color:'#ffe0a0',transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}))
  destinationMarker.rotation.x=-Math.PI/2;destinationMarker.visible=false;scene.add(destinationMarker)
  const resize=()=>{if(!canvasHost.value||!renderer)return;const {width,height}=canvasHost.value.getBoundingClientRect();if(!width||!height)return;const ratio=Math.min(devicePixelRatio||1,mobile.value?1.6:2,Math.sqrt((mobile.value?1_250_000:4_000_000)/(width*height)));if(Math.abs(renderer.getPixelRatio()-ratio)>.01)renderer.setPixelRatio(ratio);renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix()};observer=new ResizeObserver(resize);observer.observe(canvasHost.value);resize()
  intersection=new IntersectionObserver(([entry])=>{visible=Boolean(entry?.isIntersecting);if(!visible)clearInput()});intersection.observe(canvasHost.value)
  const listen=(target:EventTarget,event:string,handler:EventListener)=>{target.addEventListener(event,handler);cleanup.push(()=>target.removeEventListener(event,handler))}
  listen(window,'keydown',keyDown as EventListener);listen(window,'keyup',keyUp as EventListener);listen(window,'blur',clearInput)
  listen(document,'visibilitychange',()=>{if(document.hidden){clearInput();stopEntryCamera()}})
  listen(window,'pagehide',stopEntryCamera)
  listen(document,'pointerlockchange',()=>{locked.value=document.pointerLockElement===renderer?.domElement;if(!locked.value)clearInput()})
  listen(renderer.domElement,'pointerdown',pointerDown as EventListener);listen(renderer.domElement,'pointermove',pointerMove as EventListener);listen(renderer.domElement,'pointerup',pointerUp as EventListener);listen(renderer.domElement,'pointercancel',()=>{cancelShelfDrag();down=undefined});listen(renderer.domElement,'lostpointercapture',()=>{cancelShelfDrag();down=undefined});listen(renderer.domElement,'pointerleave',()=>{if(mobile.value)return;hovered.value=null;resetDoorHint();keyFragmentAimed.value=false;hoverPoint=undefined});listen(renderer.domElement,'contextmenu',e=>e.preventDefault())
  listen(renderer.domElement,'dblclick',((event:MouseEvent)=>{event.preventDefault();clearTimeout(clickTimer);approachPoint(event.clientX,event.clientY)}) as EventListener)
  listen(renderer.domElement,'webglcontextlost',e=>{e.preventDefault();failed.value=true;clearInput();emit('error')})
  renderFrame=time=>{
   const moving=Boolean(journey||down||lookAt||mirrorTurn||keys.size||joyId!==undefined||pullouts.size||walkVelocity.lengthSq()>.001)
   const reflecting=chamberPosition.value==='inside'&&entryCamera.value&&!viewingArchive.value
   if(disposed||props.paused||document.hidden||!visible||time-last<(moving||reflecting?(mobile.value?32:16):50))return
   const frameElapsed=time-last
   const dt=Math.min(frameElapsed/1000,.05);last=time
   if(journey&&!nativeExitPending){
    journey.elapsed=chamberMoving.value?journey.elapsed+Math.min(frameElapsed,110):time-journey.started
    const progress=Math.min(1,journey.elapsed/journey.duration),distance=smoothJourneyProgress(progress)*journey.total
    let travelled=0,index=0;while(index<journey.lengths.length-1&&travelled+journey.lengths[index]!<distance){travelled+=journey.lengths[index]!;index++}
    const segment=journey.lengths[index]!
    const t=segment?Math.min(1,(distance-travelled)/segment):1
    camera.position.lerpVectors(journey.points[index]!,journey.points[index+1]!,t);camera.position.y=THREE.MathUtils.lerp(journey.height,EYE_HEIGHT,smoothJourneyProgress(progress))
    if(progress>=1){const onArrive=journey.onArrive;journey=undefined;touring.value=false;onArrive?.()}
   }
   let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-joystick.value.y
   let side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joystick.value.x
   const len=Math.max(1,Math.hypot(forward,side));forward/=len;side/=len
   movementTarget.set(-Math.sin(yaw)*forward+Math.cos(yaw)*side,-Math.cos(yaw)*forward-Math.sin(yaw)*side).multiplyScalar(4.8)
   walkVelocity.lerp(movementTarget,1-Math.exp(-dt*((forward||side)?2.6:8)))
   if(!journey&&walkVelocity.lengthSq()>.0001)safeMove(walkVelocity.x*dt,walkVelocity.y*dt)
   if(!journey)camera.position.y=THREE.MathUtils.lerp(camera.position.y,targetHeight,1-Math.exp(-dt*4))
   if(lookAt){const dx=lookAt.x-camera.position.x,dz=lookAt.z-camera.position.z,distance=Math.hypot(dx,dz);if(distance<.35){lookAt=undefined}else{const targetYaw=Math.atan2(-dx,-dz),dy=Math.atan2(lookAt.y-camera.position.y,distance);yaw+=Math.atan2(Math.sin(targetYaw-yaw),Math.cos(targetYaw-yaw))*(1-Math.exp(-dt*3));pitch=THREE.MathUtils.lerp(pitch,dy,1-Math.exp(-dt*3))}}
   if(destinationMarker?.visible){const remaining=(markerUntil-time)/850;destinationMarker.visible=remaining>0;(destinationMarker.material as THREE.MeshBasicMaterial).opacity=Math.max(0,remaining)*.8}
   if(mirrorTurn){
    const angle=Math.atan2(Math.sin(mirrorTurn.yaw-yaw),Math.cos(mirrorTurn.yaw-yaw))
    const easing=1-Math.exp(-dt*8)
    if(Math.abs(angle)+Math.abs(mirrorTurn.pitch-pitch)<.012){
     yaw=mirrorTurn.yaw;pitch=mirrorTurn.pitch;mirrorTurn=undefined
    }else{
     yaw+=angle*easing;pitch=THREE.MathUtils.lerp(pitch,mirrorTurn.pitch,easing)
    }
   }
   const chamberZoom=chamberPosition.value==='inside'&&!inPassage
    ?Math.min(1,Math.max(.67,camera.aspect/.94)):1
   if(camera.zoom!==chamberZoom){camera.zoom=chamberZoom;camera.updateProjectionMatrix()}
   camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()
   if(mobile.value&&chamberPosition.value==='hall')updateGaze(time)
   else if(!mobile.value&&chamberPosition.value==='hall'&&hoverPoint&&time-lastHover>75&&!down){
    lastHover=time;raycaster.setFromCamera(hoverPoint,camera)
    const hit=raycastHallTarget()
    const book=hit?props.books.find(book=>book.id===hit.object.userData.bookId):undefined
    hoverMesh=hit?.object;hovered.value=book||null;doorAimed.value=Boolean(hit&&isSecretDoor(hit.object));keyFragmentAimed.value=Boolean(hit&&hit.object===keyFragment);if(renderer)renderer.domElement.style.cursor=doorAimed.value||keyFragmentAimed.value?'pointer':'grab'
   }
   const crossing=chamberPosition.value==='entering'||chamberPosition.value==='leaving'
   const depth=crossing&&secretDoors[0]?secretDoors[0].chamber.worldToLocal(thresholdPoint.copy(camera.position)).z:0
   const enteringWhiteRoom=chamberPosition.value==='entering'&&!archiveOnEntry.value
   if(chamberPosition.value==='leaving'&&!archiveOnEntry.value){
    whiteRoomFullscreen.value=depth<-.18
    if(chamberPosition.value==='leaving'&&depth>=-.18)restoreDeviceScreen()
   }
   if(portalFade.value){
    const fade=crossing&&!motionPreference?.matches
     ?(enteringWhiteRoom?1:THREE.MathUtils.smoothstep(depth,-3,-.8))
      *(1-THREE.MathUtils.smoothstep(depth,enteringWhiteRoom?-.8:.36,3.3)):0
    portalFade.value.style.opacity=String(fade)
   }
   const insideWhiteRoom=chamberPosition.value==='inside'&&!viewingArchive.value&&!inPassage&&!passageTravelling.value
    ||enteringWhiteRoom&&depth<=-.8
    ||chamberPosition.value==='leaving'&&!archiveOnEntry.value&&depth<-.18
   const mirrorMode=insideWhiteRoom
   camera.layers.set(mirrorMode?CHAMBER_MIRROR_LAYER:0)
   scene.background=mirrorMode?mirrorBackground:hallBackground
   const archiveMode=archiveOnEntry.value&&chamberPosition.value!=='hall'
   if(world){
    world.setMode(mirrorMode?'white':archiveMode?'archive':'hidden')
    if(archiveMode)world.animate(time,dt,Boolean(motionPreference?.matches),openedPassage,openedLocks,orbSurge)
    if(chamberPosition.value==='inside'&&time-projectAt>55){
     projectAt=time
     if(insideWhiteRoom){
      const nextInscription=world.projectInscription(camera)
      if(nextInscription?.x!==inscription.value?.x||nextInscription?.y!==inscription.value?.y||nextInscription?.width!==inscription.value?.width)inscription.value=nextInscription
     }
     const next=inPassage||!viewingArchive.value?[]:world.project(camera,openedPassage)
     if(next.length!==anchors.value.length||next.some((item,i)=>item.id!==anchors.value[i]?.id||item.x!==anchors.value[i]?.x||item.y!==anchors.value[i]?.y))anchors.value=next
    }
   }
   const hoverEase=1-Math.exp(-dt*10)
   for(const book of bookObjects){if(pullouts.has(book.mesh.uuid+':single'))continue;const active=book.mesh===hoverMesh&&book.id===hovered.value?.id;hoverTarget.copy(book.rest).addScaledVector(book.normal,active?.3:0);book.mesh.position.lerp(hoverTarget,hoverEase)}
   for(const [key,animation] of pullouts){if(!animation.update(dt))pullouts.delete(key)}
   keyFragmentVisible.value=revealingShelfKey.value&&chamberPosition.value==='hall'
    &&Boolean(selectedCopy&&pullouts.get(selectedCopy)?.fullyOpen)
   if(keyFragment)keyFragment.visible=keyFragmentVisible.value
   for(const door of secretDoors){
    door.archiveShell.visible=archiveMode
    door.doorwayLight.visible=secretDoorOpen.value&&!mirrorMode&&chamberPosition.value!=='inside'
    for(const {hinge,openAngle} of door.hinges){
     const angle=secretDoorOpen.value?openAngle:0
     hinge.rotation.y=motionPreference?.matches?angle:THREE.MathUtils.lerp(hinge.rotation.y,angle,hoverEase)
    }
   }
   renderer?.render(scene,camera)
  }
  renderer.setAnimationLoop(props.paused?null:renderFrame)
  loading.value=false;emit('ready')
 }catch(error){console.error('Library room initialization failed',error);failed.value=true;loading.value=false;emit('error')}
})
onUnmounted(()=>{
 stopEntryCamera()
 disposed=true;setChamberReflection(null);clearTimeout(clickTimer);clearShelfDrag();pullouts.forEach(animation=>animation.restore());pullouts.clear();clearInput();if(document.pointerLockElement===renderer?.domElement)document.exitPointerLock();cleanup.forEach(fn=>fn());observer?.disconnect();intersection?.disconnect();renderer?.setAnimationLoop(null)
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>()
 scene?.traverse(object=>{if(object instanceof THREE.Mesh||object instanceof THREE.Points||object instanceof THREE.Sprite){if(!(object instanceof THREE.Sprite))geometries.add(object.geometry);for(const material of Array.isArray(object.material)?object.material:[object.material]){materials.add(material);for(const value of Object.values(material))if(value instanceof THREE.Texture)textures.add(value)}}})
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());environmentTarget?.dispose();renderer?.dispose();renderer?.domElement.remove()
})
defineExpose({visit,reset,focusBook,findSecretEntry,leaveSecretRoom,enterArchive})
</script>
<template>
 <div ref="host" class="grand-hall" :class="{'white-room-fullscreen':whiteRoomFullscreen}" tabindex="0" :aria-label="mobile?'Վիրտուալ գրադարան․ գիրքը ընտրելու համար կենտրոնի կետը պահիր դրա վրա մեկ վայրկյան':'Վիրտուալ գրադարան․ WASD կամ սլաքներով քայլիր, մկնիկը քաշելով նայիր շուրջդ, մկնիկը կազմի վրա պահելով ճանաչիր գիրքը'" :aria-describedby="doorUnlocked&&atSecretDoor&&chamberPosition==='hall'?'door-camera-details':undefined" @keydown.enter.self.prevent="doorUnlocked&&atSecretDoor&&openSecretLock()">
  <div ref="canvasHost" class="hall-canvas"/>
  <div class="device-screen-veil" :class="{'is-visible':nativeScreenVeil,'covers-page':nativeScreenVeil&&chamberPosition==='inside'}" aria-hidden="true"/>
  <div ref="portalFade" class="portal-fade" aria-hidden="true"/>
  <div v-if="archiveOnEntry&&(chamberMoving||chamberPosition==='inside'&&viewingArchive)" class="chamber-shadows" :class="{'crossing':chamberMoving}" aria-hidden="true"/>
  <SiteLoader v-if="loading" label="Բացվում է գրադարանը…" />
  <div v-if="failed" class="hall-loading"><Landmark :size="36"/><strong>3D սրահը չհաջողվեց բացել</strong><span>Փորձիր թարմացնել էջը կամ միացնել բրաուզերի գրաֆիկական արագացումը։</span></div>
  <template v-if="!loading&&!failed">
   <div v-show="chamberPosition!=='inside'||viewingArchive" class="hall-badge"><i/>{{chamberPosition==='inside'?'ԳՐՔԵՐԻ ԳԱՂՏՆԻ ՍԵՆՅԱԿ':'COGNITIO · ԳՐԱԴԱՐԱՆԻ ՄԵԾ ՍՐԱՀ'}}<span v-if="chamberPosition!=='inside'">ՍՐԱՀ 01</span></div>
   <div v-if="atSecretDoor&&!selectedBook&&chamberPosition==='hall'" class="hall-buttons hall-door-action">
    <button v-if="!doorUnlocked" type="button" class="enter-button" @click="openSecretLock"><DoorClosed :size="17" aria-hidden="true"/>Բացել փականը</button>
    <button v-else type="button" @click="toggleSecretDoor"><DoorClosed :size="17" aria-hidden="true"/>{{secretDoorOpen?'Փակել դուռը':'Բացել դուռը'}}</button>
   </div>
   <span v-if="doorUnlocked&&atSecretDoor&&chamberPosition==='hall'" id="door-camera-details" class="sr-only">{{secretDoorOpen?'Մտնելու համար սեղմիր Enter կամ ընտրիր սպիտակ լույսը։ Տեսախցիկը կմիանա թույլտվության դեպքում։ Պատկերը կմնա Ձեր սարքում և չի պահպանվի։':'Դուռը բացելու համար սեղմիր Enter։'}}</span>
   <LazyLibraryChamberWorld v-if="chamberPosition==='inside'" v-show="!passageTravelling&&(archiveOnEntry||whiteRoomPresented)" ref="worldUI" :anchors="anchors" :inscription="inscription" :fallback="!chamberReady" :mobile="mobile" :camera-stream="entryCamera" :intro-ready="whiteRoomPresented" :archive-on-entry="archiveOnEntry" @leave="leaveSecretRoom" @reveal="setPassage" @locks="setLocks" @surge="setSurge" @explore="explorePassage" @legacy="emit('legacy')" @reflection="setChamberReflection" @camera-stop="stopEntryCamera" @room-ready="onWhiteRoomReady" @archive="setArchive"/>
   <div v-if="chamberPosition==='hall'" class="hall-top-actions">
    <template v-if="revealingShelfKey">
     <button v-if="keyFragmentVisible" type="button" class="shelf-key-button" aria-label="Վերցնել բանալու կեսը" title="Վերցնել բանալու կեսը" @click="collectKeyFragment"><KeyRound :size="17" aria-hidden="true"/></button>
     <button type="button" aria-label="Գիրքը դնել դարակում" title="Գիրքը դնել դարակում" @click="closeBook"><X :size="18" aria-hidden="true"/></button>
    </template>
    <template v-else>
     <button type="button" aria-label="Սկզբնական տեսք" title="Սկզբնական տեսք" @click="reset"><RotateCcw :size="17"/></button>
     <button type="button" aria-label="Ամբողջ էկրանով" title="Ամբողջ էկրանով" @click="fullscreen"><Expand :size="17"/></button>
    </template>
   </div>
   <aside v-if="selectedBook&&!revealingShelfKey" class="selected-book-panel" :style="{'--book-accent':selectedBook.color}" aria-label="Դարակից ընտրված գիրքը">
    <header class="book-panel-heading">
     <span>COGNITIO · ԳՐԱԴԱՐԱՆ</span>
     <div class="book-panel-heading-actions">
      <button type="button" class="return-book" aria-label="Գիրքը դնել դարակում և փակել պատուհանը" @click="closeBook"><X :size="18"/></button>
     </div>
    </header>
    <div class="book-panel-summary">
     <button type="button" class="turn-book" :aria-pressed="showingBack" aria-label="Շրջել գիրքը" @click="turnBook">
      <span class="book-cover-frame" :class="{ 'back-visible': showingBack }">
       <BookFace :src="selectedBook.cover" :alt="selectedBook.title"/>
       <span class="plain-back" :style="{backgroundColor:backTone}"></span>
      </span>
      <span class="turn-label"><RotateCcw :size="14" aria-hidden="true"/>{{ showingBack ? 'Դիմերեսը' : 'Շրջել գիրքը' }}</span>
     </button>
     <div class="book-panel-title"><small>{{libraryTopics.find(topic=>topic.id===selectedBook?.topic)?.short}}</small><h2>{{selectedBook.title}}</h2><p>{{selectedBook.author}}</p><span class="book-language">Հայերեն</span></div></div>
    <p class="book-panel-description">{{selectedBook.description}}</p>
    <LibraryBookActions panel :book="selectedBook" :saved="library.includes(selectedBook.id)"
      @read="emit('read',selectedBook.id)" @listen="emit('listen',selectedBook.id)" @save="toggleBook(selectedBook.id)"/>
    <button type="button" class="book-return-action" @click="closeBook"><ArrowLeft :size="16" aria-hidden="true"/>Գիրքը դնել դարակում</button>
   </aside>
   <aside v-if="hovered&&!selectedBook" class="book-hover" :class="{'book-hover-touch':mobile}" :style="mobile?undefined:{left:`${hoverPosition.x}px`,top:`${hoverPosition.y}px`}"><BookFace :src="hovered.cover" :alt="hovered.title"/><div><small>{{libraryTopics.find(topic=>topic.id===hovered?.topic)?.short}}</small><strong>{{hovered.title}}</strong><span>{{hovered.author}}</span></div></aside>
   <aside v-if="doorAimed&&!selectedBook" class="book-hover door-hover" :class="{'book-hover-touch':mobile}" :style="mobile?undefined:{left:`${hoverPosition.x}px`,top:`${hoverPosition.y}px`}"><DoorClosed :size="19"/><strong>Ուզո՞ւմ եք տեսնել հրաշք։ Փորձեք բացել դուռը։</strong></aside>
   <aside v-if="keyFragmentAimed&&keyFragmentVisible" class="book-hover door-hover" :class="{'book-hover-touch':mobile}" :style="mobile?undefined:{left:`${hoverPosition.x}px`,top:`${hoverPosition.y}px`}"><KeyRound :size="19"/><strong>Բանալու կես</strong></aside>
   <div v-if="chamberPosition==='hall'&&(locked||(mobile&&(!selectedBook||keyFragmentVisible)))" class="hall-crosshair" :class="{'hall-crosshair-touch':mobile,'is-aimed':mobile&&(hovered||doorAimed||keyFragmentAimed)}" aria-hidden="true"><AimProgressRing v-if="mobile&&gazeProgress>0" :progress="gazeProgress"/></div>
   <div v-if="chamberPosition==='hall'" class="hall-bottom"><div class="hall-instructions"><Move :size="15"/><span>{{mobile?'Նշակետը պահիր գրքի վրա 1 վրկ · Քաշելով՝ նայել · Լծակով՝ քայլել':locked?'Քլիք՝ ընտրել գիրքը · WASD՝ քայլել · Esc՝ ազատել մկնիկը':'Քլիք՝ ընտրել գիրքը · WASD՝ քայլել · Քաշելով՝ նայել'}}</span></div></div>
   <div v-if="mobile&&chamberPosition==='hall'" class="touch-joystick" role="group" aria-label="Քայլելու touch joystick" @pointerdown="joystickDown" @pointermove="joystickMove" @pointerup="joystickUp" @pointercancel="joystickUp" @lostpointercapture="joystickUp"><ArrowUp class="joy-up" :size="13"/><ArrowDown class="joy-down" :size="13"/><ArrowLeft class="joy-left" :size="13"/><ArrowRight class="joy-right" :size="13"/><span :style="{transform:`translate(${joystick.x*28}px,${joystick.y*28}px)`}"/></div>
   <span v-if="touring" class="tour-status" :class="{'chamber-exit-status':chamberPosition==='leaving'}" role="status">{{chamberPosition==='entering'?'Անցնում ենք դռնով…':chamberPosition==='leaving'?'Վերադառնում ենք սրահ…':passageTravelling?'Բացվում է անցումը…':'Մոտենում ենք նշված կետին…'}}</span><p v-if="tip&&chamberPosition==='hall'" class="hall-tip" role="status">{{tip}}</p>
  </template>
 </div>
</template>
<style scoped>
.grand-hall.white-room-fullscreen{position:fixed;inset:0;width:100%;height:100%;min-height:0;z-index:2147483000;background:#fff}
:global(body:has(.white-room-fullscreen)){overflow:hidden}
:global(body:has(.device-screen-veil.covers-page)::after){content:'';position:fixed;inset:0;background:#fff;z-index:2147483647}
:global(body:has(.white-room-fullscreen,.device-screen-veil.is-visible) .factum-header){visibility:hidden;pointer-events:none}
.grand-hall:fullscreen{width:100%;min-height:0}
.device-screen-veil{position:fixed;inset:0;z-index:2147483001;background:#fff;opacity:0;pointer-events:none;transition:opacity .46s ease-out}
.device-screen-veil.is-visible{opacity:1;pointer-events:auto;transition-duration:0s}
@media(prefers-reduced-motion:reduce){.device-screen-veil{transition:none}}
.portal-fade{position:absolute;inset:0;z-index:3;opacity:0;background:#fff;pointer-events:none}
.chamber-shadows{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 45px 13px #2b1a1030;z-index:1}
.chamber-shadows.crossing{animation:threshold-shade 1s ease-out both}
@keyframes threshold-shade{0%{background:#10091344}70%{background:#0f091833}100%{background:transparent}}
@media(prefers-reduced-motion:reduce){.chamber-shadows.crossing{animation:none}}

.door-hover{align-items:center;width:max-content;max-width:calc(100% - 28px);color:#f1d6a0}
.door-hover>svg{flex-shrink:0}
.door-hover.book-hover-touch{backdrop-filter:none;background:#061421}
.hall-door-action{position:absolute;right:clamp(13px,3vw,25px);top:76px;z-index:4;max-width:calc(100% - 26px);flex-wrap:wrap;justify-content:flex-end}
.hall-door-action button{min-height:44px}

.tour-status.chamber-exit-status{top:auto;left:auto;right:clamp(13px,3vw,25px);bottom:22px}
.hall-crosshair.hall-crosshair-touch{z-index:3;width:6px;height:6px;transform:translate(-50%,-50%);box-shadow:0 0 0 1px #172329c0,0 1px 4px #000}
.hall-crosshair.hall-crosshair-touch.is-aimed{background:#ffd37e}
.book-hover.book-hover-touch{left:50%;top:calc(50% + 18px);transform:translateX(-50%);width:min(232px,calc(100% - 28px));padding:9px;gap:9px}
.book-hover.book-hover-touch>img{width:36px;height:54px}
.selected-book-panel{position:absolute;z-index:5;right:22px;top:76px;width:min(390px,calc(100% - 32px));max-height:calc(100% - 100px);overflow:auto;padding:22px;border:1px solid #bca16b66;background:radial-gradient(ellipse at 100% 0,#b99b5c16,transparent 65%),linear-gradient(145deg,#17283bf5,#091626fa);backdrop-filter:blur(22px);border-radius:20px;box-shadow:0 24px 70px #0008,inset 0 1px #f5ddaa12;color:#eee3cf;font-family:'Noto Sans Armenian',sans-serif;animation:book-panel-enter .25s ease-out}
.book-panel-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:17px;margin-bottom:21px;border-bottom:1px solid #c4a56826}.book-panel-heading>span{font-size:9px;letter-spacing:1.8px;color:#bca576}.return-book{display:grid;place-items:center;width:32px;height:32px;border:1px solid #bca16b30;border-radius:50%;background:#ffffff04;color:#b8c4cd;transition:background .2s,color .2s}.return-book:hover{background:#ffffff0d;color:#f1d7a3}
.book-panel-summary{display:flex;flex-wrap:wrap;justify-content:center;gap:21px;align-items:center}.book-cover-frame{display:grid;place-items:center;flex-shrink:0;width:100px;height:145px;padding:0;overflow:hidden;background:linear-gradient(135deg,#d5b27312,#020b1466);border:1px solid #c8ad7426;border-radius:9px}.book-cover-frame .book-face{width:100%;height:100%;filter:drop-shadow(4px 7px 5px #0008)}.book-panel-title{min-width:0}.book-panel-title small{font-size:10px;color:#c5a86f}.book-panel-title h2{font-size:21px;font-weight:500;line-height:1.5;margin:9px 0 8px;color:#f1e5ca}.book-panel-title p{font-size:12px;color:#acbdcc;line-height:1.8}.book-language{display:inline-block;margin-top:12px;padding:4px 9px;border:1px solid #b89c5f30;border-radius:20px;color:#c6b58f;font-size:9px}
.book-panel-description{margin:21px 0 23px;font-size:12px;line-height:1.95;color:#aebdca}.book-return-action{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:42px;margin-top:16px;padding:9px 14px;border:1px solid #bca16b80;border-radius:10px;background:#bca16b16;color:#f0d49c;font-size:12px;font-weight:650;cursor:pointer;transition:background .2s,border-color .2s}.book-return-action:hover{border-color:#e4c78f;background:#bca16b30}.selected-book-panel button:focus-visible{outline:2px solid #f1d6a0;outline-offset:3px}
@keyframes book-panel-enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}@media(max-width:600px){.selected-book-panel{right:10px;top:62px;width:calc(100% - 20px);max-height:calc(100% - 80px);padding:18px;border-radius:16px}.book-cover-frame{width:85px;height:125px}.book-panel-title h2{font-size:19px}.book-panel-summary{gap:16px}}@media(prefers-reduced-motion:reduce){.selected-book-panel{animation:none}}


.book-hover{position:absolute;z-index:4;display:flex;gap:12px;width:270px;padding:13px;border:1px solid #dfc38d88;background:#0d1b29f0;backdrop-filter:blur(15px);border-radius:12px;pointer-events:none;box-shadow:0 12px 35px #0007;color:#eee1c5}.book-hover>.book-face{width:55px;height:82px;background:#19212a;border-radius:3px}.book-hover>div{display:flex;flex-direction:column;gap:6px;min-width:0}.book-hover small{font-size:8px;color:#bda26f}.book-hover strong{font-size:12px;line-height:1.6}.book-hover span{font-size:10px;color:#b0c1c8;line-height:1.5}.book-hover em{font-size:8px;font-style:normal;color:#869ba7}

.grand-hall{position:relative;width:100%;height:100%;min-height:580px;background:#1c2023;outline:none;overflow:hidden;isolation:isolate}.grand-hall:focus-visible{box-shadow:inset 0 0 0 2px #d2b77e}.hall-canvas{position:absolute;inset:0;touch-action:none}.hall-canvas :deep(canvas){display:block;width:100%;height:100%}.hall-loading{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;background:radial-gradient(ellipse at 50% 30%,#384044,#111b26 70%);color:#dfc594;font-size:12px;text-align:center;padding:25px}.hall-loading i{width:90px;height:2px;background:linear-gradient(90deg,transparent,#d7bc87,transparent);animation:loading-pulse 1.8s ease-in-out infinite}.hall-loading strong{font-size:20px}.hall-badge{position:absolute;top:24px;left:25px;display:flex;align-items:center;gap:10px;padding:11px 15px;border:1px solid #fff1c832;background:#0b1924bb;border-radius:24px;backdrop-filter:blur(12px);font-size:9px;letter-spacing:1.5px;color:#ead9b3;pointer-events:none}.hall-badge>i{width:5px;height:5px;border-radius:50%;background:#d8c28f;box-shadow:0 0 9px #d8c28f}.hall-badge>span{border-left:1px solid #ffffff2a;padding-left:12px;font-size:8px;color:#b9c7c6}.hall-top-actions{position:absolute;right:20px;top:22px;display:flex;gap:8px}.hall-top-actions button{display:grid;place-items:center;width:36px;height:36px;border:1px solid #ffffff36;background:#0b1924b8;border-radius:50%;color:#eddfc2;backdrop-filter:blur(8px)}.hall-bottom{position:absolute;bottom:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:30px 25px 22px;background:linear-gradient(transparent,#091522e8);pointer-events:none}.hall-instructions{display:flex;align-items:center;gap:10px;font-size:10px;color:#f2e8d0;text-shadow:0 1px 4px #000}.hall-buttons{display:flex;gap:9px;pointer-events:auto}.hall-buttons button{display:flex;align-items:center;gap:8px;padding:12px 17px;background:#0d1c28be;border:1px solid #d5be8a70;border-radius:9px;color:#f1dfb9;font-size:11px;backdrop-filter:blur(8px)}.hall-buttons .enter-button{background:linear-gradient(130deg,#e8d1a5,#c5a36b);color:#152334;border-color:#ebd2a4}.hall-crosshair{position:absolute;left:50%;top:50%;width:5px;height:5px;background:#fff8da;border-radius:50%;box-shadow:0 0 3px #000;pointer-events:none}.tour-status{position:absolute;top:78px;left:27px;padding:9px 13px;color:#fff3d1;background:#0b1924b8;border-radius:8px;font-size:10px;pointer-events:none}.hall-tip{position:absolute;bottom:88px;left:25px;font-size:11px;color:#fff1d0;background:#152333d9;padding:9px;border-radius:8px}.touch-joystick{position:absolute;left:22px;bottom:105px;width:98px;height:98px;border:1px solid #eedab566;border-radius:50%;background:#0b19243d;backdrop-filter:blur(4px);touch-action:none;user-select:none}.touch-joystick>span{position:absolute;left:28px;top:28px;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#ead6ad,#ac8858);border:1px solid #fff3d599;box-shadow:0 4px 14px #0005;pointer-events:none}.touch-joystick>svg{position:absolute;color:#e8d7ad88;pointer-events:none}.joy-up{left:42px;top:6px}.joy-down{left:42px;bottom:6px}.joy-left{top:42px;left:6px}.joy-right{top:42px;right:6px}.grand-hall:fullscreen{height:100vh}.hall-top-actions button:focus-visible,.hall-buttons button:focus-visible{outline:2px solid #f1d6a0;outline-offset:3px}@keyframes loading-pulse{50%{opacity:.25;transform:scaleX(.6)}}@media(max-width:700px){.grand-hall{min-height:580px}.hall-badge{left:13px;top:16px;letter-spacing:.5px;font-size:7px;padding:10px}.hall-badge>span{display:none}.hall-top-actions{right:12px;top:13px}.hall-bottom{flex-direction:column-reverse;align-items:flex-end;padding:30px 13px 16px}.hall-instructions{font-size:8px;max-width:100%;line-height:1.8}.hall-buttons button{font-size:10px;padding:10px 12px}.hall-tip{left:12px;right:12px;bottom:78px;font-size:9px}.tour-status{top:64px;left:13px}}@media(prefers-reduced-motion:reduce){.hall-loading i{animation:none}}

/* A firm cover and narrow spine, with the image filling the board. */
.book-cover-frame{position:relative;overflow:hidden;border:0;border-radius:5px;background:#142231;box-shadow:8px 14px 22px #000a,inset -2px 0 #ffffff22}
.book-cover-frame .book-face{display:block;border-radius:0 2px 2px 0;filter:none}
/* Keep whole words beside the cover when they fit, otherwise use the full row. */
.book-panel-description,.book-hover>div{overflow-wrap:anywhere}
.book-panel-title{align-self:stretch;flex:1 1 min-content;overflow-wrap:break-word;padding:10px 12px;border:1px solid #ffffff19;border-radius:9px;background:#061421}
.book-panel-title small{color:#c8d5df;font-weight:650}
.book-panel-title h2{font-weight:800;color:#fff;line-height:1.5;text-shadow:0 1px 2px #000}
.book-panel-title p{font-size:13px;font-weight:650;color:#f1f5f8}
.book-hover{background:#061421f7}
.book-hover strong{font-weight:800;color:#fff;text-shadow:0 1px 2px #000}
.book-hover span{font-weight:650;color:#f1f5f8}
.book-panel-heading-actions{display:flex;flex:none;gap:8px}
.hall-top-actions .shelf-key-button{color:#e8cc8c}

/* The page block and rear board sit behind the full front board. */
.book-panel-summary .book-cover-frame{
 overflow:visible;isolation:isolate;background:none;border-radius:3px 2px 2px 3px;
 box-shadow:6px 6px 0 -1px #634025,9px 11px 10px -5px #02040cce,5px 14px 23px -9px #000d;
}
.book-panel-summary .book-cover-frame::before{
 content:'';position:absolute;pointer-events:none;inset:3px -4px -4px 4px;z-index:-1;
 border-radius:2px 3px 3px 1px;
 background:linear-gradient(90deg,#26170680,transparent 12%,transparent 96%,#37231936),
 repeating-linear-gradient(0deg,#decdb2 0 1px,#f6edd7 1px 2px,#b29d7f 2px 3px);
 box-shadow:inset -1px 0 #fffad7,inset -2px 0 #8c785e,inset -3px 0 #eedfc6;
}
.book-panel-summary .book-cover-frame .book-face{border-radius:3px 2px 2px 3px;box-shadow:1px 2px 3px #0007}

.turn-book{display:grid;justify-items:center;gap:10px;padding:0;border:0;background:transparent;cursor:pointer;perspective:640px}
.turn-book:focus-visible{outline:2px solid #f3ce8a;outline-offset:5px;border-radius:5px}
.turn-label{display:flex;align-items:center;gap:5px;min-height:24px;color:#e2c58e;font-size:11px}
.turn-book:hover .turn-label{color:#ffedcb}
.book-panel-summary .turn-book .book-cover-frame{transform-style:preserve-3d;isolation:auto;overflow:visible;transform:rotateY(0)}
.turn-book .book-cover-frame .book-face,.turn-book .plain-back{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.turn-book .plain-back{transform:rotateY(180deg);border-radius:2px 3px 3px 2px;box-shadow:inset 1px 1px 1px #ffffff22,inset -1px -1px 1px #140d0633}
.book-panel-summary .turn-book .book-cover-frame.back-visible{transform:rotateY(180deg)}
@media(prefers-reduced-motion:no-preference){.turn-book .book-cover-frame{transition:transform .45s ease}}
</style>
