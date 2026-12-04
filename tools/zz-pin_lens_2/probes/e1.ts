import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as plain } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { between, STREET, cover } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, add, mul, unit, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { NAMES } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/take'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
type Far = { at: number[]; places: number[][] }
const LAYS: Record<string, Far> = {
  side: { at: [5 / 11, 6 / 17, 12 / 17], places: [[9.642, 10.555, 1.43, 22.08, -12.364, 21.35], [7.87, 10.82, 2.136, 34.943, -15.931, 25.807], [7.735, 12.23, 3.339, 32.908, -26.009, 29.528], [9.007, 12.43, 2.37, 18.577, -26.395, 37.993]] },
  B: { at: [4 / 11, 7 / 17, 13 / 17], places: [[10.82, 11.746, 1.157, 10.998, -4.957, 30.878], [10.446, 12.295, 0.941, 20.938, -3.798, 24.407], [8.918, 12.654, 1.464, 33.693, -14.55, 28.893], [9.737, 12.635, 1.472, 24.46, -19.387, 41.076]] }
}
const placed = (v: View): number[] => { const d = unit(sub(v.at, v.eye)); return [v.eye[0], v.eye[1] - Y2, v.eye[2] - G2, (Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(d[2]) * 180) / Math.PI, v.fov] }
const A = take.frameOf(NAMES.kick) + 12, W = 439, C = take.frameOf(NAMES.click1)
const farS = (n: number, lay: Far): number[] => {
  if (n <= A || n >= C) return placed(plain(take, n) as View)
  const on = [A, A + lay.at[0]! * (W - A), W, W + lay.at[1]! * (C - W), W + lay.at[2]! * (C - W), C]
  const first = placed(plain(take, A) as View), last = placed(plain(take, C) as View), leave = placed(plain(take, A - 1) as View), arrive = placed(plain(take, C - 1) as View)
  const q = [first, ...lay.places, last]
  let i = 0
  while (i < on.length - 2 && n >= on[i + 1]!) i++
  const span = on[i + 1]! - on[i]!, t = (n - on[i]!) / span, t2 = t * t, t3 = t2 * t
  const step = (j: number, k: number): number => (j === 0 ? first[k]! - leave[k]! : j === on.length - 1 ? last[k]! - arrive[k]! : (q[j + 1]![k]! - q[j - 1]![k]!) / (on[j + 1]! - on[j - 1]!))
  return [0, 1, 2, 3, 4, 5].map((k) => (2 * t3 - 3 * t2 + 1) * q[i]![k]! + (t3 - 2 * t2 + t) * step(i, k) * span + (-2 * t3 + 3 * t2) * q[i + 1]![k]! + (t3 - t2) * step(i + 1, k) * span)
}
export const view = (n: number, lay: Far | null, e = 1): View => {
  const p = placed(plain(take, n) as View)
  const s = lay ? farS(n, lay).map((x, k) => p[k]! + e * (x - p[k]!)) : p
  const eye: V3 = [s[0]!, Y2 + s[1]!, G2 + s[2]!], r = (s[3]! * Math.PI) / 180, d = (s[4]! * Math.PI) / 180
  return { eye, at: add(eye, mul([Math.sin(r) * Math.cos(d), -Math.cos(r) * Math.cos(d), Math.sin(d)], 6)), fov: Math.max(10, s[5]!), sharp: [0, 0, 0], open: 0 } as View
}
// the table's points the flow is counted on: the floor, and two heights of the houses
const PTS: V3[] = []
for (let x = 2; x <= 16; x += 0.5) for (let y = -2; y <= 18; y += 0.5) { PTS.push([x, Y2 + y, G2]); if ((x * 2) % 2 === 0 && (y * 2) % 2 === 0) { PTS.push([x, Y2 + y, G2 + 1.5]); PTS.push([x, Y2 + y, G2 + 3.5]) } }
// the flow between two views: for every point in the first picture, how far it goes (picture heights); returned: the shifts
const shifts = (a: View, b: View): number[] => {
  const out: number[] = []
  for (const p of PTS) { const s = seen(a, p); if (!s.ahead || s.x < 0 || s.x > 1 || s.y < 0 || s.y > 1) continue; const t = seen(b, p); out.push(t.ahead ? Math.hypot(((t.x - s.x) * 16) / 9, t.y - s.y) : 9) }
  return out
}
const mode = process.argv[2]
if (mode === 'cal') {
  // the shifts of every measured pair, for the fit: lay, gap, first frame
  const rows: any[] = []
  for (const [name, lay] of [['side', LAYS.side], ['B', LAYS.B], ['today', null]] as [string, Far | null][]) {
    for (let n = 430; n <= 450; n++) rows.push({ name, gap: 6, n, d: shifts(view(n, lay), view(n + 6, lay)) })
    for (let n = 428; n <= 455; n++) rows.push({ name, gap: 1, n, d: shifts(view(n, lay), view(n + 1, lay)) })
  }
  writeFileSync('/tmp/e1_cal.json', JSON.stringify(rows.map((r) => ({ ...r, d: r.d.map((x: number) => +x.toFixed(4)) }))))
  console.log('rows', rows.length)
}
if (mode === 'ease') {
  const [b, c0, amp] = process.argv.slice(3, 6).map(Number) as [number, number, number]
  const f = (d: number[]): number => c0 + (amp * d.reduce((s, x) => s + (1 - Math.exp(-x / b)), 0)) / Math.max(1, d.length)
  for (const name of ['side', 'B']) for (let e = 1; e >= -0.001; e -= 0.1) {
    const lay = LAYS[name]!
    const st = []; for (let n = 430; n <= 450; n++) st.push(f(shifts(view(n, lay, e), view(n + 6, lay, e))))
    let least = 9, ln = 0, mt = 0
    for (let n = 429; n <= 455; n++) { const bl = take.ballAt(n); const s = seen(view(n, lay, e), [bl.x, bl.y, bl.z + 0.5]); if (s.ball < least) { least = s.ball; ln = n } const p0 = placed(view(n, lay, e)), p1 = placed(view(n + 1, lay, e)); mt = Math.max(mt, Math.hypot((p1[3]! - p0[3]!) * Math.cos((p0[4]! * Math.PI) / 180), p1[4]! - p0[4]!)) }
    console.log(name, 'ease', e.toFixed(1), 'six-frame steps reckoned: least', Math.min(...st).toFixed(1), 'most', Math.max(...st).toFixed(1), 'over 40:', st.filter((x) => x > 40).length, 'under 20:', st.filter((x) => x < 20).length, '| his least size', least.toFixed(3), 'on', ln, '| turn most', mt.toFixed(2))
  }
}
if (mode === 'slab') {
  const lift = Number(process.argv[3] ?? 0)
  const lay: Far = JSON.parse(JSON.stringify(LAYS.B)); if (lift) lay.places[1]![2] = lift
  for (let n = 437; n <= 444; n++) {
    const v = view(n, lay), bl = take.ballAt(n), s = seen(v, [bl.x, bl.y, bl.z + 0.5])
    const tally: Record<string, number> = {}; let cnt = 0, hid = 0
    for (const p of PTS) { if (p[2] !== G2) continue; const q = seen(v, p); if (!q.ahead || q.x < 0 || q.x > 1 || q.y < 0.45 || q.y > 1) continue; cnt++; const th = between(v.eye, p).filter((t) => t.kind === 'solid'); if (th.length) { hid++; for (const t of th) tally[t.id] = (tally[t.id] ?? 0) + 1 } }
    console.log(n, 'lens', placed(v).slice(0, 3).map((x) => x.toFixed(2)).join(','), 'his size', s.ball.toFixed(3), 'at', s.x.toFixed(2), s.y.toFixed(2), '| floor points in the lower half:', cnt, 'hidden by a solid part:', hid, JSON.stringify(tally))
  }
}
if (mode === 'ray') {
  const lift = Number(process.argv[3] ?? 0)
  const lay: Far = JSON.parse(JSON.stringify(LAYS.B)); if (lift) lay.places[1]![2] = lift
  for (let n = 438; n <= 443; n++) {
    const v = view(n, lay), f = unit(sub(v.at, v.eye)), r = unit([-f[1], f[0], 0] as V3), u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    const t = Math.tan((v.fov * Math.PI) / 360)
    const tally: Record<string, { c: number; near: number }> = {}; let all = 0
    for (let sx = 0.025; sx < 1; sx += 0.05) for (let sy = 0.525; sy < 1; sy += 0.05) {
      all++
      const d = unit(add(add(f, mul(r, (sx - 0.5) * 2 * t * (16 / 9))), mul(u, (0.5 - sy) * 2 * t)))
      for (let s = 0.02; s < 5; s += 0.02) { const p = add(v.eye, mul(d, s)); if (p[2] < G2) break; const hit = STREET.find((th) => th.kind === 'solid' && th.has(p)); if (hit) { const q = (tally[hit.id] ??= { c: 0, near: 9 }); q.c++; q.near = Math.min(q.near, s); break } }
    }
    const bl = take.ballAt(n), s = seen(v, [bl.x, bl.y, bl.z + 0.5])
    console.log(n, 'lens', placed(v).slice(0, 3).map((x) => x.toFixed(2)).join(','), 'he', s.ball.toFixed(3), 'at', s.x.toFixed(2), s.y.toFixed(2), '| lower half, of', all, 'rays:', Object.entries(tally).filter(([, q]) => q.near < 2.5).map(([id, q]) => `${id.replace('street.', '')} ${q.c} (nearest ${q.near.toFixed(2)})`).join('; '))
  }
}
if (mode === 'seg') {
  const lift = Number(process.argv[3] ?? 0)
  const lay: Far = JSON.parse(JSON.stringify(LAYS.B)); if (lift) lay.places[1]![2] = lift
  for (let n = 438; n <= 443; n++) {
    const v = view(n, lay)
    const tally: Record<string, { c: number; near: number }> = {}; let all = 0, clear = 0
    for (let x = 2; x <= 16; x += 0.25) for (let y = -2; y <= 18; y += 0.25) {
      const p: V3 = [x, Y2 + y, G2 + 0.02], q = seen(v, p); if (!q.ahead || q.x < 0 || q.x > 0.55 || q.y < 0.6 || q.y > 1) continue
      all++
      const d = sub(p, v.eye), L = Math.hypot(d[0], d[1], d[2]); let got = false
      for (let s = 0.03; s < L - 0.05; s += 0.03) { const w = add(v.eye, mul(d, s / L)); const hit = STREET.find((th) => (process.argv[4] ? true : th.kind === 'solid') && th.has(w)); if (hit) { const z = (tally[hit.id] ??= { c: 0, near: 99 }); z.c++; z.near = Math.min(z.near, s); got = true; break } }
      if (!got) clear++
    }
    const bl = take.ballAt(n), s = seen(v, [bl.x, bl.y, bl.z + 0.5])
    console.log(n, 'lens', placed(v).slice(0, 3).map((x) => x.toFixed(2)).join(','), 'he', s.ball.toFixed(3), 'at', s.x.toFixed(2), s.y.toFixed(2), '| floor points in the lower left:', all, 'clear', clear, '|', Object.entries(tally).map(([id, z]) => `${id.replace('street.', '')} ${z.c} (${z.near.toFixed(2)} off)`).join('; '))
  }
}
if (mode === 'chute') {
  for (const lift of [0, 1.3, 1.6, 2.0]) {
    const lay: Far = JSON.parse(JSON.stringify(LAYS.B)); if (lift) lay.places[1]![2] = lift
    const out: string[] = []
    for (let n = 438; n <= 443; n++) {
      const v = view(n, lay); let inside = 0, all = 0, top = 9, left = 9, right = -9
      for (let x = 9.4; x <= 10.61; x += 0.1) for (let y = 11.05; y <= 12.46; y += 0.05) for (const z of [0, 0.3]) { all++; const q = seen(v, [x, Y2 + y, G2 + z]); if (q.ahead && q.x >= 0 && q.x <= 1 && q.y >= 0 && q.y <= 1) { inside++; top = Math.min(top, q.y); left = Math.min(left, q.x); right = Math.max(right, q.x) } }
      const bl = take.ballAt(n), s = seen(v, [bl.x, bl.y, bl.z + 0.5])
      out.push(`${n}: lens ${placed(v).slice(0, 3).map((x) => x.toFixed(2)).join(',')} chute in the picture ${inside ? `${Math.round((100 * inside) / all)}% of it, from ${top.toFixed(2)} down, ${left.toFixed(2)} to ${right.toFixed(2)} across` : 'NONE'}; he ${s.ball.toFixed(3)} at ${s.x.toFixed(2)},${s.y.toFixed(2)}`)
    }
    console.log('B, the lens on the wall\'s frame', lift || 0.941, 'up:\n ' + out.join('\n '))
  }
}
if (mode === 'glass') {
  const [b, c0, amp] = process.argv.slice(3, 6).map(Number) as [number, number, number]
  const f = (d: number[]): number => c0 + (amp * d.reduce((s, x) => s + (1 - Math.exp(-x / b)), 0)) / Math.max(1, d.length)
  const vg = (n: number, lay: Far, e: number): View => { const v = view(n, lay, e); const bl = take.ballAt(n); const s = seen(v, [bl.x, bl.y, bl.z + 0.5]); if (s.ball >= 0.212) return v; const t = Math.tan((v.fov * Math.PI) / 360) * (s.ball / 0.212); return { ...v, fov: (Math.atan(t) * 360) / Math.PI } }
  for (const name of ['side', 'B']) for (const e of [0.8, 0.6, 0.4, 0.2, 0]) {
    const lay = LAYS[name]!
    const st: number[] = []; for (let n = 430; n <= 450; n++) st.push(f(shifts(vg(n, lay, e), vg(n + 6, lay, e))))
    let least = 9, out = 0, fmin = 99, mt = 0
    for (let n = 429; n <= 455; n++) { const v = vg(n, lay, e), bl = take.ballAt(n), s = seen(v, [bl.x, bl.y, bl.z + 0.5]); least = Math.min(least, s.ball); fmin = Math.min(fmin, v.fov); if (s.x < 0.1 || s.x > 0.9 || s.y < 0.12 || s.y > 0.9) out++ }
    console.log(name, 'ease', e.toFixed(1), 'glass following: steps', st.map((x) => x.toFixed(0)).join(' '), '| least', Math.min(...st).toFixed(1), 'most', Math.max(...st).toFixed(1), 'over 40:', st.filter((x) => x > 40).length, 'in 25 to 40:', st.filter((x) => x >= 25 && x <= 40).length, '| his least size', least.toFixed(3), 'narrowest glass', fmin.toFixed(1), 'frames he is near an edge', out)
  }
}
if (mode === 'lift') {
  for (const L of [1.3, 1.6]) {
    const lay: Far = JSON.parse(JSON.stringify(LAYS.B)); lay.places[1]![2] = L
    const yAt = (dn: number): number => { lay.places[1]![4] = dn; const bl = take.ballAt(439); return seen(view(439, lay), [bl.x, bl.y, bl.z + 0.5]).y }
    let lo = -20, hi = 5 // looking further down puts him higher in the picture (smaller y)
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (yAt(m) > 0.44) hi = m; else lo = m }
    lay.places[1]![4] = +((lo + hi) / 2).toFixed(3)
    const out: string[] = []; let mt = 0
    for (let n = 436; n <= 444; n++) { const v = view(n, lay), bl = take.ballAt(n), s = seen(v, [bl.x, bl.y, bl.z + 0.5]); const p0 = placed(view(n - 1, lay)), p1 = placed(v); const tu = Math.hypot((p1[3]! - p0[3]!) * Math.cos((p0[4]! * Math.PI) / 180), p1[4]! - p0[4]!); mt = Math.max(mt, tu); out.push(`${n}: lens ${p1.slice(0, 3).map((x) => x.toFixed(2)).join(',')} down ${p1[4]!.toFixed(1)}; he ${s.ball.toFixed(3)} at ${s.x.toFixed(2)},${s.y.toFixed(2)}; turn ${tu.toFixed(2)}`) }
    console.log('B lifted to', L, 'place on the wall:', JSON.stringify(lay.places[1]), '\n ' + out.join('\n '))
  }
}
if (mode === 'turn') {
  const base: Far = JSON.parse(JSON.stringify(LAYS.B)); base.places[1]![2] = 1.3; base.places[1]![4] = -5.577
  const ev = (lay: Far) => {
    let mt = 0, least = 9, rods = 0, edge = 0, minMove = 9; const rows: string[] = []; let ps: any = null
    for (let n = 429; n <= 456; n++) {
      const v = view(n, lay), bl = take.ballAt(n), b: V3 = [bl.x, bl.y, bl.z + 0.5], s = seen(v, b)
      const p0 = placed(view(n - 1, lay)), p1 = placed(v)
      const f0 = unit(sub(view(n - 1, lay).at, view(n - 1, lay).eye)), f1 = unit(sub(v.at, v.eye))
      const tu = (Math.acos(Math.min(1, f0[0] * f1[0] + f0[1] * f1[1] + f0[2] * f1[2])) * 180) / Math.PI
      const c = n < 456 ? cover(v.eye, b) : { solid: 0, wire: 0, by: [] as string[] }
      const mv = ps ? Math.hypot(((s.x - ps.x) * 16) / 9, s.y - ps.y) * 100 : 0
      if (n < 456) { mt = Math.max(mt, tu); least = Math.min(least, s.ball); if (c.wire + c.solid > 0) rods++; if (s.x < 0.2 || s.x > 0.85 || s.y < 0.12 + s.ball / 2 || s.y > 0.85) edge++; if (ps && n > 430) minMove = Math.min(minMove, mv) }
      rows.push(`${n}: he ${s.x.toFixed(2)},${s.y.toFixed(2)} size ${s.ball.toFixed(3)} moved ${mv.toFixed(1)} turn ${tu.toFixed(2)} lens ${p1.slice(0, 3).map((x) => x.toFixed(2)).join(',')} went ${Math.hypot(p1[0]! - p0[0]!, p1[1]! - p0[1]!, p1[2]! - p0[2]!).toFixed(2)}${c.wire + c.solid ? ' OVER HIM ' + c.by.join(',') : ''}`)
      ps = s
    }
    return { mt, least, rods, edge, minMove, rows }
  }
  const b0 = ev(base); console.log('B lifted to 1.3 as drawn: turn most', b0.mt.toFixed(2), 'least size', b0.least.toFixed(3), 'frames with a thing over him', b0.rods, 'near an edge', b0.edge, 'least move', b0.minMove.toFixed(1)); console.log(' ' + b0.rows.join('\n '))
  // search: the looks on the wall's frame and at the third place, the third place itself a little, and when the third and fourth places fall
  let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  const pen = (r: ReturnType<typeof ev>) => Math.max(0, r.mt - 2.4) * 50 + Math.max(0, 0.205 - r.least) * 2000 + r.rods * 5 + r.edge * 3 + Math.max(0, 1.5 - r.minMove) * 2
  let best = base, bp = pen(b0), br = b0
  for (let it = 0; it < 6000; it++) {
    const c: Far = JSON.parse(JSON.stringify(best)); const sc = it < 3000 ? 1 : 0.3
    const k = Math.floor(rnd() * 8)
    if (k === 0) c.places[1]![3] += (rnd() - 0.5) * 4 * sc
    if (k === 1) c.places[2]![3] += (rnd() - 0.5) * 4 * sc
    if (k === 2) c.places[2]![4] += (rnd() - 0.5) * 3 * sc
    if (k === 3) c.at[1] = Math.min(0.6, Math.max(0.25, c.at[1]! + (rnd() - 0.5) * 0.1 * sc))
    if (k === 4) c.places[0]![3] += (rnd() - 0.5) * 3 * sc
    if (k === 5) c.places[3]![3] += (rnd() - 0.5) * 3 * sc
    if (k === 6) c.places[1]![4] += (rnd() - 0.5) * 2 * sc
    if (k === 7) c.at[2] = Math.min(0.9, Math.max(c.at[1]! + 0.15, c.at[2]! + (rnd() - 0.5) * 0.1 * sc))
    const r = ev(c), p = pen(r) + 0.02 * (Math.abs(c.places[1]![3]! - base.places[1]![3]!) + Math.abs(c.places[2]![3]! - base.places[2]![3]!))
    if (p < bp) { bp = p; best = c; br = r }
  }
  console.log('\nMENDED: turn most', br.mt.toFixed(2), 'least size', br.least.toFixed(3), 'frames with a thing over him', br.rods, 'near an edge', br.edge, 'least move', br.minMove.toFixed(1), JSON.stringify(best)); console.log(' ' + br.rows.join('\n '))
  writeFileSync('/tmp/T124_B13t.json', JSON.stringify(best))
}
