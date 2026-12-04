import type { Shape } from '../../stage/types'
import { BALL } from '../../table/layout'
import list from './film-events.json'

// The strikes of the scene as numbers, for whoever draws what glows at a hit. `id`: how a strike's shape is named, before its serial. `hero`: the one shape of that name that is no strike. `kind`: what a strike is called in the scene's events (`film-events.json`). `near`: how far, in balls, a strike's shape may lie from its event's place, which is written to a hundredth of a ball.
export const HITS = { id: 'fx.', hero: 'fx.hero', kind: 'strike', near: 0.02 }

// One strike alive at a frame. `frame`: the film frame it fell in, as the scene's events give it, or -1 when they name no such strike. `serial`: its number in the scene, counted up. `x`, `y`, `z`: where it fell, in pixels of the page. `hard`: 0 to 3. `loot`: 0 none, 1 coins, 2 paper, 3 a steel ball's burst. `age`: seconds since it fell, on the scene's own clock. `ball`: the ball that struck (0 the clear one, 1 and up the steel ones), or -1.
export interface Hit { frame: number; serial: number; x: number; y: number; z: number; hard: number; loot: number; age: number; ball: number }

interface Row { frame: number; kind: string; ball?: number; hard?: number; loot?: number; x?: number; y?: number }
const ALL: Row[] = (list as { events: Row[] }).events
const ROWS: Row[] = ALL.filter((e) => e.kind === HITS.kind)

// The first film frame of the scene's event of kind `kind`, or the scene's first frame when `kind` is empty or no such event is listed.
export const frameOf = (kind: string): number => ALL.find((e) => e.kind === kind)?.frame ?? list.first

// The event of the strike drawn as `s` at `time` (the page's seconds of the scene): of the strikes listed at its place with its hardness and loot, the one whose frame lies nearest to the frame its age points back to.
export function rowOf(s: Shape, time: number): Row | undefined {
  const due = list.first + list.fps * (time - s.v![0]!)
  let best: Row | undefined
  for (const e of ROWS) {
    if (e.hard !== s.v![1] || e.loot !== s.v![2] || Math.hypot((e.x ?? 0) * BALL - s.x, (e.y ?? 0) * BALL - s.y) > HITS.near * BALL) continue
    if (!best || Math.abs(e.frame - due) < Math.abs(best.frame - due)) best = e
  }
  return best
}

export const isHit = (s: Shape): boolean => s.id.startsWith(HITS.id) && s.id !== HITS.hero && s.v !== undefined && s.v.length >= 4

// The strikes among `shapes` (the page's list of a frame) as rows, in the order they are listed. `time`: the page's seconds of the scene at that frame.
export function hitsOf(shapes: readonly Shape[], time: number): Hit[] {
  const out: Hit[] = []
  for (const s of shapes) {
    if (!isHit(s)) continue
    const row = rowOf(s, time)
    out.push({ frame: row?.frame ?? -1, serial: s.v![3]!, x: s.x, y: s.y, z: s.z0 ?? 0, hard: s.v![1]!, loot: s.v![2]!, age: s.v![0]!, ball: row?.ball ?? -1 })
  }
  return out
}
