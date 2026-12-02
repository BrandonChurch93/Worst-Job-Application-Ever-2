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
