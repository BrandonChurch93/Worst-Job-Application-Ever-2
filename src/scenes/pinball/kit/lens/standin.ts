// PINBALL SCENE, THE LENS KIT (pin_lens). A STAND-IN for the ball where the pinball builder's path is not yet built, so that every view of the lens has a
// ball to look at. It is NOT the ball's path and no cell may read it for the ball: the path is ../path.ts and owns the ball on every frame it has. The
// stand-in is laid through the table's places (src/table/layout.ts) ON THE TAKE'S OWN NAMES: no frame is typed here. A stop between two names is a share
// of the way from the one to the other. As the path's spans are built this file is read for fewer frames, and at the end for none.
import { MID, TIER_Y, floorZ, HIGHWAY_TOP } from '../../../../table/layout'
import { at, has } from '../../clock'
import type { Ball } from '../path'

const Y0 = TIER_Y[0]!
const Y1 = TIER_Y[1]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G1 = floorZ(1)
const G2 = floorZ(2)
const TOP = HIGHWAY_TOP

// A stop: the name it stands on (or two names and the share of the way between them), the place (z is the floor under him, as the path gives it) and
// what carries him.
type Stop = { a: string; b?: string; f?: number; p: [number, number, number]; st: string }
const on = (a: string, x: number, y: number, z: number, st: string): Stop => ({ a, p: [x, y, z], st })
const between = (a: string, b: string, f: number, x: number, y: number, z: number, st: string): Stop => ({ a, b, f, p: [x, y, z], st })
const WAY: Stop[] = [
  on('s02', 8.9, Y1 + 2.5, G1 + 0.4, 'cup'),
  on('tripleAir', MID, Y1 + 3.85, G1 + 0.5, 'air'),
  on('tripleKick', MID, Y1 + 3.85, G1 + 0.5, 'air'),
  // THE SECOND FALL as rulings T32 and T33 give it (counts from the triple kick, reckoned by the pinball builder from the layout: the dead left Office
  // flipper's tip 6, the edge 8, the Street 13, the right Street slingshot 19, the firehouse 33), laid as shares of the way between the two names.
  between('tripleKick', 'houseSlam', 6 / 33, 9.7, Y1 + 10.0, G1, 'roll'),
  between('tripleKick', 'houseSlam', 8 / 33, 9.75, Y1 + 11.25, G1, 'air'),
  between('tripleKick', 'houseSlam', 13 / 33, 10.2, Y2 + 2.1, G2, 'roll'),
  between('tripleKick', 'houseSlam', 19 / 33, 12.75, Y2 + 6.0, G2, 'roll'),
  on('houseSlam', 5.05, Y2 + 3.9, G2, 'held'),
  on('houseKick', 5.05, Y2 + 3.9, G2, 'held'),
  // FROM THE KICK TO THE TURN FLIPPER (T29 b: the hazard slingshot 2.7 balls of way, Student Loans 2.7 more, the flipper 8.7 more: about 5, 5 and 15
  // frames at his speed), laid as shares of the way between the two names.
  between('houseKick', 'try3Land', 5 / 25, 6.55, Y2 + 6.2, G2, 'roll'),
  between('houseKick', 'try3Land', 10 / 25, 4.1, Y2 + 7.4, G2, 'roll'),
  on('try3Land', 12.2, Y2 + 9.35, G2 + 0.3, 'roll'),
  on('click1', 11.1, Y2 + 9.95, G2 + 0.3, 'held'),
  on('s04', 8.6, Y2 + 6.9, G2 + 0.8, 'air'),
  on('wireOn', 6.9, Y2 + 4.9, G2, 'rail'),
  between('wireOn', 'coilIn', 0.1, 7.6, Y2 + 4.2, G2 + 0.175 * TOP, 'rail'),
  between('wireOn', 'coilIn', 0.28, 9.0, Y2 + 3.7, G2 + 0.386 * TOP, 'rail'),
  between('wireOn', 'coilIn', 0.48, 10.6, Y2 + 3.5, G2 + 0.596 * TOP, 'rail'),
  between('wireOn', 'coilIn', 0.68, 12.2, Y2 + 3.6, G2 + 0.789 * TOP, 'rail'),
  between('wireOn', 'coilIn', 0.84, 13.4, Y2 + 3.95, G2 + 0.93 * TOP, 'rail'),
  on('coilIn', 14.45, Y2 + 5.0, G2 + TOP, 'rail'),
  on('coilOut', 14.6, Y2 + 6.7, G2, 'roll'),
  on('bank.1', 6.7, Y2 + 6.4, G2, 'roll'),
  on('bank.2', 13.3, Y2 + 6.4, G2, 'roll'),
  on('signHit', 5.3, Y2 + 4.3, G2, 'roll'),
  on('kickBack', 13.2, Y2 + 6.6, G2, 'roll'),
  on('steelHit.1', 8.6, Y2 + 5.2, G2, 'roll'),
  on('steelHit.2', 10.5, Y2 + 6.3, G2, 'roll'),
  on('steelHit.3', 12.0, Y2 + 7.9, G2, 'held'),
  on('heRolls', 12.0, Y2 + 7.9, G2, 'roll'),
  on('flipperOn', 12.7, Y2 + 9.1, G2 + 0.3, 'roll'),
  on('click2', 11.4, Y2 + 9.8, G2 + 0.3, 'held'),
  on('catchHeld', 12.3, Y2 + 8.6, G2 + 0.5, 'held'),
  on('click3', 12.3, Y2 + 8.6, G2 + 0.5, 'held'),
  on('wireOn2', 6.9, Y2 + 4.9, G2, 'rail'),
  between('wireOn2', 'coilSmash', 0.12, 7.6, Y2 + 4.2, G2 + 0.175 * TOP, 'rail'),
  between('wireOn2', 'coilSmash', 0.33, 9.0, Y2 + 3.7, G2 + 0.386 * TOP, 'rail'),
  between('wireOn2', 'coilSmash', 0.57, 10.6, Y2 + 3.5, G2 + 0.596 * TOP, 'rail'),
  between('wireOn2', 'coilSmash', 0.81, 12.2, Y2 + 3.6, G2 + 0.789 * TOP, 'rail'),
  on('coilSmash', 13.4, Y2 + 3.7, G2 + 0.93 * TOP, 'air'),
  on('shot5.4', 10.1, Y0 + 8.0, G0 + 0.5, 'air'),
  on('hqStrike', 9.6, Y0 + 6.2, G0, 'roll'),
  on('hqDoorsIn', MID, Y0 + 4.85, G0, 'roll'),
  on('windowFirst', MID, Y0 + 3.4, G0 + 1.2, 'tube'),
  on('windowsRoof', MID, Y0 + 3.2, G0 + 3.6, 'tube'),
  on('tubeIn', 9.0, Y0 + 1.6, G0 + 3.2, 'tube'),
  on('shot5.6', 3.4, Y0 + 1.2, G0 + 1.0, 'tube'),
  between('shot5.6', 'out', 0.25, 2.3, Y0 + 2.6, G0, 'tube'),
  on('out', 2.3, Y1 + 8.0, G1, 'tube')
]
const frameOfStop = (s: Stop): number => (s.b === undefined ? at(s.a) : at(s.a) + (s.f ?? 0) * (at(s.b) - at(s.a)))
// Only the stops whose names the take HAS are laid (order 698: a name is asked before it is read), so a name that leaves the take drops its stop
// and stops nothing.
const way = (): Stop[] => WAY.filter((s) => has(s.a) && (s.b === undefined || has(s.b)))

// Three stretches have a shape of their own between their two names: the cups pass him round, quicker each time; the coil takes him round and down;
// the flight is an arc. All three only so that the stand-in moves as the shot will.
const CUPS: [number, number][] = [[8.9, Y1 + 3.2], [11.1, Y1 + 3.2], [MID, Y1 + 5.1]]
const COIL = { x: 15.2, y: Y2 + 5.45, r: 0.75, turns: 2 }
const FLIGHT = { high: 5 }

const place = (n: number): { p: [number, number, number]; st: string } => {
  let i = 0
  const W = way()
  while (i < W.length - 2 && n >= frameOfStop(W[i + 1]!)) i++
  const a = W[i]!
  const b = W[i + 1]!
  const na = frameOfStop(a)
  const nb = frameOfStop(b)
  const k = Math.max(0, Math.min(1, (n - na) / Math.max(1e-6, nb - na)))
  let x = a.p[0] + (b.p[0] - a.p[0]) * k
  let y = a.p[1] + (b.p[1] - a.p[1]) * k
  let z = a.p[2] + (b.p[2] - a.p[2]) * k
  if (a.a === 's02' && a.b === undefined) {
    const beat = 1 + 20 * k + 14 * k * k
    const j = Math.floor(beat)
    const f = beat - j
    const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2 + ((p[0] + q[0]) / 2 - MID) * 0.6, (p[1] + q[1]) / 2 + ((p[1] + q[1]) / 2 - Y1 - 3.83) * 0.6]
    const p0 = mid(CUPS[(j + 2) % 3]!, CUPS[j % 3]!)
    const p1 = mid(CUPS[j % 3]!, CUPS[(j + 1) % 3]!)
    const ease = k > 0.92 ? (1 - k) / 0.08 : 1
    x = MID + (p0[0] + (p1[0] - p0[0]) * f - MID) * ease
    y = Y1 + 3.85 + (p0[1] + (p1[1] - p0[1]) * f - Y1 - 3.85) * ease
    z = G1 + 0.5 * (1 - ease)
  }
  if (a.a === 'coilIn') {
    const from = Math.atan2(a.p[1] - COIL.y, a.p[0] - COIL.x)
    const th = from + 2 * Math.PI * COIL.turns * k
    const out = Math.max(0, (k - 0.9) / 0.1)
    x = COIL.x + COIL.r * Math.cos(th) + (b.p[0] - (COIL.x + COIL.r * Math.cos(from))) * out
    y = COIL.y + COIL.r * Math.sin(th) + (b.p[1] - (COIL.y + COIL.r * Math.sin(from))) * out
  }
  if (a.a === 'coilSmash') z += 4 * FLIGHT.high * k * (1 - k)
  return { p: [x, y, z], st: a.st }
}

export const standInBall = (n: number): Ball => {
  const first = frameOfStop(way()[0]!)
  const last = frameOfStop(way()[way().length - 1]!)
  const m = Math.max(first, Math.min(last, n))
  const here = place(m)
  const a = place(Math.max(first, m - 0.5)).p
  const b = place(Math.min(last, m + 0.5)).p
  const dt = (Math.min(last, m + 0.5) - Math.max(first, m - 0.5)) / 60
  const vx = (b[0] - a[0]) / dt
  const vy = (b[1] - a[1]) / dt
  const vz = (b[2] - a[2]) / dt
  return { x: here.p[0], y: here.p[1], z: here.p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st: here.st, fire: has('houseKick') && m >= at('houseKick') ? 'roar' : 'none', rate: 1 }
}
