// THE SECOND PLAN, bars 46 to 53 of the 53, the room layer. A thin cell of wiring's: it calls the arena's function (kit/room.ts) and nothing else.
import type { Draw } from '../contract'
import { roomShapes } from '../kit/room'

export const draw: Draw = (at, out) => roomShapes(at, out)
