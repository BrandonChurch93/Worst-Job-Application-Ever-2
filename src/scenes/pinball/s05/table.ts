// PINBALL SCENE, THE COMET, the table layer: the parts kit's table and the light kit's light, for one frame. A plain function of the frame.
// Every frame is read from the take by its name (../kit/s05-shape.ts holds the names this sequence reads).
import type { Draw } from '../contract'
import { pageField } from '../kit/page-field'
import { all } from '../kit/table-lights'
import { ballShape } from '../kit/s05-body'
import { EV } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'
import { GLASS_OUT, drawTable } from '../kit/table-parts'

export const draw: Draw = (at, out) => {
  // The table is the parts kit's, every moving part by the take: the revolving door turned against him from the blow, torn out whole and flown into
  // HQ's doorway, HQ's two leaves thrown in. This cell lays nothing over it (one door).
  // From the roof's burst HQ's panes that his glass crosses on his way out are gone (ruling T75 h; the parts kit's, behind its switch): his places
  // there are the stand-in's own, so this cell hands them in, the same on every frame from the name on: his middle on each half frame of four.
  const roof = spanTake.frameOf(EV.roof)
  if (at.n >= roof) {
    const glass = [spanTake.timeAt(at.n) - spanTake.timeAt(roof)]
    for (let k = 0; k <= GLASS_OUT.frames * 2; k++) {
      const p = spanTake.ballAt(roof + Math.floor(k / 2)), q = spanTake.ballAt(roof + Math.ceil(k / 2))
      glass.push((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2)
    }
    drawTable(at.n, out, undefined, { glass })
  } else drawTable(at.n, out)
  // The light of the whole frame has one home, the light kit, on the one clock: the lamps and the dark, the lamp over HQ's door (red, gold at the
  // blow), HQ's gold, the boards bursting on under the flight, the glow up HQ's front floor by floor and the jackpot's strobe.
  // His own light on the table under him in the flight is the light kit's (ruling T76 c, the director's word of 5:03): it reads his place from the
  // draw list, and this layer lies under the ball's, so he is laid on the list for that call alone and taken off again: the ball's layer draws him.
  const here = out.length
  out.push(ballShape(spanTake.ballAt(at.n)))
  all(out, at.n)
  out.splice(here, 1)
  // Shot 5.6 alone: the white field where the page will be, from the cut into the pipe to `out` (order 681; pin_pose_2's kit, behind its own switch).
  pageField(out, at.n)
}
