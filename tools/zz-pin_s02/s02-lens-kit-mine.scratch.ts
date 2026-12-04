// SCRATCH, UNREAD (pin_s02). Would replace src/scenes/pinball/s02/lens.ts (md5 b404b8ca5fd0c4e6afa6be134ec341bb at wip/pin_s02-2 3d98bde5). The lens kit's views on my stand-in ball (was /tmp/lens-kit-mine.ts); the lens is pin_lens's file, never mine to push over.
// PINBALL SCENE, the lens layer of this sequence (pin_lens). LOCAL LINE OF pin_s02, never committed: the lens kit's views on my stand-in ball.
import type { Lens } from '../contract'
import { at } from '../clock'
import { lensOf } from '../kit/lens'
import { ballAt } from './table'

const mine = lensOf({ frameOf: at, ballAt })
export const lens: Lens = ({ n }) => mine(n)
