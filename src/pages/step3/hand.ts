import type { Shape } from '../../stage/types'
import { BALL } from '../../table/layout'
import list from './film-events.json'

// The hand-over of what glows at a strike, in the film. `on`: 1 leaves out this page's own sparks, floor ring, white core, burst strips, hot edges and strike lamp at every handed strike, for the effects to draw them; 0 is the film as it stands. `from`: the kind of the scene's event from whose frame on strikes are handed over; empty is every strike of the scene. `kind`: what a strike is called in the scene's events (`film-events.json`). `near`: how far, in balls, a strike's shape may lie from its event's place, which is written to a hundredth of a ball.
export const HAND = { on: 0, from: 'flipper-save', kind: 'strike', near: 0.02 }

interface Row { frame: number; kind: string; hard?: number; loot?: number; x?: number; y?: number }
const ALL: Row[] = (list as { events: Row[] }).events
const ROWS: Row[] = ALL.filter((e) => e.kind === HAND.kind)

// The first film frame of the scene's event of kind `kind`, or the scene's first frame when `kind` is empty or no such event is listed.
export const frameOf = (kind: string): number => ALL.find((e) => e.kind === kind)?.frame ?? list.first

// The film frame, as the scene's events give it, of the strike drawn as `s` at `time` (the page's seconds of the scene): of the strikes listed at its place with its hardness and loot, the one whose frame lies nearest to the frame its age points back to; -1 when none is listed.
export function fellAt(s: Shape, time: number): number {
  const due = list.first + list.fps * (time - s.v![0]!)
  let best = -1
  for (const e of ROWS) {
    if (e.hard !== s.v![1] || e.loot !== s.v![2] || Math.hypot((e.x ?? 0) * BALL - s.x, (e.y ?? 0) * BALL - s.y) > HAND.near * BALL) continue
    if (best < 0 || Math.abs(e.frame - due) < Math.abs(best - due)) best = e.frame
  }
  return best
}

// Whether the strike drawn as `s` at `time` is handed over.
export const handed = (s: Shape, time: number): boolean => HAND.on === 1 && fellAt(s, time) >= frameOf(HAND.from)
