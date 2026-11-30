import type { CursorPose } from '../body'
import type { LookMaker } from '../contract'

export interface Hurl { t: number; from: [number, number]; to: [number, number]; until: number }
export interface Pain { crack: number; char: number; chip: number; peel: number; tremble: number; melt: number; pale: number; smoke: number; dust: number }

// Seconds since the hit. The arrow is thrown, lands, skids into the pillar's foot, lies still, tries once, gets up shaking and goes home.
export const HURL = {
  fly: 0.2, skid: 0.42, rest: 0.5, tries: [0.95, 1.1, 1.24] as const, up: [1.24, 1.56] as const, home: [1.56, 1.96] as const,
  land: 0.62, high: 64, hop: 9, turns: 1.6, lie: 2.25, kick: 0.4, back: 12, fade: 0.6,
  centre: [18, 32] as const, chip: { x: 0.9, y: 1.1, r: 1.7 }, lying: { melt: 0.35, pale: 0.45 }, stay: { tremble: 0.3, melt: 0.1, pale: 0.15, smoke: 0.55, char: 0.62 }
} as const

const ramp = (u: number, a: number, b: number): number => Math.min(1, Math.max(0, (u - a) / (b - a)))
const smooth = (t: number): number => t * t * (3 - 2 * t)
const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const arc = (u: number): number => 4 * u * (1 - u)

export interface Thrown { cx: number; cy: number; z: number; spin: number; squash: number; home: number; pain: Pain }

// z is the share of its hover height: 0 lying on the ground, 1 standing as it does.
export function hurlOf(h: Hurl): Thrown {
  const H = HURL
  const t = h.t
  const fly = ramp(t, 0, H.fly)
  const skid = 1 - (1 - ramp(t, H.fly, H.skid)) ** 2
  const along = H.land * fly + (1 - H.land) * skid
  const bump = arc(ramp(t, H.skid, H.rest)) * (t < H.rest ? 1 : 0)
  const dx = h.to[0] - h.from[0]
  const dy = h.to[1] - h.from[1]
  const far = Math.hypot(dx, dy) || 1
  const back = H.back * smooth(ramp(t, H.skid, H.rest))
  const cx = h.from[0] + H.centre[0] + dx * along - (dx / far) * back
  const cy = h.from[1] + H.centre[1] + dy * along - (dy / far) * back
  const first = arc(ramp(t, H.tries[0], H.tries[2])) * 0.4
  const up = smooth(ramp(t, H.up[0], H.up[1]))
  const z = t < H.fly ? 1 + (H.high / 20) * arc(fly) : t < H.skid ? (H.hop / 20) * arc(ramp(t, H.fly, H.fly + 0.1)) : Math.max(first, up)
  const round = H.turns * 2 * Math.PI
  const tumble = round * fly + (H.lie + 2 * Math.PI * Math.ceil((round - H.lie) / (2 * Math.PI)) - round) * skid + H.kick * smooth(ramp(t, H.skid, H.rest))
  const lie = H.lie + H.kick
  const shake = Math.sin(t * 61) * 0.07 * arc(ramp(t, H.tries[0], H.up[1]))
  const spin = t < H.rest ? tumble : lie * (1 - smooth(ramp(t, H.tries[2], H.up[1]))) - 0.12 * first + shake
  const hit = arc(ramp(t, H.skid - 0.02, H.skid + 0.07))
  const squash = 1 - 0.14 * arc(ramp(t, H.fly - 0.02, H.fly + 0.08)) - 0.42 * hit - 0.06 * (1 - up) * ramp(t, H.rest, H.rest + 0.1)
  const struck = ramp(t, H.skid, H.skid + 0.03)
  const out = 1 - smooth(ramp(t, h.until - H.fade, h.until))
  const lying = ramp(t, H.rest, H.rest + 0.15)
  const trying = Math.max(arc(ramp(t, H.tries[0], H.tries[2])), arc(ramp(t, H.up[0], H.home[1])))
  const after = smooth(ramp(t, H.up[1], H.home[1]))
  const pain: Pain = {
    crack: Math.max(0.5 * ramp(t, H.fly, H.fly + 0.03), struck) * out,
    char: H.stay.char * ramp(t, 0, 0.04) * out,
    chip: struck * out,
    peel: 0.7 * first,
    tremble: mix(0.75 * trying, H.stay.tremble, after) * out,
    melt: mix(H.lying.melt * lying, H.stay.melt, after) * out,
    pale: mix(H.lying.pale * lying, H.stay.pale, after) * out,
    smoke: mix(ramp(t, 0, 0.1), H.stay.smoke, after) * out,
    dust: t >= H.skid && t < H.skid + 0.5 ? (t - H.skid) / 0.5 : t >= H.fly && t < H.skid ? (t - H.fly) / 0.5 : -1
  }
  return { cx, cy, z, spin, squash, home: smooth(ramp(t, H.home[0], H.home[1])), pain }
}

export function hurled(p: CursorPose, h: Hurl, hover: number): CursorPose {
  const o = hurlOf(h)
  const c = Math.cos(o.spin)
  const s = Math.sin(o.spin)
  const x = o.cx - (HURL.centre[0] * c - HURL.centre[1] * s)
  const y = o.cy - (HURL.centre[0] * s + HURL.centre[1] * c)
  const k = o.home
  return {
    ...p, x: mix(x, p.x, k), y: mix(y, p.y, k), z: mix(o.z * hover, p.z, k), spin: mix(o.spin, p.spin, k), lean: p.lean * k, squash: mix(o.squash, p.squash, k), scale: mix(1, p.scale, k),
    damage: p.damage.filter((d) => d !== 'flattened'), wounds: p.wounds.filter((w) => w.kind !== 'flattened'), pain: o.pain
  }
}

export const painLook: LookMaker | null = (pose, look) => {
  const n = pose.pain
  if (!n) return
  const b = look.body
  b.crack = Math.max(b.crack, n.crack)
  b.char = Math.max(b.char, n.char)
  b.peel = Math.max(b.peel, n.peel)
  b.tremble = Math.max(b.tremble, n.tremble)
  b.melt = Math.max(b.melt, n.melt)
  b.pale = Math.max(b.pale, n.pale)
  if (n.chip > 0.02) b.holes.push({ x: HURL.chip.x, y: HURL.chip.y, r: HURL.chip.r * n.chip, glow: 0, burnt: 0 })
  if (n.smoke > 0.02) look.effects.smoke.push({ x: 4, y: 9, amount: n.smoke })
  if (n.dust >= 0) look.effects.dust = n.dust
}
