// THE JAR (one more lap of the door's bout, which differs from the others): the wing lets him go at the right slingshot as in every lap, but the
// slingshot kicks him at HQ's lower east corner, the corner turns him at the left pane of the beach's case, the pane bursts and lets him through, and
// half through the glass he meets the palm's trunk. The palm is felled and throws him back out by the pane he broke, up onto the end of the top right
// guide, and from the guide he drops onto the slingshot's face again, which kicks him at the door, where the next wing meets him head on.
// This file is called from the take's fifth span among the bout's laps (jarBout: after the plan's count of them, in place of the plan's count); behind the word theJar of its own plan (take-plan-jar.json), which is off:
// without the word it returns nothing, changes nothing, and every take is as it was. TAKE_JAR=1 in the environment turns the word on for a trial.
// The road is an honest one: he flies by the take's own flight law, each thing turns him like a mirror and leaves him the part of his pace the plan
// gives it (a pane that bursts turns him not at all). The case's panes are as thick as its glass in its setting; the palm's trunk and the deck chair
// stand in it as round things where the model has them. The kick's angle is sought near the plan's: the road is narrow (the trunk is thin), so it is
// sought again on every lay, and the tool stops and names what he meets if it is lost. Every blow is handed to the take's clock, which sets it on a
// film picture; the pane's burst stands the plan's frames.

import { readFileSync } from 'node:fs'

const PLAN = 'take-plan-jar.json'

export const jarPlan = (file = PLAN) => Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../../src/scenes/pinball/' + file, import.meta.url), 'utf8'))).map(([k, v]) => [k, v.v]))

// at: the last catch (its time t, his angle round the door th), the door's middle c, its circle's radius r, the sense of its turning, the floor under
// him z, the door's name id, the lap's number k; word: true where the caller lays the lap behind a word of its own, which then stands for this
// plan's (left out, this plan's word and the environment's alone decide). Q: the span's own numbers.
export const jar = (H, at, Q, planFile = PLAN) => {
  const J = jarPlan(planFile)
  if (!J.theJar && !process.env.TAKE_JAR && at.word !== true) return null
  const { L, S, P, g, fps, R, legs, causes, notes, name, sub, len, unit, root1, f3 } = H
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const deg = 180 / Math.PI
  const half = P.full / 2
  const Y = L.TIER_Y[0]
  const door = at.c, r = at.r, sense = at.sense, z = at.z, k = at.k
  const stop = (t, n) => { if (typeof H.stop === 'function') H.stop(t, n ?? 0) }
  const say = 'The jar (lap ' + k + '): '
  const sl = L.table.slings.find((x) => x.id === J.on)
  if (!sl) throw new Error(say + 'no such slingshot, ' + J.on)
  const slThing = S.thing(0, J.on)
  const mirror = (v, m) => { const d = dot(v, m); return [v[0] - 2 * d * m[0], v[1] - 2 * d * m[1]] }

  // the case as it stands: its box, its three panes that stay whole, the trunk and the chair
  const model = L.table.models.find((m) => m.id === J.case)
  const [bx, by, bw, bd] = model.box
  const glass = J.glass
  const boxThing = S.thing(0, J.case)
  const post = (id, [dx, dy, rr]) => ({ id, gap: (p) => Math.hypot(p[0] - (bx + bw / 2 + dx), p[1] - (by + bd / 2 + dy)) - R - rr, square: (p) => unit([p[0] - (bx + bw / 2 + dx), p[1] - (by + bd / 2 + dy)]) })
  const slab = (id, x0, y0, x1, y1) => {
    const nearest = (p) => [Math.min(x1, Math.max(x0, p[0])), Math.min(y1, Math.max(y0, p[1]))]
    return { id, gap: (p) => len(sub(p, nearest(p))) - R, square: (p) => unit(sub(p, nearest(p))) }
  }
  const palm = post(J.case + '.palm', J.palm), chair = post(J.case + '.chair', J.chair)
  const panes = [slab(J.case + '.wall.roof', bx, by, bx + bw, by + glass), slab(J.case + '.wall.floor', bx, by + bd - glass, bx + bw, by + bd), slab(J.case + '.wall.right', bx + bw - glass, by, bx + bw, by + bd)]
  const paneId = J.case + '.wall.left'
  // the nearest of the case's own things on a flight of at most T seconds
  const inCase = (p, v, T, palmUp, last) => {
    const dt = 1 / (fps * 64)
    const place = (u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
    const shapes = [...(palmUp ? [palm] : []), chair, ...panes].filter((s) => s.id !== last)
    for (let u = dt; u <= T + dt; u += dt) {
      const q = place(u)
      if (q[0] < bx - 1 || q[0] > bx + bw + 1 || q[1] < by - 1 || q[1] > by + bd + 1) continue
      for (const s of shapes) {
        if (s.gap(q) >= 0) continue
        const w = [v[0], v[1] + g * u]
        if (dot(w, s.square(q)) >= 0) continue
        const Th = root1((x) => s.gap(place(x)), u - dt, u)
        if (Th > T) return null
        const ph = place(Th)
        return { T: Th, p: ph, v: [v[0], v[1] + g * Th], n: s.square(ph), id: s.id }
      }
    }
    return null
  }
  // one kick's road: blow by blow against the plan's list; what he meets where the list is left
  const road = (F, v0, tK) => {
    const rows = []
    let q = F, w = v0, t = tK, skip = slThing, palmUp = true, paneUp = true, last = null
    for (let i = 0; i < J.road.length; i++) {
      const want = J.road[i]
      const o = S.fly(q, w, 0, t, 1.5, skip)
      const c = inCase(q, w, o ? o.T : 1.5, palmUp, last)
      let hit
      if (c) hit = { T: c.T, p: c.p, v: c.v, n: c.n, id: c.id, th: boxThing }
      else if (o) {
        const leftFace = o.th.id === J.case && o.n[0] < -0.999
        hit = { T: o.T, p: o.p, v: o.v, n: o.n, id: leftFace ? paneId : o.th.id, th: o.th }
        if (leftFace) {
          const slope = Math.atan2(Math.abs(o.v[1]), Math.abs(o.v[0]))
          const yG = o.p[1] + o.v[1] * ((bx - o.p[0]) / o.v[0])
          if (!paneUp || yG + R / Math.cos(slope) > by + bd - glass || yG - R / Math.cos(slope) < by + glass) return { ok: false, i, met: paneUp ? 'the frame of the left pane' : 'the case by its broken pane again', rows }
        }
      } else return { ok: false, i, met: 'nothing', rows }
      if (hit.id !== want.on) return { ok: false, i, met: hit.id, rows }
      t += hit.T
      const through = hit.id === paneId
      const out = (through ? hit.v : mirror(hit.v, hit.n)).map((x) => x * (want.keep ?? 1))
      rows.push({ ...want, t, p: hit.p, vIn: hit.v, n: hit.n, v: out, off: Math.acos(Math.min(1, Math.abs(dot(unit(hit.v), hit.n)))) * deg })
      if (through) paneUp = false
      if (hit.id === palm.id) palmUp = false
      q = hit.p; w = out
      last = c ? c.id : null
      skip = c || through ? boxThing : hit.th
    }
    return { ok: true, rows }
  }

  // the wing: from the catch round to the place from which, let go along the circle, he strikes the slingshot's face the plan's frames after the catch
  const vS = J.in * P.full, vA = J.out * P.full
  if (vS < half - 1e-9 || vS > vA + 1e-9 || vA > P.full + 1e-9) throw new Error(say + 'the wing\'s paces are ' + J.in + ' and ' + J.out + ' of full')
  const t0 = at.t, th0 = at.th
  const skipDoor = S.thing(0, at.id) ?? null
  const wayA = (d) => {
    const th = th0 + sense * d
    const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
    const v = [-Math.sin(th) * vA * sense, Math.cos(th) * vA * sense]
    const Tc = (2 * d * r) / (vS + vA)
    const h = S.fly(X, v, 0, t0 + Tc, 1, skipDoor)
    return { d, th, X, v, Tc, h, ok: !!h && h.th.id === J.on, T: h ? Tc + h.T : null }
  }
  const aim = J.slingFrames / fps
  const from = 2 * Math.PI * (J.turns ?? 0)
  let dA = null
  const seen = []
  let a = wayA(from + 0.1)
  // where the plan gives the place of the letting go, he is let go there whatever the catch before (a place nearer the catch than the plan's least
  // turn is reached a whole turn later); else the place is found from the plan's frames to the slingshot's face
  if (J.letGo !== null && J.letGo !== undefined) {
    dA = ((((J.letGo / deg - th0) * sense) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
    if (dA < J.leastTurn / deg) dA += 2 * Math.PI
    dA += from
  } else for (let d = from + 0.105; d < from + 2 * Math.PI; d += 0.005) {
    const b = wayA(d)
    if (b.ok) seen.push(b.T * fps)
    if (a.ok && b.ok && (a.T - aim) * (b.T - aim) <= 0) { dA = root1((x) => wayA(x).T - aim, d - 0.005, d); break }
    a = b
  }
  if (dA === null) throw new Error(say + 'no place on the door\'s circle sends him onto the slingshot\'s face ' + J.slingFrames + ' frames after the catch; the clean places take ' + (seen.length ? f3(Math.min(...seen)) + ' to ' + f3(Math.max(...seen)) : 'no') + ' frames')
  const A = wayA(dA)
  if (!A.ok) throw new Error(say + 'let go at ' + f3(A.th * deg) + ' degrees he meets ' + (A.h ? A.h.th.id : 'nothing'))
  const tA = t0 + A.Tc, tB = t0 + A.T
  const F = A.h.p, nF = A.h.n
  const along = sub(sl.c, sl.a)
  const share = (p, n) => dot(sub(sub(p, [n[0] * R, n[1] * R]), sl.a), along) / dot(along, along)

  // the kick at HQ's corner: its angle is sought near the plan's, the middle of the widest run of angles that take the plan's road
  const kick = (off) => { const aB = Math.atan2(nF[1], nF[0]) + off / deg; return road(F, [Math.cos(aB) * J.kick * P.full, Math.sin(aB) * J.kick * P.full], tB) }
  if (J.kick * P.full < half - 1e-9 || J.kick > 1 + 1e-9) throw new Error(say + 'the kick\'s pace is ' + J.kick + ' of full')
  // (TAKE_JAR_SEEK=middle,either side,step in the environment seeks wider for a trial and says every run it finds)
  const [seekAt, seekBy, seekStep] = process.env.TAKE_JAR_SEEK ? process.env.TAKE_JAR_SEEK.split(',').map(Number) : [J.kickOff, J.kickSeek, J.kickStep]
  let best = null, run = null, lost = null
  const runs = []
  for (let off = seekAt - seekBy; off <= seekAt + seekBy + 1e-9; off += seekStep) {
    const o = kick(off)
    if (o.ok) { if (run) run[1] = off; else runs.push(run = [off, off]); if (!best || run[1] - run[0] > best[1] - best[0]) best = run } else { run = null; if (!lost || o.i > lost.i) lost = { ...o, off } }
  }
  if (process.env.TAKE_JAR_SEEK) console.error(say + 'let go at ' + (A.th * deg).toFixed(6) + ' degrees, face part ' + f3(share(F, nF)) + '; runs of kicks that take the road: ' + runs.map((x) => f3(x[0]) + ' to ' + f3(x[1])).join(', '))
  if (!best) throw new Error(say + 'no kick within ' + seekBy + ' degrees of ' + seekAt + ' off the slingshot\'s square takes the road; the best, at ' + f3(lost.off) + ', meets ' + lost.met + ' where the road\'s blow ' + (lost.i + 1) + ' wants ' + J.road[lost.i].on)
  // of the run's kicks the one is laid that brings him back onto the slingshot's face at the plan's part of it (so the lap ends the same whatever the
  // step of the seek); where the plan gives no part, the middle of the run
  let off = (best[0] + best[1]) / 2
  const backPart = (x) => { const o = kick(x); if (!o.ok) return null; const h = o.rows[o.rows.length - 1]; return share(h.p, h.n) }
  if (J.backPart !== null && J.backPart !== undefined) {
    const tries = []
    for (let i = 0; i <= 40; i++) { const x = best[0] + ((best[1] - best[0]) * i) / 40, sh = backPart(x); if (sh !== null) tries.push([x, sh - J.backPart]) }
    off = tries.reduce((x, y) => (Math.abs(y[1]) < Math.abs(x[1]) ? y : x))[0]
    for (let i = 1; i < tries.length; i++) if (tries[i - 1][1] * tries[i][1] <= 0) { const x = root1((u) => (backPart(u) ?? tries[i][1] + J.backPart) - J.backPart, tries[i - 1][0], tries[i][0]); if (backPart(x) !== null) off = x; break }
    if (process.env.TAKE_JAR_SEEK) console.error(say + 'back on the face at parts ' + tries.filter((_, i) => i % 8 === 0).map((x) => (x[1] + J.backPart).toFixed(4)).join(' ') + ' along the run; laid at ' + off.toFixed(6) + ', part ' + (backPart(off) ?? NaN).toFixed(6))
  } else if (process.env.TAKE_JAR_SEEK) console.error(say + 'the run\'s middle brings him back onto the face at part ' + (backPart(off) ?? NaN).toFixed(6))
  if (Math.abs(off) > P.kickCone) throw new Error(say + 'the kick lies ' + f3(off) + ' degrees off the slingshot\'s square')
  const rows = kick(off).rows
  const aB = Math.atan2(nF[1], nF[0]) + off / deg
  const vK = [Math.cos(aB) * J.kick * P.full, Math.sin(aB) * J.kick * P.full]
  for (const x of rows) if (len(x.v) < J.least * P.full - 1e-9) throw new Error(say + 'after ' + x.name + ' his pace is ' + f3(len(x.v) / P.full) + ' of full, under ' + J.least)
  const home = rows[rows.length - 1]
  if (home.on !== J.on) throw new Error(say + 'the road\'s last blow must be the slingshot\'s, ' + J.on)

  // the slingshot's second kick: off its square near the plan's degrees, at the pace that brings him to the door's circle on the plan's frame; of
  // the angles tried the one is laid at which the wing meets him most head on
  const F2 = home.p, n2 = home.n, tR = home.t
  const back = (offB) => {
    const a2 = Math.atan2(n2[1], n2[0]) + offB / deg
    const wayB = (vB) => {
      const w = [Math.cos(a2) * vB, Math.sin(a2) * vB]
      const at2 = (u) => [F2[0] + w[0] * u, F2[1] + w[1] * u + 0.5 * g * u * u]
      const gap = (u) => len(sub(at2(u), door)) - r
      let u1 = 1 / (fps * 16)
      while (gap(u1) > 0) { u1 += 1 / (fps * 16); if (u1 > 1) return null }
      const T = root1(gap, u1 - 1 / (fps * 16), u1)
      return { vB, w, T, C: at2(T), vC: [w[0], w[1] + g * T] }
    }
    const miss = (v) => { const b = wayB(v); return b ? b.T - J.catchFrames / fps : 1 }
    if (miss(half) * miss(P.full) > 0) return { offB, why: 'kicked back between half and full pace he is at the door after ' + f3((wayB(P.full)?.T ?? NaN) * fps) + ' to ' + f3((wayB(half)?.T ?? NaN) * fps) + ' frames, not ' + J.catchFrames }
    const b = wayB(root1(miss, half, P.full))
    const hit = S.fly(F2, b.w, 0, tR, b.T - 1 / (fps * 8), slThing ?? null)
    if (hit) return { offB, why: 'kicked back, on the way to the door he strikes ' + hit.th.id + ' at ' + hit.p.map(f3) }
    const thC = Math.atan2(b.C[1] - door[1], b.C[0] - door[0])
    return { offB, B: b, thC, against: -dot(unit(b.vC), [-Math.sin(thC) * sense, Math.cos(thC) * sense]) }
  }
  let home2 = null, why = null
  for (let o = J.backOff - J.backSeek; o <= J.backOff + J.backSeek + 1e-9; o += J.backStep) {
    if (Math.abs(o) > P.kickCone) continue
    const b = back(o)
    if (b.B && (!home2 || b.against > home2.against)) home2 = b
    if (!b.B && Math.abs(o - J.backOff) < J.backStep / 2) why = b.why
  }
  if (!home2) throw new Error(say + 'no kick back within ' + J.backSeek + ' degrees of ' + J.backOff + ' off the slingshot\'s square brings him to the door in ' + J.catchFrames + ' frames' + (why ? '; at ' + J.backOff + ' ' + why : ''))
  const { B, thC, against, offB } = home2
  if (against < J.headOn) throw new Error(say + 'he meets the wing with only ' + f3(against) + ' of his way against its turning, at best, kicked back ' + f3(offB) + ' degrees off the slingshot\'s square')
  const tC = tR + B.T

  // laid: the wing's turn, the letting go, the kick, every blow of the road, the kick back and the catch
  const wS = (sense * vS) / r, wA = (sense * vA) / r
  const piece = [{ t: t0, a: [th0, wS, (wA - wS) / (2 * A.Tc), 0] }]
  legs.push({ t: t0, k: 'carry', st: 'door', c: door, r, z, th: piece })
  causes.push({ name: J.names.fling + '.' + k, t0, t1: tA })
  name(J.names.fling + '.' + k, tA, 'cue', at.id)
  legs.push({ t: tA, k: 'free', st: 'roll', p: A.X, v: A.v, acc: [0, g], z })
  name(J.names.kick, tB, 'blow', J.on)
  stop(tB, J.kickStop)
  legs.push({ t: tB, k: 'free', st: 'roll', p: F, v: vK, acc: [0, g], z })
  for (const x of rows) {
    const lastOne = x === home
    name(lastOne ? J.names.back + '.' + k : x.name, x.t, 'blow', x.on)
    stop(x.t, x.stop)
    legs.push({ t: x.t, k: 'free', st: 'roll', p: x.p, v: lastOne ? B.w : x.v, acc: [0, g], z })
  }
  name(J.names.catch + '.' + k, tC, 'blow', at.id)
  stop(tC, J.catchStop)
  const round = { k, on: J.on, jar: true, first: { t0, t1: tA, c: door, r, th: piece, w0: wS, w1: wA, wingBehind: Math.asin(R / r) }, fling: { t: tA, th: A.th, p: A.X, v: A.v }, sling: { t: tB, p: F, share: share(F, nF), v: vK, pace: len(vK) }, road: rows.map((x) => ({ name: x === home ? J.names.back + '.' + k : x.name, on: x.on, t: x.t, p: x.p, v: x.v, off: x.off })), back: { t: tR, p: F2, share: share(F2, n2), v: B.w, pace: B.vB }, catch: { t: tC, th: thC, p: B.C, v: B.vC, against }, stop: [tC, J.catchStop] }
  let was = tB
  notes.push(['THE JAR, lap', k, 'onto', J.on, 'let go at degrees', f3((((A.th * deg) % 360) + 360) % 360), 'part of its face', f3(round.sling.share), 'kicked degrees off its square', f3(off), 'the run of kicks that take the road, degrees', f3(best[0]), 'to', f3(best[1]), 'at', f3(J.kick), 'of full;', ...rows.flatMap((x) => { const gap = (x.t - was) * fps; was = x.t; return [x.name, 'on', x.on, 'frames after the blow before', f3(gap), 'at', x.p.map(f3), 'degrees off its square', f3(x.off), 'leaves at of full', f3(len(x.v) / P.full) + ';'] }), 'back on the face at part', f3(round.back.share), 'kicked back degrees off its square', f3(offB), 'at of full', f3(B.vB / P.full), 'frames to the door', f3(B.T * fps), 'against its turning', f3(against)])
  return { t: tC, th: thC, round }
}

// The bout with the jar's lap in it: the plan's first laps of the bout, the jar, then the rest of the bout less the laps the jar stands in place of,
// each numbered on. bout: the bout's own function (the caller's). With the word off it is the bout itself, untouched.
export const jarBout = (bout, H, at, Q, planFile = PLAN) => {
  const J = jarPlan(planFile)
  if (!J.theJar && !process.env.TAKE_JAR) return bout(H, at, Q)
  const before = bout(H, at, { ...Q, boutRounds: Q.boutRounds.slice(0, J.after) })
  const lap = jar(H, { ...at, t: before.t, th: before.th, k: at.k + J.after }, Q, planFile)
  const rest = bout(H, { ...at, t: lap.t, th: lap.th, k: at.k + J.after + 1 }, { ...Q, boutRounds: Q.boutRounds.slice(J.after + J.inPlaceOf) })
  return { t: rest.t, th: rest.th, rounds: [...before.rounds, lap.round, ...rest.rounds] }
}
