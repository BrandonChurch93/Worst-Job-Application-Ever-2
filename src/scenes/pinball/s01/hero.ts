// PINBALL SCENE, sequence 1 HIRED (shots 1.1 to 1.3), the hero layer: which pose of the arrow in the ball on which frame. Owner: pin_s01.
// A plain function of the frame. The ball's place is the path's. The poses are the pose builders' (acts 1, 2, 3, 6 by pin_pose_2); until their files are
// in the kit, STAND-INS below turn the approved arrow by its angle alone: it is never stretched, squashed or scaled (squash 1, scale 1 on every frame).
import { restPose, type CursorPose } from '../../../cursor/body'
import { APRON_Y, BALL, MID, table } from '../../../table/layout'
import { ballAt } from '../kit/path'
import type { Cursor } from '../contract'
import { f, since, type Name } from './table'

// NAMED NUMBERS (frames; places in balls: across, down the page).
export const HERO = {
  // The tumble of the drop comes to rest over this many frames after the cup catches him, having made this many turns.
  settle: 16,
  dropTurns: 1.5,
  // His tip is set toward the top of the table, on HQ, this many frames after the cup's catch (lens notes 2, point 6: target n 72, the catch on 14).
  set: 58,
  // The launch throws him flat against the back of the ball for this many frames.
  flat: 14,
  // At the top of the arc the tip swings to the beach over this many frames (act 2).
  swing: 10,
  // Kicked by the slingshot, and thrown by the door, his tip is back on the door within this many frames (act 3).
  recover: 3,
  // In the door he is spun this many radians a frame against the glass (act 6).
  whirl: 0.9
}
// Places his tip goes to, read off the layout.
const mid = (box: readonly number[]): [number, number] => [box[0]! + box[2]! / 2, box[1]! + box[3]! / 2]
const model = (id: string): [number, number] => mid(table.models.find((m) => m.id === id)!.box)
const flipper = (index: number): [number, number] => table.flippers.find((x) => x.index === index)!.pivot as [number, number]
// The Unemployment Office plate lies this far down the apron from its top edge, in balls.
const PLATE_DOWN = 0.5
export const LOOKS = {
  plate: [MID, APRON_Y + PLATE_DOWN] as [number, number],
  // The right Street flipper, the one he clicks in shot 3.3: his rising tip passes over it (rulings 2, T18).
  street: flipper(5),
  office: flipper(3),
  hq: model('corporate.hq'),
  beach: model('corporate.beach'),
  lobby: mid(table.flats.find((x) => x.id === 'corporate.carpet')!.box)
}

const clamp = (v: number): number => Math.max(0, Math.min(1, v))
const ease = (u: number): number => { const c = clamp(u); return c * c * (3 - 2 * c) }
const TAU = Math.PI * 2
// The arrow's turn that puts its tip toward a place from where the ball is. STAND-IN for the poses' own aim.
const toward = (n: number, to: readonly [number, number]): number => { const b = ballAt(n); return Math.atan2(to[0] - b.x, -(to[1] - b.y)) }
const mixAngle = (a: number, b: number, u: number): number => a + (((b - a + Math.PI * 3) % TAU) - Math.PI) * u
const after = (name: Name, n: number): boolean => since(name, n) >= 0

/** Which act plays on a frame, and the arrow's turn in it. One act at a time; the later event wins. */
export const actAt = (n: number): { act: string; turn: number } => {
  const b = ballAt(n)
  const heading = Math.atan2(b.vx, -b.vy)
  // Thrown out of the door: his tip held on the door, as before (rulings 2, T2). He does not notice the ring on the flipper.
  if (after('doorThrow', n)) return { act: 'act3.thrown', turn: mixAngle(heading + Math.PI, toward(n, LOOKS.lobby), ease(since('doorThrow', n) / HERO.recover)) }
  // ACT 6: in the door he is spun with it, flat against the glass.
  if (after('doorStrike', n)) return { act: 'act6.spun', turn: toward(f('doorStrike'), LOOKS.lobby) + since('doorStrike', n) * HERO.whirl }
  // ACT 3: kicked by the slingshot, he strains inward at the lobby.
  if (after('sling1', n)) return { act: 'act3.kicked', turn: mixAngle(heading + Math.PI, toward(n, LOOKS.lobby), ease(since('sling1', n) / HERO.recover)) }
  // ACT 2: at the top of the arc his tip swings to the Retirement beach as it passes.
  if (after('arc', n)) return { act: 'act2.beach', turn: mixAngle(heading, toward(n, LOOKS.beach), ease(since('arc', n) / HERO.swing)) }
  if (after('launch', n)) return since('launch', n) < HERO.flat ? { act: 'act3.flat', turn: heading + Math.PI } : { act: 'ride', turn: heading }
  // ACT 1, the want (lens notes 2, point 6; rulings 2, T18): from the catch his tip rises up the table a little AHEAD of the lamps, over the right
  // Street flipper on its way, is set on HQ `HERO.set` frames after the catch, and stays; HQ's gold lights where he already looks.
  const k = since('cupCatch', n)
  if (k < 0) return { act: 'drop', turn: (1 + k / (f('cupCatch') - f('first'))) * HERO.dropTurns * TAU }
  const u = ease((k - HERO.settle) / (HERO.set - HERO.settle))
  const path = [LOOKS.plate, LOOKS.street, LOOKS.office, LOOKS.hq]
  const along = u * (path.length - 1), i = Math.min(path.length - 2, Math.floor(along)), w = along - i
  const gaze: [number, number] = [path[i]![0] + (path[i + 1]![0] - path[i]![0]) * w, path[i]![1] + (path[i + 1]![1] - path[i]![1]) * w]
  const turn = mixAngle((1 - ease(k / HERO.settle)) * HERO.dropTurns * TAU, toward(n, gaze), ease(k / HERO.settle))
  return { act: k < HERO.settle ? 'settle' : u < 1 ? 'act1.rise' : 'act1.onHq', turn }
}

export const cursor: Cursor = (a): CursorPose | null => {
  const b = ballAt(a.n)
  return restPose(b.x * BALL, b.y * BALL, { z: b.z * BALL, inBall: true, centred: true, taken: true, spin: actAt(a.n).turn, lean: 0, squash: 1, scale: 1 })
}
