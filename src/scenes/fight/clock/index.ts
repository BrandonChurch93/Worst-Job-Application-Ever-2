// The clock of the fight scene: the one place where a bar and beat of the owner's cut track becomes a frame. Kept by the fight helper (keeper of the sheet).
// A place is written as the choreography writes it: '26.2' is beat 2 of running bar 26, '26.2+' the eighth after it, '26.2e' and '26.2a' the sixteenths
// before and after that eighth; '56.1' is the bar line on which the fixed part begins. Bar numbers never change, whatever bars the cut drops.
// Scene frame 0 is running 5.1 (the page breaks); bars 1 to 4 are negative, for sound only. Every function is plain: the same frame in gives the same
// number out, and nothing is kept from frame to frame. Nobody types a frame: write at('26.2+').
import { BARS, CUES, GRID, SEQUENCES, STOPS, type SeqId } from './table'

export { BARS, BORDERS, CAPTIONS, CUES, GRID, SEQUENCES, STOPS } from './table'
export type { Expect, SeqId } from './table'

const SUB: Record<string, number> = { '': 0, e: 0.25, '+': 0.5, a: 0.75 }
const first: number = GRID.firstBar, last: number = GRID.lastBar
const plays = (bar: number): boolean => BARS[bar - first]?.plays ?? true
// The second of the cut track on which a bar begins; the bar line after the last bar is one bar on.
const barSeconds = (bar: number): number => (bar <= last ? BARS[bar - first].t : BARS[last - first].t + (plays(last) ? GRID.barSeconds : 0))

function parse(name: string): { bar: number; beat: number } {
  const m = /^(\d+)\.([1-4])([e+a]?)$/.exec(name)
  if (!m) throw new Error(`clock: not a bar and beat: "${name}"`)
  const bar = Number(m[1]), beat = Number(m[2]) - 1 + SUB[m[3]]
  if (bar < first || bar > last + 1 || (bar === last + 1 && beat > 0)) throw new Error(`clock: outside the cut: "${name}"`)
  return { bar, beat }
}

/** Seconds of the cut track at a bar and beat. A dropped bar takes no time: every place in it is its bar line. */
export function trackSecondsOf(name: string): number {
  const { bar, beat } = parse(name)
  return barSeconds(bar) + (plays(bar) ? beat * GRID.beatSeconds : 0)
}

const memo = new Map<string, number>()
/** The scene frame of a bar and beat, not rounded. */
export function exact(name: string): number {
  let f = memo.get(name)
  if (f === undefined) { f = (trackSecondsOf(name) - GRID.trackSecondsAtOrigin) * GRID.fps; memo.set(name, f) }
  return f
}
/** The scene frame of a bar and beat: the whole frame nearest to it (never more than 1/120 s off the track). */
export const at = (name: string): number => Math.round(exact(name))

/** Seconds of the cut track that sound on a scene frame: for the layer of sound. */
export const trackSecondsAt = (frame: number): number => GRID.trackSecondsAtOrigin + frame / GRID.fps

/** Where a scene frame lies in the track: the running bar and the beat in it, 1 up to but not 5 (2.5 is the eighth after beat 2). */
export function beatAt(frame: number): { bar: number; beat: number } {
  const t = trackSecondsAt(frame)
  let bar = first
  for (let r = first; r <= last; r++) if (plays(r) && barSeconds(r) <= t + 1e-9) bar = r
  const beat = (t - barSeconds(bar)) / GRID.beatSeconds
  if (bar === last && beat >= GRID.beatsPerBar) return { bar: last + 1 + Math.floor(beat / GRID.beatsPerBar - 1), beat: 1 + (beat % GRID.beatsPerBar) }
  return { bar, beat: 1 + beat }
}
/** The nearest sixteenth to a scene frame as the choreography writes it, and how many frames the frame lies after it (negative: before). For logs and sheets. */
export function nameAt(frame: number): { name: string; off: number } {
  const { bar, beat } = beatAt(frame)
  let q = Math.round((beat - 1) * 4), b = bar
  if (q >= GRID.beatsPerBar * 4) { q -= GRID.beatsPerBar * 4; b += 1; while (b <= last && !plays(b)) b += 1 }
  if (q < 0) q = 0
  const name = `${b}.${1 + Math.floor(q / 4)}${['', 'e', '+', 'a'][q % 4]}`
  return { name, off: +(frame - exact(name)).toFixed(3) }
}

/** True from the frame of `from` up to, not with, the frame of `until`. */
export const within = (frame: number, from: string, until: string): boolean => frame >= at(from) && frame < at(until)
/** How far a frame has come from one place to another: 0 at or before `from`, 1 at or after `until`, straight between. */
export function ramp(frame: number, from: string, until: string): number {
  const a = exact(from), b = exact(until)
  return b <= a ? (frame >= a ? 1 : 0) : Math.min(1, Math.max(0, (frame - a) / (b - a)))
}
/** Frames since a place (negative before it). */
export const since = (frame: number, name: string): number => frame - at(name)

/**
 * The acted frame of a scene frame. It is the scene frame itself but for the one stop of the fight (40.3): there the acting holds on the frame of the
 * hit for four frames more and then runs a little faster, so that it has caught up on 40.4. The track never stops. Every layer of a picture is asked
 * with the same acted frame, so that all of them stop together; sound and words are asked with the scene frame.
 */
export function acted(frame: number): number {
  for (const s of STOPS) {
    if (frame <= s.frame || frame >= s.caught) continue
    if (frame <= s.frame + s.hold) return s.frame
    return s.frame + ((frame - s.frame - s.hold) * (s.caught - s.frame)) / (s.caught - s.frame - s.hold)
  }
  return frame
}

/** The sequence a scene frame lies in, or null before the first and from the bar line on which the fixed part begins. */
export function sequenceAt(frame: number): (typeof SEQUENCES)[number] | null {
  for (const s of SEQUENCES) if (frame >= s.frame && frame < s.frame + s.frames) return s
  return null
}
/** The first and the one-past-last scene frame of a sequence. */
export function span(id: SeqId): { from: number; until: number } {
  const s = SEQUENCES.find((q) => q.id === id)
  if (!s) throw new Error(`clock: no sequence "${id}"`)
  return { from: s.frame, until: s.frame + s.frames }
}
/** The cues of the sheet that fall on a scene frame (most frames: none). */
export const cuesAt = (frame: number): readonly (typeof CUES)[number][] => CUES.filter((c) => c.frame === frame && !c.dropped)
