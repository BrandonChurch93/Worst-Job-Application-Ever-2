import { mirrored, type Stop } from './routes'

// The film's end on the Street tier, in seconds of the scene. `dark`: the riot's blackout begins. `save`: from here the ball's next throw off the top wall is down the length of the table onto the right bat, the save. `last`: from here its next throw is to the top wall where the last shot starts. `at`: the second the ball is at the place where the last shot starts; `early` and `late`: the last shot starts when the ball is there, no sooner and no later than these.
export const FINALE = { dark: 34.0, save: 35.85, last: 36.95, early: 37.31, at: 37.335, late: 37.36 }

// The riot's route for the clear ball after the garage: volleys the length of the table off both bats, the roofs crossed, both slingshots, the spinner.
const LAP: readonly Stop[] = [
  [1.46, 8.9, 'street.flipper.right', 3], [-3.4, 0.8, 'street.top', 0], [-1.46, 8.9, 'street.flipper.left', 2], [3.2, 0.8, 'street.top', 0], [1.46, 8.9, 'street.flipper.right', 3],
  [0, 0.8, 'street.top', 0], [-1.46, 8.9, 'street.flipper.left', 2], [5.34, 1.55, 'street.police.roof', 0], [-2.89, 6.22, 'street.sling.left', 1], [2.89, 6.22, 'street.sling.right', 1],
  [-5.34, 1.55, 'street.firehouse.roof', 0], [1.46, 8.9, 'street.flipper.right', 3], [-2.0, 0.8, 'street.top', 0], [2.89, 6.22, 'street.sling.right', 1], [3.75, 0.8, 'street.top', 0],
  [-1.46, 8.9, 'street.flipper.left', 2], [2.4, 0.8, 'street.top', 0], [-2.89, 6.22, 'street.sling.left', 1], [-0.6, 0.8, 'street.top', 0]
]
// The ball leaves the garage down the lane beside the right slingshot: one place it only flies through, then the laps.
export const RIOT_RUN: readonly Stop[] = [[4.6, 7.55, 'street.lane', 4], ...LAP, ...LAP.map(mirrored), ...LAP]
// The save: the right bat, reached only from a stop on the top wall, `[from, to]` across the table then down it, in balls.
export const SAVE_STOP: Stop = [1.46, 8.9, 'street.flipper.right', 3]
export const SAVE_GATE = [-4, 4, 0, 1]
// After the save: off the top wall, roof to roof, both slingshots, until the last shot is due.
export const AFTER_RUN: readonly Stop[] = [
  [3.2, 0.8, 'street.top', 0], [-5.34, 1.55, 'street.firehouse.roof', 0], [5.34, 1.55, 'street.police.roof', 0], [-2.89, 6.22, 'street.sling.left', 1], [2.89, 6.22, 'street.sling.right', 1]
]
// Where the last shot starts: on the top wall, left of the middle, so that the straight line to the drain passes between the bats.
export const LAST_STOP: Stop = [-3.0, 0.8, 'street.top', 0]
// The event the film names when the riot's blackout begins and when the last shot starts.
export const FINALE_EVENTS = { dark: 'riot-blackout', shot: 'last-shot' }
