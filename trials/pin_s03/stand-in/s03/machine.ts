// PINBALL SCENE, sequence 3 FIRED, the machine layer, by pin_s03: which behaviour of the table is called on which frame. The behaviours are the
// pinball builder's; this file says which, when and how far. A plain function of n; no memory. What moves with the world runs on the take's true
// seconds (timeAt), so it slows with the film in shot 3.3.
import { timeAt, trackAt } from '../take'
import { at, since, within } from './cues'
import { FLIPPER_ID, FLIPPER_INDEX, wakeAt } from './hero'

export const MACHINE = {
  shut: 2, // frames the firehouse's door takes to slam shut
  flash: 8, // frames a red flash of the windows and lamps takes to die after a thump
  open: 3, // frames the door takes to bang open at the kick
  sling: 0.12, // true seconds the slingshot's arm is out
  rock: 0.35, // true seconds Student Loans rocks after his blow
  rockHz: 9, // and how often it goes to and fro in a second
  chase: 4, // lamps a second the drain's lamps chase inward by
  wake: 1.5, // degrees the flipper lifts as it wakes under his point: a hair, as a button does
  dead: [0, 1, 2, 3, 4] // flippers that hang dead the whole sequence: all but the right Street flipper
}

export interface MachineCalls {
  firehouse: { door: number; flash: number; kick: number } // door 0 open to 1 shut; flash 0 to 1 red; kick 0 to 1 while the door bangs open
  slingHazard: number // 0 to 1: the slingshot's arm out
  loans: number // -1 to 1: Student Loans rocking, dying away
  drainChase: { on: boolean; lamps: number } // the drain's lamps chasing inward: how many lamps the chase has run (it stops as the film slows)
  plate: number // the plate Unemployment Office at the drain: 0 dark to 1 lit
  flipper: { id: string; index: number; degrees: number; wake: number } // the right Street flipper: the take's angle, less the hair it lifts; wake 0 to 1 lit from inside
  dead: readonly number[] // the flippers that hang dead
}
const fall = (age: number, over: number): number => (age < 0 ? 0 : Math.max(0, 1 - age / over))
/** The table's behaviours on frame n of the scene. */
export function machineAt(n: number): MachineCalls {
  const seconds = (e: Parameters<typeof at>[0]): number => timeAt(n) - timeAt(at(e))
  const held = within(n, 'slam', 'kick')
  const door = n < at('slam') ? 0 : held ? Math.min(1, (since(n, 'slam') + 1) / MACHINE.shut) : fall(since(n, 'kick'), MACHINE.open)
  const flash = held ? Math.max(fall(since(n, 'thump1'), MACHINE.flash), fall(since(n, 'thump2'), MACHINE.flash)) : 0
  const rocked = seconds('loans')
  const wake = n < at('click') ? wakeAt(n) : fall(since(n, 'click'), MACHINE.open)
  return {
    firehouse: { door, flash, kick: n >= at('kick') ? fall(since(n, 'kick'), MACHINE.open) : 0 },
    slingHazard: n >= at('sling') ? fall(seconds('sling'), MACHINE.sling) : 0,
    loans: rocked >= 0 && rocked < MACHINE.rock ? Math.sin(2 * Math.PI * MACHINE.rockHz * rocked) * (1 - rocked / MACHINE.rock) : 0,
    drainChase: { on: within(n, 'loans', 'click'), lamps: Math.max(0, rocked) * MACHINE.chase },
    plate: n >= at('loans') ? 1 : 0,
    flipper: { id: FLIPPER_ID, index: FLIPPER_INDEX, degrees: trackAt(`flipper.${FLIPPER_INDEX}`, n) - MACHINE.wake * wakeAt(n), wake },
    dead: MACHINE.dead
  }
}
