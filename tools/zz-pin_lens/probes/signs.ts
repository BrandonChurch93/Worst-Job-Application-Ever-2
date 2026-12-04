import { take, viewAt, shotAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { TIER_Y, floorZ, table } from '/home/user/workspace/wjae/src/table/layout'
const out: Record<string, number[]> = {}
const last = Number(process.argv[2] ?? 626)
for (let n = 0; n <= last; n++) {
  const v = viewAt(take, n); if (!v) continue
  const b = take.ballAt(n); const c = [b.x, b.y, b.z + 0.5]
  for (const m of (table as any).models) {
    if (!m.sign) continue
    const y0 = 0
    const back = m.id === 'beach'
    const hh = Number(process.argv[3] ?? 0.42)
    const zc = floorZ(m.tier) + (m.base ?? 0) + m.h + 0.0625 + hh * 0.5
    const yc = back ? y0 + m.box[1] + 0.083 + hh * 0.866 : y0 + m.box[1] + m.box[3] - 0.083 - hh * 0.866
    const xc = m.box[0] + (m.signAt ? m.signAt[0] : m.box[2] / 2)
    const hx = (m.signAt ? m.signAt[1] : m.box[2]) / 2
    // plane normal (0, sin30, cos30) (board tilted 30 from flat, top edge up the table)
    const nrm = [0, 0.5, 0.866]
    const d = [c[0]! - v.eye[0], c[1]! - v.eye[1], c[2]! - v.eye[2]]
    const den = d[1]! * nrm[1]! + d[2]! * nrm[2]!
    if (Math.abs(den) < 1e-6) continue
    const t = ((yc - v.eye[1]) * nrm[1]! + (zc - v.eye[2]) * nrm[2]!) / den
    if (t <= 0 || t >= 1) continue
    const p = [v.eye[0] + d[0]! * t, v.eye[1] + d[1]! * t, v.eye[2] + d[2]! * t]
    const u = p[0]! - xc
    const w = (p[1]! - yc) * -0.866 + (p[2]! - zc) * 0.5
    const r = 0.5 * t
    if (Math.abs(u) <= hx + r && Math.abs(w) <= hh + r) (out[m.id] ??= []).push(n)
  }
}
console.log(JSON.stringify(out))
