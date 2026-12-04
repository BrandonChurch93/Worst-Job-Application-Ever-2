// PINBALL SCENE, the lens layer of this sequence (pin_pose_1, by the director's second brief of 2:30 AM MT Dec 4). The views of sequences 4 and 5 are
// ../kit/lens/late.ts (views 11 to 20, the shots by the take's names); this cell hands the frame to it, on the take the sequence's own cells draw with:
// pin_s04's stand-in of the reader (his stand-in path until the take's path reaches the span). No frame is typed here.
// THE CUT INTO SHOT 4.1 (ruling T56 b): the sequence opens BEFORE the cut. Until the frame the sequence's take names for shot 4.1, the lens is sequence
// 3's last view going on (pin_lens's kit, on the ball this sequence draws), told that its own end is that same frame, so it neither stops nor jumps.
import type { Lens } from '../contract'
import { at } from '../clock'
import { lensOf } from '../kit/lens'
import { NAMES } from '../kit/lens/take'
import { lateLensOf } from '../kit/lens/late'
import { ballAt, frameOf } from '../kit/standin-s04-take'

const onTake = lateLensOf({ frameOf, ballAt })
const before = lensOf({ frameOf: (name) => (name === NAMES.wire ? frameOf(name) : at(name)), ballAt })
export const lens: Lens = ({ n }) => (n < frameOf(NAMES.wire) ? before(n) : onTake(n))
