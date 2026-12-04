// THE HIGH STRIKER (unit 2 of the Street's beating): from the stand on the right Street flipper, where the take's second click would catch him, that one
// flipper bats him up the Street, round after round, to a mark that stands higher each time, and each mark sends him back down onto the flipper, onto the
// very place he was batted from: his landing is the next bat. The last return lands him there for the take's own double click, which stands as it was.
// This file is called by the take's tool with the stand; behind the word highStriker of its own plan (take-plan-striker.json), which is off: without the
// word it returns nothing, lays nothing, and every take is as it was. TAKE_STRIKER=1 in the environment turns the word on for a trial.
// Every blow is named so that a sound can answer it. The bats stand batStand frames; a mark stands the frames its round gives it. A round's two ways
// are whole frames (up, down), so that every blow falls on an even frame once the first bat does; his pace on each way follows from them and may lie
// nowhere under half of full or over full.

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
  const free = (t, p, v) => { const q = { t, k: 'free', st: 'roll', p, v, acc: [0, g], z }; legs.push(q); mine.push(q) }
  let t = at.t
  Q.rounds.forEach((q, i) => {
    const k = i + 1
    const say = 'The high striker, round ' + k + ' (' + q.on + '): '
    if (q.up % 2 !== 0) throw new Error(say + 'the way up is not an even count of frames')
    if (q.up < Q.blowsApart) throw new Error(say + 'the mark\'s blow falls ' + q.up + ' frames after the bat')
    const stand = q.stand ?? 0
    if ((stand + q.down) % 2 !== 0) throw new Error(say + 'the landing would fall on an odd frame')
    if (stand + q.down < Q.blowsApart) throw new Error(say + 'the landing falls ' + (stand + q.down) + ' frames after the mark\'s blow')
    // the bat: the landing and the bat are one blow; the flipper snaps up, stands, falls back to its rest before he is home again
    stop(t, Q.batStand)
    name('bat.' + k, t, 'blow', flip.id)
    const back = snap + Q.batUp / fps + P.flipFall
    if (back > (q.up + q.down) / fps) throw new Error(say + 'the flipper is not back at its rest when he lands')
    track.push({ t, a: [rest, (up - rest) / snap] }, { t: t + snap, a: [up] }, { t: t + snap + Q.batUp / fps, a: [up, (rest - up) / P.flipFall] }, { t: t + back, a: [rest] })
    const tUp = q.up / fps, tDown = q.down / fps
    let M, hit
    if (q.kind === 'sling') {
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
    } else throw new Error(say + 'no such kind of mark: ' + q.kind)
  })
  // where he is at a moment of the unit, for the tool's own checks
  const place = (u) => { const q = mine.reduce((a, b) => (b.t <= u ? b : a), mine[0]); return flown(q.p, q.v, u - q.t) }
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
  return { t, p: at.p, v: rounds[rounds.length - 1].vHome, track, rounds, at: place, near }
}
