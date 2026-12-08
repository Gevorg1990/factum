import * as THREE from 'three'

const centralHall = new THREE.Box3(new THREE.Vector3(-11, 1.6, -11), new THREE.Vector3(11, 8.1, 11))

/** Reuse the rendered stone and trim, including only the instances around the atrium. */
export function galleryPlantVisibility(scene: THREE.Scene) {
  const nearby: { mesh: THREE.Mesh; bounds: THREE.Box3 }[] = []
  const bounds = new THREE.Box3()
  const instance = new THREE.Matrix4()
  for (const object of scene.children) {
    if (!(object instanceof THREE.Mesh)) continue
    object.updateWorldMatrix(false, false)
    const geometry = object.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    const localBounds = geometry.boundingBox!
    if (object instanceof THREE.InstancedMesh) {
      for (let i = 0; i < object.count; i++) {
        object.getMatrixAt(i, instance)
        instance.premultiply(object.matrixWorld)
        bounds.copy(localBounds).applyMatrix4(instance)
        if (!bounds.intersectsBox(centralHall)) continue
        const mesh = new THREE.Mesh(geometry, object.material)
        mesh.matrixWorld.copy(instance)
        nearby.push({ mesh, bounds: bounds.clone() })
      }
    } else {
      bounds.copy(localBounds).applyMatrix4(object.matrixWorld)
      if (bounds.intersectsBox(centralHall)) nearby.push({ mesh: object, bounds: bounds.clone() })
    }
  }

  const raycaster = new THREE.Raycaster()
  const targetBounds = new THREE.Box3()
  const direction = new THREE.Vector3()
  const hits: THREE.Intersection[] = []
  return (from: THREE.Vector3, to: THREE.Vector3) => {
    direction.subVectors(to, from)
    const distance = direction.length()
    raycaster.set(from, direction.normalize())
    raycaster.far = distance - .015
    targetBounds.min.copy(from).min(to)
    targetBounds.max.copy(from).max(to)
    for (const candidate of nearby) {
      if (!candidate.bounds.intersectsBox(targetBounds) || !raycaster.ray.intersectsBox(candidate.bounds)) continue
      candidate.mesh.raycast(raycaster, hits)
      if (hits.length) {
        hits.length = 0
        return false
      }
    }
    return true
  }
}
