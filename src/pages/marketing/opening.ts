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
// The two looks of the trial stand, each a share of the time it stands (`from` to `to`) and the place it looks at, from the right end and the middle of the headline's button: the headline's middle, then the button's, an idle between them.
// `LOOK`: the angle of the arrow's tip at rest and how far short of the place it turns, as the boss's page aims it (src/pages/step4/index.ts).
export const LOOK = { tip: 1.965, lift: 0.72 }
export const LOOKS = STAND_BEFORE ? [{ from: 0.12, to: 0.4, x: -275, y: -266 }, { from: 0.62, to: 0.92, x: -275, y: 0 }] : []
export const AT_ROW = { row: 3, x: -121, y: -8 }
export const WAIT = { x: 87, y: -19 }
export const LEADS = { ahead: 4 / 30, after: 0.1, rest: 0.3 }
export const MOVE = { seconds: 1.2, turn: { x: 195, y: -70 }, fromLeft: { x: -40, y: -60 } }
