import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as THREE from 'three'
import {createShelfCovers, coverInView} from '../utils/library/shelfCovers'
import {shelfBookMatrix} from '../utils/library/createRoom'
import {createBookPullout} from '../utils/library/bookPullout'

const book = {id:'example', cover:'/media/example.webp', color:'#553344', shelfPreview:'data:image/webp;base64,test'}
function fixture(edition: typeof book | Omit<typeof book,'shelfPreview'> = book) {
 const faces = Array.from({length:6}, () => new THREE.MeshStandardMaterial({color:book.color}))
 const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(),faces,1)
 const front = faces[0]!
 const camera = new THREE.PerspectiveCamera()
 const requests: {url:string; complete:()=>void; fail:()=>void}[] = []
 const loader = new THREE.TextureLoader()
 loader.load = (url, onLoad, _progress, onError) => {
  const texture = new THREE.Texture<HTMLImageElement>()
  if(url===book.shelfPreview){onLoad?.(texture);return texture}
  requests.push({url,complete:()=>onLoad?.(texture),fail:()=>onError?.(new Error('Unavailable'))})
  return texture
 }
 const covers = createShelfCovers(true,loader)
 covers.attach(mesh,front,edition)
 function view(x:number,y:number,z:number) {
  camera.position.set(x,y,z)
  camera.updateMatrixWorld()
  front.onBeforeRender(null!,null!,camera,mesh.geometry,mesh,null!)
 }
 return {mesh,faces,front,covers,requests,view,camera}
}

test('a nearby reader sees the right cover on one broad face without opening the book',()=>{
 const {mesh,view,requests,front,faces,covers} = fixture()
 mesh.setMatrixAt(0,new THREE.Matrix4().makeScale(.25,.75,.55))
 const preview=front.map
 assert.ok(preview)
 view(4,0,19)
 assert.equal(front.map,preview,'a real cover is always present, even across the hall')
 view(0,0,4)
 view(-2,0,3)
 assert.equal(requests.length,0,'distance, spine and back views do not download covers')
 view(3,0,2)
 view(3,0,2)
 covers.select(mesh,book)
 assert.deepEqual(requests.map(r=>r.url),[book.cover])
 assert.equal(front.map,preview,'the distant cover remains visible until decoding completes')
 requests[0]!.complete()
 const loaded=faces[0]!.map
 assert.ok(loaded && loaded!==preview && loaded.colorSpace===THREE.SRGBColorSpace)
 assert.equal(faces.filter(face=>face.map).length,1)
 let released=false
 loaded.addEventListener('dispose',()=>{released=true})
 covers.dispose()
 assert.ok(released)
 assert.equal(front.map,null)
})

test('local shelf textures share the panel variant and skip distant books without previews',()=>{
 const edition={id:'legacy',color:book.color,cover:'/factum/library/edition.webp'}
 const {mesh,view,covers,requests}=fixture(edition)
 view(4,0,19)
 view(0,0,4)
 assert.equal(requests.length,0)
 view(4,0,2)
 covers.select(mesh,edition)
 assert.deepEqual(requests.map(request=>request.url),[edition.cover+'?cw=320'])
 requests[0]!.complete()
 covers.dispose()
})

test('the covered board turns toward the reader on all eight walls, including after moving slots',()=>{
 const {mesh,camera,covers} = fixture()
 for(let bay=0;bay<8;bay++){
  const pose=shelfBookMatrix({bay,level:1,row:1,lateral:.8})
  mesh.setMatrixAt(0,pose)
  const normal=new THREE.Vector3().setFromMatrixColumn(pose,2).normalize()
  camera.position.setFromMatrixPosition(pose).addScaledVector(normal,4)
  camera.updateMatrixWorld()
  assert.ok(!coverInView(mesh,camera))
  const animation=createBookPullout(mesh,0)
  for(let i=0;i<8;i++)animation.update(.1)
  assert.ok(coverInView(mesh,camera))
  animation.restore()
 }
 covers.dispose()
})

test('a failed shelf image can retry on selection, and leaving the hall prevents a late attachment',()=>{
 const {mesh,front,requests,covers,view}=fixture()
 const preview=front.map
 view(4,0,2)
 requests[0]!.fail()
 view(4,0,2)
 assert.equal(requests.length,1)
 assert.ok(preview && front.map===preview)
 assert.equal(front.color.getHexString(),'ffffff')
 covers.select(mesh,book)
 assert.equal(requests.length,2)
 covers.dispose()
 requests[1]!.complete()
 assert.equal(front.map,null)
})

test('shelf loads are bounded and an explicitly selected book gets priority',()=>{
 const {mesh,front,covers,requests,camera,view}=fixture()
 view(4,0,2)
 const faces=Array.from({length:24},()=>new THREE.MeshStandardMaterial({color:book.color}))
 for (const face of faces) {
  covers.attach(mesh,face,book)
  face.onBeforeRender(null!,null!,camera,mesh.geometry,mesh,null!)
 }
 const previews=[front,...faces].map(f=>f.map)
 assert.equal(requests.length,3)
 requests.forEach(request=>request.complete())
 for(const face of faces.slice(2)){
  mesh.material=[face]
  covers.select(mesh,book)
  requests.at(-1)!.complete()
 }
 assert.equal([front,...faces].filter((face,i)=>face.map!==previews[i]).length,20)
 assert.equal(front.map,previews[0])
 assert.ok([front,...faces].every(face=>face.map))
 assert.ok(faces.at(-1)?.map)
 covers.dispose()
 assert.ok(faces.every(face=>!face.map))
})
