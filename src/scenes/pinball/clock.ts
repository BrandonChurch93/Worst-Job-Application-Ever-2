import take from './take.json'
import now from './take-now.json'

// The clock of the pinball scene is THE TAKE (take.json, the pinball builder's: the path writes it). This file only reads it. A frame of the scene is asked
// for by the name the take gives it and is typed in no other file: at('s03'), at('shot-4.3'), at('click-save').
// THE ONE CLOCK UNTIL THE PATH IS LAWFUL (the pinball director, 2:58 AM MT, December 4; the pinball builder, 2:59 AM). Over a take of the path (one with
// officeLand on s02), each of the spans 2 to 5 that still has the length of the choreography's old target is read from take-now.json, the sequence builders'
// stand-ins' frames at his speed, counted from the span's first frame; a span the take has measured is read from the take. Every span abuts the one before,
// so a name's frame is the span's start and its place in the span. Span 1 is never touched. Over any other take nothing is laid.
const LAID = ['s02', 's03', 's04', 's05'] as const
type Laid = { old: Record<string, number>; spans: Record<string, { length: number; frames: Record<string, number> }> }
/** The frames the clock reads for a take's frames, and whether any span of take-now.json was laid over it. */
export function laidOver(own: Record<string, number>, list: Laid = now): { frames: Record<string, number>; laid: boolean } {
  const ends = [...LAID.map((id) => own[id]), own.out]
  if (own.officeLand === undefined || own.officeLand !== own.s02 || ends.some((f) => f === undefined)) return { frames: own, laid: false }
  const stale = LAID.map((id, i) => ends[i + 1]! - ends[i]! === list.old[id])
  if (!stale.some((s) => s)) return { frames: own, laid: false }
  const frames: Record<string, number> = {}
  for (const [name, f] of Object.entries(own)) if (f < ends[0]!) frames[name] = f
  let start = ends[0]!
  LAID.forEach((id, i) => {
    const a = ends[i]!, b = ends[i + 1]!, span = list.spans[id]!
    const mine = Object.entries(own).filter(([, f]) => f >= a && f < b)
    if (stale[i]) {
      // A name of the take the list does not have keeps its place, held inside the span.
      for (const [name, f] of mine) frames[name] = start + Math.min(f - a, span.length - 1)
      for (const [name, f] of Object.entries(span.frames)) frames[name] = start + f
      start += span.length
    } else {
      for (const [name, f] of mine) frames[name] = start + (f - a)
      start += b - a
    }
  })
  for (const [name, f] of Object.entries(own)) if (f >= own.out!) frames[name] = start
  return { frames, laid: true }
}
const read = laidOver(take.frames)
/** True while a span of the stand-ins' targets (take-now.json) lies over the take's frames. */
export const TARGETS_NOW: boolean = read.laid
const frames: Record<string, number> = { ...read.frames }
// Wiring's own names (take-now.json `also`): a name the pinball director has ruled that the take does not carry yet stands on the frame of a name the
// take has. A name the take or a laid span already has is never touched.
for (const [name, on] of Object.entries(now.also as Record<string, string>)) if (!(name in frames) && on in frames) frames[name] = frames[on]!
export const FPS: number = take.fps
export const has = (name: string): boolean => Object.prototype.hasOwnProperty.call(frames, name)
/** The scene's frame of a name of the take. */
export const at = (name: string): number => {
  if (!has(name)) throw new Error(`take: no frame called "${name}"`)
  return frames[name]!
}
/** Every name of the take with its frame, in the order of the frames. */
export const NAMES: readonly { name: string; frame: number }[] = Object.entries(frames).map(([name, frame]) => ({ name, frame })).sort((a, b) => a.frame - b.frame)

export const SEQUENCE_IDS = ['s01', 's02', 's03', 's04', 's05'] as const
export type SeqId = (typeof SEQUENCE_IDS)[number]
/** The frames of the scene: the frame after its last, by the name `out`. */
export const FRAMES: number = at('out')
/** The first and the one-past-last frame of a sequence. */
export const span = (id: SeqId): { from: number; until: number } => {
  const i = SEQUENCE_IDS.indexOf(id)
  return { from: at(id), until: i + 1 < SEQUENCE_IDS.length ? at(SEQUENCE_IDS[i + 1]!) : FRAMES }
}
/** True from the frame of `from` up to, not with, the frame of `until`. */
export const within = (n: number, from: string, until: string): boolean => n >= at(from) && n < at(until)
/** How far a frame has come from one name to another: 0 at or before `from`, 1 at or after `until`, straight between. */
export const ramp = (n: number, from: string, until: string): number => {
  const a = at(from), b = at(until)
  return b <= a ? (n >= a ? 1 : 0) : Math.min(1, Math.max(0, (n - a) / (b - a)))
}
/** Frames since a name (negative before it). */
export const since = (n: number, name: string): number => n - at(name)

if (at('s01') !== 0) throw new Error('take: s01 is not on frame 0')
for (const f of Object.values(frames)) if (!Number.isInteger(f) || f < 0 || f > FRAMES) throw new Error('take: a frame is not a whole number from 0 to out')
for (const id of SEQUENCE_IDS) if (span(id).until <= span(id).from) throw new Error(`take: the sequence ${id} has no frame`)
