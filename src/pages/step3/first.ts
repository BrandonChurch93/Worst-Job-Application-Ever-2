import type { CameraPose, Shape } from '../../stage/types'
import { stepHz } from '../../config'
import { ONCE } from '../../table/once'

// The film's views of the last steps, each with the step's time and, where the ball with the arrow is guarded, the middle of that ball, so that a step can name the view and the ball of the first step of its film frame.
export type Views = { time: number; pose: CameraPose; at: number[] | null }[]

const near = (a: number, b: number): boolean => Math.abs(a - b) < ONCE.same / stepHz

// Keeps the view of the step at `time`.
export function hold(views: Views, time: number, pose: CameraPose): void {
  if (views.length > 0 && near(views[views.length - 1]!.time, time)) views.pop()
  views.push({ time, pose, at: null })
  while (views.length > ONCE.kept) views.shift()
}

// Keeps, with the view of the step at `time`, where the ball with the arrow stands: `hero` is its shape.
export function holdBall(views: Views, time: number, hero: Shape): void {
  const k = views.find((q) => near(q.time, time))
  if (k) k.at = [hero.x, hero.y, hero.z0]
}

const numbers = (p: CameraPose): number[] => [p.eye[0] + 960, 540 - p.eye[1], p.eye[2], p.target[0] + 960, 540 - p.target[1], p.target[2], ...(p.up ?? [0, 1, 0]), p.fov]

// The shape of `ONCE` for the step at `time`, which lies `lag` seconds into its film frame. Null where the view of the frame's first step was not kept.
export function firstShape(views: Views, time: number, lag: number): Shape | null {
  const now = views.find((k) => near(k.time, time))
  const first = views.find((k) => near(k.time, time - lag))
  if (!now || !first) return null
  return { id: ONCE.id, part: ONCE.part, kind: 'box', x: first.at?.[0] ?? 0, y: first.at?.[1] ?? 0, w: first.at ? 1 : 0, h: 0, z0: first.at?.[2] ?? 0, z1: first.at?.[2] ?? 0, tone: 'light', v: [...numbers(now.pose), ...numbers(first.pose), lag] }
}
