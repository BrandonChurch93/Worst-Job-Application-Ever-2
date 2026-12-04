import type { Draw } from '../contract'
import { roomShapes } from '../kit/room'

// The room of this sequence. Bars 9 to 16: the room stands whole; the left far outer pillar goes on 13.3, the right pane on 15.2, the left pane on 16.2+.
// FIRST PASS (blocking). The room's tale is one table for the whole fight (kit/room.ts, by bar.beat through the clock): what has fallen stays fallen.
export const draw: Draw = (at, out) => roomShapes(at, out)
