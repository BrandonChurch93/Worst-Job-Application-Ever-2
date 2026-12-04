import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import * as road from '/home/user/workspace/green/src/scenes/pinball/kit/path'
import { cover } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { sub, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const S = (n: number): V3 | null => { const s = (road as any).steelAt('steel', n); return s ? [s.x, s.y, G2 + 0.5] : null }
const DOORC: V3 = [5.075, Y2 + 3.85, G2 + 0.53]
if (o.path) { for (let n = 476; n <= 514; n++) { const b = B(n), s = S(n); console.log(n, 'he', b[0].toFixed(2), (b[1] - Y2).toFixed(2), (b[2] - G2).toFixed(2), s ? 'steel ' + s[0].toFixed(2) + ' ' + (s[1] - Y2).toFixed(2) : '') } process.exit(0) }
const A = o.a ?? 478, Z = o.z ?? 499
const rows: string[] = []
for (let z = o.z0 ?? 0.6; z <= (o.z1 ?? 7.01); z += o.zs ?? 0.8) for (let x = o.x0; x < o.x1; x += o.st ?? 0.5) for (let y = o.y0 ?? -1; y <= (o.y1 ?? 12); y += o.st ?? 0.5) {
  const e: V3 = [x, Y2 + y, G2 + z]
  let he = '', st = '', nh = 0, ns = 0, ev = 0, sh = 0, he2 = '', st2 = ''
  for (let n = A; n <= 512; n++) { const c = cover(e, B(n)); const w = c.wire + c.solid; if (w > 0) { if (n <= Z) { nh++; he += ' ' + n + ':' + Math.round(w * 17); if (n % 2 === 0) { ev++; sh += w } } else he2 += ' ' + n + ':' + Math.round(w * 17) } const s = n >= 490 ? S(n) : null; if (s) { const c2 = cover(e, s); const w2 = c2.wire + c2.solid; if (w2 > 0) { if (n <= Z) { ns++; st += ' ' + n + ':' + Math.round(w2 * 17) } else st2 += ' ' + n + ':' + Math.round(w2 * 17) } } }
  const dd = sub(e, DOORC), off = Math.acos(dd[1] / len(dd)) * 180 / Math.PI
  const cd = cover(e, DOORC)
  rows.push(JSON.stringify({ e: [x, y, +z.toFixed(2)], nh, ns, off: +off.toFixed(0), door: cd.by.join(','), ev, sh: +sh.toFixed(2), he: he.trim(), st: st.trim(), he2: he2.trim(), st2: st2.trim() }))
}
writeFileSync(o.out, rows.join('\n') + '\n')
