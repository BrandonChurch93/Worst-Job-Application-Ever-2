import * as THREE from 'three'
import { underlit } from '../../arena/lava/under'
import { hash01 } from '../../core/random'
import { studio } from '../../post/studio'
import { UNDERLIT, rimlit } from './kit'
import type { Model } from './model'
import { HULL, LEG } from './numbers'

export const ARMOUR = {
  ridge: { xs: [150, 40, -75, -190], long: [170, 240, 310, 390], r: 30, in: 22, fan: [0.4, 0.05, -0.3, -0.62], out: 0.78, up: 0.56 },
  knee: { long: 190, r: 26, aim: [0.3, 0, 1] },
  kneeSeam: { r: 30, tube: 4, out: 24 },
  greave: { thick: 9, gap: 3, shape: [[0.08, -0.5], [0.16, 0.74], [0.52, 0.92], [0.9, 0.5], [0.96, -0.36], [0.5, -0.78]], cap: [0.2, 0.78], capTall: 7, slit: [0.66, 0.9], slitTall: 3.5, top: [0.7, 9, 3] },
  plates: [{ at: [-250, 190, HULL.top + 34], size: [210, 150], tilt: 0.5, turn: 0.12 }, { at: [205, 196, HULL.top + 10], size: [230, 170], tilt: 0.72, turn: -0.1 }],
  plate: { sides: 9, edge: 0.9, thick: 12 },
  helm: {
    x: 225, deep: 170, hinge: [150, 205], bevel: 6, flare: 0.62, snarl: 0.16, roar: 1.45,
    outline: [[150, 205], [170, 300], [142, 392], [80, 452], [0, 472], [0, 374], [70, 354], [100, 300], [100, 205]],
    slit: { y: [8, 122], z: 414, high: 44, deep: 22, shape: [[8, 12], [64, 26], [122, 5], [122, -4], [64, -17], [8, -24]] },
    pupil: [[0, 34], [15, 0], [0, -34], [-15, 0]],
    edge: { y: 98, z: [210, 300], wide: 7 },
    throat: { thick: 5, z: [372, 470], line: 6, hot: 396 },
    crown: [{ at: [300, 150, 372], aim: [-0.25, 0.75, 0.6], long: 300, r: 30 }, { at: [290, 96, 436], aim: [-0.35, 0.35, 0.87], long: 400, r: 32 }, { at: [330, 34, 462], aim: [-0.3, 0.08, 0.95], long: 310, r: 26 }]
  },
  ribs: { xs: [200, 100, 0, -100, -200], out: 46, down: 105, deep: 190, end: 30, r: 14, parts: 10, lean: 24 },
  core: { deep: 100, r: 22, flames: 11, ring0: 24, tongue: [70, 150], wide: [13, 26], fire: [[1.7, 0.5, 0.05], [2.2, 1.3, 0.2]], flick: [5, 13], crust: 66, kept: 0.5, rings: 3, ring: 86, tube: 8, turn: [0.9, -0.6, 0.4], white: [3.4, 2.5, 1.3], dim: [1.5, 0.55, 0.1], beat: 4.3 },
  seam: { long: 520, wide: 6, hot: [2.2, 0.62, 0.1] },
  shed: { up: 560, pull: 2600, fore: 520, out: 430, floor: 44, roll: 1.9, pitch: 0.5, yaw: 0.8 },
  cable: { side: [240, 130, 20, -90, -200, -290], rear: [-110, -40, 40, 110], high: HULL.belly + 26, sag: [90, 170], r: 7, hang: [110, 210], sway: 0.16, slow: 1.7, rubber: 0x08080a, parts: 10 },
  sides: 5,
  facets: 4,
  flat: 0.55,
  uneven: [0.72, 1.28],
  grade: [0.5, 0.78],
  snapped: [3, 8, 11],
  snap: [0.42, 0.5],
  ember: [0.5, 0.05, 0.015],
  tipGlow: [1, 0.4, 0.06],
  glow: [2, 0.1, 0.55],
  steel: 0x0c0d10,
  pitch: 0x020203,
  vents: { xs: [-185, -110, -35, 40, 115, 190], tall: [60, 130], wide: [9, 15] },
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

export interface Dressed { tall: number; time: number; glow: number; open: number; roar: number; core: number; shed: number }

export function makeArmour(m: Model): { pose(d: Dressed): void; helm: THREE.Group } {
  const steel = rimlit(underlit(studio(new THREE.MeshStandardMaterial({ color: ARMOUR.steel, roughness: 0.42, metalness: 0.75 })), UNDERLIT.reach, UNDERLIT.strength))
  const hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.hot[0], ARMOUR.hot[1], ARMOUR.hot[2]), toneMapped: false })
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.eye[0], ARMOUR.eye[1], ARMOUR.eye[2]), toneMapped: false })
  const grown: THREE.Object3D[] = []
  const dark = new THREE.MeshBasicMaterial({ color: ARMOUR.pitch })
  const cast = <T extends THREE.Mesh>(mesh: T): T => { mesh.castShadow = true; return mesh }
  const ember = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.ember[0], ARMOUR.ember[1], ARMOUR.ember[2]), toneMapped: false })
  const tipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.tipGlow[0], ARMOUR.tipGlow[1], ARMOUR.tipGlow[2]), transparent: true, opacity: ARMOUR.glow[2], blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  let nth = 0
  const spike = (parent: THREE.Object3D, at: V3, aim: V3, long: number, r: number, grows = true): void => {
    const n = nth++
    const tall = long * (ARMOUR.uneven[0] + (ARMOUR.uneven[1] - ARMOUR.uneven[0]) * hash01(n, 1, 95))
    const blade = new THREE.Group()
    const part = (from: number, to: number, mat: THREE.Material, casts: boolean): void => {
      const geo = new THREE.CylinderGeometry(r * (1 - to), r * (1 - from), tall * (to - from), ARMOUR.facets)
      geo.translate(0, (tall * (from + to)) / 2, 0)
      const piece = new THREE.Mesh(geo, mat)
      piece.castShadow = casts
      blade.add(piece)
    }
    if ((ARMOUR.snapped as readonly number[]).includes(n)) {
      part(0, ARMOUR.snap[0], steel, true)
      part(ARMOUR.snap[0], ARMOUR.snap[1], ember, false)
    } else {
      part(0, ARMOUR.grade[0], steel, true)
      part(ARMOUR.grade[0], ARMOUR.grade[1], ember, false)
      part(ARMOUR.grade[1], 1, hot, false)
      const from = ARMOUR.grade[1] - ARMOUR.glow[1]
      const sheath = new THREE.CylinderGeometry(0, r * (1 - ARMOUR.grade[1]) * ARMOUR.glow[0], tall * (1 - from), ARMOUR.facets, 1, true)
      sheath.translate(0, (tall * (from + 1)) / 2, 0)
      blade.add(new THREE.Mesh(sheath, tipMat))
    }
    blade.scale.set(1, 1, ARMOUR.flat)
    blade.rotation.y = Math.PI * hash01(n, 2, 95)
    const g = new THREE.Group()
    g.add(blade)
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
    const liner = put(new THREE.Mesh(new THREE.BoxGeometry(H.deep - 8, H.throat.thick, H.throat.z[1] - H.throat.z[0]), dark), H.x + H.deep / 2, -H.throat.thick / 2, (H.throat.z[0] + H.throat.z[1]) / 2)
    const lip = put(new THREE.Mesh(new THREE.BoxGeometry(H.deep + 2 * H.bevel + 2, H.throat.line, H.throat.line), hot), H.x + H.deep / 2, -H.throat.thick - 1, H.throat.hot)
    half.add(cast(new THREE.Mesh(shell, steel)), slit, edge, liner, lip)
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
    A.ridge.xs.forEach((x, i) => spike(m.body, [x, side * (HULL.hy - A.ridge.in), HULL.top - 6], [A.ridge.fan[i]!, side * A.ridge.out, A.ridge.up], A.ridge.long[i]!, A.ridge.r))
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
  const crust = new THREE.IcosahedronGeometry(C0.crust, 1)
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
  const flames = Array.from({ length: C0.flames }, (_, i) => {
    const a = (i / C0.flames) * 2 * Math.PI
    const tall = C0.tongue[0] + (C0.tongue[1] - C0.tongue[0]) * hash01(i, 1, 94)
    const geo = new THREE.ConeGeometry(C0.wide[0] + (C0.wide[1] - C0.wide[0]) * hash01(i, 2, 94), tall, A.sides)
    geo.translate(0, tall / 2, 0)
    geo.rotateX(Math.PI / 2)
    const c = C0.fire[i % 2]!
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(Math.cos(a) * C0.ring0, Math.sin(a) * C0.ring0, -C0.ring0)
    mesh.rotation.set(-Math.sin(a) * 0.35, Math.cos(a) * 0.35, 0)
    return { mesh, mat, c, speed: C0.flick[0] + (C0.flick[1] - C0.flick[0]) * hash01(i, 3, 94), phase: 6.283 * hash01(i, 4, 94) }
  })
  const ventFire = new THREE.Group()
  const licks = [1, -1].flatMap((side) => A.vents.xs.map((x, i) => {
    const n = i + (side > 0 ? 0 : A.vents.xs.length)
    const tall = A.vents.tall[0] + (A.vents.tall[1] - A.vents.tall[0]) * hash01(n, 5, 94)
    const geo = new THREE.ConeGeometry(A.vents.wide[0] + (A.vents.wide[1] - A.vents.wide[0]) * hash01(n, 6, 94), tall, A.sides)
    geo.translate(0, tall / 2, 0)
    geo.rotateX(Math.PI / 2)
    const c = C0.fire[n % 2]!
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, side * (HULL.hy - 14), HULL.top + 2)
    ventFire.add(mesh)
    return { mesh, mat, c, speed: C0.flick[0] + (C0.flick[1] - C0.flick[0]) * hash01(n, 7, 94), phase: 6.283 * hash01(n, 8, 94) }
  }))
  m.body.add(ventFire)
  grown.push(ventFire)
  core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(C0.r, 1), coreMat), ...flames.map((f) => f.mesh), slag, ...spun)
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
  const G = A.greave
  const sideways = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0))
  const greave = (parent: THREE.Object3D, long: number, R: number, deep: number, knee: number, capped: boolean): void => {
    for (const side of [1, -1]) {
      const shape = new THREE.Shape()
      G.shape.forEach((q, i) => { const x = q[0] * long, z = q[1] * (deep + 16); if (i === 0) shape.moveTo(x, z); else shape.lineTo(x, z) })
      const geo = new THREE.ExtrudeGeometry(shape, { depth: G.thick, bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 1 }).applyMatrix4(sideways)
      const plate = cast(new THREE.Mesh(geo, steel))
      plate.position.y = side > 0 ? R + G.gap + G.thick : -R - G.gap
      const from = knee > 0 ? G.slit[0] : 1 - G.slit[1], to = knee > 0 ? G.slit[1] : 1 - G.slit[0]
      const slit = new THREE.Mesh(new THREE.BoxGeometry((to - from) * long, 2, G.slitTall), hot)
      slit.position.set(((from + to) / 2) * long, side * (R + G.gap + G.thick + 3.5), 4)
      parent.add(plate, slit)
      grown.push(plate, slit)
    }
    if (!capped) return
    const cap = cast(new THREE.Mesh(new THREE.BoxGeometry((G.cap[1] - G.cap[0]) * long, 2 * R - 8, G.capTall), steel))
    cap.position.set(((G.cap[0] + G.cap[1]) / 2) * long, 0, deep + 4 + G.capTall / 2)
    const line = new THREE.Mesh(new THREE.BoxGeometry((G.cap[1] - G.cap[0]) * long * G.top[0], G.top[1], G.top[2]), hot)
    line.position.set(cap.position.x, 0, deep + 4 + G.capTall + G.top[2] / 2)
    parent.add(cap, line)
    grown.push(cap, line)
  }
  for (const leg of m.legs) {
    greave(leg.upper, LEG.a, 50, 22, 1, true)
    greave(leg.lower, LEG.b, 44, 20, -1, true)
    spike(leg.upper, [LEG.a - 16, 0, 14], A.knee.aim, A.knee.long, A.knee.r)
    for (const side of [1, -1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(A.kneeSeam.r, A.kneeSeam.tube, A.facets, 14), hot)
      ring.rotation.x = Math.PI / 2
      ring.position.set(LEG.a, side * A.kneeSeam.out, 0)
      leg.upper.add(ring)
      grown.push(ring)
    }
  }

  const pose = (d: Dressed): void => {
    const on = d.tall > 0
    swing.forEach((g, i) => { g.visible = on; g.scale.setScalar(Math.max(0.001, d.tall)); g.rotation.set(A.cable.sway * Math.sin(d.time * A.cable.slow + i * 1.9), A.cable.sway * Math.sin(d.time * A.cable.slow * 0.8 + i * 2.7), 0) })
    for (const g of grown) { g.visible = on; if (on) g.scale.setScalar(Math.max(0.001, d.tall)) }
    if (!on) return
    const beat = 0.7 + 0.3 * Math.sin(d.time * A.beat)
    hot.color.setRGB(A.hot[0] * beat * d.glow, A.hot[1] * beat * d.glow, A.hot[2] * beat * d.glow)
    const S = A.shed
    const lands = (S.up + Math.sqrt(S.up * S.up + 2 * S.pull * (H.hinge[1] - S.floor))) / S.pull
    const t = Math.min(Math.max(0, d.shed), lands)
    const k = t / lands
    for (const h of halves) {
      h.half.position.set(H.x + S.fore * t, h.side * (H.hinge[0] + S.out * t), H.hinge[1] + S.up * t - 0.5 * S.pull * t * t)
      h.half.rotation.set(-h.side * (H.flare * d.open + (H.roar - H.flare) * d.roar + S.roll * k), S.pitch * k, h.side * S.yaw * k)
    }
    const pulse = 0.82 + 0.18 * Math.sin(d.time * C0.beat)
    coreMat.color.setRGB((C0.dim[0] + (C0.white[0] - C0.dim[0]) * d.core) * pulse, (C0.dim[1] + (C0.white[1] - C0.dim[1]) * d.core) * pulse, (C0.dim[2] + (C0.white[2] - C0.dim[2]) * d.core) * pulse)
    spun.forEach((g, i) => { g.rotation.z = d.time * C0.turn[i]! })
    slag.rotation.set(d.time * 0.21, d.time * 0.13, 0)
    for (const f of [...flames, ...licks]) {
      const lick = Math.abs(Math.sin(d.time * f.speed + f.phase))
      f.mesh.scale.set(0.8 + 0.3 * lick, 0.8 + 0.3 * lick, (0.5 + 0.8 * lick) * (0.55 + 0.45 * d.core))
      const lit = (0.45 + 0.55 * d.core) * (0.7 + 0.3 * lick)
      f.mat.color.setRGB(f.c[0] * lit, f.c[1] * lit, f.c[2] * lit)
    }
  }
  return { pose, helm }
}
