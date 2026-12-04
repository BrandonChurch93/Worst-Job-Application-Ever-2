// PINBALL SCENE, THE COMET, the table layer: the old table's body with this sequence's lamps and doors, for one frame. A plain function of the frame.
// Every frame is read from the take by its name (../kit/s05-shape.ts holds the names this sequence reads).
import type { Draw } from '../contract'
import { tableShapes } from '../kit/s05-body'
import { clockFrame } from '../kit/s05-bridge'
import { machine } from '../kit/s05-machine'
import { spanTake } from '../kit/s05-standin-take'
import { doorLamp, hqGold, hqWindows } from '../kit/table-lights'

export const draw: Draw = (at, out) => {
  for (const s of tableShapes(at.n, spanTake, machine(at.n, spanTake))) out.push(s)
  // The lights with no lamp of the old table are the light kit's, called by name on the take's frame of this moment: the lamp over HQ's door
  // (red, gold at the blow), HQ's gold, and the glow running up HQ's front floor by floor in the jackpot.
  const m = clockFrame(at.n)
  doorLamp(out, m)
  hqGold(out, m)
  hqWindows(out, m)
}
