// (The Builder, 4:2x PM MT, December 1: the reach of the wreck's ground by day, from the frame the boss is gone, as one export the arena's layer can read, so that the arena's own blast
// scorch is cut by it and only this ground is seen inside it.) Page px in, plain numbers out; nothing here draws. It is the shader's own edge (stuff.ts: wReach in the shader, reachOf here,
// line for line, on a noise of whole numbers), so the two agree to a fraction of a px.
import { PAGE } from '../layout'
import { reachOf } from './stuff'
import { furrow } from './furrow'

// Over its last px toward its edge the ground is broken in chips with thin soot between them; from this far inside the edge it covers whole.
export const WRECK_EDGE = 34
let line: { x: number; y: number; z: number; w: number } | null = null
const blast = (): { x: number; y: number; z: number; w: number } | null => {
  if (line) return line
  const f = furrow()
  if (!f.length) return null
  const a = f[0]!, b = f[f.length - 1]!
  return (line = { x: a.x, y: a.y, z: b.x, w: b.y })
}
// How far inside the edge of the wreck's ground by day a place of the page lies, px; below nothing outside it. -Infinity where there is no such ground at all.
export function wreckGroundReach(x: number, y: number): number {
  const b = blast()
  return b ? reachOf(x - PAGE.w / 2, PAGE.h / 2 - y, b) : -Infinity
}
// The share of the wreck's ground at a place of the page by day: 1 where it covers whole, 0 at its edge and outside it, between the two over the WRECK_EDGE px in which it breaks up.
export function wreckGroundAt(x: number, y: number): number {
  return Math.min(1, Math.max(0, wreckGroundReach(x, y) / WRECK_EDGE))
}
