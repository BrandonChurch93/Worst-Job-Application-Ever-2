import data from '../take.json'
import { railAt, railOf } from '../../../table/layout'

export interface Piece { t: number; a: number[]; w?: number[] }
export interface Leg { t: number; k: string; st: string; id?: string; p?: number[]; v?: number[]; acc?: number[]; c?: number[]; r?: number; z?: number; zy?: number[][]; fall?: number; s?: Piece[]; th?: Piece[]; off?: Piece[] }
export interface Named { name: string; n: number; t: number; kind: string; id?: string }
export interface Span { n: number; t: number; r0: number; r1: number; len: number }
export interface Cause { name: string; n0: number; n1: number; t0: number; t1: number }
export interface SteelLeg { t: number; p: number[]; v: number[]; acc: number[]; k?: string; id?: string; s?: Piece[] }
export interface Steel { id: string; t0: number; t1: number; legs: SteelLeg[] }
export interface Take { frames: Record<string, number>; fps: number; length: number; slope: number; full: number; edge: number; clock: Span[]; legs: Leg[]; names: Named[]; tracks: Record<string, Piece[]>; causes: Cause[]; steel?: Steel[]; fire: { n: number; state: string }[] }
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: string; fire: string; rate: number }

export const take = data as unknown as Take
export const takeLength = take.length

const last = <T>(list: T[], at: (x: T) => number, v: number): T => {
  let lo = 0
  let hi = list.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (at(list[mid]!) <= v) lo = mid
    else hi = mid - 1
  }
  return list[lo]!
}

export const curve = (pieces: Piece[], t: number): [number, number] => {
  const p = last(pieces, (x) => x.t, t)
  const u = Math.max(0, t - p.t)
  const a = p.a
  let v = (a[0] ?? 0) + u * ((a[1] ?? 0) + u * ((a[2] ?? 0) + u * (a[3] ?? 0)))
  let d = (a[1] ?? 0) + u * (2 * (a[2] ?? 0) + u * 3 * (a[3] ?? 0))
  if (p.w) {
    const [amp, fade, swing, lead] = [p.w[0] ?? 0, p.w[1] ?? 0, p.w[2] ?? 0, p.w[3] ?? 0]
    const e = amp * Math.exp(-fade * u)
    v += e * Math.sin(swing * u + lead)
    d += e * (swing * Math.cos(swing * u + lead) - fade * Math.sin(swing * u + lead))
  }
  return [v, d]
}

const spanAt = (n: number): Span => last(take.clock, (x) => x.n, n)

export const rateAt = (n: number): number => {
  const c = spanAt(n)
  const u = Math.max(0, n - c.n)
  return c.len > 0 && u < c.len ? c.r0 + ((c.r1 - c.r0) * u) / c.len : c.r1
}

export const timeAt = (n: number): number => {
  const c = spanAt(n)
  const u = Math.max(0, n - c.n)
  const ramp = Math.min(u, c.len)
  const slow = c.len > 0 ? c.r0 * ramp + ((c.r1 - c.r0) * ramp * ramp) / (2 * c.len) : 0
  return c.t + (slow + c.r1 * (u - ramp)) / take.fps
}

const rise = (zy: number[][], y: number): [number, number] => {
  if (y <= zy[0]![0]!) return [zy[0]![1]!, 0]
  for (let i = 1; i < zy.length; i++) {
    const a = zy[i - 1]!
    const b = zy[i]!
    if (y <= b[0]!) return [a[1]! + ((b[1]! - a[1]!) * (y - a[0]!)) / (b[0]! - a[0]!), (b[1]! - a[1]!) / (b[0]! - a[0]!)]
  }
  return [zy[zy.length - 1]![1]!, 0]
}

const climb = (pts: number[][], s: number): number => {
  let far = 0
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!
    const b = pts[i]!
    const d = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!)
    if (s < far + d - take.edge || i === pts.length - 1) return d > 0 ? (b[2]! - a[2]!) / d : 0
    far += d
  }
  return 0
}

export const legAt = (t: number): Leg => last(take.legs, (x) => x.t, t)

export const ballAtTime = (t: number): Omit<Ball, 'fire' | 'rate'> => {
  const g = legAt(t)
  const u = Math.max(0, t - g.t)
  let x = 0
  let y = 0
  let z = g.z ?? 0
  let vx = 0
  let vy = 0
  let vz = 0
  if (g.k === 'rail') {
    const r = railOf(g.id!)
    const [s, ds] = curve(g.s!, t)
    const at = railAt(r, s)
    x = at.x
    y = at.y
    z = at.z
    vx = at.dx * ds
    vy = at.dy * ds
    vz = climb(r.points, s) * ds
  } else if (g.k === 'free') {
    const a = g.acc ?? [0, 0]
    x = g.p![0]! + g.v![0]! * u + 0.5 * a[0]! * u * u
    y = g.p![1]! + g.v![1]! * u + 0.5 * a[1]! * u * u
    vx = g.v![0]! + a[0]! * u
    vy = g.v![1]! + a[1]! * u
    if (g.fall) {
      z -= 0.5 * g.fall * u * u
      vz = -g.fall * u
    }
    if (g.zy) {
      const [h, slope] = rise(g.zy, y)
      z = h
      vz = slope * vy
    }
  } else if (g.k === 'carry') {
    const [th, dth] = curve(g.th!, t)
    x = g.c![0]! + g.r! * Math.cos(th)
    y = g.c![1]! + g.r! * Math.sin(th)
    vx = -g.r! * Math.sin(th) * dth
    vy = g.r! * Math.cos(th) * dth
  } else {
    x = g.p![0]!
    y = g.p![1]!
    z = g.p![2] ?? z
    if (g.off) {
      const [o, d] = curve(g.off, t)
      y += o
      vy = d
    }
  }
  return { x, y, z, vx, vy, vz, speed: Math.hypot(vx, vy, vz), st: g.st }
}

export const fireAt = (n: number): string => last(take.fire, (x) => x.n, n).state

export const ballAt = (n: number): Ball => ({ ...ballAtTime(timeAt(n)), fire: fireAt(n), rate: rateAt(n) })

export const frameOf = (name: string): number => {
  const n = take.frames[name]
  if (n === undefined) throw new Error(`The take has no name "${name}"`)
  return n
}

export const namesOf = (kind: string): Named[] => take.names.filter((x) => x.kind === kind)

export const namesLike = (stem: string): Named[] => take.names.filter((x) => x.name.startsWith(stem + '.'))

export const trackAt = (name: string, n: number): number => {
  const p = take.tracks[name]
  if (!p) throw new Error(`The take has no track "${name}"`)
  return curve(p, timeAt(n))[0]
}

// The take's times are written to a millionth of a second: a thing is there on the frame its first time was rounded past.
const WRITTEN = 1e-6
export const steelAt = (id: string, n: number): { x: number; y: number; vx: number; vy: number; z?: number } | null => {
  const b = (take.steel ?? []).find((x) => x.id === id)
  const t = timeAt(n)
  if (!b || t < b.t0 - WRITTEN || t > b.t1) return null
  const l = last(b.legs, (x) => x.t, t)
  const u = Math.max(0, t - l.t)
  if (l.k === 'rail') {
    const [s, ds] = curve(l.s!, t)
    const at = railAt(railOf(l.id!), s)
    return { x: at.x, y: at.y, vx: at.dx * ds, vy: at.dy * ds, z: at.z }
  }
  return { x: l.p[0] + l.v[0] * u + 0.5 * l.acc[0] * u * u, y: l.p[1] + l.v[1] * u + 0.5 * l.acc[1] * u * u, vx: l.v[0] + l.acc[0] * u, vy: l.v[1] + l.acc[1] * u }
}
