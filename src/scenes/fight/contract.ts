import type { CursorPose } from '../../cursor/body'
import type { CameraPose, DrawList } from '../../stage/types'
import { GRID, SEQUENCES as CLOCK_SEQUENCES, acted, beatAt, trackSecondsAt, type SeqId } from './clock'
import { PLAN, plan53 } from './clock/now'

// THE CONTRACT OF THE FIGHT SCENE (wiring's file; the fight director's building order 1, December 4).
// The grid: a folder for every sequence, a file for every layer, one owner for every file. A file is a CELL. Nobody edits a cell that is not theirs, nobody
// edits an old file, and nobody edits this file, index.ts or the clock but their keepers. A cell that is not there yet draws nothing: the scene still draws.
//
// The rules of a cell (the director's point 7):
// 1. A plain function of the scene's frame. No memory, no clock of its own, no step: the same frame asked twice, in any order, gives the same thing.
// 2. No played frame and no frame of the file typed by hand. A cell speaks in bar.beat of the cut through the clock (clock/index.ts, the keeper's: at,
//    within, ramp, since). A cell never calls `acted`: the scene has done so before it asks.
// 3. What it draws it puts on the draw list as shapes; a shape with a `part` is made real by the maker of that part, which lies in kit/ (one file a body owner).
// 4. While a frame of the scene is drawn the old film's clocks are unset: no old body answers by the old film's frame on its own. A kit maker that borrows
//    an old body by the old film's frame sets that frame just before its own pose and unsets it straight after, inside its own call (the director's ruling
//    of 1:34 AM, December 4). Nothing else of the old film is set.

// The folder of each sequence. Bar numbers never change, whatever bars the cut drops, so a folder's name holds no frame. The frames are the clock's.
// THE SECOND PLAN (the cut of 53 bars, the keeper's clock/plan53) has the sequences n0 to n6, each with a folder of its own, so no cell of the new plan
// lies in a folder of the 55-bar cut. A bar number in the name of an n folder is a bar of the 53.
export type NewSeqId = plan53.SeqId
export type AnySeq = SeqId | NewSeqId
export const NEW_FOLDERS: Record<NewSeqId, string> = {
  n0: 'n0-bars-001-004',
  n1: 'n1-bars-005-008',
  n2: 'n2-bars-009-020',
  n3: 'n3-bars-021-028',
  n4: 'n4-bars-029-041',
  n5: 'n5-bars-042-045',
  n6: 'n6-bars-046-053'
}
export const FOLDERS: Record<AnySeq, string> = {
  ...NEW_FOLDERS,
  s0: 's0-bars-001-004',
  s1: 's1-bars-005-008',
  s2: 's2-bars-009-016',
  s3: 's3-bars-017-024',
  s4: 's4-bars-025-032',
  s5: 's5-bars-033-034',
  s6: 's6-bars-035-041',
  s7: 's7-bars-042-045',
  s8: 's8-bars-046-055'
}
export type { SeqId }
export { PLAN }

// The layers. Six draw (in this order, the later over the earlier where two draw in one place), one is the lens, two are lists.
export const PICTURE_LAYERS = ['room', 'sky', 'wreck', 'machine', 'hero', 'beams'] as const
export const LAYERS = [...PICTURE_LAYERS, 'lens', 'words', 'cues'] as const
export type Layer = (typeof LAYERS)[number]

export interface Span { id: SeqId; folder: string; name: string; first: number; until: number; frames: number }
// The sequences the cut has, with their frames of the scene: `first` to `until` - 1, read from the clock's table. A sequence whose bars are all dropped
// has no frame and does not exist. The omen lies before the picture: its frames are negative, and it has sound and words only.
export const SPANS: readonly Span[] = CLOCK_SEQUENCES.filter((s) => s.frames > 0).map((s) => ({ id: s.id, folder: FOLDERS[s.id], name: s.name, first: s.frame, until: s.frame + s.frames, frames: s.frames }))
// The sequences of the picture: from the scene's frame 0.
export const PICTURE_SPANS: readonly Span[] = SPANS.filter((s) => s.first >= 0)
if (!PICTURE_SPANS.length || PICTURE_SPANS[0]!.first !== 0) throw new Error('no sequence starts on the frame the picture starts on')
if (PICTURE_SPANS[PICTURE_SPANS.length - 1]!.until !== GRID.frames) throw new Error('the last sequence does not end on the frame the fixed part begins on')

// What a cell is asked with.
export interface At {
  // THE FRAME A CELL ACTS ON: the acted frame of the clock. It is the scene's frame but through the fight's one stop (40.3), where it holds four frames
  // and then catches up; so every layer of the picture stops together. It is not always a whole number: the stop and the open shutter give fractions.
  n: number
  // The scene's own frame, which never stops: for a thing that must run on through the stop. Most cells have no use for it.
  scene: number
  // The sequence `n` lies in (one of the 55-bar cut's for a cell of that cut, one of n0 to n6 for a cell of the second plan), `n` counted from the sequence's first frame, the sequence's frames, and how far through it, 0 to under 1.
  seq: AnySeq
  local: number
  frames: number
  u: number
  // The running bar and the beat in it, counted from 1 with its fraction (1 to under 5): of `n`, so a move written in beats stops with the rest.
  // `seconds` is the second of the cut track that sounds on the scene's own frame: the track runs on through the stop.
  bar: number
  beat: number
  seconds: number
}
export const spanAt = (n: number): Span => {
  let hit = PICTURE_SPANS[0]!
  for (const s of PICTURE_SPANS) if (n >= s.first) hit = s
  return hit
}
export const atOf = (scene: number): At => {
  const n = acted(scene), s = spanAt(n), b = beatAt(n)
  return { n, scene, seq: s.id, local: n - s.first, frames: s.frames, u: Math.min(1, Math.max(0, (n - s.first) / s.frames)), bar: b.bar, beat: b.beat, seconds: trackSecondsAt(scene) }
}

// THE TWO CUTS. SPANS, spanAt and atOf above are the 55-bar cut's and stay so whatever the keeper's switch (clock/plan.json) says: they answer in that
// cut's frames, and the cells and kit files of that cut go on asking them. Below is the same for the second plan, in the scene's frames of the 53 bars.
// The scene (index.ts) is built from the one or the other by the switch: cut55 as committed, and then nothing below is asked by anything.
// A CELL OF THE SECOND PLAN lies in an n folder and is asked with an At whose `n`, `bar` and `beat` are of the 53 bars and whose `seq` is n1 to n6.
// A CELL OF THE 55-BAR CUT IN THE SECOND PLAN is not moved and not edited: where the two cuts share a run of bars the scene asks it with the At of its
// own cut for the frame on the same place of the music (plan53's `today`), layer by layer, and only for a layer that has no cell in the n folder.
export interface NewSpan { id: NewSeqId; folder: string; name: string; first: number; until: number; frames: number }
export const NEW_SPANS: readonly NewSpan[] = plan53.SEQUENCES.filter((s) => s.frames > 0).map((s) => ({ id: s.id, folder: NEW_FOLDERS[s.id], name: s.name, first: s.frame, until: s.frame + s.frames, frames: s.frames }))
export const NEW_PICTURE_SPANS: readonly NewSpan[] = NEW_SPANS.filter((s) => s.first >= 0)
if (!NEW_PICTURE_SPANS.length || NEW_PICTURE_SPANS[0]!.first !== 0) throw new Error('no sequence of the second plan starts on the frame the picture starts on')
if (NEW_PICTURE_SPANS[NEW_PICTURE_SPANS.length - 1]!.until !== plan53.GRID.frames) throw new Error('the last sequence of the second plan does not end on the frame the fixed part begins on')
export const newSpanAt = (n: number): NewSpan => {
  let hit = NEW_PICTURE_SPANS[0]!
  for (const s of NEW_PICTURE_SPANS) if (n >= s.first) hit = s
  return hit
}
export const newAtOf = (scene: number): At => {
  const n = plan53.acted(scene), s = newSpanAt(n), b = plan53.beatAt(n)
  return { n, scene, seq: s.id, local: n - s.first, frames: s.frames, u: Math.min(1, Math.max(0, (n - s.first) / s.frames)), bar: b.bar, beat: b.beat, seconds: plan53.trackSecondsAt(scene) }
}

// A place in the room: page px on the 1920 by 1080 page (x to the right, y down) and px over the floor.
export interface Spot { x: number; y: number; z: number }

// WHAT A CELL FILE EXPORTS. Every name is optional; a file exports what its layer has.
// room.ts, sky.ts, wreck.ts, machine.ts, hero.ts, beams.ts:
//   export const draw: Draw      the layer's shapes for the frame, pushed on the list
// hero.ts also:
//   export const cursor: Cursor  the plain arrow's pose while he is the plain arrow (null while the figure with limbs is drawn by draw, or while he is not seen)
//   export const spot: Where     where he is, for the other layers (the lens, the beams, the machine's aim)
// machine.ts also:
//   export const spot: Where     where the machine's middle is
// lens.ts:
//   export const lens: Lens      the camera of the frame; null hands the frame to the scene's standing lens
// words.ts:
//   export const captions        lines of words on the screen, each from a place to a place (the first place without it). New words go to the lead first.
// cues.ts:
//   export const cues            sounds, each on a place, by name
export type Draw = (at: At, out: DrawList) => void
export type Cursor = (at: At) => CursorPose | null
export type Where = (at: At) => Spot | null
export type Lens = (at: At) => CameraPose | null
export interface Caption { in: string; out: string; text: string }
export interface Cue { at: string; name: string }
export interface Cell { draw?: Draw; cursor?: Cursor; spot?: Where; lens?: Lens; captions?: readonly Caption[]; cues?: readonly Cue[] }

// THE BORDERS are the keeper's, typed by script from the choreography: BORDERS of clock/table.ts, one for the first frame of each sequence and one for
// the frame after the scene's last, which is the first frame of the fixed walk. The scene hands them on as `borders`.
