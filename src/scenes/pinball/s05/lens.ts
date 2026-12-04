// PINBALL SCENE, the lens layer of this sequence (pin_pose_1, by the director's second brief of 2:30 AM MT Dec 4). The views of sequences 4 and 5 are
// ../kit/lens/late.ts (views 11 to 20, the shots by the take's names); this cell hands the frame to it, on the take the sequence's own cells draw with:
// pin_s05's span take (his stand-in path until the pinball builder's span 5 is in the take, then that path by itself). His ball's z is his middle; the
// lens kit's is the floor under him. No frame is typed here.
import type { Lens } from '../contract'
import { lateLensOf } from '../kit/lens/late'
import { spanTake } from '../kit/s05-standin-take'

const onTake = lateLensOf({ frameOf: (name) => spanTake.frameOf(name), ballAt: (n) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } })
export const lens: Lens = (at) => onTake(at.n)
