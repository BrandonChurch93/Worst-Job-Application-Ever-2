// PINBALL SCENE, the lens of sequences 4 and 5 AS THE SCENE'S BASE HAS IT (pin_pose_1): the code of kit/lens/late.ts as it stood before the dark hold,
// the way down off the roof, the ramp's foot and the pipe's rest were laid anew, kept whole and unchanged so that late.ts with every word of LAYS false
// gives the base's lens on every frame (T131 bo, T131 cj). Nothing here is read while LAYS.ground is on. The notes that stood between its lines are
// left out; what each part does is told in late.ts beside the part that took its place. No frame is typed.
import type { CameraPose } from '../../../../stage/types'
import { APRON_Y, FLIP, MID, SPIRAL, TIER_Y, floorZ, table } from '../../../../table/layout'
import { NAMES, take as standing, type Take } from './take'
import { add, aim, eased, mix, mix3, mixView, mul, poseOf, seen, share, smooth, sub, unit, type V3, type View } from './math'
import { DOORS } from '../../../../table/draw'

const Y0 = TIER_Y[0]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G2 = floorZ(2)

const OWN: { [k in keyof typeof NAMES]?: string } = { flight: 's05' }
const at = (take: Take, name: keyof typeof NAMES): number => take.frameOf(OWN[name] ?? NAMES[name])
const row = (take: Take, names: string): number => {
  for (const name of names.split('|')) {
    try {
      const n = take.frameOf(name)
      if (Number.isFinite(n)) return n
    } catch { /* the take has no such name: the next of the row answers */ }
  }
  return take.frameOf('out')
}
const ball = (take: Take, n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z + 0.5]
}
const evened = (take: Take, n: number, half = 4): V3 => {
  let s: V3 = [0, 0, 0]
  for (let i = -half; i <= half; i++) s = add(s, ball(take, n + i))
  return mul(s, 1 / (2 * half + 1))
}
const heading = (take: Take, n: number, half = 6): V3 => {
  for (const h of [half, half * 3, half * 8]) {
    const d = sub(ball(take, n + h), ball(take, n - h))
    if (Math.hypot(d[0], d[1]) > 0.2) return unit([d[0], d[1], 0])
  }
  return [0, -1, 0]
}
const chase = (take: Take, n: number, k: { back: number; up: number; ahead: number; fov: number; open: number }): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  return { eye: add(add(c, mul(h, -k.back)), [0, 0, k.up]), at: add(c, mul(h, k.ahead)), fov: k.fov, sharp: c, open: k.open }
}
const WIDE: View = { eye: [MID, APRON_Y + 17.4, 8.4], at: [MID, Y2 + 0.45, -1.86], fov: 35, open: 0 }
export const DOOR: V3 = [MID, Y0 + 6.1, G0 + 0.5]
export const DOORWAY: V3 = [DOORS.x + DOORS.w / 2, Y0 + DOORS.y, G0 + DOORS.h / 2]

const WIRE = { back: 4.0, up: 2.0, ahead: 0.8, fov: 42, open: 5 }
export const wireRide = (take: Take, n: number): View => chase(take, n, WIRE)

export const COIL = { off: [-2.9, 3.3] as [number, number], up: 1.5, fov: 40, sx: 0.5, sy: 0.52, even: 3 }
export const coil = (take: Take, n: number): View => {
  const c = evened(take, n, COIL.even)
  const eye: V3 = [SPIRAL.c[0] + COIL.off[0], Y2 + SPIRAL.c[1] + COIL.off[1], c[2] + COIL.up]
  return { eye, at: aim(eye, c, COIL.sx, COIL.sy, COIL.fov), fov: COIL.fov, sharp: c, open: 0 }
}

const MIDST = { off: [3.6, 5.6, 3.9] as V3, fov: 40, sx: 0.56, sy: 0.6, even: 5 }
export const streetMid = (take: Take, n: number): View => {
  const from = Math.max(at(take, 'street'), n - MIDST.even)
  const to = n + MIDST.even
  let c: V3 = [0, 0, 0]
  let terms = 0
  for (let m = from; m <= to; m++) { c = add(c, ball(take, m)); terms++ }
  c = mul(c, 1 / terms)
  const eye = add(c, MIDST.off)
  return { eye, at: aim(eye, c, MIDST.sx, MIDST.sy, MIDST.fov), fov: MIDST.fov, sharp: c, open: 0 }
}

const RIGHT = table.flippers.find((f) => f.tier === 2 && f.side === 'right')!
const HANG = (FLIP.rest * Math.PI) / 180
export const PIVOT: V3 = [RIGHT.pivot[0], RIGHT.pivot[1], G2]
export const TIP: V3 = [RIGHT.pivot[0] - FLIP.length * Math.cos(HANG), RIGHT.pivot[1] + FLIP.length * Math.sin(HANG), G2]
export const GAP: V3 = [MID, TIP[1], G2]
export const PLATE: V3 = [MID, APRON_Y + 0.5, G2 - 0.9]
const off = (p: V3, round: number, up: number, far: number): V3 => {
  const r = (round * Math.PI) / 180
  const u = (up * Math.PI) / 180
  return add(p, [far * Math.cos(u) * Math.sin(r), -far * Math.cos(u) * Math.cos(r), far * Math.sin(u)])
}
const farFor = (size: number, fov: number): number => 1 / (2 * size * Math.tan((fov * Math.PI) / 360))

export const DARK = {
  off: [1.2, 4.0, 3.0] as V3,
  wide: 36, near: 32,
  sx: [0.6, 0.5] as [number, number], sy: [0.43, 0.47] as [number, number],
  most: 0.36,
  lead: 0.6, take: 8,
  before: 8, settle: 10
}
const fovFor = (d: number, size: number) => (2 * Math.atan(1 / (2 * d * size)) * 180) / Math.PI
const gapOf = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
export const streetFlipper = (): V3 => {
  const f = table.flippers.find((x) => x.id === 'street.flipper.right')
  const p = f ? f.pivot : [MID + (MID - FLIP.pivotU), Y2 + FLIP.pivotV]
  return [p[0]!, p[1]!, G2]
}
export const darkEye = (): V3 => add(streetFlipper(), DARK.off)
export const darkFlipper = (take: Take, n: number): View => {
  const eye = darkEye()
  const cut = at(take, 'dark'), click = row(take, 'click2|shot4.5|s05')
  const k = eased(n, cut, Math.max(cut + 1, row(take, 'flipperOn|click2|shot4.5|s05')))
  const a = ball(take, click)
  const b = ball(take, at(take, 'shoulder') - 1)
  const mid = mix3(a, b, 0.5)
  const c = evenedIn(take, n, 3, cut, at(take, 'shoulder') - 1)
  const s = eased(n, click - DARK.before - DARK.settle, click - DARK.before)
  const blow = Math.min(click, Math.max(cut, row(take, 'steelHit|click2|shot4.5|s05')))
  const stand = mix3(ball(take, cut), ball(take, blow), mix(DARK.lead, 1, share(n, cut, blow)))
  const p = mix3(mix3(stand, c, eased(n, blow, blow + DARK.take)), mid, s)
  let nearest = Infinity
  for (let m = click; m < at(take, 'shoulder'); m++) nearest = Math.min(nearest, gapOf(eye, ball(take, m)))
  const fov = Math.max(mix(DARK.wide, DARK.near, k), mix(fovFor(gapOf(eye, c), DARK.most), fovFor(nearest, DARK.most), s))
  return { eye, at: aim(eye, p, mix(DARK.sx[0], DARK.sx[1], s), mix(DARK.sy[0], DARK.sy[1], s), fov), fov, sharp: c, open: 0 }
}

export const SHOULDER = {
  round: 0, up: 32, far: 8, fov: 39,
  cut: 0.06, lit: 0.045,
  sx: 0.5, top: 0.06,
  clear: 2.1,
  near: 0.25, fovNear: 52, low: 0.62,
  hold: 2,
  go: 0.8, over: 6, sxGone: 0.5, syGone: 0.7
}
const doorLitAt = (take: Take): number => Math.min(at(take, 'click3'), Math.max(at(take, 'shoulder'), row(take, 'doorLit|windUp|click3|s05')))
export const DOORS_TOP: V3 = [DOORWAY[0], DOORWAY[1], DOORWAY[2] + DOORS.h / 2]
export const underDoor = (eye: V3, home: V3, sx = SHOULDER.sx, fov = SHOULDER.fov): number => {
  let lo = 0.4, hi = 0.97
  for (let i = 0; i < 30; i++) {
    const sy = (lo + hi) / 2
    const y = seen({ eye, at: aim(eye, home, sx, sy, fov), fov, sharp: home, open: 0 }, DOORS_TOP).y
    if (y < SHOULDER.top) lo = sy
    else hi = sy
  }
  return (lo + hi) / 2
}
export const shoulderStand = (home: V3, far: number, fov = SHOULDER.fov, low = 0.97): { eye: V3; sx: number; sy: number } => {
  const back = (Math.atan2(home[0] - DOORWAY[0], DOORWAY[1] - home[1]) * 180) / Math.PI
  const on = off(home, back - SHOULDER.round, SHOULDER.up, far)
  const eye: V3 = [Math.max(on[0], MID + SHOULDER.clear), on[1], on[2]]
  let sx = SHOULDER.sx, sy = Math.min(low, underDoor(eye, home, sx, fov))
  for (let i = 0; i < 4; i++) {
    const door = seen({ eye, at: aim(eye, home, sx, sy, fov), fov, sharp: home, open: 0 }, DOORWAY).x
    sx += (1 - (door + sx)) / 2
    sy = Math.min(low, underDoor(eye, home, sx, fov))
  }
  return { eye, sx, sy }
}
export const shoulder = (take: Take, n: number): View => {
  const cut = at(take, 'shoulder'), lit = doorLitAt(take), click = at(take, 'click3'), gone = click + SHOULDER.hold
  const home = ball(take, click)
  const pace = lit > cut ? (SHOULDER.cut - SHOULDER.lit) / (lit - cut) : 0
  const press = click > lit ? SHOULDER.lit / (click - lit) : 0
  const more = n < lit ? SHOULDER.lit + pace * (lit - n) : SHOULDER.lit - press * (n - lit)
  const wind = Math.min(click, Math.max(lit, row(take, 'windUp|click3|s05')))
  const w = click > wind ? eased(n, wind, click) : 0
  const fov = mix(SHOULDER.fov, SHOULDER.fovNear, w)
  const far = SHOULDER.far * (1 + more) * mix(1, farFor(SHOULDER.near, SHOULDER.fovNear) / SHOULDER.far, w)
  const { eye: stood, sx, sy } = shoulderStand(home, far, fov, mix(0.97, SHOULDER.low, w))
  const held = aim(stood, home, sx, sy, fov)
  if (n <= gone) return { eye: stood, at: held, fov, sharp: home, open: 0 }
  const c = evened(take, n, 1)
  const k = eased(n, gone, gone + SHOULDER.over)
  const eye = add(stood, mul(sub(c, home), SHOULDER.go * k))
  const withHim = aim(eye, c, mix(sx, SHOULDER.sxGone, k), mix(sy, SHOULDER.syGone, k), fov)
  return { eye, at: mix3(held, withHim, k), fov, sharp: c, open: 0 }
}

export const LATE_NAMES = { on: 'rampOn', ramp: 'rampThrow', top: 'arcTop', torn: 'doorTorn', roof: 'windowsRoof', land: 'winLand', drain: 'drainIn' } as const
const named = (take: Take, name: string, lo: number, hi: number, part: number): number => {
  let n = NaN
  try { n = take.frameOf(name) } catch { n = NaN }
  if (!Number.isFinite(n)) n = Math.round(lo + (hi - lo) * part)
  return Math.min(hi, Math.max(lo, n))
}
const evenedIn = (take: Take, n: number, half: number, lo: number, hi: number): V3 => {
  let s: V3 = [0, 0, 0]
  for (let i = -half; i <= half; i++) s = add(s, ball(take, Math.min(hi, Math.max(lo, n + i))))
  return mul(s, 1 / (2 * half + 1))
}
const keyed = (n: number, at: number[], v: number[]): number => {
  const one = (m: number): number => {
    if (m <= at[0]!) return v[0]!
    for (let i = 1; i < at.length; i++) if (m <= at[i]!) return mix(v[i - 1]!, v[i]!, share(m, at[i - 1]!, at[i]!))
    return v[v.length - 1]!
  }
  let s = 0
  for (let i = -2; i <= 2; i++) s += one(n + i)
  return s / 5
}

const HQ_BOX = table.models.find((m) => m.id === 'corporate.hq')
export const HQ = {
  mid: [HQ_BOX ? HQ_BOX.box[0] + HQ_BOX.box[2] / 2 : MID, HQ_BOX ? HQ_BOX.box[1] + HQ_BOX.box[3] / 2 : Y0 + 3.35, G0 + (HQ_BOX ? HQ_BOX.h / 2 : 2)] as V3,
  tall: HQ_BOX ? HQ_BOX.h : 4
}

export const WIN = {
  round: [0, 168.5, 169, 176, 146, 148, 156, 162, 174, 178],
  up: [0, 6.7, -1.9, -11, 0, 18, 12, 4, 40, 58],
  far: [0, 7.5, 7.5, 7.5, 6.2, 4.7, 4.1, 5.2, 7.0, 6.4],
  fov: [0, 34, 34, 43, 50, 40, 40, 46, 48, 46],
  sx: [0, 0.42, 0.42, 0.46, 0.46, 0.48, 0.5, 0.5, 0.5, 0.5],
  sy: [0, 0.70, 0.5, 0.2, 0.2, 0.54, 0.56, 0.52, 0.3, 0.42],
  after: 3, even: 2,
  join: 8
}
export const MOUTH = {
  over: 0.8, beyond: [1.4, 2.18] as [number, number],
  fov: 54, sx: 0.5, sy: [0.66, 0.55] as [number, number],
  before: 2
}
const mouthView = (take: Take, n: number, here: V3, land: number, end: number): View => {
  const w = share(n, land, end)
  const eye: V3 = [MID, TIER_Y[1]! + mix(MOUTH.beyond[0], MOUTH.beyond[1], w), G0 + MOUTH.over]
  const p: V3 = [here[0], here[1], Math.max(here[2], G0 + 0.5)]
  return { eye, at: aim(eye, p, MOUTH.sx, mix(MOUTH.sy[0], MOUTH.sy[1], w), MOUTH.fov), fov: MOUTH.fov, sharp: here, open: 0 }
}
export const roofAt = (take: Take): number => named(take, LATE_NAMES.roof, at(take, 'jackpot'), at(take, 'tube') - 1, 0.6)
export const winRide = (take: Take, n: number): View => {
  const W = WIN
  const a = at(take, 'flight'), end = at(take, 'tube') - 1
  const strike = Math.min(end, Math.max(a, at(take, 'hqStrike'))), first = Math.min(end, Math.max(strike, at(take, 'jackpot')))
  const ramp = named(take, LATE_NAMES.ramp, a, strike, 0.3), top = named(take, LATE_NAMES.top, Math.min(strike, ramp + W.after), strike, 0.55)
  const roof = Math.max(first, roofAt(take)), land = named(take, LATE_NAMES.land, roof, end, 0.45)
  const on = named(take, LATE_NAMES.on, a, ramp, 0.75)
  const keys = [a, on, ramp, Math.min(top, ramp + W.after), top, strike, first, roof, land, end]
  const click = at(take, 'click3'), home = ball(take, click)
  const st = shoulderStand(home, farFor(SHOULDER.near, SHOULDER.fovNear), SHOULDER.fovNear, SHOULDER.low), gap = sub(st.eye, home), reach = Math.hypot(gap[0], gap[1], gap[2])
  const deg = 180 / Math.PI
  const from = { round: Math.atan2(gap[0], -gap[1]) * deg, up: Math.asin(gap[2] / reach) * deg, far: reach, fov: SHOULDER.fovNear, sx: st.sx, sy: st.sy }
  const k = (name: 'round' | 'up' | 'far' | 'fov' | 'sx' | 'sy'): number => keyed(n, keys, [from[name], ...W[name].slice(1)])
  const c = evenedIn(take, n, W.even, a, end)
  const fov = k('fov')
  const eye = off(c, k('round'), k('up'), k('far'))
  const ride: View = { eye, at: aim(eye, c, k('sx'), k('sy'), fov), fov, sharp: ball(take, Math.min(end, Math.max(a, n))), open: 0 }
  if (n < a + W.join) return mixView(shoulder(take, n), ride, smooth((n - a + 1) / (W.join + 1)))
  const go = roof - MOUTH.before
  if (n <= go) return ride
  const here = ball(take, Math.min(end, Math.max(a, n)))
  if (n >= land) return mouthView(take, n, here, land, end)
  const w = eased(n, go, land), there = mouthView(take, land, here, land, end), was = seen(ride, here)
  const e = mix3(ride.eye, there.eye, w), f = mix(ride.fov, there.fov, w)
  return { eye: e, at: aim(e, here, mix(was.x, MOUTH.sx, w), mix(was.y, MOUTH.sy[0], w), f), fov: f, sharp: here, open: 0 }
}

export const PIPE = {
  eye: [3.147, 58.572, 10.684] as V3, at: [3.147, 53.764, 0.089] as V3, fov: 20,
  sx: 472 / 960, sy: 312 / 540
}
const THURSDAY: View = { eye: PIPE.eye, at: PIPE.at, fov: PIPE.fov, open: 0 }
export const pipeHome = (z: number): V3 => {
  let p: V3 = [PIPE.at[0], PIPE.at[1], z]
  for (let i = 0; i < 6; i++) {
    const s = seen(THURSDAY, p), sx = seen(THURSDAY, [p[0] + 0.1, p[1], z]), sy = seen(THURSDAY, [p[0], p[1] + 0.1, z])
    p = [p[0] + ((PIPE.sx - s.x) / (sx.x - s.x)) * 0.1, p[1] + ((PIPE.sy - s.y) / (sy.y - s.y)) * 0.1, z]
  }
  return p
}
export const tubeRide = (take: Take, n: number): View => {
  const a = at(take, 'tube')
  const b = at(take, 'out') - 1
  const c = ball(take, Math.min(b, Math.max(a, n)))
  const way = sub(c, pipeHome(c[2]))
  const d: V3 = [Math.max(0, way[0]), way[1], way[2]]
  return { eye: add(PIPE.eye, d), at: add(PIPE.at, d), fov: PIPE.fov, sharp: c, open: 0 }
}

export const LATE_SHOTS: { view: string; shots: string; from: keyof typeof NAMES; to: keyof typeof NAMES; lens: (take: Take, n: number) => View }[] = [
  { view: '14 dark-flipper', shots: '4.4', from: 'dark', to: 'shoulder', lens: darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shoulder', to: 'flight', lens: shoulder },
  { view: '16 the-win', shots: '5.2 5.3 5.4 5.5', from: 'flight', to: 'tube', lens: winRide },
  { view: '20 tube-ride', shots: '5.6', from: 'tube', to: 'out', lens: tubeRide }
]
const beginsAt = (take: Take, name: keyof typeof NAMES): number => at(take, name)
export const lateShotAt = (take: Take, n: number): (typeof LATE_SHOTS)[number] | null => {
  for (const s of LATE_SHOTS) if (n >= beginsAt(take, s.from) && n < beginsAt(take, s.to)) return s
  return null
}
export const lateViewAt = (take: Take, n: number): View | null => lateShotAt(take, n)?.lens(take, n) ?? null
export const lateLensOf = (take: Take) => (n: number): CameraPose | null => {
  const v = lateViewAt(take, n)
  return v ? poseOf(v) : null
}
export const lateLensAt = lateLensOf(standing)
