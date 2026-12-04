// SCRATCH, a find, laid in no take of the film (ruling T131 g). Round two of the steel balls, searched inside the take's own tool: this file
// stands in for round one's module in a copy of the tool (patch2.py), calls round one itself with other steering numbers up to the left
// slingshot's kick, and from there asks: does the first steel ball land on the left Street flipper and roll along it; can the flipper bat it up
// while it rolls so that it and a second ball from the firehouse's mouth touch him at one moment on his way down from the top wall; what does that
// blow of three do by the take's weight and give; where does he go after it, and where do the two balls go. It writes rows and ends; no take.
import { writeFileSync } from 'node:fs'
const { roundOne: upTo } = await import((process.env.FINDROOT ?? '/home/user/workspace/film') + '/pipeline/change002/zz-round2.mjs')
const A = JSON.parse(process.env.FIND ?? '{}')
const list = (k, d) => A[k] ?? d
export const roundOne = (H, K) => {
  const { L, S, P, g, fps, R, add, sub, len, unit, angle, root1, flipS, mouthP } = H
  const deg = 180 / Math.PI, full = P.full, W = P.steelWeight, E = P.steelGive
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const f3 = (x) => Math.round(x * 1000) / 1000
  const flown = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
  const sped = (v, u) => [v[0], v[1] + g * u]
  const way = (a, s) => [Math.cos(a / deg) * s, Math.sin(a / deg) * s]
  const at = (q, t) => { const u = t - q.t; return [q.p[0] + q.v[0] * u + 0.5 * q.acc[0] * u * u, q.p[1] + q.v[1] * u + 0.5 * q.acc[1] * u * u] }
  const on = (legs, t) => at(legs.reduce((x, q) => (q.t <= t ? q : x)), t)
  const touch = (pa, va, pb, vb) => {
    const dp = sub(pa, pb), dv = sub(va, vb)
    const a = dot(dv, dv), b = 2 * dot(dp, dv), D = b * b - 4 * a * (dot(dp, dp) - 4 * R * R)
    if (D < 0 || b >= 0 || a === 0) return null
    const T = (-b - Math.sqrt(D)) / (2 * a)
    return T > 1e-7 ? T : null
  }
  const under = (p, v) => root1((u) => v[1] * u + 0.5 * g * u * u - (L.APRON_Y + R - p[1]), 0, 3)
  const taper = (L.FLIP.tip - L.FLIP.radius) / L.FLIP_REACH
  // a steel ball on a flipper at rest: it keeps what it has along the flipper and rolls to its end (the law round one holds)
  const rollOn = (land) => {
    const fl = L.table.flippers.find((x) => x.id === land.th.id)
    const sd = fl.id === 'street.flipper.left' ? 1 : -1
    const d = [sd * Math.cos(L.FLIP.rest / deg), Math.sin(L.FLIP.rest / deg)]
    const e = unit(add(d, [sd * Math.sin(L.FLIP.rest / deg), -Math.cos(L.FLIP.rest / deg)], taper))
    const along = dot(land.v, e)
    const from = dot(sub(land.p, fl.pivot), d)
    const run = (L.FLIP_REACH - from) / dot(e, d)
    const up = along < 0 ? (along * along) / (2 * g * e[1]) : 0
    if (run <= 0 || from - up * dot(e, d) < L.FLIP.radius + R) return null
    const tRun = root1((u) => along * u + 0.5 * g * e[1] * u * u - run, 0, 3)
    const pEnd = add(land.p, e, run)
    const vEnd = [e[0] * (along + g * e[1] * tRun), e[1] * (along + g * e[1] * tRun)]
    return { fl, e, along, from, run, up, tRun, pEnd, vEnd, v: [e[0] * along, e[1] * along], acc: [e[0] * g * e[1], e[1] * g * e[1]] }
  }
  // a steel ball's ways off the table from a moment on (ruling T131 ce iv): a slingshot kicks it as it kicks him, at one of the paces and within the
  // cone tried here; a wall, a post or a house gives it back with the plan's give; on the left flipper it rolls to the end; the right flipper,
  // where he lands, and the drop targets end the reading. Each way: its legs, its contacts and the moment it is under the apron.
  const kicks = []
  for (let a = -P.kickCone; a <= P.kickCone + 1e-9; a += list('kickStep', [10])[0]) for (const sp of list('kickPace', [0.5, 0.67, 0.8])) kicks.push([a, sp])
  // (what ends the readings of a ball that finds no way, by count, for the telling)
  let ends = {}
  const end = (k) => { ends[k] = (ends[k] ?? 0) + 1 }
  const ways = (p, v, t, skip, legs, meets, out) => {
    const c = under(p, v)
    const hit = S.fly(p, v, 2, t, c, skip)
    const here = [...legs, { t, p, v, acc: [0, g] }]
    if (!hit) { out.push({ legs: here, meets, gone: t + c }); return }
    if (meets.length >= 2) { end('a third contact, on ' + hit.th.id); return }
    const id = hit.th.id, tt = t + hit.T
    if (id.includes('flipper')) {
      if (id !== 'street.flipper.left') { end('the right flipper'); return }
      const r = rollOn(hit)
      if (!r) { end('the left flipper, off its length'); return }
      ways(r.pEnd, r.vEnd, tt + r.tRun, hit.th, [...here, { t: tt, p: hit.p, v: r.v, acc: r.acc }], [...meets, { id, t: tt, at: hit.p, how: 'rolls off its end' }], out)
    } else if (id.includes('drop')) { end('a drop target'); return }
    else if (id.startsWith('street.sling.') && !id.includes('post')) {
      const base = Math.atan2(hit.n[1], hit.n[0]) * deg
      for (const [a, sp] of kicks) ways(hit.p, way(base + a, sp * full), tt, hit.th, here, [...meets, { id, t: tt, at: hit.p, how: 'kicked', off: a, pace: sp }], out)
    } else {
      const vn = dot(hit.v, hit.n)
      ways(hit.p, add(hit.v, hit.n, -(1 + E) * vn), tt, hit.th, here, [...meets, { id, t: tt, at: hit.p, how: 'given back' }], out)
    }
  }
  const bars = {}, rows = []
  const bar = (k) => { bars[k] = (bars[k] ?? 0) + 1 }
  const tSign = H.tSteelOut - P.steelLate / fps
  const stub = { ...H, legs: [], notes: [], name: () => {} }
  let calls = 0
  const sets = process.env.FINDSETS ? new Set(JSON.parse(process.env.FINDSETS)) : null
  for (const steelLate of list('late', [P.steelLate])) for (const steelSpeed of list('speed', [P.steelSpeed])) for (const steelAim of list('aim', [P.steelAim])) for (const kickBackSpeed of list('back', [P.kickBackSpeed])) for (const kickAgain of list('again', [P.kickAgain])) for (const glanceAgain of list('glance', [P.glanceAgain])) {
    const one = { steelLate, steelSpeed, steelAim, kickBackSpeed, kickAgain, glanceAgain }
    // (where a list of sets is given only those are read: the sets of an earlier find that held a clap)
    if (sets && !sets.has(Object.values(one).join('|'))) continue
    calls++
    if (calls % 5 === 0) console.error('set', calls, 'rows', rows.length)
    let X
    try { X = upTo({ ...stub, P: { ...P, ...one }, tSteelOut: tSign + steelLate / fps, hook: (x) => x }, K) } catch (err) { bar('round one: ' + String(err.message).replace(/-?\d+(\.\d+)?/g, '#').slice(0, 60)); continue }
    const { a2, s2, t3, t4, left, his } = X
    const land = S.fly(a2.st, s2, 2, t3, under(a2.st, s2), null)
    if (!land) { bar('the first ball meets no flipper'); continue }
    if (land.th.id !== 'street.flipper.left') { bar('the first ball meets ' + land.th.id); continue }
    const r = rollOn(land)
    if (!r) { bar('the first ball lands off the flipper\'s length'); continue }
    const tLand = t3 + land.T
    bar('THE FIRST BALL ON THE LEFT FLIPPER')
    const ball1 = [{ t: X.t1, p: X.a1.st, v: X.s1, acc: [0, g] }, { t: t3, p: a2.st, v: s2, acc: [0, g] }, { t: tLand, p: land.p, v: r.v, acc: r.acc }]
    for (const kickUpAim of list('up', [P.kickUpAim])) for (const kickUpSpeed of list('upSpeed', [P.kickUpSpeed])) {
      const vUp = way(kickUpAim, full * kickUpSpeed)
      if (angle(vUp, left.n) > P.kickCone) { bar('the kick up outside the slingshot\'s cone'); continue }
      const top = S.fly(left.p, vUp, 2, t4, 2, left.th)
      if (!top || top.th.id !== P.lipOn || Math.abs(top.n[0]) > 1e-6) { bar('kicked up he meets ' + (top ? top.th.id : 'nothing')); continue }
      if (top.T * fps < P.blowsApart) { bar('the top wall too soon'); continue }
      const t5 = t4 + top.T
      const vDown = add(top.v, top.n, -2 * dot(top.v, top.n))
      const drop = S.fly(top.p, vDown, 2, t5, 3, top.th)
      const him = [...his.map((q) => ({ ...q, acc: [0, g] })), { t: t4, p: left.p, v: vUp, acc: [0, g] }, { t: t5, p: top.p, v: vDown, acc: [0, g] }]
      for (const aim2 of list('aim2', [P.steelAim])) for (const speed2 of list('speed2', [P.steelSpeed])) {
        const u2 = way(aim2, speed2)
        for (let tC = t5 + P.blowsApart / fps; tC < t5 + (drop ? drop.T : 0.4) - 2 / fps; tC += 0.5 / fps) {
          const h = flown(top.p, vDown, tC - t5), vh = sped(vDown, tC - t5)
          // the second ball: the moment on its road at which it is one ball from him
          let w = null
          { let was = len(sub(mouthP, h)); for (let u = 1 / 240; u < 2; u += 1 / 240) { const now = len(sub(flown(mouthP, u2, u), h)); if (was > 1 && now <= 1) { let lo = u - 1 / 240, hi = u; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (len(sub(flown(mouthP, u2, m), h)) > 1) lo = m; else hi = m } w = hi; break } was = now } }
          if (w === null) { bar('the second ball\'s road does not come within a ball of him'); continue }
          if (w * fps < P.steelView) { bar('the second ball out under the plan\'s frames in view'); continue }
          const tB = tC - w
          if (S.fly(mouthP, u2, 2, tB, w, null)) { bar('the second ball meets the table before him'); continue }
          const p2 = flown(mouthP, u2, w), v2 = sped(u2, w), n2 = unit(sub(p2, h)), c2 = dot(sub(vh, v2), n2)
          if (c2 <= 0) { bar('he and the second ball are not closing'); continue }
          for (const part of list('part', [0.3, 0.4, 0.5, 0.6, 0.7, 0.8])) for (let phi = -25; phi <= 25; phi += 2.5) {
            const v10 = [Math.sin(phi / deg) * part * full, -Math.cos(phi / deg) * part * full]
            // the moment of the bat while the ball rolls: the ball batted then is one ball from him at the clap
            const far = (tau) => len(sub(flown(add(land.p, r.e, r.along * tau + 0.5 * g * r.e[1] * tau * tau), v10, tC - tLand - tau), h)) - 1
            const most = Math.min(r.tRun, tC - tLand - 2 / fps)
            let tau = null
            for (let x = 0, was = far(0); x + 0.25 / fps <= most; x += 0.25 / fps) { const now = far(x + 0.25 / fps); if (was * now <= 0) { let lo = x, hi = x + 0.25 / fps; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (far(m) * far(lo) > 0) lo = m; else hi = m } tau = (lo + hi) / 2; break } was = now }
            if (tau === null) { bar(most <= 0 ? 'the first ball is not yet on the flipper in time' : 'batted while it rolls the first ball does not touch him at the clap'); continue }
            const tS = tLand + tau, q1 = add(land.p, r.e, r.along * tau + 0.5 * g * r.e[1] * tau * tau), u = tC - tS
            if (S.fly(q1, v10, 2, tS, u, land.th)) { bar('the batted ball meets the table before him'); continue }
            const p1 = flown(q1, v10, u), v1 = sped(v10, u), n1 = unit(sub(p1, h)), c1 = dot(sub(vh, v1), n1)
            if (c1 <= 0) { bar('he and the first ball are not closing'); continue }
            if (len(sub(p1, p2)) < 1) { bar('the two steel balls lie in one another at the clap'); continue }
            const k = dot(n1, n2), m = 1 + 1 / W, det = m * m - k * k
            const J1 = ((1 + E) * (c1 * m - c2 * k)) / det, J2 = ((1 + E) * (c2 * m - c1 * k)) / det
            if (J1 <= 0 || J2 <= 0) { bar('one of the two balls does not press him'); continue }
            const out = add(add(vh, n1, -J1), n2, -J2), o1 = add(v1, n1, J1 / W), o2 = add(v2, n2, J2 / W), pace = len(out)
            if (pace < full * P.paceLeast) { bar('he leaves the clap under half pace'); continue }
            if (pace <= len(vh)) { bar('he leaves the clap no faster than he came'); continue }
            if (pace > full) { bar('he leaves the clap over full pace'); continue }
            // nothing touches before the clap
            const b1 = [...ball1, { t: tS, p: q1, v: v10, acc: [0, g] }], b2 = [{ t: tB, p: mouthP, v: u2, acc: [0, g] }]
            let early = 9
            for (let t = Math.max(X.t3, Math.min(tB, t4)) + 1 / 240; t < tC - 1 / 240; t += 1 / 240) {
              const a = on(him, t), b = on(b1, t)
              early = Math.min(early, len(sub(a, b)))
              if (t > tB) early = Math.min(early, len(sub(a, on(b2, t))), len(sub(b, on(b2, t))))
              if (early < 1 - 1e-6) break
            }
            if (early < 1 - 1e-6) { bar('a touch before the clap'); continue }
            const next = S.fly(h, out, 2, tC, 3, null)
            if (!next || next.th.id !== P.lipOn) { bar('after the clap he meets ' + (next ? next.th.id : 'nothing')); continue }
            if (next.T * fps < P.blowsApart) { bar('the top wall too soon after the clap'); continue }
            const down = add(next.v, next.n, -2 * dot(next.v, next.n))
            const fall = S.fly(next.p, down, 2, tC + next.T, 3, next.th)
            if (!fall || fall.th.id !== flipS.id) { bar('after the top wall he lands on ' + (fall ? fall.th.id : 'nothing')); continue }
            const tOn = tC + next.T + fall.T
            // the two balls after the clap: they are to crack into each other before either meets the table
            const cr = touch(p1, o1, p2, o2)
            if (cr === null) { bar('the two balls do not meet each other after the clap'); continue }
            if (S.fly(p1, o1, 2, tC, cr, null) || S.fly(p2, o2, 2, tC, cr, null)) { bar('a ball meets the table before the two meet'); continue }
            const x1 = flown(p1, o1, cr), x2 = flown(p2, o2, cr), nn = unit(sub(x2, x1)), y1 = sped(o1, cr), y2 = sped(o2, cr)
            const dv = ((1 + E) / 2) * (dot(y1, nn) - dot(y2, nn))
            const z1 = add(y1, nn, -dv), z2 = add(y2, nn, dv)
            if (cr * fps < list('crackLeast', [2])[0]) { bar('the two balls meet under the asked frames after the clap'); continue }
            if (u * fps < list('flightLeast', [12])[0]) { bar('the batted ball in flight under the asked frames'); continue }
            const w1 = [], w2 = []
            ends = {}
            ways(x1, z1, tC + cr, null, [], [], w1)
            const ends1 = ends
            ends = {}
            ways(x2, z2, tC + cr, null, [], [], w2)
            const chief = (o) => (Object.entries(o).sort((x, y) => y[1] - x[1])[0] ?? ["nothing"])[0]
            if (!w1.length) bar('steel 1 has no way: most of its readings end on ' + chief(ends1))
            if (!w2.length) bar('steel 2 has no way: most of its readings end on ' + chief(ends))
            if (w1.length && !w2.length) bar('steel 1 has a way, steel 2 none')
            if (!w1.length && w2.length) bar('steel 2 has a way, steel 1 none')
            if (!w1.length && !w2.length) bar('neither has a way')
            const he = [{ t: tC, p: h, v: out, acc: [0, g] }, { t: tC + next.T, p: next.p, v: down, acc: [0, g] }, { t: tOn, p: fall.p, v: [0, 0], acc: [0, 0] }]
            // each way's nearest to him; then the pair of ways that is off the table soonest with the two balls never meeting again
            const clear = (wy, first) => { let gap = 9; const l = [first, ...wy.legs]; for (let t = tC + 2 / fps; t < Math.min(wy.gone, tOn + 12 / fps); t += 1 / 240) gap = Math.min(gap, len(sub(on(he, t), on(l, t)))); return gap }
            const near = (ws, first) => { const k = []; for (const x of ws.sort((x, y) => x.gone - y.gone)) { const gap = clear(x, first); if (gap >= 1) k.push({ ...x, gap }); if (k.length === 12) break } return k }
            const k1 = near(w1, { t: tC, p: p1, v: o1, acc: [0, g] }), k2 = near(w2, { t: tC, p: p2, v: o2, acc: [0, g] })
            let best = null
            for (const f1 of k1) for (const f2 of k2) {
              const late = Math.max(f1.gone, f2.gone)
              if (best && late >= best.late) continue
              let gap12 = 9
              for (let t = tC + cr + 2 / fps; t < Math.min(f1.gone, f2.gone); t += 1 / 240) { gap12 = Math.min(gap12, len(sub(on(f1.legs, t), on(f2.legs, t)))); if (gap12 < 1) break }
              if (gap12 >= 1) best = { f1, f2, late, gap12 }
            }
            if (!best) { bar(!w1.length || !w2.length ? 'a ball finds no way off the table in two contacts' : !k1.length || !k2.length ? 'every way off brings a ball within one ball of him' : 'on every pair of ways off the two balls meet again'); continue }
            const { f1, f2 } = best, gap = Math.min(f1.gap, f2.gap), gap12 = best.gap12
            const tell = (f) => f.meets.map((x) => ({ id: x.id, how: x.how, frame: f3((x.t - t4) * fps), at: x.at.map(f3), ...(x.off === undefined ? {} : { off: x.off, pace: x.pace }) }))
            rows.push({ ...one, kickUpAim, kickUpSpeed, aim2, speed2, part, phi, upOff: f3(angle(vUp, left.n)),
              frames: { kickUp: 0, steelDrop1: f3((tLand - t4) * fps), bang2: f3((tB - t4) * fps), topStrike: f3((t5 - t4) * fps), serve1: f3((tS - t4) * fps), clap: f3((tC - t4) * fps), crack: f3((tC + cr - t4) * fps), topStrike2: f3((tC + next.T - t4) * fps), flipperOn: f3((tOn - t4) * fps), gone1: f3((f1.gone - t4) * fps), gone2: f3((f2.gone - t4) * fps) },
              landAt: land.p.map(f3), rolls: f3(r.along), bat: q1.map(f3), rollFrames: f3(tau * fps), ball2View: f3(w * fps), h: h.map(f3), came: f3(len(vh)), pace: f3(pace), out: out.map(f3), outOffUp: f3(Math.atan2(out[0], -out[1]) * deg), between: f3(Math.acos(k) * deg), from1: f3(Math.atan2(n1[0], n1[1]) * deg), from2: f3(Math.atan2(n2[0], n2[1]) * deg), o1: o1.map(f3), o2: o2.map(f3),
              early: f3(early), top2: next.p.map(f3), flipperAt: fall.p.map(f3), crackAt: [x1, x2].map((q) => q.map(f3)), crackClose: f3(dot(y1, nn) - dot(y2, nn)), z1: z1.map(f3), z2: z2.map(f3), meets1: tell(f1), meets2: tell(f2), offFrames: f3((best.late - tC - cr) * fps), flight1: f3(u * fps), gap: f3(gap), gap12: f3(gap12) })
          }
        }
      }
    }
  }
  const good = rows.filter((x) => x.offFrames <= list('offMost', [40])[0])
  writeFileSync(process.env.FINDOUT ?? '/home/user/workspace/film/out/t12/rows.json', JSON.stringify({ calls, bars, rows: rows.length, good: good.length, list: [...good.sort((x, y) => y.pace - x.pace).slice(0, 3000), ...rows.filter((x) => !good.includes(x)).sort((x, y) => x.offFrames - y.offFrames).slice(0, 1000)] }) + '\n')
  console.log('FIND: round one called', calls, 'times | what bars, by count:', JSON.stringify(bars, null, 1))
  console.log('FIND: claps after which he strikes the top wall and lands on the right flipper, the two balls meeting each other after, and both balls then off the table in two contacts or fewer each, never within a ball of him or again of each other:', rows.length, '| of those both off within the asked frames of their meeting:', good.length)
  process.exit(0)
}
