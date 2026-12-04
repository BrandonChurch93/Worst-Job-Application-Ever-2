// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the table layer, by pin_s03: which behaviour of the table is called on which frame. The behaviours are the
// pinball builder's; this file says which, when and how far. A plain function of n; no memory. What moves with the world runs on the take's true
// seconds (timeAt), so it slows with the film in shot 3.3.
import { FLIP } from '../../../table/layout'
import { fixedShapes, movingShapes } from '../../../table/draw'
import type { Machine } from '../../../table/physics'
import type { Draw } from '../contract'
import { at, fall, since, within, timeAt, trackAt } from '../kit/s03-names'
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

// THE ROOM: what the lamps of the boards and the dark round the table do.

export interface RoomCalls {
  street: number // the Street's lamps: 1 lit
  office: number // the Office behind him: as the storm left its lamps
  firehouseRed: number // the red light of the firehouse and its sign on the floor before it: fuller while it holds him
  dark: number // how much of the room beyond the table's sides the dark hides: 1 whole
}
/** The room on frame n of the scene. */
export const roomAt = (n: number): RoomCalls => ({ street: 1, office: 1, firehouseRed: within(n, 'slam', 'kick') ? 1 : n < at('sling') ? 0.6 : 0.4, dark: 1 })

// THE ROUGH TABLE, until the pinball builder's kit draws the table from the take: today's table as the old page draws it, standing, asked for its
// state by the old names. Nothing of the old table is edited and none of its clocks runs: every "seconds since" it asks for is answered here from
// the take's true seconds. Only the right Street flipper moves; the other five hang.
const NEVER = 99
const stateAt = (n: number, right: number): Machine => {
  const m = machineAt(n), secs = (e: Parameters<typeof at>[0]): number => (n >= at(e) ? timeAt(n) - timeAt(at(e)) : NEVER)
  const held = within(n, 'slam', 'kick')
  const sinces: Record<string, number> = { 'scoop-in:street.firehouse': secs('slam'), 'scoop-kick:street.firehouse': secs('kick'), 'street.sling.left': secs('sling'), 'flash.2': Math.min(secs('thump1'), secs('thump2'), secs('kick')), 'street.bank': secs('loans') }
  void m
  return { balls: held ? [{ mode: 'hold', hold: 'street.firehouse', tier: 2, x: 0, y: 0, z: 0 }] : [], on: {}, gate: [], down: [], live: false, taken: 0, mom: false, since: (name: string) => sinces[name] ?? NEVER, flipperAngle: (side: string) => (side === 'right' ? right : FLIP.rest) } as unknown as Machine
}
export const draw: Draw = (c, out) => {
  const m = machineAt(c.n), id = `flipper.${m.flipper.id}`
  out.push(...fixedShapes())
  for (const s of movingShapes(stateAt(c.n, FLIP.rest), [], true)) if (s.id !== id) out.push(s)
  for (const s of movingShapes(stateAt(c.n, m.flipper.degrees), [], true)) if (s.id === id) out.push(s)
}
// The ball this sequence draws, for the lens (pin_lens, 3:10 AM MT December 4): the take's path where it is built, the stand-in where not.
export { ballAt } from '../kit/s03-standin'
