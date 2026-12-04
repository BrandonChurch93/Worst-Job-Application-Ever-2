import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import * as V from '/home/user/workspace/green/src/scenes/pinball/kit/lens/views.h'
import { kickToClick2 as H } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { kickToClick2 as P } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.p'
import { cover } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/green/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const P4: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] - b! * SH * 0.8660254, sc[2] + b! * SH * 0.5] as V3)
const top: V3 = [sc[0], sc[1] - SH * 0.8660254, sc[2] + SH * 0.5], bot: V3 = [sc[0], sc[1] + SH * 0.8660254, sc[2] - SH * 0.5]
const kick = take.frameOf('houseKick'), which = process.env.HW ?? 'H'
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const row: string[] = []
for (let n = +(process.env.HA ?? 406); n <= +(process.env.HZ ?? 456); n += +(process.env.HS ?? 2)) {
  const v: View = n < kick ? V.firehouse(take, n) : which === 'P' ? P(take, n) : H(take, n)
  const a = seen(v, top), b = seen(v, bot), cs = P4.map((p) => seen(v, p))
  const cap = Math.hypot((a.x - b.x) * 960, (a.y - b.y) * 540)
  const whole = cs.every((q) => q.ahead && q.x > 0.01 && q.x < 0.99 && q.y > 0.01 && q.y < 0.99)
  // his glass over the word, a thing between the lens and the word's middle
  const h = seen(v, B(n)), m = seen(v, sc), over = len(sub(B(n), v.eye)) < len(sub(sc, v.eye)) && Math.abs(m.x - h.x) * 16 / 9 < h.ball / 2 + Math.abs(cs[1]!.x - cs[0]!.x) * 16 / 18 && Math.abs(m.y - h.y) < h.ball / 2
  const c = cover(v.eye, sc)
  row.push(`${n} ${n < kick ? '07' : '09'} capitals ${cap.toFixed(1)} px of 540 | word ${whole ? 'whole' : 'CUT'} at ${m.x.toFixed(2)},${m.y.toFixed(2)} wide ${(Math.abs(cs[1]!.x - cs[0]!.x) * 960).toFixed(0)} px${over ? ' HE OVER IT' : ''}${c.wire > 0 || c.solid > 0 ? ' thing before it ' + c.by.join(',') : ''} | he ${h.ball.toFixed(3)} at ${h.x.toFixed(2)},${h.y.toFixed(2)}`)
}
console.log(row.join('\n'))
