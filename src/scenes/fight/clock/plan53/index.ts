// THE SECOND CLOCK of the fight scene: the cut of 53 whole bars (the walk begins on bar line 54). It stands beside the clock of the 55-bar cut (../index.ts)
// and changes nothing of it: a file that wants this cut's frames imports from here, a file of the 55-bar cut goes on importing from '../clock'.
// The same functions under the same names, bound to this folder's table. A place is written as ever: '21.1' is beat 1 of bar 21 OF THIS CUT.
// Scene frame 0 is running 5.1 (the page breaks), as in the 55-bar cut; bars 1 to 4 are negative, for sound only. Nobody types a frame.
import { makeClock } from '../make'
import * as table from './table'
import { RUNS, type SeqId } from './table'

export { BARS, BORDERS, CAPTIONS, CUES, GRID, RUNS, SEQUENCES, STOPS, TRACK } from './table'
export type { Expect, SeqId } from './table'

const clock = makeClock<SeqId, typeof table>(table)
export const { trackSecondsOf, exact, at, trackSecondsAt, beatAt, nameAt, within, ramp, since, acted, sequenceAt, span, cuesAt } = clock

/**
 * Where a scene frame of this cut lies in the 55-bar cut: the scene frame there on the same place of the music, and the run of bars the two cuts share
 * (RUNS); null where this cut plays a bar the 55-bar cut has not (bars 9 to 12). One whole shift for a whole run, so a run of frames here is the same run
 * of frames there: none twice, none left out. A cell of the 55-bar cut asked with that frame plays here on the same bars of the track.
 */
export function today(frame: number): { frame: number; run: (typeof RUNS)[number] } | null {
  for (const r of RUNS) if (frame >= r.frame && frame < r.frame + r.frames) return { frame: frame - r.shift, run: r }
  return null
}
/** The other way: where a scene frame of the 55-bar cut lies in this cut; null where this cut has dropped its bar (29, 30, 33, 40, 50 and 51 there). */
export function fromToday(frame: number): { frame: number; run: (typeof RUNS)[number] } | null {
  for (const r of RUNS) if (frame + r.shift >= r.frame && frame + r.shift < r.frame + r.frames) return { frame: frame + r.shift, run: r }
  return null
}
