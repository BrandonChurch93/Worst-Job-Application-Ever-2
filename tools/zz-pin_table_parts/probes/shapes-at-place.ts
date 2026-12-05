// Scratch probe (never wired): every shape of the draw list, of any kind, whose own place lies inside a box of the table (balls), on a named moment of the take.
import { partsAt, tableShapes } from '../kit/table-parts'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
const a = process.argv.slice(3).map(Number)
for (const s of tableShapes(partsAt(at(process.argv[2]!))) as any[]) {
  const x = (s.x + (s.w ?? 0) / 2) / BALL, y = (s.y + (s.h ?? 0) / 2) / BALL
  if (x < a[0]! || x > a[2]! || y < a[1]! || y > a[3]!) continue
  console.log(s.id, '| part', s.part, '| kind', s.kind, '|', x.toFixed(2), y.toFixed(2), '| size', ((s.w ?? 0) / BALL).toFixed(2), ((s.h ?? 0) / BALL).toFixed(2), '| z', ((s.z0 ?? 0) / BALL).toFixed(2), ((s.z1 ?? s.z0 ?? 0) / BALL).toFixed(2), '|', s.fill ?? '', s.glow ?? '', 'rot', (s.rot ?? 0).toFixed(2))
}
