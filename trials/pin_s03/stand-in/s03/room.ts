// PINBALL SCENE, sequence 3 FIRED, the room layer, by pin_s03: what the lamps of the boards and the dark round the table do. A plain function of n.
import { at, within } from './cues'

export interface RoomCalls {
  street: number // the Street's lamps: 1 lit
  office: number // the Office behind him: as the storm left its lamps
  firehouseRed: number // the red light of the firehouse and its sign on the floor before it: fuller while it holds him
  dark: number // how much of the room beyond the table's sides the dark hides: 1 whole
}
/** The room on frame n of the scene. */
export const roomAt = (n: number): RoomCalls => ({ street: 1, office: 1, firehouseRed: within(n, 'slam', 'kick') ? 1 : n < at('sling') ? 0.6 : 0.4, dark: 1 })
