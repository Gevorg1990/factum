import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as THREE from 'three'
import {libraryBooks,libraryTopics} from '../data/library/catalog'
import {libraryShelfEntries,shelfSection,shelfSectionPoint,shelfSlot,migrateLibraryShelfPlacement} from '../utils/library/shelfCatalog'
import {createLibraryRoom,shelfBookMatrix} from '../utils/library/createRoom'
import {constrainPosition,shelfPoint,secretDoorPlacement,ROOM_RADIUS,MAX_WALK_RADIUS,isWalkablePoint,EYE_HEIGHT,findWalkPath,clearWalkSegment,smoothJourneyProgress} from '../utils/library/navigation'

test('walking stays in the hall and outside the central reading desk',()=>{
 for(const [x,z] of [[40,0],[-35,25],[0,-40],[0,0],[1,.5],[-1,-.6]]){
  const position=constrainPosition(x!,z!)
  assert.ok(Math.hypot(position.x,position.z)<=MAX_WALK_RADIUS+.0001)
  assert.ok(Math.abs(position.x)>=2.5||Math.abs(position.z)>=1.7)
 }
 for(let i=0;i<4;i++){
  const shelf=shelfPoint(i,13.8),safe=constrainPosition(shelf.x,shelf.z)
  assert.ok(Math.abs(safe.x-shelf.x)<.001&&Math.abs(safe.z-shelf.z)<.001)
 }
})

test('books stay inserted with their spines facing the room',()=>{
 for(const topic of libraryTopics){
  const matrix=shelfBookMatrix(shelfSlot(topic.id,0)!)
  const position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3()
  matrix.decompose(position,rotation,scale)
  const spineNormal=new THREE.Vector3(0,0,1).applyQuaternion(rotation)
  assert.ok(spineNormal.dot(new THREE.Vector3(-position.x,0,-position.z).normalize())>.95)
  assert.ok(Math.abs(scale.x-.25)<1e-6)
  assert.ok(Math.abs(scale.z-.55)<1e-6)
  // Front of the spine is flush with the leading edge of the horizontal board.
  assert.ok(Math.abs(18.4+position.dot(spineNormal)+scale.z/2-1.15)<1e-6)
 }
})

test('the hall builds finite real geometry with exactly one physical copy per real book',()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
 const context=new Proxy({measureText:(text:string)=>({width:text.length*22}),createRadialGradient:()=>({addColorStop:()=>{}}),createLinearGradient:()=>({addColorStop:()=>{}})},{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>undefined})
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({width:0,height:0,getContext:()=>context})}})
 try{
  for(const mobile of [false,true]){
   const scene=new THREE.Scene(),room=createLibraryRoom(scene,mobile)
   const meshes:THREE.Mesh[]=[]
   scene.traverse(object=>{if(object instanceof THREE.Mesh)meshes.push(object)})
   assert.ok(meshes.length<60,'static geometry should remain batched')
   assert.equal(room.stackMeshes.reduce((count,mesh)=>count+mesh.count,0),libraryBooks.length)
   assert.equal(room.stackMeshes.length,libraryBooks.length)
   const book=room.stackMeshes[0]!.geometry
   assert.equal(new Set(room.stackMeshes.map(item=>item.geometry)).size,1)
   assert.equal(book.groups.length,4)
   book.computeBoundingBox()
   assert.deepEqual(book.boundingBox!.getSize(new THREE.Vector3()).toArray(),[1,1,1])
   const coords=book.getAttribute('position'),uv=book.getAttribute('uv')
   const vertices=(group:number)=>Array.from(book.index!.array.slice(book.groups[group]!.start,book.groups[group]!.start+book.groups[group]!.count))
   const front=vertices(0),paper=vertices(2),spine=vertices(3)
   assert.ok(front.every(i=>coords.getX(i)>.47))
   assert.ok(paper.every(i=>Math.abs(coords.getX(i))<.45 && Math.abs(coords.getY(i))<.49))
   assert.ok(new Set(spine.map(i=>coords.getZ(i))).size>4)
   for(const axis of ['getX','getY'] as const){
    const values=front.map(i=>uv[axis](i))
    assert.equal(Math.min(...values),0);assert.equal(Math.max(...values),1)
   }
   for(const mesh of room.stackMeshes){
    assert.ok(Array.isArray(mesh.material)&&mesh.material[0] instanceof THREE.MeshStandardMaterial)
    assert.equal(mesh.material[0].map,null,'building the hall must not start any cover downloads')
    const spineMap=mesh.material[3].map.image
    assert.equal(spineMap.height,spineMap.width*4)
    assert.ok(spineMap.width*spineMap.height<=(mobile?96*384:128*512),'per-book spine texture budget')
    assert.ok(libraryBooks.some(book=>book.id===mesh.userData.bookId&&book.topic===mesh.userData.topic),'every shelf copy must resolve to a real catalogued book')
   }
   for(const mesh of meshes){
    const positions=mesh.geometry.getAttribute('position')
    for(let i=0;i<positions.array.length;i++)assert.ok(Number.isFinite(positions.array[i]))
    mesh.geometry.computeBoundingSphere();assert.ok(Number.isFinite(mesh.geometry.boundingSphere!.radius))
   }
   assert.deepEqual(room.secretDoors.map(door=>door.shelf),[6])
   const {radius,approachRadius,aimHeight,height,width}=secretDoorPlacement
   const camera=new THREE.PerspectiveCamera(),ray=new THREE.Raycaster()
   const fragment=room.keyFragment
   assert.equal(fragment.visible,false)
   for(const {shelf,target,hinges,doorwayLight,archiveShell} of room.secretDoors){
    assert.equal(archiveShell.visible,false)
    assert.equal(doorwayLight.visible,false)
    assert.equal(doorwayLight.children.length,2)
    const door=shelfSectionPoint(shelf,radius),approach=shelfSectionPoint(shelf,approachRadius,approachRadius/radius)
    assert.ok(findWalkPath({x:0,z:5.2},approach,room.colliders).length)
    camera.position.set(approach.x,EYE_HEIGHT,approach.z)
    camera.lookAt(door.x,aimHeight,door.z)
    camera.updateMatrixWorld()
    scene.updateMatrixWorld(true)
    ray.setFromCamera(new THREE.Vector2(),camera)
    assert.equal(ray.intersectObjects([...room.secretDoors.map(entry=>entry.target),...room.stackMeshes])[0]?.object,target)
    assert.equal(target.geometry.parameters.height,height)
    assert.ok(Math.abs(target.geometry.parameters.width-width)<.2)
    // At an oblique angle the handle projects outside the old, flat hit area.
    for(const side of [-1,1]){
     const edge=new THREE.Vector3(side*(width/2-.02),2.9,.36)
     target.parent!.localToWorld(edge)
     camera.lookAt(edge);camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(),camera)
     assert.equal(ray.intersectObject(target,false)[0]?.object,target)
    }
    for(const {hinge,openAngle} of hinges)hinge.rotation.y=openAngle
    scene.updateMatrixWorld(true)
    const aimAt=(x:number,y:number,z:number)=>{
     camera.lookAt(x,y,z);camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(),camera)
    }
    aimAt(door.x,height+.6,door.z)
    assert.ok(ray.intersectObjects(scene.children,true)[0]?.object instanceof THREE.Mesh)
    for(const y of [.55,3.55,6.6,height-.55]){
     camera.lookAt(door.x,y,door.z)
     camera.updateMatrixWorld()
     ray.setFromCamera(new THREE.Vector2(),camera)
     assert.equal(ray.intersectObjects(scene.children,true)[0]?.object,target,`Shelf ${shelf} opening at height ${y}`)
    }
   }
   const labels=['Հոգեբանություն','Փիլիսոփայություն']
   for(const [index,label] of labels.entries()){
    const sign=scene.getObjectByName(label) as THREE.Mesh<THREE.PlaneGeometry>
    assert.ok(sign)
    assert.equal(sign.geometry.parameters.width,5.15)
    const center=shelfSectionPoint(index===0?9:12,17.05)
    assert.ok(sign.position.distanceTo(new THREE.Vector3(center.x,10.45,center.z))<.001)
   }
   assert.equal(room.selectable.length,0)
   assert.equal(room.colliders.length,24)
   const materials=new Set<THREE.Material>()
   for(const mesh of meshes){mesh.geometry.dispose();for(const mat of Array.isArray(mesh.material)?mesh.material:[mesh.material])materials.add(mat)}
   room.covers.dispose()
   materials.forEach(mat=>mat.dispose());room.textures.forEach(texture=>texture.dispose())
  }
 }finally{if(previous)Object.defineProperty(globalThis,'document',previous);else Reflect.deleteProperty(globalThis,'document')}
})


test('the library camera uses the adjusted eye height',()=>{
 assert.equal(EYE_HEIGHT,3.8)
})

test('click destinations reject furniture, the outside of the room and invalid coordinates',()=>{
 const obstacles=[{x:8,z:0,r:1.5}]
 assert.equal(isWalkablePoint(0,12,obstacles),true)
 assert.equal(isWalkablePoint(0,0,obstacles),false)
 assert.equal(isWalkablePoint(8,0,obstacles),false)
 assert.equal(isWalkablePoint(9.7,0,obstacles),false)
 assert.equal(isWalkablePoint(10,0,obstacles),true)
 assert.equal(isWalkablePoint(19,0,obstacles),false)
 assert.equal(isWalkablePoint(NaN,0,obstacles),false)
})


test('a click journey routes around furniture and eases both ends',()=>{
 const start={x:0,z:12},goal={x:0,z:-12},obstacles=[{x:4,z:5,r:1.5},{x:-4,z:-5,r:1.5}]
 const route=findWalkPath(start,goal,obstacles)
 assert.ok(route.length>1)
 assert.deepEqual(route.at(-1),goal)
 let previous=start
 for(const point of route){assert.equal(clearWalkSegment(previous,point,obstacles),true);previous=point}
 assert.deepEqual(findWalkPath(start,{x:0,z:0},obstacles),[])
 assert.equal(smoothJourneyProgress(0),0);assert.equal(smoothJourneyProgress(1),1)
 assert.ok(smoothJourneyProgress(.01)<.001)
 assert.ok(1-smoothJourneyProgress(.99)<.001)
 let last=0;for(let p=0;p<=1;p+=.01){const next=smoothJourneyProgress(p);assert.ok(next>=last);last=next}
})


test('shelf records are unique, match their subjects, and all have Armenian full texts',()=>{
 const entries=libraryShelfEntries()
 assert.equal(entries.length,libraryBooks.length)
 assert.equal(new Set(entries.map(entry=>entry.book.id)).size,libraryBooks.length)
 for(const entry of entries){assert.equal(entry.book.topic,libraryTopics[Math.floor(entry.bay/2)]!.id);assert.equal(entry.book.language,'Հայերեն');assert.ok(entry.book.file.endsWith('-hy.txt'))}
})

test('CMS detective and novel books occupy separate slots on their shared bay',()=>{
 const sample=libraryBooks[0]!
 const entries=libraryShelfEntries([{...sample,id:'detective-test',topic:'detective',shelf:8},{...sample,id:'novel-test',topic:'novels',shelf:3}])
 assert.equal(entries.length,2);assert.equal(entries[0]!.bay,entries[1]!.bay);assert.notEqual(entries[0]!.lateral,entries[1]!.lateral)
})

test('psychology and philosophy are adjacent and the science bay has no neighboring shelves',()=>{
 const science=shelfSection(6),psychology=shelfSection(9),philosophy=shelfSection(12)
 assert.equal(science.width,10.8)
 assert.equal(psychology.width,5.4)
 assert.equal(philosophy.width,5.4)
 assert.deepEqual([psychology.center,philosophy.center],[-2.7,2.7])
 const psychologyEntries=Array.from({length:18},(_,index)=>shelfSlot('psychology',index)!)
 const philosophyEntries=Array.from({length:18},(_,index)=>shelfSlot('philosophy',index)!)
 assert.ok(psychologyEntries.every(slot=>slot.row===0&&slot.lateral<0))
 assert.ok(philosophyEntries.every(slot=>slot.row===0&&slot.lateral>0))
 assert.equal(shelfSection(9,true).width,3.6)
 assert.equal(psychology.angle,philosophy.angle)
 assert.notEqual(psychology.angle,science.angle)
 assert.equal(Math.abs(psychology.center-philosophy.center),psychology.width)
 assert.equal(shelfSlot('psychology',0)?.bay,shelfSlot('philosophy',0)?.bay)
})

test('myths and verse have separate halves of the same bay and verse pins retain their row',()=>{
 const verse=shelfSection(4),myths=shelfSection(13)
 assert.equal(verse.angle,myths.angle)
 assert.deepEqual([verse.center,myths.center],[-2.7,2.7])
 const entries=libraryShelfEntries(['verse','myths'].map((topic,i)=>({...libraryBooks[0]!,id:topic,topic,shelf:i?13:4})))
 assert.equal(entries.length,2)
 assert.ok(entries[0]!.lateral<0&&entries[1]!.lateral>0)
 for(let row=0;row<9;row++){
  for(const column of [0,18,35]){
   const index=migrateLibraryShelfPlacement('verse',row*36+column)!
   assert.equal(Math.floor(index/18),row)
   assert.ok(shelfSlot('verse',index)!.lateral<0)
  }
 }
})

test('new book subjects have distinct identifiers, valid bays and usable CMS shelf slots',()=>{
 assert.equal(new Set(libraryTopics.map(topic=>topic.id)).size,libraryTopics.length)
 assert.equal(new Set(libraryTopics.map(topic=>topic.shelf)).size,libraryTopics.length)
 for(const topic of libraryTopics){
  const slot=shelfSlot(topic.id,0)
  assert.ok(slot,topic.id)
  assert.ok(slot.bay>=0&&slot.bay<8,topic.id)
  assert.ok(Math.abs(slot.lateral)<5.4,topic.id)
 }
 for(const topic of ['psychology','science-fiction','fantasy','philosophy','myths'])assert.ok(libraryTopics.some(item=>item.id===topic))
})

test('all bundled and importable books match their literary subject',()=>{
 const expected:Record<string,string>={gikor:'prose','qaj-nazar':'tales','sasuntsi-davit':'poetry',cinderella:'tales','hansel-gretel':'tales','little-match-girl':'tales'}
 const imported=JSON.parse(readFileSync(new URL('../scripts/library-import/selection.json',import.meta.url),'utf8')) as {key:string;data:{topic:string}}[]
 for(const book of libraryBooks)assert.equal(book.topic,expected[book.id],book.id)
 for(const book of imported)assert.equal(book.data.topic,expected[book.key],book.key)
})

test('a book can occupy a free slot in its own subject while other books retain their places',()=>{
 const books=[libraryBooks[0]!,{...libraryBooks[0]!,id:'another-prose'},{...libraryBooks[1]!}]
 const before=libraryShelfEntries(books)
 const center=shelfSection(books[0]!.shelf).center
 assert.ok(before.slice(0,2).every(entry=>entry.level===1&&entry.row===0&&Math.abs(entry.lateral-center)<.15))
 const after=libraryShelfEntries(books,{'gikor':36})
 assert.equal(after.find(entry=>entry.book.id==='gikor')?.slot,36)
 assert.equal(after.find(entry=>entry.book.id==='another-prose')?.slot,before.find(entry=>entry.book.id==='gikor')?.slot)
 assert.equal(after.find(entry=>entry.book.id==='qaj-nazar')?.slot,before.find(entry=>entry.book.id==='qaj-nazar')?.slot)
 assert.equal(shelfSlot('prose',36)?.row,1)
 assert.equal(shelfSlot('tales',36)?.row,2)
 assert.equal(migrateLibraryShelfPlacement('tales',36),18)
 assert.equal(migrateLibraryShelfPlacement('novels',18),12)
 assert.equal(shelfSlot('missing',0),null)
 assert.notDeepEqual(shelfBookMatrix(after[0]!).elements,shelfBookMatrix(before[0]!).elements)
})
