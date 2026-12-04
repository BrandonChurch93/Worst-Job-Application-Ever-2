// The pinball scene's own picture switches: one home, every switch by name, each on by default and each off alone. A value here changes on the pinball
// director's word only. These are not the film's switch, which is `scenes.pinball.on` in src/film-order.json.
// A cell or a kit file reads one by name: import { ringBefore } from '../switches'

// The ring's appearances before the first click: sequence 1 (two rings and one tick) and sequence 2 (shot 2.4).
export const ringBefore = true
// The ring on the sign You're Fired.
export const ringSign = true
// The four things that break or burn.
// The coil's lip breaks.
export const breakCoilLip = true
// The revolving door is torn off.
export const breakDoor = true
// HQ's doors are blown in.
export const breakHqDoors = true
// The sign on fire.
export const burnSign = true
// The flat white field under the table from shot5.6 to out, a rough stand-in for the page under the pipe (order 681; kit/page-field.ts, pin_pose_2's).
export const pageField = true
// The jolt of his glass under the firehouse's leaf while the take holds him at rest, houseSlam to houseOut (ruling T64 a; kit/poses-2.ts pinnedJolt,
// pin_pose_2's).
export const holdJolt = true
