// Where the arrow rests in the film, read from the film's own script (the camera helper's arrowAt), so that nothing of the wreck lies on it.
import { arrowAt } from '../../boss/film/path'
import { CUE, SCENE } from '../../boss/film/cues'
import { ROWS } from '../../boss/film/shots'
import { PAGE } from '../layout'

// A place the arrow stays at (page px) and the film frames it is there.
export interface Halt { x: number; y: number; from: number; to: number; gap: number }
// gap: the clear ground kept round a resting arrow, px, before the size of the thing is added. slow: the most the arrow moves in a frame and still counts as resting; least: frames.
// close: the wider clear ground where the film's lens lies low right beside the arrow (the camera helper, 8:00 AM MT: no wreck piece within about 80 px of the arrow in the change), and the camera rows that is.
export const ARROW = { gap: 60, slow: 2.5, least: 10, close: 80, closeRows: ['change', 'change-run'] as readonly string[] } as const

let halts: Halt[] | null = null
export function arrowHalts(): readonly Halt[] {
  if (halts) return halts
  halts = []
  let open: Halt | null = null, last: { x: number; y: number } | null = null
  for (let f = CUE.FORMED; f <= SCENE.last + 1; f++) {
    const p = f <= SCENE.last ? arrowAt(f) : null
    const still = !!p && !!last && Math.hypot(p.x - last.x, p.y - last.y) <= ARROW.slow
    if (still && p) {
      // A slow drift is cut into halts no wider than half the gap, so each is one place.
      if (open && Math.hypot(p.x - open.x, p.y - open.y) > ARROW.gap / 2) { if (open.to - open.from >= ARROW.least) halts.push(open); open = null }
      if (!open) open = { x: p.x, y: p.y, from: f - 1, to: f, gap: ARROW.gap }
      else open.to = f
    } else if (open) { if (open.to - open.from >= ARROW.least) halts.push(open); open = null }
    last = p
  }
  const close = ROWS.filter((r) => ARROW.closeRows.includes(r.name))
  for (const a of halts) if (close.some((r) => a.to >= r.from && a.from < r.until)) a.gap = ARROW.close
  return halts
}

// Is a thing of this half size at (px, py), there from the frame `born` on (to `gone`), within the gap of a resting arrow?
export function nearArrow(px: number, py: number, born: number, half = 0, gone = Infinity): boolean {
  for (const a of arrowHalts()) if (a.to >= born && a.from <= gone && Math.hypot(px - a.x, py - a.y) < a.gap + half) return true
  return false
}
// The same place moved straight out of every such gap.
export function offArrow(px: number, py: number, born: number, half = 0): { x: number; y: number } {
  let x = px, y = py
  for (let pass = 0; pass < 3; pass++) {
    for (const a of arrowHalts()) {
      if (a.to < born) continue
      const d = Math.hypot(x - a.x, y - a.y), need = a.gap + half + 2
      if (d >= need) continue
      const ux = d > 0.5 ? (x - a.x) / d : 0.6, uy = d > 0.5 ? (y - a.y) / d : 0.8
      x = a.x + ux * need
      y = a.y + uy * need
      // Off the page that way: then toward the page's middle instead.
      if (x < 12 || x > PAGE.w - 12 || y < 12 || y > PAGE.h - 12) {
        const m = Math.hypot(PAGE.w / 2 - a.x, PAGE.h / 2 - a.y) || 1
        x = a.x + ((PAGE.w / 2 - a.x) / m) * need
        y = a.y + ((PAGE.h / 2 - a.y) / m) * need
      }
    }
  }
  // Two resting places close together leave no way straight out of both: then the nearest free place round where it was.
  const inGap = (qx: number, qy: number): boolean => arrowHalts().some((a) => a.to >= born && Math.hypot(qx - a.x, qy - a.y) < a.gap + half)
  if (inGap(x, y)) {
    search: for (let r = 6; r <= 240; r += 6) {
      for (let k = 0; k < 24; k++) {
        const qx = px + r * Math.cos((k / 24) * 6.283185), qy = py + r * Math.sin((k / 24) * 6.283185)
        if (qx < 12 || qx > PAGE.w - 12 || qy < 12 || qy > PAGE.h - 12 || inGap(qx, qy)) continue
        x = qx
        y = qy
        break search
      }
    }
  }
  return { x, y }
}
