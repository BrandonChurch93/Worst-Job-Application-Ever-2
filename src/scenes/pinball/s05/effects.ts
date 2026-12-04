// PINBALL SCENE, THE COMET, the effects layer. The effects are the effects builder's (kit/fx.ts); this cell calls them by name, at the levels and ages
// ../kit/s05-fx.ts gives for the frame. Until the kit has them it draws nothing, and the calls stand ready.
import type { Draw } from '../contract'
import { fx, type FxCall } from '../kit/s05-fx'
import { spanTake } from '../kit/s05-standin-take'

export const calls = (n: number): FxCall[] => fx(n, spanTake)
export const draw: Draw = () => {}
