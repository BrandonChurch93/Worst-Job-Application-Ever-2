// The three places kept for the walk. (The Partner's limit, 5:24 AM MT, December 2: "No piece may lie on his path, on the button or over any letter of the words Click to
// submit in ANY frame of the walk, in either state of the lengths." The Builder, 5:46 AM MT, point 3: "add as kept places: his path from (550,650) to the fallen button at
// (960,650) with a margin of his own width, the button's box and the box of the words, each with a margin you state in px.")
// Page px. Read by name: where he stands for the blast (LAST.stand), where the button fell (FALLEN), the line his feet walk as the arena measured it (walkLine), the button's
// box of the two boxes (BOXES) and the words' own letters (WORDS). No number of the walk is copied here and nothing here moves him, the button, the words or the lens.
import { FALLEN } from '../../boss/plan'
import { LAST } from '../../boss/tune'
import { walkLine } from '../clear'
import { BOXES, WORDS } from './arrow'

// path: px to either side of his line and of his feet's line, and beyond their ends: his own width with his ring, as measured in the join's pictures of 10166 to 10370
// (kept.ts has the same 64). button: px round the button's box. letters: px round the box of the letters themselves.
// (MEASURED on join cb4be3a6 and on the tree of 7b4c3150, 6:22 AM MT, December 2, every second frame of the walk: the nearest piece lying on the floor is 71 px from his
// line, 65 px from his feet's line, 43 px from the button's box and 23 px from the letters' box. So these margins take nothing off the ground he saw.)
// low: a piece whose underside is higher than this over the floor is in the air and does not lie.
export const WALK_KEPT = { path: 64, button: 32, letters: 16, low: 6 } as const

const offLine = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
  const vx = bx - ax, vy = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / Math.max(vx * vx + vy * vy, 1e-9)))
  return Math.hypot(px - ax - vx * t, py - ay - vy * t)
}
const offBox = (px: number, py: number, x0: number, y0: number, x1: number, y1: number): number => Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1))

// How far a place of the page lies from each of the three kept places themselves (0 on them), page px.
export function walkOff(px: number, py: number): { path: number; button: number; letters: number } {
  const w = walkLine()
  return {
    path: Math.min(offLine(px, py, LAST.stand[0], LAST.stand[1], FALLEN.x, FALLEN.y), offLine(px, py, w.from.x, w.from.y, w.to.x, w.to.y)),
    button: offBox(px, py, BOXES.button[0], BOXES.button[1], BOXES.button[2], BOXES.button[3]),
    letters: offBox(px, py, WORDS.x - WORDS.half[0], WORDS.y - WORDS.half[1], WORDS.x + WORDS.half[0], WORDS.y + WORDS.half[1])
  }
}
// How far outside the kept places with their margins a place lies; 0 or less inside one of them.
export function walkKeptOff(px: number, py: number): number {
  const o = walkOff(px, py)
  return Math.min(o.path - WALK_KEPT.path, o.button - WALK_KEPT.button, o.letters - WALK_KEPT.letters)
}
