// PINBALL SCENE, sequence 1 HIRED, the ball layer: the clear ball where the path has it. Owner: pin_s01. The ball is never moved here.
import { BALL } from '../../../table/layout'
import { ballAt } from '../kit/path'
import type { Draw } from '../contract'

// The clear ball's shell as the old table's seat draws it (closed, clear).
const SHELL = [1, 9, 0, 0, 0, 9]

export const draw: Draw = (a, out) => {
  const b = ballAt(a.n)
  out.push({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: (b.x - 0.5) * BALL, y: (b.y - 0.5) * BALL, w: BALL, h: BALL, z0: b.z * BALL, z1: b.z * BALL + BALL, tone: 'glass', v: SHELL })
}
