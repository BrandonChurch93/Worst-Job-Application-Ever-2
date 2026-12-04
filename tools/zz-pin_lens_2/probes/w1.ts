import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import * as road from '/home/user/workspace/green/src/scenes/pinball/kit/path'
import { cover, STREET } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, unit, dot, add, mul, mix, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const SIGN4: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] - b! * SH * 0.8660254, sc[2] + b! * SH * 0.5] as V3)
const HITP: V3 = [5.75, Y2 + 2.61, G2 + 0.5]
const DOORP: V3[] = [[4.4, Y2 + 3.8, G2], [5.75, Y2 + 3.8, G2], [4.4, Y2 + 3.8, G2 + 1.07], [5.75, Y2 + 3.8, G2 + 1.07]]
const DOORC: V3 = [5.075, Y2 + 3.85, G2 + 0.53]
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const S = (n: number): V3 | null => { const s = (road as any).steelAt('steel', n); return s ? [s.x, s.y, G2 + 0.5] : null }
const F = (name: string): number => take.frameOf(name as never)
const lip = F('bank.2'), sign = F('signHit'), out = F('steelOut'), cut = F('shot4.4'), hit = F('steelHit')
const A = lip, Z = o.z ?? cut - 1
// p: eye x y z (street), give gx gy gz a frame, fov, yaw/pitch (degrees; yaw 0 = up the page, + to the right; pitch - down) on A, sign, Z
type Pm = number[]
const viewOf = (p: Pm, n: number): View => {
  const t = n - A
  const eye: V3 = [p[0]! + p[3]! * t, Y2 + p[1]! + p[4]! * t, G2 + p[2]! + p[5]! * t]
  const k = n <= sign ? (n - A) / (sign - A) : 1 + (n - sign) / (cut - 1 - sign)
  const yaw = (k <= 1 ? mix(p[7]!, p[9]!, k) : mix(p[9]!, p[11]!, k - 1)) * Math.PI / 180, pit = (k <= 1 ? mix(p[8]!, p[10]!, k) : mix(p[10]!, p[12]!, k - 1)) * Math.PI / 180
  const d: V3 = [Math.sin(yaw) * Math.cos(pit), -Math.cos(yaw) * Math.cos(pit), Math.sin(pit)]
  return { eye, at: add(eye, mul(d, 6)), fov: p[6]! }
}
const rimIn = (v: View, c: V3, m = 0.015): number => { const s = seen(v, c), r = s.ball / 2, rx = r * 9 / 16; return s.ahead ? Math.min(s.x - rx, 1 - s.x - rx, s.y - r, 1 - s.y - r) - m : -1 }
const inF = (v: View, q: V3, m = 0.012): boolean => { const s = seen(v, q); return s.ahead && s.x >= m && s.x <= 1 - m && s.y >= m && s.y <= 1 - m }
const nearThing = (e: V3): boolean => { for (const dx of [-0.3, 0, 0.3]) for (const dy of [-0.3, 0, 0.3]) for (const dz of [-0.3, 0, 0.3]) { const q: V3 = [e[0] + dx, e[1] + dy, e[2] + dz]; for (const t of STREET) if (t.has(q)) return true } return false }
const evalP = (p: Pm, say = false) => {
  let pen = 0, minSize = 9, maxTurn = 0, gap = 0, dcos = 9
  const notes: string[] = [], rows: string[] = []
  let prev: View | null = null
  for (let n = A; n <= Z; n++) {
    const v = viewOf(p, n), b = B(n), s = seen(v, b)
    let note = ''
    if (prev) { const tu = Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(prev.at, prev.eye))))) * 180 / Math.PI; maxTurn = Math.max(maxTurn, tu); pen += Math.max(0, tu - 0.95) * 200 }
    prev = v
    if (n < cut) { minSize = Math.min(minSize, s.ball); pen += Math.max(0, (o.size ?? 0.225) - s.ball) * 3000 }
    const ri = rimIn(v, b); if (ri < 0) { pen += 50 - ri * 400; note += ' HE CUT' }
    const c = cover(v.eye, b); if (c.wire > 0 || c.solid > 0) { pen += (n < cut ? (n % 2 === 0 ? 40 : 12) + (c.wire + c.solid) * 60 : 0) + c.solid * 300; note += ' over him ' + Math.round((c.wire + c.solid) * 17) + '/17: ' + c.by.join(',') }
    if (nearThing(v.eye)) { pen += 200; note += ' LENS IN A THING' }
    if (n >= sign - 2 && n <= sign + 2 && !SIGN4.every((q) => inF(v, q))) { pen += 80; note += ' SIGN CUT' }
    if (n === sign) { const w = seen(v, HITP); gap = (Math.hypot((w.x - s.x) * 16 / 9, w.y - s.y) - s.ball / 2) / s.ball; pen += Math.max(0, 0.06 - gap) * 2000 }
    if (n >= sign && n <= sign + 2) {
      if (!DOORP.every((q) => inF(v, q))) { pen += 80; note += ' DOOR CUT' }
      const dd = sub(v.eye, DOORC), cs = dd[1] / len(dd); dcos = Math.min(dcos, cs); pen += Math.max(0, 0.7 - cs) * (o.dw ?? 150)
      const q = seen(v, DOORC); if (Math.hypot((q.x - s.x) * 16 / 9, q.y - s.y) < s.ball * 0.75 && len(sub(b, v.eye)) < len(sub(DOORC, v.eye))) { pen += 80; note += ' HE OVER THE DOOR' }
      const cd = cover(v.eye, DOORC); if (cd.wire > 0 || cd.solid > 0) { pen += 60; note += ' over the door: ' + cd.by.join(',') }
    }
    const st = n >= out ? S(n) : null
    let ss = ''
    if (st) {
      const q = seen(v, st), rs = rimIn(v, st); if (rs < 0) { pen += 50 - rs * 400; note += ' STEEL CUT' }
      const cs2 = cover(v.eye, st); if (cs2.wire > 0 || cs2.solid > 0) { pen += 60; note += ' over the steel ball: ' + cs2.by.join(',') }
      const dd = Math.hypot((q.x - s.x) * 16 / 9, q.y - s.y) - (q.ball + s.ball) / 2
      if (n < hit - 1 && dd < 0) { pen += 60; note += ' HE AND THE STEEL BALL OVERLAP' }
      ss = ` | steel ${q.ball.toFixed(3)} at ${q.x.toFixed(2)},${q.y.toFixed(2)} apart ${dd.toFixed(3)}`
    }
    if (say) rows.push(`${n} he ${s.ball.toFixed(3)} at ${s.x.toFixed(2)},${s.y.toFixed(2)} rim gap ${(ri + 0.015).toFixed(3)}${ss} | eye ${v.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(',')}${note ? ' |' + note : ''}`)
    if (note) notes.push(n + note)
  }
  const give = Math.hypot(p[3]!, p[4]!, p[5]!); pen += Math.max(0, 0.02 - give) * 3000 + Math.max(0, give - 0.08) * 1000
  pen -= minSize * (o.sw ?? 60)
  return { pen, minSize, maxTurn, gap, dcos, notes, rows }
}
if (o.one) { const r = evalP(o.p, true); console.log(r.rows.join('\n')); console.log(JSON.stringify({ pen: r.pen, least: r.minSize, turn: r.maxTurn, gap: r.gap, doorOff: Math.acos(r.dcos) * 180 / Math.PI })); process.exit(0) }
let seed = o.seed ?? 1
const rnd = (): number => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const start = (): Pm => { const e: V3 = o.e ? [o.e[0] + (rnd() - 0.5) * 0.3, o.e[1] + (rnd() - 0.5) * 0.3, o.e[2] + (rnd() - 0.5) * 0.3] : [5 + rnd() * 5, 5.5 + rnd() * 4, 3.4 + rnd() * 2.5]; const yw = (n: number) => { const b = B(n); return Math.atan2(b[0] - e[0], -(b[1] - Y2 - e[1])) * 180 / Math.PI }; const pt = (n: number) => { const b = B(n); return Math.atan2(0.5 - e[2], Math.hypot(b[0] - e[0], b[1] - Y2 - e[1])) * 180 / Math.PI }; return [e[0], e[1], e[2], 0.03, 0.01, 0, 26 + rnd() * 14, yw(A) - 8, pt(A), yw(sign) - 8, pt(sign), yw(cut - 1) - 6, pt(cut - 1)] }
const STEP = [o.es ?? 0.4, o.es ?? 0.4, o.es ?? 0.4, 0.02, 0.02, 0.01, 2, 3, 2, 3, 2, 3, 2]
let bestAll: { p: Pm; r: ReturnType<typeof evalP> } | null = null
const t0 = Date.now()
let it = 0
while (Date.now() - t0 < (o.secs ?? 60) * 1000) {
  let p = o.p && !bestAll ? o.p as Pm : start(), r = evalP(p), stale = 0
  while (stale < 250 && Date.now() - t0 < (o.secs ?? 60) * 1000) {
    it++
    const q = [...p]; const m = 1 + Math.floor(rnd() * 3)
    for (let j = 0; j < m; j++) { const i = Math.floor(rnd() * q.length); q[i] = q[i]! + (rnd() - 0.5) * 2 * STEP[i]! * (rnd() < 0.5 ? 1 : 0.25) }
    q[6] = Math.max(18, Math.min(60, q[6]!))
    const r2 = evalP(q)
    if (r2.pen < r.pen) { p = q; r = r2; stale = 0 } else stale++
  }
  if (!bestAll || r.pen < bestAll.r.pen) bestAll = { p, r }
}
writeFileSync(o.out, JSON.stringify({ it, p: bestAll!.p.map((x) => Math.round(x * 1000) / 1000), pen: bestAll!.r.pen, least: bestAll!.r.minSize, turn: bestAll!.r.maxTurn, gap: bestAll!.r.gap, doorOff: Math.acos(bestAll!.r.dcos) * 180 / Math.PI, notes: bestAll!.r.notes }) + '\n')
