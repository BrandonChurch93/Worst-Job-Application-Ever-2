// sglib.ts: the sign of the firehouse, the steel ball and the chute's mouth in the picture, frame by frame, with what stands between the lens and each
import { readFileSync } from 'node:fs'
import { take, shotAt, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { between, cover } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, dot, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const T = JSON.parse(readFileSync('/home/user/workspace/green/src/scenes/pinball/take.json', 'utf8'))
const S = T.steel[0]
export const SIGN = { mid: [4.5, 41.36, -0.88] as V3, hw: 1.09, hh: 0.22 }
export const steelAt = (n: number): V3 | null => {
  const t = take.timeOf!(n)
  if (t < S.t0 || t > S.t1) return null
  let L = S.legs[0]
  for (const l of S.legs) if (l.t <= t) L = l
  const d = t - L.t
  return [L.p[0] + L.v[0] * d + 0.5 * L.acc[0] * d * d, L.p[1] + L.v[1] * d + 0.5 * L.acc[1] * d * d, -2.5]
}
export const row = (v: View, n: number, pd: V3 | null): string => {
  const b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5], s = seen(v, m), d = unit(sub(v.at, v.eye))
  const turn = pd ? (Math.acos(Math.min(1, dot(d, pd))) * 180) / Math.PI : 0
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => seen(v, [SIGN.mid[0] + i! * SIGN.hw, SIGN.mid[1], SIGN.mid[2] + j! * SIGN.hh]))
  const sm = seen(v, SIGN.mid)
  const w = Math.hypot(c[1]!.x - c[0]!.x, ((c[1]!.y - c[0]!.y) * 9) / 16), h = Math.hypot(c[3]!.x - c[0]!.x, ((c[3]!.y - c[0]!.y) * 9) / 16)
  const inP = c.filter((q) => q.ahead && q.x > 0 && q.x < 1 && q.y > 0 && q.y < 1).length
  const toS = unit(sub(SIGN.mid, v.eye)), face = (Math.acos(Math.min(1, Math.abs(toS[1]))) * 180) / Math.PI * (toS[1] < 0 ? 1 : -1)
  const signBy = between(v.eye, SIGN.mid).map((t) => t.id)
  const st = steelAt(n)
  let steel = ''
  if (st) { const q = seen(v, st); const cv = cover(v.eye, st); steel = ` | steel ${q.x.toFixed(2)},${q.y.toFixed(2)} size ${q.ball.toFixed(2)} solid ${cv.solid.toFixed(2)} wire ${cv.wire.toFixed(2)} ${cv.by.join(' ')}` }
  const mo = seen(v, [5.05, 42.05, -2.5]), cm = cover(v.eye, [5.05, 42.05, -2.5])
  const ch = cover(v.eye, m)
  return `${n} he ${s.x.toFixed(2)},${s.y.toFixed(2)} size ${s.ball.toFixed(3)} cov ${ch.solid.toFixed(2)}/${ch.wire.toFixed(2)} turn ${turn.toFixed(2)} | sign ${sm.x.toFixed(2)},${sm.y.toFixed(2)} wide ${w.toFixed(3)} high ${h.toFixed(3)} in ${inP} off-face ${face.toFixed(0)} by [${signBy.join(' ')}] | mouth ${mo.x.toFixed(2)},${mo.y.toFixed(2)} cov ${cm.solid.toFixed(2)}/${cm.wire.toFixed(2)}${steel}`
}
