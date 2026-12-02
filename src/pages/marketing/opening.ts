import order from '../../film-order.json'
import { OPENING_WAY } from '../../config'

// The opening as the film plays it, by the way src/film-order.json names. 'scroll' is the opening as built: the page goes down its five places and the last button is pressed.
// 'hold' is change note 013's Draft 1: the page stays at its top, line 1, a pause, line N1, and the button under the headline is pressed as N1 ends.
// 'light' is its Draft 2: the top for line 1, a quick scroll to the comparison, a short look, down to the last section, N1 there, and that section's button is pressed as N1 ends.
// `total` is the time from the first frame to the press, `second` is when line N1 starts, `stops` are the places the page stops at with their holds; the last hold ends with the press.
export const AFTER = 1
const way = OPENING_WAY === 'scroll' ? null : order.openings[OPENING_WAY]
export const DRAFT = way
  ? { way: OPENING_WAY, total: way.seconds - AFTER, scrollFrom: way.scrollFrom, stops: way.stops as { hold: number; slow: number }[], second: way.second }
  : null

// How far over its section the page stops for the look at the comparison, in page px.
export const COMPARE = { above: 60 }
// The arrow in a draft opening, path only (the critic's five points of 7:31 PM MT December 1), in px of the screen. `REST` is where it comes to at the top, from the right end and the middle of the headline's button,
// on a bow through `bend` (from that button's left end and middle), arrived by `by` seconds; it crosses the small line under the button once and rests clear of the button and of every line of print.
// `AT_ROW` is its place at the comparison, from the tick of row `row` and that tick's middle: its tip in the white gap, pointing at the row. `WAIT` is its place at the last section, from the right end and the middle of the heading.
// `LEADS`: it sets off `ahead` seconds before the page moves and has arrived `after` seconds after the page stops. `MOVE` is the one move to the button: `seconds` long, ending on the click, through `turn` (from the button's right end and middle), onto the spot the page's own press lands on.
// `openingStand` 'before' is a trial (the critic's way E): it stops left of the button and never crosses the small line; it comes in at the pace of 'past' and so arrives sooner, and `turn` then takes it to a press at the top from the left.
export const STAND_BEFORE = order.openingStand === 'before'
export const REST = STAND_BEFORE ? { x: -636, y: 59, bend: { x: -356, y: 41 }, by: 2.9, from: 0.2 } : { x: 315, y: 83, bend: { x: -185, y: 133 }, by: 7.4, from: 0.2 }
// The two looks of the trial stand (the critic's finding of 12:48 AM MT December 2). Each begins at a share `from` of the time it stands and looks at a place, from the right end and the middle of the headline's button:
// the headline's middle for `seconds`, then the button's middle until it sets off, so it goes from the look and never turns back first (a look with no `seconds` goes out over `rise` as it sets off). `lift` is how far short of the place it turns, `nod` a small turn further toward the place and back, begun `at` seconds into the look.
// `LOOK`: the angle of the arrow's tip at rest (as src/pages/step4/index.ts aims it); the turn comes in over `rise` seconds, goes `past` further and settles back in `settle` and each look goes out over `rise` too; a nod lasts `nodFor`.
export const LOOK = { tip: 1.965, rise: 0.2, past: 0.09, settle: 0.25, nodFor: 0.32 }
export const LOOKS: { from: number; seconds: number | null; x: number; y: number; lift: number; nod: number; at: number }[] = STAND_BEFORE
  ? [{ from: 0.12, seconds: 0.8, x: -275, y: -266, lift: 0.43, nod: 0.04, at: 0.3 }, { from: 0.62, seconds: null, x: -275, y: 0, lift: 0.72, nod: 0.05, at: 0.7 }]
  : []
export const AT_ROW = { row: 3, x: -121, y: -8 }
export const WAIT = { x: 87, y: -19 }
export const LEADS = { ahead: 4 / 30, after: 0.1, rest: 0.3 }
export const MOVE = { seconds: 1.2, turn: { x: 195, y: -70 }, fromLeft: { x: -40, y: -60 } }
