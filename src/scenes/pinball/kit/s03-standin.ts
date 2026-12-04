// PINBALL SCENE, sequence 3 FIRED: a STAND-IN of the ball's path, by pin_s03. NOT the pinball builder's path, and deleted when his kit/path.ts holds
// sequence 3. It has the shape he fixed for the reader (his mail of 1:56 AM MT, December 4): ballAt, timeAt, rateAt, trackAt. The ball goes on
// straight lines between the places of the sequence's events; nothing here is searched or true. No frame is typed: the frames are s03-names.ts's.
import { FPS, at as takeAt } from '../clock'
import { FLIP, TIER_Y, floorZ, table } from '../../../table/layout'
import { EVENTS, type EventId } from './s03-names'
import { has } from '../clock'

export type St = 'rail' | 'cup' | 'roll' | 'door' | 'air' | 'held' | 'tube' | 'bowl'
export type Fire = 'none' | 'coal' | 'roar' | 'jet'
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: St; fire: Fire; rate: number }

const at = (e: EventId): number => (has(EVENTS[e][0]) ? takeAt(EVENTS[e][0]) : takeAt(EVENTS[e][1]) + EVENTS[e][2])
const S = TIER_Y[2]!
const TENTH = 0.1
const FLIPPER = table.flippers.find((f) => f.id === 'street.flipper.right')!
const along = (k: number): [number, number] => [FLIPPER.pivot[0] - FLIP.length * k * Math.cos((FLIP.rest * Math.PI) / 180), FLIPPER.pivot[1] + FLIP.length * k * Math.sin((FLIP.rest * Math.PI) / 180) - 0.5 - FLIP.radius]
const HOP = 0.8 // balls he rises at the top of a hop through the air
const AFTER = FPS // frames past the sequence's end the stand-in still knows a way for (up the wire)
// The places of the blows (across, down the page, in balls) and what carries him from each to the next.
const WAY: [EventId | 'after', [number, number], St, Fire][] = [
  ['slam', [5.05, S + 3.9], 'held', 'none'],
  ['kick', [5.05, S + 4.35], 'roll', 'roar'],
  ['sling', [6.95, S + 6.2], 'roll', 'roar'],
  ['loans', [4.95, S + 4.4], 'air', 'roar'],
  ['land', along(0.42), 'roll', 'roar'],
  ['click', along(0.92), 'roll', 'roar'],
  ['out', [8.6, S + 6.6], 'roll', 'roar'],
  ['after', [6.9, S + 4.9], 'rail', 'roar']
]
const frameOf = (e: EventId | 'after'): number => (e === 'after' ? at('out') + AFTER : at(e))

export const rateAt = (n: number): number => {
  const a = at('slowBegin'), b = at('slowFull'), c = at('click')
  if (n < a || n >= c) return 1
  if (n >= b) return TENTH
  return 1 - (1 - TENTH) * ((n - a) / (b - a))
}
// True seconds: the rate summed frame by frame from the scene's first frame (the slowing is a straight ramp, so the sum is closed).
export const timeAt = (n: number): number => {
  const a = at('slowBegin'), b = at('slowFull'), c = at('click')
  const ramp = (m: number): number => { const u = Math.min(Math.max(m - a, 0), b - a); return u - ((1 - TENTH) * u * u) / (2 * (b - a)) }
  const frames = Math.min(n, a) + ramp(n) + TENTH * Math.min(Math.max(n - b, 0), c - b) + Math.max(n - c, 0)
  return frames / FPS
}
export function ballAt(n: number): Ball {
  let i = 0
  while (i < WAY.length - 2 && n >= frameOf(WAY[i + 1]![0])) i++
  const p = WAY[i]!, q = WAY[i + 1]!
  const t0 = timeAt(frameOf(p[0])), t1 = timeAt(frameOf(q[0])), u = t1 > t0 ? Math.min(1, Math.max(0, (timeAt(n) - t0) / (t1 - t0))) : 0
  const held = p[2] === 'held'
  const vx = held ? 0 : (q[1][0] - p[1][0]) / Math.max(1e-6, t1 - t0), vy = held ? 0 : (q[1][1] - p[1][1]) / Math.max(1e-6, t1 - t0)
  const hop = p[2] === 'air' ? Math.sin(Math.PI * u) * HOP : 0
  return { x: held ? p[1][0] : p[1][0] + (q[1][0] - p[1][0]) * u, y: held ? p[1][1] : p[1][1] + (q[1][1] - p[1][1]) * u, z: floorZ(2) + hop, vx, vy, vz: 0, speed: Math.hypot(vx, vy), st: p[2], fire: p[3], rate: rateAt(n) }
}
const SAG = 4 // degrees the dead flipper sags under him
const SNAP = { up: 4, hold: 8, down: 12 } // frames of the flipper's snap up, its stay and its way back down
// flipper.0 to flipper.5 in degrees, 25 hanging. The right Street flipper sags under him from his landing and snaps on his click.
export function trackAt(name: string, n: number): number {
  if (name !== `flipper.${FLIPPER.index}`) return name.startsWith('flipper.') ? FLIP.rest : 0
  const land = at('land'), click = at('click')
  if (n < land) return FLIP.rest
  if (n < click) return FLIP.rest + SAG * Math.min(1, ((timeAt(n) - timeAt(land)) * FPS) / 2)
  const up = Math.min(1, (n - click) / SNAP.up), back = Math.max(0, Math.min(1, (n - click - SNAP.hold) / SNAP.down))
  return FLIP.rest + SAG * (1 - up) + (FLIP.up - FLIP.rest) * up * (1 - back)
}
