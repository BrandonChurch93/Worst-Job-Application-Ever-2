import type { CursorPose } from '../../cursor/body'
import type { CameraPose, DrawList } from '../../stage/types'
import { FPS, FRAMES, SEQUENCE_IDS, span, type SeqId } from './clock'

// THE CONTRACT OF THE PINBALL SCENE (wiring's file; the pinball director's order of work, December 4).
// The grid: a folder for every sequence (s01 to s05: no folder's name holds a frame), a file for every layer, one owner for every file. A file is a CELL.
// Nobody edits a cell that is not theirs, nobody edits an old file, and nobody edits this file, index.ts or clock.ts but wiring. A cell that is not there
// yet draws nothing: the scene still draws.
//
// The rules of a cell:
// 1. A plain function of the scene's frame n. No memory, no clock of its own, no step: the same frame asked twice, in any order, gives the same thing.
// 2. No frame typed by hand: a frame is asked of the take by its name (clock.ts: at, within, ramp, since). No played frame and no frame of the file.
// 3. The ball's place on every frame is the path's (kit/path.ts, the pinball builder's, one owner for the whole path). No cell moves the ball.
// 4. What a cell draws it puts on the draw list as shapes; a shape with a `part` is made real by the maker of that part, which lies in kit/.
// 5. While a frame of the scene is drawn the old film's clocks are unset: nothing of the old table answers by the old film's frame on its own. A kit maker
//    that borrows an old body by the old film's frame sets that frame just before its own pose and unsets it straight after, inside its own call.

export const NAMES: Record<SeqId, string> = { s01: 'HIRED', s02: 'THE GRIND', s03: 'FIRED', s04: 'HE PLAYS', s05: 'THE COMET' }

// The layers. Four draw (in this order, the later over the earlier where two draw in one place), one is the lens, one is a list.
export const PICTURE_LAYERS = ['table', 'ball', 'hero', 'effects'] as const
export const LAYERS = [...PICTURE_LAYERS, 'lens', 'cues'] as const
export type Layer = (typeof LAYERS)[number]

export interface Span { id: SeqId; folder: string; name: string; first: number; until: number; frames: number }
// The sequences with their frames of the scene, `first` to `until` - 1, read from the take by name.
export const SPANS: readonly Span[] = SEQUENCE_IDS.map((id) => {
  const s = span(id)
  return { id, folder: id, name: NAMES[id], first: s.from, until: s.until, frames: s.until - s.from }
})
if (SPANS[SPANS.length - 1]!.until !== FRAMES) throw new Error('the last sequence does not end on the frame the old page takes over')

// What a cell is asked with.
export interface At {
  // The scene's frame, 0 on its first; it may lie between two frames (the open shutter asks for the moments inside a frame).
  n: number
  // The sequence it lies in, the frame counted from the sequence's first, the sequence's frames, and how far through it, 0 to under 1.
  seq: SeqId
  local: number
  frames: number
  u: number
  // Seconds of the scene.
  seconds: number
}
export const spanAt = (n: number): Span => {
  let hit = SPANS[0]!
  for (const s of SPANS) if (n >= s.first) hit = s
  return hit
}
export const atOf = (n: number): At => {
  const s = spanAt(n)
  return { n, seq: s.id, local: n - s.first, frames: s.frames, u: Math.min(1, Math.max(0, (n - s.first) / s.frames)), seconds: n / FPS }
}

// WHAT A CELL FILE EXPORTS. Every name is optional; a file exports what its layer has.
// table.ts, ball.ts, hero.ts, effects.ts:
//   export const draw: Draw      the layer's shapes for the frame, pushed on the list
// hero.ts also:
//   export const cursor: Cursor  the plain arrow's pose where the scene shows him as the plain arrow (null where draw shows him, or where he is not seen)
// lens.ts:
//   export const lens: Lens      the camera of the frame; null hands the frame to the scene's standing lens
// cues.ts:
//   export const cues            sounds, each on a name of the take, by the sound's name
export type Draw = (at: At, out: DrawList) => void
export type Cursor = (at: At) => CursorPose | null
export type Lens = (at: At) => CameraPose | null
export interface Cue { at: string; name: string }
export interface Cell { draw?: Draw; cursor?: Cursor; lens?: Lens; cues?: readonly Cue[] }
