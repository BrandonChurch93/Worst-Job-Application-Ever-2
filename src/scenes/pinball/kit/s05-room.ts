// Sequence 5, THE COMET: the room round the table at each frame. A plain function of n; it keeps nothing.
// The room stays hidden in the dark for the whole flight: the boards light bank by bank under him, the room does not. In the pay-out every lamp of the table is lit and the room is still black round it. From the cut to the white page on, today's own frames are played (ruling R3).
import { EV, type Take } from './s05-shape'

export interface RoomAt {
  // How much of the room the dark hides, 0 to 1.
  hidden: number
  // The lens shakes a little as the wide view of the pay-out begins: 1 falling to 0 over `R.shake` frames.
  shake: number
  today: boolean
}
export const R = { shake: 10 }

export function room(n: number, take: Take): RoomAt {
  const since = n - take.frameOf(EV.window)
  return { hidden: 1, shake: since >= 0 && since < R.shake ? 1 - since / R.shake : 0, today: n >= take.frameOf(EV.cutPage) }
}
