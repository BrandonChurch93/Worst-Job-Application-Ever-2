import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { zoneAt } from '../../draw'
import { BALL, table } from '../../layout'
import { HELD, TRAIL, waveAt } from '../../show'
import { local, localBalls, type Zone } from '../zone'

// What the light show draws over the machine, in balls: `flare` is the radius of the light over a lamp a wave passes and `flareLift` how far over the floor it lies, in page pixels; `pieces` is how many pieces the ball's trail is drawn in and `clear` how far behind the ball's middle it begins; `round` is how many sides the ring of the held instant has; `ringEdge` is how bright the pale blue either side of its white middle is, and `ringSharp` how much of the band's width, about its middle, tells the lens that it stands at the ball's distance, so the lens does not spread the band over what lies far behind it.
export const SHOW = { flare: 0.62, flareLift: 9, pieces: 28, clear: 0.42, round: 56, ringEdge: 0.6, ringSharp: 0.5 }
const LAMP: [number, number, number] = [2.6, 1.9, 1.0]
const TAIL: [number, number, number] = [0.3, 1.3, 2.2]
const WHITE: [number, number, number] = [2.2, 2.3, 2.4]
const PALE: [number, number, number] = [0.45, 0.72, 1]

export interface Show { flares: THREE.InstancedMesh; trail: THREE.InstancedMesh; ring: THREE.Mesh; lamps: [number, number, number][]; at: [number, number][] }

const soft = (): THREE.BufferGeometry => {
  const g = new THREE.CircleGeometry(1, 28)
  const p = g.getAttribute('position')
  const c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const k = 1 - Math.min(1, Math.hypot(p.getX(i), p.getY(i)))
    c[i * 3] = k
    c[i * 3 + 1] = k
    c[i * 3 + 2] = k
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return g
}

const band = (): THREE.BufferGeometry => {
  const g = new THREE.PlaneGeometry(1, 1, 1, 2)
  const p = g.getAttribute('position')
  const c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const k = Math.abs(p.getY(i)) < 0.25 ? 1 : 0
    c[i * 3] = k
    c[i * 3 + 1] = k
    c[i * 3 + 2] = k
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return g
}

const hoop = (): THREE.BufferGeometry => {
  const g = new THREE.RingGeometry(1, 2, SHOW.round, 4)
  const p = g.getAttribute('position')
  const c = new Float32Array(p.count * 3)
  const lie = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i))
    const t = Math.round((r - 1) * 4) / 4
    const k = t === 0.5 ? [1, 1, 1] : t === 0 || t === 1 ? [0, 0, 0] : PALE.map((v) => v * SHOW.ringEdge)
    c.set(k, i * 3)
    lie.set([p.getX(i) / r, p.getY(i) / r, t - 0.5], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  g.userData.lie = lie
  return g
}

const still = new THREE.Matrix4()
const kick = new THREE.Matrix4()
const aim = new THREE.Vector3()
const seat = new THREE.Vector3()

// Run for the ring as each picture is drawn: the ring is put where the camera would show it if it looked at the point its path looks at, so a kick of the view moves the picture and not the ring, and the ring's band is not smeared by it.
function hold(this: THREE.Object3D, _r: THREE.WebGLRenderer, _s: THREE.Scene, camera: THREE.Camera): void {
  const ring = this.name === 'show-ring' ? this : this.parent
  const to = ring?.userData.aim as number[] | undefined
  if (!ring || !ring.parent || !to || !(camera as THREE.PerspectiveCamera).isPerspectiveCamera) return
  still.lookAt(camera.position, aim.set(to[0]!, to[1]!, to[2]!), camera.up).transpose()
  kick.extractRotation(camera.matrixWorld).multiply(still)
  seat.copy(ring.position).applyMatrix4(ring.parent.matrixWorld).sub(camera.position).applyMatrix4(kick).add(camera.position)
  this.matrixWorld.setPosition(seat)
}

export function buildShow(group: THREE.Object3D, z: Zone, glow: () => THREE.MeshBasicMaterial): Show {
  const lamps = table.lamps.filter((l) => l.tier === z.tier)
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, count: number, name: string): THREE.InstancedMesh => {
    const o = new THREE.InstancedMesh(g, m, Math.max(1, count))
    o.name = name
    o.count = 0
    o.visible = false
    o.frustumCulled = false
    o.renderOrder = 6
    o.userData.order = 6
    o.setColorAt(0, new THREE.Color(1, 1, 1))
    group.add(o)
    return o
  }
  const lit = glow()
  lit.vertexColors = true
  const flares = mesh(soft(), lit, lamps.length, 'show-flares')
  const streak = glow()
  streak.vertexColors = true
  const trail = mesh(band(), streak, SHOW.pieces, 'show-trail')
  const halo = glow()
  halo.depthTest = false
  halo.vertexColors = true
  const ring = new THREE.Mesh(hoop(), halo)
  ring.name = 'show-ring'
  ring.visible = false
  ring.frustumCulled = false
  ring.renderOrder = 6
  ring.userData.order = 6
  const near = new THREE.Mesh(new THREE.RingGeometry(1, 2, SHOW.round, 1), new THREE.MeshBasicMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide }))
  near.name = 'show-ring-near'
  near.frustumCulled = false
  near.renderOrder = 6
  near.userData.order = 6
  ring.add(near)
  ring.onBeforeRender = hold
  near.onBeforeRender = hold
  group.add(ring)
  return { flares, trail, ring, lamps: lamps.map((l) => localBalls(z, l.c[0], l.c[1])), at: lamps.map((l) => [l.c[0], l.c[1]]) }
}

const m4 = new THREE.Matrix4()
const tint = new THREE.Color()
const a = new THREE.Vector3()
const b = new THREE.Vector3()
const mid = new THREE.Vector3()
const dir = new THREE.Vector3()
const side = new THREE.Vector3()
const out = new THREE.Vector3()
const turn = new THREE.Quaternion()
const size = new THREE.Vector3()
const basis = new THREE.Matrix4()
const ball = new THREE.Vector3()

export function poseShow(f: Show, z: Zone, ctx: RealContext, eye: THREE.Vector3 | null, veil: (p: THREE.Vector3, r: number, from: THREE.Vector3, ball: THREE.Vector3) => number): void {
  const strikes: number[] = []
  for (const s of ctx.list) {
    if (s.part !== 'table-lights' || !s.id.startsWith('fx.') || s.id === 'fx.hero' || s.v === undefined || s.v.length < 4) continue
    strikes.push(s.x / BALL, s.y / BALL, s.v[0]!, s.v[1]!)
  }
  let n = 0
  if (strikes.length > 0) {
    f.lamps.forEach((p, i) => {
      const level = waveAt(strikes, f.at[i]![0], f.at[i]![1])
      if (level < 0.02) return
      const r = SHOW.flare * BALL * (0.7 + 0.3 * level)
      f.flares.setMatrixAt(n, m4.makeScale(r, r, 1).setPosition(p[0], p[1], p[2] + SHOW.flareLift))
      f.flares.setColorAt(n++, tint.setRGB(LAMP[0] * level, LAMP[1] * level, LAMP[2] * level))
    })
  }
  f.flares.count = n
  f.flares.visible = n > 0
  if (n > 0) {
    f.flares.instanceMatrix.needsUpdate = true
    if (f.flares.instanceColor) f.flares.instanceColor.needsUpdate = true
    f.flares.computeBoundingSphere()
  }
  let k = 0
  const t = ctx.byId.get('show.trail')
  if (t && t.v && t.v.length >= 6 && eye && zoneAt(t.y) === z.id) {
    const pts: [number, number, number][] = []
    for (let i = 0; i + 3 <= t.v.length; i += 3) pts.push(local(z, t.v[i]!, t.v[i + 1]!, t.v[i + 2]!))
    let whole = 0
    for (let i = 1; i < pts.length; i++) whole += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1], pts[i]![2] - pts[i - 1]![2])
    const full = TRAIL.long * BALL
    ball.set(pts[0]![0], pts[0]![1], pts[0]![2])
    let done = 0
    for (let i = 1; i < pts.length && k < SHOW.pieces; i++) {
      a.set(pts[i - 1]![0], pts[i - 1]![1], pts[i - 1]![2])
      b.set(pts[i]![0], pts[i]![1], pts[i]![2])
      const far = a.distanceTo(b)
      const skip = i === 1 ? Math.min(far, SHOW.clear * BALL) : 0
      const long = far - skip
      if (long < 1e-3) continue
      a.lerp(b, skip / far)
      const parts = Math.max(1, Math.round((SHOW.pieces * long) / Math.max(whole, 1)))
      dir.copy(b).sub(a).multiplyScalar(1 / long)
      for (let j = 0; j < parts && k < SHOW.pieces; j++) {
        const u0 = (done + skip + (long * j) / parts) / full
        const u1 = (done + skip + (long * (j + 1)) / parts) / full
        const u = (u0 + u1) / 2
        const fade = Math.max(0, 1 - u)
        mid.copy(a).addScaledVector(dir, (long * (j + 0.5)) / parts)
        out.copy(eye).sub(mid).normalize()
        side.crossVectors(dir, out)
        if (side.lengthSq() < 1e-6) continue
        side.normalize()
        out.crossVectors(dir, side)
        basis.makeBasis(dir, side, out)
        turn.setFromRotationMatrix(basis)
        const wide = TRAIL.wide * BALL * fade
        const lit = fade * fade
        const seen = fade * veil(mid, wide / 4 + long / parts / 2, eye, ball)
        f.trail.setMatrixAt(k, m4.compose(mid, turn, size.set(long / parts, wide, 1)))
        f.trail.setColorAt(k++, tint.setRGB((TAIL[0] + (WHITE[0] - TAIL[0]) * lit) * seen, (TAIL[1] + (WHITE[1] - TAIL[1]) * lit) * seen, (TAIL[2] + (WHITE[2] - TAIL[2]) * lit) * seen))
      }
      done += far
    }
  }
  f.trail.count = k
  f.trail.visible = k > 0
  if (k > 0) {
    f.trail.instanceMatrix.needsUpdate = true
    if (f.trail.instanceColor) f.trail.instanceColor.needsUpdate = true
    f.trail.computeBoundingSphere()
  }
  const h = ctx.byId.get('show.ring')
  f.ring.visible = false
  if (h && h.v && eye && zoneAt(h.y) === z.id) {
    const u = h.v[0]!
    const p = local(z, h.x, h.y, h.z0)
    const wide = h.v[2] ?? HELD.wide * BALL
    const from = HELD.ring[0]! * BALL
    const to = Math.max(from, h.v[3] ?? HELD.ring[1]! * BALL)
    const r = from + (HELD.ring[1]! * BALL - from) * u
    const lit = to > from ? HELD.level * Math.max(0, 1 - (r - from) / (to - from)) : 0
    const edge = f.ring.geometry.getAttribute('position') as THREE.BufferAttribute
    const lie = f.ring.geometry.userData.lie as Float32Array
    for (let i = 0; i < edge.count; i++) edge.setXYZ(i, lie[i * 3]! * (r + lie[i * 3 + 2]! * wide), lie[i * 3 + 1]! * (r + lie[i * 3 + 2]! * wide), 0)
    edge.needsUpdate = true
    const near = (f.ring.children[0] as THREE.Mesh).geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < near.count; i++) {
      const way = Math.atan2(near.getY(i), near.getX(i))
      const side = i <= SHOW.round ? -0.5 : 0.5
      near.setXYZ(i, Math.cos(way) * (r + side * SHOW.ringSharp * wide), Math.sin(way) * (r + side * SHOW.ringSharp * wide), 0)
    }
    near.needsUpdate = true
    mid.set(p[0], p[1], p[2])
    f.ring.position.copy(mid)
    f.ring.userData.aim = h.v.length >= 7 ? [h.v[4]!, h.v[5]!, h.v[6]!] : undefined
    out.copy(eye).sub(mid).normalize()
    side.set(0, 1, 0).cross(out)
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0)
    side.normalize()
    dir.crossVectors(out, side)
    f.ring.quaternion.setFromRotationMatrix(basis.makeBasis(side, dir, out))
    const paint = f.ring.material as THREE.MeshBasicMaterial
    paint.color.setRGB(lit, lit, lit)
    f.ring.visible = lit > 0
  }
}
