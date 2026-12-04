// STAND-INS of sequence 2 (pin_s02's own kit file; it is deleted when the real things are here). NOTHING IN THIS FILE IS THE TAKE, THE PATH, THE LENS OR A POSE.
// It lets sequence 2 draw before span 2 of the pinball builder's path and pin_lens's lens are on GitHub.
// 1. A ball for the frames the path has not built: a made-up way between the take's own names (their frames are the take's targets), with the lists the
//    path will decide (cupHit.2 on, chuteRail.2 on) made up between them. It has the shape of kit/path.ts: ballAt, namesLike.
// 2. A lens for the four views of the choreography and lens notes 1, rough.
import { toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { BALL, MID, TIER_Y, floorZ, table } from '../../../table/layout'
import { FPS, at } from '../clock'
import type { Ball, Named } from './path'

const Y1 = TIER_Y[1]!, Y2 = TIER_Y[2]!, F1 = floorZ(1), F2 = floorZ(2)
const cup = (k: number): { id: string; c: readonly number[] } => table.bumpers.filter((b) => b.tier === 1)[k - 1]!
// The middle of the three cups, and how near the ball's middle comes to a cup's.
const HEART = [MID, Y1 + 3.83], REACH = 1.25
// A place where the ball touches a cup, by the angle from the cup's middle (0 to the right, a quarter turn down the page).
const touch = (k: number, deg: number): [number, number, string] => {
  const c = cup(k), a = (deg * Math.PI) / 180
  return [c.c[0]! + REACH * Math.cos(a), c.c[1]! + REACH * Math.sin(a), c.id]
}
// The made-up round of the cups, from the take's own landing (on the second cup, from above).
const ROUND: [number, number, string][] = [[10.49, Y1 + 2.11, cup(2).id], touch(1, -60), touch(1, 160), touch(3, 150), touch(3, 90), touch(3, 30), touch(2, 20), touch(2, -90)]
// Blows a second at the landing and from cupsFast on (the choreography: about 4, quickening to about 8), in frames between two blows.
const GAP = { slow: 15, fast: 7.5, last: 2 }
const hits: { n: number; x: number; y: number; id: string }[] = []
{
  const from = at('officeLand'), fast = at('cupsFast'), air = at('tripleAir')
  let n = from, i = 0
  while (n < air - GAP.last) {
    const p = ROUND[i % ROUND.length]!
    hits.push({ n: Math.round(n), x: p[0], y: p[1], id: p[2] })
    n += n < fast ? GAP.slow - ((GAP.slow - GAP.fast) * (n - from)) / (fast - from) : GAP.fast
    i++
  }
  hits.push({ n: at('tripleKick'), x: MID, y: cup(3).c[1]! + REACH, id: cup(3).id })
}
const named = (name: string, n: number, id: string): Named => ({ name, n, t: n / FPS, kind: 'blow', id })
const RAILS = 3
const lists: Record<string, Named[]> = {
  cupHit: hits.slice(0, -1).map((h, i) => named(`cupHit.${i + 1}`, h.n, h.id)),
  chuteRail: Array.from({ length: RAILS }, (_, i) => named(`chuteRail.${i + 1}`, Math.round(at('chuteRail.1') + ((at('shot3.1') - at('chuteRail.1')) * i) / RAILS), ''))
}
export const namesLike = (stem: string): Named[] => lists[stem] ?? []

// The made-up way after the triple kick: [the take's name, frames after it, across, down the page, up (the ball's lowest point, as the floors are written)].
const FALL: [string, number, number, number, number][] = [
  ['tripleKick', 0, MID, cup(3).c[1]! + REACH, F1], ['try2Pass', 0, MID, Y1 + 10.22, F1], ['edge2', 0, MID, Y1 + 11.05, F1], ['edge2', 6, MID, Y1 + 11.6, F1 - 0.2],
  ['chuteRail.1', 0, MID, Y2 + 0.9, F2 + 0.1], ['chuteRail.1', 14, 9.3, Y2 + 3.4, F2], ['chuteRail.1', 26, 7.4, Y2 + 5.6, F2], ['shot3.1', 0, 5.4, Y2 + 5.5, F2],
  ['houseMouth', 0, 5.05, Y2 + 4.35, F2], ['s03', 0, 5.05, Y2 + 3.9, F2], ['s03', 600, 5.05, Y2 + 3.9, F2]
]
const fall = FALL.map((k) => [at(k[0]) + k[1], k[2], k[3], k[4]] as [number, number, number, number]).sort((a, b) => a[0] - b[0])
const BOUNCE = { out: 0.9, up: 0.25 }
const place = (n: number): [number, number, number] => {
  const h0 = hits[0]!
  if (n <= h0.n) return [h0.x - (h0.n - n) * 0.1, h0.y - (h0.n - n) * 0.55, F1 + (h0.n - n) * 0.05]
  if (n < at('tripleKick')) {
    let i = 0
    while (i < hits.length - 2 && hits[i + 1]!.n <= n) i++
    const a = hits[i]!, b = hits[i + 1]!, u = (n - a.n) / (b.n - a.n)
    const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u
    const d = Math.hypot(x - HEART[0]!, y - HEART[1]!) || 1, arc = 4 * u * (1 - u)
    return [x + ((x - HEART[0]!) / d) * BOUNCE.out * arc, y + ((y - HEART[1]!) / d) * BOUNCE.out * arc, F1 + BOUNCE.up * arc]
  }
  let i = 0
  while (i < fall.length - 2 && fall[i + 1]![0] <= n) i++
  const a = fall[i]!, b = fall[i + 1]!, u = Math.min(1, (n - a[0]) / (b[0] - a[0] || 1))
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]
}
export const ballAt = (n: number): Ball => {
  const p = place(n), q = place(n - 0.5), r = place(n + 0.5)
  const vx = (r[0] - q[0]) * FPS, vy = (r[1] - q[1]) * FPS, vz = (r[2] - q[2]) * FPS
  const st = n >= at('s03') ? 'held' : n >= at('chuteRail.1') ? 'rail' : n >= at('edge2') ? 'air' : n >= at('tripleKick') ? 'roll' : hits.some((h) => Math.abs(h.n - n) < 1) ? 'cup' : 'roll'
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st, fire: 'none', rate: 1 }
}

// THE STAND-IN LENS. `ball` is where he is (the caller gives the path's place, built or stand-in).
const px = (v: number): number => v * BALL
const look = (eye: number[], to: number[], fov: number): CameraPose => ({ eye: toWorld(px(eye[0]!), px(eye[1]!), px(eye[2]!)), target: toWorld(px(to[0]!), px(to[1]!), px(to[2]!)), up: [0, 0, 1], fov })
const mix = (a: number[], b: number[], u: number): number[] => a.map((v, i) => v + (b[i]! - v) * u)
const ease = (u: number): number => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c) }
const FOV = 30
// Low among the cups from the flippers' side; nearer for the storm; from the flippers' end; over the edge; the firehouse square on. Across, down the page, up.
const LOW = { eye: [MID + 0.6, Y1 + 12.4, F1 + 2.6], at: [MID, Y1 + 4.2, F1 + 0.5] }
const STORM = { eye: [MID + 0.4, Y1 + 10.9, F1 + 2.2], at: [MID - 0.1, Y1 + 4.4, F1 + 0.5] }
const ENDS = { eye: [MID - 0.3, Y1 + 13.2, F1 + 1.6], at: [MID, Y1 + 6.5, F1 + 0.4] }
const EDGE = { eye: [MID + 3.2, Y1 + 9.5, F1 + 3.2], off: [2.2, -3.2, 3.4], lead: 0.6, wider: 6 }
const HOUSE = { eye: [5.05, Y2 + 9.4, F2 + 1.3], at: [5.05, Y2 + 3.9, F2 + 0.6] }
// How many frames the one shot takes to close in as the first lightning strikes, and how far each view's aim follows him.
const CLOSE = 36, FOLLOW = { cups: 0.7, ends: 0.6, house: 0.3, edge: 0.75 }
export const standInLens = (n: number, b: { x: number; y: number; z: number }): CameraPose => {
  const ball = [b.x, b.y, b.z + 0.5]
  if (n >= at('shot3.1')) return look(HOUSE.eye, mix(HOUSE.at, ball, FOLLOW.house), FOV)
  if (n >= at('shot2.5')) return look(mix(EDGE.eye, [ball[0]! + EDGE.off[0]!, ball[1]! + EDGE.off[1]!, ball[2]! + EDGE.off[2]!], FOLLOW.edge), [ball[0]!, ball[1]! + EDGE.lead, ball[2]!], FOV + EDGE.wider)
  if (n >= at('shot2.4')) return look(ENDS.eye, mix(ENDS.at, ball, FOLLOW.ends), FOV)
  const u = ease((n - at('stormStart')) / CLOSE)
  return look(mix(LOW.eye, STORM.eye, u), mix(mix(LOW.at, STORM.at, u), ball, FOLLOW.cups), FOV)
}

// THE LENS KIT ON THE TAKE, for this span's own draws until pin_lens binds his kit to the pinball builder's take (today kit/lens/index.ts reads its own
// stand-in at the choreography's frames). A take of the shape the lens kit reads (kit/lens/take.ts), made of the reader a caller hands in; the lens kit's
// names on the left, the take's on the right. A name the take does not have yet is put before the span (`early`) or far after it.
const LENS_NAMES: Record<string, string> = { seq1: 's01', seq2: 's02', lightning1: 'stormStart', firehouseSlam: 's03', firehouseKick: 'houseKick' }
const LENS_EARLY = ['shot1.4']
const LENS_FAR = 100000
export const lensTake = <B>(reader: { frameOf(name: string): number; ballAt(n: number): B; takeLength: number }, ballOf: (n: number) => B): { frameOf(name: string): number; ballAt(n: number): B; takeLength: number } => ({
  frameOf: (name) => {
    try {
      return reader.frameOf(LENS_NAMES[name] ?? name)
    } catch {
      return LENS_EARLY.includes(name) ? reader.frameOf('s02') : LENS_FAR
    }
  },
  ballAt: ballOf,
  takeLength: reader.takeLength
})
