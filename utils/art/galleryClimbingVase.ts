import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { galleryPlants, type GalleryPlantDirection } from './galleryPlants'
import { galleryPlantBranches, type PlantStem } from './galleryPlantBranches'

const plantStyles = {
  west: {
    pot: [0x1c3936, 0x346963, 0x639285], potWidth: 1, density: 1.42, leafScale: 1.08,
    leaves: [0x4f7650, 0x6a8a56, 0x385e48, 0x91a56c, 0x587d63, 0x789655],
    petals: [0xf3c8b7, 0xf7e5d1, 0xe1acb8, 0xf2d4ca], center: 0xd6a85b, blossomScale: 1,
    blossomSpacing: [0, .29, -.34], thirdBloomEvery: 3,
  },
  north: {
    pot: [0x424957, 0x687987, 0x99a6aa], potWidth: .92, density: 1.95, leafScale: .86,
    leaves: [0x305648, 0x496e53, 0x365e43, 0x6c8a57, 0x517a57],
    petals: [0xfffaeb, 0xfaf4dc, 0xe9e9d0], center: 0xe4c76a, blossomScale: .73,
    blossomSpacing: [0, .15, -.20], thirdBloomEvery: 1,
  },
  east: {
    pot: [0x613b2b, 0x9e5c3b, 0xc18e64], potWidth: 1.09, density: 1.63, leafScale: 1,
    leaves: [0x567f4d, 0x729451, 0x477248, 0x8ba15d, 0x507658],
    petals: [0xbd3d68, 0xd75b85, 0xab315d, 0xe27b9b], center: 0xf2e7bf, blossomScale: .91,
    blossomSpacing: [0, .22, -.25], thirdBloomEvery: 1,
  },
  south: {
    pot: [0x584a39, 0x82745b, 0xb4a583], potWidth: 1.04, density: 1.29, leafScale: .98,
    leaves: [0x4e7548, 0x658b4e, 0x3d6241, 0x718a55, 0x5c7d51],
    petals: [0xc15a58, 0xd37b69, 0xe2977e, 0xb9575c], center: 0xd8995a, blossomScale: 1.06,
    blossomSpacing: [0, .35, -.39], thirdBloomEvery: 4,
  },
} as const

function vineWallYaw(point: THREE.Vector3) {
  return point.z >= 6.5 || (point.z <= 3.83 && point.x < -6.65) ? Math.PI : Math.PI / 2
}

// Bounds are local to the west entrance and rotate with each plant into its hall.
const cornerStone = [
  { minX: -7.15, maxX: -6.85, minZ: 3.70, maxZ: 7.15, face: 'west-wall' },
  { minX: -7.15, maxX: -3.70, minZ: 6.85, maxZ: 7.15, face: 'south-wall' },
  { minX: -10.45, maxX: -6.55, minZ: 3.66, maxZ: 4.10, face: 'passage' },
  { minX: -6.62, maxX: -6.08, minZ: 6.08, maxZ: 6.62, face: 'pillar' },
] as const

function clearCornerStone(position: THREE.Vector3, bounds: THREE.Box3) {
  const gap = .027
  for (const stone of cornerStone) {
    if (bounds.max.x <= stone.minX || bounds.min.x >= stone.maxX ||
      bounds.max.z <= stone.minZ || bounds.min.z >= stone.maxZ) continue
    const aroundPillar = stone.face === 'pillar' && (position.x > -6.17 || position.z > 6.28)
    const intoHall = stone.face === 'west-wall' || aroundPillar ||
      (stone.face === 'passage' && position.x >= -6.65 && position.z > 3.70)
    if (intoHall) {
      const dx = stone.maxX + gap - bounds.min.x
      position.x += dx
      bounds.min.x += dx
      bounds.max.x += dx
    } else {
      const dz = stone.minZ - gap - bounds.max.z
      position.z += dz
      bounds.min.z += dz
      bounds.max.z += dz
    }
  }
}

function clearStemPoint(point: THREE.Vector3, radius: number, bounds: THREE.Box3) {
  bounds.min.set(point.x - radius, point.y - radius, point.z - radius)
  bounds.max.set(point.x + radius, point.y + radius, point.z + radius)
  clearCornerStone(point, bounds)
}

function vineCurve(points: PlantStem['points'], radius: number, isVisible?: CheckPlantVisibility) {
  const source = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)))
  const samples = source.getSpacedPoints(Math.max(10, Math.ceil(source.getLength() / .12)))
  const bounds = new THREE.Box3()
  const candidate = new THREE.Vector3()
  const offsets = [[1, 0], [Math.SQRT1_2, -Math.SQRT1_2], [0, -1]] as const
  for (const sample of samples) {
    clearStemPoint(sample, radius, bounds)
    if (!isVisible || isVisible(sample)) continue
    // Only bend the short span at the trim into view, leaving the rest of the cane intact.
    findVisiblePoint: for (const distance of [.08, .16, .27, .39]) {
      for (const [dx, dz] of offsets) {
        candidate.set(sample.x + dx * distance, sample.y, sample.z + dz * distance)
        clearStemPoint(candidate, radius, bounds)
        if (!isVisible(candidate)) continue
        sample.copy(candidate)
        break findVisiblePoint
      }
    }
  }
  return new THREE.CatmullRomCurve3(samples)
}

const stalkUp = new THREE.Vector3(0, 1, 0)
const stalkDirection = new THREE.Vector3()

function setStalk(mesh: THREE.InstancedMesh, stalk: THREE.Object3D, index: number, from: THREE.Vector3, to: THREE.Vector3) {
  stalkDirection.subVectors(to, from)
  const length = stalkDirection.length()
  stalk.position.copy(from).lerp(to, .5)
  stalk.scale.set(1, Math.max(.004, length), 1)
  stalk.quaternion.setFromUnitVectors(stalkUp, length > .0001 ? stalkDirection.normalize() : stalkUp)
  stalk.updateMatrix()
  mesh.setMatrixAt(index, stalk.matrix)
}

function subdividedOutline(outline: THREE.Shape, centerY: number, rings: number) {
  const outlinePoints = outline.getPoints(7)
  if (outlinePoints[0]?.equals(outlinePoints.at(-1)!)) outlinePoints.pop()
  const edgeCount = outlinePoints.length
  const positions = [0, centerY, 0]
  const indices: number[] = []
  for (let ring = 1; ring <= rings; ring++) {
    const t = ring / rings
    for (let i = 0; i < edgeCount; i++) {
      const point = outlinePoints[i]!
      positions.push(point.x * t, centerY + (point.y - centerY) * t, 0)
      const current = 1 + (ring - 1) * edgeCount + i
      const next = 1 + (ring - 1) * edgeCount + (i + 1) % edgeCount
      if (ring === 1) indices.push(0, current, next)
      else indices.push(current - edgeCount, current, next, current - edgeCount, next, next - edgeCount)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  return geometry
}

function curvedPetal(outline: THREE.Shape, direction: GalleryPlantDirection) {
  const geometry = subdividedOutline(outline, .13, 4)
  const positions = geometry.getAttribute('position')
  const colors = new Float32Array(positions.count * 3)
  const bowl = direction === 'south' ? 3 : direction === 'east' ? .9 : 1.5
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    const progress = Math.min(1, y / .27)
    const ridge = Math.exp(-x * x * 980) * Math.sin(progress * Math.PI)
    positions.setZ(i, y * .17 + x * x * bowl + ridge * .009)
    const brightness = .68 + .25 * Math.sqrt(progress) + ridge * .045
    colors.set([brightness, brightness * (.91 + progress * .07), brightness * (.9 + progress * .08)], i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

type FlowerAnchor = { stem: THREE.Vector3; alternatives: () => THREE.Vector3[]; lift: number }
type CheckPlantVisibility = (point: THREE.Vector3) => boolean

function createVineFlowers(anchors: FlowerAnchor[], direction: GalleryPlantDirection, wood: THREE.Material, isVisible?: CheckPlantVisibility) {
  const style = plantStyles[direction]
  const outline = new THREE.Shape()
  if (direction === 'north') {
    outline.moveTo(-.025, .012)
    outline.bezierCurveTo(-.052, .145, -.08, .219, -.09, .32)
    outline.quadraticCurveTo(.044, .268, .046, .154)
    outline.quadraticCurveTo(.034, .063, .028, .012)
  } else if (direction === 'east') {
    outline.moveTo(0, .009)
    outline.quadraticCurveTo(-.169, .10, -.14, .229)
    outline.quadraticCurveTo(-.10, .288, -.014, .306)
    outline.quadraticCurveTo(.053, .258, .127, .209)
    outline.quadraticCurveTo(.133, .075, 0, .009)
  } else if (direction === 'west') {
    outline.moveTo(-.018, .013)
    outline.bezierCurveTo(-.071, .069, -.111, .170, -.073, .224)
    outline.quadraticCurveTo(-.038, .27, -.01, .308)
    outline.bezierCurveTo(.022, .273, .103, .235, .076, .176)
    outline.bezierCurveTo(.060, .096, .035, .045, .019, .014)
  } else {
    outline.moveTo(-.027, .015)
    outline.bezierCurveTo(-.12, .065, -.16, .21, -.065, .249)
    outline.bezierCurveTo(.012, .289, .085, .259, .099, .187)
    outline.bezierCurveTo(.108, .115, .058, .053, .027, .015)
  }
  outline.closePath()
  const petal = curvedPetal(outline, direction)
  const pollen = new THREE.SphereGeometry(1, 8, 6)
  const pedicelGeometry = new THREE.CylinderGeometry(.007, .012, 1, 6)
  const petalMaterial = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .78, vertexColors: true })
  const pollenMaterial = new THREE.MeshStandardMaterial({ color: style.center, roughness: .78 })
  const outerPetals = direction === 'east' ? 3 : direction === 'west' ? 6 : 5
  const innerPetals = direction === 'south' ? 11 : 0
  const petalsPerFlower = outerPetals + innerPetals
  const centersPerFlower = direction === 'east' ? 3 : direction === 'west' ? 7 : 1
  const petals = new THREE.InstancedMesh(petal, petalMaterial, anchors.length * petalsPerFlower)
  const centers = new THREE.InstancedMesh(pollen, pollenMaterial, anchors.length * centersPerFlower)
  const pedicels = new THREE.InstancedMesh(pedicelGeometry, wood, anchors.length)
  const shades = style.petals.map(color => new THREE.Color(color))
  const blossom = new THREE.Object3D()
  const part = new THREE.Object3D()
  const stalk = new THREE.Object3D()
  const matrix = new THREE.Matrix4()
  const outlineBounds = new THREE.Box3(new THREE.Vector3(-.33, -.33, -.04), new THREE.Vector3(.33, .33, .22))
  const blossomBounds = new THREE.Box3()
  const samples = [new THREE.Vector3(0, 0, .055)]
  const edgeSamples = direction === 'south' ? 12 : 8
  const sampleRadius = direction === 'south' ? .35 : .30
  for (let edge = 0; edge < edgeSamples; edge++) {
    const angle = edge * 2 * Math.PI / edgeSamples
    samples.push(new THREE.Vector3(sampleRadius * Math.cos(angle), sampleRadius * Math.sin(angle), .045))
    if (direction === 'south') {
      samples.push(new THREE.Vector3(.24 * Math.cos(angle), .24 * Math.sin(angle), .12))
    }
  }
  const worldSample = new THREE.Vector3()
  const placed: THREE.Vector3[] = []
  let visibleBlooms = 0
  for (const [index, { stem, alternatives, lift }] of anchors.entries()) {
    blossom.scale.setScalar(style.blossomScale * (.63 + .36 * (1 + Math.cos(index * 2.63)) / 2))
    function placeAt(anchor: THREE.Vector3) {
      if (isVisible && !isVisible(anchor)) return false
      const yaw = vineWallYaw(anchor)
      const projection = direction === 'south' ? .188 : direction === 'north' ? .145 : .108
      blossom.position.set(anchor.x + Math.sin(yaw) * projection, anchor.y + lift, anchor.z + Math.cos(yaw) * projection)
      blossom.rotation.set(Math.sin(index * 1.44) * .54, yaw + Math.cos(index * 2.9) * .34, index * .63, 'YXZ')
      blossom.updateMatrix()
      blossomBounds.copy(outlineBounds).applyMatrix4(blossom.matrix)
      clearCornerStone(blossom.position, blossomBounds)
      blossom.updateMatrix()
      if (!isVisible) return true
      return samples.every(sample => isVisible(worldSample.copy(sample).applyMatrix4(blossom.matrix)))
    }
    let anchor: THREE.Vector3 | undefined = stem
    if (!placeAt(stem)) {
      anchor = alternatives().find(point => placeAt(point) &&
        !placed.some(chosen => chosen.distanceToSquared(blossom.position) < .14 ** 2))
    }
    if (!anchor) continue
    placed.push(blossom.position.clone())
    const bloomIndex = visibleBlooms++
    setStalk(pedicels, stalk, bloomIndex, anchor, blossom.position)
    for (let i = 0; i < petalsPerFlower; i++) {
      const outer = i < outerPetals
      const scale = outer ? 1 : .83 - (i - outerPetals) * .046
      const rotation = (outer ? i * Math.PI * 2 / outerPetals : i * 2.4) + .12 * Math.sin(i * 3.3 + index)
      part.position.set(0, 0, (1 - scale) * .24)
      part.rotation.set((outer ? .11 : .41) + Math.sin(i * 1.3 + index) * .16, .08 * Math.cos(i * 1.91), rotation, 'ZXY')
      part.scale.set(scale * (.92 + .13 * Math.sin(i * 2 + index)), scale * (1 + .13 * Math.cos(i + index)), scale)
      part.updateMatrix()
      petals.setMatrixAt(bloomIndex * petalsPerFlower + i, matrix.multiplyMatrices(blossom.matrix, part.matrix))
      petals.setColorAt(bloomIndex * petalsPerFlower + i, shades[(index + Number(i % 3 === 2)) % shades.length]!)
    }
    for (let i = 0; i < centersPerFlower; i++) {
      const ring = direction === 'west' && i !== 0
      const offset = ring ? .044 : direction === 'east' ? .045 : 0
      const angle = i * Math.PI * 2 / (ring ? 6 : 3)
      part.position.set(offset * Math.cos(angle), offset * Math.sin(angle), ring ? .069 : .055)
      part.rotation.set(0, 0, 0)
      if (direction === 'east') part.scale.set(.026, .027, .054)
      else if (ring) part.scale.set(.013, .016, .019)
      else part.scale.set(.028, .028, .022)
      part.updateMatrix()
      centers.setMatrixAt(bloomIndex * centersPerFlower + i, matrix.multiplyMatrices(blossom.matrix, part.matrix))
    }
  }
  petals.count = visibleBlooms * petalsPerFlower
  centers.count = visibleBlooms * centersPerFlower
  pedicels.count = visibleBlooms
  return {
    petals, centers, pedicels,
    dispose() {
      petals.dispose()
      centers.dispose()
      pedicels.dispose()
      petal.dispose()
      pollen.dispose()
      pedicelGeometry.dispose()
      petalMaterial.dispose()
      pollenMaterial.dispose()
    },
  }
}

function vineLeafTexture(direction: GalleryPlantDirection) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 192
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const shade = ctx.createLinearGradient(24, 12, 168, 185)
  shade.addColorStop(0, '#b6be93')
  shade.addColorStop(.58, '#859271')
  shade.addColorStop(1, '#697657')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 192, 192)

  for (let i = 0; i < 360; i++) {
    const x = (i * 47.53) % 192
    const y = (i * 73.31) % 192
    ctx.fillStyle = i % 3 === 0 ? '#33452c18' : '#e7edc31b'
    ctx.beginPath()
    ctx.ellipse(x, y, 1.6 + i % 4, .65 + i % 3, i * .83, 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#f0ead285'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(96, 189)
  ctx.quadraticCurveTo(100, 122, 94, 28)
  if (direction === 'west') {
    ctx.moveTo(97, 173)
    ctx.quadraticCurveTo(65, 140, 20, 98)
    ctx.moveTo(97, 169)
    ctx.quadraticCurveTo(134, 132, 174, 96)
  }
  ctx.stroke()
  ctx.strokeStyle = '#f0ead23b'
  ctx.lineWidth = .85
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const startY = 74 + i * 13
      ctx.beginPath()
      ctx.moveTo(96, startY)
      ctx.quadraticCurveTo(96 + side * 21, startY - 13, 96 + side * (28 + i * 6), startY - 19)
      ctx.stroke()
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function vaseShadow() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 48
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const gradient = ctx.createRadialGradient(24, 24, 6, 24, 24, 24)
  gradient.addColorStop(0, 'rgba(38, 32, 24, .48)')
  gradient.addColorStop(.5, 'rgba(38, 32, 24, .22)')
  gradient.addColorStop(1, 'rgba(38, 32, 24, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 48, 48)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return map
}

function pottingSoilTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const context = canvas.getContext('2d')
  if (!context) return null
  context.fillStyle = '#4d392b'
  context.fillRect(0, 0, 96, 96)
  const grains = ['#33271f', '#604634', '#79614a', '#483328', '#947a60']
  for (let i = 0; i < 640; i++) {
    const x = (i * 29.18 + Math.sin(i * 4.2) * 9) % 96
    const y = (i * 43.65 + Math.cos(i * 1.7) * 11) % 96
    context.fillStyle = grains[i % grains.length]!
    context.beginPath()
    context.ellipse(x, y, .35 + (i % 5) * .24, .25 + (i % 3) * .28, i * .72, 0, Math.PI * 2)
    context.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function taperedStem(curve: THREE.CatmullRomCurve3, segments: number, radius: number, isVisible?: CheckPlantVisibility) {
  const sides = 6
  const geometry = new THREE.TubeGeometry(curve, segments, radius, sides, false)
  const positions = geometry.getAttribute('position')
  const correctedCenter = new THREE.Vector3()
  const bounds = new THREE.Box3()
  const visibility: boolean[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const center = curve.getPointAt(t)
    const taper = 1 - .73 * t
    correctedCenter.copy(center)
    clearStemPoint(correctedCenter, radius * taper + .006, bounds)
    visibility.push(!isVisible || isVisible(correctedCenter))
    for (let side = 0; side <= sides; side++) {
      const vertex = i * (sides + 1) + side
      positions.setXYZ(
        vertex,
        correctedCenter.x + (positions.getX(vertex) - center.x) * taper,
        center.y + (positions.getY(vertex) - center.y) * taper,
        correctedCenter.z + (positions.getZ(vertex) - center.z) * taper,
      )
    }
  }
  if (visibility.includes(false)) {
    const indices = geometry.getIndex()!
    const visibleIndices: number[] = []
    const indicesPerSegment = sides * 6
    for (let segment = 0; segment < segments; segment++) {
      if (!visibility[segment] || !visibility[segment + 1]) continue
      const start = segment * indicesPerSegment
      for (let index = start; index < start + indicesPerSegment; index++) visibleIndices.push(indices.getX(index))
    }
    geometry.setIndex(visibleIndices)
  }
  geometry.computeVertexNormals()
  return geometry
}

export function createGalleryClimbingVase(floorY: number, direction: GalleryPlantDirection, isVisible?: CheckPlantVisibility) {
  const style = plantStyles[direction]
  const group = new THREE.Group()
  group.name = galleryPlants[direction].name
  group.rotation.y = galleryPlants[direction].rotation
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  const vaseX = -5.55
  const vaseZ = 5.05
  const shadowMap = vaseShadow()
  if (shadowMap) {
    const shadowPlane = new THREE.PlaneGeometry(1.78 * style.potWidth, 1.55 * style.potWidth)
    const shadowMaterial = new THREE.MeshBasicMaterial({
      map: shadowMap, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    })
    const shadow = new THREE.Mesh(shadowPlane, shadowMaterial)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.set(vaseX - .08, floorY + .007, vaseZ + .02)
    group.add(shadow)
    geometries.push(shadowPlane)
    materials.push(shadowMaterial)
  }

  const profile = [
    [0, 0], [.37, 0], [.42, .05], [.43, .15], [.47, .26], [.58, .49],
    [.66, .78], [.68, 1.04], [.63, 1.31], [.54, 1.55], [.44, 1.74],
    [.33, 1.89], [.32, 2.00], [.35, 2.06], [.38, 2.10], [.38, 2.15],
    [.35, 2.18], [.31, 2.15], [.29, 2.08], [.29, 1.91], [.29, 1.58], [0, 1.58],
  ] as const
  const vessel = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r * style.potWidth, y)), 56)
  const vertices = vessel.getAttribute('position')
  const darkerGlaze = new THREE.Color(style.pot[0])
  const glaze = new THREE.Color(style.pot[1])
  const neck = new THREE.Color(style.pot[2])
  const ceramicColor = new THREE.Color()
  const colors = new Float32Array(vertices.count * 3)
  for (let i = 0; i < vertices.count; i++) {
    const height = vertices.getY(i)
    const angle = Math.atan2(vertices.getZ(i), vertices.getX(i))
    ceramicColor.copy(darkerGlaze).lerp(glaze, THREE.MathUtils.smoothstep(height, .14, 1.32))
    ceramicColor.lerp(neck, THREE.MathUtils.smoothstep(height, 1.62, 2.13) * .48)
    const glazeVariation = Math.sin(angle * 5 + height * 9) * .045 + Math.sin(height * 52 + Math.sin(angle * 6)) * .025
    ceramicColor.multiplyScalar(.96 + glazeVariation)
    ceramicColor.toArray(colors, i * 3)
  }
  vessel.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const ceramic = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .46 })
  const vase = new THREE.Mesh(vessel, ceramic)
  vase.position.set(vaseX, floorY, vaseZ)
  group.add(vase)
  geometries.push(vessel)
  materials.push(ceramic)

  const soilMap = pottingSoilTexture()
  const soilGeometry = new THREE.RingGeometry(0, .287 * style.potWidth, 40, 5)
  soilGeometry.rotateX(-Math.PI / 2)
  const soilVertices = soilGeometry.getAttribute('position')
  for (let i = 0; i < soilVertices.count; i++) {
    const x = soilVertices.getX(i)
    const z = soilVertices.getZ(i)
    const radius = Math.hypot(x, z) / (.287 * style.potWidth)
    soilVertices.setY(i, .015 * (1 - radius * radius) + .004 * Math.sin(x * 38 + z * 51))
  }
  soilGeometry.computeVertexNormals()
  const soilMaterial = new THREE.MeshStandardMaterial({
    color: soilMap ? 0xffffff : 0x4d392b, map: soilMap, roughness: .99,
  })
  const soil = new THREE.Mesh(soilGeometry, soilMaterial)
  soil.name = 'Potting soil'
  soil.position.set(vaseX, floorY + 2.082, vaseZ)
  group.add(soil)
  geometries.push(soilGeometry)
  materials.push(soilMaterial)

  const brass = new THREE.MeshStandardMaterial({ color: 0xaa864d, metalness: .54, roughness: .45 })
  materials.push(brass)
  for (const [radius, height, thickness] of [[.421, .084, .013], [.355, 2.07, .018]] as const) {
    const bandGeometry = new THREE.TorusGeometry(radius * style.potWidth, thickness, 8, 48)
    const band = new THREE.Mesh(bandGeometry, brass)
    band.position.set(vaseX, height + floorY, vaseZ)
    band.rotation.x = Math.PI / 2
    group.add(band)
    geometries.push(bandGeometry)
  }

  // The longer branch climbs the west wall, then bends around the mouth of the passage.
  const westStems: readonly PlantStem[] = [
    {
      points: [
        [vaseX, 2.02, vaseZ], [-5.82, 2.82, 5.26], [-6.43, 3.54, 5.38], [-6.69, 4.48, 5.22],
        [-6.68, 5.46, 5.31], [-6.69, 6.49, 4.98], [-6.58, 7.34, 4.48],
        [-6.49, 7.52, 3.89], [-6.80, 7.58, 3.60], [-7.54, 7.66, 3.62], [-8.43, 7.59, 3.61], [-9.63, 7.07, 3.60],
      ],
      radius: .025, leaves: 42, flowers: [.24, .54, .76],
    },
    {
      points: [
        [-6.43, 3.54, 5.38], [-6.67, 4.02, 5.76], [-6.71, 4.71, 6.02],
        [-6.73, 5.41, 5.92], [-6.73, 6.07, 5.54], [-6.73, 6.63, 5.61],
      ],
      radius: .017, leaves: 19, flowers: [.51],
    },
    {
      points: [
        [-6.74, 5.46, 5.31], [-6.70, 5.68, 4.98], [-6.73, 5.83, 4.54],
        [-6.73, 5.48, 4.23], [-6.70, 5.04, 4.28], [-6.69, 4.65, 4.42],
      ],
      radius: .013, leaves: 15, flowers: [.56],
    },
    {
      points: [
        [vaseX, 2.03, vaseZ], [-5.35, 2.48, 4.88], [-5.11, 2.98, 4.71],
        [-5.03, 3.37, 4.77], [-5.15, 3.59, 4.88],
      ],
      radius: .017, leaves: 10,
    },
    {
      points: [
        [vaseX, 2.06, vaseZ], [-5.63, 2.72, 5.38], [-5.98, 3.22, 5.62],
        [-6.39, 3.22, 5.86], [-6.57, 2.98, 5.94], [-6.60, 2.68, 5.90],
      ],
      radius: .014, leaves: 11, flowers: [.54],
    },
    {
      points: [
        [-6.71, 4.71, 6.02], [-6.17, 5.06, 6.12], [-5.96, 5.62, 6.46],
        [-5.62, 5.92, 6.65], [-5.17, 6.16, 6.70], [-4.64, 6.21, 6.70],
        [-4.22, 6.04, 6.69], [-4.07, 5.67, 6.70],
      ],
      radius: .017, leaves: 21, flowers: [.33, .65, .89],
    },
    {
      points: [
        [-6.69, 6.49, 4.98], [-6.66, 6.81, 5.29], [-6.68, 6.91, 5.71],
        [-6.18, 6.77, 6.12], [-5.83, 6.61, 6.58], [-5.30, 6.85, 6.69], [-4.74, 6.77, 6.70],
      ],
      radius: .014, leaves: 19, flowers: [.62],
    },
    {
      points: [
        [-7.54, 7.66, 3.62], [-7.91, 7.42, 3.58], [-8.22, 7.13, 3.59],
        [-8.86, 6.97, 3.60], [-9.46, 6.83, 3.59], [-9.74, 6.50, 3.60],
      ],
      radius: .013, leaves: 16, flowers: [.42, .83],
    },
    {
      points: [
        [-5.62, 5.92, 6.65], [-5.35, 5.75, 6.69], [-5.15, 5.51, 6.68],
        [-4.98, 5.08, 6.68], [-4.85, 4.77, 6.68],
      ],
      radius: .01, leaves: 8, flowers: [.53],
    },
    {
      points: [
        [-6.39, 3.22, 5.86], [-6.44, 3.57, 6.03], [-6.34, 3.98, 6.17],
        [-5.95, 4.32, 6.47], [-5.49, 4.48, 6.67],
      ],
      radius: .011, leaves: 11, flowers: [.57, .83],
    },
    {
      points: [
        [-6.58, 7.34, 4.48], [-6.47, 7.27, 4.14], [-6.42, 7.05, 3.91],
        [-6.45, 6.63, 3.87], [-6.5, 6.27, 4.06],
      ],
      radius: .012, leaves: 12, flowers: [.4, .74],
    },
    {
      points: [[-6.39, 3.22, 5.86], [-6.14, 3.41, 6.02], [-5.96, 3.63, 6.15], [-5.83, 3.49, 6.28]],
      radius: .011, leaves: 6,
    },
    {
      points: [[-6.70, 5.68, 4.98], [-6.47, 5.89, 4.76], [-6.25, 5.87, 4.48], [-6.11, 5.60, 4.26]],
      radius: .012, leaves: 8, flowers: [.72],
    },
  ]
  const stems: readonly PlantStem[] = direction === 'west' ? westStems : galleryPlantBranches[direction]
  const wood = new THREE.MeshStandardMaterial({ color: 0x586347, roughness: .9 })
  const leafMap = vineLeafTexture(direction)
  const foliage = new THREE.MeshStandardMaterial({ map: leafMap, side: THREE.DoubleSide, roughness: .63 })
  materials.push(wood, foliage)
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  if (direction === 'west') {
    shape.bezierCurveTo(.045, .052, .11, .048, .154, .112)
    shape.quadraticCurveTo(.195, .165, .225, .242)
    shape.quadraticCurveTo(.171, .224, .102, .269)
    shape.quadraticCurveTo(.09, .356, .004, .465)
    shape.quadraticCurveTo(-.052, .382, -.087, .286)
    shape.quadraticCurveTo(-.156, .252, -.224, .259)
    shape.bezierCurveTo(-.178, .14, -.097, .038, 0, 0)
  } else {
    const width = direction === 'north' ? .13 : .19
    shape.bezierCurveTo(width, .10, width, .31, -.014, .46)
    shape.bezierCurveTo(-width * 1.08, .35, -width, .11, 0, 0)
  }
  shape.closePath()
  const simpleLeaf = subdividedOutline(shape, .21, 3)
  const leafPositions = simpleLeaf.getAttribute('position')
  const leafUv = new Float32Array(leafPositions.count * 2)
  for (let i = 0; i < leafPositions.count; i++) {
    const x = leafPositions.getX(i)
    const y = leafPositions.getY(i)
    leafPositions.setZ(i, .27 * y * (1 - y / .62) - 1.06 * x * x + x * y * .21)
    leafUv[i * 2] = .5 + x / .5
    leafUv[i * 2 + 1] = y / .5
  }
  simpleLeaf.setAttribute('uv', new THREE.BufferAttribute(leafUv, 2))
  simpleLeaf.computeVertexNormals()
  let leaf: THREE.BufferGeometry = simpleLeaf
  if (direction === 'south') {
    const parts = [
      simpleLeaf.clone().scale(.59, .64, .68).translate(0, .29, 0),
      simpleLeaf.clone().scale(.49, .61, .54).rotateZ(.91).translate(0, .22, -.006),
      simpleLeaf.clone().scale(.49, .61, .54).rotateZ(-.91).translate(0, .22, -.006),
      simpleLeaf.clone().scale(.41, .48, .52).rotateZ(1.12).translate(0, .073, -.016),
      simpleLeaf.clone().scale(.41, .48, .52).rotateZ(-1.12).translate(0, .073, -.016),
      new THREE.CylinderGeometry(.006, .010, .37, 6).translate(0, .185, .007),
    ]
    leaf = mergeGeometries(parts, false) ?? simpleLeaf
    parts.forEach(part => part.dispose())
    if (leaf !== simpleLeaf) simpleLeaf.dispose()
  }
  geometries.push(leaf)
  const leafCounts = stems.map(stem => Math.ceil(stem.leaves * style.density))
  const totalLeaves = leafCounts.reduce((count, leaves) => count + leaves, 0)
  const blades = new THREE.InstancedMesh(leaf, foliage, totalLeaves)
  const leafStalkGeometry = new THREE.CylinderGeometry(.011, .014, 1, 6)
  const leafStalkMaterial = new THREE.MeshStandardMaterial({ color: 0x646e42, roughness: .85 })
  const leafStalks = new THREE.InstancedMesh(leafStalkGeometry, leafStalkMaterial, totalLeaves * 2)
  geometries.push(leafStalkGeometry)
  materials.push(leafStalkMaterial)
  leaf.computeBoundingBox()
  const outlineBounds = leaf.boundingBox!
  const leafEdges: THREE.Vector3[] = []
  if (isVisible) {
    const positions = leaf.getAttribute('position')
    for (let side = 0; side < 8; side++) {
      const angle = side * Math.PI / 4
      const dx = Math.cos(angle)
      const dy = Math.sin(angle)
      let edge = 0
      for (let vertex = 1; vertex < positions.count; vertex++) {
        if (positions.getX(vertex) * dx + positions.getY(vertex) * dy >
          positions.getX(edge) * dx + positions.getY(edge) * dy) edge = vertex
      }
      leafEdges.push(new THREE.Vector3().fromBufferAttribute(positions, edge))
    }
  }
  const edgeInScene = new THREE.Vector3()
  const leafBounds = new THREE.Box3()
  const stalkBounds = new THREE.Box3()
  const stemPoint = new THREE.Vector3()
  const petioleEnd = new THREE.Vector3()
  const petioleBend = new THREE.Vector3()
  const stalk = new THREE.Object3D()
  const transform = new THREE.Object3D()
  const greens = style.leaves.map(color => new THREE.Color(color).multiplyScalar(1.12))
  const flowerAnchors: FlowerAnchor[] = []
  const branches: THREE.BufferGeometry[] = []
  let bladeIndex = 0
  for (const [stemIndex, spec] of stems.entries()) {
    const count = leafCounts[stemIndex]!
    const curve = vineCurve(spec.points, spec.radius, isVisible)
    branches.push(taperedStem(curve, count * 2, spec.radius, isVisible))
    const length = curve.getLength()
    const occupied: number[] = []
    for (const [clusterIndex, t] of (spec.flowers ?? []).entries()) {
      const clusterSize = (stemIndex + clusterIndex) % style.thirdBloomEvery === 0 ? 3 : 2
      for (let flower = 0; flower < clusterSize; flower++) {
        const offset = style.blossomSpacing[flower]! / length
        const position = THREE.MathUtils.clamp(t + offset, .04, .98)
        if (occupied.some(value => Math.abs(value - position) * length < .082)) continue
        occupied.push(position)
        function anchorAt(t: number) {
          const stem = curve.getPointAt(t)
          clearStemPoint(stem, spec.radius * (1 - .73 * t) + .006, stalkBounds)
          return stem
        }
        flowerAnchors.push({
          stem: anchorAt(position),
          alternatives: () => [-.18, .18, -.36, .36, -.58, .58].map(distance =>
            anchorAt(THREE.MathUtils.clamp(position + distance / length, .028, .987))),
          lift: flower === 1 ? .065 : flower === 2 ? -.055 : .022,
        })
      }
    }
    for (let i = 0; i < count; i++) {
      const rhythm = i * 1.71 + stemIndex * 2.43 + galleryPlants[direction].rotation
      const t = (i + 1.27 + Math.sin(rhythm) * .44) / (count + 1.82)
      const sign = i % 2 ? 1 : -1
      const lean = 1.06 + Math.sin(rhythm * 1.18) * .58 + Math.cos(rhythm * .49) * .28
      const scale = style.leafScale * (1.12 - t * .33) * (.58 + .55 * (1 + Math.cos(rhythm * 2.15)) / 2)
      function fitLeaf(position: number, loosen: number) {
        curve.getPointAt(position, stemPoint)
        clearStemPoint(stemPoint, spec.radius * (1 - .73 * position) + .006, stalkBounds)
        if (isVisible && !isVisible(stemPoint)) return false
        const wallYaw = vineWallYaw(stemPoint)
        transform.position.set(
          stemPoint.x + Math.sin(wallYaw) * .045,
          stemPoint.y - .012,
          stemPoint.z + Math.cos(wallYaw) * .045,
        )
        transform.rotation.set(
          (.22 + .35 * Math.sin(rhythm * 2.7)) * loosen,
          wallYaw + Math.cos(rhythm * 1.24) * .64 * loosen,
          sign * lean,
          'YXZ',
        )
        const adjustedScale = scale * (.78 + .22 * loosen)
        transform.scale.set(adjustedScale * (.78 + .25 * Math.sin(rhythm)), adjustedScale, adjustedScale)
        transform.updateMatrix()
        leafBounds.copy(outlineBounds).applyMatrix4(transform.matrix)
        clearCornerStone(transform.position, leafBounds)
        transform.updateMatrix()
        petioleEnd.set(0, .042, .003).applyMatrix4(transform.matrix)
        if (petioleEnd.distanceToSquared(stemPoint) >= .19 ** 2) return false
        return !isVisible || leafEdges.every(edge => isVisible(edgeInScene.copy(edge).applyMatrix4(transform.matrix)))
      }
      const nearby = .19 / length
      if (!fitLeaf(t, 1) && !fitLeaf(t, .39) &&
        !fitLeaf(Math.max(.025, t - nearby), .39) && !fitLeaf(Math.min(.985, t + nearby), .39)) continue
      petioleBend.copy(stemPoint).lerp(petioleEnd, .55)
      petioleBend.y += .014
      setStalk(leafStalks, stalk, bladeIndex * 2, stemPoint, petioleBend)
      setStalk(leafStalks, stalk, bladeIndex * 2 + 1, petioleBend, petioleEnd)
      blades.setMatrixAt(bladeIndex, transform.matrix)
      blades.setColorAt(bladeIndex, greens[(i + stemIndex * 3) % greens.length]!)
      bladeIndex++
    }
  }
  blades.count = bladeIndex
  leafStalks.count = bladeIndex * 2
  const stemsMesh = mergeGeometries(branches, false)
  branches.forEach(branch => branch.dispose())
  if (stemsMesh) {
    geometries.push(stemsMesh)
    group.add(new THREE.Mesh(stemsMesh, wood))
  }
  const flowers = createVineFlowers(flowerAnchors, direction, wood, isVisible)
  group.add(leafStalks, blades, flowers.pedicels, flowers.petals, flowers.centers)
  group.traverse(object => {
    if (object instanceof THREE.Mesh) object.raycast = () => {}
  })
  return {
    group,
    dispose() {
      blades.dispose()
      leafStalks.dispose()
      flowers.dispose()
      leafMap?.dispose()
      shadowMap?.dispose()
      soilMap?.dispose()
      geometries.forEach(geometry => geometry.dispose())
      materials.forEach(material => material.dispose())
    },
  }
}
