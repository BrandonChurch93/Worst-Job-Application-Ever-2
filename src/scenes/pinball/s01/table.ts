// PINBALL SCENE, sequence 1 HIRED (shots 1.1 to 1.3), the table layer: which behaviour of the table on which frame. Owner: pin_s01.
// A plain function of the scene's frame: no memory, any frame alone. No frame is typed here: every frame is read from the take by its name.
// The moving parts are the table-parts kit's (the plunger and the cup's spring, the slingshot's kick, the one revolving door, the flipper's tip
// knocked limp); the light is the table-lights kit's (the dark, the four banks waking, the plate, HQ's gold, the lamp over the door).
import { at } from '../clock'
import type { Draw } from '../contract'
import { all, tableLevels } from '../kit/table-lights'
import { drawTable } from '../kit/table-parts'

// THE ONE TABLE OF NAMES of this sequence (rulings 1, R4): the take's names of the pinball builder's lists (2:07 and 2:26 AM MT Dec 4). A changed name is one
// edit here; every file of this sequence asks through `f` and `since`.
export const E = {
  first: 's01', cupCatch: 'cupCatch', lampPlate: 'lampPlate', ringStreet: 'ringStreet', lampStreet: 'lampStreet', lampOffice: 'lampOffice', lampCorporate: 'lampCorporate',
  launch: 'launch', laneOffice: 'laneOffice', laneCorporate: 'laneCorporate', arc: 'arc', laneOut: 'laneOut', sling1: 'sling1',
  doorStrike: 'doorStrike', doorTurn1: 'doorTurn1', doorTurn2: 'doorTurn2', doorTurn3: 'doorTurn3', doorThrow: 'doorThrow',
  tipTouch: 'tipTouch', edge1: 'edge1', until: 's02'
} as const
export type Name = keyof typeof E
/** The frame of a name of this sequence. */
export const f = (name: Name): number => at(E[name])
/** Frames since a name (negative before it). */
export const since = (name: Name, n: number): number => n - f(name)

// NAMED NUMBERS of this layer.
// The website's own light on the table through this sequence (the one light that is this cell's; the lamps and the boards are the lights kit's).
export const DUSK = 0.05

export const draw: Draw = (a, out) => {
  drawTable(a.n, out, { levels: tableLevels(a.n), website: DUSK })
  all(out, a.n)
}
