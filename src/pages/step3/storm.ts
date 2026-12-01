import type { Shape } from '../../stage/types'
import { THROUGH, type Stop } from './routes'
import { STRIKE } from './strikes'

// The storm of four on the Office tier, in the film, in seconds of the scene: from `from`, when the inbox throws out its first steel ball, the balls are thrown along written routes until the gate takes the clear ball; from `last` the clear ball's next throw off a stop between `gate` (across the tier from, to, then down it from, to, in balls) is to `STORM_END`. `keep`: a steel ball falling below this line, in balls down the tier, is thrown on, so that none reaches the bats. `laps`: how many times a route's round is written out. `steel`: balls a second of a steel ball on a leg, under the clear ball's, so that the clear ball takes the most strikes. `gap`: the least seconds between two throws of one ball in the storm, short enough for a rattle between two cups. `cool`: the seconds after which a cup or a slingshot may strike again in the storm. `gone`: the steel balls are taken off the tier this many seconds after the storm, when the view has left it. `loot`: what the clear ball's strikes throw out in the storm, paper. `dim`: the share by which the tier's general light goes down for the storm, over `ramp` seconds at each end. `near`: the share of its distance by which the view pushes in across the storm. `kick`: the share of a strike's jolt the view takes in the storm, where strikes fall many to a second. `turn`: the turn, in radians, a ball's body is given when the world is built again after the storm (ball i gets i + 1 times it); the riot of six is chaos and this number picks which throw it is. `tow`: the steps the tow from the storm's end to the gate takes, wherever the clear ball is, so that it falls to the street on the same step whatever the storm did. `lag`: the seconds by which the view's ride trails the clear ball across the tier. `pan`: the share of the ball's place across the tier by which the view's look goes with it, and `truck` the share by which the eye does. `lead`: the share of that lag the view takes back, so that at 1 the look goes with the ball where it is and the ball stays whole in the picture. `front`: the line down the tier, in balls, past which the clear ball is in front of the cups, and `tilt` the share of its way past that line by which the look goes down with it. `face`: the most degrees the arrow's face turns away from the lens toward a wall it struck, in the storm, where it strikes again before the turn is over. `small`: a TAKE for a look, the share of its size a steel ball is drawn at in the storm, standing on the floor, so that one in front of the low cup is no larger in the picture than the clear ball behind it; the machine still throws it as a whole ball.
export const STORM = { from: 20.62, last: 21.87, keep: 8.6, laps: 14, steel: 24, gap: 0.012, cool: 0.01, gate: [-3.5, 3.5, 6, 8], gone: 0.1, loot: 2, dim: 0.25, ramp: 0.12, near: 0.09, kick: 0.35, turn: 0.8, tow: 18, lag: 0.1, pan: 0.6, truck: 0.3, lead: 1, front: 5.8, tilt: 0.6, face: 30, small: 0.68 }

const round = (first: readonly Stop[], lap: readonly Stop[]): readonly Stop[] => [...first, ...Array.from({ length: STORM.laps }, () => lap).flat()]
const left = (p: Stop): Stop => [-p[0], p[1], p[2].replace('right', 'left').replace('bumper.2', 'bumper.1'), p[3]]
const POCKET: readonly Stop[] = [[1.25, 5.14, 'office.bumper.3', 1], [1.755, 4.265, 'office.bumper.2', 1]]
const IN: Stop = [2.89, 6.22, 'office.sling.right', 1]
const OUT: Stop = [2.37, 6.98, 'office.sling.right', 1]
const RIGHT: readonly Stop[] = [IN, ...POCKET, ...POCKET, ...POCKET, ...POCKET, OUT]
const LEFT: readonly Stop[] = [IN, ...POCKET, ...POCKET, ...POCKET, OUT].map(left)
const UNDER: readonly Stop[] = [[0.2, 6.33, 'office.bumper.3', 1], IN]

// The clear ball: down the lane beside the cups, off the right slingshot into the pocket between the low cup and the right one, where it rattles from cup to cup, out across the tier under the low cup, nearest the lens, the same on the left, then off the low cup's underside to the right slingshot and back under the low cup, in front of the lens, from where it is thrown to the gate.
export const STORM_RUN: readonly Stop[] = round([[2.0, 5.9, 'office.lane', THROUGH], ...RIGHT, ...LEFT, ...UNDER], [...UNDER.map(left), ...UNDER])
// A ball's shape drawn at the share `k` of its size, on the same place on the floor.
export const lesser = (s: Shape, k: number): Shape => ({ ...s, x: s.x + (s.w * (1 - k)) / 2, y: s.y + (s.h * (1 - k)) / 2, w: s.w * k, h: s.h * k, z1: s.z0 + (s.z1 - s.z0) * k })

// Where the clear ball's run ends: over the gate, where the page takes it down to the street.
export const STORM_END: Stop = [0.2, 9.78, 'office.gate', THROUGH]

const UP: readonly Stop[] = [[3.0, 4.2, 'office.lane', THROUGH], [3.0, 1.9, 'office.lane', THROUGH]]
const BESIDE: Stop = [2.75, 4.4, 'office.lane', THROUGH]
const BACK: readonly Stop[] = [[3.0, 1.45, 'office.lane', THROUGH], [1.876, 2.22, 'office.bumper.2', 1]]
const ASIDE: Stop = [2.2, 2.4, 'office.lane', THROUGH]
// The first steel ball's way to the front: off the right cup's side, the right slingshot, then (mirrored) the left slingshot and up the lane, wide of the low cup so that the two balls never strike it on one step.
const FRONT: readonly Stop[] = [[2.06, 4.0, 'office.bumper.2', 1], [2.6, 6.62, 'office.sling.right', 1], [2.85, 3.8, 'office.lane', THROUGH]]
const RUNS: readonly (readonly Stop[])[] = [
  round([FRONT[0]!, FRONT[1]!, left(FRONT[1]!), left(FRONT[2]!), ...[...POCKET, ...POCKET].reverse().map(left), left(BESIDE)], [left(BACK[0]!), left(ASIDE)]),
  round(UP, [[1.6, 1.4, 'office.lane', THROUGH], [0.475, 2.12, 'office.bumper.2', 1], [-1.6, 1.4, 'office.lane', THROUGH], [-0.475, 2.12, 'office.bumper.1', 1]]),
  round([...UP, ...BACK, ...BACK, BACK[0]!, UP[1]!, BESIDE, ...[...POCKET, ...POCKET, POCKET[0]!].reverse(), BESIDE, UP[1]!], BACK)
]
// The steel balls, where the lens sees them. The first comes off the right cup's side down to the right slingshot, crosses the tier in front of the low cup, nearest the lens, in the storm's first frames, goes off the left slingshot up the left side into the left pocket while the clear ball is in the right one, rattles there and leaves for the back of the left cup before the clear ball comes across. The second stays behind the two upper cups. The third waits behind the right cup, comes down the right side into the right pocket when the clear ball has left it, rattles and goes back. None of them is thrown at the top wall: behind the cups they turn in the open, so that the clear ball keeps the most strikes.
export const stormRun = (i: number): readonly Stop[] => RUNS[(i - 1) % RUNS.length]!

// A cup's answer to a strike in the storm, so that a hit has weight through the thing and not through light. `hop`: how high the paper cup jumps off its plate, in page pixels, in `up` seconds, and it is down again `down` seconds later, 12 frames of the film in all. `rock`: the size of its lean away from the ball, in radians; it leans out by three quarters of it, swings back past upright by a quarter and stands. `lid`: how far the lid is thrown off the cup at the top, in page pixels, over the same seconds. `flash`: the seconds the chrome plate flashes. `reach`: a strike this near a cup's middle, in balls, is that cup's.
export const CUPS = { hop: 20, up: 0.05, down: 0.15, rock: 0.24, lid: 14, flash: 0.034, reach: 1.45 }
const whole = (): number => CUPS.up + CUPS.down
// How high a cup stands over its plate, in page pixels, `since` seconds after a strike.
export const cupHop = (since: number): number => (since < 0 || since >= whole() ? 0 : since < CUPS.up ? CUPS.hop * (1 - (1 - since / CUPS.up) ** 2) : CUPS.hop * (1 - ((since - CUPS.up) / CUPS.down) ** 2))
// How far it leans then, in radians: out, back past upright, and still.
export const cupRock = (since: number): number => (since < 0 || since >= whole() ? 0 : CUPS.rock * Math.sin((2 * Math.PI * since) / whole()) * (1 - since / whole()))
// How far its lid stands off it then, in page pixels.
export const cupLid = (since: number): number => (since < 0 || since >= whole() ? 0 : CUPS.lid * Math.sin((Math.PI * since) / whole()) ** 2)

// Writes the answer on the cups' shapes: the seconds since the hit as the machine has them, the hop, the lean, the way it leans (from the ball to the cup), the plate's flash and the lid's throw.
// Every strike still at work counts, so that a cup struck again in the air goes on from where it is: the higher hop and lid, and the leans added as arrows.
export function cupsOn(shapes: Shape[], ring: number[] | undefined, t: number, cups: readonly { id: string; c: readonly number[] }[]): void {
  if (!ring) return
  for (const cup of cups) {
    const shape = shapes.find((s) => s.id === `bumper.${cup.id}`)
    if (!shape) continue
    let last = -1
    let hop = 0
    let lid = 0
    let x = 0
    let y = 0
    for (let i = ring.length - STRIKE.each; i >= 0; i -= STRIKE.each) {
      const dx = cup.c[0]! - ring[i + 2]!
      const dy = cup.c[1]! - ring[i + 3]!
      const since = t - ring[i + 1]!
      if (Math.hypot(dx, dy) > CUPS.reach || since < 0 || since >= whole()) continue
      if (last < 0) last = since
      const way = Math.atan2(-dy, dx)
      hop = Math.max(hop, cupHop(since))
      lid = Math.max(lid, cupLid(since))
      x += Math.cos(way) * cupRock(since)
      y += Math.sin(way) * cupRock(since)
    }
    const lean = Math.min(CUPS.rock, Math.hypot(x, y))
    shape.v = [shape.v?.[0] ?? 9, last < 0 ? 0 : Math.max(hop, 1e-3), lean, lean > 0 ? Math.atan2(y, x) : 0, last >= 0 && last < CUPS.flash ? 1 : 0, lid]
  }
}

// The arrow's face after a strike in the storm: `to`, the face the strike asks for, turned no further than `STORM.face` degrees from `from`, the face it has without the strike. The length of `to` is kept.
export function faceIn(from: readonly number[], to: readonly number[]): number[] {
  const a = Math.hypot(from[0]!, from[1]!, from[2]!) || 1
  const b = Math.hypot(to[0]!, to[1]!, to[2]!) || 1
  const f = [from[0]! / a, from[1]! / a, from[2]! / a]
  const t = [to[0]! / b, to[1]! / b, to[2]! / b]
  const dot = Math.max(-1, Math.min(1, f[0]! * t[0]! + f[1]! * t[1]! + f[2]! * t[2]!))
  const most = (STORM.face * Math.PI) / 180
  if (Math.acos(dot) <= most) return [...to]
  const p = [t[0]! - f[0]! * dot, t[1]! - f[1]! * dot, t[2]! - f[2]! * dot]
  const q = Math.hypot(p[0]!, p[1]!, p[2]!) || 1
  return [0, 1, 2].map((i) => (f[i]! * Math.cos(most) + (p[i]! / q) * Math.sin(most)) * b).concat(to.slice(3))
}
