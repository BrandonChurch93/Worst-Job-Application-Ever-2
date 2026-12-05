// Scratch probe (never wired): the draw list's shapes about the ball on the frames after a name (first and last step), with each shape's turn.
import { partsAt, tableShapes } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
const name = process.argv[2]!
const reach = Number(process.argv[5] ?? 1)
for (let k = Number(process.argv[3]); k <= Number(process.argv[4]); k++) {
  const n = at(name) + k
  const b = ballAt(n) as any
  console.log(name, '+', k, 'he at', (b.x / 1).toFixed(2), (b.y / 1).toFixed(2), (b.z ?? 0).toFixed(2))
  for (const s of tableShapes(partsAt(n)) as any[]) {
    if (s.kind === 'anchor' || s.kind === 'well') continue
    const cx = (s.x + s.w / 2) / BALL, cy = (s.y + s.h / 2) / BALL
    // The ball's place in the shape's own turned frame, so that a turned box is measured truly.
    const c = Math.cos(-(s.rot ?? 0)), q = Math.sin(-(s.rot ?? 0))
    const lx = (b.x - cx) * c - (b.y - cy) * q, ly = (b.x - cx) * q + (b.y - cy) * c
    const dx = Math.max(0, Math.abs(lx) - s.w / 2 / BALL), dy = Math.max(0, Math.abs(ly) - s.h / 2 / BALL)
    const d = Math.hypot(dx, dy)
    if (d > reach) continue
    console.log('   ', s.id, '| part', s.part, '| kind', s.kind, '| mid', cx.toFixed(2), cy.toFixed(2), '| size', (s.w / BALL).toFixed(2), (s.h / BALL).toFixed(2), '| z', ((s.z0 ?? 0) / BALL).toFixed(2), 'to', ((s.z1 ?? s.z0 ?? 0) / BALL).toFixed(2), '| rot', (s.rot ?? 0).toFixed(2), '| gap to his middle on the floor plan', d.toFixed(2))
  }
}
