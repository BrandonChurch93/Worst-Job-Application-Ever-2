// The light the film's wounds throw: for whoever lights the boss, the pillars and the floor to take as point terms in a material of their own. Nothing is drawn here.
// Pure: a function of the film frame alone. No film frame, no light. (But for the two wounds born early, late.ts: their light is born with them, by the fight's own count.)
import { CUE } from '../../boss/film/cues'
import { PAGE } from '../layout'
import { HOLES, SLAM_AT, WOUND, fps, trench } from './plan'
import { lavaAt } from '../lava'
import { beamEnd, filledAt } from './furrow'
import { lateLead } from './late'

// x, y: page px (y down, as the fight has it). z: px above the floor. r, g, b: linear light, already times its strength. reach: px at which it is gone.
export interface WoundLight { x: number; y: number; z: number; r: number; g: number; b: number; reach: number }

export const WOUND_LIGHT = {
  most: 6,
  // Colours by heat: the white-yellow of a fresh cut, the orange of a hot core, the dull red that stays.
  fresh: [1, 0.78, 0.42], hot: [1, 0.46, 0.13], dull: [0.7, 0.16, 0.04],
  head: { power: 1.5, reach: 560, z: 14, frames: 20 },
  trench: { every: 38, power: 0.42, reach: 300, z: 8 },
  crater: { power: 0.9, flash: 1.3, flashSeconds: 0.12, reach: 6.5, z: 8, least: 0.03 },
  slam: { power: 1.4, seconds: 0.6, reach: 760, z: 20 }
} as const

const mix = (a: readonly number[], b: readonly number[], k: number): [number, number, number] => [a[0]! + (b[0]! - a[0]!) * k, a[1]! + (b[1]! - a[1]!) * k, a[2]! + (b[2]! - a[2]!) * k]
const lum = (l: WoundLight): number => 0.2126 * l.r + 0.7152 * l.g + 0.0722 * l.b
const line = trench()

// What is left of the wounds' own heat at a film frame, 1 to 0: it dies with the lava field (the arena helper's cooling number, the factor the two of us agreed),
// and none is left from the frame the video stands on, the one before the walk (the Builder, 3:46 PM MT: the wounds add no orange from 10069 on).
export function woundHeat(frame: number): number {
  const end = beamEnd()
  const dark = Math.min(1, Math.max(0, (frame - end) / Math.max(1, CUE.WALK - 1 - end)))
  return (1 - 0.9 * lavaAt(frame).cool) * (1 - dark)
}

export function woundLights(frame: number | null): WoundLight[] {
  if (frame === null || frame < CUE.STRAFE) return []
  const L = WOUND_LIGHT
  const out: WoundLight[] = []
  const left = woundHeat(frame)
  const put = (x: number, y: number, z: number, colour: readonly number[], power: number, reach: number): void => {
    if (power * left > 0) out.push({ x: x + PAGE.w / 2, y: PAGE.h / 2 - y, z, r: colour[0]! * power * left, g: colour[1]! * power * left, b: colour[2]! * power * left, reach })
  }
  // A hole: the flash of the blow, then its core as it cools to what it keeps.
  for (const o of HOLES) {
    const age = (frame + lateLead(o, frame) - o.born) / fps
    if (age < 0) continue
    const big = o.kind === 'pit' ? 0.35 : 1
    const heat = o.kept + (1 - o.kept) * Math.exp(-age / o.cool)
    const flash = Math.exp(-age / L.crater.flashSeconds)
    // (A crater the finishing blast lays flat has no light of its own from then on.)
    const power = big * (L.crater.power * heat + L.crater.flash * flash) * Math.min(1, Math.max(0, (filledAt(o.x, o.y, o.r) + 14 - frame) / 14))
    if (power < L.crater.least) continue
    put(o.x, o.y, L.crater.z, mix(mix(L.dull, L.hot, heat), L.fresh, flash), power, o.r * L.crater.reach * (1 + flash))
  }
  // The trench: its head while the beam cuts, and its bed behind the head, a light every so many steps.
  const T = WOUND.trench
  let head = -1
  for (let i = 0; i < line.length; i++) if (line[i]!.born <= frame) head = i
  if (head >= 0) {
    const s = line[head]!
    const since = frame - s.born
    if (since < L.head.frames) put(s.x, s.y, L.head.z, L.fresh, L.head.power * (1 - since / L.head.frames), L.head.reach)
    for (let i = L.trench.every >> 1; i <= head; i += L.trench.every) {
      const q = line[i]!
      const heat = T.kept + (1 - T.kept) * Math.exp(-(frame - q.born) / fps / T.cool)
      put(q.x, q.y, L.trench.z, mix(L.dull, L.hot, heat), L.trench.power * heat, L.trench.reach)
    }
  }
  // The slam: the cracks under the feet, for as long as they burn.
  const slam = (frame - SLAM_AT.frame) / fps
  if (slam >= 0) put(SLAM_AT.x, SLAM_AT.y, L.slam.z, L.hot, L.slam.power * Math.exp(-slam / L.slam.seconds), L.slam.reach)
  return out.filter((l) => lum(l) > 0.004).sort((a, b) => lum(b) - lum(a)).slice(0, L.most)
}
