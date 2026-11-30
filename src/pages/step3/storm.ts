import { THROUGH, type Stop } from './routes'

// The storm of four on the Office tier, in the film, in seconds of the scene: from `from`, when the inbox throws out its first steel ball, the balls are thrown along written routes until the gate takes the clear ball; from `last` the clear ball's next throw off a stop between `gate` (across the tier from, to, then down it from, to, in balls) is to `STORM_END`. `keep`: a steel ball falling below this line, in balls down the tier, is thrown on, so that none reaches the bats. `laps`: how many times a route's round is written out. `steel`: balls a second of a steel ball on a leg, under the clear ball's, so that the clear ball takes the most strikes. `gap`: the least seconds between two throws of one ball in the storm, short enough for a rattle between two cups. `cool`: the seconds after which a cup or a slingshot may strike again in the storm. `gone`: the steel balls are taken off the tier this many seconds after the storm, when the view has left it. `loot`: what the clear ball's strikes throw out in the storm, paper. `dim`: the share by which the tier's general light goes down for the storm, over `ramp` seconds at each end. `near`: the share of its distance by which the view pushes in across the storm. `kick`: the share of a strike's jolt the view takes in the storm, where strikes fall many to a second. `turn`: the turn, in radians, a ball's body is given when the world is built again after the storm (ball i gets i + 1 times it); the riot of six is chaos and this number picks which throw it is. `tow`: the steps the tow from the storm's end to the gate takes, wherever the clear ball is, so that it falls to the street on the same step whatever the storm did.
export const STORM = { from: 20.62, last: 21.87, keep: 8.6, laps: 14, steel: 16, gap: 0.012, cool: 0.01, gate: [-3.5, 3.5, 6, 8], gone: 0.1, loot: 2, dim: 0.25, ramp: 0.12, near: 0.09, kick: 0.35, turn: 0.8, tow: 18 }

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
const RUNS: readonly (readonly Stop[])[] = [
  round(UP, [[-3.9, 0.8, 'office.top', 0], [-1.876, 2.22, 'office.bumper.1', 1]]),
  round(UP, [[1.6, 0.8, 'office.top', 0], [0.475, 2.12, 'office.bumper.2', 1], [-1.6, 0.8, 'office.top', 0], [-0.475, 2.12, 'office.bumper.1', 1]]),
  round(UP, [[3.9, 0.8, 'office.top', 0], [1.876, 2.22, 'office.bumper.2', 1]])
]
// The steel balls, all above the cups, where the clear ball does not come: the first between the top wall and the left cup, the second between the top wall and the two upper cups, the third between the top wall and the right cup.
export const stormRun = (i: number): readonly Stop[] => RUNS[(i - 1) % RUNS.length]!
