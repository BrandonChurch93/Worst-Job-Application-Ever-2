import * as film from '../../config'
import { stepHz } from '../../config'

// The film's rest on the result screen, where the arrow lies spent, pants, gathers himself and rises before he goes to Continue. The poses are the cursor's own: the page only tells it the time, every step from the ball's opening to the scene's end. Each list is `[as built, with the rest, with the rest in the near view]`. `leave` and `travel`: the seconds before the press at which the pointer leaves the port and the seconds it takes to the button. `out`: the seconds before the press at which the view begins to go back to the page's own. `card`: the seconds before the press at which the card begins to rise. `in`: the scene's second at which the view begins to go nearer, as the ball rolls into the port, and the seconds that move takes. `back`: the seconds the move back to the page's own view takes, as the list. `lies`: how far south of the middle of the page's own view the ball is as the near view's move in begins, in ball widths. `stand`: the seconds he stands, up, before the near view begins to go back; below nought, the seconds the view has been going back when he is up. `lift`: the seconds before he is up at which his body first leaves the dish. `hair`: seconds a shot begins before its frame, so that the frame is in it.
export const SPENT = { leave: [1.2, 1.5, 4.7], travel: [0.9, 1.2, 4.4], out: [0, 2.1, 7.25], card: [1.5, 1.5, 6.05], in: [37.7602, 1.0231], back: [0, 0.6, 1.05], stand: 0, lift: 104 / 60, lies: 6.4792, hair: 0.0001, soon: 18 / 60, early: 12 / 60, slide: [10, 0.12, 0.25, 4] }
// `early`: the seconds before `out` at which the near view begins to go back, so that the move is longer and ends where it did; the pointer's own clock still counts from `out`.
// `soon`: the seconds sooner the card begins to rise in the near view when the film's own value PINBALL_CARD says 'soon', so that it rises, whole, while the view goes back to the page's own; without that value it rises when the view is the page's own again.
// In the near view the clear ball's two halves are gone from sight when the shell is the first number of the way open, fading over the second number before that; as built they sink out of sight later.
export const PARTED = [0.4167, 0.3333]
// The share of the shell's opening after which the ball lets him out: in the near view as soon as the halves are gone from sight, so that he never stands in the port alone; as built when it is wholly open.
export const lets = (): number => (rested === 2 ? PARTED[0]! : 1)
// The seconds by which that lets him out before the shell is wholly open, counted in whole steps as the page counts the opening: the card waits them as well, so that it begins on the step it does as built. `whole` is the seconds the shell takes to open.
export const spared = (whole: number): number => {
  let [sum, steps, early] = [0, 0, -1]
  while (sum < whole) {
    sum += 1 / stepHz
    steps++
    if (early < 0 && sum >= whole * lets()) early = steps
  }
  return (steps - early) / stepHz
}
// The seconds the film's own values give the scene for the rest, and which view it is seen in: 'near' on him in the port, the card rising only when he is up and the view is the page's own again; 'lean' from the south with the card over him; 'above' straight down on port and card; 'straight' the scene as built, with no rest. Without those values the scene is as built.
const seconds = (film as { PINBALL_REST?: number }).PINBALL_REST ?? 0
export const view = seconds > 0 ? (film as { PINBALL_VIEW?: string }).PINBALL_VIEW ?? 'straight' : 'straight'
// Which of the three the film has: 0 as built, 1 the rest, 2 the rest in the near view.
export const rested = view === 'near' ? 2 : view === 'lean' || view === 'above' ? 1 : 0
const sooner = rested === 2 && (film as { PINBALL_CARD?: string }).PINBALL_CARD === 'soon' ? SPENT.soon : 0

// The seconds before the press at which he is up: where the view begins to go back, and in the near view `stand` before that.
const up = SPENT.out[rested]! + (rested === 2 ? SPENT.stand : 0)

export const spend = (cursor: object, since: number, until: number): void => {
  if (rested > 0) (cursor as { spent?: (since: number, until: number, out: number, card?: number) => void }).spent?.(since, until, up, rested === 2 ? SPENT.out[2]! - SPENT.card[2]! - sooner : undefined)
}

// The share of the way from the port to the button the pointer has gone at a share of the time it has for it: the cursor's own where it has one, a spent body's trudge, and else `even`.
export const way = (cursor: object | null, k: number, even: number): number => (rested > 0 ? (cursor as { trudge?: (k: number) => number } | null)?.trudge?.(k) ?? even : even)

// Whether the card may begin to rise, `opened` seconds after the ball's opening: as built it rises as soon as `due` seconds have gone; in the near view it waits the seconds that view adds before the press, taken half a step late, so that it begins on the same step of its frame as it does as built and rises the same, only later.
export const cardUp = (opened: number, due: number): boolean => opened >= due + (rested === 2 ? seconds - (SPENT.card[2]! + sooner - SPENT.card[0]!) + 0.5 / stepHz : 0)

// Whether this is the step at which his body first leaves the dish, `until` seconds before the press: in the near view only, where the sound of his peeling up belongs to his rise and not to the half second after the ball opens. `lift` is the seconds before he is up at which that is.
export const leaves = (until: number): boolean => rested === 2 && until <= up + SPENT.lift + SPENT.hair

export const spentShots = (press: number): [number, string, number][] => (rested > 0 ? [[SPENT.in[0]! - SPENT.hair, `spent-${view}`, SPENT.in[1]!], [press - SPENT.out[rested]! - (rested === 2 ? SPENT.early : 0) - SPENT.hair, 'follow', SPENT.back[rested]!]] : [])

// The near view and the move out of it slid east so that the page's own west edge stays out of the picture: `slide` is the most page pixels in the move out, the share of that move by which the slide is all there, how late it lets go (the power of what is left of the move), and the page pixels the near view itself is slid. `k` is how far the move out has gone; `into`, how far the move in has come, takes its place while the view comes to him.
export const slid = <T extends { eye: [number, number, number]; target: [number, number, number] }>(pose: T, k: number, into = 1): T => {
  const u = Math.min(1, Math.max(0, k) / SPENT.slide[1]!)
  const by = rested === 2 ? into * (SPENT.slide[3]! + (SPENT.slide[0]! - SPENT.slide[3]!) * u * u * (3 - 2 * u)) * Math.pow(Math.max(0, 1 - k), SPENT.slide[2]!) : 0
  return by > 0 ? { ...pose, eye: [pose.eye[0] + by, pose.eye[1], pose.eye[2]], target: [pose.target[0] + by, pose.target[1], pose.target[2]] } : pose
}

// Whether a shot of the film is one of the rest's own views.
export const restView = (shot: string): boolean => shot.startsWith('spent-')

// A view part of the way from one view to another, each given as its eye and the place it looks at, for a move between a far view and a near one: the distance to the place looked at goes by even shares of itself, so that what is seen grows or shrinks at one pace; the angle between the view and the page's upright goes straight from one to the other, so that a leaning view does not shed most of its lean at the start; and the place looked at goes as the distance does, so that one place of the page keeps its place in the picture through the whole move, everything else goes straight from or to it, and nothing beyond the page's edge comes into the picture.
export const tipped = (a: readonly number[], from: readonly number[], b: readonly number[], to: readonly number[], k: number): { eye: [number, number, number]; target: [number, number, number] } => {
  const o = [a[0]! - from[0]!, a[1]! - from[1]!, a[2]! - from[2]!]
  const p = [b[0]! - to[0]!, b[1]! - to[1]!, b[2]! - to[2]!]
  const first = Math.hypot(o[0]!, o[1]!, o[2]!)
  const last = Math.hypot(p[0]!, p[1]!, p[2]!)
  const far = first * Math.pow(last / first, k)
  const done = Math.abs(last - first) > SPENT.hair ? (first - far) / (first - last) : k
  const at = [0, 1, 2].map((i) => from[i]! + (to[i]! - from[i]!) * done) as [number, number, number]
  const lean = Math.atan2(Math.hypot(o[0]!, o[1]!), o[2]!) * (1 - k) + Math.atan2(Math.hypot(p[0]!, p[1]!), p[2]!) * k
  const x = o[0]! + (p[0]! - o[0]!) * k
  const y = o[1]! + (p[1]! - o[1]!) * k
  const flat = Math.hypot(x, y) || 1
  return { eye: [at[0] + (far * Math.sin(lean) * x) / flat, at[1] + (far * Math.sin(lean) * y) / flat, at[2] + far * Math.cos(lean)], target: at }
}

// The near view's move in rides with the ball: both ends of the move are carried, whole, by the ball. `pose` is one end, `ball` where the ball is, `home` where the ball is when that end is as it was made: the dish he comes to rest in for the near view, and for the page's own view the place the ball has as the move begins, `lies` south of that view's middle. So the ball goes one straight eased way across the picture, and the near view is its own from the frame he is home.
export const borne = <T extends { eye: [number, number, number]; target: [number, number, number] }>(shot: string, pose: T, ball: readonly number[], home: readonly number[]): T => {
  if (shot !== 'spent-near') return pose
  const by = [ball[0]! - home[0]!, ball[1]! - home[1]!]
  return { ...pose, eye: [pose.eye[0] + by[0]!, pose.eye[1] + by[1]!, pose.eye[2]], target: [pose.target[0] + by[0]!, pose.target[1] + by[1]!, pose.target[2]] }
}
