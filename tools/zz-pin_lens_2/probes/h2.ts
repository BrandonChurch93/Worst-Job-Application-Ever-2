import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import * as Vw from '/home/user/workspace/green/src/scenes/pinball/kit/lens/views.h'
import { kickToClick2 as H, K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { seen, sub, len, unit, dot, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const ang = (a: View, b: View) => Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(a.at, a.eye)), unit(sub(b.at, b.eye)))))) * 180 / Math.PI
const kick = take.frameOf('houseKick')
const rows: { s: string; score: number }[] = []
const P = (K as any).press
for (const over of [12]) for (const e of [0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1, 1.1, 1.2]) for (const l of [0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2]) for (const g of [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.15, 1.3]) {
  Object.assign(P, { over, eye: e, look: l, glass: g })
  let margin = 9, maxStep = 0, maxTurn = 0, maxTr = 0, maxX = 0, maxY = 0, tr1 = 0, grow = 0, minSize = 9
  let prev: View | null = null, ps = 0
  for (let n = kick; n <= kick + over + 1; n += 0.5) {
    const v = H(take, n) as View, s = seen(v, B(n)), r = s.ball / 2, rx = r * 9 / 16
    margin = Math.min(margin, s.x - rx, 1 - s.x - rx, s.y - r, 1 - s.y - r)
    if (Number.isInteger(n)) {
      if (prev) { maxStep = Math.max(maxStep, Math.abs(s.ball - ps)); grow = Math.max(grow, s.ball - ps); maxTurn = Math.max(maxTurn, ang(prev, v)); const t = len(sub(v.eye, prev.eye)); maxTr = Math.max(maxTr, t); if (n === kick + 1) tr1 = t }
      maxX = Math.max(maxX, s.x); maxY = Math.max(maxY, s.y); minSize = Math.min(minSize, s.ball)
      prev = v; ps = s.ball
    }
  }
  // sizes on 416, 417 (and the half frames between), the lens's pace rising evenly to kick + 5, his way across kick..kick+3
  let top = 0, rise = true, pt = 0, x0 = 0, x3 = 0
  for (let n = kick; n <= kick + 1.5; n += 0.5) top = Math.max(top, seen(H(take, n) as View, B(n)).ball)
  const trs: number[] = []
  for (let n = kick; n <= kick + 5; n++) { const t = len(sub((H(take, n) as View).eye, (n === kick ? Vw.firehouse(take, kick - 1) : H(take, n - 1) as View).eye)); trs.push(t); if (t <= pt) rise = false; pt = t }
  x0 = seen(H(take, kick) as View, B(kick)).x; x3 = seen(H(take, kick + 3) as View, B(kick + 3)).x
  let jerk = 0; for (let i = 1; i < trs.length; i++) jerk = Math.max(jerk, Math.abs((trs[i]! - trs[i - 1]!) - (i > 1 ? trs[i - 1]! - trs[i - 2]! : trs[0]!)))
  if (margin < +(process.env.MG ?? 0.02) || maxStep > +(process.env.MS ?? 0.04) || maxTurn > +(process.env.MT ?? 4) || top > +(process.env.TOP ?? 0.415) || !rise) continue
  rows.push({ s: `over ${over} eye ${e} look ${l} glass ${g} | margin ${margin.toFixed(3)} top ${top.toFixed(3)} step ${maxStep.toFixed(3)} turn ${maxTurn.toFixed(2)} travel ${trs.map((t) => t.toFixed(2)).join(' ')} most ${maxTr.toFixed(2)} across ${x0.toFixed(2)} to ${x3.toFixed(2)} maxX ${maxX.toFixed(2)} maxY ${maxY.toFixed(2)}`, score: -maxStep * 30 - trs[0]! * 2 - jerk * 3 - maxTr * 0.3 - maxTurn * 0.05 + (x3 - x0) })
}
rows.sort((a, b) => b.score - a.score)
console.log(rows.length); for (const r of rows.slice(0, 25)) console.log(r.s)
