// SCRATCH, UNREAD (order 715). WOULD REPLACE: src/scenes/pinball/s01/lens.ts (md5 b404b8ca5fd0c4e6afa6be134ec341bb at base 6ce7219d, pin_lens's file). Imported by nothing; never to be laid.
// SCRATCH STAND-IN by pin_s01 for the lens of sequence 1 (to rulings T25, T25 b, T28 as far as a stand-in goes), so the span draws before pin_lens's
// views are on the real take. NOT COMMITTED: lens.ts is pin_lens's.
import { toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { BALL } from '../../../table/layout'
import { at as frame } from '../clock'
import { ballAt } from '../kit/path'
import type { Lens } from '../contract'

type V = [number, number, number]
const look = (eye: V, to: V, fov: number): CameraPose => ({ eye: toWorld(eye[0] * BALL, eye[1] * BALL, eye[2] * BALL), target: toWorld(to[0] * BALL, to[1] * BALL, to[2] * BALL), up: [0, 0, 1], fov })
const mix = (a: V, b: V, u: number): V => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const lin = (n: number, a: number, b: number): number => Math.max(0, Math.min(1, (n - a) / (b - a)))
const ease = (u: number): number => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c) }
const CUP_EYE: V = [16.9, 52.0, -0.3]
const CUP_AT: V = [17.5, 42, -3.9]
const WIDE_EYE: V = [8.9, 27.4, 0.5]
const WIDE_AT: V = [8.6, 21.2, -0.6]
const DOOR_EYE: V = [8.9, 25.2, 0.0]
const DOOR_AT: V = [9.5, 21.35, -0.6]
export const lens: Lens = (a) => {
  const n = a.n
  const b = ballAt(n)
  const p: V = [b.x, b.y, b.z + 0.5]
  if (n < frame('shot1.2')) {
    // 1.1, ONE VIEW (T25 point 1): low from the player's end, behind and a little above his glass in the cup, looking up the table over him. It never
    // rests: it presses a little the whole time.
    const u = lin(n, frame('s01'), frame('shot1.2'))
    return look(mix(CUP_EYE, CUP_AT, 0.06 * u), CUP_AT, 44)
  }
  if (n < frame('shot1.3')) {
    // 1.2 (T25 b point 1): high and on the inner side of the bend, him travelling up the screen.
    return look([11.5 + (b.x - 11.5) * 0.5, b.y + 5.5, b.z + 5.5], p, 36)
  }
  // 1.3 (T25 b point 2, T25 point 5): opens wide enough for the left slingshot, his run and the door; presses in through the three turns, a little
  // quicker at each; at the throw it comes back out with him, the left Corporate flipper's tip under him.
  const k = lin(n, frame('doorStrike'), frame('doorThrow'))
  const out = ease(lin(n, frame('doorThrow'), frame('doorThrow') + 4))
  const press = ease(lin(n, frame('sling1'), frame('doorStrike'))) * 0.25 + 0.75 * k * k
  const eye = mix(WIDE_EYE, DOOR_EYE, press)
  const to = mix(mix(WIDE_AT, DOOR_AT, Math.min(1, press * 2)), p, out)
  const back = Math.max(eye[1], b.y + 4.4)
  return look([eye[0] + (9.4 - eye[0]) * out, eye[1] + (back - eye[1]) * out, eye[2] + 0.4 * out], to, 46 - 6 * press)
}
