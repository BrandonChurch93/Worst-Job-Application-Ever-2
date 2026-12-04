import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { winRide, WIN, MOUTH } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/late.j'
import { seen, sub, unit, dot, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { table } from '/home/user/workspace/green/src/table/layout'
if (process.env.JSET) { const o = JSON.parse(process.env.JSET); for (const k of Object.keys(o.WIN ?? {})) { const row = (WIN as any)[k]; const v = o.WIN[k]; if (Array.isArray(v)) (WIN as any)[k] = v; else for (const i of Object.keys(v)) row[+i] = v[i] } for (const k of Object.keys(o.MOUTH ?? {})) { const v = o.MOUTH[k]; if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign((MOUTH as any)[k], v); else (MOUTH as any)[k] = v } }
const hq = table.models.find((m) => m.id === 'corporate.hq')!
const quiet = process.argv.includes('-q')
const A = +(process.env.JA ?? 612), Z = +(process.env.JZ ?? 650)
const V: Record<number, View> = {}, S: Record<number, { x: number; y: number; ball: number }> = {}
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
for (let n = A - 1; n <= Z + 6; n++) { V[n] = winRide(take, n) as View; S[n] = seen(V[n]!, B(n)) }
const dir = (n: number): V3 => unit(sub(V[n]!.at, V[n]!.eye))
let maxTurn = 0, tn = 0, minTr = 9, mn = 0, worst = 9, wn = 0, notUp: number[] = []
for (let n = A; n <= Z; n++) {
  const v = V[n]!, s = S[n]!
  const tr = len(sub(v.eye, V[n - 1]!.eye)), tu = Math.acos(Math.min(1, dot(dir(n), dir(n - 1)))) * 180 / Math.PI
  if (tu > maxTurn) { maxTurn = tu; tn = n } if (tr < minTr) { minTr = tr; mn = n }
  const r6 = S[n + 6]!.ball / s.ball
  if (n >= 630 && n <= 641 && r6 < worst) { worst = r6; wn = n }
  if (n >= 620 && n <= 638 && !(s.y < S[n - 1]!.y)) notUp.push(n)
  const crown = seen(v, [B(n)[0], B(n)[1], B(n)[2] + 0.5])
  const roof = seen(v, [10, hq.box[1] + hq.box[3], -1 + hq.h]), foot = seen(v, [10, hq.box[1] + hq.box[3], -1])
  const pl = [seen(v, [10, hq.box[1] + hq.box[3] + 0.1, -1 + 1.6]), seen(v, [10, hq.box[1] + hq.box[3] + 0.1, -1 + 2.15])]
  const plate = pl[0]!.y > s.y - s.ball / 2 && pl[1]!.y < s.y + s.ball / 2 ? 'PLATE' : ''
  if (!quiet) console.log(n, 'he z', (B(n)[2] + 1).toFixed(2), 'y', B(n)[1].toFixed(2), '| pic', s.x.toFixed(3), s.y.toFixed(3), 'h', s.ball.toFixed(3), 'w', (s.ball * 9 / 16).toFixed(3), 'r6', r6.toFixed(2), '| roof', roof.y.toFixed(3), 'crown', crown.y.toFixed(3), 'dy', (s.y - S[n - 1]!.y).toFixed(3), 'foot', foot.y.toFixed(2), plate.padEnd(5), '| eye', v.eye.map((x) => x.toFixed(2)).join(','), 'fov', v.fov.toFixed(1), 'tr', tr.toFixed(3), 'turn', tu.toFixed(2))
}
const f = (n: number) => `${n}: y ${S[n]!.y.toFixed(3)} h ${S[n]!.ball.toFixed(3)} w ${(S[n]!.ball * 9 / 16).toFixed(3)}`
console.log("SUM", [619, 624, 630, 636, 638, 641, 642, 644, 647].filter((n) => S[n]).map(f).join(" | "))
console.log('SUM six apart 630..641: least size ratio', worst.toFixed(3), 'from', wn, '| not higher than the frame before (620..638):', notUp.join(',') || 'none', '| most turn', maxTurn.toFixed(2), 'on', tn, '| least travel', minTr.toFixed(3), 'on', mn)
