import { config, filmUncut } from '../../config'

// The film's shots that move where the shot list names a standing view: one eased move over the whole shot, from the view's own place to the place given here. `shot` is the view's name in the shot list and `nth` which of its shots in turn, from 0. `tier` is the floor the place is measured on, and `eye` and `at` are where the lens is and where it looks when the shot ends, as `[across from the middle, down the tier, up]` in balls. `from`, where a move has it, is where the shot starts in the film in place of the view's own place, given the same way.
export interface Move { shot: string; nth: number; tier: number; eye: [number, number, number]; at: [number, number, number]; from?: { eye: [number, number, number]; at: [number, number, number] }; flat?: boolean; round?: boolean; ease?: number; slack?: number; lead?: number; bow?: number; sag?: number }
export const MOVES: Move[] = [
  { shot: 'table-replyall', nth: 0, tier: 1, eye: [2.6, 9.8, 4.8], at: [2.8, 4.4, -2], from: { eye: [0.2, 12.0, 5.2], at: [0.3, 6.8, -2] } },
  { shot: 'street-gate', nth: 0, tier: 2, eye: [-0.8, 4.5, 1.2], at: [0, 0.6, -2.6] },
  { shot: 'street-coil', nth: 0, tier: 2, round: true, ease: 0, slack: 0.54, lead: 0.06, bow: 0.09, sag: 0.16, eye: [4.42, 2.8, 1.11], at: [5.14, 5.85, -1.55] },
  { shot: 'spent-lean', nth: 0, tier: 2, eye: [-2.1, 31.11, 17.75], at: [-2.1, 18.75, 0.1], from: { eye: [-1.64, 32.36, 19.03], at: [-1.64, 19.1, 0.1] } },
  { shot: 'spent-near', nth: 0, tier: 2, eye: [-6.88, 22.348, 7.792], at: [-6.88, 17.9, 0.1], from: { eye: [-6.88, 22.526, 8.1], at: [-6.88, 17.9, 0.1] } },
  { shot: 'spent-above', nth: 0, tier: 2, flat: true, eye: [-2.15, 17.7, 22.19], at: [-2.15, 17.7, 0.1], from: { eye: [-2.15, 17.7, 24.36], at: [-2.15, 17.7, 0.1] } }
]

// A move that goes round: the lens keeps to the place it looks at and swings round it the short way, its distance out and its height over that place each going evenly from the first to the last, where a plain move goes straight from place to place. A move with `round` goes so. `ease`: the share of the move's way that goes by the smooth ease, the rest at an even pace; without it the whole move is eased. `slack`: the share by which the swing turns faster than even at the share `lead` of the move and slower half the move later. `bow` and `sag`: how much further out and how much lower the lens is at the middle of the move, in page pixels.
export const swung = (a: readonly number[], ta: readonly number[], b: readonly number[], tb: readonly number[], k: number, slack = 0, lead = 0, bow = 0, sag = 0): [number, number, number] => {
  const mix = (p: number, q: number): number => p + (q - p) * k
  const turned = k + (slack * (Math.sin(2 * Math.PI * (k - lead)) + Math.sin(2 * Math.PI * lead))) / (2 * Math.PI)
  const mid = Math.sin(Math.PI * k) ** 2
  const from = Math.atan2(a[1]! - ta[1]!, a[0]! - ta[0]!)
  const to = Math.atan2(b[1]! - tb[1]!, b[0]! - tb[0]!)
  const way = Math.atan2(Math.sin(to - from), Math.cos(to - from))
  const out = mix(Math.hypot(a[0]! - ta[0]!, a[1]! - ta[1]!), Math.hypot(b[0]! - tb[0]!, b[1]! - tb[1]!)) + bow * mid
  return [mix(ta[0]!, tb[0]!) + out * Math.cos(from + way * turned), mix(ta[1]!, tb[1]!) + out * Math.sin(from + way * turned), mix(a[2]!, b[2]!) - sag * mid]
}

// `sooner`: the seconds sooner the shot is counted as begun than the shot list says, where the film as built began it that much sooner: the move is then where it is as built at each instant, and the shot only shows less of its start.
export const moveAt = (film: readonly (readonly [number, string, number])[], i: number, time: number, sooner = 0): { move: Move; k: number } | null => {
  const name = film[i]![1]
  let nth = 0
  for (let j = 0; j < i; j++) if (film[j]![1] === name) nth++
  const move = MOVES.find((m) => m.shot === name && m.nth === nth)
  if (!move) return null
  const begun = film[i]![0] - sooner
  const u = Math.max(0, Math.min(1, (time - begun) / Math.max(1e-6, film[Math.min(i + 1, film.length - 1)]![0] - begun)))
  const whole = u * u * (3 - 2 * u)
  return { move, k: move.ease === undefined ? whole : move.ease * whole + (1 - move.ease) * u }
}

// The film's standing views that drift: one eased move over the whole shot, from the view's own place to a place this far from it. `shot` and `nth` are as in `MOVES`. `eye` and `at` are how far the lens and the place it looks at have gone when the shot ends, as `[across, down the page, up]` in balls. A drift with a `key` is at the view's own place at that key's instant, and `eye` and `at` are how far it has gone from there when the shot ends: the view of the whole table comes in slowly, then pushes toward the plunger's lane as the ball is loaded. The views from over the apron (the low views of the Street tier and the view of the save) keep the lens where it is and turn the look only: tests/pinball-stage-out.test.ts and tests/pinball-stage.test.ts hold their lens to the named camera's place. The near view of the tray turns the look only as well: the frenzy's scouted strike is saved with its place as seen from the lens, and that saved place stays as it was. The move runs over the film's own seconds, so it does not jump where the scene's clock skips. `DRIFT.ease` is the share of the move that is eased; the rest goes at an even speed, so the lens is under way on the first frame after the cut.
export const DRIFT = { ease: 0.3 }
// A drift with a key gathers speed over the whole shot: `even` is the share of its way that it goes at an even pace, the rest by the cube of the shot's share, so that it is short of its own place by less than half the way at the cut and is fastest at the next cut. Across the table it goes only after the key, by the square of the share of the time left, so that the machine stays in the middle until then.
export const KEYED = { even: 0.3 }
export interface Drift { shot: string; nth: number; eye: [number, number, number]; at: [number, number, number]; key?: string }
export const DRIFTS: Drift[] = [
  { shot: 'table-wide', nth: 0, eye: [3.77, -5.42, -1.46], at: [3.77, 2.5, 0], key: 'table-wide' },
  { shot: 'tier-3', nth: 0, eye: [2, 11.5, -24], at: [0.3, -2, 0] },
  { shot: 'corporate-low', nth: 0, eye: [0.5, -0.4, 0], at: [0.15, 0, 0] },
  { shot: 'office-low', nth: 0, eye: [-0.9, -0.5, 0.1], at: [-0.2, 0, 0] },
  { shot: 'table-nest', nth: 0, eye: [0, 0, 0], at: [-0.4, 0.5, 0] },
  { shot: 'street-low', nth: 0, eye: [0, 0, 0], at: [0.8, 0, 0] },
  { shot: 'street-low', nth: 1, eye: [0, 0, 0], at: [-0.6, 0, 0] },
  { shot: 'street-low', nth: 2, eye: [0, 0, 0], at: [0.7, 0, 0] },
  { shot: 'street-low', nth: 3, eye: [0, 0, 0], at: [1.0, 0, 0] },
  { shot: 'table-save', nth: 0, eye: [0, 0, 0], at: [-0.5, 0, 0] },
  { shot: 'street-low', nth: 4, eye: [0, 0, 0], at: [-0.6, 0, 0] },
  { shot: 'street-low', nth: 5, eye: [0, 0, 0], at: [0.5, 0, 0] }
]

const eased = (u: number): number => DRIFT.ease * u * u * (3 - 2 * u) + (1 - DRIFT.ease) * u
const gathered = (u: number): number => KEYED.even * u + (1 - KEYED.even) * u * u * u
// The film's second at which a key of the film lies: a drift that names a key is at the view's own place at that instant, short of it before and past it after, so that the key is shown from the named camera's place.
export const keyTime = (id: string): number => {
  const key = (config.keys as { id: string; beat: string; at: number }[]).find((k) => k.id === id)!
  const beat = filmUncut.beats.find((b) => b.id === key.beat)!
  return beat.from + (beat.to - beat.from) * key.at
}

// Whether a view's drift names a key: in the film such a view's named camera is the drifting one while its shot lasts.
export const keyed = (name: string): boolean => DRIFTS.some((d) => d.shot === name && d.key !== undefined)

export const driftAt = (film: readonly (readonly [number, string, number])[], i: number, time: number, clock: (scene: number) => number): { drift: Drift; k: number; across?: number } | null => {
  const name = film[i]![1]
  let nth = 0
  for (let j = 0; j < i; j++) if (film[j]![1] === name) nth++
  const drift = DRIFTS.find((m) => m.shot === name && m.nth === nth)
  if (!drift) return null
  const from = clock(film[i]![0])
  const u = Math.max(0, Math.min(1, (clock(time) - from) / Math.max(1e-6, clock(film[Math.min(i + 1, film.length - 1)]![0]) - from)))
  const home = drift.key ? Math.max(0, Math.min(1, (keyTime(drift.key) - from) / Math.max(1e-6, clock(film[Math.min(i + 1, film.length - 1)]![0]) - from))) : 0
  if (!drift.key) return { drift, k: eased(u) }
  return { drift, k: (gathered(u) - gathered(home)) / (1 - gathered(home)), across: Math.max(0, (u - home) / Math.max(1e-6, 1 - home)) ** 2 }
}

// The film's views that start away from their own place and come to it before a hit. `shot` and `nth` are as in `MOVES`. `eye` and `at` are how far the lens and the place it looks at are from the view's own place on the shot's first frame, as `[across, down the page, up]` in balls, and `seconds` is the film's seconds from the cut in which they come home, eased by the same share as a drift. After that the view is its own again.
export interface Lead { shot: string; nth: number; seconds: number; eye: [number, number, number]; at: [number, number, number] }
export const LEADS: Lead[] = [{ shot: 'ride', nth: 0, seconds: 0.25, eye: [0, 0, -0.5], at: [0, 0, 0] }]

export const leadAt = (film: readonly (readonly [number, string, number])[], i: number, time: number, clock: (scene: number) => number): { lead: Lead; k: number } | null => {
  const name = film[i]![1]
  let nth = 0
  for (let j = 0; j < i; j++) if (film[j]![1] === name) nth++
  const lead = LEADS.find((m) => m.shot === name && m.nth === nth)
  if (!lead) return null
  const u = (clock(time) - clock(film[i]![0])) / lead.seconds
  if (u < 0 || u >= 1) return null
  return { lead, k: 1 - DRIFT.ease * u * u * (3 - 2 * u) - (1 - DRIFT.ease) * u }
}

export const partWay = (a: readonly number[], b: readonly number[], k: number): [number, number, number] => [a[0]! + (b[0]! - a[0]!) * k, a[1]! + (b[1]! - a[1]!) * k, a[2]! + (b[2]! - a[2]!) * k]

// The nearer view at the save, in the film. `on`: 1 is this view, 0 is the low view of the Street tier as it stands. `shot` and `nth` are as in `MOVES`. `eye`: where the lens ends, as `[across from the middle, down the tier, up]` in balls on floor `tier`. `seconds`: the film's seconds from the cut in which it gets there, fast at first and slowing into its place, so that the move is under way before the bat's blow. `look`: the share of the way the look goes from the view's own place to the clear ball; `under`: how far below the ball's middle it looks, in balls.
export const SAVE_NEAR = { on: 1, shot: 'street-low', nth: 5, tier: 2, eye: [-1.6, 9.6, -1.4], seconds: 0.25, look: 1, under: 0 }

export const nearAt = (film: readonly (readonly [number, string, number])[], i: number, time: number, clock: (scene: number) => number): number | null => {
  if (!SAVE_NEAR.on || film[i]![1] !== SAVE_NEAR.shot) return null
  let nth = 0
  for (let j = 0; j < i; j++) if (film[j]![1] === SAVE_NEAR.shot) nth++
  if (nth !== SAVE_NEAR.nth) return null
  const u = Math.max(0, Math.min(1, (clock(time) - clock(film[i]![0])) / SAVE_NEAR.seconds))
  return 1 - (1 - u) * (1 - u)
}
