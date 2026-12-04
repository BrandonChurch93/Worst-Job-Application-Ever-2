// PINBALL SCENE, the lens layer of this sequence (pin_lens). The lens of the whole scene is one function of n in ../kit/lens (the views, the shots by the
// take's names, the one table of names); this cell hands the frame to it. No frame is typed here. The lens looks at THE BALL THE PICTURE DRAWS: where
// this sequence's table gives a ball (the path where it is built, the sequence builder's stand-in where it is not), the views read that one; else they
// read the lens kit's own. A frame is read through the lens kit's take, which asks the clock for a name before it reads it (order 698); the table's
// time on a frame (for a blow's stand) is the lens kit's take's too.
import type { Lens } from '../contract'
import { lensOf, take } from '../kit/lens'
import * as table from './table'

type BallAt = typeof take.ballAt
export const lens: Lens = ({ n }) => lensOf({ frameOf: take.frameOf, timeOf: take.timeOf, ballAt: (table as { ballAt?: BallAt }).ballAt ?? take.ballAt })(n)
