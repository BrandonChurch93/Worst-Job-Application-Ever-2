import { GRAVITY } from '../../table/layout'

// A written route of the film: the places a ball is thrown to, one after another. A stop is where the ball's middle is when it strikes, in balls from the middle and down the tier, then the thing there as the layout names it, then how the thing answers: 0 a wall (the page names the strike), 1 a thing that names its own strike (a slingshot, a target, a cup), 2 the left bat, 3 the right bat, 4 a place the ball only flies through.
export type Stop = readonly [number, number, string, number]

// `speed`: balls a second on a leg. `most`: the fastest a throw may be. `same`: a ball this near its stop, in balls, has reached it, and `bat` the same for a stop on a bat. `reach`: a strike this near the stop counts as the stop's own. `gap`: the least seconds between two throws of one ball. `late`: a ball this many seconds past the end of its leg is thrown on. `slow`: a ball under this share of the speed has come off something and is thrown on. `over`: how far past the stop the throw is aimed, in balls (a place the ball only flies through is aimed at itself). `flip`: how long a bat stays up after its stroke, in seconds, and `swing`: how near the bat's stop the ball is when the bat starts, in balls. `tries`: throws at one stop before the next is taken.
export const ROUTE = { speed: 40, most: 41.5, same: 0.3, bat: 0.35, reach: 1.7, gap: 0.03, late: 0.04, slow: 0.4, over: 0.45, flip: 0.1, swing: 1.5, tries: 2 }

// The clear ball's run on the Street tier, alone: the length of the table from the bats to the top wall and back, across it from roof to roof, through the spinner, into the bank's targets, off both slingshots. The second lap is the first seen in a mirror, without the bank, whose targets are down by then, and with the right slingshot in the place of one bat (`TURN`), from where the ball can be thrown home.
const LAP: readonly Stop[] = [
  [2.89, 6.22, 'street.sling.right', 1], [-5.05, 4.15, 'street.bank', 1], [2.89, 6.22, 'street.sling.right', 1], [3.75, 0.8, 'street.top', 0], [-1.46, 8.9, 'street.flipper.left', 2],
  [-2.6, 0.8, 'street.top', 0], [5.34, 1.55, 'street.police.roof', 0], [-5.34, 1.55, 'street.firehouse.roof', 0], [2.4, 0.8, 'street.top', 0], [-1.46, 8.9, 'street.flipper.left', 2],
  [3.2, 0.8, 'street.top', 0], [1.46, 8.9, 'street.flipper.right', 3], [-2.89, 6.22, 'street.sling.left', 1], [2.0, 0.8, 'street.top', 0], [-1.46, 8.9, 'street.flipper.left', 2],
  [0, 0.8, 'street.top', 0], [1.46, 8.9, 'street.flipper.right', 3], [-3.4, 0.8, 'street.top', 0], [2.89, 6.22, 'street.sling.right', 1], [-5.05, 4.8, 'street.bank', 1]
]
const SIDES: Record<string, string> = {
  'street.sling.right': 'street.sling.left', 'street.sling.left': 'street.sling.right', 'street.flipper.left': 'street.flipper.right', 'street.flipper.right': 'street.flipper.left',
  'street.police.roof': 'street.firehouse.roof', 'street.firehouse.roof': 'street.police.roof'
}
export const mirrored = (p: Stop): Stop => [-p[0], p[1], SIDES[p[2]] ?? p[2], p[3] === 2 ? 3 : p[3] === 3 ? 2 : p[3]]
const FIRST = 2
const SECOND = LAP.slice(FIRST + 1, LAP.length - 1).map(mirrored)
const TURN = 1
export const STREET_RUN: readonly Stop[] = [...LAP, LAP[0]!, ...SECOND.slice(0, TURN), LAP[0]!, ...SECOND.slice(TURN + 1)]
// Where that run ends: in the mouth of the firehouse, from below. The ball is thrown there only from a stop this far right of the middle, in balls `[from, to]`, where nothing stands in the way.
export const STREET_END: Stop = [-4.95, 4.5, 'street.firehouse', 1]
export const STREET_GATE = [2, 4.5]

// One ball on a route: the stop it flies to, the second it was thrown, the second it is due, the throws it has had at this stop.
export type Run = [number, number, number, number]

export interface Thrown { run: Run; kick: number[] | null; name: string | null; bat: number }

const WALL = 0
// The number of the leg that flies home.
export const HOME = 1e6
const OWN = 1
const LEFT = 2
const RIGHT = 3
export const THROUGH = 4

// The throw that reaches a place in so many seconds under the table's slope.
export function arcTo(x: number, y: number, tx: number, ty: number, seconds: number): number[] {
  return [(tx - x) / seconds, (ty - y) / seconds - 0.5 * GRAVITY * seconds]
}

// What a ball on a route does on this step. `x`, `y`: the ball, in balls from the middle and down the tier; `vx`, `vy` its speed; `struck`: the machine named a strike of this ball on the step before. `home`: when given, the ball's next throw is to this stop and its last; with `gate`, only from a stop between these two places across the table and, when it has four numbers, between the last two down the tier; with `by`, the throw home is slowed so that the ball is there at that second, never sped up. `speed`: balls a second on a leg, and `gap`: the least seconds between two throws, when not the route's own. Gives the run after the step, the throw if the ball is thrown on, the thing the page should name a strike on if the ball reached a wall, and the bat to raise (1 left, 2 right, 0 none).
export function routeStep(route: readonly Stop[], run: Run | undefined, x: number, y: number, vx: number, vy: number, t: number, struck: boolean, home: Stop | null = null, gate: readonly number[] | null = null, by = 0, speed = ROUTE.speed, gap = ROUTE.gap): Thrown {
  const leg = run ? run[0] : -1
  const stop = leg === HOME ? home : leg >= 0 ? route[leg % route.length]! : null
  const far = stop ? Math.hypot(stop[0] - x, stop[1] - y) : 0
  const rested = !run || t - run[1] >= gap
  const bat = run && stop && (stop[3] === LEFT || stop[3] === RIGHT) && far < ROUTE.swing ? stop[3] - 1 : 0
  const kind = stop ? stop[3] : WALL
  const batted = kind === LEFT || kind === RIGHT
  const near = kind !== OWN && (far < (batted ? ROUTE.bat : ROUTE.same) || (batted && vy < 0 && far < ROUTE.reach))
  const own = struck && far < ROUTE.reach
  const lost = run !== undefined && rested && !near && !own && (struck || t >= run[2] + ROUTE.late || Math.hypot(vx, vy) < speed * ROUTE.slow)
  if (run && !(rested && (near || own || lost))) return { run, kick: null, name: null, bat }
  const again = lost && (leg === HOME || run![3] < ROUTE.tries)
  if (leg === HOME && !again) return { run: run!, kick: null, name: null, bat }
  const next = again ? leg : home && (!gate || !stop || (stop[0] >= gate[0]! && stop[0] <= gate[1]! && (gate.length < 4 || (stop[1] >= gate[2]! && stop[1] <= gate[3]!)))) ? HOME : leg + 1
  const to = next === HOME ? home! : route[next % route.length]!
  const d = Math.max(1e-6, Math.hypot(to[0] - x, to[1] - y))
  const over = to[3] === THROUGH ? 0 : ROUTE.over
  const aim = [to[0] + ((to[0] - x) / d) * over, to[1] + ((to[1] - y) / d) * over]
  let seconds = (d + over) / speed
  if (next === HOME && by > 0) seconds = Math.max(seconds, ((by - t) * (d + over)) / d)
  let v = arcTo(x, y, aim[0]!, aim[1]!, seconds)
  for (let i = 0; i < 4 && Math.hypot(v[0]!, v[1]!) > ROUTE.most; i++) {
    seconds *= Math.hypot(v[0]!, v[1]!) / ROUTE.most
    v = arcTo(x, y, aim[0]!, aim[1]!, seconds)
  }
  const reached = stop !== null && !again && !own && near
  return { run: [next, t, t + (d / (d + over)) * seconds, again ? run![3] + 1 : 0], kick: v, name: reached && (kind === WALL || kind === LEFT || kind === RIGHT) ? stop![2] : null, bat }
}
