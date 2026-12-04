import type { Draw } from '../contract'
import { roomShapes } from '../kit/room'

// The room of this sequence. Bars 17 to 24: the left near outer pillar goes on 17.1; the floor lies flat (the crater of his power-up is the hero's kit's).
// FIRST PASS (blocking). The room's tale is one table for the whole fight (kit/room.ts, by bar.beat through the clock): what has fallen stays fallen.
export const draw: Draw = (at, out) => roomShapes(at, out)
