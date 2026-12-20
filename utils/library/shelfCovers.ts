import * as THREE from 'three'
import {imageVariant} from '../imageSources'
import {coverProjection} from './bookFront'
import type {LibraryBook} from '../../data/library/catalog'

type Edition = Pick<LibraryBook, 'id' | 'cover' | 'color' | 'shelfPreview'>
type Face = THREE.MeshStandardMaterial

// Only the +X board faces the reader after the book turns. Work in world space
// so moved books, upper rows and shelves on either side of the hall work alike.
const pose = new THREE.Matrix4()
const direction = new THREE.Vector3()
const normal = new THREE.Vector3()
const center = new THREE.Vector3()
export function coverInView(mesh: THREE.InstancedMesh, camera: THREE.Camera) {
 mesh.getMatrixAt(0, pose)
 pose.premultiply(mesh.matrixWorld)
 normal.setFromMatrixColumn(pose, 0)
 const halfWidth = normal.length() / 2
 normal.normalize()
 direction.setFromMatrixPosition(camera.matrixWorld).sub(center.setFromMatrixPosition(pose))
 const distance = direction.length()
 return distance < 11 && direction.dot(normal) > halfWidth + .08 * distance
}

export function createShelfCovers(mobile: boolean, loader = new THREE.TextureLoader()) {
 const capacity = mobile ? 20 : 36
 const previews = new Map<Face, THREE.Texture>()
 const loaded = new Map<Face, {seen: number; color: string}>()
 const pending = new Set<Face>()
 const onImage = new WeakMap<Face, (image?:CanvasImageSource)=>void>()
 const retryAt = new WeakMap<Face, number>()
 let disposed = false

 function release(face: Face, color: string) {
  face.map?.dispose()
  face.map = previews.get(face) ?? null
  face.color.set(face.map ? '#ffffff' : color)
  face.needsUpdate = true
  loaded.delete(face)
 }

 function load(face: Face, book: Edition, selected: boolean) {
  if (disposed || !book.cover) return
  const now = performance.now()
  const entry = loaded.get(face)
  if (entry) { entry.seen = now; return }
  if (pending.has(face) || (!selected && (pending.size >= 3 || now < (retryAt.get(face) ?? 0)))) return
  if (loaded.size + pending.size >= capacity) {
   let oldest: Face | undefined
   let before = selected ? Infinity : now - 1500
   for (const [candidate, item] of loaded) {
    if (item.seen < before) { oldest = candidate; before = item.seen }
   }
   if (oldest) release(oldest, loaded.get(oldest)!.color)
   else if (!selected) return
  }
  // Match the panel and grid size. Keep the inline map until the upgrade is ready.
  pending.add(face)
  loader.load(imageVariant(book.cover,320), texture => {
   pending.delete(face)
   if (disposed) { texture.dispose(); return }
   texture.colorSpace = THREE.SRGBColorSpace
   texture.anisotropy = 4
   if (book.id === 'origin-species') { texture.repeat.x = .5; texture.offset.x = .5 }
   onImage.get(face)?.(texture.image as HTMLImageElement)
   onImage.delete(face)
   face.map = texture
   face.color.set('#ffffff')
   face.needsUpdate = true
   loaded.set(face, {seen: performance.now(), color: book.color})
  }, undefined, () => {
   pending.delete(face)
   retryAt.set(face, performance.now() + 30000)
  })
 }

 return {
  attach(mesh: THREE.InstancedMesh, face: Face, book: Edition, sample?: (image?:CanvasImageSource) => void) {
   // Sample the same four corners on the preview and its high resolution map.
   // The divide belongs in the fragment shader, including on an unsplit face.
   const projection = coverProjection(book.cover)
   if (projection) {
     const board = new THREE.Matrix3().set(...projection)
     face.onBeforeCompile = shader => {
       shader.uniforms.frontBoard = {value:board}
       shader.fragmentShader = 'uniform mat3 frontBoard;\n' + shader.fragmentShader.replace(
         '#include <map_fragment>',
         `#ifdef USE_MAP
           vec3 coord = frontBoard * vec3(vMapUv.x, 1.0 - vMapUv.y, 1.0);
           vec2 frontUv = vec2(coord.x / coord.z, 1.0 - coord.y / coord.z);
           ${THREE.ShaderChunk.map_fragment.replaceAll('vMapUv', 'frontUv')}
         #endif`
       )
     }
   }
   // A tiny WebP is already in the CMS hall response. No distant book needs
   // a separate network request, and releasing its high-res map restores this one.
   if (book.shelfPreview) {
    loader.load(book.shelfPreview, texture => {
     if (disposed) { texture.dispose(); return }
     texture.colorSpace = THREE.SRGBColorSpace
     if (book.id === 'origin-species') { texture.repeat.x = .5; texture.offset.x = .5 }
     previews.set(face, texture)
     sample?.(texture.image as HTMLImageElement)
     if (!loaded.has(face)) {
      face.map = texture
      face.color.set('#ffffff')
      face.needsUpdate = true
     }
    }, undefined, () => {
     if (disposed) return
     sample?.()
     if (sample) onImage.set(face,sample)
    })
   } else if (sample) onImage.set(face,sample)
   // Only the detail upgrade needs distance and viewing-angle checks.
   face.onBeforeRender = (_renderer, _scene, camera) => {
    if (coverInView(mesh, camera)) load(face, book, false)
   }
  },
  select(mesh: THREE.Mesh, book: Edition) {
   const front = Array.isArray(mesh.material) && mesh.material[0]
   if (front instanceof THREE.MeshStandardMaterial) load(front, book, true)
  },
  dispose() {
   disposed = true
   for (const [face, entry] of loaded) release(face, entry.color)
   for (const [face, texture] of previews) {
    face.map = null
    texture.dispose()
   }
   previews.clear()
   pending.clear()
  }
 }
}
