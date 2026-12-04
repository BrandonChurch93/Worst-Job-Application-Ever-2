import order from '../../film-order.json'
import { stepHz } from '../../config'
import { sceneOf } from './clock'

// The film's slow stretches. `slows`: each `[from, to, rate]`, between these seconds of the scene, taken to the nearest step, the film shows the scene at `rate` of its own speed; `most`: the seconds of film the table of steps is made for; `hair`: how far short of a whole step the sum of rates may fall and still count as one. Film only: the scene's own clock, and with it the machine, plays what it played. Each stretch begins and ends where a film frame begins and its rate is one over a whole number, so that every cut of the scene still falls on the first step of a film frame. The first stretch is the ball's first run down the garage's spiral ramp. `shots`: the views of the first run down the spiral while it is slowed, each the second of the scene a hair before a film frame's first step and the view's name; `plain`: the same stretch where nothing is slowed. `landed`: the seconds after the ball has opened by which his landing is over; from then the page counts those seconds and the machine's as the film as built does, the added seconds more, so that all he does from there to the press falls on the frames it has as built.
export const TEMPO = { slows: [[29.45, 30.15, 0.5]], most: 60, hair: 1e-9, shots: [[29.5249, 'street-coil'], [30.1332, 'street-low']] as [number, string][], plain: [[29.9666, 'street-low']] as [number, string][], landed: 1 }
// Whether the film slows them: only where src/film-order.json holds the value `pinballTempo` and it is on. Without it no stretch is slowed and the scene is as built.
const on = (order as { pinballTempo?: { on?: boolean } }).pinballTempo?.on === true
// The seconds of film the slow stretches add before the scene's later moments, counted in whole steps; none where the film does not slow them.
export const slowBy = on ? TEMPO.slows.reduce((sum, k) => sum + (Math.round((k[1]! - k[0]!) * stepHz) * (1 / k[2]! - 1)) / stepHz, 0) : 0

export const slowShots = (): [number, string, number][] => (slowBy > 0 ? TEMPO.shots : TEMPO.plain).map((k) => [k[0], k[1], 0])

const grid = (seconds: number): number => Math.round(seconds * stepHz)

export function rateAt(scene: number): number {
  const n = grid(scene)
  if (slowBy <= 0) return 1
  for (const k of TEMPO.slows) if (n >= grid(k[0]!) && n < grid(k[1]!)) return k[2]!
  return 1
}

const made: { plain: number[]; from: number } = { plain: [], from: -1 }

const table = (): typeof made => {
  if (made.plain.length > 0) return made
  let n = 0
  let credit = 0
  made.plain.push(0)
  for (let j = 1; j <= Math.round(TEMPO.most * stepHz); j++) {
    credit += rateAt(sceneOf(n / stepHz))
    if (credit >= 1 - TEMPO.hair) {
      credit -= 1
      n++
    }
    if (made.from < 0 && n === made.plain[made.plain.length - 1]) made.from = j
    made.plain.push(n)
  }
  return made
}

const plainStep = (j: number): number => {
  const t = table().plain
  return j < 0 ? 0 : j < t.length ? t[j]! : t[t.length - 1]! + j - (t.length - 1)
}

export const heldAt = (film: number): boolean => {
  const j = Math.round(film * stepHz)
  return j > 0 && plainStep(j) === plainStep(j - 1)
}

export const sceneSlow = (film: number): number => (early(film) ? sceneOf(film) : sceneOf(plainStep(Math.round(film * stepHz)) / stepHz))

// Whether a second of the film lies before the first held step: there the film is as built, to the last digit.
export const early = (film: number): boolean => slowBy <= 0 || Math.round(film * stepHz) < table().from

// The second of the film as built at which the scene stood where it stands at this second of the film: what is listed or timed on the film as built is asked by it.
export const builtAt = (film: number): number => (early(film) ? film : plainStep(Math.round(film * stepHz)) / stepHz)
