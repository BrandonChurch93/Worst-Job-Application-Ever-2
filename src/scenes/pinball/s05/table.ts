// PINBALL SCENE, THE COMET, the table layer: the old table's body with this sequence's lamps and doors, for one frame. A plain function of the frame.
// Every frame is read from the take by its name (../kit/s05-shape.ts holds the names this sequence reads).
import type { Draw } from '../contract'
import { doorEvents } from '../kit/s05-body'
import { machine } from '../kit/s05-machine'
import { spanTake } from '../kit/s05-standin-take'
import { all } from '../kit/table-lights'
import { drawTable } from '../kit/table-parts'

export const draw: Draw = (at, out) => {
  // The table is the parts kit's, every moving part by the take; over it this span's own events on HQ's two doors until the kit draws them.
  drawTable(at.n, out)
  doorEvents(out, at.n, spanTake, machine(at.n, spanTake))
  // The light of the whole frame has one home, the light kit, on the one clock: the lamps and the dark, the lamp over HQ's door (red, gold at the
  // blow), HQ's gold, the boards bursting on under the flight, the glow up HQ's front floor by floor and the jackpot's strobe.
  all(out, at.n)
}
