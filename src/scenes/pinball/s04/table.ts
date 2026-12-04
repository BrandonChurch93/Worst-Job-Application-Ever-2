// PINBALL SCENE, HE PLAYS (n of s04 to s05), the table layer: which behaviour of the table on which frame. pin_s04's file.
// A plain function of the frame; every frame is asked by its name. It draws the table's own parts through kit/standin-s04.ts and reads the ball's path
// and the span's frames from pin_s04's stand-in of the reader until the take's path reaches this span: the swap is this file's imports.
import type { Draw } from '../contract'
import { steelAt, takeFrame, trackAt } from '../kit/standin-s04-take'
import * as lights from '../kit/table-lights'
import { partsAt, tableShapes } from '../kit/table-parts'

// THE ONE TABLE OF NAMES of sequence 4 (ruling R4): what this sequence calls an event, and the take's name for it (the pinball builder's
// list 1). One edit when a name changes. The other cells of the sequence read their names from here.
export const N = {
  in: 's04', wireOn: 'wireOn', coilIn: 'coilIn', coilOut: 'coilOut', bank1: 'bank.1', bank2: 'bank.2', signHit: 'signHit', kickBack: 'kickBack', houseDoors: 'houseDoors',
  steelOut: ['steelOut.1', 'steelOut.2', 'steelOut.3'], steelHit: ['steelHit.1', 'steelHit.2', 'steelHit.3'], steelDrain: ['steelDrain.1', 'steelDrain.2', 'steelDrain.3'],
  cutNear: 'shot4.4', heRolls: 'heRolls', lampsOut: 'lampsOut', flipperOn: 'flipperOn', click2: 'click2', held: 'catchHeld', cutShoulder: 'shot4.5',
  doorLit: 'doorLit', click3: 'click3', out: 's05',
  // T56: the left Street slingshot's top kicks him onto the wire's foot after click1. T61: he leaves the held flipper's tip.
  slingWire: 'slingWire', rampOff: 'rampOff',
  // T63 a: the wind-up begins when he has answered the door's light.
  windUp: 'windUp'
} as const
// The named numbers of the table's behaviour.
export const T = {
  // The room's own light on the table, 0 to 1.
  room: 0.3,
  // The right Street flipper's number in the layout.
  flipper: 5
}

// THE TABLE IS THE PARTS KIT'S (T58 C), every moving part by the one clock, asked for the take's frame that answers this one (until the take's path
// reaches the whole span, see the stand-in). One part is this sequence's own until then: the right Street flipper, which the stand-in's path rides
// (held up from click1 as his ramp and dropped when he has left its tip, T61; risen on click2; wound and swung on click3). Then the whole light of
// the frame, which is the table-lights kit's.
export const draw: Draw = (at, out) => {
  const n = takeFrame(at.n), parts = partsAt(n)
  parts.flippers[T.flipper] = trackAt('flipper.5', at.n)
  for (const shape of tableShapes(parts)) out.push(shape)
  lights.all(out, n)
}
// The steel balls are the take's: this file only says which are on the table (for the ball layer).
export const steelOn = (n: number): ({ x: number; y: number; z: number } | null)[] => [1, 2, 3].map((i) => steelAt(i, n))
