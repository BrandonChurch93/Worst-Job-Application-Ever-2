import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { zoneAt } from '../../draw'
import { BALL, table } from '../../layout'
import { CHASE, chaseFronts, chaseLevel, HELD, TAILS, TRAIL, TRAIL_FILM, waveAt } from '../../show'
import { local, localBalls, type Zone } from '../zone'

// What the light show draws over the machine, in balls: `flare` is the radius of the light over a lamp a wave passes and `flareLift` how far over the floor it lies, in page pixels; `pieces` is how many pieces the ball's trail is drawn in and `clear` how far behind the ball's middle it begins; `round` is how many sides the ring of the held instant has. Across its width the ring's light rises from nothing at the inner side to its most at `ringPeak` of the way out, in `ringSteps` steps, and falls to nothing at the outer side in as many, level at both ends and at the top of each (`eased`), so it has no edge and no sharp crest; it is white where it is strongest and the pale blue elsewhere. Round its turn its strength is uneven: each pair of `ringWaves` is how many times a wave goes round and where it begins, in turns, and the weakest place has `ringLow` of the strongest. The ring does not tell the lens its distance: the lens spreads it by what lies behind it, which keeps it soft. `foot` and `pull`: a point of a ring of light round the ball that would lie lower than `foot` balls over the ball's foot is moved toward the camera's eye until it lies that high, at most `pull` of the way, so the floor does not cut it and a thing in front of the ball hides it. `nowhere`: where the ball with the arrow is taken to stand when no shape tells its place, in page pixels on each axis.
export const SHOW = { flare: 0.62, flareLift: 9, pieces: 28, clear: 0.42, round: 96, ringPeak: 0.7, ringSteps: 6, ringWaves: [[2, 0.1], [5, 0.37], [9, 0.72]], ringLow: 0.12, foot: 0.12, pull: 0.5, nowhere: 1e7 }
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

// How far toward the camera's eye a point of a flat ring at the ball is moved, 0 to `pull`: `over` is the point's height over the ball's middle, `foot` the ball's middle over the height it may not go under, `tall` the eye's height over that height.
export function raised(over: number, foot: number, tall: number): number {
  const low = -(foot + over)
  return low > 0 && tall + low > 0 ? Math.min(SHOW.pull, low / (tall + low)) : 0
}

// How strong the ring of the held instant is at one place of its turn, `ringLow` to 1.
function strength(way: number): number {
  let sum = 0
  for (const [times, from] of SHOW.ringWaves) sum += 0.5 + 0.5 * Math.sin(times! * way + from! * Math.PI * 2)
  const share = sum / SHOW.ringWaves.length
  return SHOW.ringLow + (1 - SHOW.ringLow) * share * share
}

const eased = (u: number): number => u * u * (3 - 2 * u)

const hoop = (): THREE.BufferGeometry => {
  const across: number[] = []
  const levels: number[] = []
  for (let i = 0; i <= SHOW.ringSteps; i++) {
    across.push((SHOW.ringPeak * i) / SHOW.ringSteps)
    levels.push(eased(i / SHOW.ringSteps))
  }
  for (let i = SHOW.ringSteps - 1; i >= 0; i--) {
    across.push(1 - ((1 - SHOW.ringPeak) * i) / SHOW.ringSteps)
    levels.push(eased(i / SHOW.ringSteps))
  }
  const g = new THREE.RingGeometry(1, 2, SHOW.round, across.length - 1)
  const p = g.getAttribute('position')
  const c = new Float32Array(p.count * 3)
  const lie = new Float32Array(p.count * 3)
  let most = 0
  for (let i = 0; i <= SHOW.round; i++) most = Math.max(most, strength((i / SHOW.round) * Math.PI * 2))
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i))
    const n = Math.round((r - 1) * (across.length - 1))
    const lit = (levels[n]! * strength(Math.atan2(p.getY(i), p.getX(i)))) / most
    c.set(PALE.map((v) => (v + (1 - v) * lit) * lit), i * 3)
    lie.set([p.getX(i) / r, p.getY(i) / r, across[n]! - SHOW.ringPeak], i * 3)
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
  const ring = this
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
  const trail = mesh(band(), streak, SHOW.pieces + TAILS.pieces * TAILS.most, 'show-trail')
  const halo = glow()
  halo.vertexColors = true
  const ring = new THREE.Mesh(hoop(), halo)
  ring.name = 'show-ring'
  ring.visible = false
  ring.frustumCulled = false
  ring.renderOrder = 6
  ring.userData.order = 6
  ring.onBeforeRender = hold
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
  const chase = ctx.byId.get('show.chase')
  const lane = (x: number, y: number): number => (chase && chase.v && Math.abs(x - chase.x / BALL) <= CHASE.lane ? chaseLevel(chase.y / BALL - y, chase.v[0]!) : 0)
  if (chase && chase.v) {
    for (const far of chaseFronts(chase.v[0]!)) {
      const y = chase.y - far * BALL
      if (zoneAt(y) === z.id) ctx.light({ x: chase.x, y, z: z.floor + CHASE.high * BALL, colour: CHASE.glow as [number, number, number], power: CHASE.light, reach: CHASE.lightReach * BALL })
    }
  }
  if (strikes.length > 0 || chase) {
    f.lamps.forEach((p, i) => {
      const level = Math.max(waveAt(strikes, f.at[i]![0], f.at[i]![1]), lane(f.at[i]![0], f.at[i]![1]))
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
  const hero = ctx.byId.get('show.trail') ?? ctx.byId.get('fx.hero')
  if (hero && eye) {
    const at = hero.v && hero.id === 'show.trail' ? local(z, hero.v[0]!, hero.v[1]!, hero.v[2]!) : local(z, hero.x, hero.y, hero.z0)
    ball.set(at[0], at[1], at[2])
  } else ball.set(SHOW.nowhere, SHOW.nowhere, SHOW.nowhere)
  for (let n = 0; n <= TAILS.most; n++) {
    const t = ctx.byId.get(n === 0 ? 'show.trail' : `show.trail.${n}`)
    if (!(t && t.v && t.v.length >= 6 && eye && zoneAt(t.y) === z.id)) continue
    const most = n === 0 ? SHOW.pieces : Math.min(k + TAILS.pieces, SHOW.pieces + TAILS.pieces * TAILS.most)
    const thin = n === 0 && ctx.byId.get('fx.hero')?.v?.[6] === 1
    const [from, to, broad] = thin ? [TAIL.map((v) => v * TRAIL_FILM.light), TAIL.map((v, i) => (v + (WHITE[i]! - v) * TRAIL_FILM.white) * TRAIL_FILM.light), TRAIL.wide * TRAIL_FILM.wide] : n === 0 ? [TAIL, WHITE, TRAIL.wide] : [TAILS.tail as [number, number, number], TAILS.white as [number, number, number], TAILS.wide]
    const pieces = n === 0 ? SHOW.pieces : TAILS.pieces
    const pts: [number, number, number][] = []
    for (let i = 0; i + 3 <= t.v.length; i += 3) pts.push(local(z, t.v[i]!, t.v[i + 1]!, t.v[i + 2]!))
    let whole = 0
    for (let i = 1; i < pts.length; i++) whole += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1], pts[i]![2] - pts[i - 1]![2])
    const full = (n === 0 ? TRAIL.long : TAILS.long) * BALL
    let done = 0
    for (let i = 1; i < pts.length && k < most; i++) {
      a.set(pts[i - 1]![0], pts[i - 1]![1], pts[i - 1]![2])
      b.set(pts[i]![0], pts[i]![1], pts[i]![2])
      const far = a.distanceTo(b)
      const skip = i === 1 ? Math.min(far, SHOW.clear * BALL) : 0
      const long = far - skip
      if (long < 1e-3) continue
      a.lerp(b, skip / far)
      const parts = Math.max(1, Math.round((pieces * long) / Math.max(whole, 1)))
      dir.copy(b).sub(a).multiplyScalar(1 / long)
      for (let j = 0; j < parts && k < most; j++) {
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
        const wide = broad * BALL * fade
        const lit = fade * fade
        const seen = fade * veil(mid, wide / 4 + long / parts / 2, eye, ball)
        f.trail.setMatrixAt(k, m4.compose(mid, turn, size.set(long / parts, wide, 1)))
        f.trail.setColorAt(k++, tint.setRGB((from[0] + (to[0] - from[0]) * lit) * seen, (from[1] + (to[1] - from[1]) * lit) * seen, (from[2] + (to[2] - from[2]) * lit) * seen))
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
    mid.set(p[0], p[1], p[2])
    f.ring.position.copy(mid)
    f.ring.userData.aim = h.v.length >= 7 ? [h.v[4]!, h.v[5]!, h.v[6]!] : undefined
    const far = out.copy(eye).sub(mid).length()
    out.normalize()
    side.set(0, 1, 0).cross(out)
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0)
    side.normalize()
    dir.crossVectors(out, side)
    f.ring.quaternion.setFromRotationMatrix(basis.makeBasis(side, dir, out))
    const foot = BALL / 2 - SHOW.foot * BALL
    const tall = eye.z - mid.z + foot
    const edge = f.ring.geometry.getAttribute('position') as THREE.BufferAttribute
    const lie = f.ring.geometry.userData.lie as Float32Array
    for (let i = 0; i < edge.count; i++) {
      const x = lie[i * 3]! * (r + lie[i * 3 + 2]! * wide)
      const y = lie[i * 3 + 1]! * (r + lie[i * 3 + 2]! * wide)
      const t = raised(side.z * x + dir.z * y, foot, tall)
      edge.setXYZ(i, x * (1 - t), y * (1 - t), far * t)
    }
    edge.needsUpdate = true
    const paint = f.ring.material as THREE.MeshBasicMaterial
    paint.color.setRGB(lit, lit, lit)
    f.ring.visible = lit > 0
  }
}
