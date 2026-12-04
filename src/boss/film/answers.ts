import { bodySpikes } from '../look1/armour'
import { CANNON, FEET, HIPS, HULL, WING } from '../look1/numbers'
import { K } from '../look1/pose'
import { fightCallAt } from '../fight/calls'
import { CUES, fightClock, frameAt } from '../fight/score'
import { unseen } from './alone'
import { bossPlaceAt, PLACE2 } from './act'
import { CUE } from './cues'
import { BODY } from './top'

export type AnswerKind = 'back' | 'over' | 'thrown' | 'lifted' | 'swung' | 'up' | 'walk' | 'guard' | 'strike' | 'press'
export interface AnswerCall {
  frame: number
  kind: AnswerKind
  force: number
  from: readonly [number, number]
  hit?: readonly [number, number, number]
  at?: readonly [number, number]
  to?: readonly [number, number]
  nose?: readonly [number, number]
  lands?: 'side' | 'back' | 'knee'
  with?: 'both' | 'one' | 'cross' | 'brow'
  stays?: boolean
  rises?: boolean
  lengths?: readonly number[]
  far?: number
  high?: number
  bounce?: number
}

export interface Settled { bar: string; take?: AnswerKind; with?: AnswerCall['with']; lengths?: readonly number[]; lands?: AnswerCall['lands']; to?: readonly [number, number]; rises?: boolean; toBar?: string; on?: number; low?: boolean; still?: boolean; tall?: boolean }
const JAB = { take: 'back', lengths: [5, 2] } as const
const CARRY = { take: 'lifted' } as const
const STAMP = { take: 'strike', on: -1, still: true, lengths: [2, 2, 1, 1] } as const
const WIDE: readonly Settled[] = [
  { bar: '44.4', take: 'strike', lengths: [5, 3, 3, 12] }, { bar: '45.2', take: 'walk', toBar: '46.1' },
  { bar: '46.1', take: 'strike' }, { bar: '46.2', with: 'one', lengths: [3, 3, 6] }, { bar: '46.2+', take: 'strike', lengths: [8, 3, 2, 8] }, { bar: '46.3', with: 'brow' },
  { bar: '46.4', ...STAMP, lengths: [4, 2, 1, 1] }, { bar: '46.4e', ...STAMP }, { bar: '46.4+', ...STAMP }, { bar: '46.4a', ...STAMP },
  { bar: '47.1', with: 'cross' }, { bar: '47.1a', take: 'strike', low: true, lengths: [7, 3, 2, 6] }, { bar: '47.2+' }, { bar: '47.3', take: 'strike', lengths: [6, 3, 2, 8] }, { bar: '47.4', with: 'one' },
  { bar: '48.1' }, { bar: '48.3', lands: 'back', toBar: '49.3' },
  { bar: '51.3', take: 'back', lengths: [10, 10] }, { bar: '52.3' }, { bar: '55.3', take: 'strike' },
  { bar: '58.1', ...CARRY, toBar: '58.2' }, { bar: '58.2', ...CARRY, toBar: '58.3+' }, { bar: '58.3+', ...CARRY, toBar: '59.1+' }, { bar: '59.1+', ...CARRY, toBar: '59.2' }, { bar: '59.2', ...CARRY, toBar: '59.2+' },
  { bar: '59.2+', take: 'thrown', toBar: '59.3', lands: 'back', lengths: [14, 8, 60, 40] },
  { bar: '60.1', take: 'swung', toBar: '60.3+', tall: true }, { bar: '60.4+', take: 'swung', toBar: '61.1+', tall: true }, { bar: '61.1+', take: 'swung', toBar: '61.2+', tall: true },
  { bar: '61.2+', take: 'thrown', toBar: '62.1', lands: 'back', tall: true },
  { bar: '63.4', with: 'cross' }, { bar: '65.1', lands: 'side', lengths: [12, 14, 28] }, { bar: '65.3' },
  ...['67.1', '67.1+', '67.2+', '67.3', '67.3e', '67.3+', '67.3a', '67.4', '67.4e', '67.4+', '67.4a'].map((bar) => ({ bar, ...JAB }))
]
export const SETTLED: readonly Settled[] = [{ bar: '43.3' }, { bar: '43.4', take: 'strike', on: 0 }, { bar: '44.1', lands: 'knee' }, { bar: '44.2', ...JAB }, { bar: '44.2e', ...JAB }, { bar: '44.2+', ...JAB }, { bar: '44.2a', ...JAB }, { bar: '44.3', rises: true }, ...WIDE]
const TAKES: Record<string, AnswerKind> = { BLOCK: 'guard', BACK: 'back', OVER: 'over', THROWN: 'thrown' }
export const CALLS: readonly AnswerCall[] = []

export const ANSWER_SET = {
  blend: 3,
  back: { lengths: [14, 12], far: [40, 420], lag: 2, rock: [0.08, 0.5], peak: 4, fade: 7, sway: 0.1, dip: 22, step: 20 },
  down: { side: 1.32, flat: 2.95, mass: 190, sway: [6, 24, 0.05], near: 0.9, off: 4, fold: 0.55, out: 0.08, tread: 0.22, kick: 0.14, wave: 0.9, bounce: [10, 26], spring: 8, step: 18 },
  over: { lengths: [16, 26, 54], far: [30, 90], run: 6 },
  knee: { lengths: [7, 26, 30], roll: 0.34, pitch: 0.3, dip: 32, pull: 0.3, jolt: 8, spring: 6, buckle: 3, drop: 1.5, shove: [12, 5] },
  up: { lengths: [44] },
  walk: { lengths: [48], stride: 90, step: 22 },
  thrown: { lengths: [22, 8, 10, 40], tall: 330, far: [220, 340], high: [110, 150], spin: Math.PI * 2, whirl: 1.4, nose: 0.3, set: 0.5, yaw: 0.6, slip: 40, curl: 0.35, hop: [24, 46] },
  lifted: { lengths: [14, 20], high: 175, tip: 0.3, share: 0.6, tread: 0.25, kick: 0.35, wave: 0.8 },
  swung: { lengths: [20], far: 230, high: 40, tall: 300, bend: 1.6, curl: 0.3, kick: 0.1, wave: 0.7 },
  guard: { lengths: [4, 11, 14], proud: 14, far: [20, 110], ahead: 150, cross: 34, high: 200, under: [18, 52], floor: 14, knee: 0.4, dip: 10, pitch: 0.07, px: 40, flash: [1, 0.6, 0.3], lag: 2, jolt: 10, rock: { px: 10, tip: 0.14, pitch: 0.05, creep: 0.04, peak: [2.5, 3.27], from: 2, rise: 1, over: 4, fade: 0.83, swing: 1.5 }, gun: 0.16, one: { far: 0.5, aside: 30, yaw: 0.16, twist: 2, roll: 0.09 }, brow: { duck: 0.2, snap: 0.3, dip: 18, held: 2, fade: 9 } },
  press: { lengths: [3, 9], dip: 34, pitch: 0.2, far: 6, splay: 12, hop: 5 },
  strike: { lengths: [8, 3, 3, 16], force: 0.6, floor: 8, low: 14, lead: 4, fore: [50, 90], coil: 34, above: [110, 360], bulge: 90, rear: 0.14, pitch: 0.2, dip: 18, at: 60, knee: 0.5, yaw: 0.22 }
} as const

export const ANSWER_FX = {
  own: 2000, life: 6, same: 1, fly: { fast: 1.8, pull: 3.2, drop: 0.8, speed: [7, 21], tail: [0.6, 1.5, 2.3], kinds: [0.34, 0.8], fan: [1.3, 0.3], brief: 3, last: 5, mix: [7, 5], keep: [0, 4, 9, 13, 17], hops: 2, hopAt: [2.1, 2.9], near: [0.45, 0.8], thick: 2.2, px: 1270, long: [110, 110, 70, 45], body: 3.5, head: [5, 8], heads: 0.5, ember: 5, steep: 0.2, spring: 0.12, drag: 0.3, white: [3, 2.8, 2.4] },
  chip: { after: 1, life: 34, lie: 12, max: 8, long: [6.5, 10.5], wide: 0.6, thick: 0.38, edge: 0.7, dim: 0.25, out: 8, side: [9, 13], lean: [0.25, 0.9], up: [-0.5, 1.5], pull: 2.4, spin: [0.7, 1.3], skid: 7, slow: 2, scuff: { wide: 1.6, lead: 5, pale: [0.42, 0.4, 0.36], z: 0.6 }, dark: [0.04, 0.045, 0.055], lit: [1.4, 0.5, 0.1] },
  grind: { at: [0, 3, 6, 9], count: 5, force: 0.5, z: 3 },
  crash: { count: [22, 30], force: 1, z: 6, skid: [3, 6], less: 0.35 },
  guard: { count: 18, force: 0.8 },
  chips: { count: 0, force: 0.9 },
  scrape: { at: [5, 7], feet: [2, 3], count: 0, force: 0.4, z: 3 },
  lash: { count: 12, force: 0.7 }
} as const

export const REST = { clear: 6, free: 12, from: PLACE2[0][0], pace: 2.5, gap: 60, after: 24 } as const
export const CLOCK = { from: CUE.ROUND2, steps: 48 } as const
let solid: number[][] | null = null
function solids(): number[][] {
  if (solid) return solid
  const out: number[][] = [], C = CANNON, H = BODY.helm
  for (const x of [-HULL.hx, HULL.hx]) for (const y of [-HULL.hy, HULL.hy]) for (const z of [HULL.belly, HULL.top]) out.push([x, y, z])
  for (const [from, to, r] of [[C.breech[0], C.ribs[1], C.r.breech], [C.brake[0], C.brake[1], C.r.brake]] as const) for (const x of [C.pivotX + from, C.pivotX + to]) out.push([x, r, C.z], [x, -r, C.z], [x, 0, C.z + r], [x, 0, C.z - r])
  for (const x of [H[0], H[1]]) for (const y of [H[2], H[3]]) out.push([x, y, H[5]])
  for (const x of [-WING.inner, WING.inner]) for (const y of [-HULL.hy - WING.reach, HULL.hy + WING.reach]) out.push([x, y, WING.top])
  for (const b of bodySpikes()) out.push([b.at[0]! + b.aim[0]! * b.tall, b.at[1]! + b.aim[1]! * b.tall, b.at[2]! + b.aim[2]! * b.tall])
  return (solid = out)
}
export const restOf = (roll: number, pitch: number): number => {
  const cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch)
  let low = Infinity
  for (const p of solids()) low = Math.min(low, (p[1]! * sr + p[2]! * cr) * cp - p[0]! * sp)
  return REST.clear - low
}

const settled = new Map<number, [number, number]>()
export function laidAt(lean: number): [number, number] {
  const D = ANSWER_SET.down, key = Math.round(lean * 1000)
  let best = settled.get(key)
  if (best) return best
  let low = Infinity
  best = [lean, 0]
  const wide = Math.cos(lean) < 0 ? D.sway[0] : 0
  if (Math.cos(lean) > D.near) { settled.set(key, best); return best }
  for (let i = -wide; i <= wide; i++) for (let j = -D.sway[1]; j <= D.sway[1]; j++) {
    const roll = lean + i * D.sway[2], pitch = j * D.sway[2], h = restOf(roll, pitch) + D.mass * Math.cos(roll) * Math.cos(pitch)
    if (h < low - 1e-9) { low = h; best = [roll, pitch] }
  }
  settled.set(key, best)
  return best
}

export interface Limb { x: number; y: number; z: number; pull: number; ride?: number; curl?: number }
export interface Lash { leg: number; k: number; at: [number, number, number]; knee: number; out: number; tip?: number; way?: [number, number] }
export interface Answered { kind: AnswerKind; age: number; x: number; y: number; up: number; lie: number; pitch: number; roll: number; yaw: number; gun: number; feet: Limb[]; shield: number; flash: number; lash: Lash | null; lash2?: Lash | null; grind: number; landed: number; free: boolean }
export const lashOf = (an: Answered | null, leg: number): Lash | null => (an && !an.free ? [an.lash, an.lash2 ?? null].find((l) => l && l.leg === leg) ?? null : null)

interface Foot { x: number; y: number; z: number; pull: number; ride: number; curl: number }
export interface Stood { kind: AnswerKind; age: number; x: number; y: number; head: number; up: number; lie: number; pitch: number; roll: number; gun: number; feet: Foot[]; lash: Lash | null; lash2: Lash | null; flash: number; grind: number; landed: number }

const clamp = (t: number): number => Math.max(0, Math.min(1, t))
const ease = (t: number): number => { const u = clamp(t); return u * u * (3 - 2 * u) }
const outCubic = (t: number): number => 1 - Math.pow(1 - clamp(t), 3)
const mix = (r: readonly number[], k: number): number => r[0]! + (r[1]! - r[0]!) * k
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const turn = (a: number, b: number, k: number): number => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const lengthOf = (c: AnswerCall, n: number): number => c.lengths?.[n] ?? (ANSWER_SET[c.kind].lengths as readonly number[])[n]!
const pairOf = (leg: number): number => (leg === 0 || leg === 3 ? 0 : 1)
const leadOf = (c: AnswerCall): number => (c.kind === 'guard' ? lengthOf(c, 0) : c.kind === 'strike' ? lengthOf(c, 0) + lengthOf(c, 1) : 0)
export const startAt = (c: AnswerCall): number => c.frame - leadOf(c)

const restFoot = (i: number): [number, number] => { const f = FEET[i]!, h = HIPS[i]!; return [(f[0] + (f[0] - h[0]) * BODY.spread) * K, (f[1] + (f[1] - h[1]) * BODY.spread) * K] }
const planted = (x: number, y: number, head: number): Foot[] => HIPS.map((_, i) => { const [fwd, left] = restFoot(i), c = Math.cos(head), s = Math.sin(head); return { x: x + fwd * c + left * s, y: y + fwd * s - left * c, z: 0, pull: 0, ride: 0, curl: 0 } })
const standing = (kind: AnswerKind, x: number, y: number, head: number): Stood => ({ kind, age: 0, x, y, head, up: 0, lie: 0, pitch: 0, roll: 0, gun: 0, feet: planted(x, y, head), lash: null, lash2: null, flash: 0, grind: 0, landed: -1 })
function carried(S: Stood, x: number, y: number, head: number): Foot[] {
  const d = head - S.head, c = Math.cos(d), s = Math.sin(d)
  return S.feet.map((f) => { const rx = f.x - S.x, ry = f.y - S.y; return { ...f, x: x + rx * c - ry * s, y: y + rx * s + ry * c } })
}
function blended(a: Stood, b: Stood, k: number): Stood {
  if (k >= 1) return b
  return { ...b, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), head: turn(a.head, b.head, k), up: lerp(a.up, b.up, k), lie: lerp(a.lie, b.lie, k), pitch: lerp(a.pitch, b.pitch, k), roll: lerp(a.roll, b.roll, k), gun: lerp(a.gun, b.gun, k), feet: b.feet.map((f, i) => { const e = a.feet[i]!; return { x: lerp(e.x, f.x, k), y: lerp(e.y, f.y, k), z: lerp(e.z, f.z, k), pull: lerp(e.pull, f.pull, k), ride: lerp(e.ride, f.ride, k), curl: lerp(e.curl, f.curl, k) } }) }
}

interface Way { ax: number; ay: number; tx: number; ty: number; dx: number; dy: number; far: number; head: number; fwd: number; left: number; side: number }
function wayOf(c: AnswerCall, S: Stood, own: number): Way {
  const ax = c.at ? c.at[0] : S.x, ay = c.at ? c.at[1] : S.y
  let dx = ax - c.from[0], dy = ay - c.from[1], far = own
  const n = Math.hypot(dx, dy)
  if (n > 1e-6) { dx /= n; dy /= n } else { dx = -Math.cos(S.head); dy = -Math.sin(S.head) }
  if (c.to) { const ex = c.to[0] - ax, ey = c.to[1] - ay, m = Math.hypot(ex, ey); far = m; if (m > 1) { dx = ex / m; dy = ey / m } }
  const tx = ax + dx * far, ty = ay + dy * far, head = c.nose ? Math.atan2(c.nose[1] - ty, c.nose[0] - tx) : S.head
  const ch = Math.cos(S.head), sh = Math.sin(S.head), fwd = dx * ch + dy * sh, left = dx * sh - dy * ch
  return { ax, ay, tx, ty, dx, dy, far, head, fwd, left, side: left > 0 ? -1 : 1 }
}

function stepped(w: number, pair: number, steps: number): { done: number; lift: number } {
  let done = 0, lift = 0
  for (let n = 0; n < steps; n++) {
    const u = clamp((w - (2 * n + pair) / (2 * steps)) * 2 * steps)
    done += ease(u) / steps
    if (u > 0 && u < 1) lift = Math.sin(Math.PI * u)
  }
  return { done, lift }
}

function back(c: AnswerCall, age: number, S: Stood): Stood {
  const B = ANSWER_SET.back, w = wayOf(c, S, c.far ?? mix(B.far, c.force)), slide = lengthOf(c, 0), settle = lengthOf(c, 1), peak = Math.min(B.peak, slide)
  const k = outCubic(age / slide), kf = outCubic((age - Math.min(B.lag, slide / 2)) / slide), after = (age - slide) / settle
  const x = lerp(w.ax, w.tx, k), y = lerp(w.ay, w.ty, k), head = turn(S.head, w.head, k)
  const rock = mix(B.rock, c.force) * (age < peak ? age / peak : Math.exp(-(age - peak) / B.fade)) * (1 - ease(after)), low = c.rises ? 1 - ease(age / (slide + settle)) : 1
  const sway = after > 0 && after < 1 ? B.sway * c.force * Math.sin(2 * Math.PI * after) * (1 - after) : 0
  const tilt = sway - rock
  const feet = carried(S, lerp(w.ax, w.tx, kf), lerp(w.ay, w.ty, kf), head).map((f, i) => ({ ...f, pull: f.pull * low, z: f.z + (S.lie > 0 || c.stays ? 0 : B.step * c.force * stepped(after, pairOf(i), 1).lift) }))
  return { ...S, kind: 'back', age, x, y, head, up: S.up * low - (c.stays ? 0 : B.dip) * c.force * ease(age / peak) * (1 - ease(after)), pitch: S.pitch * low + tilt * -w.fwd, roll: S.roll * low + tilt * w.left, feet, lash: null, lash2: null, flash: 0, grind: age < slide ? 1 - k : 0, landed: -1 }
}

function lying(S: Stood, lean: number, age: number, x: number, y: number, head: number, far: boolean): Foot[] {
  const D = ANSWER_SET.down, flat = Math.cos(lean) < 0, side = Math.sin(lean) < 0 ? -1 : 1
  return carried(S, x, y, head).map((f, i) => {
    const upper = HIPS[i]![1] * side > 0, wave = D.kick * Math.sin(age * D.wave + i * 1.7)
    return { ...f, z: 0, pull: 0, ride: far ? 1 : clamp(Math.max(f.ride, age / D.off)), curl: flat ? D.tread + wave : upper ? D.out + Math.max(0, wave) : D.fold }
  })
}
const laid = (lean: number): [number, number] => { const L = laidAt(lean); return [L[0], L[1] - BODY.pitch] }
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
function rising(S: Stood, kind: AnswerKind, age: number, u: number, x: number, y: number, head: number): Stood {
  const D = ANSWER_SET.down, turned = ease((u - 0.1) / 0.6), stood = planted(x, y, head)
  const ride = 1 - ease((u - 0.4) / 0.4)
  const feet = S.feet.map((f, i) => { const p = stood[i]!, st = stepped((u - 0.55) / 0.45, pairOf(i), 1); return { x: lerp(f.x, p.x, st.done), y: lerp(f.y, p.y, st.done), z: D.step * st.lift, pull: f.pull * ride, ride: f.ride * ride, curl: f.curl * ride } })
  return { ...S, kind, age, x, y, head, up: S.up * (1 - ease(u / 0.3)), lie: S.lie * (1 - ease((u - 0.3) / 0.6)), pitch: S.pitch * (1 - turned), roll: S.roll * (1 - turned), feet, lash: null, lash2: null, flash: 0, grind: 0, landed: -1 }
}
const leanOf = (c: AnswerCall, w: Way): number => w.side * (c.lands === 'back' ? ANSWER_SET.down.flat : ANSWER_SET.down.side)

function knelt(c: AnswerCall, age: number, S: Stood): Stood {
  const N = ANSWER_SET.knee, span = (n: number): number => c.lengths?.[n] ?? N.lengths[n]!, fall = span(0), lie = span(1), up = span(2), w = wayOf(c, S, 0)
  const near = c.hit ?? c.from, leg = Math.hypot(S.feet[0]!.x - near[0], S.feet[0]!.y - near[1]) <= Math.hypot(S.feet[1]!.x - near[0], S.feet[1]!.y - near[1]) ? 0 : 1
  const since = age - fall, back = c.stays ? 0 : ease((since - lie) / up), k = (age < fall ? Math.pow(clamp(age / fall), N.drop) : 1) * (1 - back), bent = outCubic(age / N.buckle) * (1 - back)
  const shove = age < N.shove[1] ? N.shove[0] * c.force * Math.sin((Math.PI * age) / N.shove[1]) : 0
  const jolt = since >= 0 && since < N.spring ? N.jolt * c.force * Math.sin((Math.PI * since) / N.spring) : 0
  const x = lerp(S.x, w.tx, clamp(age / fall)) + w.dx * shove, y = lerp(S.y, w.ty, clamp(age / fall)) + w.dy * shove
  const feet = carried(S, x - w.dx * shove, y - w.dy * shove, S.head).map((f, i) => (i === leg ? { ...f, pull: N.pull * bent } : f))
  return { ...S, kind: 'over', age, x, y, up: S.up - N.dip * k + jolt, pitch: S.pitch + N.pitch * k, roll: S.roll - Math.sign(HIPS[leg]![1]) * N.roll * k, feet, lash: null, lash2: null, flash: 0, grind: 0, landed: since }
}

function over(c: AnswerCall, age: number, S: Stood): Stood {
  if (c.lands === 'knee') return knelt(c, age, S)
  const O = ANSWER_SET.over, D = ANSWER_SET.down, w = wayOf(c, S, mix(O.far, c.force)), fall = lengthOf(c, 0), lie = lengthOf(c, 1), up = lengthOf(c, 2)
  const t = clamp(age / fall), lean = leanOf(c, w), L = laid(lean), run = outCubic(age / (fall + O.run))
  const x = lerp(w.ax, w.tx, run), y = lerp(w.ay, w.ty, run), head = turn(S.head, w.head, t)
  const since = age - fall, hop = since >= 0 && since < D.spring ? (c.bounce ?? mix(D.bounce, c.force)) * Math.sin((Math.PI * since) / D.spring) : 0
  const down: Stood = { ...S, kind: 'over', age, x, y, head, up: S.up * (1 - t * t) + hop, lie: Math.max(S.lie, ease(t / 0.35)), pitch: lerp(S.pitch, L[1], t), roll: lerp(S.roll, L[0], t * t), feet: lying(S, lean, age, x, y, head, false), lash: null, lash2: null, flash: 0, grind: 0, landed: since }
  if (c.stays || age < fall + lie) return down
  const flat = over({ ...c, stays: true }, fall + lie, S)
  return { ...rising(flat, 'over', age, (age - fall - lie) / up, w.tx, w.ty, head), landed: since }
}

function risen(c: AnswerCall, age: number, S: Stood): Stood {
  const w = wayOf(c, S, 0)
  return rising(S, 'up', age, age / lengthOf(c, 0), w.tx, w.ty, w.head)
}

function thrown(c: AnswerCall, age: number, S: Stood): Stood {
  const T = ANSWER_SET.thrown, D = ANSWER_SET.down, w = wayOf(c, S, c.far ?? mix(T.far, c.force)), fly = lengthOf(c, 0), skid = lengthOf(c, 1), lie = lengthOf(c, 2), up = lengthOf(c, 3)
  const t = clamp(age / fly), lean = leanOf({ ...c, lands: c.lands ?? 'back' }, w), L = laid(lean), high = c.high ?? mix(T.high, c.force), slip = Math.min(T.slip, w.far * 0.2)
  const since = age - fly, b = clamp(since / skid), reach = since < 0 ? (w.far - slip) * t : w.far - slip * (1 - outCubic(b))
  const x = w.ax + w.dx * reach, y = w.ay + w.dy * reach, head = turn(S.head, w.head + (c.nose ? 0 : T.yaw * w.side), t)
  const air = since < 0 ? S.up * (1 - t) + 4 * high * t * (1 - t) : since < skid ? 4 * (c.bounce ?? mix(T.hop, c.force)) * b * (1 - b) : 0
  const roll = since < 0 ? lerp(S.roll, L[0] + w.side * T.spin, Math.pow(t, T.whirl)) : L[0]
  const feet = lying(S, lean, age, x, y, head, true).map((f) => (since < 0 ? { ...f, curl: T.curl * Math.sqrt(Math.sin(Math.PI * t)) } : f))
  const down: Stood = { ...S, kind: 'thrown', age, x, y, head, up: air, lie: lerp(S.lie, 1, ease((t - T.set) / (1 - T.set))), pitch: lerp(S.pitch, L[1], t) + T.nose * Math.sin(Math.PI * t) * w.fwd, roll, feet, lash: null, lash2: null, flash: 0, grind: since >= 0 && since < skid ? 1 - b : 0, landed: since }
  if (c.stays || age < fly + skid + lie) return down
  const flat = thrown({ ...c, stays: true }, fly + skid + lie, S)
  return { ...rising(flat, 'thrown', age, (age - fly - skid - lie) / up, w.tx, w.ty, head), landed: since }
}

function lifted(c: AnswerCall, age: number, S: Stood): Stood {
  const L = ANSWER_SET.lifted, w = wayOf(c, S, 0), rise = lengthOf(c, 0), carry = lengthOf(c, 1), high = c.high ?? L.high
  const fore = Math.max(S.feet[0]!.ride, ease(age / (rise * L.share))), hind = Math.max(S.feet[2]!.ride, ease((age - rise * (1 - L.share)) / (rise * L.share))), k = ease(age / carry)
  const x = lerp(w.ax, w.tx, k), y = lerp(w.ay, w.ty, k), head = turn(S.head, w.head, k), gone = (fore + hind) / 2
  const feet = carried(S, x, y, head).map((f, i) => ({ ...f, z: 0, pull: 0, ride: i < 2 ? fore : hind, curl: (L.tread + L.kick * Math.sin(age * L.wave + i * 1.57)) * (i < 2 ? fore : hind) }))
  return { ...S, kind: 'lifted', age, x, y, head, up: lerp(S.up, high, gone), lie: S.lie * (1 - gone), pitch: S.pitch * (1 - gone) - L.tip * (fore - hind), roll: S.roll * (1 - gone), feet, lash: null, lash2: null, flash: 0, grind: 0, landed: -1 }
}

function swung(c: AnswerCall, age: number, S: Stood): Stood {
  const W = ANSWER_SET.swung, D = ANSWER_SET.down, span = lengthOf(c, 0), px = c.at ? c.at[0] : S.x, py = c.at ? c.at[1] : S.y, far = c.far ?? W.far, high = c.high ?? W.high
  let ux = c.to ? px - c.to[0] : S.x - px, uy = c.to ? py - c.to[1] : S.y - py
  const n = Math.hypot(ux, uy)
  if (n > 1e-6) { ux /= n; uy /= n } else { ux = -Math.cos(S.head); uy = -Math.sin(S.head) }
  const t = clamp(age / span), a = Math.PI * Math.pow(t, W.bend), reach = far * Math.cos(a), held = high * Math.sin(a), toward = Math.atan2(-uy, -ux)
  const since = age - span, L = laid(wrap(S.roll + Math.PI)), end = L[0], hop = since >= 0 && since < D.spring ? (c.bounce ?? mix(D.bounce, c.force)) * Math.sin((Math.PI * since) / D.spring) : 0
  const x = px + ux * reach, y = py + uy * reach
  if (since >= 0) return { ...S, kind: 'swung', age, x, y, head: toward + Math.PI, up: hop, lie: 1, pitch: L[1], roll: end, feet: lying(S, end, age, x, y, toward + Math.PI, true), lash: null, lash2: null, flash: 0, grind: 0, landed: since }
  const head = turn(S.head, toward, clamp(age / D.off))
  const feet = carried(S, x, y, head).map((f, i) => ({ ...f, z: 0, pull: 0, ride: 1, curl: W.curl + W.kick * Math.sin(age * W.wave + i * 1.7) }))
  return { ...S, kind: 'swung', age, x, y, head, up: held, lie: 1, pitch: lerp(S.pitch, a, clamp(age / D.off)), roll: S.roll, feet, lash: null, lash2: null, flash: 0, grind: 0, landed: -1 }
}

function walk(c: AnswerCall, age: number, S: Stood): Stood {
  const W = ANSWER_SET.walk, w = wayOf(c, S, 0), span = lengthOf(c, 0), t = age / span, k = ease(t), steps = Math.max(1, Math.round(w.far / W.stride))
  const x = lerp(S.x, w.tx, k), y = lerp(S.y, w.ty, k), head = turn(S.head, w.head, ease(t * 2)), stood = planted(w.tx, w.ty, w.head)
  const feet = S.feet.map((f, i) => { const st = stepped(t, pairOf(i), steps), p = stood[i]!; return { x: lerp(f.x, p.x, st.done), y: lerp(f.y, p.y, st.done), z: W.step * st.lift, pull: 0, ride: 0, curl: 0 } })
  return { ...S, kind: 'walk', age, x, y, head, up: S.up * (1 - k), lie: S.lie * (1 - k), pitch: S.pitch * (1 - k), roll: S.roll * (1 - k), feet, lash: null, lash2: null, flash: 0, grind: 0, landed: -1 }
}

const guardAt = (c: AnswerCall, S: Stood): [number, number, number] => { const G = ANSWER_SET.guard, w = wayOf(c, S, 0); return c.hit ? [c.hit[0], c.hit[1], c.hit[2]] : [w.ax - w.dx * G.ahead, w.ay - w.dy * G.ahead, G.high] }
const rocked = (c: AnswerCall, since: number): number => {
  const R = ANSWER_SET.guard.rock, t = since - R.rise, u = t / R.over, after = Math.floor(t - R.over), top = mix(R.peak, c.force), held = 1 + R.creep
  return since < 0 ? 0 : t <= 0 ? 1 + (R.creep * since) / R.rise : u < 1 ? lerp(held, top, u) : top * Math.exp(-after / R.fade) * Math.cos((Math.PI * after) / R.swing)
}
function guard(c: AnswerCall, age: number, S: Stood): Stood {
  const G = ANSWER_SET.guard, mode = c.with ?? 'both', one = mode === 'one' || mode === 'cross', brow = mode === 'brow'
  const w = wayOf(c, S, mix(G.far, c.force) * (one ? G.one.far : 1)), tell = lengthOf(c, 0), held = lengthOf(c, 1), drop = lengthOf(c, 2)
  const since = age - tell, off = (since - held) / drop, raised = age < tell ? outCubic(age / tell) : 1 - ease(off)
  const R = G.rock, run = held + drop - R.from, k = outCubic((since - R.from) / run), kf = outCubic((since - R.from - G.lag) / run)
  const rock = brow ? 0 : rocked(c, since), x = lerp(w.ax, w.tx, k) + w.dx * R.px * rock, y = lerp(w.ay, w.ty, k) + w.dy * R.px * rock, to = guardAt(c, S), push = since < 0 ? -G.jolt : w.far * k + R.px * rock
  const ch = Math.cos(S.head), sh = Math.sin(S.head), near = (to[0] - w.ax) * sh - (to[1] - w.ay) * ch >= 0 ? 1 : 0, leg = mode === 'cross' ? 1 - near : near, own = leg === 0 ? 1 : -1
  const swept = one ? (G.one.aside * rock * -own) / mix(R.peak, c.force) : 0
  const arm = (n: number, cross: number): Lash => { const side = n === 0 ? 1 : -1; return { leg: n, k: raised, at: [to[0] + w.dy * cross * side + w.dx * push + sh * swept, to[1] - w.dx * cross * side + w.dy * push - ch * swept, Math.max(G.floor, to[2] - G.under[one ? 0 : n]!)], knee: G.knee * side, out: 0, tip: R.tip * rock, way: [w.dx, w.dy] } }
  const feet = carried(S, lerp(w.ax, w.tx, kf), lerp(w.ay, w.ty, kf), turn(S.head, w.head, k))
  const snap = brow && since >= R.from ? clamp((since - R.from) / R.over) * (1 - ease((since - R.from - G.brow.held) / G.brow.fade)) : 0
  const tilt = brow ? G.brow.snap * c.force * snap - G.brow.duck * raised * (1 - snap) : G.pitch * raised + R.pitch * rock, lean = one ? G.one.roll * raised * own : 0
  const head = turn(S.head, w.head, k) + (one ? G.one.yaw * own * raised * (mode === 'cross' ? G.one.twist : 1) : 0)
  return { ...S, kind: 'guard', age, x, y, head, up: S.up - (brow ? G.brow.dip : G.dip) * raised, pitch: S.pitch + tilt * w.fwd, roll: S.roll - tilt * w.left + lean, gun: mode === 'both' ? G.gun * raised : 0, feet, lash: brow || raised <= 0 ? null : one ? arm(leg, 0) : arm(0, G.cross), lash2: brow || one || raised <= 0 ? null : arm(1, G.cross), flash: since >= 0 ? G.flash[Math.floor(since)] ?? 0 : 0, grind: since >= R.from && k < 1 ? 1 - k : 0, landed: since }
}

const struckAt = (c: AnswerCall): [number, number, number] => (c.hit ? [c.hit[0], c.hit[1], c.hit[2]] : [c.from[0], c.from[1], ANSWER_SET.strike.at])
function strike(c: AnswerCall, age: number, S: Stood): Stood {
  const A = ANSWER_SET.strike, gather = lengthOf(c, 0), lash = lengthOf(c, 1), held = lengthOf(c, 2), home = lengthOf(c, 3)
  const ax = c.at ? c.at[0] : S.x, ay = c.at ? c.at[1] : S.y, to = struckAt(c), n = Math.hypot(to[0] - ax, to[1] - ay) || 1, dx = (to[0] - ax) / n, dy = (to[1] - ay) / n
  const ch = Math.cos(S.head), sh = Math.sin(S.head), fwd = dx * ch + dy * sh, left = dx * sh - dy * ch, leg = left >= 0 ? 1 : 0
  const g = ease(age / gather), hit = gather + lash, u = clamp((age - gather) / lash), out = (age - hit - held) / home
  const k = age < gather ? 0 : age < hit ? outCubic(u) : 1 - ease(out), kb = age < hit ? ease((age - gather + A.lead) / (lash + A.lead)) : 1 - ease(out), coil = age < hit ? g * (1 - kb) : 0
  const lunge = c.stays ? 0 : c.to ? Math.hypot(c.to[0] - ax, c.to[1] - ay) : mix(A.fore, c.force), fore = lunge * (c.to ? outCubic(u) : kb) - (c.stays ? 0 : A.coil) * coil
  const lx = c.to && lunge > 1 ? (c.to[0] - ax) / lunge : dx, ly = c.to && lunge > 1 ? (c.to[1] - ay) / lunge : dy
  const x = ax + lx * fore, y = ay + ly * fore, top: [number, number, number] = [x + dx * A.above[0], y + dy * A.above[0], A.above[1]]
  const arc = Math.sin(Math.PI * u) * A.bulge, swing = age < gather ? 0 : age < hit ? u : 1
  const at: [number, number, number] = [lerp(top[0], to[0], swing) + dx * arc, lerp(top[1], to[1], swing) + dy * arc, lerp(top[2], to[2], swing)]
  const reach = age < gather ? g : age < hit + held ? 1 : 1 - ease(out)
  const tilt = A.pitch * k - A.rear * coil
  return { ...S, kind: 'strike', age, x, y, head: S.head + A.yaw * (leg === 0 ? 1 : -1) * (k - 0.6 * coil), up: S.up - A.dip * k, pitch: S.pitch + tilt * fwd, roll: S.roll - tilt * left, feet: carried(S, x, y, S.head), lash: reach > 0 ? { leg, k: reach, at, knee: A.knee, out: 0 } : null, lash2: null, flash: 0, grind: 0, landed: age - hit }
}

function pressed(c: AnswerCall, age: number, S: Stood): Stood {
  const P = ANSWER_SET.press, down = lengthOf(c, 0), back = lengthOf(c, 1), w = wayOf(c, S, c.far ?? P.far * c.force)
  const after = clamp((age - down) / back), k = age < down ? Math.pow(clamp(age / down), 2) : 1 - ease(after)
  const x = lerp(w.ax, w.tx, clamp(age / down)), y = lerp(w.ay, w.ty, clamp(age / down))
  const feet = carried(S, x, y, S.head).map((f) => { const d = Math.hypot(f.x - x, f.y - y) || 1; return { ...f, x: f.x + ((f.x - x) / d) * P.splay * c.force * k, y: f.y + ((f.y - y) / d) * P.splay * c.force * k } })
  return { ...S, kind: 'press', age, x, y, up: S.up - P.dip * c.force * k + P.hop * c.force * Math.sin(Math.PI * after) * after, pitch: S.pitch + P.pitch * c.force * k, feet, lash: null, lash2: null, flash: 0, grind: 0, landed: age - down }
}

const kinds: Record<AnswerKind, (c: AnswerCall, age: number, S: Stood) => Stood> = { back, over, thrown, lifted, swung, up: risen, walk, guard, strike, press: pressed }

let callsNow: readonly AnswerCall[] | null = null
function called(a: Settled): AnswerCall | null {
  const r = fightCallAt(a.bar), kind = a.take ?? (r && r.answer ? TAKES[r.answer] : undefined), n0 = CUES.findIndex((k) => k.at === a.bar), cue = CUES[n0], next = CUES[n0 + 1]
  const to = a.toBar ? CUES.find((k) => k.at === a.toBar)?.boss : a.to
  if (!r && cue && kind) {
    const stood = CUES[n0 + (a.on ?? 0)] ?? cue, A = ANSWER_SET.strike, span = a.toBar ? frameAt(a.toBar) - frameAt(a.bar) : 0
    const lengths = a.lengths ?? (span <= 0 ? undefined : kind === 'lifted' ? [ANSWER_SET.lifted.lengths[0], span] : kind === 'swung' ? [span] : kind === 'thrown' ? [span, ...ANSWER_SET.thrown.lengths.slice(1)] : undefined)
    const high = !a.tall ? undefined : kind === 'swung' ? ANSWER_SET.swung.tall : kind === 'thrown' ? ANSWER_SET.thrown.tall : undefined
    return { frame: frameAt(a.bar), kind, force: A.force, from: stood.arrow, hit: a.on !== undefined || a.low ? [stood.arrow[0], stood.arrow[1], a.on !== undefined ? A.floor : A.low] : undefined, at: kind === 'swung' ? cue.arrow : cue.boss, to, lengths, lands: a.lands, stays: a.still, high }
  }
  if (!r || !kind) return null
  const n = Math.hypot(r.at[0] - r.from[0], r.at[1] - r.from[1]) || 1, proud = kind === 'guard' ? ANSWER_SET.guard.proud / n : 0
  return { frame: r.frame, kind, force: r.force, from: r.from, hit: [r.hit[0] + (r.at[0] - r.from[0]) * proud, r.hit[1] + (r.at[1] - r.from[1]) * proud, r.hit[2]], at: r.at, to: to ?? (kind === 'guard' ? r.at : kind === 'back' && next ? next.boss : undefined), with: a.with, lengths: a.lengths, lands: a.lands, rises: a.rises }
}
const listed = (calls: readonly AnswerCall[]): readonly AnswerCall[] => (calls === CALLS ? (callsNow ??= SETTLED.map(called).filter((c): c is AnswerCall => c !== null)) : calls)
const parted = (list: readonly AnswerCall[], i: number): boolean => i >= list.length || (i > 0 && startAt(list[i]!) - endAt(list[i - 1]!) > REST.gap)
const starts = new WeakMap<readonly AnswerCall[], Stood[]>()
function startOf(list: readonly AnswerCall[], i: number): Stood {
  let known = starts.get(list)
  if (!known) starts.set(list, (known = []))
  if (!known[i]) known[i] = unseen(() => { const c = list[i]!, at = bossPlaceAt(fileOf(startAt(c))); return i === 0 || parted(list, i) ? standing(c.kind, c.at ? c.at[0] : at.x, c.at ? c.at[1] : at.y, at.heading) : stoodBy(list, i - 1, startAt(c)) })
  return known[i]!
}
const calms = new WeakMap<readonly AnswerCall[], Stood[]>()
const PASSING: readonly AnswerKind[] = ['guard', 'strike', 'press', 'back', 'walk']
function calmOf(list: readonly AnswerCall[], i: number): Stood {
  let known = calms.get(list)
  if (!known) calms.set(list, (known = []))
  if (!known[i]) {
    const S = startOf(list, i), p = i > 0 ? list[i - 1]! : null
    if (!p || parted(list, i) || !PASSING.includes(p.kind) || S.lie > 0) known[i] = S
    else { const R = calmOf(list, i - 1), keep = p.kind === 'walk' || p.rises ? 0 : 1; known[i] = { ...S, up: R.up * keep, pitch: R.pitch * keep, roll: R.roll * keep } }
  }
  return known[i]!
}
function stoodBy(list: readonly AnswerCall[], i: number, frame: number): Stood {
  const c = list[i]!, age = frame - startAt(c), S = startOf(list, i)
  const now = kinds[c.kind](c, age, calmOf(list, i))
  return blended(S, c.kind === 'guard' ? now : { ...now, gun: S.gun * (1 - ease(age / ANSWER_SET.guard.lengths[2])) }, ease(age / ANSWER_SET.blend))
}
export const fileOf = (own: number): number => unseen(() => {
  if (fightClock(own) === own) return own
  let lo = Math.min(own, CLOCK.from), hi = own
  for (let n = 0; n < CLOCK.steps; n++) { const mid = (lo + hi) / 2; if (fightClock(mid) < own) lo = mid; else hi = mid }
  return hi
})
export const heldAt = (file: number): boolean => { const own = fightClock(file); return own !== file && fileOf(own + 1) - file < 0.5 }
const spanOf = (c: AnswerCall): number => (c.lengths ?? (ANSWER_SET[c.kind].lengths as readonly number[])).reduce((a, b) => a + b, 0)
const endAt = (c: AnswerCall): number => (c.kind === 'guard' ? c.frame + lengthOf(c, 1) + lengthOf(c, 2) : c.kind === 'strike' ? c.frame + lengthOf(c, 2) + lengthOf(c, 3) : c.kind === 'lifted' || c.kind === 'swung' || c.stays ? Infinity : c.frame + spanOf(c))
const freed = (list: readonly AnswerCall[], i: number, frame: number): boolean => { const end = endAt(list[i]!), next = list[i + 1]; return frame > end && (!next || startAt(next) - end > REST.free) }
export function stoodAt(frame: number, calls: readonly AnswerCall[] = CALLS): Stood | null {
  const list = listed(calls)
  let i = -1
  for (let n = 0; n < list.length; n++) if (startAt(list[n]!) <= frame) i = n
  return i < 0 || freed(list, i, frame) ? null : stoodBy(list, i, frame)
}

function restedAt(own: number, calls: readonly AnswerCall[]): readonly [number, number, number, number?] | null {
  const list = listed(calls)
  if (!list.length || own < REST.from) return null
  let i = -1
  for (let n = 0; n < list.length; n++) if (startAt(list[n]!) <= own) i = n
  if (i < 0) { const at = list[0]!.at; return at ? [at[0], at[1], 0] : null }
  const end = endAt(list[i]!), E = stoodBy(list, i, end)
  return [E.x, E.y, parted(list, i + 1) ? Math.max(0, own - end - REST.after) : 0, E.head]
}
export function answeredAt(file: number, calls: readonly AnswerCall[] = CALLS): Answered | null {
  const own = fightClock(file), P = stoodAt(own, calls), at = bossPlaceAt(file)
  if (!P) {
    const to = restedAt(own, calls)
    if (!to) return null
    const far = Math.hypot(to[0] - at.x, to[1] - at.y), k = 1 - ease((to[2] * REST.pace) / (far || 1)), head = to[3] ?? at.heading, old = planted(at.x, at.y, at.heading)
    return k <= 0 ? null : { kind: 'walk', age: 0, x: (to[0] - at.x) * k, y: (to[1] - at.y) * k, up: 0, lie: 0, pitch: 0, roll: 0, yaw: (at.heading - head) * k, gun: 0, feet: planted(to[0], to[1], head).map((f, i) => ({ ...f, x: (f.x - old[i]!.x) * k, y: (f.y - old[i]!.y) * k })), shield: 0, flash: 0, lash: null, lash2: null, grind: 0, landed: -1, free: true }
  }
  const base = planted(at.x, at.y, at.heading)
  return {
    kind: P.kind, age: P.age, x: P.x - at.x, y: P.y - at.y, up: P.up, lie: P.lie, pitch: P.pitch, roll: P.roll, yaw: at.heading - P.head, gun: P.gun,
    feet: P.feet.map((f, i) => ({ x: f.x - base[i]!.x, y: f.y - base[i]!.y, z: f.z, pull: f.pull, ride: f.ride, curl: f.curl })),
    shield: 0, flash: P.flash, lash: P.lash, lash2: P.lash2, grind: P.grind, landed: P.landed, free: false
  }
}

export const answersBlow = (own: number, calls: readonly AnswerCall[] = CALLS): AnswerKind | null => listed(calls).find((c) => c.kind !== 'walk' && c.kind !== 'up' && Math.abs(c.frame - own) <= ANSWER_FX.same)?.kind ?? null
export interface AnswerSpark { index: number; frame: number; x: number; y: number; z: number; from: [number, number]; age: number; force: number; kind: 'kick'; flash: number; count: number; down: number; chip?: boolean }
export function answerSparks(file: number, calls: readonly AnswerCall[] = CALLS): AnswerSpark[] {
  const frame = fightClock(file)
  const F = ANSWER_FX, G = ANSWER_SET.guard, list = listed(calls), out: AnswerSpark[] = []
  list.forEach((c, n) => {
    if (frame < startAt(c) || frame > c.frame + 240) return
    const S = startOf(list, n), w = wayOf(c, S, 0), from: [number, number] = [w.dx, w.dy]
    const add = (slot: number, at: number, x: number, y: number, z: number, count: number, force: number, flash = 0, chip = false): void => {
      const age = frame - at
      if (age >= 0 && age <= (chip ? F.chip.life : F.life)) out.push({ index: F.own + n * 64 + slot, frame: at, x, y, z, from, age, force, kind: 'kick', flash: age < G.flash.length ? flash * G.flash[age]! : 0, count, down: 0, chip })
    }
    if (c.kind === 'back') F.grind.at.forEach((g, k) => stoodBy(list, n, c.frame + g).feet.forEach((p, i) => add(k * 4 + i, c.frame + g, p.x, p.y, F.grind.z, F.grind.count, F.grind.force)))
    if (c.kind === 'over' || c.kind === 'thrown' || c.kind === 'swung') {
      const fell = c.frame + lengthOf(c, 0), count = Math.round(mix(F.crash.count, c.force)), p = stoodBy(list, n, fell)
      add(0, fell, p.x, p.y, F.crash.z, count, F.crash.force)
      if (c.kind === 'thrown') F.crash.skid.forEach((g, k) => { const q = stoodBy(list, n, fell + g); add(1 + k, fell + g, q.x, q.y, F.crash.z, Math.round(count * F.crash.less), F.crash.force) })
    }
    if (c.kind === 'guard') { const at = c.frame, p = guardAt(c, S); add(0, at, p[0], p[1], p[2], F.guard.count, F.guard.force, G.px); const far = G.rock.px; add(5, at + G.rock.from + F.chip.after, p[0] + w.dx * far, p[1] + w.dy * far, p[2], F.chips.count, F.chips.force, 0, true); F.scrape.at.forEach((g, k) => F.scrape.feet.forEach((i, j) => { const q = stoodBy(list, n, at + g).feet[i]!; add(1 + k * 2 + j, at + g, q.x, q.y, F.scrape.z, F.scrape.count, F.scrape.force) })) }
    if (c.kind === 'strike') { const at = c.frame, p = struckAt(c); add(0, at, p[0], p[1], p[2], F.lash.count, F.lash.force) }
  })
  return out
}
