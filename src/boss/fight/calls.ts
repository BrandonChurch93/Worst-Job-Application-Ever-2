// The fight's calls to the boss, one row for each contact that stands on a cue of the sheet (score.ts): his blows that land on the boss and the boss's strikes
// that he blocks or strikes aside. For the boss helper's answers (src/boss/film/answers.ts), which read these rows by the cue's bar name and add only what is
// the boss's own; no frame and no place is typed a second time anywhere. Frames are in the fight's own count; every number moves with the choreography.
import { CUES, frameAt, type Cue } from './score'
import { fightContacts, fightPlaceIn, type Contact } from './choreo'

export interface FightCall {
  // The contact's frame (the fight's own count) and the cue it stands on, as the sheet names it ('43.3').
  frame: number; bar: string
  // The blow or the strike as the sheet names it, where it names one.
  call: string | null
  // The boss's answer to a blow of his ('BLOCK', 'OVER', 'BACK', ...); for a strike of the boss's, what he does with it ('he: BLOCK'); null where the sheet names neither.
  answer: string | null
  kind: Contact['kind']; force: number
  // Where he stands on the page on that frame, and how far above the floor.
  from: [number, number]; hisLift: number
  // The point of the contact: page px and px above the floor.
  hit: [number, number, number]
  // The boss's middle on that cue.
  at: [number, number]
}

const r = (v: number): number => Math.round(v)

export function fightCalls(): FightCall[] {
  const byFrame = new Map<number, Cue>()
  for (const c of CUES) if (!byFrame.has(frameAt(c.at))) byFrame.set(frameAt(c.at), c)
  const out: FightCall[] = []
  for (const c of fightContacts()) {
    const cue = byFrame.get(c.frame), s = fightPlaceIn(c.frame)
    if (!cue || !s) continue
    out.push({ frame: c.frame, bar: cue.at, call: cue.blow ?? cue.strike ?? null, answer: cue.answer ?? (cue.taken ? `he: ${cue.taken}` : null), kind: c.kind, force: +c.force.toFixed(2), from: [r(s[0]), r(s[1])], hisLift: r(s[2]), hit: [r(c.x), r(c.y), r(c.z)], at: [cue.boss[0], cue.boss[1]] })
  }
  return out.sort((a, b) => a.frame - b.frame)
}

// The call on a cue of the sheet; null where no contact stands on it.
export const fightCallAt = (bar: string): FightCall | null => fightCalls().find((k) => k.bar === bar) ?? null
