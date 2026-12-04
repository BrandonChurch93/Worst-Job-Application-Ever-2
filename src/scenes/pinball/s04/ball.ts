// PINBALL SCENE, HE PLAYS, the ball layer: his clear ball and the three steel balls where the take has them. pin_s04's file. No cell moves a ball:
// every place is read from the take (the stand-in of its reader until the pinball builder's kit/path.ts is there).
import type { Draw } from '../contract'
import { ballAt } from '../kit/standin-s04-take'
import { clearBall, steelBall } from '../kit/standin-s04'
import { steelOn } from './table'

export const draw: Draw = (at, out) => {
  out.push(clearBall(ballAt(at.n)))
  steelOn(at.n).forEach((s, i) => { if (s) out.push(steelBall(i + 1, s)) })
}
