// THE HIGH STRIKER (unit 2 of the Street's beating): from the stand on the right Street flipper, where the take's second click would catch him, a
// flipper bats him up the Street, round after round, to a mark that stands higher each time, and he comes back down onto a flipper, either one of the
// Street's two: his landing is the next bat. The last round brings him home to the stand for the take's own double click, which stands as it was.
// This file is called by the take's tool with the stand; behind the word highStriker of its own plan (take-plan-striker.json), which is off: without the
// word it returns nothing, lays nothing, and every take is as it was. TAKE_STRIKER=1 in the environment turns the word on for a trial.
// Every blow is named so that a sound can answer it. The bats stand batStand frames; a mark stands the frames its round gives it. A round's two ways
// are whole frames (up, down), so that every blow falls on an even frame once the first bat does; his pace on each way follows from them and may lie
// nowhere under half of full or over full.
// A round of the kind 'road' is an honest one: batted at the plan's angle and pace he flies by the take's own flight law, every thing that is no kicker
// turns him like a mirror, and he comes home onto a flipper, either one; that flipper bats him next. Each thing he meets must be the one the plan names,
// in its order; the spinner is no wall, he passes through it, it whirls (a cue each way) and takes a little of his pace. A mark the plan calls a graze
// is a cue, not a blow: no stand. The bat's angle and pace and the spinner's take are turned, near the plan's, until every hard blow falls a whole
// count of frames after the bat, so that the take's clock need not run slower anywhere to set a blow on its picture.

import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PLAN = 'take-plan-striker.json'
const here = path.dirname(fileURLToPath(import.meta.url))

export const strikerPlan = (file = PLAN) => Object.fromEntries(Object.entries(JSON.parse(readFileSync(path.resolve(here, '../../src/scenes/pinball', file), 'utf8'))).map(([k, v]) => [k, v.v]))

export const striker = (H, at, planFile = PLAN) => {
  const Q = strikerPlan(planFile)
  if (!Q.highStriker && !process.env.TAKE_STRIKER) return null
  const { L, S, P, g, fps, R, legs, notes, name, add, sub, len, unit, angle, f3 } = H
  const half = P.full / 2
  const z = L.floorZ(2)
  const flip = at.th.f
  const rest = L.FLIP.rest, up = L.FLIP.up, snap = L.FLIP.seconds
  const stop = (t, n) => { if (typeof H.stop === 'function') H.stop(t, n) }
  const way = (a, b, T) => [(b[0] - a[0]) / T, (b[1] - a[1]) / T - 0.5 * g * T]
  const flown = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
  const pace = (v, say) => {
    const s = len(v)
    if (s < half - 1e-9) throw new Error(say + 'he would go at ' + f3(s / P.full) + ' of full, under half pace')
    if (s > P.full + 1e-9) throw new Error(say + 'he would go at ' + f3(s / P.full) + ' of full, over full pace')
    return s
  }
  // a free way that must meet nothing before its end
  const clear = (p, v, t, T, skip, say) => {
    const h = S.fly(p, v, 2, t, T - 1 / (fps * 8), skip)
    if (h) throw new Error(say + 'on the way he strikes ' + h.th.id + ' at ' + h.p.map(f3) + ', frames out ' + f3(h.T * fps))
  }
  const track = []
  const mine = []
  const rounds = []
  const tracks = { ['flipper.' + flip.index]: track }
  const flipOf = (id) => { const th = id === flip.id ? at.th : S.thing(2, id); const key = 'flipper.' + th.f.index; return { th, track: (tracks[key] ??= []) } }
  let cur = { p: at.p, fl: flipOf(flip.id) }
  const sOf = (fl, p) => ((p[0] - fl.pivot[0]) * (fl.side === 'left' ? 1 : -1) * Math.cos((rest * Math.PI) / 180) + (p[1] - fl.pivot[1]) * Math.sin((rest * Math.PI) / 180))
  const spin = (L.table.targets.find((x) => x.id === 'street.spinner') ?? {}).box
  const wire = L.railOf('highway').points
  const wireAt = (x) => { for (let i = 0; i + 1 < wire.length; i++) if (x >= wire[i][0] && x <= wire[i + 1][0]) { const u = (x - wire[i][0]) / (wire[i + 1][0] - wire[i][0]); return { y: wire[i][1] + u * (wire[i + 1][1] - wire[i][1]), z: wire[i][2] + u * (wire[i + 1][2] - wire[i][2]) - z } } return null }
  // the highway's wire: he may pass under it only where it stands the plan's least over the floor
  const underWire = (p, v, T, say) => {
    let a = null
    for (let i = 0; i <= 400; i++) {
      const q = flown(p, v, (T * i) / 400)
      const w = wireAt(q[0])
      const b = w ? q[1] - w.y : null
      if (a !== null && b !== null && a * b <= 0 && w.z < P.wireLeast) throw new Error(say + 'he crosses the wire where it stands ' + f3(w.z) + ' balls over the floor')
      a = b
    }
  }
  // an honest road from a place on a flipper: the ways, the things that turn him, the spinner's whirls, the flipper he comes home to
  const ride = (p0, deg, w, skip0, t0, keep = 1) => {
    let p = p0, v = [Math.cos((deg * Math.PI) / 180) * w, Math.sin((deg * Math.PI) / 180) * w], skip = skip0, u = t0
    const out = { segs: [], hits: [], spins: [], home: null }
    for (let i = 0; i < 12; i++) {
      const h = S.fly(p, v, 2, u, 2, skip)
      if (!h) return out
      if (spin) {
        // the spinner is no wall: where his middle crosses its line within reach of it, it whirls and takes the plan's part of his pace
        const ys = spin[1] + spin[3] / 2, A = 0.5 * g, B = v[1], C = p[1] - ys, D = B * B - 4 * A * C
        const r = D > 0 ? [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].sort((a, b) => a - b).find((x) => x > 1e-7 && x < h.T && p[0] + v[0] * x > spin[0] - Q.spinReach && p[0] + v[0] * x < spin[0] + spin[2] + Q.spinReach) : undefined
        if (r !== undefined) {
          out.segs.push({ t: u, p, v, T: r })
          const vy = v[1] + g * r
          out.spins.push({ t: u + r, p: [p[0] + v[0] * r, ys], up: vy < 0 })
          p = [p[0] + v[0] * r, ys]; v = [v[0] * keep, vy * keep]; u += r
          continue
        }
      }
      out.segs.push({ t: u, p, v, T: h.T })
      if (h.th.kind === 'flipper') { out.home = { t: u + h.T, th: h.th, p: h.p, v: h.v }; return out }
      const d = h.v[0] * h.n[0] + h.v[1] * h.n[1]
      out.hits.push({ t: u + h.T, th: h.th, p: h.p, vIn: h.v, n: h.n, v: [h.v[0] - 2 * d * h.n[0], h.v[1] - 2 * d * h.n[1]] })
      if (h.th.kind === 'sling') return out
      p = h.p; v = out.hits[out.hits.length - 1].v; skip = h.th; u += h.T
    }
    return out
  }
  // the run down the stand's flipper from a landing above the stand: he keeps what he has along it
  const run = (home) => {
    const D = len(sub(at.p, home.p))
    const e = unit(sub(at.p, home.p))
    const along = home.v[0] * e[0] + home.v[1] * e[1]
    const a = 0.5 * g * e[1]
    return { D, e, along, u: (-along + Math.sqrt(along * along + 4 * a * D)) / (2 * a) }
  }
  const free = (t, p, v) => { const q = { t, k: 'free', st: 'roll', p, v, acc: [0, g], z }; legs.push(q); mine.push(q) }
  let t = at.t
  Q.rounds.forEach((q, i) => {
    const k = i + 1
    const say = 'The high striker, round ' + k + ' (' + q.on + '): '
    if (q.kind === 'sling' && q.up % 2 !== 0) throw new Error(say + 'the way up is not an even count of frames')
    if (q.kind === 'sling' && q.up < Q.blowsApart) throw new Error(say + 'the mark\'s blow falls ' + q.up + ' frames after the bat')
    const stand = q.stand ?? 0
    if (q.kind === 'sling' && (stand + q.down) % 2 !== 0) throw new Error(say + 'the landing would fall on an odd frame')
    if (q.kind === 'sling' && stand + q.down < Q.blowsApart) throw new Error(say + 'the landing falls ' + (stand + q.down) + ' frames after the mark\'s blow')
    // the bat: the landing and the bat are one blow; the flipper snaps up, stands, falls back to its rest before he is home again
    const bat = cur.fl, from = cur.p
    stop(t, Q.batStand)
    name('bat.' + k, t, 'blow', bat.th.f.id)
    const back = snap + Q.batUp / fps + P.flipFall
    if (q.kind === 'sling' && back > (q.up + q.down) / fps) throw new Error(say + 'the flipper is not back at its rest when he lands')
    bat.track.push({ t, a: [rest, (up - rest) / snap] }, { t: t + snap, a: [up] }, { t: t + snap + Q.batUp / fps, a: [up, (rest - up) / P.flipFall] }, { t: t + back, a: [rest] })
    let M, hit
    if (q.kind === 'sling') {
      const tUp = q.up / fps, tDown = q.down / fps
      if (bat.th !== at.th || from !== at.p) throw new Error(say + 'a slingshot round begins on the stand')
      const s = L.table.slings.find((x) => x.id === q.on)
      if (!s) throw new Error(say + 'no such slingshot')
      const along = unit(sub(s.c, s.a))
      const n = s.side === 'left' ? [along[1], -along[0]] : [-along[1], along[0]]
      M = add(add(s.a, sub(s.c, s.a), q.at), n, R)
      const v0 = way(at.p, M, tUp)
      hit = S.fly(at.p, v0, 2, t, tUp + 2 / fps, at.th)
      if (!hit || hit.th.id !== q.on || Math.abs(hit.T - tUp) * fps > 1e-3) throw new Error(say + 'batted at its face he meets ' + (hit ? hit.th.id + ' at ' + hit.p.map(f3) + ', frames out ' + f3(hit.T * fps) : 'nothing'))
      free(t, at.p, v0)
      const tM = t + tUp
      stop(tM, stand)
      name(q.name, tM, 'blow', q.on)
      const v1 = way(M, at.p, tDown)
      if (angle(v1, hit.n) > P.kickCone) throw new Error(say + 'its kick home lies ' + f3(angle(v1, hit.n)) + ' degrees off its square')
      clear(M, v1, tM, tDown, hit.th, say)
      free(tM, M, v1)
      rounds.push({ k, on: q.on, name: q.name, tBat: t, tMark: tM, tHome: tM + tDown, M, vUp: v0, vIn: hit.v, vDown: v1, vHome: [v1[0], v1[1] + g * tDown] })
      notes.push(['high striker, round', k, 'on', q.on, 'part of its face', q.at, 'at', M.map(f3), 'bat off the resting flipper\'s square, degrees', f3(angle(v0, at.n)), 'up frames', q.up, 'at of full', f3(pace(v0, say) / P.full), 'in off its square', f3(angle(hit.v, [-hit.n[0], -hit.n[1]])), 'kick off its square', f3(angle(v1, hit.n)), 'down frames', q.down, 'at of full', f3(pace(v1, say) / P.full), 'lands at of full', f3(pace([v1[0], v1[1] + g * tDown], say) / P.full)])
      t = tM + tDown
    } else if (q.kind === 'road') {
      const homeTh = S.thing(2, q.home)
      const told = (r) => r.hits.map((h) => h.th.id + ' at ' + h.p.map(f3)).join(', then ') + (r.home ? ', home on ' + r.home.th.id : ', and no flipper')
      const right = (r) => r.home && r.home.th === homeTh && r.hits.length === q.marks.length && r.hits.every((h, j) => h.th.id === q.marks[j].on) && r.spins.length === (q.spins ?? []).length && (!q.land || (homeTh === at.th && sOf(flip, r.home.p) < sOf(flip, at.p)))
      // what is turned until every hard blow falls a whole count of frames after the bat: the bat's angle, its pace, the spinner's take, each for
      // the count the plan pairs it with (frames: to each hard blow in order, to the landing, and with a last landing the run down to the stand)
      const x = { deg: q.deg, pace: q.pace, keep: q.spinKeep ?? 1 }
      const flight = () => ride(from, x.deg, x.pace * P.full, bat.th, t, x.keep)
      const counts = (r) => [...r.hits.filter((h, j) => !q.marks[j].graze).map((h) => (h.t - t) * fps), (r.home.t - t) * fps, ...(q.land ? [run(r.home).u * fps] : [])]
      const off = (j) => { const r = flight(); return right(r) ? counts(r)[j] - q.frames[j] : null }
      let r = flight()
      if (!right(r)) throw new Error(say + 'from ' + from.map(f3) + ' batted at ' + x.deg + ' degrees, ' + x.pace + ' of full, he meets ' + told(r) + ', the spinner ' + r.spins.length + ' times')
      if (q.turn) {
        // all the turned things at once (a pace turned alone would take him off a road that goes by a corner): Newton's steps, each halved until
        // he is still on his road and nearer his frames
        const fine = { deg: 1e-6, pace: 1e-6, keep: 1e-6 }
        const TOL = 1e-6
        const offs = () => { const r = flight(); return right(r) ? q.turn.map((key, j) => counts(r)[j] - q.frames[j]) : null }
        const size = (e) => Math.max(...e.map(Math.abs))
        const solve = (A, b) => {
          const n = b.length, M = A.map((row, i) => [...row, b[i]])
          for (let c = 0; c < n; c++) {
            let piv = c
            for (let k = c + 1; k < n; k++) if (Math.abs(M[k][c]) > Math.abs(M[piv][c])) piv = k
            ;[M[c], M[piv]] = [M[piv], M[c]]
            for (let k = c + 1; k < n; k++) { const m = M[k][c] / M[c][c]; for (let l = c; l <= n; l++) M[k][l] -= m * M[c][l] }
          }
          const out = new Array(n).fill(0)
          for (let c = n - 1; c >= 0; c--) { let v = M[c][n]; for (let l = c + 1; l < n; l++) v -= M[c][l] * out[l]; out[c] = v / M[c][c] }
          return out
        }
        let e = offs()
        for (let it = 0; it < 200 && size(e) > TOL / 4; it++) {
          const J = q.turn.map(() => [])
          q.turn.forEach((key, c) => {
            const was = x[key]
            x[key] = was + fine[key]
            let e1 = offs(), h = fine[key]
            if (e1 === null) { x[key] = was - fine[key]; e1 = offs(); h = -fine[key] }
            x[key] = was
            if (e1 === null) throw new Error(say + 'turning ' + key + ' at ' + was + ' he leaves his road')
            e1.forEach((v, j) => { J[j][c] = (v - e[j]) / h })
          })
          const d = solve(J, e.map((v) => -v))
          const was = q.turn.map((key) => x[key])
          let got = null
          for (let b = 0, k = 1; b < 50 && got === null; b++, k /= 2) {
            q.turn.forEach((key, c) => { x[key] = was[c] + d[c] * k })
            const e2 = offs()
            if (e2 !== null && size(e2) < size(e)) got = e2
          }
          if (got === null) { q.turn.forEach((key, c) => { x[key] = was[c] }); throw new Error(say + 'its blows do not come onto their frames: off by ' + e.map(f3) + ' at ' + q.turn.map((key) => key + ' ' + x[key])) }
          e = got
        }
        if (size(e) > TOL) throw new Error(say + 'its blows do not come onto their frames: off by ' + e.map(f3) + ' at ' + q.turn.map((key) => key + ' ' + x[key]))
        if (x.pace > 1 || x.pace < 0.5) throw new Error(say + 'the bat would be ' + f3(x.pace) + ' of full')
        if (x.keep > 1 + 1e-12 || x.keep < Q.spinKeepLeast) throw new Error(say + 'the spinner would leave him ' + f3(x.keep) + ' of his pace')
        r = flight()
      }
      const deg = x.deg
      const blows = []
      const all = [...r.hits.map((h, j) => ({ ...h, m: q.marks[j] })), ...r.spins.map((x, j) => ({ ...x, cue: q.spins[j] }))].sort((a, b) => a.t - b.t)
      for (const x of all) {
        if (x.cue) { name(x.cue, x.t, 'cue', 'street.spinner'); continue }
        if (x.m.graze) { name(x.m.name, x.t, 'cue', x.m.on); blows.push([x.m.name, 'a graze', f3((x.t - t) * fps), 'off its square', f3(angle(x.vIn, [-x.n[0], -x.n[1]]))]); continue }
        stop(x.t, x.m.stand ?? 0)
        name(x.m.name, x.t, 'blow', x.m.on)
        blows.push([x.m.name, f3((x.t - t) * fps), 'in off its square', f3(angle(x.vIn, [-x.n[0], -x.n[1]])), 'at', x.p.map(f3)])
      }
      r.segs.forEach((x) => {
        pace(x.v, say)
        pace([x.v[0], x.v[1] + g * x.T], say)
        underWire(x.p, x.v, x.T, say)
        free(x.t, x.p, x.v)
      })
      if (r.home.th === bat.th && back > r.home.t - t) throw new Error(say + 'the flipper is not back at its rest when he lands')
      rounds.push({ k, on: q.marks.map((m) => m.on), name: q.marks.map((m) => m.name), tBat: t, tHome: r.home.t, home: r.home.th.id, deg, hits: r.hits, spins: r.spins, vHome: r.home.v })
      notes.push(['high striker, round', k, 'an honest road from', bat.th.f.id, 'balls from its pivot', f3(sOf(bat.th.f, from)), 'at', from.map((c) => Math.round(c * 1e6) / 1e6), 'at degrees', deg, 'at of full', x.pace, 'the spinner leaves him', x.keep, 'blows, frames after the bat:', ...blows, 'the spinner whirls, frames after the bat', r.spins.map((x) => f3((x.t - t) * fps) + (x.up ? ' up' : ' down')), 'home on', r.home.th.f.id, 'balls from its pivot', f3(sOf(r.home.th.f, r.home.p)), 'frames', f3((r.home.t - t) * fps), 'lands at of full', f3(len(r.home.v) / P.full)])
      t = r.home.t
      cur = { p: r.home.p, fl: flipOf(r.home.th.f.id) }
      if (q.land) {
        // the last landing: onto the stand's own flipper above the stand; he keeps what he has along it and runs down it to the stand, where the
        // take's click takes him, as he came to that click before this unit stood here
        if (r.home.th !== at.th) throw new Error(say + 'he does not land on the flipper of the stand')
        const { D, e, along, u } = run(r.home)
        if (e[1] <= 0) throw new Error(say + 'he lands below the stand')
        if (along < half) throw new Error(say + 'along the flipper he keeps ' + f3(along / P.full) + ' of full, under half pace')
        stop(t, 0)
        name(q.land, t, 'blow', flip.id)
        const leg = { t, k: 'free', st: 'roll', p: r.home.p, v: [e[0] * along, e[1] * along], acc: [g * e[1] * e[0], g * e[1] * e[1]], z }
        legs.push(leg); mine.push(leg)
        notes.push(['high striker: the last landing', q.land, 'balls above the stand', f3(D), 'he keeps along the flipper, of full', f3(along / P.full), 'frames to the stand', f3(u * fps)])
        rounds[rounds.length - 1].vHome = [leg.v[0] + leg.acc[0] * u, leg.v[1] + leg.acc[1] * u]
        t += u
        cur.p = at.p
      }
    } else throw new Error(say + 'no such kind of mark: ' + q.kind)
  })
  // where he is at a moment of the unit, for the tool's own checks
  const place = (u) => { const q = mine.reduce((a, b) => (b.t <= u ? b : a), mine[0]); const d = u - q.t; return [q.p[0] + q.v[0] * d + 0.5 * q.acc[0] * d * d, q.p[1] + q.v[1] * d + 0.5 * q.acc[1] * d * d] }
  // the steel ball, where the tool hands its legs over: never nearer him than the plan lets it
  let near = null
  if (at.steel) {
    for (const s of at.steel) for (let u = Math.max(at.t, s.t0); u < Math.min(t, s.t1); u += 1 / (fps * 8)) {
      const sl = s.legs.reduce((a, b) => (b.t <= u ? b : a), s.legs[0])
      const d = len(sub(place(u), flown(sl.p, sl.v, u - sl.t)))
      if (near === null || d < near) near = d
    }
    if (near !== null && near < Q.steelClear) throw new Error('The high striker: the steel ball comes within ' + f3(near) + ' balls of him')
    notes.push(['high striker: nearest the steel ball comes to him, balls between middles', near === null ? 'not on the Street then' : f3(near)])
  }
  if (cur.fl.th !== at.th || cur.p !== at.p) throw new Error('The high striker: its last round does not bring him home onto the stand')
  return { t, p: at.p, v: rounds[rounds.length - 1].vHome, track, tracks, rounds, at: place, near }
}
