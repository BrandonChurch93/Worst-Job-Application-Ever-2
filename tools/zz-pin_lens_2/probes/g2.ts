import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { kickToClick2 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { cover, STREET } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, unit, dot, aim, type V3, type View } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
const inF = (v: View, p: V3, m = 0.012): boolean => { const q = seen(v, p); return q.ahead && q.x >= m && q.x <= 1 - m && q.y >= m && q.y <= 1 - m }
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const SIGN4: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] - b! * SH * 0.8660254, sc[2] + b! * SH * 0.5 + 0.35] as V3)
const WALLP: V3[] = [[5.75, Y2 + 2.3, G2], [5.75, Y2 + 3.8, G2], [5.75, Y2 + 2.3, G2 + 2], [5.75, Y2 + 3.8, G2 + 2]]
const HITP: V3 = [5.75, Y2 + 2.61, G2 + 0.5]
const DOORP: V3[] = [[4.4, Y2 + 3.8, G2], [5.75, Y2 + 3.8, G2], [4.4, Y2 + 3.8, G2 + 1.07], [5.75, Y2 + 3.8, G2 + 1.07]]
const DOORC: V3 = [5.075, Y2 + 3.8, G2 + 0.53]
const steel = (n: number): V3 => { const t = n / 60 - 8.166667; return [5.05 + 17.638645 * t, Y2 + 4.30 + 3.588623 * t + 4 * t * t, G2 + 0.5] }
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const nearThing = (e: V3): boolean => { for (const dx of [-0.25, 0, 0.25]) for (const dy of [-0.25, 0, 0.25]) for (const dz of [-0.25, 0, 0.25]) { const q: V3 = [e[0] + dx, e[1] + dy, e[2] + dz]; for (const t of STREET) if (t.has(q)) return true } return false }
for (const n of [478, 484, 486, 487, 488, 489, 490, 492]) { const b = B(n); console.log('he', n, (b[0]).toFixed(2), (b[1] - Y2).toFixed(2), (b[2] - G2).toFixed(2)) }
const v478 = kickToClick2(take, o.ref ?? 478) as View, d478 = unit(sub(v478.at, v478.eye)), v488 = kickToClick2(take, 488) as View
console.log('pushed eye 478', v478.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(','), 'eye 488', v488.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(','))
const way = unit(sub(B(488), B(478)))
const fov = o.fov ?? 44
const out: string[] = []
const st = o.st ?? 0.3

for (let z = (o.zmin ?? 0.7); z <= (o.zmax ?? 5.5); z += (o.zs ?? 0.4)) for (let y = (o.ymin ?? 0.7); y <= (o.ymax ?? 12); y += st) for (let x = (o.xmin ?? 4); x <= (o.xmax ?? 14); x += st) {
  const e: V3 = [x, Y2 + y, G2 + z]
  if (nearThing(e)) continue
  let minA = 999, cov = 0, covs = ''
  for (const n of [486, 487, 488]) {
    const b = B(n), lk = sub(b, e)
    minA = Math.min(minA, Math.acos(Math.max(-1, Math.min(1, (way[0] * lk[0] + way[1] * lk[1]) / Math.hypot(lk[0], lk[1])))) * 180 / Math.PI)
  }
  if (minA < (o.off ?? 30)) continue
  for (const n of [486, 487, 488, 489, 490]) { const c = cover(e, B(n)); if (c.wire > 0 || c.solid > 0.05) { cov++; covs += ' ' + n } }
  if (cov > (o.cov ?? 0)) continue
  const dd = sub(e, DOORC), dcos = dd[1] / len(dd)
  if (dcos < (o.dcos ?? 0.35)) continue
  if (Math.acos(dot(unit(sub(B(488), e)), d478)) * 180 / Math.PI > (o.tmax ?? 999) + 6) continue
  let sh = 0
  for (const n of [490, 492, 494]) { const c = cover(e, steel(n)); if (c.wire > 0 || c.solid > 0.2) sh++ }
  if (sh > (o.sh ?? 0)) continue
  let bestS = '', bestG = -1
  for (let sx = 0.3; sx <= 0.86; sx += 0.04) for (let sy = 0.36; sy <= 0.72; sy += 0.04) {
    let all = true, g = 9, size = 0
    for (const n of [486, 487, 488, 489, 490]) {
      const b = B(n), v: View = { eye: e, at: aim(e, b, sx, sy, fov), fov }
      if (!WALLP.every((p) => inF(v, p)) || (!o.nosign && !SIGN4.every((p) => inF(v, p))) || !DOORP.every((p) => inF(v, p))) { all = false; break }
      const h = seen(v, b), w = seen(v, HITP), q = seen(v, DOORC)
      if (Math.hypot((q.x - h.x) * 16 / 9, q.y - h.y) < h.ball * 0.7) { all = false; break }
      if (n <= (o.gto ?? 488)) g = Math.min(g, (Math.hypot((w.x - h.x) * 16 / 9, w.y - h.y) - h.ball / 2) / h.ball)
      if (n === 488) size = h.ball
    }
    if (all && g > bestG && size >= (o.size ?? 0.2)) { bestG = g; bestS = `${sx.toFixed(2)}/${sy.toFixed(2)} size ${size.toFixed(2)}` }
  }
  if (bestG < (o.gap ?? 0.05)) continue
  const dist = len(sub(e, v478.eye))
  const turn = Math.acos(dot(unit(sub(B(488), e)), d478)) * 180 / Math.PI
  if (turn > (o.tmax ?? 999)) continue
  out.push(`door cos ${dcos.toFixed(2)} | turn ${turn.toFixed(0)} | eye ${x.toFixed(1)},${y.toFixed(1)},${z.toFixed(1)} | off his line ${minA.toFixed(0)} | gap ${bestG.toFixed(2)} of him | spot ${bestS} | from 478's eye ${dist.toFixed(1)} | covered${covs} steel hid ${sh}`)
}
out.sort((a, b) => +b.split("gap ")[1]!.split(" ")[0]! - +a.split("gap ")[1]!.split(" ")[0]!)
console.log(out.length, 'places'); console.log(out.slice(0, o.show ?? 40).join('\n'))
