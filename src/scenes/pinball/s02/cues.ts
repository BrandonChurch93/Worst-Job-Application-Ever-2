// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the cues. Every sound of the span by its name on the sound helper's list (list 2), on the event of the
// take it hangs on. I make no sound. A bed has `to`, the event it ends on; a cup's kicker has `cup` (1, 2 or 3: each cup has its own kicker).
// A cue whose event the take does not have yet is kept back until it has: the list below is whole, the list given out is what the take can place.
import { has } from '../clock'
import type { Cue } from '../contract'
import { NAMES, RING, cups, frame, listOf, ringBefore } from './table'

// `after`: frames after the event, a named number of mine, where the take has no name for the moment itself (negative: before it).
export interface GrindCue extends Cue { to?: string; cup?: number; after?: number; kind: 'shot' | 'bed' | 'mark' }
// No more than six thunder cracks a second: the sound helper's rule for the storm.
const CRACK = { least: 10 }
const cupOf = (id: string): number => cups.findIndex((c) => c.id === id) + 1
const hits = listOf('cupHit')
// The storm's cracks: on the cups' blows from the storm's first to the triple kick, never nearer than `least` frames.
const cracks = (): GrindCue[] => {
  const out: GrindCue[] = []
  let last = -Infinity
  for (const h of hits) {
    if (h.n < frame('stormStart') || h.n >= frame('tripleKick') || h.n - last < CRACK.least) continue
    out.push({ at: h.name, name: 'thunder-crack', kind: 'shot' })
    last = h.n
  }
  return out
}
export const wanted: readonly GrindCue[] = [
  ...hits.map((h): GrindCue => ({ at: h.name, name: 'cup-kicker', kind: 'shot', cup: cupOf(h.id) })),
  ...cracks(),
  { at: NAMES.tripleAir, to: NAMES.tripleKick, name: 'gap-of-air', kind: 'mark' },
  { at: NAMES.tripleKick, name: 'thunderclap', kind: 'shot' },
  { at: NAMES.tripleKick, name: 'machine-cut', kind: 'mark' },
  // The ring's faint tick: the ring lights RING.lead frames before this name (table.ts); the take has no name for the ring.
  // It goes with the ring: off with the switch ringBefore.
  ...(ringBefore ? [{ at: NAMES.flipperPass, after: -RING.lead, name: 'electric-tick', kind: 'shot' } as GrindCue] : []),
  { at: NAMES.edge, name: 'relay-clunk', kind: 'shot' },
  { at: `${NAMES.chuteRail}.1`, to: NAMES.mouth, name: 'rail-screech', kind: 'bed' }
]
// What the take can place today: a cue on a member of a list the path has not built yet (cupHit.2 on) waits for it.
export const cues: readonly GrindCue[] = wanted.filter((c) => has(c.at) && (c.to === undefined || has(c.to)))
