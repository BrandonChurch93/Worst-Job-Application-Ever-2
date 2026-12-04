// PINBALL SCENE, HE PLAYS (n of s04 to s05), the table layer: which behaviour of the table on which frame. pin_s04's file.
// A plain function of the frame; every frame is asked by its name. It draws the table's own parts through kit/standin-s04.ts and reads the ball's path
// and the span's frames from pin_s04's stand-in of the reader until the take's path reaches this span: the swap is this file's imports.
import type { Draw } from '../contract'
import { hasFrame, steelAt, takeFrame, trackAt, whole } from '../kit/standin-s04-take'
import * as lights from '../kit/table-lights'
import { partsAt, tableShapes } from '../kit/table-parts'

// THE ONE TABLE OF NAMES of sequence 4 (ruling R4): what this sequence calls an event, and the take's name for it (the pinball builder's
// list 1). One edit when a name changes. The other cells of the sequence read their names from here.
// THE STEEL: by way C (rulings T69, T81) the take has ONE steel ball, `steel`: out of the firehouse's mouth on steelOut, square on him on steelHit, home
// into the mouth with his speed on steelHome. Until the take's whole span is laid, the stand-in's three (out, blow, drain, each numbered).
const STEEL: { out: readonly string[]; hit: readonly string[]; drain: readonly string[] } = whole()
  ? { out: ['steelOut'], hit: ['steelHit'], drain: [] }
  : { out: ['steelOut.1', 'steelOut.2', 'steelOut.3'], hit: ['steelHit.1', 'steelHit.2', 'steelHit.3'], drain: ['steelDrain.1', 'steelDrain.2', 'steelDrain.3'] }
export const N = {
  click1: 'click1', in: 's04', wireOn: 'wireOn', coilIn: 'coilIn', coilOut: 'coilOut', bank1: 'bank.1', bank2: 'bank.2', signHit: 'signHit', kickBack: 'kickBack', houseDoors: 'houseDoors',
  steelOut: STEEL.out, steelHit: STEEL.hit, steelDrain: STEEL.drain,
  // The blow that stops him dead (the one of way C; the third of the stand-in's three), and the steel ball home in the firehouse's mouth.
  stop: STEEL.hit[STEEL.hit.length - 1]!, steelHome: 'steelHome',
  cutNear: 'shot4.4', heRolls: 'heRolls', lampsOut: 'lampsOut', flipperOn: 'flipperOn', click2: 'click2', held: 'catchHeld', cutShoulder: 'shot4.5',
  doorLit: 'doorLit', click3: 'click3', out: 's05',
  // T56: the left Street slingshot's top kicks him onto the wire's foot after click1. T61: he leaves the held flipper's tip.
  slingWire: 'slingWire', heldOff: 'heldOff',
  // T63 a: the wind-up begins when he has answered the door's light.
  windUp: 'windUp'
} as const
// THE SIGN You're Fired IS HIS CALLED SHOT (T91 A 4). `ringFrom`: the name from whose frame the pointer's ring stands on the sign: click1 (it lies in
// sequence 3's end; the ring is lit when this sequence begins); while the take still has the coil, the coil's mouth. `lockFrom`: the name from whose
// frame his point locks on the sign: bank.2 (the lip of the chute's mouth), before it his point leads his flight; while the take still has the coil,
// the coil's mouth; if the take names no bank, the border.
export const ringFrom = (): string => (hasFrame(N.coilOut) ? N.coilOut : N.click1)
export const lockFrom = (): string => [N.coilOut, N.bank2, N.bank1].find(hasFrame) ?? N.in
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
  if (whole()) {
    // The whole span is the take's: every part by the kit, and the ONE steel ball handed to the kit's table to draw (ruling T85 f), its middle half a
    // ball over the Street's floor.
    const s = steelAt(1, at.n)
    parts.steel = s ? [{ x: s.x, y: s.y, z: s.z + 0.5 }] : []
  } else parts.flippers[T.flipper] = trackAt('flipper.5', at.n)
  for (const shape of tableShapes(parts)) out.push(shape)
  lights.all(out, n)
}
// The steel balls are the take's: this file only says which are on the table for the ball layer to draw. With the take's whole span laid there is none
// for it: the one steel ball is drawn by the kit's table above.
export const steelOn = (n: number): ({ x: number; y: number; z: number } | null)[] => (whole() ? [] : [1, 2, 3].map((i) => steelAt(i, n)))
