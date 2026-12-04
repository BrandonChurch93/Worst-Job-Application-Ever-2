// STAND-INS of sequence 2 (pin_s02's own kit file; it is deleted when the real things are here). NOTHING IN THIS FILE IS THE TAKE, THE PATH, THE LENS OR A POSE.
// It lets sequence 2 draw before the pinball builder's path and take, pin_lens's lens and the kits are on GitHub.
// 1. A reader of the shape the pinball builder fixed (his mail of 1:56 AM MT, December 4): frameOf, ballAt, timeAt, rateAt, trackAt, namesOf, namesLike.
//    Its events lie on the choreography's TARGETS, each written as a name the take has plus a number; its ball runs a made-up path between them.
// 2. A lens for the four views of the choreography and lens notes 1, rough.
import { toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { BALL, MID, TIER_Y, floorZ, table } from '../../../table/layout'
import { at } from '../clock'

export type Kind = 'blow' | 'cue' | 'cut' | 'border'
export interface Named { name: string; n: number; t: number; kind: Kind; id: string }
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: 'rail' | 'cup' | 'roll' | 'door' | 'air' | 'held' | 'tube' | 'bowl'; fire: 'none' | 'coal' | 'roar' | 'jet'; rate: number }

const FPS = 60
// The names the take has today (the first targets), which every stand-in frame is counted from.
const S2 = at('s02'), S23 = at('shot-2.3'), S24 = at('shot-2.4'), S25 = at('shot-2.5'), S3 = at('s03')
const Y1 = TIER_Y[1]!, Y2 = TIER_Y[2]!
const cup = (k: number): { id: string; c: readonly number[] } => table.bumpers.filter((b) => b.tier === 1)[k - 1]!
const mid = [10, Y1 + 3.83]
// A place on a cup's rim where the ball touches it, by the angle from the cup's middle (0 to the right, a quarter turn down the page).
const touch = (k: number, deg: number): [number, number, string] => {
  const c = cup(k), a = (deg * Math.PI) / 180
  return [c.c[0]! + 1.25 * Math.cos(a), c.c[1]! + 1.25 * Math.sin(a), c.id]
}
const ROUND: [number, number, string][] = [[10.49, Y1 + 2.11, cup(2).id], touch(1, -60), touch(1, 160), touch(3, 150), touch(3, 90), touch(3, 30), touch(2, 20), touch(2, -90)]
const events: Named[] = []
const add = (name: string, n: number, kind: Kind, id = ''): void => { events.push({ name, n, t: n / FPS, kind, id }) }
const hits: { n: number; x: number; y: number; id: string }[] = []
{
  let n = S2, i = 0
  while (n < S24 + 7) {
    const p = ROUND[i % ROUND.length]!
    hits.push({ n: Math.round(n), x: p[0], y: p[1], id: p[2] })
    n += n < S2 + 60 ? 15 - (7.5 * (n - S2)) / 60 : 7.5
    i++
  }
  hits.push({ n: S24 + 15, x: 10, y: Y1 + 5.1 + 1.25, id: cup(3).id })
}
add('seq2', S2, 'border')
add('officeLand', S2, 'blow', hits[0]!.id)
hits.slice(0, -1).forEach((h, i) => add(`cupHit.${i + 1}`, h.n, 'blow', h.id))
add('cupsFast', S2 + 60, 'cue')
add('firstSmoke', S2 + 75, 'cue')
add('stormStart', S23, 'cue')
add('gapTry', S23 + 30, 'cue')
add('gapBatted', S23 + 36, 'blow')
add('shot2.4', S24, 'cut')
add('tripleAir', S24 + 9, 'cue')
add('tripleKick', S24 + 15, 'blow', cup(3).id)
add('ring2On', S24 + 18, 'cue', 'office.flipper.right')
add('officeFlipperPass', S24 + 35, 'cue', 'office.flipper.right')
add('ring2Off', S24 + 36, 'cue', 'office.flipper.right')
add('shot2.5', S25, 'cut')
add('officeEdge', S25, 'cue')
add('chuteRail.1', S25 + 12, 'blow')
add('chuteRail.2', S25 + 26, 'blow')
add('chuteRail.3', S25 + 40, 'blow')
add('cutFirehouse', S25 + 52, 'cut')
add('firehouseMouth', S25 + 58, 'cue', 'street.firehouse')
add('seq3', S3, 'border')
add('firehouseSlam', S3, 'blow', 'street.firehouse')
events.sort((a, b) => a.n - b.n)

export const frameOf = (name: string): number => {
  const e = events.find((x) => x.name === name)
  if (!e) throw new Error(`the take has no name "${name}"`)
  return e.n
}
export const namesOf = (kind: Kind): Named[] => events.filter((e) => e.kind === kind)
export const namesLike = (stem: string): Named[] => events.filter((e) => e.name === stem || e.name.startsWith(`${stem}.`))
export const timeAt = (n: number): number => n / FPS
export const rateAt = (_n: number): number => 1
export const trackAt = (name: string, _n: number): number => (name.startsWith('flipper.') ? 25 : 0)

// The made-up path: [frame, across, down, up (the ball's lowest point, as the floors are written)].
const F1 = floorZ(1), F2 = floorZ(2)
const FALL: [number, number, number, number][] = [
  [S24 + 15, 10, Y1 + 6.35, F1], [S25, 10, Y1 + 11.05, F1], [S25 + 6, 10, Y1 + 11.6, F1 - 0.2], [S25 + 12, 10, Y2 + 0.9, F2 + 0.1], [S25 + 26, 9.3, Y2 + 3.4, F2], [S25 + 40, 7.4, Y2 + 5.6, F2],
  [S25 + 52, 5.4, Y2 + 5.5, F2], [S25 + 58, 5.05, Y2 + 4.35, F2], [S3, 5.05, Y2 + 3.9, F2], [S3 + 1050, 5.05, Y2 + 3.9, F2]
]
const place = (n: number): [number, number, number] => {
  if (n <= S2) return [hits[0]!.x - (S2 - n) * 0.1, hits[0]!.y - (S2 - n) * 0.55, F1 + (S2 - n) * 0.05]
  if (n < S24 + 15) {
    let i = 0
    while (i < hits.length - 2 && hits[i + 1]!.n <= n) i++
    const a = hits[i]!, b = hits[i + 1]!, u = (n - a.n) / (b.n - a.n)
    const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u
    const d = Math.hypot(x - mid[0]!, y - mid[1]!) || 1, out = 0.9 * 4 * u * (1 - u)
    return [x + ((x - mid[0]!) / d) * out, y + ((y - mid[1]!) / d) * out, F1 + 0.25 * 4 * u * (1 - u)]
  }
  let i = 0
  while (i < FALL.length - 2 && FALL[i + 1]![0] <= n) i++
  const a = FALL[i]!, b = FALL[i + 1]!, u = Math.min(1, (n - a[0]) / (b[0] - a[0]))
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]
}
export const ballAt = (n: number): Ball => {
  const p = place(n), q = place(n - 0.5), r = place(n + 0.5)
  const vx = (r[0] - q[0]) * FPS, vy = (r[1] - q[1]) * FPS, vz = (r[2] - q[2]) * FPS
  const st: Ball['st'] = n >= S3 ? 'held' : n >= S25 + 12 ? 'rail' : n >= S25 ? 'air' : n >= S24 + 15 ? 'roll' : hits.some((h) => Math.abs(h.n - n) < 1) ? 'cup' : 'roll'
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st, fire: 'none', rate: 1 }
}

// THE STAND-IN LENS.
const px = (v: number): number => v * BALL
const look = (eye: number[], at: number[], fov: number): CameraPose => ({ eye: toWorld(px(eye[0]!), px(eye[1]!), px(eye[2]!)), target: toWorld(px(at[0]!), px(at[1]!), px(at[2]!)), up: [0, 0, 1], fov })
const mix = (a: number[], b: number[], u: number): number[] => a.map((v, i) => v + (b[i]! - v) * u)
const ease = (u: number): number => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c) }
const FOV = 30
// Low among the cups, from the flippers' side: the eye and what it looks at, across, down the page, up.
const LOW = { eye: [MID + 0.6, Y1 + 12.4, F1 + 2.6], at: [MID, Y1 + 4.2, F1 + 0.5] }
const STORM = { eye: [MID + 0.4, Y1 + 10.9, F1 + 2.2], at: [MID - 0.1, Y1 + 4.4, F1 + 0.5] }
const ENDS = { eye: [MID - 0.3, Y1 + 13.2, F1 + 1.6], at: [MID, Y1 + 6.5, F1 + 0.4] }
const EDGE = { eye: [MID + 3.2, Y1 + 9.5, F1 + 3.2], lead: 0.6 }
const HOUSE = { eye: [5.05, Y2 + 9.4, F2 + 1.3], at: [5.05, Y2 + 3.9, F2 + 0.6] }
// How long the one shot takes to close in as the first lightning strikes, in seconds.
const CLOSE = 0.6

export const standInLens = ({ n }: { n: number }): CameraPose => {
  const b = ballAt(n), ball = [b.x, b.y, b.z + 0.5]
  if (n >= frameOf('cutFirehouse')) return look(HOUSE.eye, mix(HOUSE.at, ball, 0.3), FOV)
  if (n >= frameOf('shot2.5')) return look(mix(EDGE.eye, [ball[0]! + 2.2, ball[1]! - 3.2, ball[2]! + 3.4], 0.75), [ball[0]!, ball[1]! + EDGE.lead, ball[2]!], FOV + 6)
  if (n >= frameOf('shot2.4')) return look(ENDS.eye, mix(ENDS.at, ball, 0.6), FOV)
  const u = ease((timeAt(n) - timeAt(frameOf('stormStart'))) / CLOSE)
  return look(mix(LOW.eye, STORM.eye, u), mix(mix(LOW.at, STORM.at, u), ball, 0.7), FOV)
}
