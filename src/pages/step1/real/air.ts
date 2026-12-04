import * as THREE from 'three'
import { hash01 } from '../../../core/random'
import { smooth } from '../../../stage/camera'
import type { Shape } from '../../../stage/types'
import { CINE } from '../resume/script'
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
// A TRIAL with the lens of the fight, which stands several times nearer: while the arrow holds out the streaks lie only in the wedge between it and the mouth, within `fan` radians of it and from no nearer than `short` px to its tail, and none at all with less than `room` px of bare page between the plate and that tail; they are the colour of the dust, the specks of dust `dust` as large, `most` as strong, `wide` px at the most and `thin` of that at the end nearest the mouth; the scraps are `bit` px long, two in three of them slivers `sliver` as wide as long, and none waits before it travels: each flies to the mouth on its own, setting off between the seconds `flies` and taking `flight` seconds, faster as it nears, with a hop of `hop` px and `spin` radians of tumble, and its shade lies on the page `cast` of its height to the south east.
const NEAR = { fan: 0.4, short: 4, room: 14, dust: 0.45, most: 0.6, wide: 3.4, thin: 0.25, bit: [2, 3.3] as [number, number], sliver: [0.16, 0.3] as [number, number], flies: [0.42, 0.98] as [number, number], flight: [0.12, 0.2] as [number, number], hop: 9, spin: 11, cast: 0.3 }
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
// At each blow that takes the arrow's tail deeper the cutters throw `each` white chips of it, up and out to the sides, gone after `life` seconds.
const BLOWN = { each: 5, life: 0.1, far: [16, 48] as [number, number], west: 0.4, high: 9, size: [3.2, 4.6] as [number, number], big: [5.2, 7.4] as [number, number], half: 4 }
// A TRIAL: what the cutters throw off the arrow at each tooth of a strain: `curls` shavings of its face, each a strip `wide` px wide and `long` px long bent through `turns` of a round, drawn in `parts` pieces, off-white on the side the light has and `under` on the other. They leave from the two ends of the line where the discs meet its body (v[29] west, v[30] east, `off` px outside it), to both sides, `far` px along the cutters and no nearer than `clear` px to the mouth's end, a little north, `high` px up; from `eaten` of their `life` the cutters draw them in end first. They turn `spin` radians a second about themselves and tumble `tumble`. `lit` is where the eye is taken to stand for the two sides.
const TOOTH = { teeth: 4, curls: 4, parts: 10, life: [12 / 60, 14 / 60] as [number, number], late: 2 / 60, off: 3, apart: 4, clear: 4, least: 3, far: [9, 20] as [number, number], north: [0.1, 0.35] as [number, number], fan: 0.45, high: [21, 31] as [number, number], sink: 4, long: [12, 17] as [number, number], turns: [0.16, 0.3] as [number, number], wide: 3.3, taper: 0.15, pitch: 0.1, spin: 4, swing: 0.5, tumble: 1.2, grown: 0.1, eaten: 0.7, under: [0.6, 0.6, 0.62] as [number, number, number], lit: [0, -0.55, 0.83] as [number, number, number] }
// A TRIAL: in the film the chips of the arrow leave to the two sides of it, `from` px from the mouth's middle, `far` px along the cutters in a fan of `fan` radians and `high` px up, so that none is before the arrow and none over the page; a chip of a blow shows once it is `clear` px from the middle.
const ASIDE = { from: [16, 22] as [number, number], far: [4, 18] as [number, number], fan: 0.6, high: 12, clear: 15 }
// A TRIAL: what the cutters throw off him in the last pull, when the arrow goes through in less than `under` seconds. `count` splinters leave at the pull's three bites (`at`, each up to `spread` later), from the two sides of him (`from` px from the mouth's middle, `across` px north or south of the nip), and fly `far` px along the cutters and south to `south`, every second pair of them `wide`: further out and on over the cover to the two sides of the word, `size` times as large, all `high` px up on the way, in `life` seconds; each is `size` px long and `thin` of that wide, turns `spin` radians, shrinks from `gone` of its life and is nothing when it comes down. None has a shadow: over the lit mouth it needs none, and on the cover one reads as a speck. With them go four shavings of the kind a tooth throws, one every `late` seconds, from `half` px each side of the mouth's middle, south by `turn` radians, `curlFar` px, `curlHigh` px up, `curlLong` px long, `curlWide` of a tooth's shaving wide and bent through `curlTurns` of a round, each living `curlLife` seconds.
const SPLIT = { under: 0.2, count: 16, at: [0.5 / 60, 3.8 / 60, 6.4 / 60] as [number, number, number], spread: 1.5 / 60, life: [8 / 60, 11 / 60] as [number, number], from: [11, 16] as [number, number], across: 3, far: [3, 10] as [number, number], south: [-20, -26.5] as [number, number], wide: { far: [13, 23] as [number, number], south: [-29, -39] as [number, number], size: 1.3 }, high: [12, 17] as [number, number], size: [3, 5.6] as [number, number], thin: [0.26, 0.42] as [number, number], spin: 7, gone: 0.88, late: 2 / 60, turn: [-1.05, -0.65] as [number, number], curlFar: [12, 21] as [number, number], curlHigh: [9, 13] as [number, number], curlLong: [6, 8.5] as [number, number], curlWide: 0.55, curlTurns: [0.5, 0.75] as [number, number], curlLife: [10 / 60, 12 / 60] as [number, number], half: 13 }
const TOOTH_Q = TOOTH.teeth * TOOTH.curls * TOOTH.parts
const HARD_Q = (AIR.bits + AIR.chips + BLOWN.each * 2) * 2 + TOOTH_Q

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
    const angle = CINE.on && tipX < 9000 ? Math.atan2(tipY, tipX) + NEAR.fan * (2 * h(1) - 1) * (0.35 + 0.65 * h(7)) : -0.5 + 4.14 * h(1)
    const plate = plateAt(angle)
    const head = Math.max(plate, (CINE.on && tipX < 9000 ? Math.min(AIR.far[i % AIR.far.length]!, Math.max(0, reach - lies - NEAR.short - plate * 0.4)) : AIR.far[i % AIR.far.length]!) * (1 - age) ** 1.3 + plate * 0.4)
    const room = CINE.on && tipX < 9000 ? reach - lies - NEAR.short - plate : 9999
    const len = Math.min(Math.max(0, room - (head - plate)), AIR.long[i % AIR.long.length]! * Math.sin(Math.PI * Math.min(1, age * 1.1)) * (0.7 + 0.6 * h(2)))
    const most = live ? AIR.most * (0.55 + 0.45 * h(3)) * Math.sin(Math.PI * age) ** 0.6 * smooth(room / NEAR.room) : 0
    const bend = AIR.swirl * (h(4) < 0.5 ? -1 : 1) * (0.5 + h(5))
    for (let j = 0; j <= AIR.rows; j++) {
      const u = j / AIR.rows
      const r = head + len * u
      const at = angle + (bend * r) / 300
      const x = r * Math.cos(at)
      const y = r * Math.sin(at)
      const half = CINE.on ? (NEAR.wide / 2) * Math.sin(Math.PI * u) ** 0.5 * (NEAR.thin + (1 - NEAR.thin) * u) * (0.7 + 0.6 * h(6)) : (AIR.wide / 2) * Math.sin(Math.PI * u) ** 0.5 * (0.7 + 0.6 * h(6))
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
        c[q] = CINE.on ? AIR.dustColour[0] : 1
        c[q + 1] = CINE.on ? AIR.dustColour[1] : 1
        c[q + 2] = CINE.on ? AIR.dustColour[2] : 1
        c[q + 3] = side === 0 ? alpha * (CINE.on ? NEAR.most : 1) : 0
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
    const size = lerp(AIR.dustR[0], AIR.dustR[1], h(5)) * (CINE.on ? NEAR.dust : 1)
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
    const fly = CINE.on ? clamp01((t - lerp(NEAR.flies[0], NEAR.flies[1], h(9))) / lerp(NEAR.flight[0], NEAR.flight[1], h(10))) ** 2 : 0
    const gone = CINE.on ? Math.max(fly, clamp01(pull * lerp(1.05, 1.6, h(3)))) : clamp01(((pull - AIR.hold) / (1 - AIR.hold)) * lerp(1.05, 1.6, h(3)))
    const r = t < AIR.burst ? r0 * out : r0 * (1 - gone)
    const at = angle + 0.4 * (h(4) - 0.5) * gone
    const z = t < AIR.burst ? lerp(M.roller.z + M.roller.r + 2, AIR.z + 0.5, out) + 34 * Math.sin(Math.PI * out) : AIR.z + 0.5 + AIR.lift * smooth(1 - (r - 10) / (plate + 22)) + NEAR.hop * Math.sin(Math.PI * fly)
    const sliver = CINE.on && i % 3 !== 0
    const size = CINE.on ? lerp(NEAR.bit[0], NEAR.bit[1], h(5)) : lerp(AIR.bitSize[0], AIR.bitSize[1], h(5))
    const rot = h(6) * 6.28 + (t < AIR.burst ? 9 * out : 9 + 7 * gone + NEAR.spin * fly)
    const lean = sliver ? lerp(NEAR.sliver[0], NEAR.sliver[1], h(8)) : 0.45 + 0.55 * Math.abs(Math.cos(h(7) * 6.28 + (t < AIR.burst ? 7 * out : 7 + 9 * gone + NEAR.spin * fly)))
    const on = t > 0.02 && r > 5
    const x = r * Math.cos(at)
    const y = r * Math.sin(at)
    if (CINE.on) quad(i * 2, x + NEAR.cast * z, y - NEAR.cast * z, AIR.z + 0.2, size, rot, lean, AIR.shade, on && r > plate + 2)
    else quad(i * 2, x + 0.5, y - 0.5, z - 0.2, size + 0.9, rot, lean, AIR.shade, on)
    quad(i * 2 + 1, x, y, z, size, rot, lean, AIR.paper, on)
  }
  const split = CINE.on && through < SPLIT.under
  for (let i = 0; i < AIR.chips; i++) {
    const q = (AIR.bits + i) * 2
    const h = (k: number): number => hash01(i, k + 70, seed)
    if (split) {
      const age = fed < 0 || i >= SPLIT.count ? -1 : (fed - SPLIT.at[i % 3]! - SPLIT.spread * h(1)) / lerp(SPLIT.life[0], SPLIT.life[1], h(2))
      const on = age > 0 && age < 1
      const out = 1 - (1 - clamp01(age)) ** 2
      const side = i % 2 ? -1 : 1
      const reach = i % 4 < 2 ? SPLIT.wide : SPLIT
      const x = side * (lerp(SPLIT.from[0], SPLIT.from[1], h(5)) + lerp(reach.far[0], reach.far[1], h(4)) * out)
      const y = lerp((h(3) - 0.5) * 2 * SPLIT.across, lerp(reach.south[0], reach.south[1], h(9)), out)
      const up = lerp(SPLIT.high[0], SPLIT.high[1], h(10)) * 4 * clamp01(age) * (1 - clamp01(age))
      const z = M.roller.z + M.roller.r + 3 + up
      const size = lerp(SPLIT.size[0], SPLIT.size[1], h(6)) * (i % 4 < 2 ? SPLIT.wide.size : 1) * (1 - clamp01((age - SPLIT.gone) / (1 - SPLIT.gone)))
      const rot = h(7) * 6.28 + SPLIT.spin * age * side
      const lean = lerp(SPLIT.thin[0], SPLIT.thin[1], h(8))
      quad(q, x, y, z, size, rot, lean, AIR.paper, false)
      quad(q + 1, x, y, z, size, rot, lean, AIR.paper, on)
      continue
    }
    const born = (through * 0.9 * (i + h(1))) / AIR.chips
    const life = lerp(AIR.chipLife[0], AIR.chipLife[1], h(2))
    const age = fed < 0 ? -1 : (fed - born) / life
    const on = age > 0 && age < 1
    const side = h(3) < 0.5 ? -1 : 1
    const angle = CINE.on ? (side < 0 ? Math.PI : 0) + ASIDE.fan * (h(9) - 0.5) : 0.35 + 2.44 * h(3)
    const far = (CINE.on ? lerp(ASIDE.far[0], ASIDE.far[1], h(4)) : lerp(AIR.chipFar[0], AIR.chipFar[1], h(4))) * Math.sin(Math.PI * clamp01(age)) ** 0.7
    const x = (CINE.on ? side * lerp(ASIDE.from[0], ASIDE.from[1], h(5)) : (h(5) - 0.5) * 2 * AIR.half) + far * Math.cos(angle)
    const y = far * Math.sin(angle)
    const z = M.roller.z + M.roller.r + 3 + (CINE.on ? ASIDE.high : AIR.chipHigh) * Math.sin(Math.PI * clamp01(age))
    const size = lerp(AIR.chipSize[0], AIR.chipSize[1], h(6))
    const rot = h(7) * 6.28 + 14 * age
    const lean = 0.4 + 0.6 * Math.abs(Math.cos(h(8) * 6.28 + 16 * age))
    quad(q, x + 0.45, y - 0.45, z - 0.2, size + 0.8, rot, lean, AIR.shade, on)
    quad(q + 1, x, y, z, size, rot, lean, AIR.paper, on)
  }
  for (let i = 0; i < BLOWN.each * 2; i++) {
    const q = (AIR.bits + AIR.chips + i) * 2
    const h = (k: number): number => hash01(i, k + 90, seed)
    const since = (v[23 + Math.floor(i / BLOWN.each)] ?? -1) - 1 / 60
    const age = since < 0 ? -1 : since / (BLOWN.life * (0.75 + 0.25 * h(1)))
    const on = age > 0 && age < 1
    const out = 1 - (1 - clamp01(age)) ** 2
    const big = i % BLOWN.each < 3
    const west = i % BLOWN.each === 4
    const angle = (west ? Math.PI : 0) + 0.44 * (h(3) - 0.5)
    const far = lerp(BLOWN.far[0], BLOWN.far[1], h(4)) * out * (west ? BLOWN.west : 1)
    const x = (h(5) - 0.5) * 2 * BLOWN.half + far * Math.cos(angle)
    const y = far * Math.sin(angle)
    const z = M.roller.z + M.roller.r + 2 + BLOWN.high * Math.sin(Math.PI * Math.min(1, clamp01(age) * 0.8))
    const size = big ? lerp(BLOWN.big[0], BLOWN.big[1], h(6)) : lerp(BLOWN.size[0], BLOWN.size[1], h(6))
    const rot = h(7) * 6.28 + 16 * age
    const lean = (big ? 0.7 + 0.3 * h(2) : 0.3 + 0.7 * h(2)) * (0.6 + 0.4 * Math.abs(Math.cos(h(8) * 6.28 + 18 * age)))
    const seen = on && (!CINE.on || Math.abs(x) > ASIDE.clear)
    quad(q, x + 0.45, y - 0.45, z - 0.2, size + 0.8, rot, lean, AIR.shade, seen)
    quad(q + 1, x, y, z, size, rot, lean, AIR.paper, seen)
  }
  const corner = (p: number, x: number, y: number, z: number, colour: readonly [number, number, number]): void => {
    b[p] = x
    b[p + 1] = y
    b[p + 2] = z
    d[p] = colour[0]
    d[p + 1] = colour[1]
    d[p + 2] = colour[2]
  }
  const top = M.roller.z + M.roller.r + 1.5
  const west = v[29] ?? 0
  const east = v[30] ?? 0
  for (let n = 0; n < TOOTH.teeth; n++) {
    const since = split ? (n === 0 ? fed : -1) : (v[25 + n] ?? -1)
    for (let piece = 0; piece < TOOTH.curls; piece++) {
      const h = (k: number): number => hash01(piece + 7 * (n + 2), k + 140, seed)
      const second = piece >> 1
      const t = since < 0 ? -1 : split ? (since - 1 / 60 - piece * SPLIT.late) / lerp(SPLIT.curlLife[0], SPLIT.curlLife[1], h(9)) : (since + 1 / 60 - second * TOOTH.late) / lerp(TOOTH.life[0], TOOTH.life[1], h(9))
      const on = t > 0 && t < 1 && (split || east > west)
      const side = (piece % 2 ? -1 : 1) * (n % 2 ? -1 : 1)
      const edge = split ? side * SPLIT.half : (side > 0 ? east : west) + side * (TOOTH.off + second * TOOTH.apart)
      const room = Math.max(TOOTH.least, M.half - TOOTH.clear - Math.abs(edge))
      const north = split ? lerp(SPLIT.turn[0], SPLIT.turn[1], h(3)) : lerp(TOOTH.north[0], TOOTH.north[1], h(3)) + second * TOOTH.fan
      const far = Math.min(room, split ? lerp(SPLIT.curlFar[0], SPLIT.curlFar[1], h(4)) : lerp(TOOTH.far[0], TOOTH.far[1], h(4))) * (1 - (1 - clamp01(t)) ** 2)
      const ox = edge + side * far * Math.cos(north)
      const oy = far * Math.sin(north)
      const oz = top + (split ? lerp(SPLIT.curlHigh[0], SPLIT.curlHigh[1], h(5)) : lerp(TOOTH.high[0], TOOTH.high[1], h(5))) * 4 * t * (1 - t) - TOOTH.sink * t * t
      const turn = (h(7) - 0.5) * 2 * TOOTH.swing + TOOTH.tumble * t * side
      const tip = (h(8) - 0.5) * 1.2
      const ax = Math.cos(turn) * Math.cos(tip)
      const ay = Math.sin(turn) * Math.cos(tip)
      const az = Math.sin(tip)
      const nl = Math.hypot(ax, ay) || 1
      const n1x = ay / nl
      const n1y = -ax / nl
      const n2x = -az * n1y
      const n2y = az * n1x
      const n2z = ax * n1y - ay * n1x
      const turns = split ? lerp(SPLIT.curlTurns[0], SPLIT.curlTurns[1], h(10)) : lerp(TOOTH.turns[0], TOOTH.turns[1], h(10))
      const length = split ? lerp(SPLIT.curlLong[0], SPLIT.curlLong[1], h(6)) : lerp(TOOTH.long[0], TOOTH.long[1], h(6))
      const round = length / (6.2832 * turns)
      const whole = clamp01(t / TOOTH.grown) * (1 - clamp01((t - TOOTH.eaten) / (1 - TOOTH.eaten)) ** 2)
      const spoke = (u: number): [number, number, number] => {
        const angle = TOOTH.spin * t * side + 6.2832 * turns * u
        return [Math.cos(angle) * n1x + Math.sin(angle) * n2x, Math.cos(angle) * n1y + Math.sin(angle) * n2y, Math.sin(angle) * n2z]
      }
      const mid = spoke(0.5)
      const at = (k: number): [number, number, number, number, number, number, number] => {
        const u = 0.5 + (k / TOOTH.parts - 0.5) * whole
        const [rx, ry, rz] = spoke(u)
        const along = TOOTH.pitch * length * (u - 0.5)
        return [ox + ax * along + (rx - mid[0]) * round, oy + ay * along + (ry - mid[1]) * round, oz + az * along + (rz - mid[2]) * round, TOOTH.wide * (split ? SPLIT.curlWide : 1) * (1 - TOOTH.taper * Math.abs(u - 0.5) * 2) * 0.5, rx, ry, rz]
      }
      for (let k = 0; k < TOOTH.parts; k++) {
        const q = (AIR.bits + AIR.chips + BLOWN.each * 2) * 2 + (n * TOOTH.curls + piece) * TOOTH.parts + k
        const p = q * 12
        if (!on) {
          for (let c = 0; c < 4; c++) corner(p + c * 3, 0, 0, -50, AIR.paper)
          continue
        }
        const from = at(k)
        const to = at(k + 1)
        const seen = (from[4] + to[4]) * 0.5 * TOOTH.lit[0] + (from[5] + to[5]) * 0.5 * TOOTH.lit[1] + (from[6] + to[6]) * 0.5 * TOOTH.lit[2]
        const tone = 0.9 + 0.1 * clamp01(seen)
        const colour: readonly [number, number, number] = seen > 0 ? [AIR.paper[0] * tone, AIR.paper[1] * tone, AIR.paper[2] * tone] : TOOTH.under
        corner(p, from[0] - ax * from[3], from[1] - ay * from[3], from[2] - az * from[3], colour)
        corner(p + 3, from[0] + ax * from[3], from[1] + ay * from[3], from[2] + az * from[3], colour)
        corner(p + 6, to[0] + ax * to[3], to[1] + ay * to[3], to[2] + az * to[3], colour)
        corner(p + 9, to[0] - ax * to[3], to[1] - ay * to[3], to[2] - az * to[3], colour)
      }
    }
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
