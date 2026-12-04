// The events of round two of the film (the fight on the bars of the track, score.ts), for the sound to hang on when it comes back: one for each blow that lands, one for each blast that leaves
// his hands, one for each blast that hits, one for each attack he escapes, one for each shot he strikes aside and one for each strike he takes or blocks.
// Nothing here makes a sound or asks for one. The page sends them with the mechanism it has (`io.emit(name, x, y, false)`), from one line:
//   for (const e of fightEventsIn(was, now)) io.emit(e.name, e.x, e.y, false)        (was, now: the film frame of the step before and of this step)
// The limb and the strength are in the name, since an event carries a name and a place and nothing else.
import { BLOWS } from '../../cursor/film/blows'
import { BLASTS, FIGHT, fightContacts, fightPlaceIn, fightTail } from './choreo'
import { CUES, SCORE, breathAt, cueFrames, fightClock, scoreStamp } from './score'
import { CUE } from '../film/cues'

export type FightEventName =
  | 'fight-fist-light' | 'fight-fist-heavy' | 'fight-foot-light' | 'fight-foot-heavy'
  | 'fight-blast-fire' | 'fight-blast-hit' | 'fight-parry' | 'fight-escape' | 'fight-struck' | 'fight-breath' | 'fight-stance' | 'fight-breath-in' | 'fight-spark'
export interface FightEvent { frame: number; name: FightEventName; x: number; y: number; limb?: 'fist' | 'foot'; force?: number; what?: string }

// A blow of this force or more is a heavy one.
export const HEAVY = 0.6

// The boss's strikes, from the cue sheet (score.ts): the ones he escapes, the ones he blocks and the ones that land on him. Each is told on its cue's frame at
// the place where he is on that frame, and carries the strike's name from the sheet. Counted when asked, not when the file is read.
export interface Strike { frame: number; x: number; y: number; what: string }
const strikes = (taken: (t: string) => boolean): Strike[] =>
  CUES.filter((c) => c.strike && c.taken && taken(c.taken)).map((c) => { const f = SCORE.base + cueFrames(c), p = fightPlaceIn(f)!; return { frame: f, x: Math.round(p[0]), y: Math.round(p[1]), what: c.strike! } })
export const fightEscapes = (): Strike[] => strikes((t) => t === 'DODGE')
// A strike he blocks lands on him too: it is a blow he takes, on his arms.
export const fightStruck = (): Strike[] => strikes((t) => t !== 'DODGE')

let made: FightEvent[] | null = null
let madeFor = -1
export function fightEvents(): readonly FightEvent[] {
  if (made && madeFor === scoreStamp()) return made
  madeFor = scoreStamp()
  const out: FightEvent[] = []
  for (const b of BLOWS) {
    if (b.kind === 'blast') { out.push({ frame: b.frame, name: 'fight-blast-hit', x: b.x, y: b.y, force: b.force }); continue }
    const limb = b.kind === 'kick' ? 'foot' : 'fist'
    out.push({ frame: b.frame, name: `fight-${limb}-${b.force >= HEAVY ? 'heavy' : 'light'}`, x: b.x, y: b.y, limb, force: b.force })
  }
  for (const b of BLASTS) { const p = fightPlaceIn(b.leave)!; out.push({ frame: b.leave, name: 'fight-blast-fire', x: Math.round(p[0]), y: Math.round(p[1]), what: b.both ? 'both' : 'one' }) }
  for (const c of fightContacts()) if (c.kind === 'parry') out.push({ frame: c.frame, name: 'fight-parry', x: Math.round(c.x), y: Math.round(c.y) })
  for (const e of fightEscapes()) out.push({ frame: e.frame, name: 'fight-escape', x: e.x, y: e.y, what: e.what })
  for (const s of fightStruck()) out.push({ frame: s.frame, name: 'fight-struck', x: s.x, y: s.y, what: s.what })
  // The Breath: the end of bar 69, where the band stops and he stands and breathes. It stays on the end of bar 69 however many silent beats the Breath is given (score.ts).
  { const f = SCORE.base + breathAt(), p = fightPlaceIn(f)!; out.push({ frame: f, name: 'fight-breath', x: Math.round(p[0]), y: Math.round(p[1]) }) }
  // The ten beats after the join: he drops into the stance (both shoes down at once), breathes in, and the first spark lights between his palms.
  { const t = fightTail(), [x, y] = [Math.round(t.at[0]), Math.round(t.at[1])]
    out.push({ frame: t.stance, name: 'fight-stance', x, y }, { frame: t.breathIn, name: 'fight-breath-in', x, y }, { frame: t.spark, name: 'fight-spark', x, y }) }
  // In the order of the film; on one frame, in the order above.
  made = out.map((e, n) => ({ e, n })).sort((a, b) => a.e.frame - b.e.frame || a.n - b.n).map((r) => r.e)
  return made
}

// The events between two steps of the page: `was` and `now` are the frame of the step before and of this step as the film FILE has them; they go through the
// fight's clock (score.ts), and every event whose own frame is after the one and not after the other is given, once. An event's `frame` stays in the fight's own
// count. Nothing outside round two; nothing when the film goes backwards; nothing from the frame the clock gives for CUE.ARMS on (the fight's room in the file
// ends on the frame before it: with no clock the long score would go on sounding over the finish, the walk and the press).
export function fightEventsIn(was: number, now: number): FightEvent[] {
  const after = fightClock(was), upTo = fightClock(now), end = fightClock(CUE.ARMS)
  if (!(upTo > after) || upTo < FIGHT.from || after >= FIGHT.until || after >= end) return []
  return fightEvents().filter((e) => e.frame > after && e.frame <= upTo && e.frame < end)
}

// How many of each name: for the wiring's test and the sound list.
export function fightEventCounts(): Record<FightEventName, number> {
  const n = { 'fight-fist-light': 0, 'fight-fist-heavy': 0, 'fight-foot-light': 0, 'fight-foot-heavy': 0, 'fight-blast-fire': 0, 'fight-blast-hit': 0, 'fight-parry': 0, 'fight-escape': 0, 'fight-struck': 0, 'fight-breath': 0, 'fight-stance': 0, 'fight-breath-in': 0, 'fight-spark': 0 }
  for (const e of fightEvents()) n[e.name]++
  return n
}
