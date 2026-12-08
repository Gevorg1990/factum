import assert from 'node:assert/strict'
import test from 'node:test'
import { BoxGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Scene, Vector3 } from 'three'
import { galleryPlantVisibility } from '../utils/art/galleryPlantVisibility'

test('flower visibility accounts for solid walls and nearby decorative trim', () => {
  const scene = new Scene()
  const material = new MeshBasicMaterial()
  const wall = new Mesh(new BoxGeometry(.3, 6, 3), material)
  wall.position.set(-6.5, 4, -4)
  scene.add(wall)
  const trim = new InstancedMesh(new BoxGeometry(.2, 5, .24), material, 2)
  trim.setMatrixAt(0, new Matrix4().makeTranslation(-5.8, 4, -.5))
  trim.setMatrixAt(1, new Matrix4().makeTranslation(-30, 4, -.5))
  scene.add(trim)

  const visible = galleryPlantVisibility(scene)
  const viewer = new Vector3(1.9, 4.55, 0)
  assert.equal(visible(viewer, new Vector3(-6.85, 4, -4)), false)
  assert.equal(visible(viewer, new Vector3(-6.6, 4, -.55)), false)
  assert.equal(visible(viewer, new Vector3(-6.6, 4, .5)), true)
  assert.equal(visible(viewer, new Vector3(-6.2, 4, -3.6)), true)
  const edgeBloom = new Vector3(-6.6, 4, -.55)
  assert.equal(visible(new Vector3(0, 4.55, 2.5), edgeBloom), true)
  assert.equal(visible(viewer, edgeBloom), false)

  wall.geometry.dispose()
  trim.geometry.dispose()
  trim.dispose()
  material.dispose()
})
