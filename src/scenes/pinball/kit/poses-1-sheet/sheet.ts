// A draw tool for the acts of src/scenes/pinball/kit/poses-1.ts: the arrow in his glass on a still ball on the right Street flipper, at a size and a frame the id names.
// Owner: pin_pose_1. Nothing of the film imports this file. It is reached only through a scratch hook in the old pinball page's `sheet`, kept out of commits (sheet-hook.patch beside this file).
// id: `pin-pose.<act>.<size>.<n>`: act `a5` (the point and the click), `a8` (the bowstring); size: the ball's height as a share of the frame's height in thousandths (100, 200, 333); n: the frame; a fifth part picks the lens's side from WAYS.
import type { CursorPose } from '../../../../cursor/body'
import { toWorld } from '../../../../stage/camera'
import type { CameraPose, DrawList, SheetFrame } from '../../../../stage/types'
import { BALL, FLIP, floorZ, table, TIER_Y } from '../../../../table/layout'
import { drawBack, pointClick } from '../poses-1'
import { add, mul, seatPose, unit, type Glass, type Seat, type V3 } from '../seat'

// The stand-in frames of shot 3.3, as the choreography's targets give them. A sequence reads its own from the take by name.
export const STAND_IN = { land: 942, click: 990, aim: 1329, draw: 1350, click3: 1380 }
const FOV = 35
// Where the lens sits from the ball, as lens notes 1 put shot 3.3: low, at the flipper's outer side, looking across and a little down the board.
// Near, the lens is low; farther off it stands higher and nearer the table's middle, so that no wall of the table stands between.
const WAYS: readonly V3[] = [[0.7, 0.55, 0.38], [-0.3, 0.55, 0.75], [0.3, 0.5, 0.8], [0.5, 0.75, 0.5]]
const from = (share: number, pick?: string): V3 => unit(WAYS[pick ? Number(pick) : share > 0.3 ? 0 : 1] ?? WAYS[0]!)

export function pinPoseSheet(id: string, tableList: DrawList): SheetFrame | null {
  const [, act, size, frame, pick] = id.split('.')
  const share = Number(size) / 1000
  const n = Number(frame)
  if (!act || !(share > 0) || !Number.isFinite(n)) return null
  const bat = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!.pivot
  const lean = (FLIP.rest * Math.PI) / 180
  const along = 0.9
  // The ball lies against the flipper's upper edge, `along` balls from its pivot.
  const bx = bat[0] - along * Math.cos(lean) - (0.46 + FLIP.radius) * Math.sin(lean)
  const by = bat[1] + along * Math.sin(lean) - (0.46 + FLIP.radius) * Math.cos(lean)
  const floor = floorZ(2) * BALL
  const at: V3 = toWorld(bx * BALL, by * BALL, floor + BALL / 2)
  const glass: Glass = { at, v: [0, 0, 0] }
  // The place under his tip: where the glass lies on the flipper.
  const touch: V3 = add(at, mul(unit([Math.sin(lean), -Math.cos(lean), 0]), BALL / 2))
  // The far place of act 8: HQ's door at the head of the table.
  const door: V3 = toWorld(10 * BALL, (TIER_Y[0]! + 4.5) * BALL, (floorZ(0) + 0.6) * BALL)
  const far = BALL / (2 * share * Math.tan((FOV * Math.PI) / 360))
  // `s` as the fifth part: over his shoulder, behind the ball on the line from the door, raised over the flipper he lies against.
  const behind = unit(add(unit([at[0] - door[0], at[1] - door[1], 0]), [0.2, 0, 0.75]))
  const eye = add(at, mul(pick === 's' ? behind : from(share, pick), far))
  const view: CameraPose = { eye: [eye[0], eye[1], eye[2]], target: [at[0], at[1], at[2]], up: [0, 0, 1], fov: FOV }
  let seat: Seat
  if (act === 'a5') seat = pointClick({ n, land: STAND_IN.land, click: STAND_IN.click, glass, eye, point: touch })
  else if (act === 'a8') seat = drawBack({ n, aim: STAND_IN.aim, draw: STAND_IN.draw, click: STAND_IN.click3, glass, eye, point: door, from: pointClick({ n, land: 1250, click: 1320, glass, eye, point: touch }) })
  else return null
  const cursor: CursorPose = seatPose(seat, glass)
  // The stage draws a cursor only while `onPage` is true (src/shell/view.ts).
  cursor.onPage = true
  const list: DrawList = [...tableList, { id: 'pin-pose-ball', part: 'clear-ball', kind: 'ball', x: (bx - 0.5) * BALL, y: (by - 0.5) * BALL, w: BALL, h: BALL, z0: floor, z1: floor + BALL, tone: 'glass', v: [1, 9, 1, 0, 0, 9] }]
  return { list, cursors: [cursor], view }
}
