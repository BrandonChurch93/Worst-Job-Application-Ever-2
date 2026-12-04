import * as THREE from 'three'
import { hash01 } from '../../../core/random'
import { smooth } from '../../../stage/camera'
import type { Shape } from '../../../stage/types'
import { M } from './machineShape'

// The pull of the film's machine made visible, in page pixels about the nip: x east, y north, z up.
// Streaks of air lie low on the page and run into the mouth: soft, see through, thin at both ends, gone `clear` px before the plate and `keep` px from the arrow's length, which is `body` px to each side, so that none lies on the machine or runs into the arrow. A scratch is a dark line on the page, `scratchWide` px wide and thin at its ends. Dust on the page slides to the mouth by `pull`, the share of the way the machine has drawn the arrow in, smeared along its way by how fast that grows, and is gone before the plate as the streaks are. Scraps of the sheet, thrown from the mouth as the sheet's end whips in, slide back with it and rise over the plate into the cutters. While the arrow is in the cutters, chips of its enamel fly from the nip and fall back in.
export const AIR = {
  streaks: 60, every: 0.022, life: 0.3, far: [300, 240, 350], long: [170, 120, 210], wide: 6, rows: 12, swirl: 0.45, clear: 30, most: 0.95, z: 0.5, body: 22, keep: 8, keepSoft: 8, scratches: 4, scratchWide: 1.7, scratchMost: 0.5, scratchColour: [0.2, 0.17, 0.15] as [number, number, number],
  dust: 90, dustIn: 0.1, dustFar: [70, 300] as [number, number], dustR: [1.2, 3.2] as [number, number], dustMost: 0.5, smear: 2.2, lift: 46, fan: 8,
  bits: 26, burst: 0.22, bitFar: [14, 120] as [number, number], bitSize: [2.6, 5.2] as [number, number], hold: 0.12,
  chips: 44, chipLife: [0.2, 0.36] as [number, number], chipFar: [16, 58] as [number, number], chipSize: [1.5, 3] as [number, number], chipHigh: 30, half: 17,
  dustColour: [0.34, 0.31, 0.28] as [number, number, number], paper: [0.985, 0.98, 0.965] as [number, number, number], shade: [0.3, 0.29, 0.28] as [number, number, number]
}
interface Air { soft: THREE.Mesh; hard: THREE.Mesh }

export const isAir = (s: Shape): boolean => s.id === 'shredder-air'

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, u: number): number => a + (b - a) * u

// How far from the nip the plate reaches on a heading.
function plateAt(angle: number): number {
  const c = Math.cos(angle)
  const n = Math.sin(angle)
  const b = M.base
  const x = Math.abs(c) < 1e-6 ? Infinity : (c > 0 ? b.east : b.west) / c
  const y = Math.abs(n) < 1e-6 ? Infinity : (n > 0 ? b.north : b.south) / n
  return Math.min(x, y)
}

const STREAK_V = (AIR.rows + 1) * 3
const DUST_V = AIR.fan + 1
const SCRATCH_0 = AIR.streaks * STREAK_V + AIR.dust * DUST_V
const SOFT_V = SCRATCH_0 + AIR.scratches * STREAK_V
const HARD_Q = (AIR.bits + AIR.chips) * 2

export function makeAir(): THREE.Group {
  const group = new THREE.Group()
  const softG = new THREE.BufferGeometry()
  softG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SOFT_V * 3), 3).setUsage(THREE.DynamicDrawUsage))
  softG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SOFT_V * 4), 4).setUsage(THREE.DynamicDrawUsage))
  const idx: number[] = []
  for (let i = 0; i < AIR.streaks; i++) {
    const base = i * STREAK_V
    for (let j = 0; j < AIR.rows; j++) {
      const a = base + j * 3
      const b = a + 3
      idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2)
    }
  }
  for (let i = 0; i < AIR.dust; i++) {
    const base = AIR.streaks * STREAK_V + i * DUST_V
    for (let k = 0; k < AIR.fan; k++) idx.push(base, base + 1 + k, base + 1 + ((k + 1) % AIR.fan))
  }
  for (let i = 0; i < AIR.scratches; i++) {
    const base = SCRATCH_0 + i * STREAK_V
    for (let j = 0; j < AIR.rows; j++) {
      const a = base + j * 3
      const b = a + 3
      idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2)
    }
  }
  softG.setIndex(idx)
  const soft = new THREE.Mesh(softG, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  soft.frustumCulled = false
  soft.castShadow = false
  soft.receiveShadow = false
  const hardG = new THREE.BufferGeometry()
  hardG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HARD_Q * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage))
  hardG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(HARD_Q * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage))
  const quads: number[] = []
  for (let q = 0; q < HARD_Q; q++) quads.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3)
  hardG.setIndex(quads)
  const hard = new THREE.Mesh(hardG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))
  hard.frustumCulled = false
  hard.castShadow = false
  hard.receiveShadow = false
  group.add(soft, hard)
  group.userData.air = { soft, hard } satisfies Air
  return group
}

// v: the nip's place on the page, the seconds since the pull began, the second it ends, the share of the way the arrow has been drawn in, the seed, the seconds since the arrow's tail met the cutters (less than 0 before), the seconds it takes to go through, and how fast that share grows, a second; then where the arrow's tip is from the nip while it is on the page (9999 when it is not), how long it lies toward the nip, how far apart two scratches of one hold are, and for each hold where its scratches start and end, from the nip, and how dark they are.
export function poseAir(o: THREE.Object3D, s: Shape): void {
  const air = o.userData.air as Air
  const [cx, cy, t, end, pull, seed, fed, through, rate] = (s.v ?? []) as [number, number, number, number, number, number, number, number, number]
  const v = s.v ?? []
  const tipX = v[9] ?? 9999
  const tipY = v[10] ?? 9999
  const reach = Math.hypot(tipX, tipY) || 1
  const lies = Math.min(reach, v[11] ?? 0)
  // How far a point on the page is from the arrow's length.
  const off = (x: number, y: number): number => {
    if (tipX > 9000) return 9999
    const k = Math.min(lies, Math.max(0, ((x - tipX) * -tipX + (y - tipY) * -tipY) / reach))
    return Math.hypot(x - tipX + (tipX / reach) * k, y - tipY + (tipY / reach) * k)
  }
  o.position.set(cx - 960, 540 - cy, 0)
  const pos = air.soft.geometry.getAttribute('position') as THREE.BufferAttribute
  const col = air.soft.geometry.getAttribute('color') as THREE.BufferAttribute
  const a = pos.array as Float32Array
  const c = col.array as Float32Array
  const period = AIR.streaks * AIR.every
  for (let i = 0; i < AIR.streaks; i++) {
    const base = i * STREAK_V
    const local = t - i * AIR.every
    const turn = Math.floor(local / period)
    const born = i * AIR.every + turn * period
    const age = (local - turn * period) / AIR.life
    const live = local >= 0 && age > 0 && age < 1 && born < end - AIR.life * 0.7
    const h = (k: number): number => hash01(i + turn * 97, k, seed)
    const angle = -0.5 + 4.14 * h(1)
    const plate = plateAt(angle)
    const head = Math.max(plate, AIR.far[i % AIR.far.length]! * (1 - age) ** 1.3 + plate * 0.4)
    const len = AIR.long[i % AIR.long.length]! * Math.sin(Math.PI * Math.min(1, age * 1.1)) * (0.7 + 0.6 * h(2))
    const most = live ? AIR.most * (0.55 + 0.45 * h(3)) * Math.sin(Math.PI * age) ** 0.6 : 0
    const bend = AIR.swirl * (h(4) < 0.5 ? -1 : 1) * (0.5 + h(5))
    for (let j = 0; j <= AIR.rows; j++) {
      const u = j / AIR.rows
      const r = head + len * u
      const at = angle + (bend * r) / 300
      const x = r * Math.cos(at)
      const y = r * Math.sin(at)
      const half = (AIR.wide / 2) * Math.sin(Math.PI * u) ** 0.5 * (0.7 + 0.6 * h(6))
      const nx = -Math.sin(at)
      const ny = Math.cos(at)
      const alpha = most * Math.sin(Math.PI * u) ** 1.3 * smooth((r - plate - 2) / AIR.clear) * smooth((off(x, y) - AIR.body - AIR.keep) / AIR.keepSoft)
      for (let k = 0; k < 3; k++) {
        const side = k - 1
        const p = (base + j * 3 + k) * 3
        a[p] = x + nx * half * side
        a[p + 1] = y + ny * half * side
        a[p + 2] = AIR.z
        const q = (base + j * 3 + k) * 4
        c[q] = 1
        c[q + 1] = 1
        c[q + 2] = 1
        c[q + 3] = side === 0 ? alpha : 0
      }
    }
  }
  for (let i = 0; i < AIR.dust; i++) {
    const base = AIR.streaks * STREAK_V + i * DUST_V
    const h = (k: number): number => hash01(i, k + 30, seed)
    const angle = -0.4 + 3.94 * h(1)
    const plate = plateAt(angle)
    const r0 = Math.max(plate + 12, lerp(AIR.dustFar[0], AIR.dustFar[1], h(2)))
    const gone = clamp01(pull * lerp(1, 1.7, h(3)))
    const r = r0 * (1 - gone)
    const at = angle + 0.5 * (h(4) - 0.5) * gone
    const x = r * Math.cos(at)
    const y = r * Math.sin(at)
    const z = AIR.z + 0.3
    const size = lerp(AIR.dustR[0], AIR.dustR[1], h(5))
    const alpha = AIR.dustMost * (0.6 + 0.4 * h(6)) * smooth(t / AIR.dustIn) * smooth((r - plate - 2) / AIR.clear)
    const tx = -Math.cos(at)
    const ty = -Math.sin(at)
    const long = 1 + AIR.smear * rate * lerp(1, 1.7, h(3)) * (1 - gone)
    c.set([AIR.dustColour[0], AIR.dustColour[1], AIR.dustColour[2], alpha], base * 4)
    a.set([x, y, z], base * 3)
    for (let k = 0; k < AIR.fan; k++) {
      const w = (k / AIR.fan) * 2 * Math.PI
      const ex = Math.cos(w) * size * long
      const ey = Math.sin(w) * size
      a.set([x + tx * ex - ty * ey, y + ty * ex + tx * ey, z], (base + 1 + k) * 3)
      c.set([AIR.dustColour[0], AIR.dustColour[1], AIR.dustColour[2], 0], (base + 1 + k) * 4)
    }
  }
  for (let i = 0; i < AIR.scratches; i++) {
    const base = SCRATCH_0 + i * STREAK_V
    const hold = 13 + Math.floor(i / 2) * 5
    const side = (i % 2 ? 0.5 : -0.5) * (v[12] ?? 0)
    const x0 = v[hold] ?? 0
    const y0 = v[hold + 1] ?? 0
    const dx = (v[hold + 2] ?? 0) - x0
    const dy = (v[hold + 3] ?? 0) - y0
    const long = Math.hypot(dx, dy)
    const nx = long > 0 ? -dy / long : 0
    const ny = long > 0 ? dx / long : 0
    const dark = long > 0.5 ? AIR.scratchMost * (v[hold + 4] ?? 0) : 0
    const from = i % 2 ? 0.12 : 0
    const to = i % 2 ? 1 : 0.84
    for (let j = 0; j <= AIR.rows; j++) {
      const u = lerp(from, to, j / AIR.rows)
      const half = (AIR.scratchWide / 2) * Math.sin(Math.PI * (j / AIR.rows)) ** 0.4
      for (let k = 0; k < 3; k++) {
        const edge = k - 1
        const p = (base + j * 3 + k) * 3
        a[p] = x0 + dx * u + nx * (side + half * edge)
        a[p + 1] = y0 + dy * u + ny * (side + half * edge)
        a[p + 2] = AIR.z - 0.3
        c.set([AIR.scratchColour[0], AIR.scratchColour[1], AIR.scratchColour[2], edge === 0 ? dark : 0], (base + j * 3 + k) * 4)
      }
    }
  }
  pos.needsUpdate = true
  col.needsUpdate = true

  const hp = air.hard.geometry.getAttribute('position') as THREE.BufferAttribute
  const hc = air.hard.geometry.getAttribute('color') as THREE.BufferAttribute
  const b = hp.array as Float32Array
  const d = hc.array as Float32Array
  const quad = (q: number, x: number, y: number, z: number, size: number, rot: number, lean: number, colour: readonly [number, number, number], on: boolean): void => {
    const cr = Math.cos(rot)
    const sr = Math.sin(rot)
    const corners = [[-1, -0.7], [1, -0.55], [0.8, 0.75], [-0.9, 0.6]] as const
    corners.forEach(([ux, uy], k) => {
      const p = (q * 4 + k) * 3
      const wx = on ? ux * size * 0.5 : 0
      const wy = on ? uy * size * 0.5 * lean : 0
      b[p] = x + wx * cr - wy * sr
      b[p + 1] = y + wx * sr + wy * cr
      b[p + 2] = on ? z : -50
      d[p] = colour[0]
      d[p + 1] = colour[1]
      d[p + 2] = colour[2]
    })
  }
  for (let i = 0; i < AIR.bits; i++) {
    const h = (k: number): number => hash01(i, k + 50, seed)
    const angle = 0.25 + 2.9 * h(1)
    const plate = plateAt(angle)
    const r0 = plate + lerp(AIR.bitFar[0], AIR.bitFar[1], h(2))
    const out = 1 - (1 - clamp01(t / AIR.burst)) ** 2
    const gone = clamp01(((pull - AIR.hold) / (1 - AIR.hold)) * lerp(1.05, 1.6, h(3)))
    const r = t < AIR.burst ? r0 * out : r0 * (1 - gone)
    const at = angle + 0.4 * (h(4) - 0.5) * gone
    const z = t < AIR.burst ? lerp(M.roller.z + M.roller.r + 2, AIR.z + 0.5, out) + 34 * Math.sin(Math.PI * out) : AIR.z + 0.5 + AIR.lift * smooth(1 - (r - 10) / (plate + 22))
    const size = lerp(AIR.bitSize[0], AIR.bitSize[1], h(5))
    const rot = h(6) * 6.28 + (t < AIR.burst ? 9 * out : 9 + 7 * gone)
    const lean = 0.45 + 0.55 * Math.abs(Math.cos(h(7) * 6.28 + (t < AIR.burst ? 7 * out : 7 + 9 * gone)))
    const on = t > 0.02 && r > 5
    const x = r * Math.cos(at)
    const y = r * Math.sin(at)
    quad(i * 2, x + 0.5, y - 0.5, z - 0.2, size + 0.9, rot, lean, AIR.shade, on)
    quad(i * 2 + 1, x, y, z, size, rot, lean, AIR.paper, on)
  }
  for (let i = 0; i < AIR.chips; i++) {
    const q = (AIR.bits + i) * 2
    const h = (k: number): number => hash01(i, k + 70, seed)
    const born = (through * 0.9 * (i + h(1))) / AIR.chips
    const life = lerp(AIR.chipLife[0], AIR.chipLife[1], h(2))
    const age = fed < 0 ? -1 : (fed - born) / life
    const on = age > 0 && age < 1
    const angle = 0.35 + 2.44 * h(3)
    const far = lerp(AIR.chipFar[0], AIR.chipFar[1], h(4)) * Math.sin(Math.PI * clamp01(age)) ** 0.7
    const x = (h(5) - 0.5) * 2 * AIR.half + far * Math.cos(angle)
    const y = far * Math.sin(angle)
    const z = M.roller.z + M.roller.r + 3 + AIR.chipHigh * Math.sin(Math.PI * clamp01(age))
    const size = lerp(AIR.chipSize[0], AIR.chipSize[1], h(6))
    const rot = h(7) * 6.28 + 14 * age
    const lean = 0.4 + 0.6 * Math.abs(Math.cos(h(8) * 6.28 + 16 * age))
    quad(q, x + 0.45, y - 0.45, z - 0.2, size + 0.8, rot, lean, AIR.shade, on)
    quad(q + 1, x, y, z, size, rot, lean, AIR.paper, on)
  }
  hp.needsUpdate = true
  hc.needsUpdate = true
}

export function dropAir(o: THREE.Object3D): void {
  const air = o.userData.air as Air | undefined
  if (!air) return
  air.soft.geometry.dispose()
  air.hard.geometry.dispose()
  ;(air.soft.material as THREE.Material).dispose()
  ;(air.hard.material as THREE.Material).dispose()
}
