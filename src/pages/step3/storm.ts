import type { Shape } from '../../stage/types'
import { THROUGH, type Stop } from './routes'
import { STRIKE } from './strikes'

// The storm of four on the Office tier, in the film, in seconds of the scene: from `from`, when the inbox throws out its first steel ball, the balls are thrown along written routes until the gate takes the clear ball; from `last` the clear ball's next throw off a stop between `gate` (across the tier from, to, then down it from, to, in balls) is to `STORM_END`. `keep`: a steel ball falling below this line, in balls down the tier, is thrown on, so that none reaches the bats. `laps`: how many times a route's round is written out. `steel`: balls a second of a steel ball on a leg, under the clear ball's, so that the clear ball takes the most strikes. `gap`: the least seconds between two throws of one ball in the storm, short enough for a rattle between two cups. `cool`: the seconds after which a cup or a slingshot may strike again in the storm. `gone`: the steel balls are taken off the tier this many seconds after the storm, when the view has left it. `loot`: what the clear ball's strikes throw out in the storm, paper. `dim`: the share by which the tier's general light goes down for the storm, over `ramp` seconds at each end. `near`: the share of its distance by which the view pushes in across the storm. `kick`: the share of a strike's jolt the view takes in the storm, where strikes fall many to a second. `turn`: the turn, in radians, a ball's body is given when the world is built again after the storm (ball i gets i + 1 times it); the riot of six is chaos and this number picks which throw it is. `tow`: the steps the tow from the storm's end to the gate takes, wherever the clear ball is, so that it falls to the street on the same step whatever the storm did. `lag`: the seconds by which the view's ride trails the clear ball across the tier. `pan`: the share of the ball's place across the tier by which the view's look goes with it, and `truck` the share by which the eye does. `lead`: the share of that lag the view takes back, so that at 1 the look goes with the ball where it is and the ball stays whole in the picture. `front`: the line down the tier, in balls, past which the clear ball is in front of the cups, and `tilt` the share of its way past that line by which the look goes down with it.
export const STORM = { from: 20.62, last: 21.87, keep: 8.6, laps: 14, steel: 24, gap: 0.012, cool: 0.01, gate: [-3.5, 3.5, 6, 8], gone: 0.1, loot: 2, dim: 0.25, ramp: 0.12, near: 0.09, kick: 0.35, turn: 0.8, tow: 18, lag: 0.1, pan: 0.6, truck: 0.3, lead: 1, front: 5.8, tilt: 0.6 }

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
// Where the clear ball's run ends: over the gate, where the page takes it down to the street.
export const STORM_END: Stop = [0.2, 9.78, 'office.gate', THROUGH]

const UP: readonly Stop[] = [[3.0, 4.2, 'office.lane', THROUGH], [3.0, 1.9, 'office.lane', THROUGH]]
const BESIDE: Stop = [2.75, 4.4, 'office.lane', THROUGH]
const BACK: readonly Stop[] = [[3.0, 1.45, 'office.lane', THROUGH], [1.876, 2.22, 'office.bumper.2', 1]]
const ASIDE: Stop = [2.2, 2.4, 'office.lane', THROUGH]
const RUNS: readonly (readonly Stop[])[] = [
  round([UP[0]!, BACK[0]!, left(BACK[0]!), left(BESIDE), ...[...POCKET, ...POCKET].reverse().map(left), left(BESIDE)], [left(BACK[0]!), left(ASIDE)]),
  round(UP, [[1.6, 1.4, 'office.lane', THROUGH], [0.475, 2.12, 'office.bumper.2', 1], [-1.6, 1.4, 'office.lane', THROUGH], [-0.475, 2.12, 'office.bumper.1', 1]]),
  round([...UP, ...BACK, ...BACK, BACK[0]!, UP[1]!, BESIDE, ...[...POCKET, ...POCKET, POCKET[0]!].reverse(), BESIDE, UP[1]!], BACK)
]
// The steel balls, where the lens sees them. The first runs across the back of the tier and down the left side into the left pocket while the clear ball is in the right one, rattles there and leaves for the back of the left cup before the clear ball comes across. The second stays behind the two upper cups. The third waits behind the right cup, comes down the right side into the right pocket when the clear ball has left it, rattles and goes back. None of them is thrown at the top wall: behind the cups they turn in the open, so that the clear ball keeps the most strikes.
export const stormRun = (i: number): readonly Stop[] => RUNS[(i - 1) % RUNS.length]!

// A cup's answer to a strike in the storm. `hop`: how high the paper cup jumps off its plate, in page pixels, in `up` seconds, and it is down again `down` seconds later. `rock`: how far it leans away from the ball at the top, in radians. `flash`: the seconds the chrome plate flashes. `reach`: a strike this near a cup's middle, in balls, is that cup's.
export const CUPS = { hop: 7, up: 0.05, down: 0.0834, rock: 0.1, flash: 0.034, reach: 1.45 }
// How high a cup stands over its plate, in page pixels, `since` seconds after its last strike.
export const cupHop = (since: number): number => (since < 0 || since >= CUPS.up + CUPS.down ? 0 : since < CUPS.up ? CUPS.hop * (1 - (1 - since / CUPS.up) ** 2) : CUPS.hop * (1 - ((since - CUPS.up) / CUPS.down) ** 2))
// How far it leans then, in radians.
export const cupRock = (since: number): number => (since < 0 || since >= CUPS.up + CUPS.down ? 0 : CUPS.rock * Math.sin((Math.PI * since) / (CUPS.up + CUPS.down)))

// Writes the answer on the cups' shapes: after the seconds since the hit, the hop, the lean, the way it leans (from the ball to the cup) and the plate's flash.
export function cupsOn(shapes: Shape[], ring: number[] | undefined, t: number, cups: readonly { id: string; c: readonly number[] }[]): void {
  if (!ring) return
  for (const cup of cups) {
    let since = -1
    let way = 0
    for (let i = ring.length - STRIKE.each; i >= 0; i -= STRIKE.each) {
      const dx = cup.c[0]! - ring[i + 2]!
      const dy = cup.c[1]! - ring[i + 3]!
      if (Math.hypot(dx, dy) > CUPS.reach || t < ring[i + 1]!) continue
      since = t - ring[i + 1]!
      way = Math.atan2(-dy, dx)
      break
    }
    const shape = shapes.find((s) => s.id === `bumper.${cup.id}`)
    if (!shape || since < 0 || since >= CUPS.up + CUPS.down) continue
    shape.v = [shape.v?.[0] ?? 9, Math.max(cupHop(since), 1e-3), cupRock(since), way, since < CUPS.flash ? 1 : 0]
  }
}
