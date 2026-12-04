// PINBALL SCENE, THE COMET, the table layer: the parts kit's table and the light kit's light, for one frame. A plain function of the frame.
// Every frame is read from the take by its name (../kit/s05-shape.ts holds the names this sequence reads).
import type { Draw } from '../contract'
import { pageField } from '../kit/page-field'
import { all } from '../kit/table-lights'
import { drawTable } from '../kit/table-parts'

export const draw: Draw = (at, out) => {
  // The table is the parts kit's, every moving part by the take: the revolving door turned against him from the blow, torn out whole and flown into
  // HQ's doorway, HQ's two leaves thrown in. This cell lays nothing over it (one door).
  drawTable(at.n, out)
  // The light of the whole frame has one home, the light kit, on the one clock: the lamps and the dark, the lamp over HQ's door (red, gold at the
  // blow), HQ's gold, the boards bursting on under the flight, the glow up HQ's front floor by floor and the jackpot's strobe.
  all(out, at.n)
  // Shot 5.6 alone: the white field where the page will be, from the cut into the pipe to `out` (order 681; pin_pose_2's kit, behind its own switch).
  pageField(out, at.n)
}
