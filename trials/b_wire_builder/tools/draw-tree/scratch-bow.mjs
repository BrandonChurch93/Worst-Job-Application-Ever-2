// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
const { load, close } = await logic()
const { careersOpening } = await load('/src/pages/marketing/index.ts')
const S = await load('/src/pages/marketing/script.ts')
const { marks, plan } = careersOpening()
const [bx, by, rx, ry] = process.argv.slice(2).map(Number)
const d = marks.draft
const m = { ...marks, draft: { ...d, bend: { x: Number.isFinite(bx) ? bx : d.bend.x, y: Number.isFinite(by) ? by : d.bend.y }, rest: { x: Number.isFinite(rx) ? rx : d.rest.x, y: Number.isFinite(ry) ? ry : d.rest.y } } }
console.log('start', JSON.stringify(marks.start), 'bend', JSON.stringify(m.draft.bend), 'rest', JSON.stringify(m.draft.rest), 'legs', JSON.stringify(plan.legs.map((l) => [l.t0, l.t1])))
let low = { y: 0 }, over = [], prev = null, fast = 0
for (let f = 0; f <= 480; f++) {
  const t = f / 60
  const p = S.pageAt(m, plan, t)
  const sc = S.scrollAt(plan, t)
  const x = p.x / 2, y = (p.y - sc) / 2
  if (y > low.y) low = { f, x, y }
  if (prev) fast = Math.max(fast, Math.hypot(x - prev.x, y - prev.y) * 60)
  prev = { x, y }
  if (x > 362 - 22 && x < 598 && y > 354 - 36 && y < 361) over.push(f)
  if (f % 30 === 0) console.log(f, t.toFixed(2), 'x', x.toFixed(1), 'y', y.toFixed(1))
}
console.log('lowest', JSON.stringify(low), 'over the line frames', over.length ? `${over[0]} to ${over[over.length - 1]} (${over.length})` : 'none', 'fastest px/s at 960', fast.toFixed(0))
await close(); process.exit(0)
