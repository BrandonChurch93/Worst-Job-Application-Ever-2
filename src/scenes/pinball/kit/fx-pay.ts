// THE BREAKING AND THE PAY-OUT of the pinball scene (pin_fx_pay's file): glass that breaks, the flash of a blow, gold light flooding from a door, coins.
// The four names are taken from the effects kit (kit/fx.ts) with THE SAME NAMES AND THE SAME ARGUMENTS, so a sequence's cell changes one import line:
//   import * as pay from '../kit/fx-pay'
//   pay.shards(out, { id: 1, at, way, age: since(a.n, 'doorTorn') })
// Every effect is a plain function of what the caller gives it: a place, and frames counted from an event of the take. Nothing here keeps a thing from
// one frame to the next and no frame number is typed here: the caller asks the take by name (clock.ts: at, since, ramp).
// Frames are scene frames (60 a second) and may lie between two frames. Places are in balls, as the layout and the path count them.
//
// FIRST PUSH: the four names can be called and take what they will take; they draw nothing yet. A call need not change when they are built.
import type { DrawList } from '../../../stage/types'
import { breakCoilLip, breakDoor, breakHqDoors } from '../switches'

/** A place in balls: x and y on the page, z the height (the effects kit's Place, the same shape). */
export interface Place { x: number; y: number; z: number }
/** A box of the page in balls (the effects kit's Box, the same shape): x, y its top left corner, z the height of its top face. */
export interface Box { x: number; y: number; w: number; h: number; z: number; turn?: number; round?: number }

// THE THREE THINGS OF GLASS THAT BREAK, and no more: each is an event behind its own switch (../switches.ts). `id` names which:
// 0 the coil's glass lip (breakCoilLip), 1 the revolving door torn off (breakDoor), 2 HQ's doors blown in (breakHqDoors).
// HQ's windows do not break: no glass flies from a window. Any other id draws nothing.
const BREAKS: readonly boolean[] = [breakCoilLip, breakDoor, breakHqDoors]

/** GLASS BREAKS at a place: shards flying on the way he went. `id`: which of the three breaks (0 the coil's lip, 1 the revolving door, 2 HQ's doors);
 *  `at`: the place of the blow; `way`: where he went, in balls a frame; `age`: frames since the blow. With the break's switch off it draws nothing. */
export function shards(_out: DrawList, a: { id: number; at: Place; way: { x: number; y: number; z: number }; age: number; ball?: Place }): void {
  if (!BREAKS[a.id] || a.age < 0) return
}
/** THE FLASH of a blow. `age`: frames since it; `gold`: the gold flash at HQ. */
export function flash(_out: DrawList, a: { at: Place; age: number; gold?: boolean }): void {
  if (a.age < 0) return
}
/** GOLD LIGHT floods out of a door. `from`: the doorway's box; `k` 0 to 1. */
export function goldFlood(_out: DrawList, a: { from: Box; k: number }): void {
  if (a.k <= 0) return
}
/** COINS fly from a place (the whirling door, a struck cup, HQ's windows, the roof). `id`: any whole number, one for each burst; `age`: frames since
 *  they burst; `count`: how many; `up`: how hard they are thrown upward against the plain burst (1). */
export function coins(_out: DrawList, a: { id: number; at: Place; age: number; count?: number; up?: number; ball?: Place }): void {
  if (a.age < 0) return
}
