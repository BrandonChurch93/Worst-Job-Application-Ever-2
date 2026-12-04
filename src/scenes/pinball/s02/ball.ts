// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the ball layer. His glass, where the path puts it on this frame. This cell never moves the ball.
import { BALL } from '../../../table/layout'
import type { Draw } from '../contract'
import { ballAt } from './table'

export const draw: Draw = ({ n }, out) => {
  const b = ballAt(n)
  // The glass: whole, and no blow's mark on it (9 seconds since one), as the old sheet of the clear ball writes it.
  out.push({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: (b.x - 0.5) * BALL, y: (b.y - 0.5) * BALL, w: BALL, h: BALL, z0: b.z * BALL, z1: b.z * BALL + BALL, tone: 'glass', v: [1, 9, 0, 0, 0, 9] })
}
