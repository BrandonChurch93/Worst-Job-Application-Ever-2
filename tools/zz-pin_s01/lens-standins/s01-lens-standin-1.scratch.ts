// SCRATCH, UNREAD (order 715). WOULD REPLACE: src/scenes/pinball/s01/lens.ts (md5 b404b8ca5fd0c4e6afa6be134ec341bb at base 6ce7219d, pin_lens's file). Imported by nothing; never to be laid.
// SCRATCH STAND-IN by pin_s01 for the lens of sequence 1, so the span draws before pin_lens's file is on the real take. NOT COMMITTED: lens.ts is pin_lens's.
import { toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { BALL } from '../../../table/layout'
import { at as frame } from '../clock'
import { ballAt } from '../kit/path'
import type { Lens } from '../contract'

type V = [number, number, number]
const look = (eye: V, to: V, fov: number): CameraPose => ({ eye: toWorld(eye[0] * BALL, eye[1] * BALL, eye[2] * BALL), target: toWorld(to[0] * BALL, to[1] * BALL, to[2] * BALL), up: [0, 0, 1], fov })
const mix = (a: V, b: V, u: number): V => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const ease = (u: number): number => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c) }
const DOOR_EYE: V = [8.7, 26.2, 0.15]
const DOOR_AT: V = [9.6, 21.3, -0.6]
export const lens: Lens = (a) => {
  const n = a.n
  const b = ballAt(n)
  const p: V = [b.x, b.y, b.z + 0.5]
  if (n < frame('shot1.2')) {
    // 1.1: near on him in the cup, the apron behind; rises along his look, back and up the table.
    const u = ease((n - frame('lampPlate')) / (frame('launch') - frame('lampPlate')))
    return look(mix([b.x - 1.4, b.y + 3.4, b.z + 2.6], [13.2, 57, 13], u), mix(p, [10, 36, -2], u), 35)
  }
  // 1.2: follows him up the lane and round the arc; no cut into the door: it comes to rest low at the carpet's foot as the door takes him (rulings 2, T4).
  const u = ease((n - frame('laneOut')) / (frame('doorStrike') - frame('laneOut')))
  const follow = look([b.x + 1.6, b.y + 5.5, b.z + 3.9], [b.x - 0.6, b.y - 2.5, b.z + 0.5], 40)
  // T25 point 5 (scratch): the lens presses in on the door through the three turns, a little quicker at each, and comes back out with him at the throw.
  const span = frame('doorThrow') - frame('doorStrike')
  const k = Math.max(0, Math.min(1, (n - frame('doorStrike')) / span))
  const back = ease((n - frame('doorThrow')) / (frame('tipTouch') - frame('doorThrow')))
  const press = 0.3 * k * k * (1 - back) + 0.04 * k
  const still = look(mix(DOOR_EYE, DOOR_AT, press), DOOR_AT, 40)
  return { ...still, eye: mix(follow.eye, still.eye, u), target: mix(follow.target, still.target, u) }
}
