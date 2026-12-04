// PINBALL SCENE, the lens layer of this sequence (pin_pose_1, by the director's second brief of 2:30 AM MT Dec 4). The views of sequences 4 and 5 are
// ../kit/lens/late.ts (views 11 to 20, the shots by the take's names); this cell hands the frame to it, on the take the sequence's own cells draw with:
// pin_s04's stand-in of the reader (his stand-in path until the take's path reaches the span). No frame is typed here.
import type { Lens } from '../contract'
import { lateLensOf } from '../kit/lens/late'
import { ballAt, frameOf } from '../kit/standin-s04-take'

const onTake = lateLensOf({ frameOf, ballAt })
export const lens: Lens = (at) => onTake(at.n)
