// PINBALL SCENE, THE COMET, the ball layer: the glass ball on the place the path gives for the frame. This cell does not move the ball.
import type { Draw } from '../contract'
import { ballShape } from '../kit/s05-body'
import { hero } from '../kit/s05-hero'
import { spanTake } from '../kit/s05-standin-take'

export const draw: Draw = (at, out) => {
  // Inside HQ he is not seen: only the windows say where he is (shot 5.5).
  if (hero(at.n, spanTake).seen) out.push(ballShape(spanTake.ballAt(at.n)))
}
