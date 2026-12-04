// SCRATCH, UNREAD (pin_s02). Would replace src/scenes/pinball/contract.ts (md5 c43747785d84f2a52e11f02ba5f2996c at wip/pin_s02-2 3d98bde5). My first rough stand-in of sequence 2 on the old clock (n 480 to 749), drawn in a side worktree on the scene base 8fdcbd99 before the take and the kits existed; dead.
// STAND-IN (pin_s02's): the shape of a cell of the pinball scene, after the fight's contract, until the wiring helper's scene base is on GitHub.
import type { CursorPose } from '../../cursor/body'
import type { CameraPose, DrawList } from '../../stage/types'

// What a cell is asked with: the table clock's frame, which may lie between two frames.
export interface At { n: number }
export interface Spot { x: number; y: number; z: number }
export type Draw = (at: At, out: DrawList) => void
export type Cursor = (at: At) => CursorPose | null
export type Where = (at: At) => Spot | null
export type Lens = (at: At) => CameraPose | null
// A sound: its name on the sound helper's list and the take's event it hangs on; `to` for a bed's end, `id` for the thing struck.
export interface Cue { name: string; at: string; to?: string; id?: string }
export interface Cell { draw?: Draw; cursor?: Cursor; spot?: Where; lens?: Lens; cues?: () => readonly Cue[] }
export const PICTURE_LAYERS = ['room', 'machine', 'fx', 'hero'] as const
