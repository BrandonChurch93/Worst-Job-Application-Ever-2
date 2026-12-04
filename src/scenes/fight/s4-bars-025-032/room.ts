import type { Draw } from '../contract'
import { roomShapes } from '../kit/room'

// The room of this sequence. Bars 25 to 32: the corner gun of the near left is struck dead on 28.3 and stands dark.
// FIRST PASS (blocking). The room's tale is one table for the whole fight (kit/room.ts, by bar.beat through the clock): what has fallen stays fallen.
export const draw: Draw = (at, out) => roomShapes(at, out)
