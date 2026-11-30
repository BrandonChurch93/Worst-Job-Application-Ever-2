import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { zoneAt } from '../../draw'
import { chance, FIRE } from '../../fire'
import { BALL } from '../../layout'
import { local, type Zone } from '../zone'

// The colours of the flame from the ball to its far end, of an ember and of a scorch ring's rim, in linear light.
const FLAME: [number, number, number][] = [[1.3, 0.85, 0.3], [1.2, 0.4, 0.05], [0.5, 0.07, 0.01]]
const EMBER: [number, number, number] = [3.2, 1.3, 0.25]
const RIM: [number, number, number] = [1.6, 0.45, 0.05]

export interface Fire { flames: THREE.InstancedMesh; embers: THREE.InstancedMesh; scorch: THREE.InstancedMesh; rims: THREE.InstancedMesh }

const faded = (g: THREE.BufferGeometry, level: (x: number, y: number) => number): THREE.BufferGeometry => {
  const p = g.getAttribute('position')
  const c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) c.fill(level(p.getX(i), p.getY(i)), i * 3, i * 3 + 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return g
}
const disc = (): THREE.BufferGeometry => faded(new THREE.CircleGeometry(1, 24), (x, y) => 1 - Math.min(1, Math.hypot(x, y)))
const hoop = (): THREE.BufferGeometry => {
  const mid = (FIRE.scorch[0]! + FIRE.scorch[1]!) / 2
  const half = (FIRE.scorch[1]! - FIRE.scorch[0]!) / 2
  return faded(new THREE.RingGeometry(FIRE.scorch[0]!, FIRE.scorch[1]!, 48, 2), (x, y) => Math.max(0, 1 - Math.abs(Math.hypot(x, y) - mid) / half))
}

export function buildFire(group: THREE.Object3D, glow: () => THREE.MeshBasicMaterial): Fire {
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, count: number, name: string, order: number): THREE.InstancedMesh => {
    const o = new THREE.InstancedMesh(g, m, Math.max(1, count))
    o.name = name
    o.count = 0
    o.visible = false
    o.frustumCulled = false
    o.renderOrder = order
    o.userData.order = order
    o.setColorAt(0, new THREE.Color(1, 1, 1))
    group.add(o)
    return o
  }
  const lit = (): THREE.MeshBasicMaterial => {
    const m = glow()
    m.vertexColors = true
    return m
  }
  const soot = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcColorFactor })
  const scorch = mesh(hoop(), soot, FIRE.marks, 'fire-scorch', 5)
  const rims = mesh(hoop(), lit(), FIRE.marks, 'fire-rims', 6)
  const flames = mesh(disc(), lit(), FIRE.tongues, 'fire-flames', 6)
  const embers = mesh(disc(), lit(), FIRE.marks * FIRE.embers, 'fire-embers', 6)
  return { flames, embers, scorch, rims }
}

const m4 = new THREE.Matrix4()
const tint = new THREE.Color()
const mid = new THREE.Vector3()
const out = new THREE.Vector3()
const side = new THREE.Vector3()
const up = new THREE.Vector3()
const turn = new THREE.Quaternion()
const flat = new THREE.Quaternion()
const size = new THREE.Vector3()
const basis = new THREE.Matrix4()

const facing = (eye: THREE.Vector3 | null): THREE.Quaternion => {
  if (!eye) return turn.identity()
  out.copy(eye).sub(mid).normalize()
  side.set(0, 1, 0).cross(out)
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0)
  side.normalize()
  up.crossVectors(out, side)
  return turn.setFromRotationMatrix(basis.makeBasis(side, up, out))
}

const done = (o: THREE.InstancedMesh, n: number): void => {
  o.count = n
  o.visible = n > 0
  if (n === 0) return
  o.instanceMatrix.needsUpdate = true
  if (o.instanceColor) o.instanceColor.needsUpdate = true
  o.computeBoundingSphere()
}

export function poseFire(f: Fire, z: Zone, ctx: RealContext, eye: THREE.Vector3 | null): void {
  let marks = 0
  let rims = 0
  let embers = 0
  for (const s of ctx.list) {
    if (s.part !== 'table-lights' || !s.id.startsWith('burn.') || !s.v || zoneAt(s.y) !== z.id || marks >= FIRE.marks) continue
    const age = s.v[0]!
    const serial = s.v[1] ?? 0
    const p = local(z, s.x, s.y, s.z0)
    const r = BALL * (0.85 + 0.3 * chance(serial, 1))
    const dark = FIRE.dark * Math.min(1, age / 0.05)
    f.scorch.setMatrixAt(marks, m4.compose(mid.set(p[0], p[1], p[2] + FIRE.lift), flat.identity(), size.set(r, r, 1)))
    f.scorch.setColorAt(marks++, tint.setRGB(dark, dark, dark))
    if (age < FIRE.glow) {
      const k = 1 - age / FIRE.glow
      f.rims.setMatrixAt(rims, m4.compose(mid.set(p[0], p[1], p[2] + FIRE.lift + 1), flat.identity(), size.set(r, r, 1)))
      f.rims.setColorAt(rims++, tint.setRGB(RIM[0] * k, RIM[1] * k, RIM[2] * k))
    }
    if (age < FIRE.emberSeconds) {
      const a = age / FIRE.emberSeconds
      for (let j = 0; j < FIRE.embers; j++) {
        const way = chance(serial, j + 2) * 6.283185307179586
        const far = FIRE.emberFar * BALL * (0.35 + 0.65 * chance(serial, j + 40)) * (1 - (1 - a) * (1 - a))
        const high = BALL * (0.3 + FIRE.emberRise * chance(serial, j + 80) * a)
        mid.set(p[0] + Math.cos(way) * far, p[1] + Math.sin(way) * far, p[2] + high)
        const r2 = FIRE.emberSize * BALL * (1 - 0.6 * a)
        f.embers.setMatrixAt(embers, m4.compose(mid, facing(eye), size.set(r2, r2, 1)))
        f.embers.setColorAt(embers++, tint.setRGB(EMBER[0] * (1 - a), EMBER[1] * (1 - a), EMBER[2] * (1 - a)))
      }
    }
  }
  done(f.scorch, marks)
  done(f.rims, rims)
  done(f.embers, embers)
  let n = 0
  const fire = ctx.byId.get('show.fire')
  if (fire && fire.v && zoneAt(fire.y) === z.id) {
    const level = fire.v[0]!
    const tick = Math.floor(fire.v[1]! * FIRE.hz)
    const pts: [number, number, number][] = [local(z, fire.x, fire.y, fire.z0)]
    const way = ctx.byId.get('show.trail')
    if (way && way.v) for (let i = 3; i + 3 <= way.v.length; i += 3) pts.push(local(z, way.v[i]!, way.v[i + 1]!, way.v[i + 2]!))
    const legs: number[] = []
    for (let i = 1; i < pts.length; i++) legs.push(Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]))
    const whole = legs.reduce((s, l) => s + l, 0)
    for (let j = 0; j < FIRE.tongues; j++) {
      const u = (j + 0.5) / FIRE.tongues
      let left = Math.min(whole, u * FIRE.long * BALL)
      if (u * FIRE.long * BALL > whole + BALL && whole > 0) break
      let i = 0
      while (i < legs.length - 1 && left > legs[i]!) left -= legs[i++]!
      const k = legs.length > 0 && legs[i]! > 1e-3 ? Math.min(1, left / legs[i]!) : 0
      const a = pts[Math.min(i, pts.length - 1)]!
      const b = pts[Math.min(i + 1, pts.length - 1)]!
      const lick = (chance(j, tick) - 0.5) * 2 * FIRE.lick * BALL * (0.3 + u)
      const high = FIRE.rise * BALL * (whole > 0 ? u : (j / FIRE.tongues) * 1.6) * (0.5 + chance(j + 7, tick))
      const dx = b[0] - a[0]
      const dy = b[1] - a[1]
      const d = Math.hypot(dx, dy) || 1
      mid.set(a[0] + dx * k - (dy / d) * lick, a[1] + dy * k + (dx / d) * lick, a[2] + high)
      const r = BALL * 0.5 * (FIRE.wide[0]! + (FIRE.wide[1]! - FIRE.wide[0]!) * u) * (0.8 + 0.4 * chance(j + 3, tick))
      const c0 = u < 0.3 ? FLAME[0]! : FLAME[1]!
      const c1 = u < 0.3 ? FLAME[1]! : FLAME[2]!
      const w = u < 0.3 ? u / 0.3 : (u - 0.3) / 0.7
      const lit = level * (1 - 0.6 * u)
      f.flames.setMatrixAt(n, m4.compose(mid, facing(eye), size.set(r, r, 1)))
      f.flames.setColorAt(n++, tint.setRGB((c0[0] + (c1[0] - c0[0]) * w) * lit, (c0[1] + (c1[1] - c0[1]) * w) * lit, (c0[2] + (c1[2] - c0[2]) * w) * lit))
    }
  }
  done(f.flames, n)
}
