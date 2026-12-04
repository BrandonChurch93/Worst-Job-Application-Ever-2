import { test } from 'vitest'
import { SEAMS } from '../src/arena/layout'
import { HOLES } from '../src/arena/wounds/plan'
test('the cannon pair against my craters', () => {
  for (const [name, px, py] of [['land', 770, 370], ['rest', 700, 330], ['old land', 835, 410], ['old rest', 780, 380]] as const) {
    const rows = HOLES.map((o) => ({ id: o.id, born: o.born, cx: o.x + 960, cy: 540 - o.y, r: o.r, off: Math.hypot(px - (o.x + 960), py - (540 - o.y)) - o.r })).sort((a, b) => a.off - b.off).slice(0, 3)
    let s = Infinity, sid = ''; for (const q of SEAMS) for (const p of q.points) { const d = Math.hypot(p.x - px, p.y - py); if (d < s) { s = d; sid = String((q as any).id) } }
    console.log('CANNON', name, px, py, rows.map((r) => `${r.id} (page ${r.cx.toFixed(0)},${r.cy.toFixed(0)} r ${r.r.toFixed(0)} born ${r.born}) rim ${r.off.toFixed(0)}`).join(' ; '), '| nearest seam', sid, s.toFixed(0))
  }
})
