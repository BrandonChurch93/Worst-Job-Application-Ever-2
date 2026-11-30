import * as THREE from 'three'
import { underlit } from '../../arena/lava/under'
import { hash01 } from '../../core/random'
import { studio } from '../../post/studio'
import { UNDERLIT } from './kit'
import type { Model } from './model'
import { HULL, LEG } from './numbers'

export const ARMOUR = {
  horn: { long: 330, r: 34, at: [HULL.hx - 50, HULL.hy - 12, HULL.top - 40], aim: [0.78, 0.52, 0.34] },
  spine: { xs: [200, 80, -40, -160], long: [190, 260, 230, 170], r: 26, aim: [-0.42, 0.7, 0.58] },
  tail: { long: 300, r: 30, at: [-HULL.hx - 150, 70, HULL.top - 30], aim: [-0.86, 0.34, 0.38] },
  knee: { long: 170, r: 24, aim: [0.3, 0, 1] },
  plate: { at: [-250, 190, HULL.top + 34], size: [210, 150], tilt: 0.5, sides: 9, edge: 0.9, thick: 10 },
  cable: { side: [240, 130, 20, -90, -200, -290], rear: [-110, -40, 40, 110], high: HULL.belly + 26, sag: [90, 170], r: 7, hang: [110, 210], sway: 0.16, slow: 1.7, rubber: 0x08080a, parts: 10 },
  sides: 5,
  tip: 0.34,
  steel: 0x101114,
  hot: [2.4, 0.6, 0.08],
  beat: 3.1
} as const

type V3 = readonly [number, number, number]
const up = new THREE.Vector3(0, 1, 0)

export function makeArmour(m: Model): { pose(tall: number, time: number, glow: number): void } {
  const steel = underlit(studio(new THREE.MeshStandardMaterial({ color: ARMOUR.steel, roughness: 0.42, metalness: 0.75 })), UNDERLIT.reach, UNDERLIT.strength)
  const hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.hot[0], ARMOUR.hot[1], ARMOUR.hot[2]), toneMapped: false })
  const grown: THREE.Group[] = []
  const spike = (parent: THREE.Object3D, at: V3, aim: V3, long: number, r: number): void => {
    const body = new THREE.ConeGeometry(r, long, ARMOUR.sides)
    body.translate(0, long / 2, 0)
    const tip = new THREE.ConeGeometry(r * ARMOUR.tip * 1.06, long * ARMOUR.tip, ARMOUR.sides)
    tip.translate(0, long * (1 - ARMOUR.tip / 2) + 1, 0)
    const g = new THREE.Group()
    const a = new THREE.Mesh(body, steel)
    a.castShadow = true
    g.add(a, new THREE.Mesh(tip, hot))
    g.position.set(at[0], at[1], at[2])
    g.quaternion.setFromUnitVectors(up, new THREE.Vector3(aim[0], aim[1], aim[2]).normalize())
    parent.add(g)
    grown.push(g)
  }
  const A = ARMOUR
  for (const side of [1, -1]) {
    spike(m.body, [A.horn.at[0], side * A.horn.at[1], A.horn.at[2]], [A.horn.aim[0], side * A.horn.aim[1], A.horn.aim[2]], A.horn.long, A.horn.r)
    A.spine.xs.forEach((x, i) => spike(m.body, [x, side * (HULL.hy - 8), HULL.top - 6], [A.spine.aim[0], side * A.spine.aim[1], A.spine.aim[2]], A.spine.long[i]!, A.spine.r))
    spike(m.body, [A.tail.at[0], side * A.tail.at[1], A.tail.at[2]], [A.tail.aim[0], side * A.tail.aim[1], A.tail.aim[2]], A.tail.long, A.tail.r)
    const shape = new THREE.Shape()
    for (let i = 0; i < A.plate.sides; i++) {
      const a = (i / A.plate.sides) * 2 * Math.PI
      const k = 1 + A.plate.edge * (hash01(i, side + 2, 97) - 0.5)
      const x = Math.cos(a) * A.plate.size[0] * 0.5 * k, y = Math.sin(a) * A.plate.size[1] * 0.5 * k
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: A.plate.thick, bevelEnabled: false }), steel)
    plate.castShadow = true
    const hold = new THREE.Group()
    hold.add(plate)
    hold.position.set(A.plate.at[0], side * A.plate.at[1], A.plate.at[2])
    hold.rotation.set(side * A.plate.tilt, 0.12, 0)
    m.body.add(hold)
    grown.push(hold)
  }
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

  const pose = (tall: number, time: number, glow: number): void => {
    const on = tall > 0
    swing.forEach((g, i) => { g.visible = on; g.scale.setScalar(Math.max(0.001, tall)); g.rotation.set(A.cable.sway * Math.sin(time * A.cable.slow + i * 1.9), A.cable.sway * Math.sin(time * A.cable.slow * 0.8 + i * 2.7), 0) })
    for (const g of grown) { g.visible = on; if (on) g.scale.setScalar(Math.max(0.001, tall)) }
    if (!on) return
    const beat = 0.7 + 0.3 * Math.sin(time * A.beat)
    hot.color.setRGB(A.hot[0] * beat * glow, A.hot[1] * beat * glow, A.hot[2] * beat * glow)
  }
  return { pose }
}
