import type { CameraPose } from '../../stage/types'
import { stepHz } from '../../config'

// The film's view between two steps of the machine. The machine steps `stepHz` times a second and the shutter's samples fall between the steps; the view is known at the steps only.
// `Seen` holds the views of the last two steps that were drawn, each with the step's time and the name of its shot.
export type Seen = { time: number; shot: string; pose: CameraPose }[]

// `same`: two times nearer than this share of a step are the same step. `end`: a share of the step this near 0 or 1 is the step itself.
export const LENS = { same: 0.25, end: 1e-6 }

const near = (a: number, b: number): boolean => Math.abs(a - b) < LENS.same / stepHz

// Keeps the view of the step at `time`.
export function keep(seen: Seen, time: number, shot: string, pose: CameraPose): void {
  if (seen.length > 0 && near(seen[seen.length - 1]!.time, time)) seen.pop()
  seen.push({ time, shot, pose })
  while (seen.length > 2) seen.shift()
}

const mix = (a: number, b: number, u: number): number => a + (b - a) * u
const mix3 = (a: [number, number, number], b: [number, number, number], u: number): [number, number, number] => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]

// The view at the film's time `at`, when the machine stands at the step whose time is `time` and whose view is `now`: between the view of the step before and `now`, by the share of the step that has passed.
// Null across a cut, where the step before was not drawn, and where `at` is not inside that step.
export function between(seen: Seen, time: number, shot: string, now: CameraPose, at: number): CameraPose | null {
  const was = seen.find((k) => near(k.time, time - 1 / stepHz))
  const u = 1 - (time - at) * stepHz
  if (!was || was.shot !== shot || u <= LENS.end || u >= 1 - LENS.end) return null
  const out: CameraPose = { ...now, eye: mix3(was.pose.eye, now.eye, u), target: mix3(was.pose.target, now.target, u), fov: mix(was.pose.fov, now.fov, u) }
  if (was.pose.up && now.up) out.up = mix3(was.pose.up, now.up, u)
  if (was.pose.focus !== undefined && now.focus !== undefined) out.focus = mix(was.pose.focus, now.focus, u)
  if (was.pose.aperture !== undefined && now.aperture !== undefined) out.aperture = mix(was.pose.aperture, now.aperture, u)
  return out
}
