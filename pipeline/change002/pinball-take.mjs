import { createServer } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const plan = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-plan.json', 'utf8'))
const P = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, v.v]))
const fps = P.fps
const g = P.slope
const R = 0.5
const deg = 180 / Math.PI
const say = (...a) => console.log(...a)
const f3 = (v) => Math.round(v * 1000) / 1000
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
const len = (a) => Math.hypot(a[0], a[1])
const unit = (a) => [a[0] / len(a), a[1] / len(a)]
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * deg
const root1 = (f, lo, hi) => {
  let a = f(lo)
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    const m = f(mid)
    if ((a < 0) === (m < 0)) { lo = mid; a = m } else hi = mid
  }
  return (lo + hi) / 2
}

const legs = []
const names = []
const tracks = {}
const notes = []
const causes = []
const name = (n, t, kind, id) => names.push({ name: n, t, kind, ...(id ? { id } : {}) })

// A free roll under the slope from a to b at about `speed`: the time, the first velocity, the last velocity.
const roll = (a, b, speed) => {
  const d = sub(b, a)
  let T = len(d) / speed
  for (let i = 0; i < 20; i++) {
    const v = [d[0] / T, d[1] / T - 0.5 * g * T]
    T *= len(v) / speed
  }
  const v0 = [d[0] / T, d[1] / T - 0.5 * g * T]
  return { T, v0, v1: [v0[0], v0[1] + g * T] }
}
const flyTo = (p, v, hit, limit = 3) => {
  const at = (t) => [p[0] + v[0] * t, p[1] + v[1] * t + 0.5 * g * t * t]
  const step = 1 / (fps * 64)
  for (let t = step; t < limit; t += step) if (hit(at(t)) < 0) { const T = root1((u) => hit(at(u)), t - step, t); return { T, p: at(T), v: [v[0], v[1] + g * T] } }
  throw new Error('The roll meets nothing')
}

// His run along a rail from s0 to s1 with his true speed (rise counted) going evenly from v0 to v1: the pieces of s against time, and the time taken.
const ride = (rail, s0, s1, v0, v1, t0) => {
  const pts = rail.points
  let far = 0
  let d3 = 0
  const parts = []
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    const a = Math.max(s0, far)
    const b = Math.min(s1, far + d)
    if (b > a) { const k = Math.hypot(d, pts[i][2] - pts[i - 1][2]) / d; parts.push({ a, b, k }); d3 += (b - a) * k }
    far += d
  }
  const T = (2 * d3) / (v0 + v1)
  const acc = (v1 - v0) / T
  const pieces = []
  let t = 0
  for (const q of parts) {
    const v = v0 + acc * t
    pieces.push({ t: t0 + t, a: [q.a, v / q.k, (0.5 * acc) / q.k] })
    const need = (q.b - q.a) * q.k
    t += Math.abs(acc) < 1e-9 ? need / v : (-v + Math.sqrt(v * v + 2 * acc * need)) / acc
  }
  return { pieces, T }
}

const feed = L.railOf('feed')
const launch = L.railOf('launch')
const cup = L.holdOf('plunger').c
const zStreet = L.floorZ(2)
const zTop = L.floorZ(0)

// 1.1 the drop into the cup, the rest on the spring
const tCup = P.dropFrames / fps
const feedLen = L.railLength(feed)
const dropFrom = root1((s) => ride(feed, s, feedLen, feed.speed, P.dropSpeed, 0).T - tCup, 0, feedLen - 0.01)
legs.push({ t: 0, k: 'rail', st: 'rail', id: 'feed', s: ride(feed, dropFrom, feedLen, feed.speed, P.dropSpeed, 0).pieces })
name('cupCatch', tCup, 'blow', 'plunger')
causes.push({ name: 'cupSpring', t0: tCup, t1: P.launchSecond })
const tLaunch = P.launchSecond
const wait = tLaunch - tCup
legs.push({ t: tCup, k: 'hold', st: 'cup', p: [cup[0], cup[1], zStreet], off: [{ t: tCup, a: [0, 0, P.pull / (wait * wait)], w: [P.cupDip, P.cupDipFade, P.cupDipSwing, 0] }] })
tracks.plunger = [{ t: 0, a: [0] }, { t: tCup, a: [0, 0, 1 / (wait * wait)], w: [P.cupDip / P.pull, P.cupDipFade, P.cupDipSwing, 0] }]
P.lampSeconds.forEach((s, i) => name(['lampPlate', 'lampStreet', 'lampOffice', 'lampCorporate'][i], s, 'cue'))

// 1.2 the plunger, the lane, the arc
name('launch', tLaunch, 'blow', 'plunger')
const tStroke = (2 * P.pull) / P.launchSpeed
const kickAcc = P.launchSpeed / tStroke
legs.push({ t: tLaunch, k: 'free', st: 'cup', p: [cup[0], cup[1] + P.pull], v: [0, 0], acc: [0, -kickAcc], z: zStreet })
tracks.plunger.push({ t: tLaunch, a: [1, 0, -0.5 * kickAcc / P.pull] }, { t: tLaunch + tStroke, a: [0] })
const tRail = tLaunch + tStroke
const railLen = L.railLength(launch)
const up = ride(launch, 0, P.arcFrom, P.launchSpeed, P.launchSpeed, tRail)
const tArc = tRail + up.T
const farAt = (i) => { let d = 0; for (let j = 1; j <= i; j++) d += Math.hypot(launch.points[j][0] - launch.points[j - 1][0], launch.points[j][1] - launch.points[j - 1][1]); return d }
const bends = P.arcBends.map(([a, b]) => [farAt(a), farAt(b)])
const arcMid = (P.launchSpeed + P.arcOut) / 2
const arcRuns = [[P.arcFrom, bends[0][1], P.launchSpeed, arcMid, 'arcBend.1'], [bends[0][1], bends[1][0], arcMid, arcMid], [bends[1][0], bends[1][1], arcMid, P.arcOut, 'arcBend.2'], [bends[1][1], railLen, P.arcOut, P.arcOut]]
const over = { pieces: [], T: 0 }
for (const [a, b, v0, v1, cause] of arcRuns) {
  const q = ride(launch, a, b, v0, v1, tArc + over.T)
  over.pieces.push(...q.pieces)
  if (cause) causes.push({ name: cause, t0: tArc + over.T, t1: tArc + over.T + q.T })
  over.T += q.T
}
legs.push({ t: tRail, k: 'rail', st: 'rail', id: 'launch', s: [...up.pieces, ...over.pieces] })
name('arc', tArc, 'cue')
for (const [k, n] of [[2, 'laneOffice'], [1, 'laneCorporate']]) name(n, tRail + ride(launch, 0, cup[1] - L.TIER_Y[k], P.launchSpeed, P.launchSpeed, 0).T, 'cue')
const tOut = tArc + over.T
name('laneOut', tOut, 'cue')
const end = L.railAt(launch, railLen)
const E = [end.x, end.y]

// 1.2 to 1.4: the left slingshot, the door, the dead flipper's tip, the edge
const slingL = L.table.slings.find((s) => s.id === 'corporate.sling.left')
const face = (s) => {
  const along = unit(sub(s.c, s.a))
  const n = s.side === 'left' ? [along[1], -along[0]] : [-along[1], along[0]]
  return { along, n, at: (u) => add(add(s.a, sub(s.c, s.a), u), n, R) }
}
const fL = face(slingL)
const door = L.holdOf('corporate.revolving').c
const turns = P.doorTurns.map((n) => n / fps)
const rates = turns.map((T) => (2 * Math.PI) / T)
const flipL = L.table.flippers.find((f) => f.id === 'corporate.flipper.left')
const tip = [flipL.pivot[0] + L.FLIP_REACH * L.COS25, flipL.pivot[1] + L.FLIP_REACH * L.SIN25]
const cupTo = L.table.bumpers.find((b) => b.id === 'office.bumper.2')

const route = (u1) => {
  const A = fL.at(u1)
  const r1 = roll(E, A, P.arcOut)
  // the kick: he enters the door along its turning
  const miss = (th) => {
    const Q = add(door, [Math.cos(th), Math.sin(th)], P.doorReach)
    const k = roll(A, Q, P.sling1Out)
    return dot(unit(k.v1), [Math.cos(th), Math.sin(th)])
  }
  const thIn = root1(miss, (200 / 180) * Math.PI, (275 / 180) * Math.PI)
  const Q = add(door, [Math.cos(thIn), Math.sin(thIn)], P.doorReach)
  const r2 = roll(A, Q, P.sling1Out)
  const more = P.doorLast / fps
  const even = ((rates[0] + rates[2]) / 2 - rates[1]) / ((rates[2] - rates[0]) / 2)
  const knots = [0, turns[0] + even * turns[1], turns[0] + turns[1], turns[0] + turns[1] + turns[2] + more]
  const w = [rates[0], rates[0], rates[2], rates[2]]
  const th = [thIn]
  for (let i = 1; i < 4; i++) th.push(th[i - 1] + ((w[i - 1] + w[i]) / 2) * (knots[i] - knots[i - 1]))
  const marks = [turns[0], turns[0] + turns[1], turns[0] + turns[1] + turns[2]]
  const thOut = th[3]
  const X = add(door, [Math.cos(thOut), Math.sin(thOut)], P.doorReach)
  const vX = [-Math.sin(thOut) * P.doorReach * rates[2], Math.cos(thOut) * P.doorReach * rates[2]]
  let r3
  try { r3 = flyTo(X, vX, (p) => len(sub(p, tip)) - R - L.FLIP.tip, 0.4) } catch {
    const tE = root1((t) => X[1] + vX[1] * t + 0.5 * g * t * t - P.edgeY, 0, 0.5)
    return { u1, miss: true, cross: X[0] + vX[0] * tE }
  }
  const n = unit(sub(r3.p, tip))
  const into = dot(r3.v, n)
  const vT = add(r3.v, n, -(1 + P.tipGive) * into)
  const tEdge = root1((t) => r3.p[1] + vT[1] * t + 0.5 * g * t * t - P.edgeY, 0, 0.5)
  const cross = r3.p[0] + vT[0] * tEdge
  return { u1, A, r1, thIn, Q, r2, knots, th, w, marks, thOut, X, vX, r3, n, into, vT, tEdge, cross }
}
let hi = null
let was = null
for (let u = P.sling1From; u <= P.sling1To; u += 0.002) {
  const r = route(u)
  if (was !== null && was.cross > P.edgeX && r.cross <= P.edgeX) hi = u
  was = r
}
if (hi === null) throw new Error('No place on the slingshot sends him over the edge at the chosen place')
const u1 = root1((u) => route(u).cross - P.edgeX, hi - 0.002, hi)
const W = route(u1)

legs.push({ t: tOut, k: 'free', st: 'roll', p: E, v: W.r1.v0, acc: [0, g], z: zTop })
const tS1 = tOut + W.r1.T
name('sling1', tS1, 'blow', slingL.id)
legs.push({ t: tS1, k: 'free', st: 'roll', p: W.A, v: W.r2.v0, acc: [0, g], z: zTop })
const tDoor = tS1 + W.r2.T
name('doorStrike', tDoor, 'blow', 'corporate.revolving')
const whirl = [0, 1, 2].map((i) => ({ t: tDoor + W.knots[i], a: [W.th[i], W.w[i], (W.w[i + 1] - W.w[i]) / (2 * (W.knots[i + 1] - W.knots[i])), 0] }))
legs.push({ t: tDoor, k: 'carry', st: 'door', c: door, r: P.doorReach, z: zTop, th: whirl })
name('doorTurn1', tDoor + W.marks[0], 'cue')
name('doorTurn2', tDoor + W.marks[1], 'cue')
name('doorTurn3', tDoor + W.marks[2], 'cue')
const tThrow = tDoor + W.knots[3]
name('doorThrow', tThrow, 'blow', 'corporate.revolving')
tracks.door = [{ t: 0, a: [0] }, ...whirl.map((p) => ({ t: p.t, a: [p.a[0] - W.thIn, p.a[1], p.a[2], 0] })), { t: tThrow, a: [W.thOut - W.thIn + rates[2] * P.doorFade], w: [-rates[2] * P.doorFade, 1 / P.doorFade, 0, Math.PI / 2] }]
legs.push({ t: tThrow, k: 'free', st: 'roll', p: W.X, v: W.vX, acc: [0, g], z: zTop })
const tTip = tThrow + W.r3.T
name('tipTouch', tTip, 'blow', flipL.id)
legs.push({ t: tTip, k: 'free', st: 'roll', p: W.r3.p, v: W.vT, acc: [0, g], z: zTop })
const lip = L.TIER_Y[1]
const toLip = root1((t) => W.r3.p[1] + W.vT[1] * t + 0.5 * g * t * t - lip, 0, 0.5)
const tEdge = tTip + toLip
const pLip = [W.r3.p[0] + W.vT[0] * toLip, lip]
const vLip = [W.vT[0], W.vT[1] + g * toLip]
name('edge1', tEdge, 'cue')
legs.push({ t: tEdge, k: 'free', st: 'air', p: pLip, v: vLip, acc: [0, g], z: zTop, fall: P.airFall })
const r4 = flyTo(pLip, vLip, (p) => len(sub(p, cupTo.c)) - R - cupTo.r, 1)
const tOffice = tEdge + r4.T
notes.push(['he meets the cup this high over the Office floor, balls', f3(zTop - 0.5 * P.airFall * r4.T * r4.T - L.floorZ(1))])
name('officeLand', tOffice, 'blow', cupTo.id)
const rest = L.FLIP.rest
tracks['flipper.0'] = [{ t: 0, a: [rest] }, { t: tTip, a: [rest + P.tipSag], w: [Math.hypot(P.tipSag, P.tipKnock), P.tipFade, P.tipSwing, Math.atan2(-P.tipSag, P.tipKnock)] }]
for (let i = 1; i < 6; i++) tracks['flipper.' + i] = [{ t: 0, a: [rest] }]

// the end of what exists: he is held at the cup's face until the next span is written
legs.push({ t: tOffice, k: 'hold', st: 'end', p: [r4.p[0], r4.p[1], zTop - 0.5 * P.airFall * r4.T * r4.T] })

notes.push(['slope', g], ['sling1 place along its face', f3(u1), W.A.map(f3)])
notes.push(['lane mouth turns him, degrees', f3(angle([end.dx, end.dy], W.r1.v0))])
notes.push(['sling1: he comes in at degrees to the face', f3(90 - angle(W.r1.v1, [-fL.n[0], -fL.n[1]])), 'kick leaves at degrees off the face square', f3(angle(W.r2.v0, fL.n))])
notes.push(['door: in at degrees', f3((W.thIn * deg) % 360), 'out at degrees', f3((W.thOut * deg) % 360), 'first rate balls a second', f3(W.w[0] * P.doorReach), 'last', f3(rates[2] * P.doorReach), 'speed into the wing', f3(len(W.r2.v1))])
notes.push(['tip: degrees between his way and the square of the tip', f3(angle(W.r3.v, [-W.n[0], -W.n[1]])), 'speed in', f3(len(W.r3.v)), 'out', f3(len(W.vT)), 'tip square', W.n.map(f3)])
notes.push(['edge crossed at x', f3(W.cross), 'cup met at', r4.p.map(f3), 'speed', f3(len(r4.v)), 'cup square', unit(sub(r4.p, cupTo.c)).map(f3)])

const tEnd = tOffice
const length = Math.ceil(tEnd * fps - 1e-6)
const frame = (t) => Math.ceil(t * fps - 1e-6)
const cuts = [['s01', 0, 'border'], ['shot1.2', frame(tLaunch), 'cut'], ['shot1.3', frame(tS1) + 1, 'cut'], ['shot2.1', frame(tOffice), 'cut'], ['s02', frame(tOffice), 'border']]
const targets = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-targets.json', 'utf8'))
const built = [...names.map((e) => [e.name, frame(e.t)]), ...cuts.map(([n, f]) => [n, f])]
const early = built.find((b) => b[0] === P.builtBorder)[1] - P.builtUntil
const frames = Object.fromEntries([...built, ...Object.entries(targets).filter(([k, v]) => v.seq > P.builtSeq && !built.some((b) => b[0] === k)).map(([k, v]) => [k, v.v + early])].sort((a, b) => a[1] - b[1]))
const out = {
  about: P.about,
  state: P.state,
  frames,
  fps, length, slope: g, full: P.full, edge: P.edge,
  clock: [{ n: 0, t: 0, r0: 1, r1: 1, len: 0 }],
  legs: legs.map((l) => JSON.parse(JSON.stringify(l, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)))),
  names: [...names.map((e) => ({ ...e, n: frame(e.t), t: Math.round(e.t * 1e6) / 1e6 })), ...cuts.map(([n, f, kind]) => ({ name: n, n: f, t: f / fps, kind }))].sort((a, b) => a.n - b.n),
  tracks: JSON.parse(JSON.stringify(tracks, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))),
  causes: causes.map((c) => ({ name: c.name, n0: frame(c.t0), n1: Math.floor(c.t1 * fps + 1e-6), t0: Math.round(c.t0 * 1e6) / 1e6, t1: Math.round(c.t1 * 1e6) / 1e6 })),
  fire: [{ n: 0, state: 'none' }]
}
writeFileSync(root + '/src/scenes/pinball/take.json', JSON.stringify(out, null, 1) + '\n')
for (const n of notes) say(n.join(' '))
say('length', length)
for (const e of out.names) say(String(e.n).padStart(5), e.kind.padEnd(6), e.name)
await server.close()
