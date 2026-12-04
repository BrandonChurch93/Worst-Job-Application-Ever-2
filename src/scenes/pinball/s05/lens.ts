// PINBALL SCENE, the lens layer of this sequence (pin_pose_1, by the director's second brief of 2:30 AM MT Dec 4). The views of sequences 4 and 5 are
// ../kit/lens/late.ts (views 11 to 20, the shots by the take's names); this cell hands the frame to it. No frame is typed here.
import type { Lens } from '../contract'
import { lateLensAt } from '../kit/lens/late'

export const lens: Lens = (at) => lateLensAt(at.n)
