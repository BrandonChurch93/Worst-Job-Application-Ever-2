import type { Draw } from '../contract'
import { roomShapes } from '../kit/room'

// The room of this sequence. EN-01 to EN-04: the page cracks from the socket and splits into nine slabs over bar 5; pillars and panes shoot up on 6.4, the corner guns after them.
// FIRST PASS (blocking). The room's tale is one table for the whole fight (kit/room.ts, by bar.beat through the clock): what has fallen stays fallen.
export const draw: Draw = (at, out) => roomShapes(at, out)
