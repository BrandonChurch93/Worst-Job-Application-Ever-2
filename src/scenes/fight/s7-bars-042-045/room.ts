import type { Draw } from '../contract'
import { roomShapes } from '../kit/room'

// The room of this sequence. Bars 42 to 45: the hush; nothing of the room falls.
// FIRST PASS (blocking). The room's tale is one table for the whole fight (kit/room.ts, by bar.beat through the clock): what has fallen stays fallen.
export const draw: Draw = (at, out) => roomShapes(at, out)
