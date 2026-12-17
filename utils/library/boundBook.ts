import { BufferGeometry, Float32BufferAttribute } from 'three'

type Point = [number, number, number]

// One unit-sized binding is shared by all copies. The shelf transform sets
// physical dimensions. Keep +X as the entire front cover and +Z as the spine.
export function boundBookGeometry() {
  const geometry = new BufferGeometry()
  const p: number[] = [], uv: number[] = [], indices: number[] = []
  let start = 0
  function group(index: number) {
    geometry.addGroup(start, indices.length - start, index)
    start = indices.length
  }
  function quad(a: Point, b: Point, c: Point, d: Point, u = 0, end = 1) {
    const i = p.length / 3
    p.push(...a, ...b, ...c, ...d)
    uv.push(u, 0, end, 0, end, 1, u, 1)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  // The pressed joint catches a narrow shadow without cropping the cover art.
  const edge = .445
  const joint = [[edge, .5], [.408, .5], [.393, .478], [.38, .478], [.365, .5], [-.5, .5]] as const
  for (let i = 1; i < joint.length; i++) {
    const [z, x] = joint[i - 1]!, [z2, x2] = joint[i]!
    quad([x,-.5,z], [x2,-.5,z2], [x2,.5,z2], [x,.5,z], (edge-z)/(edge+.5), (edge-z2)/(edge+.5))
  }
  group(0)
  const inside = .422
  // Back, inside faces, and the overhanging rims of both boards.
  quad([-.5,-.5,-.5], [-.5,-.5,edge], [-.5,.5,edge], [-.5,.5,-.5])
  for (const s of [-1, 1]) {
    const x = s * .5, inner = s * inside
    const lo = Math.min(x,inner), hi = Math.max(x,inner)
    quad([lo,-.5,-.5], [lo,.5,-.5], [hi,.5,-.5], [hi,-.5,-.5])
    const a = s === 1 ? -.5 : edge, b = s === 1 ? edge : -.5
    quad([inner,-.5,a], [inner,-.5,b], [inner,.5,b], [inner,.5,a])
    const rim = s === 1 ? joint : [[edge,.5],[-.5,.5]] as const
    for (let j = 1; j < rim.length; j++) {
      const [z, width] = rim[j-1]!, [z2, width2] = rim[j]!
      const x1 = s * width, x2 = s * width2
      const l = Math.min(x1,inner), r = Math.max(x1,inner)
      const l2 = Math.min(x2,inner), r2 = Math.max(x2,inner)
      quad([l,.5,z], [r,.5,z], [r2,.5,z2], [l2,.5,z2])
      quad([l2,-.5,z2], [r2,-.5,z2], [r,-.5,z], [l,-.5,z])
    }
  }
  const curve = (x: number) => edge + (.5-edge) * (1-4*x*x)
  for (let j=0; j<12; j++) {
    const a = j/12-.5, b = (j+1)/12-.5
    indices.push(p.length/3, p.length/3+1, p.length/3+2, p.length/3+3, p.length/3+4, p.length/3+5)
    p.push(0,.5,edge, a,.5,curve(a), b,.5,curve(b), 0,-.5,edge, b,-.5,curve(b), a,-.5,curve(a))
    uv.push(.5,0, a+.5,1, b+.5,1, .5,0, b+.5,1, a+.5,1)
  }
  group(1)
  // The paper is inset on three sides. Keep its U axis across the signatures.
  const l = -inside, r = inside, y = .478, z = -.464
  quad([l,y,edge], [r,y,edge], [r,y,z], [l,y,z])
  quad([l,-y,z], [r,-y,z], [r,-y,edge], [l,-y,edge])
  quad([r,-y,z], [l,-y,z], [l,y,z], [r,y,z])
  group(2)
  for (let j=0; j<12; j++) {
    const a = j/12-.5, b = (j+1)/12-.5
    quad([a,-.5,curve(a)], [b,-.5,curve(b)], [b,.5,curve(b)], [a,.5,curve(a)], j/12, (j+1)/12)
  }
  group(3)
  geometry.setIndex(indices)
  geometry.setAttribute('position', new Float32BufferAttribute(p, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}
