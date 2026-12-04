// scratch, unread, imported by nothing. Would be the new file src/scenes/pinball/kit/whole.ts on the base 6ce7219d (replaces none). Its switch heroWhole lies in the lines for wiring beside this file and is laid nowhere. Below this line: my machine's copy, md5 00014823b61f5049bc5c127c94ad868e.
// PINBALL SCENE, the pinball builder's file: he, his glass and the steel ball WHOLE on every frame (ruling T123 j, k). The film draws a frame from
// moments inside it, one for each sample of the open shutter, and the lens moves between them; a thing that stands still on the table is then smeared
// by the lens's own travel. Here the frame's whole number is given, and the three are put, for the lens of a moment inside the frame, where the lens
// of the frame's first instant saw them: on the same spot of the picture and as far from the eye. Nothing else of the list is touched.
import type { CursorPose } from '../../../cursor/body'
import { basis, toWorld } from '../../../stage/camera'
import type { CameraPose, DrawList, Shape } from '../../../stage/types'

type V3 = [number, number, number]

// The take's frames are written to a millionth: a moment that near under a whole frame is that frame.
const WRITTEN = 1e-6
export const wholeOf = (n: number): number => Math.floor(n + WRITTEN)

// What is drawn once a frame: his glass by its name on the list, a steel ball by the stem of its name, and the arrow.
export const ONCE = { glass: 'ball.clear', steel: 'ball.steel.' }

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const reach = (pose: CameraPose): number => Math.tan((pose.fov * Math.PI) / 360)

// A place, in the stage's own measure, that the lens `now` sees where the lens `was` saw `p`.
export const seenAs = (p: V3, was: CameraPose, now: CameraPose): V3 => {
  const a = basis(was), b = basis(now), k = reach(now) / reach(was)
  const d: V3 = [p[0] - was.eye[0], p[1] - was.eye[1], p[2] - was.eye[2]]
  const r = dot(d, a.right) * k, u = dot(d, a.up) * k, f = dot(d, a.forward)
  return [now.eye[0] + b.right[0] * r + b.up[0] * u + b.forward[0] * f, now.eye[1] + b.right[1] * r + b.up[1] * u + b.forward[1] * f, now.eye[2] + b.right[2] * r + b.up[2] * u + b.forward[2] * f]
}

const middle = (s: Shape): V3 => toWorld(s.x + s.w / 2, s.y + s.h / 2, (s.z0 + s.z1) / 2)
const shift = (p: V3, was: CameraPose, now: CameraPose): V3 => { const q = seenAs(p, was, now); return [q[0] - p[0], q[1] - p[1], q[2] - p[2]] }
const moved = (s: Shape, d: V3): Shape => ({ ...s, x: s.x + d[0], y: s.y - d[1], z0: s.z0 + d[2], z1: s.z1 + d[2] })

// The list and the arrow of a whole frame as the lens `now` is to be shown them. The arrow goes with his glass, by the glass's own shift, so that
// his seat in it is the whole frame's.
export const onceSeen = (list: DrawList, arrow: CursorPose | null, was: CameraPose, now: CameraPose): { list: DrawList; arrow: CursorPose | null } => {
  const glass = list.find((s) => s.id === ONCE.glass)
  const his = glass ? shift(middle(glass), was, now) : arrow ? shift(toWorld(arrow.x, arrow.y, arrow.z), was, now) : null
  const out = list.map((s) => (s.id === ONCE.glass && his ? moved(s, his) : s.id.startsWith(ONCE.steel) ? moved(s, shift(middle(s), was, now)) : s))
  return { list: out, arrow: arrow && his ? { ...arrow, x: arrow.x + his[0], y: arrow.y - his[1], z: arrow.z + his[2] } : arrow }
}
