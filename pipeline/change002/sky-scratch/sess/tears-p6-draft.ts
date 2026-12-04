import * as THREE from 'three'
import { GRID, at } from '../clock'

// FIGHT SCENE, THE KILL, bars 52 and 53 (the finish, s8): on each break one part of the machine tears off on the beat and flies clear across the lens,
// and sparks and smoke stand at the wound until the legs go on 53.3. The boss's cell calls tear(n, m, s) after its own pose. All PICKS.
export const TEARS = { on: true }

interface Holder { look: { object: THREE.Object3D }; group: THREE.Object3D }
interface Stood { x: number; y: number; heading: number; gone?: number }

// leg: which leg leaves whole (null: the seat round the cap, where nothing leaves and the wound opens). size: how large the break is against the last one.
const BREAKS = [
  { on: '52.1', leg: null, size: 0.55 },
  { on: '52.4', leg: 0, size: 0.8 },
  { on: '53.1', leg: 2, size: 1 },
  { on: '53.2', leg: 3, size: 1.25 }
] as const
const UNTIL = '53.3'
// way: page-right, page-up and up, across the camera's eyes of bars 52 and 53, which stand on the page-bottom side or straight above (the camera's word).
const THROW = { way: [0.45, 0.8, 0.4], speed: 2300, fall: 2600, spin: 9, floor: 0 } as const
const SEAT = { far: 46, low: 8 } as const
const SPARK = { n: 16, speed: [420, 1500], life: [0.22, 0.5], fall: 1700, size: 24, again: 12, few: 5 } as const
const SMOKE = { n: 5, round: 34, rise: 150, drift: 60, size: [48, 174], k: 0.5 } as const
const FLASH = { frames: 5, r: 70 } as const
const HOT = new THREE.Color(3, 1.5, 0.5)
const SOOT = new THREE.Color(0.05, 0.045, 0.04)

const hash = (a: number, b: number, c: number): number => {
  let h = (Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2147483647)) >>> 0
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const bump = (u: number): number => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u))

function soft(): THREE.DataTexture {
  const w = 32, data = new Uint8Array(w * w * 4)
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const r = Math.hypot(i + 0.5 - w / 2, j + 0.5 - w / 2) / (w / 2), a = Math.max(0, 1 - r)
    data.set([255, 255, 255, Math.round(255 * a * a)], (j * w + i) * 4)
  }
  const t = new THREE.DataTexture(data, w, w)
  t.needsUpdate = true
  return t
}

interface Kit { root: THREE.Group; sparks: THREE.Sprite[][]; smoke: THREE.Sprite[][]; flash: THREE.Sprite[] }
function kitOf(m: Holder): Kit {
  const had = m.group.userData.tears as Kit | undefined
  if (had) return had
  const map = soft(), root = new THREE.Group()
  const spark = new THREE.SpriteMaterial({ map, color: HOT, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true })
  const one = (mat: THREE.SpriteMaterial): THREE.Sprite => { const s = new THREE.Sprite(mat); s.visible = false; root.add(s); return s }
  const dark = (): THREE.SpriteMaterial => new THREE.SpriteMaterial({ map, color: SOOT, depthWrite: false, toneMapped: false, transparent: true, opacity: 0 })
  const lit = (): THREE.SpriteMaterial => new THREE.SpriteMaterial({ map, color: HOT, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true, opacity: 0 })
  const kit: Kit = {
    root,
    sparks: BREAKS.map(() => Array.from({ length: SPARK.n + SPARK.few }, () => one(spark))),
    smoke: BREAKS.map(() => Array.from({ length: SMOKE.n }, () => one(dark()))),
    flash: BREAKS.map(() => one(lit()))
  }
  root.name = 'fight-tears'
  ;(m.group.parent ?? m.group).add(root)
  m.group.userData.tears = kit
  return kit
}

const P = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), AXIS = new THREE.Vector3()

// A leg leaves whole: its three pieces turn as one about the knee and fly on one arc; under the floor, or once the old body's own death takes the legs, it is not drawn.
function fly(leg: THREE.Object3D[], k: number, t: number, size: number, late: boolean): void {
  const knee = leg[1]!
  knee.getWorldPosition(C)
  const v = THROW.speed * (0.85 + 0.15 * size)
  D.set(THROW.way[0] * v * t, THROW.way[1] * v * t, THROW.way[2] * v * t - 0.5 * THROW.fall * t * t)
  AXIS.set(hash(k, 1, 5) - 0.5, hash(k, 2, 5) - 0.5, 0.6 + hash(k, 3, 5)).normalize()
  R.setFromAxisAngle(AXIS, THROW.spin * size * t)
  const down = C.z + D.z < THROW.floor
  for (const o of leg) {
    if (late || down || !o.parent) { o.visible = false; continue }
    o.getWorldPosition(P).sub(C).applyQuaternion(R).add(C).add(D)
    o.parent.getWorldQuaternion(Q)
    o.quaternion.premultiply(Q).premultiply(R).premultiply(Q.invert())
    o.position.copy(o.parent.worldToLocal(P))
  }
}

export const tear = (n: number, m: Holder, s: Stood): void => {
  const kit = m.group.userData.tears as Kit | undefined
  if (kit) for (const o of kit.root.children) o.visible = false
  if (!TEARS.on || n < at(BREAKS[0].on)) return
  const look = m.look.object
  look.updateWorldMatrix(true, true)
  const fx = kitOf(m), late = n >= at(UNTIL), fps = GRID.fps
  const wounds: (THREE.Vector3 | null)[] = BREAKS.map((b) => {
    if (n < at(b.on) || late) return null
    if (b.leg === null) {
      const cap = look.getObjectByName('boss-button')
      if (!cap) return null
      const w = cap.getWorldPosition(new THREE.Vector3())
      return w.set(w.x - Math.cos(s.heading) * SEAT.far, w.y + SEAT.far, w.z - SEAT.low)
    }
    const hip = look.getObjectByName(`thigh.${b.leg}`)
    return hip && hip.visible ? hip.getWorldPosition(new THREE.Vector3()) : null
  })
  BREAKS.forEach((b, k) => {
    if (b.leg === null || n < at(b.on)) return
    const leg = ['thigh', 'shin', 'foot'].map((p) => look.getObjectByName(`${p}.${b.leg}`)).filter((o): o is THREE.Object3D => o !== undefined)
    if (leg.length === 3) fly(leg, k, (n - at(b.on)) / fps, b.size, late)
  })
  fx.root.updateWorldMatrix(true, false)
  const put = (o: THREE.Sprite, x: number, y: number, z: number, size: number): void => {
    o.position.copy(fx.root.worldToLocal(P.set(x, y, z)))
    o.scale.setScalar(size)
    o.visible = size > 0.5
  }
  BREAKS.forEach((b, k) => {
    const w = wounds[k]
    if (!w) return
    const f = n - at(b.on), t = f / fps
    fx.sparks[k]!.forEach((o, j) => {
      const first = j < SPARK.n
      const round = first ? 0 : Math.floor(f / SPARK.again)
      if (!first && round < 1) return
      const age = first ? t : (f - round * SPARK.again) / fps
      const life = SPARK.life[0] + (SPARK.life[1] - SPARK.life[0]) * hash(k, j, round)
      if (age >= life) return
      const a = 2 * Math.PI * hash(k, j, round + 101), up = 0.2 + 0.8 * hash(k, j, round + 202)
      const v = (SPARK.speed[0] + (SPARK.speed[1] - SPARK.speed[0]) * hash(k, j, round + 303)) * (first ? b.size : 0.5)
      const flat = Math.sqrt(1 - up * up * 0.6)
      put(o, w.x + Math.cos(a) * flat * v * age + THROW.way[0] * v * age * 0.6, w.y + Math.sin(a) * flat * v * age + THROW.way[1] * v * age * 0.6, Math.max(0, w.z + up * v * 0.7 * age - 0.5 * SPARK.fall * age * age), SPARK.size * b.size * (1 - age / life) + 1)
    })
    fx.smoke[k]!.forEach((o, j) => {
      const u = f / SMOKE.round - j / SMOKE.n
      if (u < 0) return
      const turn = Math.floor(u), ph = u - turn, age = (ph * SMOKE.round) / fps
      const side = (hash(k, j, turn + 404) - 0.5) * SMOKE.drift
      ;(o.material as THREE.SpriteMaterial).opacity = SMOKE.k * bump(ph)
      put(o, w.x + side * ph, w.y + side * 0.5 * ph, w.z + SMOKE.rise * age, (SMOKE.size[0] + (SMOKE.size[1] - SMOKE.size[0]) * ph) * b.size)
    })
    if (f < FLASH.frames) {
      const o = fx.flash[k]!
      ;(o.material as THREE.SpriteMaterial).opacity = 1 - f / FLASH.frames
      put(o, w.x, w.y, w.z, FLASH.r * b.size * (0.5 + 0.5 * (f + 1) / FLASH.frames))
    }
  })
}
