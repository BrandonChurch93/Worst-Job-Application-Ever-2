// Scratch probe (never wired): the draw list's shapes about a place on a named frame.
import { partsAt, tableShapes } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
const name = process.argv[2]!
const reach = Number(process.argv[3] ?? 2)
const n = at(name)
const b = ballAt(n) as any
const px = process.argv[4] ? Number(process.argv[4]) : b.x
const py = process.argv[5] ? Number(process.argv[5]) : b.y
console.log(name, n, 'he at', b.x.toFixed(2), b.y.toFixed(2), (b.z ?? 0).toFixed(2), 'about', px.toFixed(2), py.toFixed(2))
for (const s of tableShapes(partsAt(n)) as any[]) {
  const cx = (s.x + s.w / 2) / BALL
  const cy = (s.y + s.h / 2) / BALL
  const dx = Math.max(0, Math.abs(cx - px) - s.w / 2 / BALL)
  const dy = Math.max(0, Math.abs(cy - py) - s.h / 2 / BALL)
  if (Math.hypot(dx, dy) > reach || s.kind === 'anchor') continue
  console.log(' ', s.id, '| part', s.part, '| kind', s.kind, '| mid', cx.toFixed(2), cy.toFixed(2), '| size', (s.w / BALL).toFixed(2), (s.h / BALL).toFixed(2), '| z', ((s.z0 ?? 0) / BALL).toFixed(2), 'to', ((s.z1 ?? s.z0 ?? 0) / BALL).toFixed(2), s.fill ?? '')
}
