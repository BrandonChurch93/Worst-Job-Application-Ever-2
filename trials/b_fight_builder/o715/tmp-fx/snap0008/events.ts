// The events of round two of the film (8868 to 9666), for the sound to hang on when it comes back: one for each blow that lands, one for each blast that leaves
// his hands, one for each blast that hits, one for each attack he escapes, one for each shot he strikes aside and one for the blow he takes.
// Nothing here makes a sound or asks for one. The page sends them with the mechanism it has (`io.emit(name, x, y, false)`), from one line:
//   for (const e of fightEventsIn(was, now)) io.emit(e.name, e.x, e.y, false)        (was, now: the film frame of the step before and of this step)
// The limb and the strength are in the name, since an event carries a name and a place and nothing else.
import { BLOWS } from '../../cursor/film/blows'
import { BLASTS, FIGHT, fightContacts, fightPlaceAt } from './choreo'

export type FightEventName =
  | 'fight-fist-light' | 'fight-fist-heavy' | 'fight-foot-light' | 'fight-foot-heavy'
  | 'fight-blast-fire' | 'fight-blast-hit' | 'fight-parry' | 'fight-escape' | 'fight-struck'
export interface FightEvent { frame: number; name: FightEventName; x: number; y: number; limb?: 'fist' | 'foot'; force?: number; what?: string }

// A blow of this force or more is a heavy one.
export const HEAVY = 0.6

// The attacks he escapes: the frame the attack is where he was, the place of the attack on the page, and which attack it is.
// The spear's point, the two rockets that land at his heels, the blade of the fore leg, the bolt of the long barrel, the three beams (the place he stood on
// each beam's line three frames before it was lit) and the first shell of the volley. A test holds each row to the boss's own tables.
export const ESCAPES: readonly { frame: number; x: number; y: number; what: 'spear' | 'rocket' | 'blade' | 'bolt' | 'beam' | 'shell' }[] = [
  { frame: 8944, x: 600, y: 558, what: 'spear' },
  { frame: 9023, x: 558, y: 477, what: 'rocket' },
  { frame: 9038, x: 521, y: 211, what: 'rocket' },
  { frame: 9193, x: 1097, y: 501, what: 'blade' },
  { frame: 9240, x: 1069, y: 544, what: 'bolt' },
  { frame: 9342, x: 1323, y: 458, what: 'beam' },
  { frame: 9364, x: 1138, y: 699, what: 'beam' },
  { frame: 9386, x: 496, y: 625, what: 'beam' },
  { frame: 9458, x: 1316, y: 369, what: 'shell' }
]
// The blows that land on him: HIT3, the near miss that throws him into the pillar, and the butt of the helm that throws him up off the lamp (9197, the
// Builder's ruling of December 1 on the long butt), at the place where the helm's edge takes him.
export const STRUCK: readonly { frame: number; x: number; y: number }[] = [{ frame: 9078, x: 1121, y: 474 }, { frame: 9197, x: 1036, y: 584 }]

let made: FightEvent[] | null = null
export function fightEvents(): readonly FightEvent[] {
  if (made) return made
  const out: FightEvent[] = []
  for (const b of BLOWS) {
    if (b.kind === 'blast') { out.push({ frame: b.frame, name: 'fight-blast-hit', x: b.x, y: b.y, force: b.force }); continue }
    const limb = b.kind === 'kick' ? 'foot' : 'fist'
    out.push({ frame: b.frame, name: `fight-${limb}-${b.force >= HEAVY ? 'heavy' : 'light'}`, x: b.x, y: b.y, limb, force: b.force })
  }
  for (const b of BLASTS) { const p = fightPlaceAt(b.leave)!; out.push({ frame: b.leave, name: 'fight-blast-fire', x: Math.round(p[0]), y: Math.round(p[1]), what: b.both ? 'both' : 'one' }) }
  for (const c of fightContacts()) if (c.kind === 'parry') out.push({ frame: c.frame, name: 'fight-parry', x: Math.round(c.x), y: Math.round(c.y) })
  for (const e of ESCAPES) out.push({ frame: e.frame, name: 'fight-escape', x: e.x, y: e.y, what: e.what })
  for (const s of STRUCK) out.push({ frame: s.frame, name: 'fight-struck', x: s.x, y: s.y })
  // In the order of the film; on one frame, in the order above.
  made = out.map((e, n) => ({ e, n })).sort((a, b) => a.e.frame - b.e.frame || a.n - b.n).map((r) => r.e)
  return made
}

// The events whose frame is after `after` and not after `upTo` (film frames). Asked once for each step of the page with the frame of the step before,
// every event is given once. Nothing outside round two; nothing when the film goes backwards.
export function fightEventsIn(after: number, upTo: number): FightEvent[] {
  if (!(upTo > after) || upTo < FIGHT.from || after >= FIGHT.until) return []
  return fightEvents().filter((e) => e.frame > after && e.frame <= upTo)
}

// How many of each name: for the wiring's test and the sound list.
export function fightEventCounts(): Record<FightEventName, number> {
  const n = { 'fight-fist-light': 0, 'fight-fist-heavy': 0, 'fight-foot-light': 0, 'fight-foot-heavy': 0, 'fight-blast-fire': 0, 'fight-blast-hit': 0, 'fight-parry': 0, 'fight-escape': 0, 'fight-struck': 0 }
  for (const e of fightEvents()) n[e.name]++
  return n
}
