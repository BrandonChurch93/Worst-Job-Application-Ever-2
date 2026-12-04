// PINBALL SCENE, sequence 3 FIRED: a STAND-IN of the ball's path AND OF ITS FRAMES, by pin_s03. NOT the pinball builder's path, and deleted when his
// kit/path.ts holds sequence 3. It has the shape he fixed for the reader (his mail of 1:56 AM MT, December 4): ballAt, timeAt, rateAt, trackAt.
// The ball goes on straight lines between the places of the sequence's events; nothing here is searched or true.
//
// THE STAND-IN RUNS AT HIS SPEED AND ENDS EARLY (the director, 2:33 AM MT December 4; rulings T28 point 7, T29 point 7, T29 b, T33 to T35). The take's names past
// the firehouse's kick are still targets laid for the old plan, with far more frames than he has way, and a ball stretched over them crawls. So this
// file gives each event past the kick the frame HE reaches it at his speed, counted on from the take's own frame of the kick; the hold in the house,
// the two thumps and the kick are the take's. No frame is typed: every frame is the take's, or a way divided by a speed, or a length of the take's.
// When the take's span 3 is measured, `frameOf` is the take's again and this file goes.
import { FPS, at as takeAt } from '../clock'
import { FLIP, TIER_Y, floorZ, table } from '../../../table/layout'
import { EVENTS, type EventId } from './s03-names'
import { ballAt as takeBall } from './path'

export type St = 'rail' | 'cup' | 'roll' | 'door' | 'air' | 'held' | 'tube' | 'bowl'
export type Fire = 'none' | 'coal' | 'roar' | 'jet'
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: St; fire: Fire; rate: number }

const S = TIER_Y[2]!
const TENTH = 0.1
const TEN = 36 // true balls a second: 10 of 10 (the pinball builder's figure)
const FLIPPER = table.flippers.find((f) => f.id === 'street.flipper.right')!
const REST = (FLIP.rest * Math.PI) / 180
const ON = 0.46 + FLIP.radius // balls from the flipper's middle line to his middle as he lies on it (the old page seats a ball on a flipper so)
const along = (k: number): [number, number] => [FLIPPER.pivot[0] - FLIP.length * k * Math.cos(REST) - ON * Math.sin(REST), FLIPPER.pivot[1] + FLIP.length * k * Math.sin(REST) - ON * Math.cos(REST)]
const HOP = 0.8 // balls he rises at the top of a hop through the air
const AFTER = FPS // frames past the sequence's end the stand-in still knows a way for (up the wire)
// Where the take stops him against the firehouse's door (the pinball builder's path, span 2): read from the take, not typed.
const HELD = takeBall(takeAt('houseSlam')) // the take's name itself: this file is read before the sequence's list of names is
const MOUTH: [number, number] = [HELD.x, HELD.y]
const WIRE: [number, number] = [6.9, S + 4.9] // the foot of the wire he is thrown at (the layout's highway)
// THE WAY (ruling T40, 3:23 AM MT December 4, on the pinball builder's 8,243 free rolls: no roll goes from Student Loans to the right Street flipper):
// houseKick, with Student Loans struck on the kick's own frame (it stands 0.1 balls beside him); the RIGHT Street slingshot kicks him up the page; the
// TOP WALL; he falls down the Street at the lens and lands on the right Street flipper about 1.2 balls from its tip; the dead flipper sags and takes
// part of his speed (he keeps about 5 of 10 along it); he rolls to the tip; click 1. The film slows from the top wall's blow.
const SLING = table.slings.find((g) => g.id === 'street.sling.right')!
const TOP = table.segs.find((g) => g.id === 'street.top')!
const R = 0.5 // his radius, in balls
const NEAR = 0.12 // balls of rubber between him and a slingshot's edge as it kicks
const TIP = 0.93, FROM_TIP = 1.2 // where on the flipper he clicks (0 pivot, 1 end) and how far before it he lands, in balls
const LAND = along(TIP - FROM_TIP / FLIP.length)
// The slingshot's kicking edge runs from a to c; he touches it at its middle, on the side toward the Street's middle.
const SLING_AT = ((): [number, number] => {
  const ex = SLING.c[0] - SLING.a[0], ey = SLING.c[1] - SLING.a[1], l = Math.hypot(ex, ey)
  return [(SLING.a[0] + SLING.c[0]) / 2 + (ey / l) * -(R + NEAR), (SLING.a[1] + SLING.c[1]) / 2 + (ex / l) * (R + NEAR)]
})()
const WALL_AT: [number, number] = [LAND[0], TOP.a[1] + R] // straight above his landing: he falls straight down the page
// The places of the blows (across, down the page, in balls), what carries him from each to the next, and his speed on that way, 0 to 10.
// The top wall's blow has no name in the take yet: here it is the frame the film begins to slow on (slowBegin), which the ruling sets on that blow.
type Stop = EventId | 'after'
const WAY: [Stop, [number, number], St, Fire, number][] = [
  ['slam', MOUTH, 'held', 'none', 0], // the door shuts on him at the firehouse's mouth: no move up into the bay (ruling T33, point 4)
  ['kick', MOUTH, 'roll', 'roar', 10],
  ['sling', SLING_AT, 'roll', 'roar', 10], // 10 held off the slingshot: it gives
  ['slowBegin', WALL_AT, 'roll', 'roar', 10], // the top wall: a plain rebound, and he falls
  ['land', LAND, 'roll', 'roar', 5], // the dead flipper sags and takes the part of his speed that goes into it (ruling T40, point 2: the cause is seen)
  ['click', along(TIP), 'roll', 'roar', 10],
  ['out', WIRE, 'rail', 'roar', 10],
  ['after', [9.0, S + 3.7], 'rail', 'roar', 10]
]
const place = (e: Stop): [number, number] => WAY.find((w) => w[0] === e)![1]
// True frames he needs from one event's place to the next at the speed he leaves the first with.
const need = (from: EventId, to: EventId): number => {
  const p = place(from), q = place(to), speed = WAY.find((w) => w[0] === from)![4]
  return (Math.hypot(q[0] - p[0], q[1] - p[1]) / ((speed / 10) * TEN)) * FPS
}
const run = (from: EventId, to: EventId): number => Math.max(1, Math.round(need(from, to)))
const taken = (e: EventId): number => takeAt(EVENTS[e])
// THE STAND-IN'S FRAMES. The kick, the click and the sequence's end are the one clock's. The slingshot and the top wall fall where his speed puts
// them. From the top wall's blow the film slows straight down to a tenth and stays there to the click; the slope is as long as it must be for his
// fall and his roll along the flipper, at his speed, to fill the film frames the one clock leaves between the wall and the click.
const clock = (): Record<EventId, number> => {
  const kick = taken('kick'), click = taken('click')
  const sling = kick + run('kick', 'sling'), wall = sling + run('sling', 'slowBegin')
  const fall = need('slowBegin', 'land'), roll = need('land', 'click') // true frames
  const film = click - wall
  const slope = Math.min(film, Math.max(2, Math.round((fall + roll - TENTH * film) / ((1 - TENTH) / 2))))
  const ramped = (slope * (1 + TENTH)) / 2 // true frames used up by the slope
  const land = Math.min(click - 1, fall <= ramped ? wall + Math.round((fall / ramped) * slope) : wall + slope + Math.round((fall - ramped) / TENTH))
  return {
    cutIn: taken('cutIn'), slam: taken('slam'), thump1: taken('thump1'), thump2: taken('thump2'), kick,
    cut2: kick, // the cut out of the firehouse falls on the kick's own frame (rulings T29 b point 2, T34 point 1); no cut after it (T34 point 2)
    loans: kick, // Student Loans is struck on the kick's own frame (ruling T40, point 3)
    sling, slowBegin: wall, slowFull: wall + slope, land, click,
    out: taken('out')
  }
}
/** The frame of one of the sequence's events: the one clock's for the hold, the kick, the click and the end; his own speed's between. */
export const frameOf = (e: EventId): number => clock()[e]
const at = frameOf
const stopAt = (e: Stop): number => (e === 'after' ? at('out') + AFTER : at(e))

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
  while (i < WAY.length - 2 && n >= stopAt(WAY[i + 1]![0])) i++
  const p = WAY[i]!, q = WAY[i + 1]!
  const t0 = timeAt(stopAt(p[0])), t1 = timeAt(stopAt(q[0])), u = t1 > t0 ? Math.min(1, Math.max(0, (timeAt(n) - t0) / (t1 - t0))) : 0
  const held = p[2] === 'held'
  const vx = held ? 0 : (q[1][0] - p[1][0]) / Math.max(1e-6, t1 - t0), vy = held ? 0 : (q[1][1] - p[1][1]) / Math.max(1e-6, t1 - t0)
  const hop = p[2] === 'air' ? Math.sin(Math.PI * u) * HOP : 0
  return { x: held ? p[1][0] : p[1][0] + (q[1][0] - p[1][0]) * u, y: held ? p[1][1] : p[1][1] + (q[1][1] - p[1][1]) * u, z: floorZ(2) + hop, vx, vy, vz: 0, speed: Math.hypot(vx, vy), st: p[2], fire: p[3], rate: rateAt(n) }
}
const SAG = 4 // degrees the dead flipper sags under him
const SNAP = { up: 4, hold: 5, down: 12 } // frames of the flipper's snap up, its stay and its way back down
// flipper.0 to flipper.5 in degrees, 25 hanging. The right Street flipper sags under him from his landing and snaps on his click.
export function trackAt(name: string, n: number): number {
  if (name !== `flipper.${FLIPPER.index}`) return name.startsWith('flipper.') ? FLIP.rest : 0
  const land = at('land'), click = at('click')
  if (n < land) return FLIP.rest
  if (n < click) return FLIP.rest + SAG * Math.min(1, ((timeAt(n) - timeAt(land)) * FPS) / 2)
  const up = Math.min(1, (n - click) / SNAP.up), back = Math.max(0, Math.min(1, (n - click - SNAP.hold) / SNAP.down))
  return FLIP.rest + SAG * (1 - up) + (FLIP.up - FLIP.rest) * up * (1 - back)
}
