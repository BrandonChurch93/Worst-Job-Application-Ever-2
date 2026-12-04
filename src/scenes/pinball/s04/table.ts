// PINBALL SCENE, HE PLAYS (n of s04 to s05), the table layer: which behaviour of the table on which frame. pin_s04's file.
// A plain function of the frame; every frame is asked of the take by its name. It draws the table's own parts through kit/standin-s04.ts and reads the
// ball's path from pin_s04's stand-in of the reader until the take's path reaches this span: the swap is this file's imports.
import type { Draw } from '../contract'
import { frameOf, steelAt, trackAt } from '../kit/standin-s04-take'
import { tableShapes, type TableLook } from '../kit/standin-s04'

// THE ONE TABLE OF NAMES of sequence 4 (ruling R4): what this sequence calls an event, and the take's name for it (the pinball builder's
// list 1). One edit when a name changes. The other cells of the sequence read their names from here.
export const N = {
  in: 's04', wireOn: 'wireOn', coilIn: 'coilIn', coilOut: 'coilOut', bank1: 'bank.1', bank2: 'bank.2', signHit: 'signHit', kickBack: 'kickBack', houseDoors: 'houseDoors',
  steelOut: ['steelOut.1', 'steelOut.2', 'steelOut.3'], steelHit: ['steelHit.1', 'steelHit.2', 'steelHit.3'], steelDrain: ['steelDrain.1', 'steelDrain.2', 'steelDrain.3'],
  cutNear: 'shot4.4', heRolls: 'heRolls', lampsOut: 'lampsOut', flipperOn: 'flipperOn', click2: 'click2', held: 'catchHeld', cutShoulder: 'shot4.5',
  doorLit: 'doorLit', click3: 'click3', out: 's05'
} as const
// The named numbers of the table's behaviour, in frames.
export const T = {
  // The plate's flash at a plunk: its frames, and how bright it stands between flashes and at a flash's top.
  plunk: 8, plateOn: 0.75, plateFlash: 1.6,
  // The lamp over HQ's door comes up over this many frames.
  doorUp: 3,
  // The room's own light on the table, 0 to 1.
  room: 0.3
}
const clamp = (u: number): number => Math.min(1, Math.max(0, u))

// The table of a frame.
export const tableAt = (n: number): TableLook => {
  // The lamps are whole here: the dark (every lamp out at lampsOut, in one frame) is the effects kit's, called by this sequence's effects layer.
  const lamps: [number, number, number] = [1, 1, 1]
  // The Unemployment Office plate: the one light the machine leaves on, and a flash at each plunk of a steel ball into the drain.
  const flash = Math.max(0, ...N.steelDrain.map((name) => { const d = n - frameOf(name); return d >= 0 && d < T.plunk ? 1 - d / T.plunk : 0 }))
  const plate = T.plateOn + (T.plateFlash - T.plateOn) * flash
  // The lamp over HQ's door: red, alone in the dark, from door.lit.
  const hqLamp = clamp((n - frameOf(N.doorLit)) / T.doorUp)
  return { lamps, room: T.room, flipper5: trackAt('flipper.5', n), fireDoors: trackAt('fireDoors', n), plate, hqLamp }
}
export const draw: Draw = (at, out) => tableShapes(out, tableAt(at.n))
// The steel balls are the take's: this file only says which are on the table (for the ball layer).
export const steelOn = (n: number): ({ x: number; y: number; z: number } | null)[] => [1, 2, 3].map((i) => steelAt(i, n))
