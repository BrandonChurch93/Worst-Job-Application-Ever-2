// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the cues. Every sound of the span by its name on the sound helper's lists (list 7 the latest), on the event of the
// take it hangs on. I make no sound. A bed has `to`, the event it ends on; a cup's kicker has `cup` (1, 2 or 3: each cup has its own kicker).
// A cue whose event the take does not have yet is kept back until it has: the list below is whole, the list given out is what the take can place.
import { at, has } from '../clock'
import type { Cue } from '../contract'
import { NAMES, cups, frame, listOf, ringBefore } from './table'

// `after`: frames after the event, a named number of mine, where the take has no name for the moment itself (negative: before it).
export interface GrindCue extends Cue { to?: string; cup?: number; after?: number; kind: 'shot' | 'bed' | 'mark' }
// No more than six thunder cracks a second: the sound helper's rule for the storm.
const CRACK = { least: 10 }
// THE STREET'S NEW KNOCKS ARE HEARD (T131 ie, T127 y): on a lay that names them, his blow on the landing's post and his blows on the top wall
// get the knock a wall already has on the sound helper's list. `on`: off, no cue for them.
const WALLS = { on: false as boolean, names: ['landPost', 'wallTop.1', 'wallTop'], sound: 'ricochet-knock' }
// A CUE COUNTS ONLY INSIDE MY SPAN: a name the take has retired stands past the scene's last picture, and a cue hung on it would sound after the
// scene. With this a cue is given out only where its event lies before my border out. `on`: off, every cue whose event the take has.
const INSIDE = { on: true as boolean }
const cupOf = (id: string): number => cups.findIndex((c) => c.id === id) + 1
const hits = listOf('cupHit')
// The storm's cracks: on the cups' blows from the storm's first up to the air before the triple kick, never nearer than `least` frames. They lie
// beside the kickers, not in place of them.
const cracks = (): GrindCue[] => {
  const out: GrindCue[] = []
  let last = -Infinity
  for (const h of hits) {
    if (h.n < frame('stormStart') || h.n >= frame('tripleAir') || h.n - last < CRACK.least) continue
    out.push({ at: h.name, name: 'thunder-crack', kind: 'shot' })
    last = h.n
  }
  return out
}
export const wanted: readonly GrindCue[] = [
  // A cue on each cup blow (T127 c, T127 bb): each cup blow before the air carries its own kicker on its own frame, picked by the cup struck (`cup`);
  // no least gap any more, so two blows on one frame are two cues. How short a kicker is cut under the next is the sound lay's. The cup blow on the
  // triple kick carries the thunderclap below and no kicker.
  ...hits.filter((h) => h.n < frame('tripleAir')).map((h): GrindCue => ({ at: h.name, name: 'cup-kicker', kind: 'shot', cup: cupOf(h.id) })),
  ...cracks(),
  { at: NAMES.tripleAir, to: NAMES.tripleKick, name: 'gap-of-air', kind: 'mark' },
  { at: NAMES.tripleKick, name: 'thunderclap', kind: 'shot' },
  { at: NAMES.tripleKick, name: 'machine-cut', kind: 'mark' },
  // The dead flipper's knock, and on the same frame the ring's one faint tick (T32, point 3; list 4). The tick goes with the ring: off with ringBefore.
  { at: NAMES.knock, name: 'dead-knock', kind: 'shot' },
  ...(ringBefore ? [{ at: NAMES.knock, name: 'electric-tick', kind: 'shot' } as GrindCue] : []),
  { at: NAMES.edge, name: 'relay-clunk', kind: 'shot' },
  // He lands on the Street; the right Street slingshot cracks him across.
  { at: NAMES.streetLand, name: 'street-landing', kind: 'shot' },
  { at: NAMES.crack, name: 'sling-crack', kind: 'shot' },
  // The small tick of the spark where he crosses the wire's foot (list 6); behind no switch.
  { at: NAMES.wireHop, name: 'spark-tick', kind: 'shot' },
  // The Office's own slingshots and his knocks on the top wall and the standup target, on the way round the cups (list 5).
  ...listOf('slingOffice').map((e): GrindCue => ({ at: e.name, name: 'sling-crack', kind: 'shot' })),
  ...listOf('ricochet').map((e): GrindCue => ({ at: e.name, name: 'ricochet-knock', kind: 'shot' })),
  ...(WALLS.on ? WALLS.names.map((name): GrindCue => ({ at: name, name: WALLS.sound, kind: 'shot' })) : [])
]
// What the take can place today: a cue on a member of a list the path has not built yet (cupHit.2 on) waits for it.
const inside = (name: string): boolean => !INSIDE.on || at(name) < frame('slam')
export const cues: readonly GrindCue[] = wanted.filter((c) => has(c.at) && (c.to === undefined || has(c.to)) && inside(c.at))
