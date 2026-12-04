import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
s = s.replace("const tEnd = tKickBack\n", `
const mouthP = [(mouth.a[0] + mouth.b[0]) / 2, mouth.a[1] + R]
const posAt = (p, v, t) => [p[0] + v[0] * t, p[1] + v[1] * t + 0.5 * g * t * t]
const velAt = (v, t) => [v[0], v[1] + g * t]
const steelLines = []
for (let phi = -10; phi <= 40; phi += 2.5) for (const sp of [6, 8, 10, 12, 14, 16, 20]) {
  const u0 = [Math.cos(phi / deg) * sp, Math.sin(phi / deg) * sp]
  const h = S.fly(mouthP, u0, 2, 0, 3, null)
  if (!h) continue
  const foot = hw.points[0]
  let nearFoot = 9
  for (let t = 0; t < h.T; t += 1 / 240) nearFoot = Math.min(nearFoot, len(sub(posAt(mouthP, u0, t), foot)))
  if (process.env.LINES) say('steel', phi, sp, h.th.id, h.p.map(f3).join(','), 'frames', f3(h.T * fps), 'nearest the wire foot', f3(nearFoot))
  if (h.th.id === flipS.id) steelLines.push({ phi, sp, u0, T: h.T, end: h.p, nearFoot })
}
say('steel lines onto the right flipper', steelLines.length)
const K = sg.home
const run = (line, th, T0, d, vk, log) => {
  let p = K.p, v = [Math.cos(th / deg) * vk, Math.sin(th / deg) * vk], t = 0, skip = K.th
  const hits = []
  const used = new Set()
  for (let step = 0; step < 8; step++) {
    const solid = S.fly(p, v, 2, tKickBack + t, 1.2, skip)
    const lim = solid ? solid.T : 1.2
    let best = null
    for (let i = 0; i < 3; i++) {
      if (used.has(i)) continue
      const ts = t - (T0 + i * d)
      const lo = Math.max(0, -ts), hi = Math.min(lim, line.T - ts)
      if (hi <= lo) continue
      const sp0 = posAt(mouthP, line.u0, ts + lo), sv0 = velAt(line.u0, ts + lo)
      const hp0 = posAt(p, v, lo), hv0 = velAt(v, lo)
      const dp = sub(hp0, sp0), dv = sub(hv0, sv0)
      const A = dot(dv, dv), B = 2 * dot(dp, dv), C = dot(dp, dp) - 4 * R * R
      if (C < 0) { if (!best || lo < best.T) best = { T: lo, i, bad: true }; continue }
      const D = B * B - 4 * A * C
      if (D < 0 || B >= 0) continue
      const tau = (-B - Math.sqrt(D)) / (2 * A)
      if (tau < 0 || lo + tau > hi) continue
      if (!best || lo + tau < best.T) best = { T: lo + tau, i }
    }
    if (best && best.bad) return { hits, fail: 'inside steel ' + best.i }
    if (best) {
      const hp = posAt(p, v, best.T), hv = velAt(v, best.T)
      const ts = t + best.T - (T0 + best.i * d)
      const sp1 = posAt(mouthP, line.u0, ts), sv = velAt(line.u0, ts)
      const n = unit(sub(hp, sp1))
      const rel = sub(hv, sv)
      const v2 = add(hv, n, -2 * dot(rel, n))
      hits.push({ i: best.i, t: t + best.T, p: hp, v0: hv, v1: v2, n, on: angle(rel, [-n[0], -n[1]]), sv })
      used.add(best.i)
      p = hp; v = v2; t += best.T; skip = null
      continue
    }
    if (!solid) return { hits, fail: 'nothing' }
    return { hits, end: solid, tEnd: t + solid.T, pFrom: p, vFrom: v, tFrom: t }
  }
  return { hits, fail: 'too many' }
}
let found = 0
const outRows = []
for (const line of steelLines) for (let th = -200; th <= -100; th += 4) for (let T0 = -6; T0 <= 14; T0 += 2) for (const d of [6, 8]) for (const vk of [0.7]) {
  const r = run(line, th, T0 / fps, d / fps, P.full * vk)
  if (r.hits.length !== 3 || r.fail) continue
  if (r.hits.map((h) => h.i).join('') !== '012') continue
  if (!r.end || r.end.th.id !== flipS.id) continue
  if (!(r.hits[0].v1[1] > 0 && r.hits[1].v1[1] > 0)) continue
  if (r.hits[2].on > 30) continue
  const spd = r.hits.map((h) => len(h.v1))
  if (Math.max(...spd) > P.full) continue
  found++
  outRows.push([line.phi, line.sp, th, T0, d, r.hits.map((h) => f3(h.t * fps) + '@' + h.p.map(f3).join(',') + ' on ' + f3(h.on) + ' v ' + f3(len(h.v0)) + '>' + f3(len(h.v1))).join(' | '), 'flipper', f3(r.tEnd * fps), r.end.p.map(f3).join(','), 'foot', f3(line.nearFoot)].join(' '))
}
say('found', found)
for (const r of outRows.slice(0, 60)) say(r)
process.exit(0)
const tEnd = tKickBack
`)
s = s.replace(/from '\.\/pinball-sim\.mjs'/, "from '../../pipeline/change002/pinball-sim.mjs'").replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "path.resolve('.')").replace("writeFileSync(root + '/src/scenes/pinball/take.json'", "if (0) writeFileSync(root + '/src/scenes/pinball/take.json'")
writeFileSync('out/ps/k12-run.mjs', s)
