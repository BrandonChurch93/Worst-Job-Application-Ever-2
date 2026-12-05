// THE PLATES (one more lap of the door's bout, to the left): the wing carries him round to the door's down-table side and lets him go hard, up and to
// the left, at the boardroom's bank of plates. The plate he strikes falls: it leaves him the plan's part of his pace, and he stands on it the plan's
// frames. Slower, he rises onto the west end of the top left guide's wire, which turns him down the page, and he comes home to the door, where a wing
// meets him head on, on the door's down-table side.
// This file is called from the take's fifth span among the bout's laps (platesBout: the lap whose number the plan gives, in place of the plan's count
// of the bout's own); behind the word thePlates of its own plan (take-plan-plates.json), which is off: without the word it returns nothing, changes
// nothing, and every take is as it was. TAKE_PLATES=1 in the environment turns the word on for a trial.
// The road is an honest one: he flies by the take's own flight law and each thing turns him like a mirror. It is narrow (the wire's end is a point),
// so the place of the letting go is sought on every lay near the plan's: of the places that take the road and bring him home as the plan asks, the
// one is laid at which he is caught nearest the plan's place on the door. If no place does, the tool stops and says what he meets, or how he comes
// home, at the best place it tried. Every blow is handed to the take's clock, which sets it on a film picture.

import { readFileSync } from 'node:fs'

const PLAN = 'take-plan-plates.json'

export const platesPlan = (file = PLAN) => Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../../src/scenes/pinball/' + file, import.meta.url), 'utf8'))).map(([k, v]) => [k, v.v]))

// at: the last catch (its time t, his angle round the door th), the door's middle c, its circle's radius r, the sense of its turning, the floor under
// him z, the door's name id, the lap's number k; word: true where the caller lays the lap behind a word of its own, which then stands for this
// plan's (left out, this plan's word and the environment's alone decide). Q: the span's own numbers.
export const plates = (H, at, Q, planFile = PLAN) => {
  const J = platesPlan(planFile)
  if (!J.thePlates && !process.env.TAKE_PLATES && at.word !== true) return null
  const { S, P, g, fps, R, legs, causes, notes, name, sub, len, unit, root1, f3 } = H
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const deg = 180 / Math.PI
  const half = P.full / 2
  const door = at.c, r = at.r, sense = at.sense, z = at.z, k = at.k
  const stop = (t, n) => { if (typeof H.stop === 'function') H.stop(t, n ?? 0) }
  const say = 'The plates (lap ' + k + '): '
  const mirror = (v, m) => { const d = dot(v, m); return [v[0] - 2 * d * m[0], v[1] - 2 * d * m[1]] }
  const round360 = (a) => ((a % 360) + 360) % 360
  for (const x of J.road) if (!S.thing(0, x.on)) throw new Error(say + 'no such thing, ' + x.on)

  const vA = J.out * P.full
  if (J.in * P.full < half - 1e-9 || J.in > J.out + 1e-9 || J.out > J.most + 1e-9) throw new Error(say + 'the wing\'s paces are ' + J.in + ' and ' + J.out + ' of full; the most is ' + J.most)
  const t0 = at.t, th0 = at.th
  const skipDoor = S.thing(0, at.id) ?? null

  // one letting go, at the given degrees round the door: the wing's way there from the catch, then the road blow by blow against the plan's list, then
  // the way home onto the door's circle; what he meets where the list is left
  const way = (a, vS = J.in * P.full) => {
    let d = ((((a / deg - th0) * sense) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
    if (d < J.leastTurn / deg) d += 2 * Math.PI
    d += 2 * Math.PI * (J.turns ?? 0)
    const th = th0 + sense * d
    const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
    const v = [-Math.sin(th) * vA * sense, Math.cos(th) * vA * sense]
    const Tc = (2 * d * r) / (vS + vA)
    const o = { a, d, th, X, v, Tc, rows: [] }
    let q = X, w = v, t = t0 + Tc, skip = skipDoor
    for (let i = 0; i < J.road.length; i++) {
      const want = J.road[i]
      const h = S.fly(q, w, 0, t, 1.5, skip)
      if (!h || h.th.id !== want.on) return { ...o, ok: false, i, met: h ? h.th.id : 'nothing' }
      t += h.T
      const out = mirror(h.v, h.n).map((x) => x * (want.keep ?? 1))
      o.rows.push({ ...want, t, T: h.T, p: h.p, vIn: h.v, n: h.n, v: out, off: Math.acos(Math.min(1, Math.abs(dot(unit(h.v), h.n)))) * deg })
      q = h.p; w = out; skip = h.th
    }
    // home: the first moment his middle comes onto the door's circle, with nothing struck on the way
    const place = (u) => [q[0] + w[0] * u, q[1] + w[1] * u + 0.5 * g * u * u]
    const gap = (u) => len(sub(place(u), door)) - r
    const dt = 1 / (fps * 16)
    let u1 = dt
    while (gap(u1) > 0) { u1 += dt; if (u1 > 1.5) return { ...o, ok: false, i: J.road.length, met: 'nothing (he does not come to the door)' } }
    const T = root1(gap, u1 - dt, u1)
    const hit = S.fly(q, w, 0, t, T - 1 / (fps * 8), skip)
    if (hit) return { ...o, ok: false, i: J.road.length, met: hit.th.id }
    const C = place(T), vC = [w[0], w[1] + g * T]
    const thC = Math.atan2(C[1] - door[1], C[0] - door[0])
    const against = -dot(unit(vC), [-Math.sin(thC) * sense, Math.cos(thC) * sense])
    const downTable = Math.sin(thC) > 0
    return { ...o, ok: true, home: against >= J.headOn - 1e-9 && (!J.downTable || downTable), T, tC: t + T, C, vC, thC, against }
  }

  // the letting go is sought near the plan's place: the runs of places that take the road and come home as the plan asks; in the widest of them the
  // place at which he is caught nearest the plan's place on the door
  // (TAKE_PLATES_SEEK=middle,either side,step in the environment seeks wider for a trial and says every run it finds)
  const [seekAt, seekBy, seekStep] = process.env.TAKE_PLATES_SEEK ? process.env.TAKE_PLATES_SEEK.split(',').map(Number) : [J.letGo, J.letGoSeek, J.letGoStep]
  const miss = (o) => { const x = round360(o.thC * deg) - J.catchAt; return x > 180 ? x - 360 : x }
  let best = null, run = null, lost = null
  const runs = []
  for (let a = seekAt - seekBy; a <= seekAt + seekBy + 1e-9; a += seekStep) {
    const o = way(a)
    if (o.ok && o.home) { if (run) { run[1] = a; run[2].push(o) } else runs.push(run = [a, a, [o]]); if (!best || run[1] - run[0] > best[1] - best[0]) best = run }
    else { run = null; if (!lost || (o.i ?? J.road.length + 1) > (lost.i ?? J.road.length + 1) || (o.ok && lost.ok && o.against > lost.against)) lost = o }
  }
  if (process.env.TAKE_PLATES_SEEK) console.error(say + 'runs of places that take the road and come home: ' + runs.map((x) => f3(x[0]) + ' to ' + f3(x[1]) + ' (caught at ' + f3(round360(x[2][0].thC * deg)) + ' to ' + f3(round360(x[2][x[2].length - 1].thC * deg)) + ')').join(', '))
  if (!best) throw new Error(say + 'no letting go within ' + seekBy + ' degrees of ' + seekAt + ' round the door takes the road and comes home; the best, at ' + f3(lost.a) + ', ' + (lost.ok ? 'comes home at ' + f3(round360(lost.thC * deg)) + ' degrees round the door with ' + f3(lost.against) + ' of his way against the wing\'s turning (the plan asks ' + J.headOn + (J.downTable ? ', on the down-table side' : '') + ')' : 'meets ' + lost.met + ' where ' + (lost.i < J.road.length ? 'the road\'s blow ' + (lost.i + 1) + ' wants ' + J.road[lost.i].on : 'he should come home')))
  let A = best[2].reduce((x, y) => (Math.abs(miss(y)) < Math.abs(miss(x)) ? y : x))
  for (let i = 1; i < best[2].length; i++) {
    const x = best[2][i - 1], y = best[2][i]
    if (miss(x) * miss(y) > 0) continue
    const o = way(root1((a) => { const w = way(a); return w.ok ? miss(w) : miss(x) }, x.a, y.a))
    if (o.ok && o.home && Math.abs(miss(o)) <= Math.abs(miss(A))) A = o
  }
  // the wing's pace at the catch: where the plan lists frames from the catch to the first blow of the road, the first of them the wing can give with
  // his pace at the catch between half of full and the pace of the letting go; the letting go and the road are the same, only sooner or later
  let vS = J.in * P.full
  if (J.plateFrames && J.plateFrames.length) {
    const arc = 2 * A.d * r, fly1 = A.rows[0].T
    const paceFor = (n) => arc / (n / fps - fly1) - vA
    const n = J.plateFrames.find((x) => x / fps > fly1 && paceFor(x) >= half - 1e-9 && paceFor(x) <= vA + 1e-9)
    if (n === undefined) throw new Error(say + 'the wing cannot bring him onto ' + J.road[0].on + ' ' + J.plateFrames.join(' or ') + ' frames after the catch: between half pace and the pace of the letting go it takes ' + f3((arc / (half + vA) + fly1) * fps) + ' to ' + f3((arc / (2 * vA) + fly1) * fps) + ' frames')
    vS = paceFor(n)
    A = way(A.a, vS)
    if (!A.ok || !A.home) throw new Error(say + 'the road is lost when the wing\'s pace at the catch is set to ' + f3(vS / P.full) + ' of full')
  }
  for (const x of A.rows) if (len(x.v) < J.least * P.full - 1e-9) throw new Error(say + 'after ' + x.name + ' his pace is ' + f3(len(x.v) / P.full) + ' of full, under ' + J.least)

  // laid: the wing's turn, the letting go, every blow of the road, and the catch
  const tA = t0 + A.Tc, tC = A.tC
  const wS = (sense * vS) / r, wA = (sense * vA) / r
  const piece = [{ t: t0, a: [th0, wS, (wA - wS) / (2 * A.Tc), 0] }]
  legs.push({ t: t0, k: 'carry', st: 'door', c: door, r, z, th: piece })
  causes.push({ name: J.names.fling + '.' + k, t0, t1: tA })
  name(J.names.fling + '.' + k, tA, 'cue', at.id)
  legs.push({ t: tA, k: 'free', st: 'roll', p: A.X, v: A.v, acc: [0, g], z })
  for (const x of A.rows) {
    name(x.name, x.t, 'blow', x.on)
    stop(x.t, x.stop)
    legs.push({ t: x.t, k: 'free', st: 'roll', p: x.p, v: x.v, acc: [0, g], z })
  }
  name(J.names.catch + '.' + k, tC, 'blow', at.id)
  stop(tC, J.catchStop)
  const round = { k, on: J.road[0].on, plates: true, first: { t0, t1: tA, c: door, r, th: piece, w0: wS, w1: wA, wingBehind: Math.asin(R / r) }, fling: { t: tA, th: A.th, p: A.X, v: A.v }, road: A.rows.map((x) => ({ name: x.name, on: x.on, t: x.t, p: x.p, v: x.v, off: x.off })), catch: { t: tC, th: A.thC, p: A.C, v: A.vC, against: A.against }, stop: [tC, J.catchStop] }
  notes.push(['THE PLATES, lap', k, 'let go at degrees', f3(round360(A.th * deg)), 'at', f3(J.out), 'of full, taken at', f3(vS / P.full), 'frames in the door', f3(A.Tc * fps), 'the run of places that take the road and come home, degrees', f3(best[0]), 'to', f3(best[1]) + ';', ...A.rows.flatMap((x) => [x.name, 'on', x.on, 'frames after the blow before', f3(x.T * fps), 'at', x.p.map(f3), 'degrees off its square', f3(x.off), 'leaves at of full', f3(len(x.v) / P.full) + ';']), 'frames home', f3(A.T * fps), 'caught at degrees', f3(round360(A.thC * deg)), 'at of full', f3(len(A.vC) / P.full), 'against its turning', f3(A.against)])
  return { t: tC, th: A.thC, round }
}

// The bout with the plates' lap in it: where the plan's lap number falls among the laps this call lays, the bout's own laps before it, the plates,
// then the rest of the bout less the laps the plates stand in place of. bout: the bout's own function (the caller's). With the word off, or where the
// lap's number does not fall among these laps, it is the bout itself, untouched.
export const platesBout = (bout, H, at, Q, planFile = PLAN) => {
  const J = platesPlan(planFile)
  const i = J.lap - at.k
  if ((!J.thePlates && !process.env.TAKE_PLATES) || i < 0 || i >= Q.boutRounds.length) return bout(H, at, Q)
  const before = i > 0 ? bout(H, at, { ...Q, boutRounds: Q.boutRounds.slice(0, i) }) : { t: at.t, th: at.th, rounds: [] }
  const lap = plates(H, { ...at, t: before.t, th: before.th, k: J.lap }, Q, planFile)
  const left = Q.boutRounds.slice(i + J.inPlaceOf)
  const rest = left.length ? bout(H, { ...at, t: lap.t, th: lap.th, k: J.lap + 1 }, { ...Q, boutRounds: left }) : { t: lap.t, th: lap.th, rounds: [] }
  return { t: rest.t, th: rest.th, rounds: [...before.rounds, lap.round, ...rest.rounds] }
}
