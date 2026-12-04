// Round one of the steel ball, one ball against him (rulings T128 a and T129 k). The right Street slingshot kicks him square into the ball, which
// is heavy and comes on; the blow flings him back into the same slingshot, which throws him at the ball a second time; that blow he takes on the
// ball's upper side, so that he goes over it into the left Street slingshot, which kicks him up the Street; he strikes the top wall and comes down
// onto the right Street flipper. The ball, after its second blow, either meets nothing more and falls between the two Street flippers under the
// apron (so with the numbers of the round's plan), or falls on to the flipper the plan names and rolls off its end into the drain. Every moment
// here is the take's true time; the stops and the even frames are laid by the names. With the plan's word lampsWith the lamps go out on the
// second click and not after the first blow.
export const roundOne = (H, K) => {
  const { L, S, P, g, fps, R, legs, notes, name, frame, timeAt, add, sub, len, unit, angle, root1, f3, zStreet, flipS, mouthP, tSteelOut, crossWire } = H
  const deg = 180 / Math.PI
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const flown = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
  const sped = (v, u) => [v[0], v[1] + g * u]
  const way = (a, s) => [Math.cos(a / deg) * s, Math.sin(a / deg) * s]
  // seconds until two balls flying under the one slope touch, or null
  const touch = (pa, va, pb, vb) => {
    const dp = sub(pa, pb)
    const dv = sub(va, vb)
    const a = dot(dv, dv)
    const b = 2 * dot(dp, dv)
    const D = b * b - 4 * a * (dot(dp, dp) - 4 * R * R)
    if (D < 0 || b >= 0 || a === 0) return null
    const T = (-b - Math.sqrt(D)) / (2 * a)
    return T > 1e-7 ? T : null
  }
  // the blow of two balls along the line of their middles, by the plan's weight and give
  const law = (vh, vs, n) => {
    const a = dot(vh, n)
    const b = dot(vs, n)
    const W = P.steelWeight
    const E = P.steelGive
    return [add(vh, n, (a + W * b - W * E * (a - b)) / (1 + W) - a), add(vs, n, (a + W * b + E * (a - b)) / (1 + W) - b)]
  }
  // a kick from p at a speed that meets the ball with a wanted glance: degrees between his way and the line of middles, signed by the side he passes
  const aim = (p, speed, ball, want, square) => {
    const at = (th) => {
      const v = way(th, speed)
      if (angle(v, square) > P.kickCone) return null
      const T = touch(p, v, ball.p, ball.v)
      if (T === null) return null
      const q = flown(p, v, T)
      const st = flown(ball.p, ball.v, T)
      const n = unit(sub(st, q))
      const vv = sped(v, T)
      return { th, v, T, q, st, n, vv, sv: sped(ball.v, T), off: angle(vv, n) * Math.sign(vv[0] * n[1] - vv[1] * n[0]) }
    }
    let a = null
    for (let th = -180; th <= 180; th += 0.25) {
      const b = at(th)
      if (a && b && Math.abs(a.off - b.off) < 90 && (a.off - want) * (b.off - want) <= 0) {
        let lo = a
        let hi = b
        for (let i = 0; i < 40; i++) { const m = at((lo.th + hi.th) / 2); if (!m) break; if ((m.off - want) * (lo.off - want) > 0) lo = m; else hi = m }
        return lo
      }
      a = b
    }
    return null
  }
  const his = []
  const leg = (t, p, v, T) => {
    const c = crossWire(p, v, T)
    if (c && c.at.z < P.wireLeast) throw new Error('In the round he crosses the wire where it stands ' + f3(c.at.z) + ' balls over the floor')
    legs.push({ t, k: 'free', st: 'roll', p, v, acc: [0, g], z: zStreet })
    his.push({ t, p, v })
    return c ? f3(c.at.z) : 'not'
  }
  const apart = (what, T) => { if (T * fps < P.blowsApart) throw new Error('The round leaves ' + f3(T * fps) + ' frames before ' + what) }
  const pace = (what, v) => { if (len(v) < P.full * P.paceLeast) throw new Error('He leaves ' + what + ' at ' + f3(len(v) / P.full) + ' of full') }

  const u0 = way(P.steelAim, P.steelSpeed)
  if (K.t <= tSteelOut) throw new Error('The steel ball leaves after the kick')
  const road = S.fly(mouthP, u0, 2, tSteelOut, 3, null)
  const a1 = aim(K.p, P.full * P.kickBackSpeed, { p: flown(mouthP, u0, K.t - tSteelOut), v: sped(u0, K.t - tSteelOut) }, 0, K.n)
  if (!a1) throw new Error('The kick back finds no way square into the steel ball')
  if (road && tSteelOut + road.T < K.t + a1.T) throw new Error('Before its first blow the steel ball meets ' + road.th.id)
  const hK = S.fly(K.p, a1.v, 2, K.t, a1.T, K.th)
  if (hK) throw new Error('On the way to the steel ball he strikes ' + hK.th.id)
  apart('the first blow of the steel ball', a1.T)
  const wires = [leg(K.t, K.p, a1.v, a1.T)]
  const t1 = K.t + a1.T
  if ((t1 - tSteelOut) * fps < P.steelView) throw new Error('The steel ball is out only ' + f3((t1 - tSteelOut) * fps) + ' frames before its first blow')
  name('steelHit', t1, 'blow', 'steel')
  name('steelOut', tSteelOut, 'cue', P.signOn)
  name('houseDoors', tSteelOut, 'cue', P.signOn)
  if (!P.rollsWith) name('heRolls', t1, 'cue')
  if (!P.lampsWith) name('lampsOut', timeAt(frame(t1) + P.lampsAfter), 'cue')
  const [h1, s1] = law(a1.vv, a1.sv, a1.n)
  pace('the first blow', h1)
  const back = S.fly(a1.q, h1, 2, t1, 2, null)
  if (!back || back.th.id !== K.th.id) throw new Error('Flung back by the steel ball he meets ' + (back ? back.th.id + ' at ' + back.p.map(f3) : 'nothing'))
  const again = touch(a1.q, h1, a1.st, s1)
  if (again !== null && again < back.T) throw new Error('He and the steel ball meet again before the slingshot')
  apart('the slingshot\'s second kick', back.T)
  wires.push(leg(t1, a1.q, h1, back.T))
  const t2 = t1 + back.T
  name('kickBack.2', t2, 'blow', K.th.id)
  const a2 = aim(back.p, P.full * P.kickAgain, { p: flown(a1.st, s1, back.T), v: sped(s1, back.T) }, -P.glanceAgain, back.n)
  if (!a2) throw new Error('The second kick finds no way onto the steel ball at the plan\'s glance')
  const road2 = S.fly(a1.st, s1, 2, t1, 3, null)
  if (road2 && road2.T < back.T + a2.T) throw new Error('Before its second blow the steel ball meets ' + road2.th.id)
  const hK2 = S.fly(back.p, a2.v, 2, t2, a2.T, back.th)
  if (hK2) throw new Error('On the second way to the steel ball he strikes ' + hK2.th.id)
  apart('the second blow of the steel ball', a2.T)
  wires.push(leg(t2, back.p, a2.v, a2.T))
  const t3 = t2 + a2.T
  name('steelHit.1.2', t3, 'blow', 'steel')
  const [h2, s2] = law(a2.vv, a2.sv, a2.n)
  pace('the second blow', h2)
  const left = S.fly(a2.q, h2, 2, t3, 2, null)
  if (!left || left.th.id !== P.bank1On) throw new Error('Off the steel ball\'s second blow he meets ' + (left ? left.th.id + ' at ' + left.p.map(f3) : 'nothing'))
  const over = touch(a2.q, h2, a2.st, s2)
  if (over !== null && over < left.T) throw new Error('He and the steel ball meet a third time')
  apart('the left slingshot', left.T)
  wires.push(leg(t3, a2.q, h2, left.T))
  const t4 = t3 + left.T
  name('kickUp', t4, 'blow', left.th.id)
  const vUp = way(P.kickUpAim, P.full * P.kickUpSpeed)
  if (angle(vUp, left.n) > P.kickCone) throw new Error('The kick up the Street lies too far off the slingshot\'s square')
  const top = S.fly(left.p, vUp, 2, t4, 2, left.th)
  if (!top || top.th.id !== P.lipOn || Math.abs(top.n[0]) > 1e-6) throw new Error('Kicked up the Street he meets ' + (top ? top.th.id + ' at ' + top.p.map(f3) : 'nothing'))
  apart('the top wall', top.T)
  wires.push(leg(t4, left.p, vUp, top.T))
  const t5 = t4 + top.T
  name('topStrike', t5, 'blow', top.th.id)
  const vDown = add(top.v, top.n, -2 * dot(top.v, top.n))
  const drop = S.fly(top.p, vDown, 2, t5, 3, top.th)
  if (!drop || drop.th.id !== flipS.id) throw new Error('Off the top wall he lands on ' + (drop ? drop.th.id + ' at ' + drop.p.map(f3) : 'nothing'))
  apart('his landing on the flipper', drop.T)
  wires.push(leg(t5, top.p, vDown, drop.T))
  const tOn2 = t5 + drop.T

  const under = (p, v) => root1((u) => v[1] * u + 0.5 * g * u * u - (L.APRON_Y + R - p[1]), 0, 3)
  const clean = under(a2.st, s2)
  const land = S.fly(a2.st, s2, 2, t3, clean, null)
  const ball = [{ t: tSteelOut, p: mouthP, v: u0, acc: [0, g] }, { t: t1, p: a1.st, v: s1, acc: [0, g] }, { t: t3, p: a2.st, v: s2, acc: [0, g] }]
  let tGone = t3 + clean
  const end = []
  if (land) {
    if (land.th.id !== P.steelOnto) throw new Error('After its second blow the steel ball meets ' + land.th.id + ' at ' + land.p.map(f3))
    const tLand = t3 + land.T
    name('steelDrop.1', tLand, 'blow', land.th.id)
    const fl = L.table.flippers.find((x) => x.id === land.th.id)
    const taper = (L.FLIP.tip - L.FLIP.radius) / L.FLIP_REACH
    const d = [Math.cos(L.FLIP.rest / deg), Math.sin(L.FLIP.rest / deg)]
    const e = unit(add(d, [Math.sin(L.FLIP.rest / deg), -Math.cos(L.FLIP.rest / deg)], taper))
    const along = dot(land.v, e)
    const from = dot(sub(land.p, fl.pivot), d)
    const run = (L.FLIP_REACH - from) / dot(e, d)
    const up = along < 0 ? (along * along) / (2 * g * e[1]) : 0
    if (run <= 0 || from - up * dot(e, d) < L.FLIP.radius + R) throw new Error('The steel ball lands balls from the pivot ' + f3(from) + ' and rolls up the flipper ' + f3(up))
    const tRun = root1((u) => along * u + 0.5 * g * e[1] * u * u - run, 0, 3)
    const pEnd = add(land.p, e, run)
    const vEnd = [e[0] * (along + g * e[1] * tRun), e[1] * (along + g * e[1] * tRun)]
    const tFall = under(pEnd, vEnd)
    const below = S.fly(pEnd, vEnd, 2, tLand + tRun, tFall, land.th)
    if (below) throw new Error('Off the flipper\'s end the steel ball meets ' + below.th.id + ' at ' + below.p.map(f3) + ' leaving the end at ' + vEnd.map(f3))
    tGone = tLand + tRun + tFall
    ball.push({ t: tLand, p: land.p, v: [e[0] * along, e[1] * along], acc: [e[0] * g * e[1], e[1] * g * e[1]] }, { t: tLand + tRun, p: pEnd, v: vEnd, acc: [0, g] })
    end.push('lands on', land.th.id, 'at', land.p.map(f3), 'frames after its second blow', f3(land.T * fps), 'balls a second along it', f3(along), 'up it first balls', f3(up), 'to its end balls', f3(run), 'frames', f3(tRun * fps), 'leaves the end at', vEnd.map(f3), 'falls frames', f3(tFall * fps))
  } else end.push('meets nothing more and falls between the flippers, under the apron at', flown(a2.st, s2, clean).map(f3), 'frames after its second blow', f3(clean * fps))
  name('steelGone.1', tGone, 'cue')
  const steel = [{ id: 'steel', t0: tSteelOut, t1: tGone, legs: ball }]
  let near = 9
  let nearLate = 9
  for (let t = K.t; t < Math.min(tOn2, tGone); t += 1 / (fps * 8)) {
    const a = his.reduce((x, q) => (q.t <= t ? q : x))
    const b = steel[0].legs.reduce((x, q) => (q.t <= t ? q : x))
    const u = t - b.t
    const gap = len(sub(flown(a.p, a.v, t - a.t), [b.p[0] + b.v[0] * u + 0.5 * b.acc[0] * u * u, b.p[1] + b.v[1] * u + 0.5 * b.acc[1] * u * u]))
    near = Math.min(near, gap)
    if (t > t4) nearLate = Math.min(nearLate, gap)
  }
  if (near < 2 * R - 1e-3) throw new Error('He and the steel ball lie in one another: ' + f3(near))
  if (nearLate < P.steelClear) throw new Error('After the left slingshot the steel ball comes nearer him than the plan lets it: ' + f3(nearLate))
  let foot = 9
  for (let u = 0; u < a1.T + K.t - tSteelOut; u += 1 / (fps * 8)) foot = Math.min(foot, len(sub(flown(mouthP, u0, u), H.wireFoot)))
  notes.push(['round one: the steel ball out frames before its first blow', f3((t1 - tSteelOut) * fps), 'passes the wire\'s foot at balls', f3(foot), 'first blow at', a1.q.map(f3), 'frames after the kick', f3(a1.T * fps), 'degrees off head on', f3(Math.abs(a1.off)), 'he comes at', f3(len(a1.vv)), 'leaves at', f3(len(h1)), 'the ball comes at', f3(len(a1.sv)), 'leaves at', f3(len(s1))])
  notes.push(['round one: back in the slingshot at', back.p.map(f3), 'frames', f3(back.T * fps), 'second kick at degrees', f3(a2.th), 'off its square', f3(angle(a2.v, back.n)), 'second blow at', a2.q.map(f3), 'frames', f3(a2.T * fps), 'glance', f3(Math.abs(a2.off)), 'he comes at', f3(len(a2.vv)), 'leaves at', f3(len(h2)), 'toward', h2.map(f3), 'the ball comes at', f3(len(a2.sv)), 'leaves at', f3(len(s2))])
  notes.push(['round one: left slingshot at', left.p.map(f3), 'frames', f3(left.T * fps), 'kick up off its square', f3(angle(vUp, left.n)), 'top wall at', top.p.map(f3), 'frames', f3(top.T * fps), 'flipper at', drop.p.map(f3), 'frames', f3(drop.T * fps), 'wire over the floor leg by leg', wires.join(' ')])
  notes.push(['round one: after its second blow the steel ball', ...end, 'under the apron frames before he lands', f3((tOn2 - tGone) * fps), 'nearest he and it come between blows', f3(near), 'after the left slingshot', f3(nearLate)])
  return { tStop: t1, steel, drop: { p: drop.p, v: drop.v, T: drop.T }, tOn2, tPlunk: tGone }
}
