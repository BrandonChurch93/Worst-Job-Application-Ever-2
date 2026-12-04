// PINBALL SCENE, THE COMET, the table layer: the old table's body with this sequence's lamps and doors, for one frame. A plain function of the frame.
// Every frame is read from the take by its name (../kit/s05-shape.ts holds the names this sequence reads).
import type { Draw } from '../contract'
import { tableShapes } from '../kit/s05-body'
import { machine } from '../kit/s05-machine'
import { spanTake } from '../kit/s05-standin-take'

export const draw: Draw = (at, out) => {
  for (const s of tableShapes(at.n, spanTake, machine(at.n, spanTake))) out.push(s)
}
