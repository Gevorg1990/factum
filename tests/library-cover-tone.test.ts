import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { bindingColor, spineInk } from '../utils/library/coverTone'
import { createBookPullout } from '../utils/library/bookPullout'
import { createShelfCovers } from '../utils/library/shelfCovers'

test('the back inherits the dominant front color without material from the opposite board', () => {
  const pixels = new Uint8ClampedArray(24*32*4)
  for(let i=0;i<pixels.length;i+=4) pixels.set((i/4)%24<12?[242,218,180,255]:[7,128,91,255],i)
  assert.equal(bindingColor(pixels,24,32,'cover.webp','origin-species'),'#07805b')
  pixels.fill(0)
  assert.equal(bindingColor(pixels,24,32,'cover.webp','example'),undefined)
  for(let i=0;i<pixels.length;i+=4) pixels.set(i%28===0?[10,20,30,255]:[242,218,180,255],i)
  assert.equal(bindingColor(pixels,24,32,'cover.webp','normal'),'#f2dab4')
  assert.notEqual(spineInk('#f2dab4'),spineInk('#132a43'))
})

test('the tiny preview is reused for color without downloading a second image', () => {
  const loader=new THREE.TextureLoader()
  const calls:string[]=[]
  const image={} as HTMLImageElement
  loader.load=(url,ready)=>{
    calls.push(url)
    const texture=new THREE.Texture(image)
    ready?.(texture)
    return texture
  }
  const covers=createShelfCovers(true,loader)
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial(),1)
  const book={id:'sample',color:'#333333',shelfPreview:'data:image/webp;base64,example',cover:'/front.webp'}
  let source:CanvasImageSource|undefined
  covers.attach(mesh,mesh.material,book,sample=>{source=sample})
  assert.equal(source,image)
  assert.deepEqual(calls,[book.shelfPreview])
  covers.dispose()
  mesh.material.dispose();mesh.geometry.dispose()
})

test('turning the selected book presents the opposite board and restores its original slot', () => {
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),1)
  const rest=new THREE.Matrix4().makeTranslation(1,2,3)
  mesh.setMatrixAt(0,rest)
  const handle=createBookPullout(mesh,0)
  function position(){
    for(let i=0;i<10;i++)handle.update(.1)
    const pose=new THREE.Matrix4()
    mesh.getMatrixAt(0,pose)
    return pose
  }
  const forward=new THREE.Vector3(1,0,0)
  const front=position()
  assert.ok(forward.clone().transformDirection(front).z>.99)
  handle.setBack(true)
  assert.ok(forward.clone().transformDirection(position()).z<-.99)
  handle.setBack(false)
  assert.deepEqual(position().elements,front.elements)
  handle.setBack(true)
  position()
  handle.setOpen(false)
  assert.deepEqual(position().elements,rest.elements)
  mesh.material.dispose();mesh.geometry.dispose()
})
