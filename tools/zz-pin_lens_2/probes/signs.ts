import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/index'
import { seen, sub, len, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { kickToClick2 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/click'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/wjae/src/table/layout'
const SIGNS = { cos: 0.8660254037844387, sin: 0.5, inset: 8, lift: 6, back: ['corporate.beach'], px: 32 }
const kick = take.frameOf('houseKick'), cut = take.frameOf('shot4.1')
const boards: { id: string; pts: V3[] }[] = []
for (const m of table.models as any[]) {
  if (!m.sign) continue
  const px = m.signPx ?? SIGNS.px
  const w = ((m.signAt ? m.signAt[1] : m.box[2]) * BALL - 6) / BALL        // the widest the words may run
  const h = (2 * px * 1.3) / BALL                                           // two lines of type at the most (a bound, not the page's measure)
  const foot = SIGNS.back.includes(m.id) ? m.box[1] + (SIGNS.inset + h * BALL * SIGNS.cos) / BALL : m.box[1] + m.box[3] - SIGNS.inset / BALL
  const z = floorZ(m.tier) + (m.base ?? 0) + m.h + SIGNS.lift / BALL
  const cx = m.box[0] + (m.signAt ? m.signAt[0] : m.box[2] / 2)
  const pts: V3[] = []
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 4; j++) pts.push([cx - w / 2 + (w * i) / 12, foot - (h * SIGNS.cos * j) / 4, z + (h * SIGNS.sin * j) / 4])
  boards.push({ id: m.id, pts })
  console.log(`sign ${m.id} tier ${m.tier}: "${String(m.sign).slice(0, 30)}" middle ${cx.toFixed(2)}, ${(foot - TIER_Y[m.tier]!).toFixed(2)} down its tier, ${(z - floorZ(m.tier)).toFixed(2)} over its floor, bound ${w.toFixed(2)} by ${h.toFixed(2)} balls`)
}
const hits: Record<string, number[]> = {}
for (let n = kick; n < cut; n++) {
  const v = kickToClick2(take, n)
  const b = take.ballAt(n); const him: V3 = [b.x, b.y, b.z + 0.5]
  const w = seen(v, him); const far = len(sub(him, v.eye))
  for (const s of boards) for (const p of s.pts) {
    const q = seen(v, p)
    if (!q.ahead || len(sub(p, v.eye)) >= far) continue
    if (Math.hypot((q.x - w.x) * 16 / 9, q.y - w.y) < w.ball / 2) { (hits[s.id] ??= []).push(n); break }
  }
}
console.log(Object.keys(hits).length ? JSON.stringify(hits) : `no sign's board (bound) lies between the lens and him on any frame ${kick} to ${cut - 1}`)
