// STAND-IN of the take, by pin_s03, NOT the pinball builder's take.ts, and deleted when his take holds sequence 3. It has the shape the pinball builder fixed
// (his mail of 1:56 AM MT, December 4): frameOf, ballAt, timeAt, rateAt, trackAt, namesOf, namesLike, takeLength. The ball goes on straight lines
// between the places of sequence 3's events; the frames are the choreography's targets. Nothing here is searched or true.
import { FLIP, TIER_Y, floorZ, table } from '../../../table/layout'

export type St = 'rail' | 'cup' | 'roll' | 'door' | 'air' | 'held' | 'tube' | 'bowl'
export type Fire = 'none' | 'coal' | 'roar' | 'jet'
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: St; fire: Fire; rate: number }
export interface Name { name: string; n: number; t: number; kind: 'blow' | 'cue' | 'cut' | 'border'; id?: string }

const S = TIER_Y[2]!
const FPS = 60
const FLIPPER = table.flippers.find((f) => f.id === 'street.flipper.right')!
const along = (k: number): [number, number] => [FLIPPER.pivot[0] - FLIP.length * k * Math.cos((FLIP.rest * Math.PI) / 180), FLIPPER.pivot[1] + FLIP.length * k * Math.sin((FLIP.rest * Math.PI) / 180) - 0.5]
// name, target frame, kind, the thing struck, where the ball is (across, down the page) and what carries him from there.
const ROWS: [string, number, Name['kind'], string | undefined, [number, number], St, Fire][] = [
  ['shot3.1', 742, 'cut', undefined, [5.6, S + 5.4], 'roll', 'none'],
  ['firehouseSlam', 750, 'blow', 'street.firehouse', [5.05, S + 3.9], 'held', 'none'],
  ['seq3', 750, 'border', undefined, [5.05, S + 3.9], 'held', 'none'],
  ['firehouseThump1', 760, 'cue', 'street.firehouse', [5.05, S + 3.9], 'held', 'none'],
  ['firehouseThump2', 770, 'cue', 'street.firehouse', [5.05, S + 3.9], 'held', 'none'],
  ['firehouseKick', 780, 'blow', 'street.firehouse', [5.05, S + 4.35], 'roll', 'roar'],
  ['slingHazard', 810, 'blow', 'street.sling.left', [6.95, S + 6.2], 'roll', 'roar'],
  ['shot3.2', 787, 'cut', undefined, [6.95, S + 6.2], 'roll', 'roar'],
  ['loansBlow', 870, 'blow', 'street.bank', [4.95, S + 4.4], 'air', 'roar'],
  ['shot3.3', 870, 'cut', undefined, [4.95, S + 4.4], 'air', 'roar'],
  ['slowBegin', 918, 'cue', undefined, [11.2, S + 8.4], 'air', 'roar'],
  ['slowFull', 936, 'cue', undefined, [12.25, S + 9.07], 'air', 'roar'],
  ['try3Land', 942, 'blow', 'street.flipper.right', along(0.42), 'roll', 'roar'],
  ['click1', 990, 'blow', 'street.flipper.right', along(0.92), 'roll', 'roar'],
  ['seq4', 1005, 'border', undefined, [8.6, S + 6.6], 'roll', 'roar'],
  ['shot4.1', 1005, 'cut', undefined, [8.6, S + 6.6], 'roll', 'roar'],
  ['end', 1065, 'cue', undefined, [6.9, S + 4.9], 'rail', 'roar']
]
export const takeLength = 1785

export const rateAt = (n: number): number => {
  const a = frameOf('slowBegin'), b = frameOf('slowFull'), c = frameOf('click1')
  if (n < a || n >= c) return 1
  if (n >= b) return 0.1
  return 1 - 0.9 * ((n - a) / (b - a))
}
// True seconds: the rate summed frame by frame from the scene's first frame (the slowing is a straight ramp, so the sum is closed).
export const timeAt = (n: number): number => {
  const a = frameOf('slowBegin'), b = frameOf('slowFull'), c = frameOf('click1')
  const ramp = (m: number): number => { const u = Math.min(Math.max(m - a, 0), b - a); return u - (0.9 * u * u) / (2 * (b - a)) }
  const frames = Math.min(n, a) + ramp(n) + 0.1 * Math.min(Math.max(n - b, 0), c - b) + Math.max(n - c, 0)
  return frames / FPS
}
export function frameOf(name: string): number {
  const r = ROWS.find((q) => q[0] === name)
  if (!r) throw new Error(`take (stand-in): no name "${name}"`)
  return r[1]
}
const WAY = ROWS.filter((r) => r[2] === 'blow' || r[0] === 'end')
export function ballAt(n: number): Ball {
  let i = 0
  while (i < WAY.length - 2 && n >= WAY[i + 1]![1]) i++
  const p = WAY[i]!, q = WAY[i + 1]!
  const t0 = timeAt(p[1]), t1 = timeAt(q[1]), u = t1 > t0 ? Math.min(1, Math.max(0, (timeAt(n) - t0) / (t1 - t0))) : 0
  const held = p[5] === 'held'
  const vx = held ? 0 : (q[4][0] - p[4][0]) / Math.max(1e-6, t1 - t0), vy = held ? 0 : (q[4][1] - p[4][1]) / Math.max(1e-6, t1 - t0)
  const hop = p[5] === 'air' ? Math.sin(Math.PI * u) * 0.8 : 0
  return { x: held ? p[4][0] : p[4][0] + (q[4][0] - p[4][0]) * u, y: held ? p[4][1] : p[4][1] + (q[4][1] - p[4][1]) * u, z: floorZ(2) + 0.5 + hop, vx, vy, vz: 0, speed: Math.hypot(vx, vy), st: p[5], fire: p[6], rate: rateAt(n) }
}
// flipper.0 to flipper.5 in degrees, 25 hanging. The right Street flipper (5) sags under him from his landing and snaps on his click.
export function trackAt(name: string, n: number): number {
  if (name !== 'flipper.5') return name.startsWith('flipper.') ? FLIP.rest : 0
  const land = frameOf('try3Land'), click = frameOf('click1')
  if (n < land) return FLIP.rest
  if (n < click) return FLIP.rest + 4 * Math.min(1, (timeAt(n) - timeAt(land)) * FPS / 2)
  const up = Math.min(1, (n - click) / 4), back = Math.max(0, Math.min(1, (n - click - 8) / 12))
  return FLIP.rest + 4 * (1 - up) + (FLIP.up - FLIP.rest) * up * (1 - back)
}
export const namesOf = (kind: Name['kind']): Name[] => ROWS.filter((r) => r[2] === kind).map((r) => ({ name: r[0], n: r[1], t: timeAt(r[1]), kind: r[2], id: r[3] }))
export const namesLike = (stem: string): Name[] => ROWS.filter((r) => r[0].startsWith(stem)).map((r) => ({ name: r[0], n: r[1], t: timeAt(r[1]), kind: r[2], id: r[3] }))
