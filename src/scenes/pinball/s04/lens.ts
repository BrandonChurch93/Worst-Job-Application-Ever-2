// PINBALL SCENE, the lens layer of this sequence (pin_pose_1, by the director's second brief of 2:30 AM MT Dec 4). The views of sequences 4 and 5 are
// ../kit/lens/late.ts (views 11 to 20, the shots by the take's names); this cell hands the frame to it, on the take the sequence's own cells draw with:
// pin_s04's stand-in of the reader (his stand-in path until the take's path reaches the span). No frame is typed here.
// THE FIRST CUT OF THE SEQUENCE IS shot4.4 (rulings T87, T91 A 5: the wire ride and the coil are cut; no cut from houseKick to signHit). The sequence
// opens BEFORE that cut: until the frame the sequence's take names for it, the lens is sequence 3's last view going on (pin_lens's kit, on the ball this
// sequence draws), told that its own end is that same frame, so it neither stops nor jumps on the border.
import type { Lens } from '../contract'
import { lensOf } from '../kit/lens'
import { NAMES, take as standing } from '../kit/lens/take'
import { lateLensOf } from '../kit/lens/late'
import { ballAt, frameOf } from '../kit/standin-s04-take'

const onTake = lateLensOf({ frameOf, ballAt })
// the cut's name is asked of the take in hand before it is read (order 698): with it gone the next cut or the border answers
const ask = (names: string): number => {
  for (const name of names.split('|')) {
    try {
      const n = frameOf(name)
      if (Number.isFinite(n)) return n
    } catch { /* the take has no such name: the next of the row answers */ }
  }
  return standing.frameOf('out')
}
const cut = (): number => ask(`${NAMES.dark}|shot4.5|s05`)
// every other name is asked of the lens kit's own reader of the take, which asks the take before it reads (order 698)
const before = lensOf({ frameOf: (name) => (name === NAMES.wire ? cut() : standing.frameOf(name)), ballAt })
export const lens: Lens = ({ n }) => (n < cut() ? before(n) : onTake(n))
