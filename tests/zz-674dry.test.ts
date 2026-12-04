import { test } from 'vitest'
import { SEAMS } from '../src/arena/layout'
import { HOLES } from '../src/arena/wounds/plan'
test('what lies round the hull', () => {
  for (const r of [200, 260, 340, 440]) { const row: string[] = []
    for (let a = 0; a < 360; a += 30) { const x = r * Math.cos(a * Math.PI / 180), y = r * Math.sin(a * Math.PI / 180), px = 960 + x, py = 650 - y, ax = px - 960, ay = 540 - py
      let s = Infinity, sid = ''; for (const q of SEAMS) for (const p of q.points) { const d = Math.hypot(p.x - px, p.y - py); if (d < s) { s = d; sid = String((q as any).id ?? '') } }
      let hh = Infinity, hid = ''; for (const o of HOLES) { const d = Math.hypot(ax - o.x, ay - o.y) - o.r; if (d < hh) { hh = d; hid = String(o.id) } }
      row.push(a + ': seam ' + sid + ' ' + s.toFixed(0) + ' hole ' + hid + ' ' + hh.toFixed(0)) }
    console.log('R', r, row.join(' | ')) }
  console.log('SEAMS', SEAMS.map((q) => String((q as any).id) + ':' + q.points.length).join(' '), 'HOLES', HOLES.length)
})
