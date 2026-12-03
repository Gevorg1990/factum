import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {CHAMBER_MIRROR_LAYER} from './navigation'
export const chamberObjects=['journal','hourglass','orb','chest','moon','star','sun'] as const
export type ChamberObject=(typeof chamberObjects)[number]
export type ChamberAnchor={id:ChamberObject;x:number;y:number}
export type ChamberAction='journal'|'hourglass'|'orb'|'chest'|'passage'|'awards'|'relic'
export function createChamberScene(parent:T.Group,mobile:boolean){
 const world=new T.Group()
 world.visible=false
 parent.add(world)
 const anchors=new Map<ChamberObject,T.Vector3>()
 const mat=(color:string,roughness=.8,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const timber=mat('#2b1916'),leather=mat('#421d22'),parchment=mat('#c4a377'),brass=mat('#b18742',.35,.66),obsidian=mat('#182329'),rug=mat('#432127')
 const glow=new T.MeshBasicMaterial({color:'#ffc36d'}),opal=new T.MeshBasicMaterial({color:'#91dfd4',transparent:true,opacity:.32})
 const glass=new T.MeshBasicMaterial({color:'#f1cc9a',transparent:true,opacity:.18,depthWrite:false})
 const sand=mat('#c79755')
 function mesh(group:T.Group,geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number){
  const item=new T.Mesh(geometry,material);item.position.set(x,y,z);group.add(item);return item
 }
 function box(group:T.Group,material:T.Material,x:number,y:number,z:number,width:number,height:number,depth:number){
  return mesh(group,new T.BoxGeometry(width,height,depth),material,x,y,z)
 }
 function pedestal(x:number,z:number){
  box(world,timber,x,1,z,1.14,2,1.05);box(world,brass,x,2,z,1.26,.1,1.18)
  box(world,brass,x,.16,z,1.19,.12,1.09)
 }
 function anchor(id:ChamberObject,x:number,y:number,z:number){anchors.set(id,new T.Vector3(x,y,z))}
 box(world,rug,0,.052,-5.7,4.5,.02,8.4)
 for(const x of [-2.12,2.12])box(world,brass,x,.068,-5.7,.045,.01,8.1)
 for(const z of [-9.76,-1.64])box(world,brass,0,.068,z,4.25,.01,.045)
 // The objects form a semicircle around the lectern.
 box(world,timber,0,1.05,-6.7,.32,2.1,.65)
 box(world,timber,0,.18,-6.7,1.55,.24,.96)
 const lectern=new T.Group();lectern.position.set(0,2.16,-6.7);lectern.rotation.x=.23;world.add(lectern)
 box(lectern,timber,0,0,0,1.66,.12,1.1)
 box(lectern,leather,0,.12,0,1.15,.15,.81)
 box(lectern,parchment,0,.19,-.005,1.06,.11,.73)
 box(lectern,leather,0,.253,0,1.15,.045,.81)
 box(lectern,brass,0,.278,.01,.57,.012,.04)
 for(const x of [-.47,.47])for(const z of [-.31,.31])box(lectern,brass,x,.28,z,.12,.022,.11)
 anchor('journal',0,2.75,-6.7)

 pedestal(-2,-7.75)
 for(const y of [2.12,3.64])mesh(world,new T.CylinderGeometry(.44,.44,.13,20),brass,-2,y,-7.75)
 for(const x of [-2.36,-1.64])for(const z of [-8.06,-7.44])box(world,brass,x,2.88,z,.039,1.44,.039)
 mesh(world,new T.LatheGeometry([new T.Vector2(.37,0),new T.Vector2(.36,.23),new T.Vector2(.07,.66),new T.Vector2(.055,.73),new T.Vector2(.07,.8),new T.Vector2(.36,1.23),new T.Vector2(.37,1.43)],20),glass,-2,2.17,-7.75)
 const topSand=mesh(world,new T.CylinderGeometry(.27,.1,.31,12),sand,-2,3.2,-7.75)
 const bottomSand=mesh(world,new T.ConeGeometry(.28,.28,12),sand,-2,2.34,-7.75)
 const fallingSand=new T.InstancedMesh(new T.SphereGeometry(.018,5,4),sand,14)
 world.add(fallingSand);anchor('hourglass',-2,3.81,-7.75)

 pedestal(2,-7.55)
 mesh(world,new T.TorusGeometry(.39,.032,8,28),brass,2,2.18,-7.55).rotation.x=Math.PI/2
 mesh(world,new T.SphereGeometry(.56,24,16),opal,2,2.85,-7.55)
 const orbCore=mesh(world,new T.SphereGeometry(.18,16,10),new T.MeshBasicMaterial({color:'#b5ffdf',transparent:true,opacity:.65}),2,2.85,-7.55)
 const orbRing=mesh(world,new T.TorusGeometry(.62,.022,8,34),brass,2,2.85,-7.55)
 orbRing.rotation.set(.57,-.33,.3)
 anchor('orb',2,3.52,-7.55)

 const chest=new T.Group();chest.position.set(2.82,.14,-7.68);world.add(chest)
 box(chest,leather,0,.43,0,1.7,.85,1.1)
 const lid=new T.Group();lid.position.set(0,.86,-.53);chest.add(lid)
 box(lid,timber,0,.11,.53,1.79,.26,1.16)
 for(const x of [-.66,.66]){box(chest,brass,x,.43,.56,.1,.86,.055);box(lid,brass,x,.25,.53,.11,.033,1.14)}
 const locks:T.Mesh[]=[]
 for(let i=0;i<7;i++)locks.push(box(chest,brass,(i-3)*.19,.58,.583,.1,.14,.065))
 anchor('chest',2.82,1.58,-7.68)

 const reflectionFrames=new T.Group();reflectionFrames.visible=false;parent.add(reflectionFrames)
 const mirrorSurfaces:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[]
 const mobileMirrors:{sprite:T.Sprite;span:number}[]=[]
 const viewDirection=new T.Vector3(),toMirror=new T.Vector3(),mirrorPosition=new T.Vector3()
 let cameraImage:T.CanvasTexture|undefined
 let activeMobileMirror:T.Sprite|undefined
 function mirror(x:number,y:number,z:number,width:number,height:number,rx=0,ry=0){
  if(mobile){
   const sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false}))
   sprite.position.set(x,y,z)
   sprite.layers.set(CHAMBER_MIRROR_LAYER)
   sprite.visible=false
   reflectionFrames.add(sprite)
   mobileMirrors.push({sprite,span:Math.min(width,height)})
   return
  }
  const panel=new T.Group();panel.position.set(x,y,z);panel.rotation.set(rx,ry,0);reflectionFrames.add(panel)
  const glass=new T.MeshBasicMaterial({color:'#ffffff',side:T.FrontSide,toneMapped:false,fog:false})
  const geometry=new T.PlaneGeometry(width,height)
  const surface=new T.Mesh(geometry,glass)
  surface.layers.set(CHAMBER_MIRROR_LAYER)
  panel.add(surface);mirrorSurfaces.push(surface)
 }
 const floorHeight=.107,ceilingHeight=7.19,midHeight=(floorHeight+ceilingHeight)/2
 const width=7.1,depth=10.38,wallHeight=ceilingHeight-floorHeight
 const centerZ=-.39-depth/2
 const seam=.012
 mirror(0,midHeight,-.39-depth,width+seam,wallHeight+seam)
 mirror(0,midHeight,-.39,width+seam,wallHeight+seam,0,Math.PI)
 for(const side of [-1,1]){
  mirror(side*width/2,midHeight,centerZ,depth+seam,wallHeight+seam,0,-side*Math.PI/2)
 }
 mirror(0,ceilingHeight,centerZ,width+seam,depth+seam,Math.PI/2)
 mirror(0,floorHeight,centerZ,width+seam,depth+seam,-Math.PI/2)
 function setReflection(canvas:HTMLCanvasElement|null){
  if(canvas&&cameraImage?.image===canvas){cameraImage.needsUpdate=true;return}
  cameraImage?.dispose()
  cameraImage=undefined
  activeMobileMirror=undefined
  if(canvas){
   cameraImage=new T.CanvasTexture(canvas)
   cameraImage.colorSpace=T.SRGBColorSpace
   if(mobile){
    cameraImage.generateMipmaps=false
    cameraImage.minFilter=T.LinearFilter
   }
   cameraImage.repeat.x=-1
   cameraImage.offset.x=1
  }
  for(const surface of mirrorSurfaces){
   const {width,height}=surface.geometry.parameters
   const videoAspect=canvas?.width&&canvas.height?canvas.width/canvas.height:width/height
   // Fit the entire reflection. The texture has white edges that extend into the margin.
   const fitX=Math.max(1,width/(height*videoAspect))
   const fitY=Math.max(1,videoAspect*height/width)
   const uv=surface.geometry.attributes.uv!
   for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(i%2-.5)*fitX,.5+((i<2?1:0)-.5)*fitY)
   uv.needsUpdate=true
   surface.material.map=cameraImage??null
   surface.material.needsUpdate=true
  }
  for(const {sprite} of mobileMirrors){
   sprite.visible=false
   sprite.material.map=cameraImage??null
   sprite.material.needsUpdate=true
  }
 }
 function updateReflectionView(camera:T.PerspectiveCamera){
  if(!cameraImage||!mobileMirrors.length)return
  const {width,height}=cameraImage.image as HTMLCanvasElement
  camera.getWorldDirection(viewDirection)
  const viewHeightScale=2*Math.tan(T.MathUtils.degToRad(camera.fov/2))/camera.zoom
  let bestScore=0
  let best:{sprite:T.Sprite;span:number;depth:number;alignment:number}|undefined
  for(const {sprite,span} of mobileMirrors){
   sprite.visible=false
   toMirror.copy(sprite.getWorldPosition(mirrorPosition)).sub(camera.position)
   const depth=toMirror.dot(viewDirection)
   if(depth<=.1)continue
   const alignment=depth/toMirror.length()
   if(alignment<=.65)continue
   // Use one reflection at a time and keep it steady near equal viewing angles.
   const score=alignment+(sprite===activeMobileMirror ? .025 : 0)
   if(score>bestScore){
    bestScore=score
    best={sprite,span,depth,alignment}
   }
  }
  activeMobileMirror=best?.sprite
  if(!best)return
  const {sprite,span,depth,alignment}=best
  const viewHeight=depth*viewHeightScale
  const size=Math.min(span/Math.max(width,height),viewHeight*.92/height,viewHeight*camera.aspect*.92/width)
  sprite.scale.set(width*size,height*size,1)
  sprite.material.opacity=T.MathUtils.smoothstep(alignment,.65,.85)
  sprite.visible=true
 }
 function setMode(mode:'hidden'|'white'|'archive'){
  reflectionFrames.visible=mode==='white'
  world.visible=mode==='archive'
 }
 function front(){return parent.localToWorld(new T.Vector3(0,3.8,-.39-depth))}

 const sealPanel=new T.Group();sealPanel.position.set(0,0,-10.34);world.add(sealPanel)
 box(sealPanel,obsidian,0,2.86,0,2.66,5.72,.31)
 for(const x of [-1.31,1.31])box(sealPanel,brass,x,2.87,.24,.08,5.65,.075)
 for(const [i,id] of (['sun','moon','star'] as const).entries()){
  const x=(i-1)*.75
  mesh(sealPanel,new T.TorusGeometry(.19,.023,8,20),brass,x,4.16,.43)
  anchor(id,x,4.16,-9.88)
 }
 const recess=new T.Group();recess.position.z=-12.65;world.add(recess)
 box(recess,obsidian,0,2.65,-.88,2.3,5.3,.22)
 for(const x of [-1.16,1.16])box(recess,timber,x,2.65,.28,.15,5.3,2.4)
 box(recess,rug,0,.018,.57,2.35,.08,3.2)
 box(recess,timber,0,5.43,.58,2.35,.2,3.2)
 mesh(recess,new T.IcosahedronGeometry(.59,1),glow,0,2.55,-.4)
 box(recess,brass,0,.91,-.4,1.1,1.8,.75)

 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=64;shadeCanvas.height=64
 const shadeBrush=shadeCanvas.getContext('2d')
 if(shadeBrush){
  const color=shadeBrush.createRadialGradient(32,32,4,32,32,31)
  color.addColorStop(0,'#0b060ddd');color.addColorStop(1,'#0b060d00')
  shadeBrush.fillStyle=color;shadeBrush.fillRect(0,0,64,64)
  const shadowMap=new T.CanvasTexture(shadeCanvas)
  const shadow=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.68})
  for(const [x,y,z,width,length] of [[0,.077,-6.7,2.6,2.1],[-2,.078,-7.75,1.84,1.65],[2,.077,-7.55,1.85,1.7],[2.82,.076,-7.68,2.17,1.62]]){
   mesh(world,new T.PlaneGeometry(width,length),shadow,x!,y!,z!).rotation.x=-Math.PI/2
  }
 }
 const ceilingLight=new T.MeshBasicMaterial({color:'#fff0d0',toneMapped:false})
 for(const x of [-2.71,2.71]){
  box(world,ceilingLight,x,7.14,-4.75,.09,.035,8.35)
  box(world,brass,x,7.18,-4.75,.21,.043,8.47)
 }
 const warmLight=new T.PointLight('#fff0d8',86,14,2)
 warmLight.position.set(0,6.45,-4.5);world.add(warmLight)
 const candlelight=new T.PointLight('#ffbd7b',28,8,2)
 candlelight.position.set(0,3.55,-7.9);world.add(candlelight)
 const flames:T.Mesh[]=[]
 for(const [x,z] of [[-1.2,-6.9],[1.22,-6.9],[-3.22,-10],[3.24,-10]]){
  const y=x!>3||x!< -3?2.7:2.35
  mesh(world,new T.CylinderGeometry(.064,.074,.32,10),parchment,x!,y,z!)
  mesh(world,new T.CylinderGeometry(.14,.13,.04,12),brass,x!,y-.175,z!)
  flames.push(mesh(world,new T.SphereGeometry(.084,9,8),glow,x!,y+.24,z!))
 }

 function particles(count:number,color:string,size:number,position:(i:number)=>[number,number,number]){
  const values=new Float32Array(count*3)
  for(let i=0;i<count;i++)values.set(position(i),i*3)
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(values,3))
  const material=new T.PointsMaterial({color,size,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending})
  return new T.Points(geometry,material)
 }
 const dust=particles(mobile?35:75,'#e0a96a',.035,i=>[Math.sin(i*11.3)*3.7,1.1+(i*.731)%5,-1-(i*.557)%10]);world.add(dust)
 const sparks=particles(mobile?23:45,'#adffe5',.043,i=>[Math.sin(i*6.21)*.48,Math.cos(i*2.07)*.37,Math.sin(i*4.83)*.31]);sparks.position.set(2,2.85,-7.55);world.add(sparks)
 const animated=new Set<T.Object3D>([...flames,topSand,bottomSand,orbCore,fallingSand])
 const staticMeshes=new Map<T.Material,T.Mesh[]>()
 for(const child of world.children){
  if(!(child instanceof T.Mesh)||Array.isArray(child.material)||child.material.transparent||animated.has(child))continue
  const group=staticMeshes.get(child.material)??[]
  group.push(child)
  staticMeshes.set(child.material,group)
 }
 for(const [material,group] of staticMeshes){
  if(group.length<2)continue
  const parts=group.map(item=>{
   item.updateMatrix()
   const geometry=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone()
   return geometry.applyMatrix4(item.matrix)
  })
  const geometry=mergeGeometries(parts)
  parts.forEach(part=>part.dispose())
  if(!geometry)continue
  for(const item of group){world.remove(item);item.geometry.dispose()}
  world.add(new T.Mesh(geometry,material))
 }
 const marker=new T.Object3D()
 function animate(time:number,dt:number,reduced:boolean,opened:boolean,foundLocks:number,surge:boolean){
  const ease=reduced?1:1-Math.exp(-dt*4)
  sealPanel.position.x=T.MathUtils.lerp(sealPanel.position.x,opened?-2.48:0,ease)
  locks.forEach((lock,index)=>{
   const opened=foundLocks>index
   lock.rotation.z=T.MathUtils.lerp(lock.rotation.z,opened?-.55:0,ease)
   lock.position.y=T.MathUtils.lerp(lock.position.y,opened?.42:.58,ease)
  })
  lid.rotation.x=T.MathUtils.lerp(lid.rotation.x,foundLocks===7?-1.18:0,ease)
  const tick=reduced?0:time*.001
  candlelight.intensity=28+Math.sin(tick*7)*1.7+Math.sin(tick*3.7)*1.3
  dust.position.y=Math.sin(tick*.34)*.19
  dust.rotation.y=Math.sin(tick*.12)*.035
  sparks.rotation.y=tick*.56; sparks.rotation.z=tick*.23
  orbCore.scale.setScalar((surge?1.78:1)+Math.sin(tick*3)*.08)
  flames.forEach((flame,i)=>flame.scale.set(.7,1.65+Math.sin(tick*(7+i))*.31,.7))
  const fill=(Math.sin(tick*.32)+1)*.5
  topSand.scale.y=.28+fill;bottomSand.scale.y=1.16-fill*.72
  for(let i=0;i<fallingSand.count;i++){
   marker.position.set(-2+Math.sin(i*72)*.03,2.39+((i*.101-tick*1.12)%1+1)%1*.83,-7.75)
   marker.updateMatrix();fallingSand.setMatrixAt(i,marker.matrix)
  }
  fallingSand.instanceMatrix.needsUpdate=true
  dust.visible=!reduced
 }
 function project(camera:T.PerspectiveCamera,opened:boolean){
  const result:ChamberAnchor[]=[]
  for(const [id,pos] of anchors){
   if(opened&&(id==='moon'||id==='star'||id==='sun'))continue
   const point=parent.localToWorld(pos.clone()).project(camera)
   if(point.z<0||point.z>1||Math.abs(point.x)>.91||Math.abs(point.y)>.87)continue
   result.push({id,x:Math.round((point.x+1)*500)/10,y:Math.round((1-point.y)*500)/10})
  }
  return result
 }
 return {animate,project,setReflection,updateReflectionView,setMode,front}
}
