// SCRATCH, UNREAD (order 715), imported by nothing: it would replace src/scenes/pinball/s02/ball.ts, whose md5 at the base wip/scene-pinball-2 6ce7219d is cd0e486791c0650898845ec749429fe0. From a stash on my scratch view view2 (stash WIP on view-scratch-2: bd301aa8f); this file's md5 before this line was laid over it: 62e89a718131400a2cd00dcc8a89e504.
// SCRATCH (never pushed)
import { BALL } from '../../../table/layout'
import type { Draw } from '../contract'
import { ballAt } from '../kit/path'
export const draw: Draw = ({ n }, out) => {
  const b = ballAt(n)
  out.push({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: (b.x - 0.5) * BALL, y: (b.y - 0.5) * BALL, w: BALL, h: BALL, z0: b.z * BALL, z1: b.z * BALL + BALL, tone: 'glass', v: [1, 9, 0, 0, 0, 9] })
}
