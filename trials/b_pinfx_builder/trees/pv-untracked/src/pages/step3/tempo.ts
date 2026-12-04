import * as film from '../../config'
import { stepHz } from '../../config'
import { filmOf, sceneOf } from './clock'

// The film's slow stretches. `slows`: each `[from, to, rate]`, between these seconds of the scene, taken to the nearest step, the film shows the scene at `rate` of its own speed; `most`: the seconds of film the table of steps is made for; `hair`: how far short of a whole step the sum of rates may fall and still count as one. Film only: the scene's own clock, and with it the machine, plays what it played. Each stretch begins and ends where a film frame begins and its rate is one over a whole number, so that every cut of the scene still falls on the first step of a film frame. The first stretch is the ball's first run down the garage's spiral ramp. `shots`: the views of the first run down the spiral while it is slowed, each the second of the scene a hair before a film frame's first step and the view's name; `plain`: the same stretch where nothing is slowed.
export const TEMPO = { slows: [[29.45, 30.15, 0.5]], most: 60, hair: 1e-9, shots: [[29.5249, 'street-coil'], [30.1332, 'street-low']] as [number, string][], plain: [[29.9666, 'street-low']] as [number, string][] }
// The seconds of film the slow stretches add to the scene, as the film's own values give them: none where the film has no such value, and then no stretch is slowed.
export const slowBy = (film as { PINBALL_SLOW?: number }).PINBALL_SLOW ?? 0

export const slowShots = (): [number, string, number][] => (slowBy > 0 ? TEMPO.shots : TEMPO.plain).map((k) => [k[0], k[1], 0])

const grid = (seconds: number): number => Math.round(seconds * stepHz)

export function rateAt(scene: number): number {
  const n = grid(scene)
  if (slowBy <= 0) return 1
  for (const k of TEMPO.slows) if (n >= grid(k[0]!) && n < grid(k[1]!)) return k[2]!
  return 1
}

const made: { plain: number[]; first: number[] } = { plain: [], first: [] }

const table = (): typeof made => {
  if (made.plain.length > 0) return made
  let n = 0
  let credit = 0
  made.plain.push(0)
  made.first.push(0)
  for (let j = 1; j <= Math.round(TEMPO.most * stepHz); j++) {
    credit += rateAt(sceneOf(n / stepHz))
    if (credit >= 1 - TEMPO.hair) {
      credit -= 1
      n++
      made.first.push(j)
    }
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

export const sceneSlow = (film: number): number => sceneOf(plainStep(Math.round(film * stepHz)) / stepHz)

export function filmSlow(scene: number): number {
  const plain = filmOf(scene)
  const n = Math.round(plain * stepHz)
  const f = table().first
  const j = n < 0 ? 0 : n < f.length ? f[n]! : f[f.length - 1]! + n - (f.length - 1)
  return j / stepHz + plain - n / stepHz
}
