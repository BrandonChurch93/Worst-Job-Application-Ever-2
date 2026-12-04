// scratch, a find, nothing laid (ruling T131 em): the door's new end on Corporate, flown flat by the take's own flight law from the layout.
// Part 1: thrown down the carpet as now, the right flipper bats him up no slower than he came. Part 2: thrown harder onto the left flipper, lower.
// Part 3: the door lets him go inward onto HQ's front at its doors. Part 4: the doors' kicker throws him straight down, a wing of the door strikes
// him in passing, a dead flipper, the drain. Each part prints what it finds; the numbers tried are the lists at the head of each part.
import { L, makeSim, plan, done, f3, sub, add, dot, len, unit, deg, root1 } from './base.mjs'
const Q = plan('take-plan-span5-pipe.json'), P = plan('take-plan-eleventh.json')
const g = P.slope, fps = P.fps, full = P.full, R = 0.5
const hold = L.table.holds.find((x) => x.id === 'corporate.revolving'), c = hold.c, r = hold.r, sense = 1
const doors = L.table.holds.find((x) => x.id === 'corporate.doors')
const head = L.railOf('chute.corporate').points[0].slice(0, 2)
const flipR = L.table.flippers.find((x) => x.id === 'corporate.flipper.right'), flipL = L.table.flippers.find((x) => x.id === 'corporate.flipper.left')
const rest = L.FLIP.rest, up = L.FLIP.up
const sim = (aL, aR) => makeSim(L, g, R, fps, (i) => (i === flipL.index ? aL : i === flipR.index ? aR : rest))
const on = (th) => [c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)]
const tan = (th) => [-Math.sin(th) * sense, Math.cos(th) * sense]
const pos = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
const norm = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
const say = (...a) => console.log(...a)
// from a flipper's face to the door's circle: the time, the place, his way there
const toDoor = (F, w) => {
  const gap = (u) => len(sub(pos(F, w, u), c)) - r
  let u1 = 1 / (fps * 16)
  while (gap(u1) > 0) { u1 += 1 / (fps * 16); if (u1 > 1) return null }
  const T = root1(gap, u1 - 1 / (fps * 16), u1), C = pos(F, w, T), vC = [w[0], w[1] + g * T]
  const th = Math.atan2(C[1] - c[1], C[0] - c[0])
  return { T, C, vC, th, against: -dot(unit(vC), tan(th)) }
}
// one save: thrown along the circle at pace vOut from the angle th; the flipper `flip` stands at `at` degrees; he is batted at `pace` times his own
// pace at the flipper, `off` degrees off its square; whole frames from bat to catch are sought
const saveAt = (th, vOut, flip, at, paces, wholes) => {
  const X = on(th), v = [tan(th)[0] * vOut, tan(th)[1] * vOut]
  if (v[1] <= 0) return []
  const S = flip === flipR ? sim(rest, at) : sim(at, rest)
  const h = S.fly(X, v, 0, 0, 1, S.thing(0, hold.id) ?? null)
  if (!h || h.th.id !== flip.id) return []
  const vIn = len(h.v), out = []
  const Sup = flip === flipR ? sim(rest, up) : sim(up, rest)
  for (const k of paces) for (const whole of wholes) {
    const way = (off) => { const a = Math.atan2(h.n[1], h.n[0]) + off / deg; return toDoor(h.p, [Math.cos(a) * vIn * k, Math.sin(a) * vIn * k]) }
    let was = null
    for (let off = -80; off <= 80; off += 1) {
      const b = way(off), miss = b ? b.T * fps - whole : null
      if (was !== null && miss !== null && was * miss <= 0) {
        const o = root1((x) => { const q = way(x); return q ? q.T * fps - whole : 1 }, off - 1, off), B = way(o)
        const a = Math.atan2(h.n[1], h.n[0]) + o / deg, w = [Math.cos(a) * vIn * k, Math.sin(a) * vIn * k]
        const hit = S.fly(h.p, w, 0, 0, B.T - 1 / (fps * 8), h.th) || Sup.fly(h.p, w, 0, 0, B.T - 1 / (fps * 8), h.th)
        out.push({ th: f3(norm(th) * deg), vOut: f3(vOut), X: X.map(f3), at, down: f3(h.T * fps), F: h.p.map(f3), came: f3(vIn), k, up: f3(vIn * k), off: f3(o), frames: whole, catchAt: f3(norm(B.th) * deg), thC: B.th, against: f3(B.against), clean: !hit, meets: hit ? hit.th.id : null })
      }
      was = miss
    }
  }
  return out
}
const part = process.argv[2] ?? 'all'
// PART 1: the throw as now (aimed at the drain's head at full pace), the right flipper
let c1 = null
{
  const th0 = 2.590393
  const shot = (d) => { const th = th0 + d, X = on(th), v = [tan(th)[0] * full, tan(th)[1] * full]; if (v[1] <= 0) return null; const u = (-v[1] + Math.sqrt(v[1] * v[1] + 2 * g * (head[1] - X[1]))) / g; return { th, miss: X[0] + v[0] * u - head[0] } }
  let thA = null
  for (let d = 0.02; d < 2 * Math.PI; d += 0.01) { const a = shot(d - 0.01), b = shot(d); if (a && b && a.miss * b.miss <= 0) { thA = shot(root1((x) => shot(x)?.miss ?? 1, d - 0.01, d)).th; break } }
  const rows = []
  for (let at = -24; at <= 22; at += 2) rows.push(...saveAt(thA, full, flipR, at, [1, 1.05, 1.1], [4, 6]))
  const downAt = (at) => { const S = sim(rest, at), X = on(thA), h = S.fly(X, [tan(thA)[0] * full, tan(thA)[1] * full], 0, 0, 1, S.thing(0, hold.id) ?? null); return h && h.th.id === flipR.id ? h.T * fps : null }
  const at4 = root1((a) => (downAt(a) ?? 9) - 4, 0, 4)
  say('PART 1 the right flipper\'s degrees at which he is met 4 frames after the throw:', f3(at4), 'frames', f3(downAt(at4)))
  rows.push(...saveAt(thA, full, flipR, at4, [1], [4]))
  const good = rows.filter((x) => x.clean && x.against >= 0.3)
  say('PART 1 rows', rows.length, 'clean and head on', good.length, '| the flipper\'s degrees that hold a row:', [...new Set(good.map((x) => x.at))].join(' '), '| every degree tried that he meets the flipper at all:', [...new Set(rows.map((x) => x.at))].join(' '))
  for (const x of good.sort((a, b) => b.against - a.against).slice(0, 12)) say(' ', JSON.stringify({ ...x, thC: undefined }))
  c1 = good.filter((x) => x.k === 1 && x.frames === 4 && Math.abs(x.at - (process.env.AT1 ? Number(process.env.AT1) : at4)) < 1e-9).sort((a, b) => b.against - a.against)[0] ?? good[0]
  say('PART 1 taken on:', JSON.stringify({ ...c1, thC: undefined }))
}
// PART 2: thrown harder from further round, onto the left flipper near its tip
let c2 = null
if (c1) {
  const rows = []
  for (const kOut of [1.1, 1.15, 1.2, 1.275]) for (let d = 0.05; d < 2 * Math.PI; d += 0.02) for (let at = -24; at <= 24; at += 3) rows.push(...saveAt(c1.thC + d, kOut * full, flipL, at, [1], [4, 6]).map((x) => ({ ...x, kOut, round: f3(d * deg) })))
  const good = rows.filter((x) => x.clean && x.against >= 0.3)
  say('PART 2 rows', rows.length, 'clean and head on', good.length, 'of those lower on the page than save 1 and later after the throw', good.filter((x) => x.F[1] > c1.F[1] && x.down > c1.down).length)
  const best = good.filter((x) => x.F[1] > c1.F[1]).sort((a, b) => b.F[1] - a.F[1])
  const byAt = {}
  for (const x of good) byAt[x.at] = (byAt[x.at] ?? 0) + 1
  say('PART 2 clean rows by the left flipper\'s degrees:', JSON.stringify(byAt), '| by the throw\'s part of full:', JSON.stringify(good.reduce((o, x) => ({ ...o, [x.kOut]: (o[x.kOut] ?? 0) + 1 }), {})))
  for (const at of [...new Set(good.map((x) => x.at))]) { const x = good.filter((q) => q.at === at).sort((a, b) => b.against - a.against)[0]; say('  best at', at, JSON.stringify({ ...x, thC: undefined })) }
  for (const x of best.slice(0, 10)) say(' ', JSON.stringify({ ...x, thC: undefined }))
  if (!best.length) for (const x of good.sort((a, b) => b.F[1] - a.F[1]).slice(0, 10)) say('  nearest', JSON.stringify({ ...x, thC: undefined }))
  c2 = best[0] ?? good[0]
}
// PART 3: let go along the circle, inward, onto HQ's front inside the doors' own circle
let c3 = null
{
  // carried on the door's circle his rim cuts a little into the left globe lamp's rim (the layout's own); a let-go from there is flown past that lamp
  // and the row says so (inLamp)
  const S = sim(rest, rest), rows = [], lampL = S.thing(0, 'corporate.globe.left'), lampAt = [8.8, 20.1], lampR = 0.22
  for (const k of [0.6, 0.8, 0.9, 0.95, 1]) for (let a = 0; a < 360; a += 0.5) {
    const th = a / deg, X = on(th), v = [tan(th)[0] * k * full, tan(th)[1] * k * full]
    if (v[1] >= 0) continue
    const inLamp = len(sub(X, lampAt)) < R + lampR
    const h = S.fly(X, v, 0, 0, 1, inLamp ? lampL : S.thing(0, hold.id) ?? null)
    if (!h || h.th.id === hold.id) continue
    rows.push({ deg: a, k, inLamp, X: X.map(f3), meets: h.th.id, at: h.p.map(f3), frames: f3(h.T * fps), fromDoors: f3(len(sub(h.p, doors.c))), offSquare: f3(Math.acos(Math.min(1, Math.abs(dot(unit(h.v), h.n)))) * deg), pace: f3(len(h.v)) })
  }
  const tally = {}
  for (const x of rows) tally[x.meets] = (tally[x.meets] ?? 0) + 1
  say('PART 3 let go upward he meets, by count:', JSON.stringify(tally))
  const good = rows.filter((x) => x.meets === 'corporate.hq' && x.fromDoors <= doors.r)
  say('PART 3 onto HQ\'s front inside the doors\' circle:', good.length)
  for (const x of good.filter((x) => x.k === 1).sort((a, b) => a.fromDoors - b.fromDoors).slice(0, 6)) say(' ', JSON.stringify(x))
  c3 = good.filter((x) => x.k === 1 && x.frames >= 1.6).sort((a, b) => a.fromDoors - b.fromDoors)[0] ?? good.filter((x) => x.k === 1).sort((a, b) => a.fromDoors - b.fromDoors)[0]
  for (const k of [0.6, 0.8, 0.9, 0.95, 1]) { const q = good.filter((x) => x.k === k); if (q.length) say('  at', k, 'of full: let go between degrees', q[0].deg, 'and', q[q.length - 1].deg, 'frames to HQ\'s front', Math.min(...q.map((x) => x.frames)), 'to', Math.max(...q.map((x) => x.frames)), 'degrees off its square', Math.min(...q.map((x) => x.offSquare)), 'to', Math.max(...q.map((x) => x.offSquare)), '| with 1.6 frames or more:', q.filter((x) => x.frames >= 1.6).length, q.filter((x) => x.frames >= 1.6).map((x) => x.deg).join(' ')) }
  const lamp = lampL, lampC = lampAt, inLamp = []
  for (let a = 180; a < 360; a += 0.25) if (len(sub(on(a / deg), lampC)) < R + 0.22) inLamp.push(a)
  say('PART 3 carried on the circle his rim lies inside the left globe lamp\'s rim from degrees', inLamp[0], 'to', inLamp[inLamp.length - 1], 'deepest balls', f3(R + 0.22 - Math.min(...inLamp.map((a) => len(sub(on(a / deg), lampC))))), '| the flight law', lamp ? 'knows the lamp' : 'does not know the lamp')
  say('PART 3 taken on:', JSON.stringify(c3))
  // the wing's carry from a catch to that let-go: the catch's degrees for a whole, even count of frames from the catch to the blow on HQ's front
  if (c3) for (const whole of [4, 6, 8]) for (const [kS, kA] of [[1, 1], [0.75, 1], [0.5, 1]]) {
    const carry = whole - c3.frames, turn = ((carry / fps) * ((kS + kA) / 2) * full) / r * deg
    say('  catch to the blow on HQ', whole, 'frames: carry', f3(carry), 'the wing\'s blow leaves him at', kS, 'lets him go at', kA, 'of full: the catch lies at degrees', f3(c3.deg - turn))
  }
  if (c3 && c2) { const arc = norm(c3.deg / deg - c2.thC) * r; say('PART 3 from save 2\'s catch at degrees', c2.catchAt, 'round to there: degrees', f3(arc / r * deg), 'balls', f3(arc), 'frames at a mean of 0.75 of full', f3((arc / (0.75 * full)) * fps), 'at full', f3((arc / full) * fps)) }
}
// PART 4: the kicker throws him straight down from where he stands on the doors; a wing strikes him inside the door's circle; then what he meets
{
  const S = sim(rest, rest), p0 = c3 ? [c3.at[0], c3.at[1]] : doors.c
  say('PART 4 thrown from', p0.map(f3), 'the door\'s circle begins balls below', f3(Math.sqrt(r * r - (p0[0] - c[0]) ** 2) * -1 + c[1] - p0[1]), 'and ends', f3(Math.sqrt(r * r - (p0[0] - c[0]) ** 2) + c[1] - p0[1]))
  const rows = []
  for (const kV of [1.275, 1.3, 1.4]) for (const kW of [1, 1.275, 1.5]) for (const give of [0.5, 1]) for (let y = c[1] - 0.55; y <= c[1] + 0.56; y += 0.05) {
    const V = kV * full, u = (-V + Math.sqrt(V * V + 2 * g * (y - p0[1]))) / g, q = [p0[0], y], v = [0, V + g * u]
    const rho = len(sub(q, c)), th = Math.atan2(q[1] - c[1], q[0] - c[0]), tn = tan(th), wing = ((kW * full) / r) * rho
    const short = wing - dot(v, tn)
    if (short <= 0) continue
    const w = add(v, tn, (1 + give) * short)
    const h = S.fly(q, w, 0, 0, 1, S.thing(0, hold.id) ?? null)
    const D = w[1] * w[1] + 2 * g * (head[1] - q[1]), uH = (-w[1] + Math.sqrt(D)) / g
    const row = { kV, kW, give, y: f3(y), kickToBat: f3(u * fps), pace: f3(len(w)), ofFull: f3(len(w) / full), offDown: f3(Math.atan2(w[0], w[1]) * deg) }
    if (!h || h.T > uH) { rows.push({ ...row, meets: 'the drain', frames: f3(uH * fps), x: f3(q[0] + w[0] * uH) }); continue }
    const d = dot(h.v, h.n), offSq = Math.acos(Math.min(1, Math.abs(d) / len(h.v))) * deg
    row.meets = h.th.id; row.at = h.p.map(f3); row.batToIt = f3(h.T * fps); row.offSquare = f3(offSq)
    // off it like a mirror, keeping the parts the end's plan allows; then the next thing or the drain
    for (const keep of [0.85, 1]) {
      const m = [(h.v[0] - 2 * d * h.n[0]) * keep, (h.v[1] - 2 * d * h.n[1]) * keep]
      const h2 = S.fly(h.p, m, 0, 0, 1.5, h.th)
      const D2 = m[1] * m[1] + 2 * g * (head[1] - h.p[1]), u2 = D2 < 0 ? Infinity : (-m[1] + Math.sqrt(D2)) / g
      if (!h2 || h2.T > u2) rows.push({ ...row, keep, then: 'the drain', thenFrames: f3(u2 * fps), x: f3(h.p[0] + m[0] * u2) })
      else rows.push({ ...row, keep, then: h2.th.id, thenFrames: f3(h2.T * fps) })
    }
  }
  const tally = {}
  for (const x of rows) { const k = x.meets + (x.then ? ' then ' + x.then : ''); tally[k] = (tally[k] ?? 0) + 1 }
  say('PART 4 rows', rows.length, 'what he meets after the wing, by count:', JSON.stringify(tally, null, 1))
  const drain = rows.filter((x) => x.then === 'the drain' && Math.abs(x.x - head[0]) < 1.2)
  say('PART 4 a thing and then the drain:', drain.length)
  for (const x of drain.sort((a, b) => Math.abs(a.thenFrames - 6) - Math.abs(b.thenFrames - 6)).slice(0, 14)) say(' ', JSON.stringify(x))
  const fair = drain.filter((x) => x.kickToBat >= 1.6 && x.batToIt >= 3.2 && x.batToIt <= 4.2 && x.thenFrames >= 1.6 && x.thenFrames <= 2.1)
  say('PART 4 of those with the kick to the wing 1.6 frames or more, the wing to the flipper 3.2 to 4.2, the flipper to the drain 1.6 to 2.1:', fair.length)
  for (const x of fair.sort((a, b) => a.offSquare - b.offSquare).slice(0, 12)) say(' ', JSON.stringify(x))
  say('PART 4 the kick to the wing, frames, least and most:', f3(Math.min(...rows.map((x) => x.kickToBat))), f3(Math.max(...rows.map((x) => x.kickToBat))))
}
done()
