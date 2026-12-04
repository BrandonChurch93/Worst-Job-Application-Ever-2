// SCRATCH, a find, laid in no take of the film (ruling T131 g). Round two of the steel balls, the first question only: does the clap exist on the
// table as it stands? He comes down from the Street's top wall as round one leaves him; the first steel ball lies on the left Street flipper and is
// batted up; the second leaves the firehouse's mouth as the first did; both are to touch him at one moment. Read here: for every moment of his way
// down, every place of the first ball along the flipper, every way of the bat within the flipper's swing and several paces of the bat, whether
// both balls can touch him at once, what the blow of three does to him by the take's own weight and give, and what he meets after it.
import { createServer } from 'vite'
const root = '/home/user/workspace/film'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const { makeSim } = await import(root + '/pipeline/change002/pinball-sim.mjs')
const a = Object.fromEntries(process.argv.slice(2).map((x) => x.split('=')))
const num = (k, d) => (a[k] === undefined ? d : Number(a[k]))
const g = 8, R = 0.5, fps = 60, full = 36, W = 12, E = 0.5, deg = 180 / Math.PI
const S = makeSim(L, g, R, fps, () => L.FLIP.rest)
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]]
const add = (p, d, k = 1) => [p[0] + d[0] * k, p[1] + d[1] * k]
const dot = (p, q) => p[0] * q[0] + p[1] * q[1]
const len = (p) => Math.hypot(p[0], p[1])
const unit = (p) => { const k = len(p); return [p[0] / k, p[1] / k] }
const flown = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
const sped = (v, u) => [v[0], v[1] + g * u]
const f3 = (x) => Math.round(x * 1000) / 1000
// his way down from the top wall: the left Street slingshot kicks him up from the place where round one of the eighth lay has him (read from that
// take), at the plan's pace and at every aim tried here; he strikes the top wall and comes down
const kickP = [7.308517, 44.25392]
const slL = L.table.slings.find((x) => x.id === 'street.sling.left')
const fLd = unit(sub(slL.c, slL.a))
const sq = [fLd[1], -fLd[0]]
const mouthP = [5.05, 42.05]
const u0 = [Math.cos(num('aim', 18) / deg) * num('speed', 8), Math.sin(num('aim', 18) / deg) * num('speed', 8)]
const side = a.side === 'right' ? -1 : 1
const fl = L.table.flippers.find((x) => x.id === (side > 0 ? 'street.flipper.left' : 'street.flipper.right'))
const ar = L.FLIP.rest / deg
const d = [side * Math.cos(ar), Math.sin(ar)]
const n = [side * Math.sin(ar), -Math.cos(ar)]
const onFlipper = (s) => add(add(fl.pivot, d, s), n, R + L.FLIP.radius + ((L.FLIP.tip - L.FLIP.radius) * s) / L.FLIP_REACH)
console.log('the left slingshot\'s square', sq.map(f3), '| the serving flipper', fl.id, 'pivot', fl.pivot.map(f3), 'reach', f3(L.FLIP_REACH), 'the ball lies between', onFlipper(0.6).map(f3), 'and', onFlipper(L.FLIP_REACH).map(f3))
// the first moment u at which a ball flying from q with v is one ball from the place h, coming nearer
const reach = (q, v, h, most) => {
  let was = len(sub(q, h))
  for (let u = 1 / 240; u < most; u += 1 / 240) {
    const now = len(sub(flown(q, v, u), h))
    if (was > 1 && now <= 1) { let lo = u - 1 / 240, hi = u; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (len(sub(flown(q, v, m), h)) > 1) lo = m; else hi = m } return hi }
    was = now
  }
  return null
}
const touch = (pa, va, pb, vb) => {
  const dp = sub(pa, pb), dv = sub(va, vb)
  const A = dot(dv, dv), B = 2 * dot(dp, dv), D = B * B - 4 * A * (dot(dp, dp) - 1)
  if (D < 0 || B >= 0 || A === 0) return null
  const T = (-B - Math.sqrt(D)) / (2 * A)
  return T > 1e-7 ? T : null
}
const bars = {}
const bar = (k) => { bars[k] = (bars[k] ?? 0) + 1 }
const rows = []
for (let aim = num('aimFrom', -100); aim <= num('aimTo', -66); aim += num('aimStep', 2)) for (const kpart of (a.kparts ?? '0.8').split(',').map(Number)) {
const vUp = [Math.cos(aim / deg) * kpart * full, Math.sin(aim / deg) * kpart * full]
const off = Math.acos(Math.abs(dot(unit(vUp), sq))) * deg
const hT = S.fly(kickP, vUp, 2, 0, 2, S.thing(2, 'street.sling.left'))
if (!hT || hT.th.id !== 'street.top' || Math.abs(hT.n[0]) > 1e-6) { bar('kicked up he does not strike the top wall square: ' + (hT ? hT.th.id : 'nothing')); continue }
if (off > 80) { bar('the kick up lies outside the slingshot\'s cone'); continue }
const top = { p: hT.p, v: [hT.v[0], -hT.v[1]] }
const landT = S.fly(top.p, top.v, 2, 0, 3, hT.th) ?? { T: 0.5, th: { id: 'nothing' } }
for (let tc = 6 / fps; tc < landT.T - 2 / fps; tc += 0.5 / fps) {
  const h = flown(top.p, top.v, tc)
  const vh = sped(top.v, tc)
  // the second ball: where on its road from the mouth it is one ball from him
  const w = reach(mouthP, u0, h, 2)
  if (w === null) { bar('the second ball\'s road does not come within a ball of him'); continue }
  if (w * fps < 12) { bar('the second ball out under 12 frames'); continue }
  const s2 = flown(mouthP, u0, w)
  const v2 = sped(u0, w)
  const n2 = unit(sub(s2, h))
  const c2 = dot(sub(vh, v2), n2)
  if (c2 <= 0) { bar('he and the second ball are not closing'); continue }
  for (const part of [0.4, 0.5, 0.6, 0.7, 0.8]) for (let s = 0.6; s <= L.FLIP_REACH + 1e-9; s += 0.15) for (let phi = -25; phi <= 25; phi += 2.5) {
    const q1 = onFlipper(s)
    const v10 = [Math.sin(phi / deg) * part * full, -Math.cos(phi / deg) * part * full]
    const u = reach(q1, v10, h, 0.6)
    if (u === null) { bar('the first ball batted does not reach him'); continue }
    const s1 = flown(q1, v10, u)
    const v1 = sped(v10, u)
    const n1 = unit(sub(s1, h))
    const c1 = dot(sub(vh, v1), n1)
    if (c1 <= 0) { bar('he and the first ball are not closing'); continue }
    if (len(sub(s1, s2)) < 1) { bar('the two steel balls lie in one another at the clap'); continue }
    // no earlier touch: he and each ball more than a ball apart on the way
    let early = false
    for (let b = 1 / 240; b < Math.min(u, tc) - 1 / 240; b += 1 / 240) if (len(sub(flown(q1, v10, u - b), flown(top.p, top.v, tc - b))) < 1 - 1e-6 || len(sub(flown(q1, v10, u - b), flown(mouthP, u0, w - b))) < 1 - 1e-6) { early = true; break }
    if (early) { bar('a touch before the clap'); continue }
    const k = dot(n1, n2)
    const m = 1 + 1 / W
    const det = m * m - k * k
    const J1 = ((1 + E) * (c1 * m - c2 * k)) / det
    const J2 = ((1 + E) * (c2 * m - c1 * k)) / det
    if (J1 <= 0 || J2 <= 0) { bar('one of the two balls does not press him'); continue }
    const out = add(add(vh, n1, -J1), n2, -J2)
    const o1 = add(v1, n1, J1 / W)
    const o2 = add(v2, n2, J2 / W)
    const pace = len(out)
    if (pace < full / 2) { bar('he leaves the clap under half pace'); continue }
    if (pace <= len(vh)) { bar('he leaves the clap no faster than he came'); continue }
    const next = S.fly(h, out, 2, tc, 3, null)
    const row = { aim, kpart, off: f3(off), topAt: top.p.map(f3), upFrames: f3(hT.T * fps), tc: f3(tc * fps), h: h.map(f3), came: f3(len(vh)), part, s: f3(s), phi, u: f3(u * fps), w: f3(w * fps), between: f3(Math.acos(k) * deg), pace: f3(pace), out: out.map(f3), meets: next ? next.th.id : 'nothing', after: next ? f3(next.T * fps) : 0, o1: o1.map(f3), o2: o2.map(f3) }
    if (pace > full) { bar('he leaves the clap over full pace'); continue }
    if (!next || next.th.id !== 'street.top') { bar('after the clap he meets ' + (next ? next.th.id : 'nothing')); continue }
    if (next.T * fps < 6) { bar('the top wall under 6 frames after the clap'); continue }
    const down = [next.v[0], -next.v[1]]
    const fall = S.fly(next.p, down, 2, tc + next.T, 3, next.th)
    row.top2 = next.p.map(f3)
    row.lands = fall ? fall.th.id : 'nothing'
    row.landAt = fall ? fall.p.map(f3) : []
    row.landFrames = fall ? f3(fall.T * fps) : 0
    const cr = touch(s1, o1, s2, o2)
    row.crack = cr === null ? null : f3(cr * fps)
    row.crackAt = cr === null ? [] : [flown(s1, o1, cr), flown(s2, o2, cr)].map((q) => q.map(f3))
    row.serve = f3((tc - u) * fps)
    row.bang = f3((tc - w) * fps)
    // he and the two balls after the clap, until he lands (the balls flying on freely, their own later blows not reckoned)
    let gap = 9
    const end = next.T + (fall ? fall.T : 0)
    for (let b = 2 / fps; b < end; b += 1 / 240) {
      const hp = b < next.T ? flown(h, out, b) : flown(next.p, down, b - next.T)
      gap = Math.min(gap, len(sub(hp, flown(s1, o1, b))), len(sub(hp, flown(s2, o2, b))))
    }
    row.gap = f3(gap)
    rows.push(row)
  }
}
}
console.log('what bars, by count:', bars)
const by = {}
for (const r of rows) by[r.lands] = (by[r.lands] ?? 0) + 1
const good = rows.filter((r) => r.lands === 'street.flipper.right' && r.gap >= 1 && r.crack !== null)
console.log('claps at or under full pace after which he strikes the top wall:', rows.length, '| where he then lands:', by, '| of those on the right flipper, clear of both balls, the two balls cracking into each other after:', good.length)
const show = good.sort((x, y) => x.crack - y.crack || y.pace - x.pace)
for (const r of show.slice(0, num('show', 14))) console.log(JSON.stringify(r))
await server.close()
