import assert from 'node:assert/strict'
import test from 'node:test'
import {chamberDay,chestRiddles,journal,orbRiddles} from '../data/library/chamber'

test('daily reveal changes at midnight in Armenia and counts down to that boundary',()=>{
 const before=chamberDay(Date.parse('2026-12-02T19:59:59Z'))
 const after=chamberDay(Date.parse('2026-12-02T20:00:00Z'))
 assert.equal(before.remaining,1)
 assert.equal(after.remaining,86400)
 assert.equal(after.index,before.index+1)
 assert.notEqual(before.discovery.text,after.discovery.text)
})

test('chest and orb choices have valid answer indices and journal tasks reference real milestones',()=>{
 assert.equal(chestRiddles.length,7)
 for(const puzzle of [...chestRiddles,...orbRiddles]){
  assert.ok(puzzle.choices[puzzle.answer])
  assert.equal(new Set(puzzle.choices).size,puzzle.choices.length)
  assert.ok(puzzle.why.length>20)
 }
 const final=chestRiddles.at(-1)!
 assert.equal(final.choices[final.answer],'18')
 assert.deepEqual(Array.from({length:40},(_,i)=>i+1).filter(n=>n%2===0&&n%5===3&&n%7===4),[18])
 const milestones=new Set(['daily',...chestRiddles.map((_,i)=>'chest:'+i),...orbRiddles.map((_,i)=>'orb:'+i)])
 assert.equal(journal[0].requires,null)
 for(const entry of journal.slice(1))assert.ok(entry.requires&&milestones.has(entry.requires))
})

test('one mirrored camera texture covers both horizontal surfaces and all four walls',async()=>{
 const THREE=await import('three')
 const {createChamberScene}=await import('../utils/library/chamberScene')
 const originalDocument=Object.getOwnPropertyDescriptor(globalThis,'document')
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({getContext:()=>null})}})
 try{
  const room=new THREE.Group()
  const chamber=createChamberScene(room,false)
  const center=new THREE.Vector3(0,3.8,-3.2)
  const frame={width:1280,height:720} as HTMLCanvasElement
  chamber.setReflection(frame)
  const surfaces:import('three').MeshBasicMaterial[]=[]
  const frames:import('three').Object3D[]=[]
  room.traverse(object=>{
   const mesh=object as import('three').Mesh
   const material=mesh.material as import('three').MeshBasicMaterial|undefined
   const texture=material?.map as import('three').CanvasTexture|undefined
   if(!material||!texture?.isCanvasTexture)return
   surfaces.push(material)
   frames.push(mesh.parent!.parent!)
   const normal=new THREE.Vector3(0,0,1).applyQuaternion(mesh.getWorldQuaternion(new THREE.Quaternion()))
   const point=mesh.getWorldPosition(new THREE.Vector3())
   assert.ok(normal.dot(center.clone().sub(point))>0,'each reflection must point into the room')
  })
  assert.equal(surfaces.length,6)
  const mirrorGroup=frames[0]!
  const archiveGroup=room.children.find(child=>child!==mirrorGroup)!
  assert.equal(mirrorGroup.visible,false)
  assert.equal(archiveGroup.visible,false)
  chamber.setMode('white')
  assert.equal(mirrorGroup.visible,true)
  assert.equal(archiveGroup.visible,false)
  chamber.setMode('archive')
  assert.equal(mirrorGroup.visible,false)
  assert.equal(archiveGroup.visible,true)
  const texture=surfaces[0]!.map!
  assert.ok(surfaces.every(surface=>surface.map===texture))
  assert.equal(texture.repeat.x,-1)
  assert.equal(texture.offset.x,1)
  chamber.setReflection(frame)
  assert.ok(surfaces.every(surface=>surface.map===texture))
  let disposed=false
  texture.addEventListener('dispose',()=>{disposed=true})
  chamber.setReflection(null)
  assert.ok(disposed)
  assert.ok(surfaces.every(surface=>surface.map===null))
  assert.ok(surfaces.every(surface=>surface.color.getHex()===0xffffff))

  const mobileRoom=new THREE.Group()
  const mobileChamber=createChamberScene(mobileRoom,true)
  const camera=new THREE.PerspectiveCamera(70,9/19.5,.1,100)
  camera.position.copy(center)
  const portrait={width:360,height:640} as HTMLCanvasElement
  mobileChamber.setReflection(portrait)
  mobileChamber.setMode('white')
  const sprites:import('three').Sprite[]=[]
  mobileRoom.traverse(object=>{if(object instanceof THREE.Sprite)sprites.push(object)})
  assert.equal(sprites.length,6)
  for(const sprite of sprites){
   camera.lookAt(sprite.getWorldPosition(new THREE.Vector3()))
   mobileChamber.updateReflectionView(camera)
   assert.equal(sprite.visible,true)
   assert.equal(sprite.material.opacity,1)
   assert.ok(Math.abs(sprite.scale.x/sprite.scale.y-portrait.width/portrait.height)<1e-10)
   const depth=camera.position.distanceTo(sprite.position)
   assert.ok(sprite.scale.x<2*depth*Math.tan(70*Math.PI/360)*camera.aspect)
  }
  const front=sprites[0]!
  const direction=front.getWorldPosition(new THREE.Vector3()).sub(camera.position).normalize()
  camera.lookAt(camera.position.clone().add(direction.applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/6)))
  mobileChamber.updateReflectionView(camera)
  assert.equal(front.material.opacity,1)
  assert.equal(front.material.map?.generateMipmaps,false)
  assert.equal(front.material.map?.minFilter,THREE.LinearFilter)
  for(const position of [center,new THREE.Vector3(0,3.8,-5.58)]){
   camera.position.copy(position)
   for(let degrees=0;degrees<360;degrees+=2){
    const angle=THREE.MathUtils.degToRad(degrees)
    camera.lookAt(camera.position.clone().add(new THREE.Vector3(Math.sin(angle),0,-Math.cos(angle))))
    mobileChamber.updateReflectionView(camera)
    const visible=sprites.filter(sprite=>sprite.visible).length
    assert.ok(visible<=1,'mobile reflections do not overlap during turns')
    if(position!==center)assert.equal(visible,1)
   }
  }
  mobileChamber.setReflection(null)
  assert.ok(sprites.every(sprite=>!sprite.visible&&sprite.material.map===null))
 }finally{
  if(originalDocument)Object.defineProperty(globalThis,'document',originalDocument)
  else Reflect.deleteProperty(globalThis,'document')
 }
})

test('mirror matte keeps the portrait and removes disconnected foreground errors and background',async()=>{
 const {createMirrorMatte}=await import('../utils/library/mirrorMatte')
 const confidence=Float32Array.from([
  .99,0,0,0,0,.91,
  0,0,.83,.96,0,0,
  0,.97,.74,.96,.55,0,
  0,0,.91,.98,.53,0,
 ])
 const output=new Uint8ClampedArray(confidence.length*4)
 const write=createMirrorMatte(6,4)
 write(confidence,output)
 const opacity=(pixel:number)=>output[pixel*4+3]!
 assert.equal(opacity(0),0)
 assert.equal(opacity(5),0)
 assert.equal(opacity(13),0)
 assert.equal(opacity(16),0)
 assert.equal(opacity(9),255)
 assert.ok(opacity(8)>127&&opacity(8)<255)
 assert.ok(opacity(14)>0&&opacity(14)<127)
 write(new Float32Array(confidence.length),output)
 assert.ok(output.every(value=>value===0))
})

test('mirror matte fills a small uncertain hole without revealing confident background',async()=>{
 const {createMirrorMatte}=await import('../utils/library/mirrorMatte')
 const write=createMirrorMatte(9,9)
 const confidence=new Float32Array(81)
 for(let y=1;y<=7;y++)for(let x=1;x<=7;x++)confidence[y*9+x]=.98
 confidence[30]=.55
 confidence[50]=.12
 const pixels=new Uint8ClampedArray(81*4)
 write(confidence,pixels)
 assert.equal(pixels[30*4+3],255)
 assert.equal(pixels[50*4+3],0)
})
