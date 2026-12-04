// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the ball layer, by pin_s03: his glass ball where the path has it. The place on every frame is the path's;
// under the leaf's blows his glass jolts off it by under a fifth of his ball and is back in six frames (ruling T59 c; hero.ts, joltAt). Through the hold he sits where the take stops him, against the firehouse's shut door, and is seen there (rulings T28, T33).
import { BALL } from '../../../table/layout'
import type { Draw } from '../contract'
import { ballAt } from '../kit/s03-names'
import { joltAt } from './hero'

export const draw: Draw = (c, out) => {
  const b = ballAt(c.n), j = joltAt(c.n), px = (v: number): number => v * BALL
  out.push({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: px(b.x - 0.5) + j[0], y: px(b.y - 0.5) - j[1], w: BALL, h: BALL, z0: px(b.z) + j[2], z1: px(b.z) + j[2] + BALL, tone: 'glass' })
}
