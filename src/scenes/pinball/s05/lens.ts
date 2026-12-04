// PINBALL SCENE, the lens layer of this sequence (pin_pose_1, by the director's second brief of 2:30 AM MT Dec 4). The views of sequences 4 and 5 are
// ../kit/lens/late.ts (views 11 to 20, the shots by the take's names); this cell hands the frame to it, on the take the sequence's own cells draw with:
// pin_s05's span take (his stand-in path until the pinball builder's span 5 is in the take, then that path by itself). His ball's z is his middle; the
// lens kit's is the floor under him. No frame is typed here.
import type { Lens } from '../contract'
import { lateLensOf } from '../kit/lens/late'
import { standInLens } from '../kit/s05-body'
import { EV } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'

const onTake = lateLensOf({ frameOf: (name) => spanTake.frameOf(name), ballAt: (n) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } })
// UNTIL THE KIT'S VIEWS OF SHOTS 5.5 AND 5.6 ARE REBUILT (pin_pose_1's next push), those two shots are drawn by pin_s05's stand-in views (HQ's front
// near, the pipe from inside): one line, to be taken out by pin_pose_1 when his are in. Shots 5.1, 5.2 and 5.4 are the kit's.
export const lens: Lens = (at) => (at.n < spanTake.frameOf(EV.cutWide) ? onTake(at.n) : standInLens(at.n, spanTake))
