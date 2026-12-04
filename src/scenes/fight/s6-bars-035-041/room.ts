import type { Draw } from '../contract'
import { roomShapes } from '../kit/room'

// The room of this sequence. Bars 35 to 41: the corner gun of the far left is blown out on 35.4; pillars go on 36.4, 37.1 and 37.2.
// FIRST PASS (blocking). The room's tale is one table for the whole fight (kit/room.ts, by bar.beat through the clock): what has fallen stays fallen.
export const draw: Draw = (at, out) => roomShapes(at, out)
