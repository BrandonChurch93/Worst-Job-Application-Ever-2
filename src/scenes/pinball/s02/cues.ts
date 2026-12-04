// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the cues. Every sound of the span by its name on the sound helper's list (list 2), on the event of the
// take it hangs on. I make no sound. A bed has `to`, the event it ends on; a cup's kicker has `cup` (1, 2 or 3: each cup has its own kicker).
// A cue whose event the take does not have yet is kept back until it has: the list below is whole, the list given out is what the take can place.
import { has } from '../clock'
import type { Cue } from '../contract'
import { NAMES, cups, listOf } from './table'

export interface GrindCue extends Cue { to?: string; cup?: number; kind: 'shot' | 'bed' | 'mark' }
// No more than six thunder cracks a second: the sound helper's rule for the storm.
const CRACK = { least: 10 }
const cupOf = (id: string): number => cups.findIndex((c) => c.id === id) + 1
const hits = listOf('cupHit')
const stormFrom = (): number => { const e = hits.find((h) => h.name === NAMES.stormStart); return e ? e.n : Infinity }
void stormFrom
const cracks = (): GrindCue[] => {
  const out: GrindCue[] = []
  let last = -Infinity
  for (const h of hits) {
    if (!has(NAMES.stormStart) || !has(NAMES.tripleKick)) break
    if (h.n - last < CRACK.least) continue
    out.push({ at: h.name, name: 'thunder-crack', kind: 'shot' })
    last = h.n
  }
  return out
}
export const wanted: readonly GrindCue[] = [
  { at: NAMES.land, name: 'cup-kicker', kind: 'shot', cup: cupOf(hits[0]?.id ?? '') },
  ...hits.map((h): GrindCue => ({ at: h.name, name: 'cup-kicker', kind: 'shot', cup: cupOf(h.id) })),
  { at: NAMES.land, to: NAMES.tripleKick, name: 'reel-tick', kind: 'bed' },
  ...cracks(),
  { at: NAMES.tripleAir, to: NAMES.tripleKick, name: 'gap-of-air', kind: 'mark' },
  { at: NAMES.tripleKick, name: 'thunderclap', kind: 'shot' },
  { at: NAMES.tripleKick, name: 'machine-cut', kind: 'mark' },
  { at: NAMES.ringOn, name: 'electric-tick', kind: 'shot' },
  { at: NAMES.edge, name: 'relay-clunk', kind: 'shot' },
  { at: `${NAMES.chuteRail}.1`, to: NAMES.mouth, name: 'rail-screech', kind: 'bed' }
]
export const cues: readonly GrindCue[] = wanted.filter((c) => has(c.at) && (c.to === undefined || has(c.to)))
