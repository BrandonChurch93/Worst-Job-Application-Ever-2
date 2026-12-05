// SCRATCH, UNREAD. It would replace src/scenes/pinball/s03/table.ts (md5 f190ffd9eaaa34cfe546da2d5449a67e). It is imported by nothing and lies outside src. Below this line the file is the trial as run in scratch (md5 4a1f43c4c85b2bc9604bdbad510cfbc5 on my machine): sequence 3's table, as the table trial hammer-s03-table.scratch.ts in this folder (six comments shortened, the code otherwise equal) with one thing new, behind a switch word of its own, s03DeadBatsFromTake, read softly from the scene's switch file. THE SWITCH IS OFF AS COMMITTED: no switch file names the word, and a switch file without it reads as off. Off, the list of bats that hang dead is the typed list, as it was, and everything this file says is equal to what that trial says. On, the list is every bat of the table but the one the take lands him on, so it never names the bat that answers his click. No draw reads the list: no picture differs with the word on or off. The table trial street-s03-table.scratch.ts in this folder, which reckons the list with no word, is not changed by this one.
// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the table layer: which behaviour of the table is called on which frame. The behaviours are the
// table's own; this file says which, when and how far. A plain function of n; no memory. What moves with the world runs on the take's true
// seconds (timeAt), so it slows with the film in shot 3.3.
import { drawTable } from '../kit/table-parts'
import { all } from '../kit/table-lights'
import type { Draw } from '../contract'
import { at, fall, hammer, since, within, timeAt, trackAt } from '../kit/s03-names'
import { FLIPPER_ID, FLIPPER_INDEX } from './hero'
import * as SWITCHES from '../switches'

export const MACHINE = {
  shut: 2, // frames the firehouse's door takes to slam shut
  flash: 8, // frames a red flash of the windows and lamps takes to die after a thump
  hammerFlash: 3, // frames the red takes to die after a blow of the hammer
  hammer: [0.6, 0.8, 1], // how full the red stands on each blow of the hammer
  open: 3, // frames the door takes to bang open at the kick
  sling: 0.12, // true seconds the slingshot's arm is out
  rock: 0.35, // true seconds Student Loans rocks after his blow
  rockHz: 9, // and how often it goes to and fro in a second
  chase: 4, // lamps a second the drain's lamps chase inward by
  dead: [0, 1, 2, 3, 4] // flippers that hang dead the whole sequence: all but the right Street flipper
}

// THE LIST OF BATS THAT HANG DEAD, behind a word of its own, s03DeadBatsFromTake, read softly from the scene's switch file: a switch file
// without the word reads as off. Off: the list typed above, as it was. On: every bat of the table but the one the take lands him on, so the
// list never names the bat that answers his click, whichever Street bat that is. No draw reads the list: it is a saying of this file only.
const DEAD_FROM_TAKE = (SWITCHES as unknown as Record<string, unknown>).s03DeadBatsFromTake === true

export interface MachineCalls {
  firehouse: { door: number; flash: number; kick: number } // door 0 open to 1 shut; flash 0 to 1 red; kick 0 to 1 while the door bangs open
  slingHazard: number // 0 to 1: the slingshot's arm out
  loans: number // -1 to 1: Student Loans rocking, dying away
  drainChase: { on: boolean; lamps: number } // the drain's lamps chasing inward: how many lamps the chase has run
  plate: number // the plate Unemployment Office at the drain: 0 dark to 1 lit
  flipper: { id: string; index: number; degrees: number; wake: number } // the right Street flipper: the take's own angle (it sags under him on his landing and snaps on the click); wake 0 to 1 lit from inside, from the click
  dead: readonly number[] // the flippers that hang dead
}
/** The table's behaviours on frame n of the scene. */
export function machineAt(n: number): MachineCalls {
  const seconds = (e: Parameters<typeof at>[0]): number => timeAt(n) - timeAt(at(e))
  const held = within(n, 'slam', 'kick')
  const door = n < at('slam') ? 0 : held ? Math.min(1, (since(n, 'slam') + 1) / MACHINE.shut) : fall(since(n, 'kick'), MACHINE.open)
  // Under the hammer the red dies in three frames and stands fuller with each blow, so three blows read as three.
  const flash = !held ? 0 : hammer() ? Math.max(...(['thump1', 'thump2', 'thump3'] as const).map((e, i) => MACHINE.hammer[i]! * fall(since(n, e), MACHINE.hammerFlash))) : Math.max(fall(since(n, 'thump1'), MACHINE.flash), fall(since(n, 'thump2'), MACHINE.flash))
  const rocked = seconds('loans')
  const wake = n < at('click') ? 0 : fall(since(n, 'click'), MACHINE.open) // dark and dead until the click: it sags under him and gives no answer
  return {
    firehouse: { door, flash, kick: n >= at('kick') ? fall(since(n, 'kick'), MACHINE.open) : 0 },
    slingHazard: n >= at('sling') ? fall(seconds('sling'), MACHINE.sling) : 0,
    loans: rocked >= 0 && rocked < MACHINE.rock ? Math.sin(2 * Math.PI * MACHINE.rockHz * rocked) * (1 - rocked / MACHINE.rock) : 0,
    drainChase: { on: within(n, 'loans', 'click'), lamps: Math.max(0, rocked) * MACHINE.chase },
    plate: n >= at('loans') ? 1 : 0,
    flipper: { id: FLIPPER_ID, index: FLIPPER_INDEX, degrees: trackAt(`flipper.${FLIPPER_INDEX}`, n), wake },
    dead: DEAD_FROM_TAKE ? table.flippers.map((f) => f.index).filter((i) => i !== FLIPPER_INDEX) : MACHINE.dead
  }
}

// THE ROOM: what the lamps of the boards and the dark round the table do.

export interface RoomCalls {
  street: number // the Street's lamps: 1 lit
  office: number // the Office behind him: as the storm left its lamps
  firehouseRed: number // the red light of the firehouse and its sign on the floor before it: fuller while it holds him
  dark: number // how much of the room beyond the table's sides the dark hides: 1 whole
}
/** The room on frame n of the scene. */
export const roomAt = (n: number): RoomCalls => ({ street: 1, office: 1, firehouseRed: within(n, 'slam', 'kick') ? 1 : n < at('sling') ? 0.6 : 0.4, dark: 1 })

// THE TABLE: the table-parts kit draws it from the take's names (the firehouse's door shut on houseSlam, shuddering on the thumps, up on houseKick;
// the right Street flipper answering click1), and the table-lights kit sets every lamp and the room's own light after it. One line each; no level
// of this cell's own for the dark.
// THE STEEL BALL IN THIS SEQUENCE: where the take lays steel ball 1 on a frame of this sequence, its place is handed to the kit's
// table to draw, as sequence 4 hands it: the take's own place on every frame, its middle half a ball over the height the take gives it
// (the Street's floor where the take gives none). A take with no such ball here hands nothing and the table is as it stood.
export const steelOn = (n: number): { x: number; y: number; z: number }[] => { const s = steelAt('steel.1', n); return s ? [{ x: s.x, y: s.y, z: ((s as { z?: number }).z ?? floorZ(2)) + 0.5 }] : [] }
export const draw: Draw = (c, out) => {
  const steel = steelOn(c.n)
  if (steel.length > 0) drawTable(c.n, out, undefined, { steel })
  else drawTable(c.n, out)
  all(out, c.n)
}
// The ball this sequence draws, for the lens: the take's path.
export { ballAt } from '../kit/path'
import { steelAt } from '../kit/path'
import { floorZ, table } from '../../../table/layout'
