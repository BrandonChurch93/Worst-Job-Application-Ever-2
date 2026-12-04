// THE END (the last throw of the save, lengthened): HQ's revolving door lets him go earlier on its circle, down and to the right, and slower. He lands
// flat on the dead right Corporate flipper, the one that saved him twice (flipperThud), it throws him back up into HQ's right globe lamp beside the door
// (globeKnock), and from the lamp he drops down the carpet, between the two flipper tips and touching neither, onto the drain's head (drainIn), where
// the take's own way down the drain takes him as before.
// This file is called from the take's fifth span where the last throw is aimed; behind the word theEnd of its own plan (take-plan-end.json), which is
// off: without the word it returns nothing, changes nothing, and every take is as it was. TAKE_END=1 in the environment turns the word on for a trial.
// The road is an honest one: he flies by the take's own flight law and each thing turns him like a mirror. A dead flipper gives nothing back: it leaves
// him a part of his pace (flipperKeep), the lamp a part of his (lampKeep); the angles stay the mirror's. The throw's angle and pace and those two parts
// are turned, near the plan's, until the throw, the two blows and the drain lie whole counts of frames apart and he comes onto the drain's head itself,
// so that the take's clock need not run slower anywhere to set a blow on its picture. The road is narrow (the lamp is round): it is aimed again on
// every lay, and the tool stops and names what he meets if it is lost.
// The plan numbers of the span that this end changes are changed here only, in the span's numbers as read for this one run (the plan's span).

import { readFileSync } from 'node:fs'

const PLAN = 'take-plan-end.json'

export const endPlan = (file = PLAN) => Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../../src/scenes/pinball/' + file, import.meta.url), 'utf8'))).map(([k, v]) => [k, v.v]))

// at: the door's middle c, its circle's radius r, the sense of its turning, his angle round it where the last turn begins th0, the drain's head, the
// floor under him z. Q: the span's own numbers for this run.
export const ending = (H, at, Q, planFile = PLAN) => {
  const E = endPlan(planFile)
  if (!E.theEnd && !process.env.TAKE_END) return null
  const { L, S, P, g, fps, R, legs, notes, name, f3 } = H
  const deg = 180 / Math.PI
  const half = P.full / 2
  const stop = (t, n) => { if (typeof H.stop === 'function') H.stop(t, n) }
  const { c, r, sense, head, z } = at
  const flipId = Q.saveFlipper
  if (!Q.hqSave || !flipId) throw new Error('The end: the span has no save, and so no dead flipper')
  const kickers = L.table.holds.filter((h) => h.tier === 0 && h.kind === 'kicker')
  const doorId = kickers.find((h) => Math.hypot(h.c[0] - c[0], h.c[1] - c[1]) < 1e-9)?.id
  const pos = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
  // one flight: to the thing asked for, or (none asked) down onto the level of the drain's head with nothing touched
  const leg = (p, v, skip, want, say, out) => {
    const h = S.fly(p, v, 0, 0, 1.5, skip)
    let T = h ? h.T : 1.5
    let end = null
    if (want === null) {
      const D = v[1] * v[1] - 2 * g * (p[1] - head[1])
      const u = D < 0 ? -1 : (-v[1] + Math.sqrt(D)) / g
      if (!(u > 0 && u < T)) throw new Error(say + 'on the way down to the drain he meets ' + (h ? h.th.id + ' at ' + h.p.map(f3) : 'nothing in the time'))
      T = u
      end = { T, p: pos(p, v, u), v: [v[0], v[1] + g * u] }
    } else if (!h || h.th.id !== want) throw new Error(say + 'he meets ' + (h ? h.th.id + ' at ' + h.p.map(f3) : 'nothing in the time') + ', not ' + want)
    // no kicker's circle on the way: not the door again (his rim clear of its wings' circle), not HQ's doors
    for (let k = 1; k <= 48; k++) {
      const q = pos(p, v, (T * k) / 48)
      for (const o of kickers) {
        const far = Math.hypot(q[0] - o.c[0], q[1] - o.c[1]) - o.r - (o.id === doorId ? R : 0)
        if (far > 0) out.add(o.id)
        else if (far < -1e-3 && (out.has(o.id) || o.id !== doorId)) throw new Error(say + 'he comes into the circle of ' + o.id + ' at ' + q.map(f3))
      }
    }
    if (end) return end
    const d = h.v[0] * h.n[0] + h.v[1] * h.n[1]
    return { T: h.T, p: h.p, vIn: h.v, n: h.n, th: h.th, v: [h.v[0] - 2 * d * h.n[0], h.v[1] - 2 * d * h.n[1]], off: Math.acos(Math.min(1, Math.abs(d) / Math.hypot(h.v[0], h.v[1]))) * deg }
  }
  // the road for one set of the four things turned: the throw's pace (of full), its angle round the door (degrees), what the flipper and the lamp leave him
  const road = (k) => {
    const say = 'The end: thrown at ' + f3(k.deg) + ' degrees round the door, ' + f3(k.pace) + ' of full, '
    const th = k.deg / deg, vOut = k.pace * P.full
    const X = [c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)]
    const v = [-Math.sin(th) * vOut * sense, Math.cos(th) * vOut * sense]
    const out = new Set()
    const a = leg(X, v, null, flipId, say, out)
    const va = [a.v[0] * k.flipperKeep, a.v[1] * k.flipperKeep]
    const b = leg(a.p, va, a.th, E.lamp, say, out)
    const vb = [b.v[0] * k.lampKeep, b.v[1] * k.lampKeep]
    const d = leg(b.p, vb, b.th, null, say, out)
    return { th, vOut, X, v, a, va, b, vb, d, counts: [a.T * fps, b.T * fps, d.T * fps, d.p[0] - head[0]] }
  }
  // the four turned until the three counts are whole as the plan asks and he comes onto the drain's head
  const keys = ['pace', 'deg', 'flipperKeep', 'lampKeep'], steps = [1e-5, 1e-5, 1e-5, 1e-5]
  const want = [...E.frames, 0]
  let k = { pace: E.pace, deg: E.deg, flipperKeep: E.flipperKeep, lampKeep: E.lampKeep }
  let cur = road(k)
  const miss = (x) => Math.max(...x.counts.map((q, i) => Math.abs(q - want[i])))
  for (let it = 0; it < 40 && miss(cur) > 1e-7; it++) {
    const J = keys.map(() => [])
    keys.forEach((key, j) => { const x = road({ ...k, [key]: k[key] + steps[j] }); x.counts.forEach((q, i) => { J[i][j] = (q - cur.counts[i]) / steps[j] }) })
    // four lines in four unknowns, by elimination
    const M = J.map((row, i) => [...row, want[i] - cur.counts[i]])
    for (let i = 0; i < 4; i++) {
      let big = i
      for (let q = i + 1; q < 4; q++) if (Math.abs(M[q][i]) > Math.abs(M[big][i])) big = q
      ;[M[i], M[big]] = [M[big], M[i]]
      if (Math.abs(M[i][i]) < 1e-12) throw new Error('The end: its four things cannot be turned apart from one another')
      for (let q = 0; q < 4; q++) if (q !== i) { const f = M[q][i] / M[i][i]; for (let w = i; w < 5; w++) M[q][w] -= f * M[i][w] }
    }
    const step = M.map((row, i) => row[4] / row[i])
    let part = 1, next = null
    for (; part > 1e-3; part /= 2) {
      const kk = Object.fromEntries(keys.map((key, j) => [key, k[key] + step[j] * part]))
      try { const x = road(kk); if (miss(x) < miss(cur)) { next = [kk, x]; break } } catch { /* a step that leaves the road: a shorter one is tried */ }
    }
    if (!next) throw new Error('The end: the road is lost: its counts stand at ' + cur.counts.map(f3) + ' against ' + want + ' and no step from ' + keys.map((key) => key + ' ' + k[key]).join(', ') + ' brings them nearer')
    ;[k, cur] = next
  }
  if (miss(cur) > 1e-6) throw new Error('The end: its blows do not come onto their frames: ' + cur.counts.map(f3) + ' against ' + want)
  if (k.pace > 1 + 1e-9 || k.pace * P.full < half - 1e-9) throw new Error('The end: the throw would be ' + f3(k.pace) + ' of full')
  for (const [key, least] of [['flipperKeep', E.keepLeast], ['lampKeep', E.lampKeepLeast]]) if (k[key] > 1 + 1e-9 || k[key] < least - 1e-9) throw new Error('The end: ' + key + ' would be ' + f3(k[key]) + ', outside ' + least + ' to 1')
  const paces = [Math.hypot(...cur.a.vIn), Math.hypot(...cur.va), Math.hypot(...cur.b.vIn), Math.hypot(...cur.vb), Math.hypot(...cur.d.v)]
  if (Math.min(...paces) < half - 1e-9) throw new Error('The end: he would fall to ' + f3(Math.min(...paces) / P.full) + ' of full')
  if (cur.a.off > E.flatMost) throw new Error('The end: he would land ' + f3(cur.a.off) + ' degrees off the dead flipper\'s square, not flat')
  // the place on the door's circle, as the span counts it: the angle carried from where the last turn begins
  const d = ((((cur.th - at.th0) * sense) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  for (const [key, v] of Object.entries(E.span)) { if (!(key in Q)) throw new Error('The end: the span has no plan number ' + key); Q[key] = v }
  const lay = (tH) => {
    const tA = tH + cur.a.T, tB = tA + cur.b.T, tD = tB + cur.d.T
    stop(tA, E.thudStand)
    name(E.thud, tA, 'blow', flipId)
    legs.push({ t: tA, k: 'free', st: 'roll', p: cur.a.p, v: cur.va, acc: [0, g], z })
    stop(tB, E.knockStand)
    name(E.knock, tB, 'blow', E.lamp)
    legs.push({ t: tB, k: 'free', st: 'roll', p: cur.b.p, v: cur.vb, acc: [0, g], z })
    notes.push(['THE END: thrown at degrees round the door', f3(k.deg), 'at of full', f3(k.pace), 'from', cur.X.map(f3), E.thud, 'on', flipId, 'frames after the throw', f3(cur.counts[0]), 'at', cur.a.p.map(f3), 'degrees off its square', f3(cur.a.off), 'it leaves him', f3(k.flipperKeep), 'of full', f3(paces[1] / P.full), E.knock, 'on', E.lamp, 'frames after', f3(cur.counts[1]), 'at', cur.b.p.map(f3), 'degrees off its square', f3(cur.b.off), 'it leaves him', f3(k.lampKeep), 'of full', f3(paces[3] / P.full), 'the drain frames after', f3(cur.counts[2]), 'balls beside its head', f3(cur.counts[3]), 'at of full', f3(paces[4] / P.full), 'the road held'])
    return { u: tD - tH, v: cur.d.v, tA, tB, tD }
  }
  return { d, vOut: cur.vOut, W: { ok: true, d, th: cur.th, X: cur.X, v: cur.v, u: cur.a.T, miss: 0 }, turned: k, counts: cur.counts, lay }
}
