import * as THREE from 'three'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { roomDimNow, roomLightNow } from '../../arena/roomlight'
import { hash01 } from '../../core/random'
import { ACT, headingAt } from '../film/act'
import { CUE, SCENE } from '../film/cues'
import { ease, order } from './draw'
import { FEET, HIPS } from './numbers'
import { K } from './pose'

export const STEP = { turn: 22, lag: 0.35, band: 0.3, lift: 70, home: [0, -8], crack: 52, rays: 5, kinds: 4, wide: 0.026, thin: 0.004, cool: 1.3, dark: [0.03, 0.025, 0.025], hot: [0.9, 0.26, 0.03], night: 0.12, core: [0.16, 0.3], ember: 0.5, cold: 0.1 } as const

const RAD = Math.PI / 180
const fps = SCENE.fps
export const pairOf = (leg: number): number => (HIPS[leg]![0] * HIPS[leg]![1] > 0 ? 0 : 1)
export const turnedAt = (frame: number): number | null => { const h = headingAt(frame); return h === null ? null : ACT.rest * RAD - h }

export function plantOf(rho: number, pair: number): { turn: number; lift: number; at: number } {
  const S = STEP.turn * RAD
  const u = rho / S + pair * STEP.lag
  const base = Math.floor(u)
  const t = Math.min(1, Math.max(0, (u - base - 0.5 + STEP.band / 2) / STEP.band))
  return { turn: (base + ease(t)) * S - rho, lift: Math.sin(Math.PI * t), at: base + (t >= 1 ? 1 : 0) }
}

export interface Tread { leg: number; frame: number; x: number; y: number }

export function treads(): Tread[] {
  const out: Tread[] = []
  const seen = new Set<string>()
  for (let f = CUE.STRAFE; f < CUE.CRAWL; f++) {
    const rho = turnedAt(f)
    if (rho === null) continue
    for (let leg = 0; leg < FEET.length; leg++) {
      const p = plantOf(rho, pairOf(leg))
      if (p.lift > 1e-6 || p.at === 0 || seen.has(`${leg}:${p.at}`)) continue
      seen.add(`${leg}:${p.at}`)
      const a = -ACT.rest * RAD + p.at * STEP.turn * RAD
      const c = Math.cos(a), s = Math.sin(a)
      out.push({ leg, frame: f, x: STEP.home[0] + K * (FEET[leg]![0] * c - FEET[leg]![1] * s), y: STEP.home[1] + K * (FEET[leg]![0] * s + FEET[leg]![1] * c) })
    }
  }
  return out
}

const cracks = (salt: number): THREE.BufferGeometry => {
  const at: number[] = []
  const ix: number[] = []
  for (let r = 0; r < STEP.rays; r++) {
    let a = (r / STEP.rays) * 2 * Math.PI + (hash01(r, salt, 91) - 0.5) * 0.6
    let x = Math.cos(a) * 0.12, y = Math.sin(a) * 0.12
    const parts = 4
    const long = 0.55 + 0.45 * hash01(r, salt, 92)
    for (let k = 0; k <= parts; k++) {
      const w = STEP.wide * (1 - k / parts) + STEP.thin
      const nx = -Math.sin(a), ny = Math.cos(a)
      const o = at.length / 3
      at.push(x + nx * w, y + ny * w, 0, x - nx * w, y - ny * w, 0)
      if (k < parts) ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3)
      a += (hash01(r * 8 + k, salt, 93) - 0.5) * 1.1
      x += (Math.cos(a) * long) / parts
      y += (Math.sin(a) * long) / parts
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setIndex(ix)
  return g
}

export function makeTreads(object: THREE.Group): { pose(frame: number | null): void } {
  const list = treads()
  const mat = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  const kinds = Array.from({ length: STEP.kinds }, (_, kind) => {
    const mine = list.map((t, i) => ({ t, i })).filter((e) => e.i % STEP.kinds === kind)
    const dark = order(new THREE.InstancedMesh(cracks(kind + 1), mat(), mine.length), 45.9)
    const hot = order(new THREE.InstancedMesh(cracks(kind + 1), mat(), mine.length), 45.95)
    dark.frustumCulled = false
    hot.frustumCulled = false
    object.add(dark, hot)
    return { mine, dark, hot }
  })
  const m4 = new THREE.Matrix4(), carry = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color()
  const axis = new THREE.Vector3(0, 0, 1)
  const pose = (frame: number | null): void => {
    for (const k of kinds) { k.dark.visible = frame !== null; k.hot.visible = frame !== null }
    if (frame === null) return
    const shade = Math.max(STEP.night, roomDimNow())
    const ember = 1 + STEP.ember * roomLightNow()
    for (const { mine, dark, hot } of kinds) mine.forEach(({ t, i }, n) => {
      const age = (frame - t.frame) / fps
      const r = age < 0 ? 0 : STEP.crack * Math.min(1, 0.5 + age * 8)
      const heat = age < 0 ? 0 : Math.exp(-age / STEP.cool)
      q.setFromAxisAngle(axis, 6.283 * hash01(i, 3, 94))
      const slab = slabMatrix(slabAt(t.x + 960, 540 - t.y), frame, carry)
      dark.setMatrixAt(n, m4.compose(v.set(t.x, t.y, 5.6), q, sc.set(r, r, 1)).premultiply(slab))
      dark.setColorAt(n, col.setRGB(STEP.dark[0] * shade, STEP.dark[1] * shade, STEP.dark[2] * shade))
      const rh = r * (STEP.core[0] + STEP.core[1] * heat)
      const warm = (STEP.cold + (1 - STEP.cold) * heat) * ember
      hot.setMatrixAt(n, m4.compose(v.set(t.x, t.y, 5.9), q, sc.set(rh, rh, 1)).premultiply(slab))
      hot.setColorAt(n, col.setRGB(STEP.hot[0] * warm, STEP.hot[1] * warm, STEP.hot[2] * warm))
    })
    for (const mesh of kinds.flatMap((k) => [k.dark, k.hot])) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true }
  }
  return { pose }
}
