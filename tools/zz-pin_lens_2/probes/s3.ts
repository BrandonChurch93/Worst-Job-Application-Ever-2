import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { K, eyeAt, kickToClick2 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { cover, STREET, between } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, unit, dot, add, mul, type V3, type View } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/base/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const inF = (v: View, p: V3, m = 0.012): boolean => { const q = seen(v, p); return q.ahead && q.x >= m && q.x <= 1 - m && q.y >= m && q.y <= 1 - m }
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const SIGNP: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] - b! * SH * 0.8660254, sc[2] + b! * SH * 0.5 + 0.35] as V3).concat([[6.38, Y2 + 2.61, G2] as V3, [5.75, Y2 + 2.3, G2] as V3, [5.75, Y2 + 3.8, G2 + 2] as V3])
const sl2 = table.slings.find((q) => q.id === 'street.sling.left')!
const SLP: V3[] = [sl2.a, sl2.b, sl2.c].flatMap((c) => [[c[0], c[1], G2] as V3, [c[0], c[1], G2 + 50 / BALL] as V3])
const LIPP: V3[] = [[9.25, Y2 + 0.3, G2], [10.75, Y2 + 0.3, G2], [9.25, Y2 + 0.3, G2 + 1], [10.75, Y2 + 0.3, G2 + 1]]
const WALLP: V3[] = [[5.75, Y2 + 2.3, G2], [5.75, Y2 + 3.8, G2], [5.75, Y2 + 2.3, G2 + 2], [5.75, Y2 + 3.8, G2 + 2]]
const SIGN4: V3[] = SIGNP.slice(0, 4)
const HITP: V3 = [5.75, Y2 + 2.61, G2 + 0.5]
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
type Knot = { on: string; to?: string; share?: number; eye: V3 }
const steel = (n: number): V3 => { const t = n / 60 - 8.166667; return [5.05 + 17.638645 * t, Y2 + 4.30 + 3.588623 * t + 4 * t * t, G2 + 0.5] }
type Sp = [number, number][]
const KEYS = K.keys as unknown as { on: string; fov: number; spot: [number, number] }[]
const SI = ['bank', 'lip', 'sign', 'end'].map((w) => KEYS.findIndex((k) => k.on === w))
let spots: Sp = o.spots ?? SI.map((i) => [...KEYS[i]!.spot] as [number, number])
if (o.fov) SI.forEach((i, j) => { KEYS[i]!.fov = Array.isArray(o.fov) ? o.fov[j] : o.fov })
if (o.even) (K as unknown as { even: number }).even = o.even
const evalWay = (way: Knot[], sp2: Sp = spots) => {
  SI.forEach((i, j) => { KEYS[i]!.spot = sp2[j]! })
  ;(K.go as { way: unknown }).way = way
  const eyes: Record<number, V3> = {}, dir: Record<number, V3> = {}, vw: Record<number, View> = {}
  for (let n = click; n < cut; n++) { eyes[n] = eyeAt(take, n); const v = kickToClick2(take, n); vw[n] = v as View; dir[n] = unit(sub(v.at, v.eye)) }
  let outs = 0, drift = 0, small = 0
  let why = ''
  if (o.one) for (let i = 0; i < 4; i++) { why += ` S${bank + i}:` + SLP.map((p) => { const q = seen(vw[bank + i]!, p); return `${q.x.toFixed(2)}/${q.y.toFixed(2)}` }).join(',') + ` L${lip + i}:${LIPP.every((p) => inF(vw[lip + i]!, p))}` + (i < 3 ? ` G${sign + i}:` + SIGNP.map((p) => { const q = seen(vw[sign + i]!, p); return `${q.x.toFixed(2)}/${q.y.toFixed(2)}` }).join(',') : '') }
  for (let i = 0; i < 3; i++) { if (!SLP.every((p) => inF(vw[bank + i]!, p))) outs++; if (!LIPP.every((p) => inF(vw[lip + i]!, p))) outs++; if (i < 3 && !SIGNP.every((p) => inF(vw[sign + i]!, p))) outs++ }
  for (let n = click + 2; n < cut; n += 2) { const a = seen(vw[n]!, B(n)), b = seen(vw[n - 2]!, B(n - 2)); drift += Math.max(0, Math.abs(a.x - b.x) - 0.1); if (a.ball < 0.25 && n >= bank && n <= bank + 3) small += 0.25 - a.ball; if (a.ball < 0.14) small += 1; if (a.x < 0.12 || a.x > 0.88 || a.y < 0.15 || a.y > 0.85) outs++ }
  let wallOut = 0, tiny = 0, askew = 0, hid = 0, body = 0, bodyMax = 0, wl = ''
  for (let n = lip; n <= sign + 2; n++) {
    const v = vw[n]!
    if (!WALLP.every((p) => inF(v, p)) || !SIGN4.every((p) => inF(v, p))) { wallOut++; wl += ` ${n}` }
    const h = seen(v, B(n))
    if (n > lip && n <= sign) { const go = unit(sub(B(sign), B(lip))), lk = sub(B(n), v.eye); const a = Math.acos(Math.max(-1, Math.min(1, (go[0] * lk[0] + go[1] * lk[1]) / Math.hypot(lk[0], lk[1])))) * 180 / Math.PI; askew += Math.max(0, a - (o.ang ?? 40)) / 10 }
    if (n >= lip + 2 && n < sign) { const w = seen(v, HITP); const g = Math.hypot((w.x - h.x) * 16 / 9, w.y - h.y); if (g < h.ball / 2 + 0.03) hid++ }
    if (o.one || o.body) { if (n % 2 === 0) { const b = bodyShare(v); bodyMax = Math.max(bodyMax, b); body += Math.max(0, b - 0.075) } } else body += Math.max(0, (o.ymin ?? 2.0) - (v.eye[1] - Y2)) * 0.2
  }
  { const h = seen(vw[sign]!, B(sign)); tiny = Math.max(0, (o.big ?? 0.26) - h.ball) }
  let tsum = 0, heavy = 0, even = 0, odd = 0, sol = 0, hard = 0, near = 0, fast = 0, slow = 9, turn = 0, far = 0, bars = '', steelNear = 0, low = 0
  const sp = (n: number): number => len(sub(eyes[n]!, eyes[n - 1]!))
  for (let n = click + 1; n < cut; n++) {
    const e = eyes[n]!
    if (n > click + 2) { const c = cover(e, B(n))
      if (c.wire > 0) { bars += ` ${n}:${Math.round(c.wire * 17)}`; if (n % 2 === 0) { even++; heavy += c.wire } else odd++; if (n >= sign - 2 && n <= sign + 2) hard++ }
      if (c.solid > 0.2) { sol++; bars += ` ${n}:s${Math.round(c.solid * 17)}` } }
    if (nearThing(e)) near++
    if (e[2] - G2 < 0.6 || e[1] - Y2 > 12.9 || e[1] - Y2 < 0.4 || e[0] < 0.6 || e[0] > 19.4) low++
    fast = Math.max(fast, sp(n)); slow = Math.min(slow, sp(n))
    { const tu = Math.acos(Math.min(1, dot(dir[n]!, dir[n - 1]!))) * 180 / Math.PI; turn = Math.max(turn, tu); tsum += Math.max(0, tu - 3.7) }
    const d = len(sub(B(n), e))
    far += Math.max(0, d - (o.dmax ?? 8)) + Math.max(0, (o.dmin ?? 3.2) - d)
    if (n >= sign + 2 && len(sub(steel(n), e)) < d * 1.05) steelNear++
  }
  const dBank = len(sub(B(bank), eyes[bank]!))
  let brake = 0
  for (const s of [bank, lip, sign]) brake += Math.max(0, sp(s - 1) - sp(s) - 0.02) + Math.max(0, sp(s) - sp(s + 1) - 0.02) + Math.max(0, sp(s - 1) - sp(s + 1) - 0.03)
  let jerk = 0
  for (let n = click + 3; n < cut; n++) jerk = Math.max(jerk, Math.abs(sp(n) - sp(n - 1)))
  const score = heavy * 8 + even * (o.ew ?? 10) + hard * 100 + odd * (o.odd ?? 5) + sol * 8 + near * 30 + low * 30 + Math.max(0, fast - (o.cap ?? 0.62)) * 60 + Math.max(0, (o.smin ?? 0.06) - slow) * 300 + Math.max(0, turn - 3.8) * (o.tw ?? 12) + far * 3 + steelNear * 10 + brake * (o.bw ?? 80) + Math.max(0, dBank - 6.2) * 10 + Math.max(0, jerk - 0.08) * 60 + tsum * (o.ts ?? 0) + outs * (o.ow ?? 40) + drift * (o.dw ?? 200) + small * 100 + wallOut * (o.ww ?? 40) + tiny * 800 + askew * (o.aw ?? 20) + hid * 30 + body * 600
  return { why, score, wallOut, wl, tiny, askew, hid, bodyMax, outs, drift, small, tsum, even, odd, sol, hard, near, low, fast, slow, turn, far, steelNear, brake, dBank, jerk, bars }
}
let way: Knot[] = o.way ?? [
  { on: 'bank', eye: [8.5, 11.5, 1.2] }, { on: 'bank', to: 'lip', share: 0.43, eye: [10.0, 8.5, 1.0] }, { on: 'bank', to: 'lip', share: 0.71, eye: [10.2, 6.5, 0.7] },
  { on: 'lip', eye: [11.3, 4.7, 0.7] }, { on: 'lip', to: 'sign', share: 0.5, eye: [10.8, 5.0, 0.7] }, { on: 'sign', eye: [9.5, 5.0, 0.7] },
  { on: 'sign', to: 'end', share: 0.33, eye: [9.9, 4.6, 0.7] }, { on: 'sign', to: 'end', share: 0.67, eye: [11.3, 4.9, 0.7] }, { on: 'end', eye: [12.8, 5.6, 0.7] }]
let best = evalWay(way)
if (o.one) { console.log(JSON.stringify(best)); process.exit(0) }
const t0 = Date.now()
let it = 0
while (Date.now() - t0 < (o.secs ?? 60) * 1000) {
  it++
  const w2: Knot[] = way.map((k) => ({ ...k, eye: [...k.eye] as V3 }))
  const m = 1 + Math.floor(rnd() * 2)
  for (let j = 0; j < m; j++) {
    const k = o.only ? w2[o.only[Math.floor(rnd() * o.only.length)]]! : w2[Math.floor(rnd() * w2.length)]!
    const s = rnd() < 0.3 ? 0.6 : 0.2
    k.eye = [Math.round((k.eye[0] + (rnd() - 0.5) * 2 * s) * 20) / 20, Math.round((k.eye[1] + (rnd() - 0.5) * 2 * s) * 20) / 20, Math.max(0.6, Math.round((k.eye[2] + (rnd() - 0.5) * s) * 20) / 20)]
  }
  const s2: Sp = spots.map((p) => [...p] as [number, number])
  if (o.ms && rnd() < 0.35) { const p = s2[o.sonly ? o.sonly[Math.floor(rnd() * o.sonly.length)] : Math.floor(rnd() * s2.length)]!; p[0] = Math.min(0.8, Math.max(0.25, Math.round((p[0] + (rnd() - 0.5) * 0.12) * 100) / 100)); p[1] = Math.min(0.74, Math.max(0.4, Math.round((p[1] + (rnd() - 0.5) * 0.08) * 100) / 100)) }
  const r = evalWay(w2, s2)
  if (r.score < best.score) { best = r; way = w2; spots = s2 }
}
writeFileSync(o.out, JSON.stringify({ it, best, way, spots }) + '\n')
