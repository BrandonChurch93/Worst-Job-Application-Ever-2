// SCRATCH, UNREAD (pin_s02). Would replace src/scenes/pinball/s02/lens.ts (md5 b404b8ca5fd0c4e6afa6be134ec341bb at wip/pin_s02-2 3d98bde5). An 8-line trial left in a git stash on the old line wip/pin_s02 at f6564d72 (stash 531aa4eb); dead.
// PINBALL SCENE, the lens layer of this sequence (pin_lens). LOCAL LINE OF pin_s02, never committed: my stand-in lens on the path of the take.
import type { Lens } from '../contract'
import { standInLens } from '../kit/s02-standin'
import { ballAt } from './table'

export const lens: Lens = ({ n }) => standInLens(n, ballAt)
