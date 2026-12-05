// THE DOOR'S NEW END, the parts flown by pin_take_5 (rulings T131 em, et, fj, fw, gd, gh, gm): scratch, behind the plan's own words, in no pass.
// Three calls, each from a catch on the revolving door's circle, each in the shape of the bout's and the save's own calls (H, at, Q):
//   lap(H, at, Q)      lap 1: the wing lets him go at a slingshot, the slingshot kicks him back, the next wing meets him head on.
//   saves(H, at, Q)    the saves: the door throws him down the carpet, a Corporate flipper wakes and, raised into his line, bats him back up no
//                      slower than he came; the door catches him. One row of the plan for each bat, each with its own flipper.
//   goldOut(H, at, Q)  the end: the wing lets him go INWARD onto HQ's golden doors (a blow, a stand); the doors' kicker throws him straight down;
//                      the door's wing takes him in passing and turns him, adding no pace, onto the END of the dead left flipper (a blow, a
//                      stand); he slides off its end down to the level of the drain's head.
// at: { t, th, c, r, sense, z, id, k, head }: the moment and his angle round the post on the catch the call begins from, the door's middle, its
// circle, the sense of its turning, the floor under him, the door's name, the number the next names of the door carry, the drain's head.
// Q: the plan's words (take-plan-door5.json beside this file, read as { word: value }).
// Nothing here is laid from a row found beforehand: every call searches its own road from the catch it is given, by the take's own flight law, and
// stops with what it measured if the road is not there. He is never towed and never set: along the circle his pace changes evenly between the pace the
// wing's blow leaves him and the pace it lets him go at; every other stretch is a free roll under the slope.
// The frames between two blows are whole and even in true time wherever the plan asks a count, so the take's clock need not run slower to set a blow
// on its picture; where a count cannot be whole (the way out: the kick's pace is ruled) the notes say what the true count is.
// Each call hands back the door's own turning for its carries (first, turn), in the shape the take's generator reads: the wing that carries him stands
// behind his middle from each catch to each letting go.

import { makeSim } from './pinball-sim.mjs'

const DEG = 180 / Math.PI
const TURN = 2 * Math.PI
const norm = (a) => ((a % TURN) + TURN) % TURN
const within = (a, from, to) => { const x = norm(a) * DEG; return from <= to ? x >= from - 1e-9 && x <= to + 1e-9 : x >= from - 1e-9 || x <= to + 1e-9 }
const numbered = (kind, k) => (k <= 1 ? kind : kind + '.' + k)

// a track's angle at a moment: pieces { t, a: [angle, rate] }, degrees and degrees a second
const trackAt = (pieces, time) => {
  let c = pieces[0]
  for (const x of pieces) if (x.t <= time + 1e-12) c = x
  return (c.a[0] ?? 0) + (c.a[1] ?? 0) * (time - c.t)
}

const tools = (H, at) => {
  const { g, fps, sub, len, unit, root1 } = H
  const c = at.c, r = at.r, sense = at.sense
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const on = (th) => [c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)]
  const tan = (th) => [-Math.sin(th) * sense, Math.cos(th) * sense]
  const pos = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
  // a free roll from outside the door's circle onto it: the time, the place, his way there, his angle round the post, the part of his way that
  // runs against the door's turning
  const home = (F, w) => {
    const gap = (u) => len(sub(pos(F, w, u), c)) - r
    const step = 1 / (fps * 16)
    let u1 = step
    while (gap(u1) > 0) { u1 += step; if (u1 > 1) return null }
    const T = root1(gap, u1 - step, u1), C = pos(F, w, T), vC = [w[0], w[1] + g * T]
    const th = Math.atan2(C[1] - c[1], C[0] - c[0])
    return { T, C, vC, th, against: -dot(unit(vC), tan(th)) }
  }
  // how far round, in the door's sense, from one angle to a bearing given in degrees
  const round = (th0, bearing, turns = 0) => norm((bearing / DEG - th0) * sense) + TURN * turns
  // the time down to the level of the drain's head, and how far beside the head he comes
  const toHead = (p, v) => {
    const D = v[1] * v[1] + 2 * g * (at.head[1] - p[1])
    if (D < 0) return null
    const u = (-v[1] + Math.sqrt(D)) / g
    return u > 0 ? { u, miss: p[0] + v[0] * u - at.head[0], v: [v[0], v[1] + g * u] } : null
  }
  const stand = (t, n) => { if (n > 0 && typeof H.stop === 'function') H.stop(t, n) }
  return { c, r, sense, dot, on, tan, pos, home, round, toHead, stand, wingBehind: Math.asin(H.R / r) }
}

// LAP 1: the plan's row lap5. From the catch the wing takes him round to a place in the row's window of bearings (goFrom to goTo, degrees round the
// post from the table's right, in the door's sense), lets him go along the circle at the row's pace (out); he strikes the slingshot's face the row's
// frames after the catch (slingFrames); the slingshot kicks him, no slower than he came times the row's part (keep) and no faster than kickMost, the
// row's frames back to the circle (catchFrames), where he meets the wing with at least the row's part of his way against its turning (headOn) inside
// the row's window (catchFrom to catchTo). Of all such roads the one that meets the wing most head on is laid.
export const lap = (H, at, Q) => {
  const { L, S, P, g, fps, legs, causes, notes, name, len, root1, f3 } = H
  const K = tools(H, at), q = Q.lap5
  const say = 'Lap 1 (' + q.on + '): '
  const face = L.table.slings.find((x) => x.id === q.on)
  if (!face) throw new Error(say + 'no such slingshot')
  const skipDoor = S.thing(0, at.id) ?? null, skipFace = S.thing(0, q.on) ?? null
  const vA = q.out * P.full
  if (vA > P.full + 1e-9) throw new Error(say + 'the wing would let him go faster than full')
  const t0 = at.t, th0 = at.th
  const seen = { faces: 0, carried: 0, kicked: 0, clear: 0 }
  let best = null
  for (const slingFrames of [].concat(q.slingFrames)) {
  if (best) break
  for (const turns of [].concat(q.turns ?? 0)) for (let a = q.goFrom; a <= q.goTo + 1e-9; a += q.goStep) {
    const d = K.round(th0, a, turns)
    if (d < 1e-3) continue
    const th = th0 + K.sense * d, X = K.on(th), v = K.tan(th).map((x) => x * vA)
    const h = S.fly(X, v, 0, t0, 1, skipDoor)
    if (!h || h.th.id !== q.on) continue
    seen.faces++
    const Tc = slingFrames / fps - h.T
    if (Tc <= 0) continue
    const vS = (2 * d * K.r) / Tc - vA
    if (vS < q.inLeast * P.full - 1e-9 || vS > vA + 1e-9) continue
    seen.carried++
    const F = h.p, nF = h.n, came = len(h.v)
    const lo = Math.max(q.kickLeast * P.full, q.keep * came), hi = q.kickMost * P.full
    if (lo > hi + 1e-9) continue
    for (let off = -q.cone; off <= q.cone + 1e-9; off += q.offStep) {
      const aB = Math.atan2(nF[1], nF[0]) + off / DEG
      const way = (vB) => K.home(F, [Math.cos(aB) * vB, Math.sin(aB) * vB])
      const miss = (vB) => { const b = way(vB); return b ? b.T - q.catchFrames / fps : 1 }
      if (miss(lo) * miss(hi) > 0) continue
      const vB = root1(miss, lo, hi), B = way(vB)
      if (!B || Math.abs(B.T - q.catchFrames / fps) > 1e-6) continue
      seen.kicked++
      if (B.against < q.headOn || !within(B.th, q.catchFrom, q.catchTo)) continue
      const w = [Math.cos(aB) * vB, Math.sin(aB) * vB]
      if (S.fly(F, w, 0, t0 + slingFrames / fps, B.T - 1 / (fps * 8), skipFace)) continue
      seen.clear++
      if (!best || B.against > best.B.against) best = { d, th, X, v, h, Tc, vS, F, nF, came, off, vB, w, B, slingFrames }
    }
  }
  }
  if (!best) throw new Error(say + 'no road from the catch at ' + f3(norm(th0) * DEG) + ' degrees: let go inside the window he strikes the face from ' + seen.faces + ' places, ' + seen.carried + ' of them the plan\'s frames after the catch at a lawful pace, kicked back on the frame ' + seen.kicked + ' ways, clear and head on ' + seen.clear)
  const o = best, k = at.k
  const tA = t0 + o.Tc, tB = t0 + o.slingFrames / fps, tC = tB + o.B.T
  const wS = (K.sense * o.vS) / K.r, wA = (K.sense * vA) / K.r
  const piece = [{ t: t0, a: [th0, wS, (wA - wS) / (2 * o.Tc), 0] }]
  legs.push({ t: t0, k: 'carry', st: 'door', c: K.c, r: K.r, z: at.z, th: piece })
  causes.push({ name: numbered('doorFling', k), t0, t1: tA })
  name(numbered('doorFling', k), tA, 'cue', at.id)
  legs.push({ t: tA, k: 'free', st: 'roll', p: o.X, v: o.v, acc: [0, g], z: at.z })
  name(numbered('slingBack', k), tB, 'blow', q.on)
  K.stand(tB, q.slingStand ?? 0)
  legs.push({ t: tB, k: 'free', st: 'roll', p: o.F, v: o.w, acc: [0, g], z: at.z })
  name(numbered('doorCatch', k), tC, 'blow', at.id)
  if (q.floor) name(q.floor, tC, 'cue', Q.floorsOn)
  K.stand(tC, q.stand)
  const along = H.sub(face.c, face.a)
  const round = { k, on: q.on, first: { t0, t1: tA, c: K.c, r: K.r, th: piece, w0: wS, w1: wA, wingBehind: K.wingBehind }, fling: { t: tA, th: o.th, p: o.X, v: o.v }, sling: { t: tB, p: o.F, share: K.dot(H.sub(o.F, face.a), along) / K.dot(along, along), v: o.w, pace: o.vB }, catch: { t: tC, th: o.B.th, p: o.B.C, v: o.B.vC, against: o.B.against }, stop: [tC, q.stand] }
  notes.push(['LAP 1 onto', q.on, 'taken at degrees', f3(norm(th0) * DEG), 'at of full', f3(o.vS / P.full), 'degrees round', f3(o.d * DEG), 'frames round', f3(o.Tc * fps), 'let go at degrees', f3(norm(o.th) * DEG), 'at of full', f3(vA / P.full), 'frames to the face', f3(o.h.T * fps), 'part of its face', f3(round.sling.share), 'he comes at of full', f3(o.came / P.full), 'kicked degrees off its square', f3(o.off), 'at of full', f3(o.vB / P.full), 'frames back', f3(o.B.T * fps), 'meets the circle at degrees', f3(norm(o.B.th) * DEG), 'part of his way against the turning', f3(o.B.against), 'stands', q.stand, 'roads found clear and head on', seen.clear])
  return { t: tC, th: o.B.th, rounds: [round], stood: q.stand }
}

// THE SAVES: the plan's rows save5, one for each bat. A row names its flipper; the door throws him along the circle at the row's pace (out) from a
// place in the row's window of bearings (goFrom to goTo); the flipper, some degrees up its swing (between atFrom and atTo), stands in his line and he
// meets it the row's frames after the catch (batFrames); it bats him at his own pace times the row's part (keep, never under one; never over the
// row's most, which is a ruling's own figure) and so far off its square that he is back on the circle the row's frames later (upFrames), head on
// (headOn) inside the row's window (catchFrom to catchTo). Of all such roads the row's word prefer picks one: 'low' the bat nearest the drain,
// else the catch most head on. Every flight is flown against the flippers where their tracks have them at that moment.
export const saves = (H, at, Q) => {
  const { L, P, g, fps, R, legs, causes, notes, name, len, root1, f3 } = H
  const K = tools(H, at)
  const rest = L.FLIP.rest, up = L.FLIP.up
  const tracks = at.tracks ?? {}
  const moving = makeSim(L, g, R, fps, (j, time) => (tracks[j] ? trackAt(tracks[j], time) : rest))
  const stills = new Map()
  const still = (index, a) => { const key = index + ':' + a.toFixed(4); if (!stills.has(key)) stills.set(key, makeSim(L, g, R, fps, (j) => (j === index ? a : rest))); return stills.get(key) }
  let t0 = at.t, th0 = at.th
  const bats = []
  Q.save5.forEach((q, i) => {
    const k = at.k + i, n = (at.n ?? 1) + i
    const say = 'The save, bat ' + n + ' (' + q.flipper + '): '
    const flip = L.table.flippers.find((x) => x.id === q.flipper)
    if (!flip || flip.tier !== 0) throw new Error(say + 'no such flipper on Corporate')
    const track = (tracks[flip.index] ??= [{ t: 0, a: [rest] }])
    const rate = (up - rest) / q.swing
    const seen = { met: 0, carried: 0, over: 0, least: Infinity, batted: 0, headOn: 0, ups: [Infinity, 0] }
    const found = []
    const outs = [].concat(q.out), counts = [].concat(q.batFrames), wholes = [].concat(q.turns ?? 0)
    outs.forEach((out, iOut) => {
      const vOut = out * P.full
      for (let a = q.goFrom; a <= q.goTo + 1e-9; a += q.goStep) {
        const d0 = K.round(th0, a, 0)
        const th = th0 + K.sense * d0, X = K.on(th), v = K.tan(th).map((x) => x * vOut)
        if (v[1] <= 0) continue
        for (let fa = q.atFrom; fa <= q.atTo + 1e-9; fa += q.atStep) {
          const h = still(flip.index, fa).fly(X, v, 0, 0, 1, null)
          if (!h || h.th.id !== flip.id) continue
          seen.met++
          // the carries that bring him there on a frame of the plan at a lawful pace
          const carries = []
          counts.forEach((batFrames, iBat) => { for (const turns of wholes) {
            const d = d0 + TURN * turns, Tc = batFrames / fps - h.T
            if (d < 1e-3 || Tc <= 0) continue
            const vIn = (2 * d * K.r) / Tc - vOut
            if (vIn >= q.inLeast * P.full - 1e-9 && vIn <= vOut + 1e-9) carries.push({ batFrames, d, Tc, vIn, rank: iOut * 100 + iBat })
          } })
          if (!carries.length) continue
          seen.carried++
          const F = h.p, nF = h.n, came = len(h.v), vB = q.keep * came
          if (vB > q.most * P.full + 1e-6) { seen.over++; seen.least = Math.min(seen.least, vB / P.full); continue }
          const way = (off) => { const aB = Math.atan2(nF[1], nF[0]) + off / DEG; return K.home(F, [Math.cos(aB) * vB, Math.sin(aB) * vB]) }
          const miss = (off) => { const b = way(off); return b ? b.T - q.upFrames / fps : 1 }
          for (let off = -q.cone; off <= q.cone; off += 4) { const b = way(off); if (b) { seen.ups[0] = Math.min(seen.ups[0], b.T * fps); seen.ups[1] = Math.max(seen.ups[1], b.T * fps) } }
          let m0 = miss(-q.cone)
          for (let off = -q.cone + q.offStep; off <= q.cone + 1e-9; off += q.offStep) {
            const m1 = miss(off)
            if (m0 * m1 <= 0 && Math.abs(m0) < 0.9 && Math.abs(m1) < 0.9) {
              const x = root1(miss, off - q.offStep, off), B = way(x)
              if (B && Math.abs(B.T - q.upFrames / fps) < 1e-6) {
                seen.batted++
                if (B.against >= q.headOn && within(B.th, q.catchFrom, q.catchTo)) { seen.headOn++; const aB = Math.atan2(nF[1], nF[0]) + x / DEG; for (const c of carries) found.push({ vOut, ...c, th: th0 + K.sense * c.d, X, v, fa, h, F, nF, came, vB, off: x, w: [Math.cos(aB) * vB, Math.sin(aB) * vB], B }) }
              }
            }
            m0 = m1
          }
        }
      }
    })
    const liking = (x, y) => (q.prefer === 'low' ? y.F[1] - x.F[1] : q.prefer === 'square' ? Math.abs(x.off) - Math.abs(y.off) : y.B.against - x.B.against)
    found.sort((x, y) => x.rank - y.rank || liking(x, y))
    if (H.rows) H.rows.push(...found.map((x) => [n, x.vOut / P.full, x.batFrames, norm(x.th) * DEG, x.fa, x.F[0], x.F[1], x.off, x.vB / P.full, norm(x.B.th) * DEG, x.B.against, x.Tc * fps].map((v) => +v.toFixed(2))))
    // the first of them that holds against the flipper in its swing
    let o = null, why = ''
    const whys = new Map()
    const no = (w) => { why = w; const key = w.replace(/ at [-0-9., ]+$/, '').replace(/after [0-9.]+ frames/, ''); whys.set(key, (whys.get(key) ?? 0) + 1) }
    for (const x of found) {
      const tH = t0 + x.Tc, tBat = t0 + x.batFrames / fps
      const tWake = tBat - (x.fa - rest) / rate
      const last = track[track.length - 1]
      if (tWake < last.t - 1e-9 || Math.abs(trackAt(track, tWake) - rest) > 1e-6) { no('the flipper is not back at rest when its swing must begin'); continue }
      const mark = track.length
      track.push({ t: tWake, a: [rest, rate] }, { t: tWake + q.swing, a: [up] })
      const hm = moving.fly(x.X, x.v, 0, tH, 1, null)
      const hitB = hm && hm.th.id === flip.id && Math.abs(hm.T - x.h.T) <= 1 / (fps * 16) ? moving.fly(x.F, x.w, 0, tBat, x.B.T - 1 / (fps * 8), moving.thing(0, flip.id)) : null
      if (!hm || hm.th.id !== flip.id || Math.abs(hm.T - x.h.T) > 1 / (fps * 16)) no('against the swinging flipper he first meets ' + (hm ? hm.th.id + ' after ' + f3(hm.T * fps) : 'nothing') + ' frames')
      else if (hitB) no('batted back he strikes ' + hitB.th.id + ' at ' + hitB.p.map(f3))
      else { o = { ...x, tH, tBat, tWake }; break }
      track.length = mark
    }
    if (!o) throw new Error(say + 'no road from the catch at ' + f3(norm(th0) * DEG) + ' degrees: thrown inside the window he meets the flipper ' + seen.met + ' ways, ' + seen.carried + ' of them the plan\'s frames after the catch at a lawful pace, batted back on the frame ' + seen.batted + ' ways, head on inside the window ' + seen.headOn + '; ' + seen.over + ' ways the bat at his own pace would be over the row\'s most (the least of them ' + f3(seen.least) + ' of full); the bats flown reach the circle in ' + seen.ups.map(f3).join(' to ') + ' frames' + (why ? '; those failed so: ' + [...whys].map(([w, n]) => n + ' ' + w).join('; ') : ''))
    const vOut = o.vOut
    const tC = o.tBat + o.B.T
    const w0 = (K.sense * o.vIn) / K.r, w1 = (K.sense * vOut) / K.r
    const piece = [{ t: t0, a: [th0, w0, (w1 - w0) / (2 * o.Tc), 0] }]
    legs.push({ t: t0, k: 'carry', st: 'door', c: K.c, r: K.r, z: at.z, th: piece })
    causes.push({ name: 'doorHurl.' + n, t0, t1: o.tH })
    name('doorHurl.' + n, o.tH, 'cue', at.id)
    legs.push({ t: o.tH, k: 'free', st: 'roll', p: o.X, v: o.v, acc: [0, g], z: at.z })
    name(numbered('flipperWake', n), o.tWake, 'cue', flip.id)
    name('saveBat.' + n, o.tBat, 'blow', flip.id)
    K.stand(o.tBat, q.stand ?? 0)
    legs.push({ t: o.tBat, k: 'free', st: 'roll', p: o.F, v: o.w, acc: [0, g], z: at.z })
    name(numbered('doorCatch', k), tC, 'blow', at.id)
    if (q.mark) name(q.mark, tC, 'cue', at.id)
    if (q.floor) name(q.floor, tC, 'cue', Q.floorsOn)
    K.stand(tC, q.catchStand)
    // the flipper falls back to its rest after the row's frames up; the last of the rows falls dead and is named so
    const tDrop = Math.max(o.tWake + q.swing, o.tBat) + q.hold / fps
    track.push({ t: tDrop, a: [up, (rest - up) / q.fall] }, { t: tDrop + q.fall, a: [rest] })
    if (i === Q.save5.length - 1) name('flipperDead', tDrop, 'cue', flip.id)
    bats.push({ n, k, flipper: { id: flip.id, index: flip.index }, turn: { t0, t1: o.tH, c: K.c, r: K.r, th: piece, w0, w1, wingBehind: K.wingBehind }, hurl: { t: o.tH, th: o.th, p: o.X, v: o.v }, wake: o.tWake, bat: { t: o.tBat, p: o.F, n: o.nF, at: o.fa, v: o.w, pace: o.vB, came: o.came }, catch: { t: tC, th: o.B.th, p: o.B.C, v: o.B.vC, against: o.B.against }, drop: tDrop, stops: [[o.tBat, q.stand ?? 0], [tC, q.catchStand]] })
    notes.push(['THE SAVE, bat', n, 'by', flip.id, 'taken at degrees', f3(norm(th0) * DEG), 'at of full', f3(o.vIn / P.full), 'degrees round', f3(o.d * DEG), 'frames round', f3(o.Tc * fps), 'thrown at degrees', f3(norm(o.th) * DEG), 'at of full', f3(vOut / P.full), 'frames down', f3(o.h.T * fps), 'meets the flipper at', o.F.map(f3), 'the flipper degrees', f3(o.fa), 'woken frames before', f3((o.tBat - o.tWake) * fps), 'degrees off its square he comes', f3(Math.acos(Math.min(1, -K.dot(H.unit(o.h.v), o.nF))) * DEG), 'he comes at of full', f3(o.came / P.full), 'batted at of full', f3(o.vB / P.full), 'degrees off its square', f3(o.off), 'frames up', f3(o.B.T * fps), 'meets the circle at degrees', f3(norm(o.B.th) * DEG), 'part of his way against the turning', f3(o.B.against), 'stands on the bat', q.stand ?? 0, 'on the catch', q.catchStand, 'the flipper falls from frames after the bat', f3((tDrop - o.tBat) * fps), 'roads found', found.length])
    t0 = tC
    th0 = o.B.th
  })
  return { t: t0, th: th0, bats, tracks, stood: Q.save5[Q.save5.length - 1].catchStand }
}

// THE GOLD AND THE WAY OUT: the plan's row gold5.
// In: from the catch the wing takes him round to the row's bearing (go) and lets him go along the circle, inward, at the row's pace (out); he strikes
// HQ's front inside the golden doors' own circle the row's frames after the catch (goldFrames): goldStrike, a stand. On the circle his rim overlaps
// the left globe lamp's a little between two bearings; that overlap is the approved layout's own (every carried turn of the laid take has it) and no
// blow is flown on the lamp: a flight let go from there is flown past it.
// Out: the doors' kicker throws him straight down the page at the row's pace (kick). He crosses the door's circle; the wing behind him takes him
// (doorBat, a blow in passing, no stand) and turns him at that same pace, adding none, to the bearing from which, let go along the circle, he lands on
// the END of the dead left flipper, slides off it (the dead flipper keeps the row's parts of his pace: spring square to it, along beside it) and is
// at the level of the drain's head the row's frames after the thud (drainFrames). flipperThud, a stand.
// The door through all this is one wing's turning, handed back as one record: it carries him to the let-go, dips while he is away at the gold
// doors, quickens from the kick's own moment (not before it) to his pace at the take, and carries him out. The row's word gapAt says at how many
// degrees the wing a quarter AHEAD of the carrying one stands on goldStrike's moment; the dip is reckoned from it.
export const goldOut = (H, at, Q) => {
  const { L, S, P, g, fps, R, legs, causes, notes, name, len, sub, unit, root1, f3 } = H
  const K = tools(H, at), q = Q.gold5
  const say = 'The gold and the way out: '
  const doors = L.table.holds.find((x) => x.id === q.doors)
  if (!doors) throw new Error(say + 'no such kicker, ' + q.doors)
  const flip = L.table.flippers.find((x) => x.id === q.thudOn)
  if (!flip) throw new Error(say + 'no such flipper, ' + q.thudOn)
  const rest = L.FLIP.rest
  const tracks = at.tracks ?? {}
  const moving = makeSim(L, g, R, fps, (j, time) => (tracks[j] ? trackAt(tracks[j], time) : rest))
  const skipDoor = S.thing(0, at.id) ?? null
  const t0 = at.t, th0 = at.th, k = at.k
  // in
  const d = K.round(th0, q.go, q.turns ?? 0)
  const thA = th0 + K.sense * d, XA = K.on(thA), vA = q.out * P.full, vXA = K.tan(thA).map((x) => x * vA)
  const lamp = L.table.posts.find((x) => x.id === q.lamp)
  const inLamp = lamp && len(sub(XA, lamp.c)) < R + lamp.r
  const hG = S.fly(XA, vXA, 0, t0, 1, inLamp ? S.thing(0, q.lamp) : skipDoor)
  if (!hG || hG.th.id !== q.front) throw new Error(say + 'let go at ' + q.go + ' degrees he meets ' + (hG ? hG.th.id + ' at ' + hG.p.map(f3) : 'nothing'))
  if (len(sub(hG.p, doors.c)) > doors.r + 1e-6) throw new Error(say + 'he strikes HQ\'s front ' + f3(len(sub(hG.p, doors.c))) + ' balls from the kicker\'s middle, outside its circle')
  const lawful = (n) => { const Tc = n / fps - hG.T, v = Tc > 0 ? (2 * d * K.r) / Tc - vA : NaN; return v >= q.inLeast * P.full - 1e-9 && v <= vA + 1e-9 }
  const goldFrames = [].concat(q.goldFrames).find(lawful)
  if (goldFrames === undefined) throw new Error(say + 'from the catch at ' + f3(norm(th0) * DEG) + ' degrees the wing cannot bring him to the gold blow on the plan\'s frame (the flight alone takes ' + f3(hG.T * fps) + ' frames): ' + [].concat(q.goldFrames).map((n) => n + ' frames ask a catch between ' + [vA, q.inLeast * P.full].map((x) => f3(norm(thA - K.sense * (((n / fps - hG.T) * (x + vA)) / (2 * K.r))) * DEG)).join(' and ') + ' degrees').join('; '))
  const TcA = goldFrames / fps - hG.T
  const vS = (2 * d * K.r) / TcA - vA
  const tA = t0 + TcA, tG = t0 + goldFrames / fps
  const wS = (K.sense * vS) / K.r, wA = (K.sense * vA) / K.r
  const pieceA = { t: t0, a: [th0, wS, (wA - wS) / (2 * TcA), 0] }
  legs.push({ t: t0, k: 'carry', st: 'door', c: K.c, r: K.r, z: at.z, th: [pieceA] })
  causes.push({ name: numbered('doorFling', k), t0, t1: tA })
  name(numbered('doorFling', k), tA, 'cue', at.id)
  legs.push({ t: tA, k: 'free', st: 'roll', p: XA, v: vXA, acc: [0, g], z: at.z })
  name('goldStrike', tG, 'blow', q.doors)
  if (q.floor) name(q.floor, tG, 'cue', Q.floorsOn)
  K.stand(tG, q.stand)
  // out: the kick, straight down the page; the two leaves are its seen striker and go with him: their cue is the first picture he has moved on
  const pG = hG.p, wK = [0, q.kick * P.full]
  name('goldKick', tG + 2e-6, 'cue', q.doors)
  legs.push({ t: tG, k: 'free', st: 'roll', p: pG, v: wK, acc: [0, g], z: at.z })
  const inside = (u) => len(sub(K.pos(pG, wK, u), K.c)) - K.r
  if (inside(0) <= 0) throw new Error(say + 'on the golden doors he is already inside the door\'s circle')
  let u1 = 1 / (fps * 16)
  while (inside(u1) > 0) { u1 += 1 / (fps * 16); if (u1 > 0.5) throw new Error(say + 'kicked straight down he does not cross the door\'s circle') }
  const TE = root1(inside, u1 - 1 / (fps * 16), u1), E = K.pos(pG, wK, TE), vE = len([wK[0], wK[1] + g * TE])
  const tE = tG + TE
  let thE = Math.atan2(E[1] - K.c[1], E[0] - K.c[0])
  while ((thE - thA) * K.sense < 0) thE += K.sense * TURN
  while ((thE - thA) * K.sense >= TURN) thE -= K.sense * TURN
  const hitK = S.fly(pG, wK, 0, tG, TE - 1 / (fps * 8), S.thing(0, q.front))
  if (hitK) throw new Error(say + 'kicked down, before the door\'s circle he strikes ' + hitK.th.id + ' at ' + hitK.p.map(f3))
  // the let-go: along the circle onto the dead flipper's end; the bearing is the one that brings him to the drain's level on the row's frame
  const flipThing = moving.thing(0, flip.id)
  const end = (dL) => {
    const th = thE + K.sense * dL, X = K.on(th), v = K.tan(th).map((x) => x * vE), tL = tE + (dL * K.r) / vE
    const h = moving.fly(X, v, 0, tL, 1, skipDoor)
    if (!h || h.th.id !== flip.id) return { ok: false, h }
    const vn = K.dot(h.v, h.n), beside = sub(h.v, [h.n[0] * vn, h.n[1] * vn])
    const w = [beside[0] * q.along - h.n[0] * vn * q.spring, beside[1] * q.along - h.n[1] * vn * q.spring]
    const D = K.toHead(h.p, w)
    if (!D) return { ok: false, h }
    const h2 = moving.fly(h.p, w, 0, tL + h.T, D.u - 1 / (fps * 8), flipThing)
    return { ok: !h2 || Q.outThrough.includes(h2.th.id), dL, th, X, v, tL, h, w, D, h2, off: Math.acos(Math.min(1, Math.abs(vn) / len(h.v))) * DEG, kept: len(w) / len(h.v) }
  }
  const missD = (dL) => { const e = end(dL); return e.ok ? e.D.u - q.drainFrames / fps : NaN }
  let dL = null
  const tried = []
  let a = missD(q.letFrom / DEG)
  for (let x = q.letFrom + q.letStep; x <= q.letTo + 1e-9; x += q.letStep) {
    const b = missD(x / DEG)
    if (!Number.isNaN(b)) tried.push(b * fps + q.drainFrames)
    if (!Number.isNaN(a) && !Number.isNaN(b) && a * b <= 0) { dL = root1(missD, (x - q.letStep) / DEG, x / DEG); break }
    a = b
  }
  if (dL === null) throw new Error(say + 'turned ' + q.letFrom + ' to ' + q.letTo + ' degrees on the wing and let go, no place brings him off the flipper\'s end to the drain\'s level ' + q.drainFrames + ' frames after the thud; the places that reach it take ' + (tried.length ? f3(Math.min(...tried)) + ' to ' + f3(Math.max(...tried)) : 'no') + ' frames')
  const o = end(dL)
  if (!o.ok) throw new Error(say + 'the let-go found does not hold')
  if (o.off < q.offLeast - 1e-6 || o.off > q.offMost + 1e-6) throw new Error(say + 'he lands on the flipper\'s end ' + f3(o.off) + ' degrees off its square, outside ' + q.offLeast + ' to ' + q.offMost)
  const tT = o.tL + o.h.T
  if (Math.abs(trackAt(tracks[flip.index] ?? [{ t: 0, a: [rest] }], tT) - rest) > 1e-6) throw new Error(say + 'the flipper is not at rest on the thud')
  const wE = (K.sense * vE) / K.r
  const pieceE = { t: tE, a: [thE, wE, 0, 0] }
  name('doorBat', tE, 'blow', at.id)
  legs.push({ t: tE, k: 'carry', st: 'door', c: K.c, r: K.r, z: at.z, th: [pieceE] })
  causes.push({ name: numbered('doorFling', k + 1), t0: tE, t1: o.tL })
  name(numbered('doorFling', k + 1), o.tL, 'cue', at.id)
  legs.push({ t: o.tL, k: 'free', st: 'roll', p: o.X, v: o.v, acc: [0, g], z: at.z })
  name('flipperThud', tT, 'blow', flip.id)
  K.stand(tT, q.thudStand)
  legs.push({ t: tT, k: 'free', st: 'roll', p: o.h.p, v: o.w, acc: [0, g], z: at.z })
  const tD = tT + o.D.u
  // the door's own turning, the carrying wing's angle told as his would be were he on it throughout: carry, dip, quicken from the kick, carry
  const T1 = tG - tA, T2 = TE
  const vG = (q.gapAt - 90) / DEG + K.sense * K.wingBehind
  let D1 = (vG - thA) * K.sense
  while (D1 < 0) D1 += TURN
  while (D1 >= TURN) D1 -= TURN
  const D2 = (thE - thA) * K.sense - D1
  const rA = Math.abs(wA), rE = Math.abs(wE)
  const dip = (D2 / T2 - rE / 3) * 1.5
  if (!(D2 > 0) || dip < 0) throw new Error(say + 'the door cannot stand with its gap at ' + q.gapAt + ' degrees on the gold blow and be at his back at the take: it would have to turn back (the dip ' + f3(dip * DEG / fps) + ' degrees a frame)')
  if (dip > rA + 1e-9) throw new Error(say + 'with its gap at ' + q.gapAt + ' degrees on the gold blow the door does not dip: it would turn at ' + f3(dip * DEG / fps) + ' degrees a frame on the kick')
  const c2 = (3 * D1 - (2 * rA + dip) * T1) / (T1 * T1), c3 = ((rA + dip) * T1 - 2 * D1) / (T1 * T1 * T1)
  for (let j = 0; j <= 32; j++) { const u = (T1 * j) / 32; if (rA + 2 * c2 * u + 3 * c3 * u * u < -1e-9) throw new Error(say + 'on its way to the dip the door would turn back') }
  const s = K.sense
  const turn = { t0, t1: o.tL, c: K.c, r: K.r, th: [pieceA, { t: tA, a: [thA, s * rA, s * c2, s * c3] }, { t: tG, a: [thA + s * D1, s * dip, 0, (s * (rE - dip)) / (3 * T2 * T2)] }, pieceE], w0: wS, w1: wE, wingBehind: K.wingBehind }
  notes.push(['THE GOLD: taken at degrees', f3(norm(th0) * DEG), 'at of full', f3(vS / P.full), 'degrees round', f3(d * DEG), 'frames round', f3(TcA * fps), 'let go at degrees', f3(norm(thA) * DEG), 'at of full', f3(vA / P.full), inLamp ? 'flown past the lamp his rim overlaps on the circle' : 'clear of the lamp', 'frames to the doors', f3(hG.T * fps), 'strikes HQ\'s front at', pG.map(f3), 'balls from the kicker\'s middle', f3(len(sub(pG, doors.c))), 'degrees off its square', f3(Math.acos(Math.min(1, Math.abs(K.dot(unit(hG.v), hG.n)))) * DEG), 'stands', q.stand])
  notes.push(['THE WAY OUT: kicked straight down at of full', f3(q.kick), 'frames to the door\'s circle', f3(TE * fps), 'crosses it at', E.map(f3), 'degrees round', f3(norm(thE) * DEG), 'at of full', f3(vE / P.full), 'turned on the wing degrees', f3(dL * DEG), 'frames', f3(((dL * K.r) / vE) * fps), 'let go at degrees', f3(norm(o.th) * DEG), 'frames down', f3(o.h.T * fps), 'lands on the flipper\'s end at', o.h.p.map(f3), 'degrees off its square', f3(o.off), 'keeps of his pace', f3(o.kept), 'true frames from the kick to the thud', f3((tT - tG) * fps), 'stands', q.thudStand, 'frames to the drain\'s level', f3(o.D.u * fps), 'balls beside the drain\'s head', f3(o.D.miss)])
  notes.push(['THE DOOR ON THE END: degrees a frame at the let-go', f3(rA * DEG / fps), 'on the gold blow (its dip)', f3(dip * DEG / fps), 'at the take and through the turn', f3(rE * DEG / fps), 'degrees turned from the let-go to the gold blow', f3(D1 * DEG), 'from the kick to the take', f3(D2 * DEG), 'the wing ahead of the carrying one stands at degrees on the gold blow', q.gapAt])
  return { t: tD, th: o.th, turn, gold: { t: tG, p: pG, fling: { t: tA, th: thA, p: XA, v: vXA } }, take: { t: tE, th: thE, p: E, pace: vE }, fling: { t: o.tL, th: o.th, p: o.X, v: o.v }, thud: { t: tT, p: o.h.p, n: o.h.n, off: o.off, v: o.w, kept: o.kept }, drain: { t: tD, u: o.D.u, v: o.D.v, miss: o.D.miss }, stops: [[tG, q.stand], [tT, q.thudStand]] }
}

// THE DOOR THROUGH THE END (rulings T131 fv, gd, hh 3): the saves and the gold flown as one, and the door's turning told as ONE record from the
// first save's catch to the last letting go, so that its wings are counted and not guessed between the carries. The wing behind him on the catch
// the saves begin from is the marked wing; the plan's row door5 says how many quarters ahead of the gold's carrying wing it stands (ahead), and so
// where the gap is on the gold blow. Between two carries the door turns on in its one sense, its rate changing smoothly from the pace it threw
// him at to the pace it takes him at, never under the row's least and never over its most (degrees a frame); of the quarter counts that hold, the
// ones nearest an even turning are laid. If none holds the call stops with what each count would ask.
export const doorEnd = (H, at, Q) => {
  const { fps, f3, notes } = H
  const q = Q.door5, s = at.sense, quarter = TURN / 4
  const a = saves(H, at, Q)
  const b = goldOut(H, { ...at, t: a.t, th: a.th, k: at.k + a.bats.length, tracks: a.tracks }, Q)
  const recs = [...a.bats.map((x) => x.turn), b.turn]
  const endOf = (r) => { const c = r.th[r.th.length - 1], u = r.t1 - c.t; return { a: c.a[0] + c.a[1] * u + c.a[2] * u * u + (c.a[3] ?? 0) * u * u * u, w: c.a[1] + 2 * c.a[2] * u + 3 * (c.a[3] ?? 0) * u * u } }
  const least = (q.least / DEG) * fps, most = (q.most / DEG) * fps
  // one stretch between two carries, the marked wing j0 quarters ahead of the wing that threw him and j1 ahead of the wing that takes him
  const between = (i, j0, j1) => {
    const e = endOf(recs[i]), n = recs[i + 1], T = n.t0 - recs[i].t1
    const r0 = Math.abs(e.w), r1 = Math.abs(n.w0), even = ((r0 + r1) * T) / 2
    let best = null
    for (let k = -2; k <= 6; k++) {
      const D = norm((n.th[0].a[0] - e.a) * s) + quarter * (j1 - j0) + TURN * k
      if (D <= 0) continue
      const c2 = (3 * D - (2 * r0 + r1) * T) / (T * T), c3 = ((r0 + r1) * T - 2 * D) / (T * T * T)
      let lo = Infinity, hi = 0
      for (let m = 0; m <= 32; m++) { const u = (T * m) / 32, r = r0 + 2 * c2 * u + 3 * c3 * u * u; lo = Math.min(lo, r); hi = Math.max(hi, r) }
      const x = { D, c2, c3, lo, hi, r0, T, ok: lo >= least - 1e-9 && hi <= most + 1e-9, cost: Math.abs(D - even) }
      if (!best || (x.ok && !best.ok) || (x.ok === best.ok && x.cost < best.cost)) best = x
    }
    return best
  }
  // every count of quarters for the carries between the first and the last
  const free = recs.length - 2
  let pick = null
  const said = []
  for (let code = 0; code < 4 ** free; code++) {
    const js = [0, ...Array.from({ length: free }, (_, m) => Math.floor(code / 4 ** m) % 4), q.ahead]
    const parts = recs.slice(0, -1).map((_, i) => between(i, js[i], js[i + 1]))
    const ok = parts.every((x) => x && x.ok), cost = Math.max(...parts.map((x) => (x ? x.cost : Infinity)))
    said.push('quarters ' + js.join(' ') + ': ' + parts.map((x) => (x ? f3((x.lo * DEG) / fps) + ' to ' + f3((x.hi * DEG) / fps) : 'no turn')).join(', ') + ' degrees a frame')
    if (ok && (!pick || cost < pick.cost)) pick = { js, parts, cost }
  }
  if (!pick) throw new Error('The door through the end: between its carries no count of quarters keeps its turning between ' + q.least + ' and ' + q.most + ' degrees a frame: ' + said.join('; '))
  const th = []
  let shift = 0
  recs.forEach((r, i) => {
    if (i > 0) {
      const x = pick.parts[i - 1], e = endOf(recs[i - 1])
      th.push({ t: recs[i - 1].t1, a: [e.a + shift, s * x.r0, s * x.c2, s * x.c3] })
      shift = e.a + shift + s * x.D - r.th[0].a[0]
    }
    for (const c of r.th) th.push({ t: c.t, a: [c.a[0] + shift, c.a[1], c.a[2], c.a[3] ?? 0] })
  })
  const last = recs[recs.length - 1]
  const turn = { t0: recs[0].t0, t1: last.t1, c: last.c, r: last.r, th, w0: recs[0].w0, w1: last.w1, wingBehind: last.wingBehind, sameWing: true }
  // where the marked wing stands, degrees round the post, at a moment of the record
  const wingAt = (time) => { let c = th[0]; for (const x of th) if (x.t <= time + 1e-12) c = x; const u = time - c.t; return norm(c.a[0] + c.a[1] * u + c.a[2] * u * u + c.a[3] * u * u * u - s * last.wingBehind) * DEG }
  notes.push(['THE DOOR THROUGH THE END: one record, carries', recs.length, 'the marked wing ahead of each carry\'s wing by quarters', pick.js.join(' '), 'between the carries it turns degrees', pick.parts.map((x) => f3(x.D * DEG)).join(', '), 'in frames', pick.parts.map((x) => f3(x.T * fps)).join(', '), 'at degrees a frame', pick.parts.map((x) => f3((x.lo * DEG) / fps) + ' to ' + f3((x.hi * DEG) / fps)).join(', '), 'the marked wing stands at degrees: on each catch', recs.map((r) => f3(wingAt(r.t0))).join(', '), 'on the gold blow', f3(wingAt(b.gold.t))])
  return { ...b, bats: a.bats, tracks: a.tracks, turn, quarters: pick.js, wingAt, stops: [...a.bats.flatMap((x) => x.stops ?? []), ...b.stops] }
}
