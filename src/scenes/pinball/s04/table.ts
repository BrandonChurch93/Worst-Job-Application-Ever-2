// PINBALL SCENE, HE PLAYS (n of s04 to s05), the table layer: which behaviour of the table on which frame. pin_s04's file.
// A plain function of the frame; every frame is asked by its name. It draws the table's own parts through kit/standin-s04.ts and reads the ball's path
// and the span's frames from pin_s04's stand-in of the reader until the take's path reaches this span: the swap is this file's imports.
import type { Draw } from '../contract'
import { steelAt, takeFrame, trackAt } from '../kit/standin-s04-take'
import * as lights from '../kit/table-lights'
import { tableShapes, type TableLook } from '../kit/standin-s04'

// THE ONE TABLE OF NAMES of sequence 4 (ruling R4): what this sequence calls an event, and the take's name for it (the pinball builder's
// list 1). One edit when a name changes. The other cells of the sequence read their names from here.
export const N = {
  in: 's04', wireOn: 'wireOn', coilIn: 'coilIn', coilOut: 'coilOut', bank1: 'bank.1', bank2: 'bank.2', signHit: 'signHit', kickBack: 'kickBack', houseDoors: 'houseDoors',
  steelOut: ['steelOut.1', 'steelOut.2', 'steelOut.3'], steelHit: ['steelHit.1', 'steelHit.2', 'steelHit.3'], steelDrain: ['steelDrain.1', 'steelDrain.2', 'steelDrain.3'],
  cutNear: 'shot4.4', heRolls: 'heRolls', lampsOut: 'lampsOut', flipperOn: 'flipperOn', click2: 'click2', held: 'catchHeld', cutShoulder: 'shot4.5',
  doorLit: 'doorLit', click3: 'click3', out: 's05'
} as const
// The named numbers of the table's behaviour.
export const T = {
  // The room's own light on the table, 0 to 1.
  room: 0.3
}

// The table of a frame: the right Street flipper and the firehouse's doors.
export const tableAt = (n: number): TableLook => ({ lamps: [1, 1, 1], room: T.room, flipper5: trackAt('flipper.5', n), fireDoors: trackAt('fireDoors', n) })
// The table's shapes, every board lit; then the whole light of the frame, which is the table-lights kit's: every lamp out at lampsOut, the plate
// Unemployment Office left on and flashing at each plunk, the lamp over HQ's door alone from doorLit, the flipper lit at each click. The kit reads the
// take by its names, so it is asked for the take's frame that answers this one (until the take's path reaches the span, see the stand-in).
export const draw: Draw = (at, out) => {
  tableShapes(out, tableAt(at.n))
  lights.all(out, takeFrame(at.n))
}
// The steel balls are the take's: this file only says which are on the table (for the ball layer).
export const steelOn = (n: number): ({ x: number; y: number; z: number } | null)[] => [1, 2, 3].map((i) => steelAt(i, n))
