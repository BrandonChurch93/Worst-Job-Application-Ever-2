// PINBALL SCENE, the lens layer of this sequence (pin_lens). The lens of the whole scene is one function of n in ../kit/lens (the views, the shots by the
// take's names, the one table of names); this cell hands the frame to it. No frame is typed here.
import type { Lens } from '../contract'
import { lensAt } from '../kit/lens'

export const lens: Lens = (at) => lensAt(at.n)
