import * as THREE from 'three'
import { underlit } from '../../arena/lava/under'
import { hash01 } from '../../core/random'
import { studio } from '../../post/studio'
import { UNDERLIT } from './kit'
import type { Model } from './model'
import { HULL, LEG } from './numbers'

export const ARMOUR = {
  tusk: { long: 330, r: 34, at: [HULL.hx - 50, HULL.hy - 12, HULL.top - 40], aim: [0.78, 0.52, 0.34] },
  ridge: { xs: [150, 40, -75, -190], long: [170, 240, 310, 390], r: 30, in: 22, aim: [-0.55, 0.2, 0.81] },
  tail: { long: 300, r: 30, at: [-HULL.hx - 150, 70, HULL.top - 30], aim: [-0.86, 0.34, 0.38] },
  knee: { long: 190, r: 26, aim: [0.3, 0, 1] },
  plates: [{ at: [-250, 190, HULL.top + 34], size: [210, 150], tilt: 0.5, turn: 0.12 }, { at: [205, 196, HULL.top + 10], size: [230, 170], tilt: 0.72, turn: -0.1 }],
  plate: { sides: 9, edge: 0.9, thick: 12 },
  helm: {
    x: 225, deep: 170, hinge: [150, 205], bevel: 6, flare: 0.62, snarl: 0.16,
    outline: [[150, 205], [170, 300], [142, 392], [80, 452], [0, 472], [0, 374], [70, 354], [100, 300], [100, 205]],
    slit: { y: [8, 122], z: 414, high: 44, deep: 22, shape: [[8, 12], [64, 26], [122, 5], [122, -4], [64, -17], [8, -24]] },
    pupil: [[0, 34], [15, 0], [0, -34], [-15, 0]],
    edge: { y: 98, z: [210, 300], wide: 7 },
    crown: [{ at: [300, 150, 372], aim: [-0.25, 0.75, 0.6], long: 300, r: 30 }, { at: [290, 96, 436], aim: [-0.35, 0.35, 0.87], long: 400, r: 32 }, { at: [330, 34, 462], aim: [-0.3, 0.08, 0.95], long: 310, r: 26 }]
  },
  ribs: { xs: [200, 100, 0, -100, -200], out: 46, down: 105, deep: 190, end: 30, r: 14, parts: 10, lean: 24 },
  core: { deep: 100, r: 56, crust: 66, kept: 0.5, rings: 3, ring: 86, tube: 8, turn: [0.9, -0.6, 0.4], white: [3.4, 2.5, 1.3], dim: [1.5, 0.55, 0.1], beat: 4.3 },
  seam: { long: 520, wide: 6, hot: [2.2, 0.62, 0.1] },
  cable: { side: [240, 130, 20, -90, -200, -290], rear: [-110, -40, 40, 110], high: HULL.belly + 26, sag: [90, 170], r: 7, hang: [110, 210], sway: 0.16, slow: 1.7, rubber: 0x08080a, parts: 10 },
  sides: 5,
  tip: 0.34,
  steel: 0x0c0d10,
  hot: [2.4, 0.6, 0.08],
  eye: [2.6, 0.2, 0.05],
  beat: 3.1
} as const

type V3 = readonly [number, number, number]
const along = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))
export const blade = (points: readonly (readonly [number, number])[], side: number, deep: number): THREE.BufferGeometry => {
  const shape = new THREE.Shape()
  points.forEach((q, i) => { if (i === 0) shape.moveTo(side * q[0], q[1]); else shape.lineTo(side * q[0], q[1]) })
  return new THREE.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false }).applyMatrix4(along)
}
const up = new THREE.Vector3(0, 1, 0)

export interface Dressed { tall: number; time: number; glow: number; open: number; core: number }

export function makeArmour(m: Model): { pose(d: Dressed): void; helm: THREE.Group } {
  const steel = underlit(studio(new THREE.MeshStandardMaterial({ color: ARMOUR.steel, roughness: 0.42, metalness: 0.75 })), UNDERLIT.reach, UNDERLIT.strength)
  const hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.hot[0], ARMOUR.hot[1], ARMOUR.hot[2]), toneMapped: false })
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.eye[0], ARMOUR.eye[1], ARMOUR.eye[2]), toneMapped: false })
  const grown: THREE.Object3D[] = []
  const cast = <T extends THREE.Mesh>(mesh: T): T => { mesh.castShadow = true; return mesh }
  const spike = (parent: THREE.Object3D, at: V3, aim: V3, long: number, r: number, grows = true): void => {
    const body = new THREE.ConeGeometry(r, long, ARMOUR.sides)
    body.translate(0, long / 2, 0)
    const tip = new THREE.ConeGeometry(r * ARMOUR.tip * 1.06, long * ARMOUR.tip, ARMOUR.sides)
    tip.translate(0, long * (1 - ARMOUR.tip / 2) + 1, 0)
    const g = new THREE.Group()
    g.add(cast(new THREE.Mesh(body, steel)), new THREE.Mesh(tip, hot))
    g.position.set(at[0], at[1], at[2])
    g.quaternion.setFromUnitVectors(up, new THREE.Vector3(aim[0], aim[1], aim[2]).normalize())
    parent.add(g)
    if (grows) grown.push(g)
  }
  const A = ARMOUR
  const H = A.helm
  const helm = new THREE.Group()
  const halves = [1, -1].map((side) => {
    const half = new THREE.Group()
    const shape = new THREE.Shape()
    H.outline.forEach((q, i) => { const u = side * (q[0] - H.hinge[0]), v = q[1] - H.hinge[1]; if (i === 0) shape.moveTo(u, v); else shape.lineTo(u, v) })
    const shell = new THREE.ExtrudeGeometry(shape, { depth: H.deep, bevelEnabled: true, bevelSize: H.bevel, bevelThickness: H.bevel, bevelSegments: 1 })
    shell.applyMatrix4(along)
    const put = (mesh: THREE.Mesh, x: number, y: number, z: number): THREE.Mesh => { mesh.position.set(x - H.x, side * (y - H.hinge[0]), z - H.hinge[1]); return mesh }
    const slit = put(new THREE.Mesh(blade(H.slit.shape, side, H.slit.deep), lamp), H.x + H.deep + H.bevel - H.slit.deep / 2, 0, H.slit.z)
    const edge = put(new THREE.Mesh(new THREE.BoxGeometry(H.edge.wide, H.edge.wide, H.edge.z[1] - H.edge.z[0]), hot), H.x + H.deep + H.bevel, H.edge.y, (H.edge.z[0] + H.edge.z[1]) / 2)
    half.add(cast(new THREE.Mesh(shell, steel)), slit, edge)
    for (const c of H.crown) {
      const hold = new THREE.Group()
      hold.position.set(-H.x, -side * H.hinge[0], -H.hinge[1])
      spike(hold, [c.at[0], side * c.at[1], c.at[2]], [c.aim[0], side * c.aim[1], c.aim[2]], c.long, c.r, false)
      half.add(hold)
    }
    half.position.set(H.x, side * H.hinge[0], H.hinge[1])
    helm.add(half)
    return { half, side }
  })
  m.body.add(helm)
  grown.push(helm)
  for (const side of [1, -1]) {
    spike(m.body, [A.tusk.at[0], side * A.tusk.at[1], A.tusk.at[2]], [A.tusk.aim[0], side * A.tusk.aim[1], A.tusk.aim[2]], A.tusk.long, A.tusk.r)
    A.ridge.xs.forEach((x, i) => spike(m.body, [x, side * (HULL.hy - A.ridge.in), HULL.top - 6], [A.ridge.aim[0], side * A.ridge.aim[1], A.ridge.aim[2]], A.ridge.long[i]!, A.ridge.r))
    spike(m.body, [A.tail.at[0], side * A.tail.at[1], A.tail.at[2]], [A.tail.aim[0], side * A.tail.aim[1], A.tail.aim[2]], A.tail.long, A.tail.r)
    A.plates.forEach((P, n) => {
      const shape = new THREE.Shape()
      for (let i = 0; i < A.plate.sides; i++) {
        const a = (i / A.plate.sides) * 2 * Math.PI
        const k = 1 + A.plate.edge * (hash01(i, side + 2 + 7 * n, 97) - 0.5)
        const x = Math.cos(a) * P.size[0] * 0.5 * k, y = Math.sin(a) * P.size[1] * 0.5 * k
        if (i === 0) shape.moveTo(x, y)
        else shape.lineTo(x, y)
      }
      const hold = new THREE.Group()
      hold.add(cast(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: A.plate.thick, bevelEnabled: false }), steel)))
      hold.position.set(P.at[0], side * P.at[1], P.at[2])
      hold.rotation.set(side * P.tilt, P.turn, 0)
      m.body.add(hold)
      grown.push(hold)
    })
    const R = A.ribs
    for (const x of R.xs) {
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, side * (HULL.hy - 10), HULL.belly + 6), new THREE.Vector3(x - R.lean * 0.5, side * (HULL.hy + R.out), HULL.belly - R.down), new THREE.Vector3(x - R.lean, side * R.end, HULL.belly - R.deep))
      const rib = cast(new THREE.Mesh(new THREE.TubeGeometry(curve, R.parts, R.r, A.sides), steel))
      m.body.add(rib)
      grown.push(rib)
    }
    const seam = new THREE.Mesh(new THREE.BoxGeometry(A.seam.long, A.seam.wide, A.seam.wide), hot)
    seam.position.set(0, side * (HULL.hy + 2), HULL.belly + 5)
    m.body.add(seam)
    grown.push(seam)
  }
  const C0 = A.core
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(C0.white[0], C0.white[1], C0.white[2]), toneMapped: false })
  const core = new THREE.Group()
  const crust = new THREE.IcosahedronGeometry(C0.crust, 1).toNonIndexed()
  const at = crust.attributes.position as THREE.BufferAttribute
  const kept: number[] = []
  for (let t = 0; t < at.count / 3; t++) if (hash01(t, 3, 99) < C0.kept) for (let k = 0; k < 9; k++) kept.push(at.array[t * 9 + k]!)
  const shell = new THREE.BufferGeometry()
  shell.setAttribute('position', new THREE.Float32BufferAttribute(kept, 3))
  shell.computeVertexNormals()
  const spun = Array.from({ length: C0.rings }, (_, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(C0.ring + 9 * i, C0.tube, A.sides, 24), steel)
    ring.rotation.set(1.1 * i + 0.4, 0.8 * i, 0)
    const hold = new THREE.Group()
    hold.add(ring)
    return hold
  })
  const slag = new THREE.Mesh(shell, steel)
  core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(C0.r, 1), coreMat), slag, ...spun)
  core.position.set(0, 0, HULL.belly - C0.deep)
  m.body.add(core)
  grown.push(core)
  const rubber = underlit(studio(new THREE.MeshStandardMaterial({ color: A.cable.rubber, roughness: 0.85, metalness: 0.1 })), UNDERLIT.reach, UNDERLIT.strength)
  const swing: THREE.Group[] = []
  const cable = (from: V3, to: V3, sag: number): void => {
    const mid = new THREE.Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2 - 2 * sag)
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(from[0], from[1], from[2]), mid, new THREE.Vector3(to[0], to[1], to[2]))
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, A.cable.parts, A.cable.r, A.sides), rubber)
    mesh.castShadow = true
    m.body.add(mesh)
    grown.push(mesh as unknown as THREE.Group)
  }
  const strand = (at: V3, long: number): void => {
    const body = new THREE.CylinderGeometry(A.cable.r * 0.8, A.cable.r * 0.45, long, A.sides)
    body.rotateX(Math.PI / 2)
    body.translate(0, 0, -long / 2)
    const g = new THREE.Group()
    const mesh = new THREE.Mesh(body, rubber)
    mesh.castShadow = true
    g.add(mesh)
    g.position.set(at[0], at[1], at[2])
    m.body.add(g)
    swing.push(g)
  }
  const C = A.cable
  const drop = (i: number, salt: number): number => C.sag[0] + (C.sag[1] - C.sag[0]) * hash01(i, salt, 98)
  for (const side of [1, -1]) {
    for (let i = 0; i + 1 < C.side.length; i++) {
      cable([C.side[i]!, side * (HULL.hy + 6), C.high], [C.side[i + 1]!, side * (HULL.hy + 6), C.high], drop(i, side + 2))
      strand([(C.side[i]! + C.side[i + 1]!) / 2, side * (HULL.hy + 2), C.high], C.hang[0] + (C.hang[1] - C.hang[0]) * hash01(i, side + 5, 98))
    }
  }
  for (let i = 0; i + 1 < C.rear.length; i++) {
    cable([-HULL.hx - 8, C.rear[i]!, C.high], [-HULL.hx - 8, C.rear[i + 1]!, C.high], drop(i, 9))
    strand([-HULL.hx - 4, (C.rear[i]! + C.rear[i + 1]!) / 2, C.high], C.hang[0] + (C.hang[1] - C.hang[0]) * hash01(i, 10, 98))
  }
  for (const leg of m.legs) spike(leg.upper, [LEG.a - 16, 0, 14], A.knee.aim, A.knee.long, A.knee.r)

  const pose = (d: Dressed): void => {
    const on = d.tall > 0
    swing.forEach((g, i) => { g.visible = on; g.scale.setScalar(Math.max(0.001, d.tall)); g.rotation.set(A.cable.sway * Math.sin(d.time * A.cable.slow + i * 1.9), A.cable.sway * Math.sin(d.time * A.cable.slow * 0.8 + i * 2.7), 0) })
    for (const g of grown) { g.visible = on; if (on) g.scale.setScalar(Math.max(0.001, d.tall)) }
    if (!on) return
    const beat = 0.7 + 0.3 * Math.sin(d.time * A.beat)
    hot.color.setRGB(A.hot[0] * beat * d.glow, A.hot[1] * beat * d.glow, A.hot[2] * beat * d.glow)
    for (const h of halves) h.half.rotation.x = -h.side * H.flare * d.open
    const pulse = 0.82 + 0.18 * Math.sin(d.time * C0.beat)
    coreMat.color.setRGB((C0.dim[0] + (C0.white[0] - C0.dim[0]) * d.core) * pulse, (C0.dim[1] + (C0.white[1] - C0.dim[1]) * d.core) * pulse, (C0.dim[2] + (C0.white[2] - C0.dim[2]) * d.core) * pulse)
    spun.forEach((g, i) => { g.rotation.z = d.time * C0.turn[i]! })
    slag.rotation.set(d.time * 0.21, d.time * 0.13, 0)
  }
  return { pose, helm }
}
