// THE NARROW CLOCK LINE (the Builder's rulings of 8:46 and 9:06 PM MT Dec 3, order 674). Film path only: on the live site the wreck's group is out of the scene.
// The film may hold one frame of the file on the screen for many played frames while the fight goes on (src/film-clock.ts). Two things of the wreck must not
// stand still with it, and nothing else of it leaves the file's frame:
// (a) THE CRATERS' DUST ages through a hold. A dust puff of a crater is dated by the fight's own count (feet.ts: playedFrom, the first count its frame of the
//     file is on the screen) and its age is the counts played since then: the held frames stood on SINCE ITS OWN BIRTH and no others. A puff born after a
//     hold is not older for it. With the lengths off no puff is dated and every puff keeps the file's frame.
// (b) A WOUND IS BORN ON THE FRAME ITS CAUSE STRIKES, never before and not late by the file's clock. The wounds the list dates from the boss's fall on
//     (CUE.FALL) are caused inside the hold before the fall: the cannon's landing makes the barrel's crater, the hull's strike makes the last hole with its
//     burnt middle. Each gets a LEAD over the file's frame: from its cause's count it is as old as the counts played since, `most` at the most; then it waits
//     for the file to come up to it and is on the file's frame again from there on (before the finishing beam fires: the finish and the walk are untouched).
//     The two counts are the boss helper's (its mail of 9:19 PM MT Dec 3: the cannon is on the floor from own 12030, the strike is own 12060); nothing else
//     of its trial is read here. A count that does not lie before the file's own birth of the wound gives no lead.
// THE KEYS (the Builder, 9:23 PM MT Dec 3): (a) may ride alone; (b) rides ONLY with the boss helper's trial of the fall, where the cannon lands and the hull
// strikes on those counts. On Thursday's boss the machine still comes down by the file, so there `early` is off and the two wounds are born by the file.
// What the lead moves: the hole, its soot, cracks, flash, glow, rim plates, rubble, its light, and for the last hole the burnt middle. What stays on the
// file's frame (c): its smoke, the older pieces the fall throws off, every other wound.
import * as THREE from 'three'
import { CUE } from '../../boss/film/cues'
import { FIGHT_ON } from '../../film-clock'
import { playedFrom, playedNow } from './feet'
import { HOLES, type Hole, type Lump } from './plan'

// landing, strike: the fight's own counts of the two causes. most: the counts a wound may be older than the file has it. reach: the frames of the file
// after the last wound's birth that still belong to it (the burnt middle's edge runs out for WOUND.burnt.reach * 1.12 / WOUND.burnt.speed = 11.2 frames).
export const LATE = { landing: 12030, strike: 12060, most: 150, reach: 12 } as const
// dust: part (a), the craters' dust by the count. early: part (b), the two wounds born on their causes' counts.
const KEY = { dust: true, early: false }
export function lateKey(dust: boolean, early: boolean): void { KEY.dust = dust; KEY.early = early }

// hole: its place in HOLES. born: the frame of the file the list dates it. own: the count its cause strikes. from, until: the frames of the file its parts are dated in.
export interface Late { hole: number; born: number; own: number; from: number; until: number }
let list: Late[] | null = null
export function lateWounds(): readonly Late[] {
  if (list) return list
  list = []
  if (!FIGHT_ON) return list
  const last = HOLES.length - 1
  HOLES.forEach((o, n) => {
    if (!(o.born >= CUE.FALL)) return
    const own = n === last ? LATE.strike : LATE.landing
    if (own < playedFrom(o.born)) list!.push({ hole: n, born: o.born, own, from: o.born - 0.5, until: o.born + LATE.reach })
  })
  list.sort((a, b) => a.born - b.born)
  for (let i = 0; i + 1 < list.length; i++) list[i]!.until = Math.min(list[i]!.until, list[i + 1]!.from)
  list = list.filter((w) => w.until > w.from)
  if (list.length > 2) throw new Error('the narrow clock line knows two wounds born early, the list has ' + list.length)
  return list
}
// The frames a wound born early is ahead of the file's frame `file` that is on the screen; 0 before its cause strikes, 0 once the file has come up to it.
export function leadOf(w: Late, file: number | null): number {
  if (file === null || !KEY.early) return 0
  const count = playedNow(file)
  return count >= w.own ? Math.max(0, w.born + Math.min(count - w.own, LATE.most) - file) : 0
}
// The same for a hole of the list: 0 for every hole that is not born early.
export function lateLead(o: Hole, file: number | null): number {
  for (const w of lateWounds()) if (HOLES[w.hole] === o) return leadOf(w, file)
  return 0
}
// A crater's dust: the count it is born on, for the puff's own clock; nothing for any other hole and with the lengths off. (Dated once, when the wreck is
// made, by the file's birth for both ways of the key `early`. A wound born early brings no crater dust of its own: it would stand pale over the hull that has just struck (the critic, 7:41 PM MT Dec 3: dust "never over the hull's faces"); lateNow says which.)
export function craterDust(o: Hole, n: number): { count?: number } {
  if (!FIGHT_ON || o.kind !== 'crater') return {}
  return { count: playedFrom(o.born) }
}
// For the shaders: each wound's frames of the file and its lead now; for the dust, 1 for a wound that is born early (its crater's own dust is not drawn), and the count now.
export function lateNow(file: number, a: THREE.Vector3, b: THREE.Vector3, before: THREE.Vector2, count: { value: number }): void {
  const ws = lateWounds()
  ;[a, b].forEach((u, i) => { const w = ws[i]; if (w) u.set(w.from, w.until, leadOf(w, file)); else u.set(1e9, 1e9, 0) })
  before.set(KEY.early && ws[0] ? 1 : 0, KEY.early && ws[1] ? 1 : 0)
  // (-1: every puff by the file's frame.)
  count.value = KEY.dust ? playedNow(file) : -1
}
// For what is posed by hand each frame (rim plates read the hole's frame, rubble its own): while the wreck is posed the hole and its rubble carry the frame
// they are born on by the lead; lateRest puts the list's frames back before anything else reads them.
let held: { at: { born: number }; born: number }[] = []
let rubble: WeakMap<object, Lump[][]> = new WeakMap()
export function lateSet(file: number, rafts: readonly { lumps: Lump[] }[]): void {
  lateRest()
  const ws = lateWounds()
  if (!ws.length) return
  let mine = rubble.get(rafts)
  if (!mine) { mine = ws.map((w) => rafts.flatMap((r) => r.lumps.filter((l) => l.hole === w.hole && l.born === w.born))); rubble.set(rafts, mine) }
  ws.forEach((w, i) => {
    const lead = leadOf(w, file)
    if (!lead) return
    const hole = HOLES[w.hole]!
    held.push({ at: hole, born: hole.born }); hole.born -= lead
    // (Its rubble lies where it comes to rest from the frame the wound is born: none of it flies before the hull or over the Submit button, and every loose
    // piece lies still at once. The Builder's order 674: "stones and every loose piece lie still by own 12078"; forbidden, "anything on the cap or its word".)
    for (const l of mine![i]!) { held.push({ at: l, born: l.born }); l.born -= lead + Math.ceil(l.air * 60) }
  })
}
export function lateRest(): void {
  for (const h of held) h.at.born = h.born
  held = []
}
