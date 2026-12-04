// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the hero layer. Which act on which frame. His place is the path's; his look is never stretched or scaled.
// STAND-IN POSES until the kits of pin_pose_1 and pin_pose_2 are here: the acts are the choreography's, what each draws below is a placeholder of the old film's
// seat in the glass.
import { restPose, type CursorPose } from '../../../cursor/body'
import { berth } from '../../../pages/step3/director-arrow'
import { toWorld } from '../../../stage/camera'
import { BALL, FLIP_REACH, table } from '../../../table/layout'
import type { Cell, Cursor } from '../contract'
import * as lensCell from './lens'
import { ballAt, chance, ringFrom, ringGone, since, timeAt, trackAt } from './table'

// How he sits in the glass: how far the face turns to the lens, how far back he lies, how hard a throw presses him to the wall.
const SEAT = { turn: 0.9, back: 5, press: 20, wall: 0.6, lens: 0.8 }
// The acts of this span, by the pose brief's numbers: 5 thrown flat, 6 pinned to the glass, 2 the swing back to a passed thing (the right Office flipper
// as its ring lights: rulings 2, T19), 8 spent and smoking. Act 4, the held point, is called nowhere.
export type Act = 'thrown' | 'pinned' | 'swing' | 'spent'
export const actAt = (n: number): Act => (n >= ringGone() ? 'spent' : n >= ringFrom() ? 'swing' : since('stormStart', n) >= 0 && since('tripleKick', n) < 0 ? 'pinned' : 'thrown')
// The thing he swings back to: the tip of the right Office flipper, in balls.
const flipper = table.flippers.find((f) => f.tier === 1 && f.side === 'right')!
const tipOf = (n: number): [number, number] => {
  const a = (trackAt(`flipper.${flipper.index}`, n) * Math.PI) / 180
  return [flipper.pivot[0] - FLIP_REACH * Math.cos(a), flipper.pivot[1] + FLIP_REACH * Math.sin(a)]
}
const SWING = { frames: 10 }
const TUMBLE = { turns: 9, every: 6, shake: 0.5, shakeHz: 40, spent: 0.9 }

export const cursor: Cursor = (at) => {
  const { n } = at
  const b = ballAt(n), act = actAt(n)
  const speed = Math.hypot(b.vx, b.vy) || 1
  // The wall he is thrown against: behind him, against the way he flies.
  const wall = act === 'thrown' || act === 'pinned' ? [-b.vx / speed, b.vy / speed] : null
  // The swing: his tip comes round, over SWING.frames, to where the flipper's tip lies from him on the page.
  const tip = tipOf(n), to = Math.atan2(tip[0] - b.x, -(tip[1] - b.y)), come = Math.min(1, Math.max(0, (n - ringFrom()) / SWING.frames))
  const lean = act === 'thrown' ? timeAt(n) * TUMBLE.turns + chance(Math.floor(n / TUMBLE.every), 3) : act === 'pinned' ? TUMBLE.shake * Math.sin(timeAt(n) * TUMBLE.shakeHz) : act === 'swing' ? to * come * come * (3 - 2 * come) : TUMBLE.spent
  const pose: Partial<CursorPose> = act === 'swing' ? { acting: 'nervous' } : act === 'spent' ? { acting: 'scared' } : { acting: 'scared', reaction: 'recoil', reactionAt: 0.5 }
  const c = restPose(b.x * BALL, b.y * BALL, { z: b.z * BALL, inBall: true, taken: true, ...pose, lean })
  const w = toWorld(b.x * BALL, b.y * BALL, b.z * BALL + BALL / 2)
  const eye = (lensCell as Cell).lens?.(at)?.eye ?? [w[0], w[1], w[2] + 1000]
  const d = Math.hypot(eye[0] - w[0], eye[1] - w[1], eye[2] - w[2]) || 1
  const e = [(eye[0] - w[0]) / d, (eye[1] - w[1]) / d, (eye[2] - w[2]) / d]
  const f = wall ? [e[0]! * SEAT.lens - wall[0]! * SEAT.wall, e[1]! * SEAT.lens - wall[1]! * SEAT.wall, Math.max(0.2, e[2]!) * SEAT.lens] : [e[0]! * SEAT.turn, e[1]! * SEAT.turn, 1 - SEAT.turn + e[2]! * SEAT.turn]
  const len = Math.hypot(f[0]!, f[1]!, f[2]!) || 1
  for (let i = 0; i < 3; i++) f[i] = f[i]! / len
  c.squash = Math.min(1, c.feel.stretch + (wall ? 0.1 : 0))
  const room = berth(c, c.lean, c.spin, c.squash, f, wall ? SEAT.press : SEAT.back, 0)
  return { ...c, x: c.x + room.x, y: c.y - room.y, z: c.z + room.z, face: { x: f[0]!, y: f[1]!, z: f[2]!, back: room.back } }
}
