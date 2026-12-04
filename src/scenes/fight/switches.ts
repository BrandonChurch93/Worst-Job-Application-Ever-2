// Wiring's switches of the fight scene: one master for a group of events that belong together, and under it one flag for each event.
// TRIAL3: the death's trial 3 (51.3 to 54.1). `on` is the master, OFF as shipped: with it off none of the seven events is drawn, whatever its own
// flag says, and the scene draws as it did before the trial was laid. With it on, an event is drawn when its own flag is true, so one event can be
// turned off alone under the master. Each owner's switch reads its event here by name; the owner's numbers stay in the owner's file.
//   tall:   the machine carried up tall and dropped (the boss's TALL, s8-bars-046-055/machine.ts)
//   hull:   the lifted hull landing in the room (the room's ROOM_HULL, kit/room.ts)
//   rocks:  the rocks that landing throws (the room's ROOM_HULL.rocks, kit/room.ts)
//   strike: the death told by the strike (the boss's look, DEATH.strike, kit/machine-states.ts)
//   out:    the last beam going out (the finish's OUT, s8-bars-046-055/beams.ts)
//   lens:   the camera's rows for the death (DEATH_TRIAL, s8-bars-046-055/lens.ts)
//   fold:   the fold of the helm's crown blade (the boss's look, FOLD, kit/machine-states.ts); true since its frames were read
export type Trial3Event = 'tall' | 'hull' | 'rocks' | 'strike' | 'out' | 'lens' | 'fold'
export const TRIAL3: { on: boolean } & Record<Trial3Event, boolean> = { on: false, tall: true, hull: true, rocks: true, strike: true, out: true, lens: true, fold: true }
/** Whether an event of trial 3 is drawn: the master AND the event's own flag. */
export const trial3 = (event: Trial3Event): boolean => TRIAL3.on && TRIAL3[event]
