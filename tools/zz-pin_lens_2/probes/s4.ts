import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { K, eyeAt, kickToClick2 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click.s4'
import { cover, STREET, between } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, unit, dot, add, mul, type V3, type View } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/base/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const inF = (v: View, p: V3, m = 0.012): boolean => { const q = seen(v, p); return q.ahead && q.x >= m && q.x <= 1 - m && q.y >= m && q.y <= 1 - m }
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const SIGN4: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] - b! * SH * 0.8660254, sc[2] + b! * SH * 0.5 + 0.35] as V3)
const LIPP: V3[] = [[9.25, Y2 + 0.3, G2], [10.75, Y2 + 0.3, G2], [9.25, Y2 + 0.3, G2 + 1], [10.75, Y2 + 0.3, G2 + 1]]
const WALLP: V3[] = [[5.75, Y2 + 2.3, G2], [5.75, Y2 + 3.8, G2], [5.75, Y2 + 2.3, G2 + 2], [5.75, Y2 + 3.8, G2 + 2]]
const HITP: V3 = [5.75, Y2 + 2.61, G2 + 0.5]
const DOORP: V3[] = [[4.4, Y2 + 3.8, G2], [5.75, Y2 + 3.8, G2], [4.4, Y2 + 3.8, G2 + 1.07], [5.75, Y2 + 3.8, G2 + 1.07]]
const DOORC: V3 = [5.075, Y2 + 3.8, G2 + 0.53]
const crossV = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const bodyShare = (v: View): number => {
  const f = unit(sub(v.at, v.eye)); let r = unit(crossV(f, [0, 0, 1])); let u = crossV(r, f)
  const t = Math.tan((v.fov * Math.PI) / 360)
  const ray = (sx: number, sy: number): V3 => unit(add(add(f, mul(r, (2 * sx - 1) * t * 16 / 9)), mul(u, (1 - 2 * sy) * t)))
  if (seen(v, add(v.eye, mul(ray(0.8, 0.3), 3))).x < 0.5) r = mul(r, -1)
  if (seen(v, add(v.eye, mul(ray(0.8, 0.3), 3))).y > 0.5) u = mul(u, -1)
  let hit = 0
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) if (between(v.eye, add(v.eye, mul(ray((i + 0.5) / 8, (j + 0.5) / 5), 2)), 0).length) hit++
  return hit / 40
}
const o = JSON.parse(process.argv[2] ?? '{}')
let seed = o.seed ?? 1
const rnd = (): number => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const F = (name: string): number => take.frameOf(name)
const click = F('click1'), bank = F('bank.1'), lip = F('bank.2'), sign = F('signHit'), cut = F('shot4.4')
const nearThing = (e: V3): boolean => {
  for (const dx of [-0.25, 0, 0.25]) for (const dy of [-0.25, 0, 0.25]) for (const dz of [-0.25, 0, 0.25]) { const q: V3 = [e[0] + dx, e[1] + dy, e[2] + dz]; for (const t of STREET) if (t.has(q)) return true }
  return false
}
type Knot = { on: string; to?: string; share?: number; eye: V3; go?: V3 }
const steel = (n: number): V3 => { const t = n / 60 - 8.166667; return [5.05 + 17.638645 * t, Y2 + 4.30 + 3.588623 * t + 4 * t * t, G2 + 0.5] }
type Sp = [number, number][]
const KEYS = K.keys as unknown as { on: string; fov: number; spot: [number, number]; go?: V3 }[]
const SI = ['bank', 'lip', 'sign', 'end'].map((w) => KEYS.findIndex((k) => k.on === w))
// the pushed lay up to the lip stands: the lip's knot keeps its place and its slope, the lip's spot its slope
const WAY0 = (K.go as unknown as { way: Knot[] }).way.map((k) => ({ ...k, eye: [...k.eye] as V3 }))
WAY0[3]!.go = mul(sub(WAY0[4]!.eye, WAY0[2]!.eye), 1 / 9)
KEYS[SI[1]!]!.go = [(KEYS[SI[2]!]!.spot[0] - KEYS[SI[0]!]!.spot[0]) / (sign - bank), (KEYS[SI[2]!]!.spot[1] - KEYS[SI[0]!]!.spot[1]) / (sign - bank), 0]
let spots: Sp = o.spots ?? SI.map((i) => [...KEYS[i]!.spot] as [number, number])
const lo = lip - 2
const REF: Record<number, View> = {}
for (let n = click; n <= lip; n++) REF[n] = kickToClick2(take, n) as View
const hisWay = unit(sub(B(sign), B(lip)))
const evalWay = (way: Knot[], sp2: Sp = spots) => {
  SI.forEach((i, j) => { KEYS[i]!.spot = sp2[j]! })
  ;(K.go as { way: unknown }).way = way
  const eyes: Record<number, V3> = {}, dir: Record<number, V3> = {}, vw: Record<number, View> = {}
  for (let n = lo; n < cut; n++) { eyes[n] = eyeAt(take, n); const v = kickToClick2(take, n); vw[n] = v as View; dir[n] = unit(sub(v.at, v.eye)) }
  let moved = 0
  for (let n = lo; n <= lip; n++) moved = Math.max(moved, len(sub(vw[n]!.eye, REF[n]!.eye)) + len(sub(vw[n]!.at, REF[n]!.at)))
  let outs = 0, drift = 0, small = 0, off = 0, hidden = 0, wallOut = 0, lipOut = 0, wl = '', gaps = '', offs = '', sizes = ''
  for (let i = 1; i < 3; i++) if (!LIPP.every((p) => inF(vw[lip + i]!, p))) lipOut++
  for (let n = lip + 2; n < cut; n += 2) { const a = seen(vw[n]!, B(n)), b = seen(vw[n - 2]!, B(n - 2)); drift += Math.max(0, Math.hypot(a.x - b.x, a.y - b.y) - 0.1); if (a.ball < 0.16) small += 0.16 - a.ball; if (a.ball > 0.5) small += a.ball - 0.5; if (a.x < 0.12 || a.x > 0.88 || a.y < 0.15 || a.y > 0.85) outs++ }
  for (let n = sign - 4; n <= sign + 2; n++) { const v = vw[n]!; if (!WALLP.every((p) => inF(v, p)) || !SIGN4.every((p) => inF(v, p))) { wallOut++; wl += ` ${n}` } }
  for (let n = sign - 2; n <= sign + 2; n++) {
    const v = vw[n]!, h = seen(v, B(n)), lk = sub(B(n), v.eye)
    const a = Math.acos(Math.max(-1, Math.min(1, (hisWay[0] * lk[0] + hisWay[1] * lk[1]) / Math.hypot(lk[0], lk[1])))) * 180 / Math.PI
    off += Math.max(0, (o.ang ?? 33) - a); offs += ` ${a.toFixed(0)}`
    const w = seen(v, HITP), g = (Math.hypot((w.x - h.x) * 16 / 9, w.y - h.y) - h.ball / 2) / h.ball
    gaps += ` ${g.toFixed(2)}`; sizes += ` ${h.ball.toFixed(2)}`
    hidden += Math.max(0, (n === sign ? (o.g0 ?? 0.03) : (o.g1 ?? 0.1)) - g) * (n === sign ? (o.hw0 ?? 1) : 1)
    small += Math.max(0, (o.big ?? 0.25) - h.ball)
  }
  let doorOut = 0, doorSkew = 0, steelHid = 0, dl = '', sl = ''
  for (let n = sign - 2; n <= sign + 4; n++) {
    const v = vw[n]!, e = v.eye, d = sub(e, DOORC), c = d[1] / len(d)
    if (!DOORP.every((p) => inF(v, p))) { doorOut++; dl += ` ${n}` }
    doorSkew += Math.max(0, (o.dcos ?? 0.5) - c)
    // his glass over the door's middle
    const h = seen(v, B(n)), q = seen(v, DOORC)
    if (Math.hypot((q.x - h.x) * 16 / 9, q.y - h.y) < h.ball * 0.6) { doorOut++; dl += ` ${n}h` }
  }
  for (let n = sign + 2; n < cut; n++) { const c = cover(eyes[n]!, steel(n)); const q = seen(vw[n]!, steel(n)); if (c.wire > 0 || c.solid > 0.2 || !q.ahead || q.x < 0.03 || q.x > 0.97 || q.y < 0.05 || q.y > 0.95) { steelHid++; sl += ` ${n}` } }
  let heavy = 0, even = 0, odd = 0, sol = 0, hard = 0, near = 0, fast = 0, slow = 9, turn = 0, tsum = 0, far = 0, bars = '', low = 0, steelSeen = 0, body = 0, bodyMax = 0
  const sp = (n: number): number => len(sub(eyes[n]!, eyes[n - 1]!))
  for (let n = lo + 1; n < cut; n++) {
    const e = eyes[n]!
    const c = cover(e, B(n))
    if (c.wire > 0) { bars += ` ${n}:${Math.round(c.wire * 17)}`; if (n % 2 === 0) { even++; heavy += c.wire } else odd++; if (n >= sign - 2 && n <= sign + 2) hard++ }
    if (c.solid > 0.2) { sol++; bars += ` ${n}:s${Math.round(c.solid * 17)}` }
    if (nearThing(e)) near++
    if (e[2] - G2 < 0.6 || e[1] - Y2 > 12.9 || e[1] - Y2 < 0.4 || e[0] < 0.6 || e[0] > 19.4) low++
    fast = Math.max(fast, sp(n)); slow = Math.min(slow, sp(n))
    { const tu = Math.acos(Math.min(1, dot(dir[n]!, dir[n - 1]!))) * 180 / Math.PI; turn = Math.max(turn, tu); tsum += Math.max(0, tu - 3.7) }
    const d = len(sub(B(n), e))
    far += Math.max(0, d - (o.dmax ?? 8)) + Math.max(0, (o.dmin ?? 2.6) - d)
    if (n >= sign + 4 && n % 2 === 0) { const s = seen(vw[n]!, steel(n)), h = seen(vw[n]!, B(n)); if (s.ahead && s.x > 0.03 && s.x < 0.97 && s.y > 0.05 && s.y < 0.95 && Math.hypot((s.x - h.x) * 16 / 9, s.y - h.y) > (h.ball + s.ball) / 2) steelSeen++ }
    if ((o.one || o.body) && n % 2 === 0 && n > lip) { const b = bodyShare(vw[n]!); bodyMax = Math.max(bodyMax, b); body += Math.max(0, b - 0.075) }
  }
  let brake = 0
  for (const s of [sign]) brake += Math.max(0, sp(s - 1) - sp(s) - 0.02) + Math.max(0, sp(s) - sp(s + 1) - 0.02) + Math.max(0, sp(s - 1) - sp(s + 1) - 0.03)
  let jerk = 0
  for (let n = lo + 2; n < cut; n++) jerk = Math.max(jerk, Math.abs(sp(n) - sp(n - 1)))
  const score = moved * 1e4 + off * (o.aw ?? 6) + hidden * (o.hw ?? 300) + wallOut * (o.ww ?? 40) + lipOut * 30 + heavy * 8 + even * (o.ew ?? 10) + hard * 100 + odd * (o.odd ?? 5) + sol * 8 + near * 30 + low * 30 + Math.max(0, fast - (o.cap ?? 0.7)) * 60 + Math.max(0, (o.smin ?? 0.08) - slow) * 300 + Math.max(0, turn - 3.8) * (o.tw ?? 30) + tsum * 4 + far * 3 + brake * (o.bw ?? 80) + Math.max(0, jerk - 0.18) * (o.jw ?? 40) + outs * 30 + drift * (o.dw ?? 50) + small * 100 + body * 60 - steelSeen * (o.sw ?? 2) + doorOut * (o.dow ?? 40) + doorSkew * (o.dsw ?? 100) + steelHid * (o.shw ?? 15)
  return { score, doorOut, dl, doorSkew, steelHid, sl, moved, offs, gaps, sizes, wallOut, wl, lipOut, hidden, off, bodyMax, outs, drift, small, even, odd, sol, hard, near, low, fast, slow, turn, far, steelSeen, brake, jerk, bars }
}
let way: Knot[] = WAY0.map((k, i) => (o.way && o.way[i] && i > 3 ? { ...k, eye: o.way[i] as V3 } : k))
let best = evalWay(way)
if (o.one) { console.log(JSON.stringify(best)); process.exit(0) }
const t0 = Date.now()
let it = 0
while (Date.now() - t0 < (o.secs ?? 60) * 1000) {
  it++
  const w2: Knot[] = way.map((k) => ({ ...k, eye: [...k.eye] as V3 }))
  const m = 1 + Math.floor(rnd() * 2)
  for (let j = 0; j < m; j++) {
    const k = w2[4 + Math.floor(rnd() * (w2.length - 4))]!
    const s = rnd() < 0.3 ? 0.6 : 0.2
    k.eye = [Math.round((k.eye[0] + (rnd() - 0.5) * 2 * s) * 20) / 20, Math.round((k.eye[1] + (rnd() - 0.5) * 2 * s) * 20) / 20, Math.max(0.6, Math.round((k.eye[2] + (rnd() - 0.5) * s) * 20) / 20)]
  }
  const s2: Sp = spots.map((p) => [...p] as [number, number])
  if (rnd() < 0.35) { const p = s2[2 + Math.floor(rnd() * 2)]!; p[0] = Math.min(0.8, Math.max(0.25, Math.round((p[0] + (rnd() - 0.5) * 0.12) * 100) / 100)); p[1] = Math.min(0.74, Math.max(0.4, Math.round((p[1] + (rnd() - 0.5) * 0.08) * 100) / 100)) }
  const r = evalWay(w2, s2)
  if (r.score < best.score) { best = r; way = w2; spots = s2 }
}
writeFileSync(o.out, JSON.stringify({ it, best, way, spots }) + '\n')
