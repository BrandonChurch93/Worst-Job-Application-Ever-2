// SCRATCH, UNREAD (pin_s02). Would replace no file: there is no src/scenes/pinball/take.ts at wip/pin_s02-2 3d98bde5. My first rough stand-in of sequence 2 on the old clock (n 480 to 749), drawn in a side worktree on the scene base 8fdcbd99 before the take and the kits existed; dead.
// STAND-IN (pin_s02's, for drawing before the scene base is on GitHub). NOT the take: the pinball builder's take.ts replaces this file whole.
// It has the reader's shape he fixed (his mail of 1:56 AM MT, December 4): frameOf, ballAt, timeAt, rateAt, trackAt, namesOf, namesLike, takeLength.
// The events lie on the choreography's TARGET frames of sequence 2; the ball runs between knots on a made-up path. Nothing here is measured.
import { TIER_Y, floorZ, table } from '../../table/layout'

export type Kind = 'blow' | 'cue' | 'cut' | 'border'
export interface Named { name: string; n: number; t: number; kind: Kind; id: string }
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: 'rail' | 'cup' | 'roll' | 'door' | 'air' | 'held' | 'tube' | 'bowl'; fire: 'none' | 'coal' | 'roar' | 'jet'; rate: number }

const FPS = 60
export const takeLength = 1800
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
  let n = 480, i = 0
  while (n < 652) {
    const p = ROUND[i % ROUND.length]!
    hits.push({ n: Math.round(n), x: p[0], y: p[1], id: p[2] })
    n += n < 540 ? 15 - (7.5 * (n - 480)) / 60 : 7.5
    i++
  }
  hits.push({ n: 660, x: 10, y: Y1 + 5.1 + 1.25, id: cup(3).id })
}
add('seq2', 480, 'border')
add('officeLand', 480, 'blow', hits[0]!.id)
hits.slice(0, -1).forEach((h, i) => add(`cupHit.${i + 1}`, h.n, 'blow', h.id))
add('cupsFast', 540, 'cue')
add('firstSmoke', 555, 'cue')
add('stormStart', 570, 'cue')
add('gapTry', 600, 'cue')
add('gapBatted', 606, 'blow')
add('shot2.4', 645, 'cut')
add('tripleAir', 654, 'cue')
add('tripleKick', 660, 'blow', cup(3).id)
add('ring2On', 663, 'cue', 'office.flipper.right')
add('officeFlipperPass', 680, 'cue', 'office.flipper.right')
add('ring2Off', 681, 'cue', 'office.flipper.right')
add('shot2.5', 690, 'cut')
add('officeEdge', 690, 'cue')
add('chuteRail.1', 702, 'blow')
add('chuteRail.2', 716, 'blow')
add('chuteRail.3', 730, 'blow')
add('cutFirehouse', 742, 'cut')
add('firehouseMouth', 748, 'cue', 'street.firehouse')
add('seq3', 750, 'border')
add('firehouseSlam', 750, 'blow', 'street.firehouse')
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
  [660, 10, Y1 + 6.35, F1], [690, 10, Y1 + 11.05, F1], [696, 10, Y1 + 11.6, F1 - 0.2], [702, 10, Y2 + 0.9, F2 + 0.1], [716, 9.3, Y2 + 3.4, F2], [730, 7.4, Y2 + 5.6, F2],
  [742, 5.4, Y2 + 5.5, F2], [748, 5.05, Y2 + 4.35, F2], [750, 5.05, Y2 + 3.9, F2], [1800, 5.05, Y2 + 3.9, F2]
]
const place = (n: number): [number, number, number] => {
  if (n <= 480) return [hits[0]!.x - (480 - n) * 0.1, hits[0]!.y - (480 - n) * 0.55, F1 + (480 - n) * 0.05]
  if (n < 660) {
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
  const st: Ball['st'] = n >= 750 ? 'held' : n >= 702 ? 'rail' : n >= 690 ? 'air' : n >= 660 ? 'roll' : hits.some((h) => Math.abs(h.n - n) < 1) ? 'cup' : 'roll'
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st, fire: 'none', rate: 1 }
}
