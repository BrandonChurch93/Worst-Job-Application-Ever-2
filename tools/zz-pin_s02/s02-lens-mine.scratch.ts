// SCRATCH, UNREAD (pin_s02). Would replace src/scenes/pinball/s02/lens.ts (md5 b404b8ca5fd0c4e6afa6be134ec341bb at wip/pin_s02-2 3d98bde5). A local stand-in lens on the path of the take (was /tmp/lens-mine.ts); the lens is pin_lens's file, never mine to push over.
// PINBALL SCENE, the lens layer of this sequence (pin_lens). LOCAL LINE OF pin_s02, never committed: my stand-in lens on the path of the take.
import type { Lens } from '../contract'
import { standInLens } from '../kit/s02-standin'
import { ballAt } from './table'

export const lens: Lens = ({ n }) => standInLens(n, ballAt)
