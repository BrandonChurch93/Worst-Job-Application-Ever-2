import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
const mark = "const trySign = (psi) => {"
if (!s.includes(mark)) throw new Error('mark')
s = s.replace(mark, `
{
const t0 = Date.now()
const wr = L.railOf('highway').points
const wz = (x, y) => { let best = null; for (let i = 0; i + 1 < wr.length; i++) { const a = wr[i], b = wr[i + 1]; const dx = b[0] - a[0], dy = b[1] - a[1]; const u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); if (u < 0 || u > 1) continue; const d = (x - a[0] - dx * u) * dy - (y - a[1] - dy * u) * dx; const z = a[2] + u * (b[2] - a[2]) - zStreet; if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, z, x: a[0] + dx * u } } return best }
const low = (p, v, T) => { let m = 9; let prev = null; for (let i = 0; i <= 80; i++) { const t = (T * i) / 80; const x = p[0] + v[0] * t, y = p[1] + v[1] * t + 0.5 * g * t * t; const w = wz(x, y); if (w && prev && w.d * prev.d < 0 && Math.abs(w.d) < 0.5 && Math.abs(prev.d) < 0.5) m = Math.min(m, w.z); prev = w } return m }
const fLv = unit(sub(slL.c, slL.a))
const nL = [fLv[1], -fLv[0]]
say('SL', JSON.stringify(slL), 'nL', nL.map(f3).join(','), 'pClick', pClick.map(f3).join(','))
say('WIRE', JSON.stringify(wr.map((q) => q.map((c) => +c.toFixed(3)))), 'zStreet', zStreet)
say('THINGS', L.table.models.filter((m) => m.tier === 2).map((m) => m.id + (m.solid ? ' ' + JSON.stringify(L.solids(m).map((q) => q.map((c) => +c.toFixed(2)))) : ' soft')).join(' | '))
say('SEGS', L.table.segs.filter((m) => m.tier === 2).map((m) => m.id + ' ' + JSON.stringify([m.a, m.b])).join(' | '))
say('POSTS', L.table.posts.filter((m) => m.tier === 2).map((m) => m.id + ' ' + JSON.stringify(m.c) + ' ' + m.r).join(' | '))
say('BUMP', L.table.bumpers.filter((m) => m.tier === 2).map((m) => m.id + ' ' + JSON.stringify(m.c) + ' ' + m.r).join(' | '), 'TARG', L.table.targets.filter((m) => m.tier === 2).map((m) => m.id + ' ' + m.kind + ' ' + JSON.stringify(m.box)).join(' | '))

const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u) }
const boxD = (p, b) => Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[1] - b[3]))
const tb = L.table
const nearest = (p, v, T, skip) => { let best = { d: 9, id: '' }; for (let i = 3; i <= 77; i++) { const t = (T * i) / 80; const q = [p[0] + v[0] * t, p[1] + v[1] * t + 0.5 * g * t * t]; const see = (id, d) => { if (!skip.includes(id) && d - R < best.d) best = { d: d - R, id, at: q.map(f3).join(','), fr: f3(t * fps) } }
  for (const s of tb.segs) if (s.tier === 2) { const o = tb.openings.find((o) => segD(o.a, s.a, s.b) < 0.01 && segD(o.b, s.a, s.b) < 0.01); if (!o) see(s.id, segD(q, s.a, s.b)); else { see(s.id, Math.min(segD(q, s.a, o.a), segD(q, o.b, s.b), segD(q, s.a, o.b), segD(q, o.a, s.b))) } }
  for (const s of tb.posts) if (s.tier === 2) see(s.id, Math.hypot(q[0] - s.c[0], q[1] - s.c[1]) - s.r)
  for (const m of tb.models) if (m.tier === 2 && m.solid) for (const b of L.solids(m)) see(m.id, boxD(q, b))
  for (const m of tb.targets) if (m.tier === 2 && m.kind !== 'spinner') see(m.id, boxD(q, m.box))
  for (const s of tb.slings) if (s.tier === 2) see(s.id, Math.min(segD(q, s.a, s.c), segD(q, s.a, s.b), segD(q, s.b, s.c)))
} return best }
say('OPEN', JSON.stringify(tb.openings.filter((o) => Math.abs(o.a[1] - 38.05) < 0.1)))
for (const u1 of [0.5, 0.6]) {
  const p1 = add(add(slL.a, sub(slL.c, slL.a), u1), nL, R)
  const vB = roll(pClick, p1, P.full).v0
  const hB = S.fly(pClick, vB, 2, tClick, 1, S.thing(2, flipS.id))
  if (!hB || hB.th.id !== slL.id) continue
  const front = (a1) => {
    const c = Math.cos(a1 / deg), sn = Math.sin(a1 / deg)
    const d = [hB.n[0] * c - hB.n[1] * sn, hB.n[0] * sn + hB.n[1] * c]
    const v1 = [d[0] * P.full * P.bankSpeed, d[1] * P.full * P.bankSpeed]
    const hT = S.fly(hB.p, v1, 2, tClick + hB.T, 2, hB.th)
    if (!hT || !hT.th.id.endsWith('top')) return null
    const v2 = turned(hT)
    const hS = S.fly(hT.p, v2, 2, tClick + hB.T + hT.T, 2, hT.th)
    if (!hS || hS.th.id !== P.signOn || Math.abs(hS.n[0]) < 0.999) return null
    return { a1, v1, hT, v2, hS }
  }
  const back = (f, sp) => {
    const b = turned(f.hS)
    const vBack = [(b[0] / len(b)) * P.full * sp, (b[1] / len(b)) * P.full * sp]
    const home = S.fly(f.hS.p, vBack, 2, 0, 2, f.hS.th)
    if (!home || home.th.id !== slR.id) return null
    return { vBack, home, share: dot(sub(home.p, faceR(0)), fR) / len(sub(slR.c, slR.a)) }
  }
  const fronts = []
  for (let a1 = -36; a1 <= -16; a1 += 0.1) { const f = front(a1); if (f) fronts.push(f) }
  if (fronts.length) { const a = fronts[0].a1 - 0.1, b = fronts[fronts.length - 1].a1 + 0.1; fronts.length = 0; for (let a1 = a; a1 <= b; a1 += 0.004) { const f = front(a1); if (f) fronts.push(f) } }
  say('U', u1, 'fronts', fronts.length, fronts.length ? f3(fronts[0].a1) + ' to ' + f3(fronts[fronts.length - 1].a1) : '')
  const solve = (sp) => {
    let prev = null
    for (const f of fronts) { const b = back(f, sp); const cur = b ? { f, b } : null; if (prev && cur && (prev.b.share - P.kickBackAt) * (cur.b.share - P.kickBackAt) <= 0 && Math.abs(prev.f.a1 - cur.f.a1) < 0.006) {
      let lo = prev.f.a1, hi = cur.f.a1, slo = prev.b.share - P.kickBackAt, out = cur
      for (let k = 0; k < 28; k++) { const mid = (lo + hi) / 2; const fm = front(mid); const bm = fm && back(fm, sp); if (!bm) break; out = { f: fm, b: bm }; if ((bm.share - P.kickBackAt) * slo <= 0) hi = mid; else { lo = mid; slo = bm.share - P.kickBackAt } }
      return out }
      prev = cur }
    return null
  }
  let last = null
  const want = 19.207
  let got = null
  for (const f of fronts.filter((_, i) => i % 40 === 0)) say('  front a1', f.a1.toFixed(3), 'top', f.hT.p.map(f3).join(','), 'sign up', f3(signCorner[1] - f.hS.p[1]))
  for (let sp = 0.60; sp <= 0.681; sp += 0.04) { const q = solve(sp); if (!q) { say('  sp', f3(sp), 'none'); last = null; continue } say('  sp', f3(sp), 'a1', f3(q.f.a1), 'top', q.f.hT.p.map(f3).join(','), 'sign up', f3(signCorner[1] - q.f.hS.p[1]), 'home fr', f3(q.b.home.T * fps), 'share', f3(q.b.share)); if (last && (last.q.b.home.T * fps - want) * (q.b.home.T * fps - want) <= 0) got = [last.sp, sp]; last = { sp, q } }
  if (got) {
    let [lo, hi] = got; let q = null
    for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; q = solve(mid); if (!q) break; if (q.b.home.T * fps > want) lo = mid; else hi = mid }
    if (q) {
      const sp = (lo + hi) / 2
      const f = q.f, b = q.b
      say('WAY u1', u1, 'left slingshot met at', hB.p.map(f3).join(','), 'frames after click1', f3(hB.T * fps), 'in off square', f3(angle(hB.v, [-hB.n[0], -hB.n[1]])), 'kick off square', f3(f.a1), 'speed', f3(len(f.v1)))
      say('   top met at', f.hT.p.map(f3).join(','), 'square', f.hT.n.map(f3).join(','), 'frames', f3(f.hT.T * fps), 'speed in', f3(len(f.hT.v)), 'wire', f3(low(hB.p, f.v1, f.hT.T)), 'nearest', JSON.stringify(nearest(hB.p, f.v1, f.hT.T, [slL.id, f.hT.th.id])))
      say('   sign met at', f.hS.p.map(f3).join(','), 'up from the foot corner', f3(signCorner[1] - f.hS.p[1]), 'frames', f3(f.hS.T * fps), 'speed in', f3(len(f.hS.v)), 'wire', f3(low(f.hT.p, f.v2, f.hS.T)), 'nearest', JSON.stringify(nearest(f.hT.p, f.v2, f.hS.T, [f.hT.th.id, P.signOn])))
      say('   sign speed share', sp.toFixed(5), 'out', f3(len(b.vBack)), 'home', b.home.p.map((c) => c.toFixed(4)).join(','), 'frames', f3(b.home.T * fps), 'share', b.share.toFixed(4), 'speed in', f3(len(b.home.v)), 'wire', f3(low(f.hS.p, b.vBack, b.home.T)), 'nearest', JSON.stringify(nearest(f.hS.p, b.vBack, b.home.T, [P.signOn, slR.id])))
      say('   frames click1 to kickBack', f3((hB.T + f.hT.T + f.hS.T + b.home.T) * fps), 'kick to the mouth off the right square', f3(angle(sub([5.05, 42.05], b.home.p), b.home.n)), 'flipper track at the slingshot', f3(S.thing ? 0 : 0))
    }
  }
}
say('ms', Date.now() - t0)
}
await server.close()
process.exit(0)
` + mark)
s = s.replace("from './pinball-sim.mjs'", "from '../../pipeline/change002/pinball-sim.mjs'").replace("from './pinball-take-span5.mjs'", "from '../../pipeline/change002/pinball-take-span5.mjs'").replace("const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "const root = path.resolve('.')")
writeFileSync('out/ps/k22-run.mjs', s)
