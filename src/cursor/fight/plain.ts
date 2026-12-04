import { POSES, STAND, type StandPose } from '../stand/rig'
import type { HeroState } from '../stand/state'

// The fight speaks in running bars and beats. A running beat here is a number counted from 5.1, four to a bar; a "+" in the sheet is half a beat.
export const beat = (bar: number, b: number): number => (bar - 5) * 4 + (b - 1)

// His size in the fight and how high his middle lies when he is flat on the floor, px. PICKED.
export const HERO = { scale: 1.5, flat: 3, hand: 75 } as const

export type Ease = 'lin' | 'out' | 'in' | 'smooth' | 'hold'

// One key of the plain arrow: the running beat, his middle on the page and its height over the floor, which way his point looks (degrees, counter-clockwise from the page's right, in his own plane), and how far his plane stands up (0 flat on the floor, 1 upright). `ease`: how he comes to this key from the one before.
export interface PlainKey { b: number; x: number; y: number; h: number; point: number; up: number; ease?: Ease }

export interface Hero { state: HeroState; at: [number, number, number] }

const eased = (t: number, e: Ease): number => {
  if (e === 'hold') return t >= 1 ? 1 : 0
  if (e === 'out') return 1 - Math.pow(1 - t, 3)
  if (e === 'in') return t * t * t
  if (e === 'smooth') return t * t * (3 - 2 * t)
  return t
}

export function keyAt(keys: readonly PlainKey[], b: number): PlainKey {
  const first = keys[0]!
  if (b <= first.b) return { ...first, b }
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]!
    if (b >= k.b) continue
    const from = keys[i - 1]!
    const t = eased((b - from.b) / (k.b - from.b), k.ease ?? 'lin')
    const mix = (u: number, v: number): number => u + (v - u) * t
    return { b, x: mix(from.x, k.x), y: mix(from.y, k.y), h: mix(from.h, k.h), point: mix(from.point, k.point), up: mix(from.up, k.up) }
  }
  return { ...keys[keys.length - 1]!, b }
}

const HIP = POSES.lying.hip
// The way his point looks when he does not lean: the line from his middle to his tip.
export const AXIS = Math.atan2(STAND.tip[1] - HIP[1], STAND.tip[0] - HIP[0])
export const CURSOR = (AXIS * 180) / Math.PI

export function plainPose(k: PlainKey): StandPose {
  const a = (k.up * Math.PI) / 2
  const s = HERO.scale
  return {
    ...POSES.lying, rise: k.up, tip: k.up * (Math.PI / 2 - STAND.rise), scale: s, lean: (k.point * Math.PI) / 180 - AXIS,
    x: k.x - s * HIP[0], y: k.y + s * HIP[1] * Math.cos(a), ground: k.h - s * HIP[1] * Math.sin(a)
  }
}

export const plainHero = (keys: readonly PlainKey[], b: number): Hero => {
  const k = keyAt(keys, b)
  return { state: { pose: plainPose(k), fist: 0, edge: 0 }, at: [k.x, k.y, k.h] }
}
