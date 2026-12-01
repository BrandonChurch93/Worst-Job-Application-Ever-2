import { mirrored, type Stop } from './routes'

// The film's end on the Street tier, in seconds of the scene. `dark`: the riot's blackout begins. `save`: from here the ball's next throw off the top wall is down the length of the table onto the right bat, the save. `caught`: the second the ball is at the bat. `last`: from here its next throw is to the top wall where the last shot starts. `at`: the second the ball is at the place where the last shot starts; `early` and `late`: the last shot starts when the ball is there, no sooner and no later than these.
export const FINALE = { dark: 34.0, save: 35.3, caught: 35.829, last: 37.05, early: 37.32, at: 37.325, late: 37.365 }

// The riot's route for the clear ball after the garage: volleys the length of the table off both bats, the roofs crossed, both slingshots, the spinner.
const LAP: readonly Stop[] = [
  [1.46, 8.9, 'street.flipper.right', 3], [-3.4, 0.8, 'street.top', 0], [-1.46, 8.9, 'street.flipper.left', 2], [3.2, 0.8, 'street.top', 0], [1.46, 8.9, 'street.flipper.right', 3],
  [0, 0.8, 'street.top', 0], [-1.46, 8.9, 'street.flipper.left', 2], [5.34, 1.55, 'street.police.roof', 0], [-2.89, 6.22, 'street.sling.left', 1], [2.89, 6.22, 'street.sling.right', 1],
  [-3.4, 0.8, 'street.top', 0], [1.46, 8.9, 'street.flipper.right', 3], [-2.0, 0.8, 'street.top', 0], [2.89, 6.22, 'street.sling.right', 1], [3.75, 0.8, 'street.top', 0],
  [-1.46, 8.9, 'street.flipper.left', 2], [2.4, 0.8, 'street.top', 0], [-2.89, 6.22, 'street.sling.left', 1], [-0.6, 0.8, 'street.top', 0]
]
// The ball leaves the garage down the lane beside the right slingshot: one place it only flies through, then the laps.
export const RIOT_RUN: readonly Stop[] = [[4.6, 7.55, 'street.lane', 4], ...LAP, ...LAP.map(mirrored), ...LAP]
// The riot's other balls come out under the firehouse one after another. `from`: the scene's second of the first; `every`: seconds from one to the next; `at`: where one comes out, in balls from the middle and down the tier; `out`: its speed there, across and down, in balls a second; `turn`: how many stops further into their lap each next ball begins; `keep`: a steel ball falling below this line, in balls down the tier, is thrown on, so that none reaches the bats; `floor`: the same line for the clear ball, under the bats' tips.
export const CROWD = { from: 30.3, every: 0.2, at: [-4.2, 4.7], out: [8, 10], turn: 3, keep: 7.9, floor: 9.9 }
// Their lap: the top wall, both roofs and both slingshots, never a bat.
const CROWD_LAP: readonly Stop[] = [
  [-3.4, 0.8, 'street.top', 0], [2.89, 6.22, 'street.sling.right', 1], [-5.34, 1.55, 'street.firehouse.roof', 0], [5.34, 1.55, 'street.police.roof', 0], [-2.89, 6.22, 'street.sling.left', 1],
  [3.2, 0.8, 'street.top', 0], [-2.89, 6.22, 'street.sling.left', 1], [0, 0.8, 'street.top', 0], [2.89, 6.22, 'street.sling.right', 1], [-2.0, 0.8, 'street.top', 0],
  [5.34, 1.55, 'street.police.roof', 0], [-2.89, 6.22, 'street.sling.left', 1], [2.4, 0.8, 'street.top', 0], [2.89, 6.22, 'street.sling.right', 1], [-5.34, 1.55, 'street.firehouse.roof', 0]
]
// Each of those balls has the lap as its own run, begun at another stop, every second one seen in a mirror.
export const crowdRun = (i: number): readonly Stop[] => {
  const lap = i % 2 === 1 ? CROWD_LAP.map(mirrored) : CROWD_LAP
  const k = (i * CROWD.turn) % lap.length
  return [...lap.slice(k), ...lap.slice(0, k)]
}
// The second ride over the highway, in the riot, so that the rail camera looks down on the five other balls. `from`: from this second of the scene (the film's 31.6 s, before the clock's skip) the clear ball's next throw off a stop inside `RAMP_GATE` is to the foot of the wire ramp; `onto`: its speed on the straight line there, in balls a second; `highwayEnd`, `spiralEnd`: the seconds it leaves the highway and the garage; `key`: the name the page keeps once it is taken.
export const AGAIN = { from: 31.1, onto: 38, highwayEnd: 32.4, spiralEnd: 33.0, key: 'again' }
// It goes to the ramp only from a stop low on the table, `[from, to]` across it then down it, in balls.
export const RAMP_GATE = [-6, 6, 5, 10]
// The save: the right bat, reached only from a stop on the left of the top wall, so that the ball comes down the table on a diagonal and passes between the steel balls' places: `[from, to]` across the table then down it, in balls.
export const SAVE_STOP: Stop = [1.46, 8.9, 'street.flipper.right', 3]
export const SAVE_GATE = [-4, -1.5, 0, 1.2]
// Before the save the five steel balls close in on the clear ball: from the step the clear ball is thrown to the bat, each steel ball is steered in a straight line so that it reaches its own place round the bat as the clear ball reaches the bat. `round`: those places, in balls from the table's middle and down the tier, in the order the balls burst; `most`: the most a steel ball's speed on the way, in balls a second; `least`: the fewest seconds reckoned to be left. `clear`: the least distance, middle to middle in balls, a steel ball's way may bring it to the clear ball's way: if going in step with the clear ball would bring it nearer it goes at `most` and waits at its place, and if that would too it stands until the clear ball has passed; `looks`: at how many instants of the ways that is reckoned. No place lies where the low view would show its burst within a ball's width of the clear ball.
export const GATHER = { round: [[-0.7, 8.4], [3.2, 8.15], [-1.8, 6.1], [-1.0, 7.3], [-1.9, 7.9]], most: 41.5, least: 1 / 240, clear: 1.15, looks: 24 }
// The held instant: at the save the machine stands still for `seconds` while the five steel balls go one after another, `every` seconds apart, the last of them inside the hold; each after the first goes `late` seconds later still, but none later than `end` seconds before the hold ends, so that the last burst is seen on the hold's last frame. `off`: the most the ball's speed from the save on, in balls a second, so that the arrow keeps its place in the ball. `glass`: the most a floor window's count of a ball may be drawn at while the machine stands, which is a third of its light; `lead`: the seconds before the save by which the count is down to that; `dusk`: how fast it comes down to it, in counts a second; `dim`: how fast the windows' counts fall to nothing once the first steel ball has gone, in counts a second.
export const SAVE_HOLD = { seconds: 0.15, every: 1 / 30, late: 1 / 80, end: 1 / 48, off: 40.4, glass: 0.39, lead: 0.05, dusk: 14, dim: 8 }
// The bat's blow at the save in the film: a blow in the last `within` seconds before the catch presses the arrow no shorter than `long` of its own length, so that the arrow is whole and white while the machine stands. 0 is the way before: the blow presses it as short as any blow does, and the pressed arrow's head stands grey through the hold.
export const SAVE_BLOW = { within: 0.05, long: 0 }
// The length the arrow is pressed to by a blow at scene second `t`: `short`, a blow's own, but for the bat's blow at the save in the film.
export const saveLong = (film: boolean, t: number, short: number): number => (film && t >= FINALE.caught - SAVE_BLOW.within && t < FINALE.caught ? Math.max(short, SAVE_BLOW.long) : short)
// After the save: off the top wall, roof to roof, both slingshots, until the last shot is due.
export const AFTER_RUN: readonly Stop[] = [
  [2.4, 0.8, 'street.top', 0], [-2.89, 6.22, 'street.sling.left', 1], [-1.0, 0.8, 'street.top', 0], [2.89, 6.22, 'street.sling.right', 1], [0, 0.8, 'street.top', 0], [-2.89, 6.22, 'street.sling.left', 1], [2.89, 6.22, 'street.sling.right', 1], [5.34, 1.55, 'street.police.roof', 0]
]
// Where the last shot starts: on the top wall, left of the middle, so that the straight line to the drain passes between the bats.
export const LAST_STOP: Stop = [-3.0, 0.8, 'street.top', 0]
// The ball is thrown there only from a stop low on the table, `[from, to]` across it then down it, in balls: a slow throw along the top wall would graze it.
export const LAST_GATE = [-6, 6, 5, 10]
// The event the film names when the riot's blackout begins and when the last shot starts.
export const FINALE_EVENTS = { dark: 'riot-blackout', shot: 'last-shot' }
