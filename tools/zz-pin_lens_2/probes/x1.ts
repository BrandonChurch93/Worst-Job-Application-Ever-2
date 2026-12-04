import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { cover, STREET } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
if (o.things) { for (const t of STREET) { let x0 = 99, x1 = -99, y0 = 99, y1 = -99, z1 = 0; for (let x = 0; x <= 20; x += 0.1) for (let y = -1; y <= 14; y += 0.1) for (const z of [0.05, 0.3, 0.6, 1, 1.5, 2, 3, 4, 5]) if (t.has([x, Y2 + y, G2 + z])) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z1 = Math.max(z1, z) } console.log(t.id, t.kind, x0.toFixed(1), x1.toFixed(1), '|', y0.toFixed(1), y1.toFixed(1), '| up', z1) } process.exit(0) }
const rows: string[] = []
for (let z = o.z0 ?? 0.8; z <= (o.z1 ?? 5.01); z += 0.6) for (let x = o.x0; x < o.x1; x += 0.5) for (let y = o.y0 ?? 2; y <= (o.y1 ?? 13); y += 0.5) {
  const e: V3 = [x, Y2 + y, G2 + z]
  const h: Record<string, number> = {}
  let inside = false
  for (const t of STREET) if (t.has(e)) inside = true
  if (!inside) for (let n = 428; n <= 456; n++) { const c = cover(e, B(n), ['street.flipper.right']); const w = c.wire + c.solid; if (w > 0) h[n] = Math.round(w * 17) * (c.solid > 0 ? 10 : 1) }
  rows.push(JSON.stringify({ e: [x, y, +z.toFixed(1)], inside, h }))
}
writeFileSync(o.out, rows.join('\n') + '\n')
