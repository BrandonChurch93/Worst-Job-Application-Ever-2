import { createServer } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeSim } from './pinball-sim.mjs'
import { span5 } from './pinball-take-span5.mjs'
import { back } from './pinball-take-back.mjs'
import { makeHighway } from './pinball-highway.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const lay = process.argv[2] ? '-' + process.argv[2] : ''
const win = process.argv[3] ? '-' + process.argv[3] : ''
const plan = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-plan' + lay + '.json', 'utf8'))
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
const clock = [{ n: 0, t: 0, r0: 1, r1: 1, len: 0 }]
const timeAt = (n) => {
  let c = clock[0]
  for (const x of clock) if (x.n <= n) c = x
  const u = Math.max(0, n - c.n)
  const ramp = Math.min(u, c.len)
  const slow = c.len > 0 ? c.r0 * ramp + ((c.r1 - c.r0) * ramp * ramp) / (2 * c.len) : 0
  return c.t + (slow + c.r1 * (u - ramp)) / fps
}
// The film frame of a true time: the first frame whose time is not before it.
const frame = (t) => {
  let c = clock[0]
  for (const x of clock) if (x.t <= t + 1e-9) c = x
  let n = c.n + (c.len === 0 && c.r1 === 1 ? Math.max(0, Math.ceil((t - c.t) * fps - 1e-6)) : 0)
  while (timeAt(n) * fps < t * fps - 1e-6) n++
  while (n > 0 && timeAt(n - 1) * fps >= t * fps - 1e-6) n--
  return n
}
// A hit-stop: the whole take stands on a blow's own moment for so many frames, he, every steel ball and every track; the blow's frame shows the touch
// itself and the frames after are counted from it. With no frames it only sets the touch on its picture. To be called in the order of time, before any
// later moment is asked for its frame. The clock's moment is the blow's rounded up to the take's last written digit, so that the standing frames read
// the legs that begin on the blow. Where the plan holds touchPace the touch is set on a film picture, an even frame, unless the caller leaves the
// frame free: the clock runs slower over the frames before it, never under touchPace where the room since the last stop allows, and at its true pace
// again over the last touchRun frames into the touch. A touch that lies no more than touchEarly of a frame past an even frame is set on that frame
// instead: the clock runs that little faster over touchEarlyOver frames.
const hitStop = (t, frames, free) => {
  const on = Math.ceil(t * 1e6 - 1e-9) / 1e6
  if (clock.some((c) => c.r1 === 0 && Math.abs(c.t - on) < 2e-6)) return frame(t)
  if (P.touchPace === undefined) {
    const n = frame(t)
    clock.push({ n, t: on, r0: 0, r1: 0, len: 0 }, { n: n + frames, t: on, r0: 1, r1: 1, len: 0 })
    return n
  }
  const c = clock[clock.length - 1]
  if (c.r1 !== 1 || c.len !== 0 || on < c.t) throw new Error('A stop is asked out of the order of time')
  const x = c.n + (on - c.t) * fps
  const first = Math.ceil(x - 1e-4)
  const under = first - 1 - ((first - 1) % 2)
  const early = !free && P.touchEarly !== undefined && x - under > 1e-4 && x - under <= P.touchEarly && under - c.n >= 1
  const n = early ? under : free ? first : first + (first % 2)
  const short = n - x
  if (early) {
    const over = Math.min(under - c.n, P.touchEarlyOver)
    const pace = (over - short) / over
    clock.push({ n: n - over, t: c.t + (n - over - c.n) / fps, r0: pace, r1: pace, len: 0 })
    paced.push([n, over, pace])
  }
  if (short > 1e-4) {
    const over = Math.min(n - c.n, Math.ceil(short / (1 - P.touchPace) - 1e-9))
    const run = Math.max(0, Math.min(P.touchRun, n - c.n - over))
    const pace = (over - short) / over
    clock.push({ n: n - run - over, t: c.t + (n - run - over - c.n) / fps, r0: pace, r1: pace, len: 0 })
    if (run > 0) clock.push({ n: n - run, t: on - run / fps, r0: 1, r1: 1, len: 0 })
    paced.push([n, over, pace])
  }
  clock.push({ n, t: on, r0: 0, r1: 0, len: 0 }, { n: n + frames, t: on, r0: 1, r1: 1, len: 0 })
  return n
}
const paced = []
// The last film frame whose time is not after a true time.
const until = (t) => {
  const n = frame(t)
  return timeAt(n) * fps <= t * fps + 1e-6 ? n : n - 1
}
const names = []
const tracks = {}
const notes = []
const causes = []
const name = (n, t, kind, id, at) => {
  if (P.stops && P.stops[n] !== undefined) hitStop(t, P.stops[n], (P.stopsFree ?? []).includes(n))
  names.push({ name: n, t, kind, ...(id ? { id } : {}), ...(at === undefined ? {} : { at: typeof at === 'function' ? at() : at }) })
}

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
const tFace = tCup + wait * Math.sqrt(P.housingRest / P.pull)
legs.push({ t: tCup, k: 'hold', st: 'cup', p: [cup[0], cup[1], zStreet], off: [{ t: tCup, a: [0, 0, P.pull / (wait * wait)], w: [P.cupDip, P.cupDipFade, P.cupDipSwing, 0] }, { t: tFace, a: [P.housingRest] }] })
tracks.plunger = [{ t: 0, a: [0] }, { t: tCup, a: [0, 0, 1 / (wait * wait)], w: [P.cupDip / P.pull, P.cupDipFade, P.cupDipSwing, 0] }]
P.lampSeconds.forEach((s, i) => name(['lampPlate', 'lampStreet', 'lampOffice', 'lampCorporate'][i], s, 'cue'))
name('ringStreet', P.lampSeconds[0] + P.ringStreetAfter / fps, 'cue', 'street.flipper.right')

// 1.2 the plunger, the lane, the arc
name('launch', tLaunch, 'blow', 'plunger')
const tStroke = (2 * P.pull) / P.launchSpeed
const kickAcc = P.launchSpeed / tStroke
const tStrike = Math.sqrt((2 * (P.pull - P.housingRest)) / kickAcc)
name('plungerBlow', tLaunch + tStrike, 'blow', 'plunger', () => frame(tLaunch + tStrike) - P.blowShown)
legs.push({ t: tLaunch + tStrike, k: 'free', st: 'cup', p: [cup[0], cup[1] + P.housingRest], v: [0, -kickAcc * tStrike], acc: [0, -kickAcc], z: zStreet })
notes.push(['plunger: he follows the tip back balls', P.housingRest, 'and rests against the housing from frame', f3(tFace * fps), 'the tip draws on to', P.pull, 'fires on', f3(tLaunch * fps), 'strikes him frames later', f3(tStrike * fps), 'at balls a second', f3(kickAcc * tStrike), 'he is on the lane at', f3((tLaunch + tStroke) * fps)])
tracks.plunger.push({ t: tLaunch, a: [1, 0, -0.5 * kickAcc / P.pull] }, { t: tLaunch + tStroke, a: [0] })
const tRail = tLaunch + tStroke
const railLen = L.railLength(launch)
// the lane's knocks: where the plan names lamps of the lane he clips each as he passes, loses a part of his pace on it and has it back laneBack frames
// later; the tool sets each touch within laneReach of the lamp's middle so that it falls on an even frame where that reach allows
const lane = []
const lanePieces = []
let tLane = tRail
let sLane = 0
const stretch = (s1, v0, v1) => {
  const r = ride(launch, sLane, s1, v0, v1, tLane)
  lane.push({ s0: sLane, s1, v0, acc: (v1 - v0) / r.T, t: tLane })
  lanePieces.push(...r.pieces)
  tLane += r.T
  sLane = s1
}
;(P.laneKnocks ?? []).forEach((k, i) => {
  const mid = cup[1] - L.table.lamps.find((x) => x.id === k.on).c[1]
  const c = clock[clock.length - 1]
  const x = c.n + (tLane + ride(launch, sLane, mid, P.launchSpeed, P.launchSpeed, 0).T - c.t) * fps
  const even = 2 * Math.round(x / 2)
  const reach = (P.laneReach * fps) / P.launchSpeed
  const shift = even - x < -reach ? reach : Math.min(reach, even - x)
  stretch(mid + (shift * P.launchSpeed) / fps, P.launchSpeed, P.launchSpeed)
  name('laneKnock.' + (i + 1), tLane, 'blow', k.on)
  const v = P.launchSpeed * k.keep
  const from = sLane
  stretch(root1((s) => ride(launch, from, s, v, P.launchSpeed, 0).T - P.laneBack / fps, from + 0.01, from + 4), v, P.launchSpeed)
  notes.push(['lane: knock', i + 1, 'on', k.on, 'balls past its middle', f3(from - mid), 'he keeps of full', k.keep, 'has his pace back balls on', f3(sLane - from)])
})
stretch(P.arcFrom, P.launchSpeed, P.launchSpeed)
const up = { pieces: lanePieces, T: tLane - tRail }
const laneTime = (s) => {
  if (!P.laneKnocks) return tRail + ride(launch, 0, s, P.launchSpeed, P.launchSpeed, 0).T
  const q = lane.find((x) => s <= x.s1)
  const d = ride(launch, q.s0, s, 1, 1, 0).T
  return q.t + (Math.abs(q.acc) < 1e-9 ? d / q.v0 : (-q.v0 + Math.sqrt(q.v0 * q.v0 + 2 * q.acc * d)) / q.acc)
}
const tArc = tRail + up.T
const over = ride(launch, P.arcFrom, railLen, P.launchSpeed, P.launchSpeed, tArc)
legs.push({ t: tRail, k: 'rail', st: 'rail', id: 'launch', s: [...up.pieces, ...over.pieces] })
name('arc', tArc, 'cue')
for (const [k, n] of [[2, 'laneOffice'], [1, 'laneCorporate']]) name(n, laneTime(cup[1] - L.TIER_Y[k]), 'cue')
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
  const r1 = roll(E, A, P.launchSpeed)
  // the kick: he enters the door along its turning
  const miss = (th) => {
    const Q = add(door, [Math.cos(th), Math.sin(th)], P.doorReach)
    const k = roll(A, Q, len(r1.v1))
    return dot(unit(k.v1), [Math.cos(th), Math.sin(th)])
  }
  const thIn = root1(miss, (200 / 180) * Math.PI, (275 / 180) * Math.PI)
  const Q = add(door, [Math.cos(thIn), Math.sin(thIn)], P.doorReach)
  const r2 = roll(A, Q, len(r1.v1))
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
const tDoor1 = tS1 + W.r2.T
name('doorStrike', tDoor1, 'blow', 'corporate.revolving')
const backed = P.backToStart ? back({ P, fps, g, legs, causes, notes, tracks, name, root1, f3, launch, railLen, cup, zStreet, zTop, door, E, W, slingL, kickAcc, wait, frame }, tDoor1) : null
const tDoor = backed ? backed.tDoor : tDoor1
if (backed) name('doorStrike.2', tDoor, 'blow', 'corporate.revolving')
const whirl = [0, 1, 2].map((i) => ({ t: tDoor + W.knots[i], a: [W.th[i], W.w[i], (W.w[i + 1] - W.w[i]) / (2 * (W.knots[i + 1] - W.knots[i])), 0] }))
legs.push({ t: tDoor, k: 'carry', st: 'door', c: door, r: P.doorReach, z: zTop, th: whirl })
name('doorTurn1', tDoor + W.marks[0], 'cue')
name('doorTurn2', tDoor + W.marks[1], 'cue')
name('doorTurn3', tDoor + W.marks[2], 'cue')
const tThrow = tDoor + W.knots[3]
name('doorThrow', tThrow, 'blow', 'corporate.revolving')
const quarter = Math.PI / 2
const seat = -((((P.doorWingAt / deg - W.thIn - quarter / 2) % quarter) + quarter) % quarter)
const tSeat = P.doorSeat / fps
if (tSeat >= W.knots[1]) throw new Error('The door takes its seat about him later than its first even turn lasts')
tracks.door = [{ t: 0, a: [0] }, { t: tDoor, a: [0, W.w[0] + seat / tSeat, 0, 0] }, { t: tDoor + tSeat, a: [W.w[0] * tSeat + seat, W.w[0], 0, 0] }, ...whirl.slice(1).map((p) => ({ t: p.t, a: [p.a[0] - W.thIn + seat, p.a[1], p.a[2], 0] })), { t: tThrow, a: [W.thOut - W.thIn + seat + rates[2] * P.doorFade], w: [-rates[2] * P.doorFade, 1 / P.doorFade, 0, Math.PI / 2] }]
if (backed) tracks.door = backed.doorTrack(tracks.door)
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
name('officeLand', tOffice, 'blow', cupTo.id)
const rest = L.FLIP.rest
tracks['flipper.0'] = [{ t: 0, a: [rest] }, { t: tTip, a: [rest + P.tipSag], w: [Math.hypot(P.tipSag, P.tipKnock), P.tipFade, P.tipSwing, Math.atan2(-P.tipSag, P.tipKnock)] }]
for (let i = 1; i < 6; i++) tracks['flipper.' + i] = [{ t: 0, a: [rest] }]

// 2.1 to 2.5: the cups pass him round, the storm in the notch, the triple kick, the dead flipper's tip, the edge, the Street slingshot, the firehouse's door
const S = makeSim(L, g, R, fps, () => rest)
const zOffice = L.floorZ(1)
const hLand = zTop - 0.5 * P.airFall * r4.T * r4.T - zOffice
const count = { cup: 1, sling: 0, ric: 0 }
const blows = [tOffice]
name('cupHit.1', tOffice, 'blow', cupTo.id)
let cur = { t: tOffice, p: [r4.p[0], r4.p[1]], n: unit(sub(r4.p, cupTo.c)), th: S.thing(1, cupTo.id), v: r4.v }
if (process.env.TAKE_LAND) writeFileSync(process.env.TAKE_LAND, JSON.stringify({ p: cur.p, n: cur.n, th: cupTo.id }))
const kicker = (th) => th.kind === 'cup' || th.kind === 'sling'
// He leaves the thing he is on with v and rolls free; a plain wall or target turns him like a mirror and is a blow with a name; the roll ends on the next thing that kicks.
const send = (v, tier, z, high = 0) => {
  let p = cur.p
  let skip = cur.th
  let t = cur.t
  for (;;) {
    if (high > 0) {
      const tDown = Math.sqrt((2 * high) / P.airFall)
      legs.push({ t, k: 'free', st: 'air', p, v, acc: [0, g], z: z + high, fall: P.airFall })
      legs.push({ t: t + tDown, k: 'free', st: 'roll', p: [p[0] + v[0] * tDown, p[1] + v[1] * tDown + 0.5 * g * tDown * tDown], v: [v[0], v[1] + g * tDown], acc: [0, g], z })
      high = 0
    } else legs.push({ t, k: 'free', st: 'roll', p, v, acc: [0, g], z })
    const h = S.fly(p, v, tier, t, 1.5, skip)
    if (!h) throw new Error('He meets nothing after ' + (skip ? skip.id : 'the air'))
    t += h.T
    if (kicker(h.th)) {
      cur = { t, p: h.p, n: h.n, th: h.th, v: h.v }
      return h
    }
    if (!P.ricochetOn.includes(h.th.id)) throw new Error('He strikes ' + h.th.id + ' at ' + h.p.map(f3))
    name('ricochet.' + ++count.ric, t, 'blow', h.th.id)
    v = add(h.v, h.n, -2 * dot(h.v, h.n))
    p = h.p
    skip = h.th
  }
}
const struck = (h) => {
  blows.push(cur.t)
  if (h.th.kind === 'cup') name('cupHit.' + ++count.cup, cur.t, 'blow', h.th.id)
  else name('slingOffice.' + ++count.sling, cur.t, 'blow', h.th.id)
}
const off = (d, speed) => {
  const a = Math.atan2(cur.n[1], cur.n[0]) + d / deg
  return [Math.cos(a) * speed, Math.sin(a) * speed]
}
const aimed = (b, speed) => {
  const v = roll(cur.p, b, speed).v0
  if (angle(v, cur.n) > P.kickCone) throw new Error('A kick off ' + cur.th.id + ' lies ' + f3(angle(v, cur.n)) + ' degrees off its square')
  return v
}
P.officeKicks.forEach(([d, speed], i) => struck(send(off(d, speed), 1, zOffice, i === 0 ? hLand : 0)))
name('cupsFast', blows[P.cupsFastAt], 'cue')
name('smokeFirst', blows[P.smokeAt], 'cue')
name('stormStart', cur.t, 'cue')
// the storm: he rattles in the notch between two cups, wide at first, then deeper, until both bat him out
const cups = L.table.bumpers.filter((b) => b.tier === 1)
const low = cups.find((b) => b.id === 'office.bumper.3')
const reach = low.r + R
const notch = (other) => {
  const mid = add(low.c, sub(other.c, low.c), 0.5)
  const along = unit(sub(other.c, low.c))
  const third = cups.find((b) => b !== low && b !== other)
  let out = [along[1], -along[0]]
  if (dot(out, sub(mid, third.c)) < 0) out = [-out[0], -out[1]]
  const W = add(mid, out, Math.sqrt(reach * reach - dot(sub(mid, low.c), sub(mid, low.c))))
  const on = (c, s) => {
    const a0 = Math.atan2(W[1] - c.c[1], W[0] - c.c[0])
    const far = c === low ? other : low
    const pick = [1, -1].map((k) => add(c.c, [Math.cos(a0 + (k * s) / deg), Math.sin(a0 + (k * s) / deg)], reach))
    return len(sub(pick[0], far.c)) > len(sub(pick[1], far.c)) ? pick[0] : pick[1]
  }
  return { other, W, out, on }
}
const N = cups.filter((b) => b !== low).map(notch).sort((a, b) => len(sub(a.W, cur.p)) - len(sub(b.W, cur.p)))[0]
const s0 = angle(sub(cur.p, cur.th.c), sub(N.W, cur.th.c))
for (let k = 1; k <= P.stormBlows; k++) {
  const s = k <= P.stormOut ? s0 + ((P.stormWide - s0) * k) / P.stormOut : P.stormWide + ((P.stormDeep - P.stormWide) * (k - P.stormOut)) / (P.stormBlows - P.stormOut)
  if (process.env.TAKE_SAY) say('rattle', k, f3(s), cur.th.id, f3(angle(roll(cur.p, N.on(cur.th.id === low.id ? N.other : low, s), P.full).v0, cur.n)))
  const to = cur.th.id === low.id ? N.other : low
  const h = send(aimed(N.on(to, s), P.full), 1, zOffice)
  if (h.th.id !== to.id) throw new Error('The rattle left the notch at blow ' + k)
  struck(h)
}
name('gapBatted', cur.t, 'blow', cur.th.id)
name('gapTry', cur.t - P.gapTryFrames / fps, 'cue')
const hS = send([N.out[0] * P.full, N.out[1] * P.full], 1, zOffice)
if (hS.th.kind !== 'sling') throw new Error('Batted out of the notch he meets ' + hS.th.id)
struck(hS)
name('tripleAir', cur.t, 'cue')
const side = Math.sign(cur.p[0] - low.c[0])
const hU = send(aimed(add(low.c, [side * Math.sin(P.tripleUnder / deg), Math.cos(P.tripleUnder / deg)], reach), P.full), 1, zOffice)
if (hU.th.id !== low.id) throw new Error('Thrown at the low cup he meets ' + hU.th.id)
struck(hU)
const tKick = cur.t
name('tripleKick', tKick, 'blow', low.id)
const flipO = L.table.flippers.find((f) => f.id === 'office.flipper.left')
const tipO = [flipO.pivot[0] + L.FLIP_REACH * L.COS25, flipO.pivot[1] + L.FLIP_REACH * L.SIN25]
const vK = aimed([P.tripleAim, tipO[1]], P.full)
legs.push({ t: tKick, k: 'free', st: 'roll', p: cur.p, v: vK, acc: [0, g], z: zOffice })
const hT = S.fly(cur.p, vK, 1, tKick, 1, cur.th)
if (!hT || hT.th.id !== flipO.id) throw new Error('The triple kick sends him onto ' + (hT ? hT.th.id : 'nothing'))
const tTip2 = tKick + hT.T
name('try2Pass', tTip2, 'blow', flipO.id)
const vT2 = add(hT.v, hT.n, -(1 + P.tipGive) * dot(hT.v, hT.n))
legs.push({ t: tTip2, k: 'free', st: 'roll', p: hT.p, v: vT2, acc: [0, g], z: zOffice })
const lip2 = L.TIER_Y[2]
const toLip2 = root1((t) => hT.p[1] + vT2[1] * t + 0.5 * g * t * t - lip2, 0, 0.5)
const hE = S.fly(hT.p, vT2, 1, tTip2, toLip2, hT.th)
if (hE) throw new Error('Before the edge he strikes ' + hE.th.id)
const tEdge2 = tTip2 + toLip2
const pLip2 = [hT.p[0] + vT2[0] * toLip2, lip2]
const vLip2 = [vT2[0], vT2[1] + g * toLip2]
name('edge2', tEdge2, 'cue')
// The Street by rows (T131 fz). A wall, a post and a house are mirrors: he leaves by the mirror with a named give. A slingshot and a live bat throw: the
// row names where his middle is to be on the next touch and how many frames the flight takes. Every free stretch keeps the plan's rim to every part of
// the highway, or the tool stops. The fall off the Office's edge is paced so that he lands landBefore frames before the first row's touch.
const { TRACK, FLAP } = await server.ssrLoadModule('/src/table/real/play/ramps.ts')
const HW = makeHighway(L, TRACK, P.highway, FLAP)
const flown = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
const rimOf = (p, v, T) => {
  let least = { gap: Infinity, id: '' }
  const steps = Math.max(2, Math.ceil(T * fps * P.highway.fine))
  for (let i = 0; i <= steps; i++) { const r = HW.rim(flown(p, v, (T * i) / steps), R); if (r.gap < least.gap) least = r }
  return least
}
const said = []
const steel = []
const steelOpen = []
const tAirOld = Math.sqrt((2 * (zOffice - zStreet)) / P.airFall)
const first = S.fly(flown(pLip2, vLip2, tAirOld), [vLip2[0], vLip2[1] + g * tAirOld], 2, tEdge2 + tAirOld, 1, null)
if (!first || first.th.id !== P.street[0][1]) throw new Error('Off the Office\'s edge he first meets ' + (first ? first.th.id + ' at ' + first.p.map(f3) : 'nothing'))
const tAir = tAirOld + first.T - P.landBefore / fps
const fall = (2 * (zOffice - zStreet)) / (tAir * tAir)
legs.push({ t: tEdge2, k: 'free', st: 'air', p: pLip2, v: vLip2, acc: [0, g], z: zOffice, fall })
const tLand2 = tEdge2 + tAir
const pLand = flown(pLip2, vLip2, tAir)
const vLand = [vLip2[0], vLip2[1] + g * tAir]
if (pLand[1] < L.table.segs.find((s) => s.id === 'street.top').a[1] + R) throw new Error('He would land on the Street\'s top wall')
name('streetLand', tLand2, 'blow', 'street.floor')
said.push(['streetLand at', pLand.map(f3), 'with', vLand.map(f3), 'frame', frame(tLand2), 'air seconds', f3(tAir)])
tracks['flipper.2'] = [{ t: 0, a: [rest] }, { t: tTip2, a: [rest + P.tipSag], w: [Math.hypot(P.tipSag, P.tipKnock), P.tipFade, P.tipSwing, Math.atan2(-P.tipSag, P.tipKnock)] }]
const flipS = L.table.flippers.find((f) => f.id === 'street.flipper.right')
const taper = (L.FLIP.tip - L.FLIP.radius) / L.FLIP_REACH
// the right Street flipper's line at an angle: toward its tip, its square on his side, and his middle's own line along its narrowing face
const lineAt = (a, F = flipS) => {
  const side = F.pivot[0] < L.MID ? 1 : -1
  const d = [side * Math.cos(a / deg), Math.sin(a / deg)]
  const n = [side * Math.sin(a / deg), -Math.cos(a / deg)]
  return { d, n, e: unit(add(d, n, taper)) }
}
const gapAt = (p, a, F = flipS) => {
  const q = lineAt(a, F)
  const s = Math.max(0, Math.min(L.FLIP_REACH, dot(sub(p, F.pivot), q.d)))
  return len(sub(p, add(F.pivot, q.d, s))) - R - L.FLIP.radius - taper * s
}
// a ball's middle on a bat at rest, so far from its pivot toward its tip
const onBat = (F, s) => { const q = lineAt(rest, F); return add(add(F.pivot, q.d, s), q.n, R + L.FLIP.radius + taper * s) }
const l0 = lineAt(rest)
const snap = L.FLIP.seconds
const rampFoot = (() => { const rp = L.railOf(JSON.parse(readFileSync(root + '/src/scenes/pinball/take-plan-span5' + win + '.json', 'utf8')).rampRail.v).points; return [rp[rp.length - 1][0], rp[rp.length - 1][1]] })()
cur = { t: tLand2, p: pLand, v: vLand, th: null, n: null }
let on = null
let handed = null
let nClick, tClick2, nClick2, tClick3, pClick3, aThrow, tLand3
// his flight from where he is to the thing a row names: the leg, the rim kept, the touch
const arrive = (want) => {
  const h = S.fly(cur.p, cur.v, 2, cur.t, 1.5, cur.th)
  if (!h || h.th.id !== want) throw new Error('Bound for ' + want + ' he meets ' + (h ? h.th.id + ' at ' + h.p.map(f3) : 'nothing') + ' from ' + cur.p.map(f3) + ' with ' + cur.v.map(f3))
  const r = rimOf(cur.p, cur.v, h.T)
  if (r.gap < P.highway.rim) throw new Error('Bound for ' + want + ' his rim comes within ' + f3(r.gap) + ' of ' + r.id)
  legs.push({ t: cur.t, k: 'free', st: 'roll', p: cur.p, v: cur.v, acc: [0, g], z: zStreet })
  return { t: cur.t + h.T, p: h.p, v: h.v, n: h.n, th: h.th, rim: r.gap, T: h.T, from: cur.p, pace: len(cur.v) / P.full }
}
// a throw: his middle is to be at b on the next touch, so many frames after this blow's stand; the aim is set on the thing's own face by flying it
const thrown = (nm, b, frames) => {
  const T = timeAt(frame(on.t) + (P.stops[nm] ?? 0) + frames) - on.t
  let q = b
  let v = null
  for (let i = 0; i < 8; i++) {
    v = [(q[0] - on.p[0]) / T, (q[1] - on.p[1]) / T - 0.5 * g * T]
    const h = S.fly(on.p, v, 2, on.t, T + 0.1, on.th)
    if (!h) break
    q = h.p
  }
  if (on.n && angle(v, on.n) > P.kickCone) throw new Error('The throw off ' + nm + ' lies ' + f3(angle(v, on.n)) + ' degrees off the thing\'s square')
  if (len(v) > P.full * P.throwMost) throw new Error('The throw off ' + nm + ' is faster than the plan lets a throw be: of full ' + f3(len(v) / P.full))
  return v
}
const rowAt = {}
// A steel ball of the firehouse: it leaves the doors on the blow the plan names, rolls to the highway's flap, rides the highway and the garage's spiral
// down into the right inlane and runs out along the inlane's floor onto the right bat, all at ONE pace, which is whatever brings it under him at the
// place on the bat the row names. The two balls' blow is the take's own: weights as the plan says, the give along the line of their middles.
const meet = (nm, id, how) => {
  const bat = flipS
  const tOut = rowAt[P.steelOn]
  if (tOut === undefined) throw new Error('The steel ball is to leave on ' + P.steelOn + ', which is not laid before ' + nm)
  const himAt = (u) => flown(cur.p, cur.v, u)
  const fallT = S.fly(cur.p, cur.v, 2, cur.t, 1.5, cur.th)
  if (!fallT || fallT.th.id !== bat.id) throw new Error('Without the steel ball he would not come down on the bat but on ' + (fallT ? fallT.th.id : 'nothing'))
  const T = fallT.T - how[1] / fps
  let lo = null
  for (let k = 0; k <= 548 && lo === null; k++) if (len(sub(himAt(T), onBat(bat, k / 200))) <= 2 * R) lo = k
  if (lo === null || lo === 0) throw new Error('So long before he lands no place on the bat\'s root side lies a ball from him')
  const sMeet = root1((x) => len(sub(himAt(T), onBat(bat, x))) - 2 * R, (lo - 1) / 200, lo / 200)
  const st = onBat(bat, sMeet)
  const tMeet = cur.t + T
  const r = rimOf(cur.p, cur.v, T)
  if (r.gap < P.highway.rim) throw new Error('Bound for ' + nm + ' his rim comes within ' + f3(r.gap) + ' of ' + r.id)
  const H = himAt(T)
  const vIn = [cur.v[0], cur.v[1] + g * T]
  // the ball's road, in order: the floor from the doors to the flap, the two rails, the inlane's floor, the bat
  const door = L.holdOf(P.steelDoor).mouth
  const hw = L.railOf(P.steelRails[0])
  const sp = L.railOf(P.steelRails[1])
  const start = [hw.points[0][0], hw.points[0][1]]
  const end = [sp.points[sp.points.length - 1][0], sp.points[sp.points.length - 1][1]]
  const guide = L.table.segs.find((x) => x.id === P.steelGuide)
  const gd = unit(sub(guide.b, guide.a))
  const gn = gd[0] < 0 ? [-gd[1], gd[0]] : [gd[1], -gd[0]]
  const gEnd = add(guide.b, gn, R)
  const way = [end, [end[0], end[1] + P.steelDown], add(gEnd, gd, -P.steelJoin), gEnd, onBat(bat, 0), st]
  const len3 = (rail) => { let d = 0; for (let i = 1; i < rail.points.length; i++) d += Math.hypot(rail.points[i][0] - rail.points[i - 1][0], rail.points[i][1] - rail.points[i - 1][1], rail.points[i][2] - rail.points[i - 1][2]); return d }
  const floorLen = way.slice(1).reduce((a, q, i) => a + len(sub(q, way[i])), 0)
  const whole = len(sub(start, door)) + len3(hw) + len3(sp) + floorLen
  const pace = whole / (tMeet - tOut)
  if (pace > P.full * P.steelPaceMost) throw new Error('The steel ball would need ' + f3(pace / P.full) + ' of his full pace')
  const sl = []
  let t = tOut
  const straight = (a, b) => { const d = len(sub(b, a)); sl.push({ t, p: a, v: [((b[0] - a[0]) / d) * pace, ((b[1] - a[1]) / d) * pace], acc: [0, 0] }); t += d / pace }
  straight(door, start)
  for (const rail of [hw, sp]) { const rd = ride(rail, 0, L.railLength(rail), pace, pace, t); sl.push({ t, k: 'rail', id: rail.id, s: rd.pieces, p: [rail.points[0][0], rail.points[0][1]], v: [0, 0], acc: [0, 0] }); t += rd.T }
  const tInlane = t
  way.slice(1).forEach((q, i) => straight(way[i], q))
  if (Math.abs(t - tMeet) > 1e-6) throw new Error('The steel ball\'s road does not close on the meeting: seconds ' + f3(t - tMeet))
  const b0 = lineAt(rest, bat)
  const u = [b0.e[0] * pace, b0.e[1] * pace]
  const n = unit(sub(H, st))
  const give = dot(vIn, n)
  const steelIn = dot(u, n)
  if (give - steelIn >= 0) throw new Error('He and the steel ball do not close on one another')
  const himOut = (give + P.steelWeight * steelIn - P.steelWeight * P.steelGive * (give - steelIn)) / (1 + P.steelWeight)
  const steelOut = (give + P.steelWeight * steelIn + P.steelGive * (give - steelIn)) / (1 + P.steelWeight)
  const vOut = add(vIn, n, himOut - give)
  const uOut = add(u, n, steelOut - steelIn)
  legs.push({ t: cur.t, k: 'free', st: 'roll', p: cur.p, v: cur.v, acc: [0, g], z: zStreet })
  if (P.stops[nm] === undefined) throw new Error('The plan holds no stand for ' + nm)
  name(nm, tMeet, 'blow', id)
  name(P.steelNames.out, tOut, 'cue', P.steelDoor)
  name(P.steelNames.inlane, tInlane, 'cue', sp.id)
  rowAt[nm] = tMeet
  if (len(vOut) < P.full * P.paceLeast) throw new Error('He leaves ' + nm + ' under the least pace: of full ' + f3(len(vOut) / P.full))
  // after the blow the ball keeps the bat: down it to its tip, off the tip and down the drain, gone when it is a ball under the exit's line
  const alongOut = dot(uOut, b0.e)
  if (alongOut <= 0) throw new Error('After the blow the steel ball would run back up the bat')
  const pull = g * b0.e[1]
  const toTip = (L.FLIP_REACH - sMeet) / dot(b0.e, b0.d)
  const tTip = root1((x) => alongOut * x + 0.5 * pull * x * x - toTip, 0, 2)
  const tip = onBat(bat, L.FLIP_REACH)
  const vTip = [b0.e[0] * (alongOut + pull * tTip), b0.e[1] * (alongOut + pull * tTip)]
  sl.push({ t: tMeet, p: st, v: [b0.e[0] * alongOut, b0.e[1] * alongOut], acc: [b0.e[0] * pull, b0.e[1] * pull] })
  steelOpen.push({ id, tOut, tMeet, sl, t: tMeet + tTip, p: tip, v: vTip, bat })
  said.push([nm, 'in the air at', H.map(f3), 'frames', f3(T * fps), 'rim', f3(r.gap), 'the ball on the bat at', st.map(f3), 'balls from its pivot', f3(sMeet), 'frames before he would land', how[1], 'its whole road, balls', f3(whole), 'in frames', f3((tMeet - tOut) * fps), 'its one pace of full', f3(pace / P.full), 'line of middles', n.map(f3), 'he comes at of full', f3(len(vIn) / P.full), 'leaves at', vOut.map(f3), 'of full', f3(len(vOut) / P.full), 'turned degrees', f3(angle(vIn, vOut)), 'the ball leaves at', uOut.map(f3), 'along the bat of full', f3(alongOut / P.full), 'off the tip frames after', f3(tTip * fps)])
  cur = { t: tMeet, p: H, v: vOut, th: null, n }
}
const row = ([nm, want, how], i) => {
  if (how[0] === 'meet') { meet(nm, want, how); return }
  if (!handed) on = arrive(want)
  else { on = handed; handed = null }
  rowAt[nm] = on.t
  if (P.stops[nm] === undefined) throw new Error('The plan holds no stand for ' + nm)
  if (how === 'sag' || how[0] === 'sag') {
    // the dead flipper sags under him and he runs along it; the next row is its click: at the place of the click, or so many frames after he lands
    const F = L.table.flippers.find((f) => f.id === want)
    const hD = on
    tLand3 = hD.t
    name(nm, tLand3, 'blow', want)
    const b0 = lineAt(rest, F)
    const sagTo = rest + P.landSag
    const l1 = lineAt(sagTo, F)
    const along = dot(hD.v, b0.e)
    const vOn = [l1.e[0] * along, l1.e[1] * along]
    const sagAt = (u) => add(hD.p, add(hD.v, vOn), u / 2)
    const tSag = root1((u) => gapAt(sagAt(u), sagTo, F), 1e-5, P.sagMost)
    const accSag = [(vOn[0] - hD.v[0]) / tSag, (vOn[1] - hD.v[1]) / tSag]
    legs.push({ t: tLand3, k: 'free', st: 'roll', p: hD.p, v: hD.v, acc: accSag, z: zStreet })
    causes.push({ name: 'flipperSag', t0: tLand3, t1: tLand3 + tSag })
    const pOn = sagAt(tSag)
    const pull = g * l1.e[1]
    legs.push({ t: tLand3 + tSag, k: 'free', st: 'roll', p: pOn, v: vOn, acc: [l1.e[0] * pull, l1.e[1] * pull], z: zStreet })
    const sOn = dot(sub(pOn, F.pivot), l1.d)
    let tRoll
    if (how === 'sag') {
      const way = (L.FLIP_REACH - P.click1Short - sOn) / dot(l1.e, l1.d)
      if (way <= 0) throw new Error('He lands beyond the place of the click')
      tRoll = root1((u) => along * u + 0.5 * pull * u * u - way, 0, 1)
    } else tRoll = timeAt(frame(tLand3) + how[1]) - tLand3 - tSag
    const went = along * tRoll + 0.5 * pull * tRoll * tRoll
    const sClick = sOn + went * dot(l1.e, l1.d)
    if (sClick < P.clickRoot || sClick > L.FLIP_REACH) throw new Error('At the click he would be ' + f3(sClick) + ' balls from the bat\'s pivot')
    const tClick = tLand3 + tSag + tRoll
    const during = [0, 1, 2, 3].map((k) => (tSag * k) / 3)
    const needs = during.map((u, k) => (k === 0 ? rest : root1((a) => gapAt(add(hD.p, add(hD.v, accSag, u / 2), u), a, F), rest - 1, sagTo + 5)))
    const cubic = [0, 0, 0, 0]
    during.forEach((ui, k) => {
      let poly = [needs[k]]
      during.forEach((uj, j) => {
        if (j === k) return
        const next = new Array(poly.length + 1).fill(0)
        poly.forEach((c, m) => { next[m] -= (c * uj) / (ui - uj); next[m + 1] += c / (ui - uj) })
        poly = next
      })
      poly.forEach((c, m) => { cubic[m] += c })
    })
    tracks['flipper.' + F.index] = [{ t: 0, a: [rest] }, { t: tLand3, a: cubic }, { t: tLand3 + tSag, a: [sagTo] }, { t: tClick, a: [sagTo, (L.FLIP.up - sagTo) / snap] }, { t: tClick + snap, a: [L.FLIP.up] }, { t: tClick + snap + P.clickStand / fps, a: [L.FLIP.up, (rest - L.FLIP.up) / P.flipFall] }, { t: tClick + snap + P.clickStand / fps + P.flipFall, a: [rest] }]
    handed = { t: tClick, p: add(pOn, l1.e, went), v: [l1.e[0] * (along + pull * tRoll), l1.e[1] * (along + pull * tRoll)], n: l1.n, th: S.thing(2, F.id), rim: Infinity, T: tSag + tRoll, from: hD.p, pace: len(hD.v) / P.full }
    said.push([nm, 'on', want, 'at', hD.p.map(f3), 'frames', f3(hD.T * fps), 'rim', f3(hD.rim), 'in of full', f3(len(hD.v) / P.full), 'balls from its pivot', f3(sOn), 'along it toward its tip, of full', f3(along / P.full), 'sag seconds', f3(tSag), 'ran balls', f3(went), 'in frames', f3((tSag + tRoll) * fps), 'to balls from its pivot', f3(sClick)])
    return
  }
  if (how === 'catch') {
    // he lands on the fallen flipper and rolls to the place of the second click; it catches him, winds and throws: the next row is the third click
    const drop = on
    name(nm, drop.t, 'blow', want)
    if (P.rollsWith === nm) name('heRolls', drop.t, 'cue')
    const along2 = dot(drop.v, l0.e)
    const way2 = (L.FLIP_REACH - P.clickShort - dot(sub(drop.p, flipS.pivot), l0.d)) / dot(l0.e, l0.d)
    if (way2 <= 0) throw new Error('He drops beyond the place of the click')
    legs.push({ t: drop.t, k: 'free', st: 'roll', p: drop.p, v: [l0.e[0] * along2, l0.e[1] * along2], acc: [l0.e[0] * g * l0.e[1], l0.e[1] * g * l0.e[1]], z: zStreet })
    const tRoll2 = root1((u) => along2 * u + 0.5 * g * l0.e[1] * u * u - way2, 0, 3)
    const pClick2 = add(drop.p, l0.e, way2)
    tClick2 = drop.t + tRoll2
    const track = tracks['flipper.' + flipS.index] ?? (tracks['flipper.' + flipS.index] = [{ t: 0, a: [rest] }])
    if (track[track.length - 1].t > drop.t) throw new Error('He lands on the flipper before it has fallen back')
    name('click2', tClick2, 'blow', flipS.id)
    if (P.lampsWith === 'click2') name('lampsOut', tClick2, 'cue')
    nClick2 = frame(tClick2)
    name('catchHeld', timeAt(nClick2 + P.catchAfter), 'cue', flipS.id)
    name('doorLit', timeAt(nClick2 + P.doorLitAfter), 'cue')
    const tWind = timeAt(nClick2 + P.windAfter)
    tClick3 = timeAt(nClick2 + P.click3After)
    name('windUp', tWind, 'cue', flipS.id)
    const swing = P.click3Swing / fps
    const oneMove = tWind < tClick2 + snap
    const lifted = Math.min(1, (tClick3 - tClick2) / snap)
    aThrow = oneMove ? rest + (L.FLIP.up - rest) * lifted : L.FLIP.up + P.windDown
    track.push({ t: tClick2, a: [rest, (L.FLIP.up - rest) / snap] }, { t: tClick2 + snap, a: [L.FLIP.up] }, ...(oneMove ? [] : [{ t: tWind, a: [L.FLIP.up, P.windDown / (tClick3 - tWind)] }, { t: tClick3, a: [L.FLIP.up + P.windDown, -P.windDown / swing] }, { t: tClick3 + swing, a: [L.FLIP.up] }]))
    const arm = sub(pClick2, flipS.pivot)
    const th0 = Math.atan2(arm[1], arm[0])
    const turn = (a) => th0 - (a - rest) / deg
    legs.push({ t: tClick2, k: 'carry', st: 'held', c: flipS.pivot, r: len(arm), z: zStreet, th: [{ t: tClick2, a: [th0, -(L.FLIP.up - rest) / snap / deg] }, ...(oneMove ? (lifted < 1 ? [] : [{ t: tClick2 + snap, a: [turn(L.FLIP.up)] }]) : [{ t: tClick2 + snap, a: [turn(L.FLIP.up)] }, { t: tWind, a: [turn(L.FLIP.up), -P.windDown / (tClick3 - tWind) / deg] }])] })
    causes.push({ name: 'flipperCatch', t0: tClick2, t1: oneMove ? tClick3 : tClick2 + snap + 1 / fps })
    const th3 = turn(aThrow)
    pClick3 = [flipS.pivot[0] + len(arm) * Math.cos(th3), flipS.pivot[1] + len(arm) * Math.sin(th3)]
    handed = { t: tClick3, p: pClick3, v: [0, 0], n: lineAt(aThrow).n, th: S.thing(2, flipS.id), rim: Infinity, T: tClick3 - drop.t, from: drop.p, pace: 0 }
    said.push([nm, 'at', drop.p.map(f3), 'frames', f3(drop.T * fps), 'rim', f3(drop.rim), 'in of full', f3(len(drop.v) / P.full), 'rolled balls', f3(way2), 'frames', f3(tRoll2 * fps), 'click2 at', pClick2.map(f3), 'click3 at', pClick3.map(f3)])
    return
  }
  name(nm, on.t, 'blow', want)
  if (nm === 'click1') nClick = frame(on.t)
  const line = [nm, 'on', want, 'at', on.p.map(f3), 'frames', f3(on.T * fps), 'rim', f3(on.rim), 'in of full', f3(len(on.v) / P.full)]
  if (how === 'ramp') {
    // the last wall: its mirror is to send him to the ramp's foot at full pace, which the throw before it was aimed for
    said.push(line)
    return
  }
  let out
  if (typeof how === 'number') {
    out = add(on.v, on.n, -(1 + how) * dot(on.v, on.n))
    line.push('give', how, 'turned degrees', f3(angle(on.v, out)))
  } else if (how[0] === 'ramp') {
    // a throw at the corner of a house whose mirror sends him on to the ramp's foot at full pace: the place on the corner and the give are solved
    const box = L.solids(L.table.models.find((m) => m.id === how[1]))[0]
    const corner = [box[0], box[1] + box[3]]
    const T = timeAt(frame(on.t) + P.stops[nm] + how[2]) - on.t
    const at = (phi) => {
      const n = [Math.cos(phi / deg), Math.sin(phi / deg)]
      const p = add(corner, n, R)
      const v0 = [(p[0] - on.p[0]) / T, (p[1] - on.p[1]) / T - 0.5 * g * T]
      const vIn = [v0[0], v0[1] + g * T]
      const want2 = roll(p, rampFoot, P.full).v0
      const d = sub(want2, vIn)
      return { n, p, v0, vIn, want2, miss: d[0] * n[1] - d[1] * n[0], give: -dot(d, n) / dot(vIn, n) - 1 }
    }
    let found = null
    for (let phi = 91; phi < 179 && !found; phi += 1) if (at(phi).miss * at(phi + 1).miss <= 0) found = at(root1((x) => at(x).miss, phi, phi + 1))
    if (!found) throw new Error('No place on the corner of ' + how[1] + ' sends him to the ramp\'s foot')
    if (found.give < P.giveLeast || found.give > 1) throw new Error('The corner of ' + how[1] + ' would need a give of ' + f3(found.give))
    out = found.v0
    P.gives = { ...(P.gives ?? {}), [P.street[i + 1][0]]: found.give }
    line.push('thrown at the corner of', how[1], 'to', found.p.map(f3), 'its give solved', f3(found.give))
  } else out = thrown(nm, [how[0], how[1]], how[2])
  if (typeof how !== 'number') line.push('thrown of full', f3(len(out) / P.full), 'degrees off the square', on.n ? f3(angle(out, on.n)) : 'none')
  if (len(out) < P.full * P.paceLeast) throw new Error('He leaves ' + nm + ' under the least pace: of full ' + f3(len(out) / P.full))
  said.push(line)
  cur = { t: on.t, p: on.p, v: out, th: on.th, n: on.n }
}
try { P.street.forEach(row) } catch (e) { for (const l of said) console.error(l.join(' ')); throw e }
// A steel ball off the bat's tip: it flies by the take's own law and knocks on what it meets with the plan's give, each knock named, until it is a
// ball under the exit's line. A bat that has been clicked up before the ball comes to it is out of its way.
const himFree = (t) => { const q = legs.filter((x) => x.t <= t + 1e-9).pop(); const u = t - q.t; const a = q.acc ?? [0, 0]; return q.k === 'free' ? [q.p[0] + q.v[0] * u + 0.5 * a[0] * u * u, q.p[1] + q.v[1] * u + 0.5 * a[1] * u * u] : null }
for (const b of steelOpen) {
  const exit = L.table.openings.find((o) => o.id === P.steelExit)
  let { t, p, v } = b
  let th = S.thing(2, b.bat.id)
  let gone = null
  const knocks = []
  for (let k = 0; k <= P.steelKnocksMost && gone === null; k++) {
    const tUnder = root1((x) => p[1] + v[1] * x + 0.5 * g * x * x - exit.a[1] - R, 0, 3)
    let h = S.fly(p, v, 2, t, tUnder, th)
    const up = h && tracks['flipper.' + (L.table.flippers.find((f) => f.id === h.th.id)?.index ?? 'none')]
    if (h && up && up.some((q) => q.t <= t + h.T && q.a.length > 1 && q.a[1] < 0)) h = S.fly(p, v, 2, t, tUnder, h.th)
    b.sl.push({ t, p, v, acc: [0, g] })
    if (!h) {
      const x = p[0] + v[0] * tUnder
      if (x < Math.min(exit.a[0], exit.b[0]) + R || x > Math.max(exit.a[0], exit.b[0]) - R) throw new Error('The steel ball misses the drain: it crosses the exit\'s line at x ' + f3(x))
      gone = t + tUnder
      break
    }
    knocks.push([h.th.id, h.p.map(f3), f3((t + h.T - b.tMeet) * fps)])
    name(P.steelNames.knock + (knocks.length > 1 ? '.' + knocks.length : ''), t + h.T, 'cue', h.th.id)
    t += h.T
    p = h.p
    v = add(h.v, h.n, -(1 + P.steelKnockGive) * dot(h.v, h.n))
    th = h.th
  }
  if (gone === null) throw new Error('The steel ball is not down the drain after ' + P.steelKnocksMost + ' knocks')
  name(P.steelNames.gone, gone, 'cue', P.steelExit)
  steel.push({ id: b.id, t0: b.tOut, t1: gone, legs: b.sl })
  let near = Infinity
  for (let x = b.tMeet + 1e-4; x < gone; x += 1 / (fps * 8)) {
    const hm = himFree(x)
    if (!hm) continue
    const l = b.sl.filter((q) => q.t <= x + 1e-9).pop()
    const u = x - l.t
    near = Math.min(near, len(sub(hm, [l.p[0] + l.v[0] * u + 0.5 * l.acc[0] * u * u, l.p[1] + l.v[1] * u + 0.5 * l.acc[1] * u * u])))
  }
  if (near < 2 * R - 1e-3) throw new Error('After their blow he and the steel ball lie in one another: ' + f3(near))
  const batAng = (i, x) => { const q = tracks['flipper.' + i].filter((y) => y.t <= x + 1e-9).pop(); return q.a.reduce((sum, c, m) => sum + c * (x - q.t) ** m, 0) }
  const tKnocks = b.sl.slice(1).map((q) => q.t)
  let batGap = Infinity
  let batGapAt = 0
  for (let x = b.t + 1e-4; x < gone; x += 1 / (fps * 8)) {
    if (tKnocks.some((y) => Math.abs(y - x) < 0.5 / fps)) continue
    const l = b.sl.filter((q) => q.t <= x + 1e-9).pop()
    const u = x - l.t
    const at = [l.p[0] + l.v[0] * u + 0.5 * l.acc[0] * u * u, l.p[1] + l.v[1] * u + 0.5 * l.acc[1] * u * u]
    for (const F of L.table.flippers.filter((f) => f.id.startsWith('street.'))) {
      const gp = gapAt(at, batAng(F.index, x), F)
      if (gp < batGap) { batGap = gp; batGapAt = x }
    }
  }
  if (batGap < -P.steelBatSlack) throw new Error('Off the tip the steel ball lies in a bat by ' + f3(-batGap) + ' balls, frames after the blow ' + f3((batGapAt - b.tMeet) * fps))
  said.push([b.id, 'after the blow: knocks', knocks.map((q) => q.join(' ')).join(' ; '), 'under the exit frames after the blow', f3((gone - b.tMeet) * fps), 'nearest him after the blow, balls', f3(near), 'nearest a bat between its knocks, balls', f3(batGap), 'frames after the blow', f3((batGapAt - b.tMeet) * fps)])
}
const last = P.street[P.street.length - 1]
const s5 = span5({ L, S, P, g, fps, R, legs, causes, notes, name, roll, frame, add, sub, len, unit, angle, root1, f3, stop: hitStop, timeAt }, { t: on.t, p: on.p, th: on.th, n: null }, win ? 'take-plan-span5' + win + '.json' : undefined)
const off5 = legs.find((q) => q.t === on.t && q.k === 'free')
const mirror5 = add(on.v, on.n, -(1 + P.gives[last[0]]) * dot(on.v, on.n))
if (len(sub(mirror5, off5.v)) > P.mirrorSlack) throw new Error('Off ' + last[0] + ' the mirror sends him ' + mirror5.map(f3) + ' and the road to the ramp wants ' + off5.v.map(f3))
const rim5 = rimOf(on.p, off5.v, roll(on.p, rampFoot, P.full).T)
if (rim5.gap < (P.rimNear?.[last[0]] ?? P.highway.rim)) throw new Error('Bound for the ramp his rim comes within ' + f3(rim5.gap) + ' of ' + rim5.id)
said.push(['to the ramp\'s foot: rim', f3(rim5.gap), 'the mirror parts from the road by balls a second', f3(len(sub(mirror5, off5.v)))])

const saved = s5.slung && s5.slung.back ? s5.slung.back.save : undefined
if (saved) tracks['flipper.' + saved.flipper.index] = saved.track
if (saved && saved.tracks) for (const [k, v] of Object.entries(saved.tracks)) tracks['flipper.' + k] = v
if (s5.slung && P.doorAgain && P.doorFollow) {
  // the door's track through every carry of span 5, in the order of time: a wing stands behind his middle from each catch to each letting go, and between two carries the door turns on in the one sense, its rate changing evenly
  const back = s5.slung.back
  const turns = [...(back ? [back.first, ...(back.bout ?? []).map((x) => x.first), ...(saved ? saved.bats.map((x) => x.turn) : [])] : []), s5.slung.turn]
  const tSpin = timeAt(s5.cuts.find((c) => c[0] === 's05')[1])
  let tFrom = tSpin
  let from = W.thOut - W.thIn + seat + rates[2] * P.doorFade * (1 - Math.exp(-(tSpin - tThrow) / P.doorFade))
  let rate = 0
  let wingOff = 0
  const said = []
  turns.forEach((q, i) => {
    if (!(q.w0 > 0) || !(q.w1 > 0) || q.t0 < tFrom) throw new Error('The door\'s carry ' + (i + 1) + ' runs back or lies before the one ahead of it')
    const lead = q.t0 - tFrom
    const want = q.th[0].a[0] - q.wingBehind - P.doorWingAt / deg
    const even = ((rate + q.w0) * lead) / 2
    // a record that asks for the wing of the record before it is led in by the whole turn, so that the one wing stands behind him on both
    const step = q.sameWing ? 4 * quarter : quarter
    const aim = q.sameWing ? want + wingOff : want
    const gain = even + ((((aim - from - even + step / 2) % step) + step) % step) - step / 2
    wingOff = from + gain - want
    const piece = [from, rate, (3 * gain - (2 * rate + q.w0) * lead) / (lead * lead), ((rate + q.w0) * lead - 2 * gain) / (lead * lead * lead)]
    for (let j = 0; j <= 16; j++) { const u = (lead * j) / 16; if (piece[1] + 2 * piece[2] * u + 3 * piece[3] * u * u < -1e-9) throw new Error('Before its carry ' + (i + 1) + ' the door would turn back') }
    tracks.door.push({ t: tFrom, a: piece })
    const shift = from + gain - q.th[0].a[0]
    for (const c of q.th) tracks.door.push({ t: c.t, a: [c.a[0] + shift, c.a[1], c.a[2], c.a[3] ?? 0] })
    const last = q.th[q.th.length - 1]
    const u = q.t1 - last.t
    from = last.a[0] + shift + last.a[1] * u + last.a[2] * u * u + (last.a[3] ?? 0) * u * u * u
    rate = last.a[1] + 2 * last.a[2] * u + 3 * (last.a[3] ?? 0) * u * u
    tFrom = q.t1
    said.push(f3(q.t0 * fps), f3(gain / (2 * Math.PI)))
  })
  tracks.door.push({ t: tFrom, a: [from + rate * P.doorFade], w: [-rate * P.doorFade, 1 / P.doorFade, 0, Math.PI / 2] })
  notes.push(['door, second visit: it turns from frame', f3(tSpin * fps), 'through carries', turns.length, 'a wing behind his middle on each; for each carry its first frame in true time and the turns the door makes before it', ...said])
} else if (s5.slung && P.doorAgain) {
  const q = s5.slung.turn
  const tSpin = timeAt(s5.cuts.find((c) => c[0] === 's05')[1])
  const lead = q.t0 - tSpin
  const from = W.thOut - W.thIn + seat + rates[2] * P.doorFade * (1 - Math.exp(-(tSpin - tThrow) / P.doorFade))
  const want = q.th[0].a[0] - q.wingBehind - P.doorWingAt / deg
  const even = (q.w0 * lead) / 2
  const gain = even + ((((want - from - even + quarter / 2) % quarter) + quarter) % quarter) - quarter / 2
  if (lead <= 0 || gain < (q.w0 * lead) / 3 || gain > (2 * q.w0 * lead) / 3) throw new Error('The door cannot quicken evenly into its second blow')
  const spun = from + gain + q.w0 * (q.t1 - q.t0) + ((q.w1 - q.w0) * (q.t1 - q.t0)) / 2
  tracks.door.push({ t: tSpin, a: [from, 0, (3 * gain - q.w0 * lead) / (lead * lead), (q.w0 * lead - 2 * gain) / (lead * lead * lead)] }, { t: q.t0, a: [from + gain, q.w0, (q.w1 - q.w0) / (2 * (q.t1 - q.t0)), 0] }, { t: q.t1, a: [spun + q.w1 * P.doorFade], w: [-q.w1 * P.doorFade, 1 / P.doorFade, 0, Math.PI / 2] })
  notes.push(['door, second visit: it turns from frame', f3(tSpin * fps), 'in the sense of its blow, from rest to radians a second', f3(q.w0), 'on the strike and', f3(q.w1), 'on the throw; turns before the strike', f3(gain / (2 * Math.PI)), 'a wing stands this many degrees behind his middle on the strike', f3(q.wingBehind * deg)])
}
const tEnd = s5.tEnd
legs.push({ t: tEnd, k: 'hold', st: 'pipe', p: s5.pEnd })
const nBorder4 = nClick + P.s04After
if (nBorder4 > frame(tEnd)) throw new Error('The border of sequence 4 lies after the end of what exists')
for (const line of said) notes.push(line)
notes.push(['fall: off the Office\'s edge he is in the air seconds', f3(tAir), 'the pull that makes it, balls a second each second', f3(fall), 'the real one', P.airFall])

notes.push(['landing: he meets the cup this high over the Office floor', f3(hLand)])
notes.push(['notch between the low cup and', N.other.id, 'at', N.W.map(f3), 'he enters it at degrees', f3(s0)])
notes.push(['triple kick from', hU.p.map(f3), 'degrees off the cup\'s square', f3(angle(vK, hU.n)), 'tip met at', hT.p.map(f3), 'turned degrees', f3(angle(hT.v, vT2)), 'speed in', f3(len(hT.v)), 'out', f3(len(vT2))])
notes.push(['edge2 crossed at x', f3(pLip2[0]), 'lands on the Street at', pLand.map(f3), 'speed', f3(len(vLand))])
notes.push(['slope', g], ['sling1 place along its face', f3(u1), W.A.map(f3)])
notes.push(['lane mouth turns him, degrees', f3(angle([end.dx, end.dy], W.r1.v0))])
notes.push(['sling1: he comes in at degrees to the face', f3(90 - angle(W.r1.v1, [-fL.n[0], -fL.n[1]])), 'kick leaves at degrees off the face square', f3(angle(W.r2.v0, fL.n))])
notes.push(['door: in at degrees', f3((W.thIn * deg) % 360), 'out at degrees', f3((W.thOut * deg) % 360), 'first rate balls a second', f3(W.w[0] * P.doorReach), 'last', f3(rates[2] * P.doorReach), 'speed into the wing', f3(len(W.r2.v1))])
if (paced.length) notes.push(['touches set on their pictures by a slower clock: frame of the touch, frames slowed, part of true pace', paced.map(([n, over, pace]) => [n, over, f3(pace)].join(' ')).join('; ')])
notes.push(['tip: degrees between his way and the square of the tip', f3(angle(W.r3.v, [-W.n[0], -W.n[1]])), 'speed in', f3(len(W.r3.v)), 'out', f3(len(W.vT)), 'tip square', W.n.map(f3)])
notes.push(['edge crossed at x', f3(W.cross), 'cup met at', r4.p.map(f3), 'speed', f3(len(r4.v)), 'cup square', unit(sub(r4.p, cupTo.c)).map(f3)])

const length = frame(tEnd)
const frameOf = (nm) => { const e = names.find((x) => x.name === nm); if (!e) throw new Error('A cut is keyed on ' + nm + ', which the take does not name'); return e.at ?? frame(e.t) }
const cuts = [['s01', 0, 'border'], ['shot1.2', frame(laneTime(cup[1] - L.TIER_Y[2])), 'cut'], ['shot1.3', frame(tOut), 'cut'], ['shot2.1', frame(tOffice), 'cut'], ['s02', frame(tOffice), 'border'], ['shot2.4', frame(tKick), 'cut'], ['shot2.5', frame(tEdge2), 'cue'], ['shot3.1', frameOf(P.cutOn['shot3.1']) - P.slamAfter, 'cue'], ['s03', frameOf(P.cutOn['shot3.1']) - P.slamAfter, 'border'], ['shot3.2', frameOf(P.cutOn['shot3.2']), 'cut'], ['shot3.3', frameOf(P.cutOn['shot3.3']), 'cue'], ['s04', nBorder4, 'border'], ['shot4.4', frameOf(P.cutOn['shot4.4']) - P.shot44Before, 'cut'], ['shot4.5', nClick2 + P.shot45After, 'cut'], ...s5.cuts]
for (const nm of P.retired ?? []) names.push({ name: nm, t: tEnd, kind: P.retiredKind, at: length })
// the Street's law, read back from the take itself: every blow on an even frame, no two nearer than the plan's least, the clock never slower than the plan's least outside a stand
const nLand = frame(tLand2)
const hard = names.filter((x) => x.kind === 'blow' && frame(x.t) >= nLand && x.t <= on.t + 1e-9).map((x) => [x.name, x.at ?? frame(x.t)]).sort((x, y) => x[1] - y[1])
hard.forEach(([nm, n], i) => {
  if (n % 2) throw new Error('The blow ' + nm + ' falls on the odd frame ' + n)
  if (i && n - hard[i - 1][1] < P.blowsApart && !(P.blowsNear ?? []).includes(nm)) throw new Error('The blows ' + hard[i - 1][0] + ' and ' + nm + ' lie ' + (n - hard[i - 1][1]) + ' frames apart, on ' + hard[i - 1][1] + ' and ' + n)
})
const slow = paced.filter(([n, over, pace]) => n >= nLand && pace < P.clockLeast)
if (slow.length) throw new Error('The clock runs under the plan\'s least into the touches on frames ' + slow.map(([n, over, pace]) => n + ' at ' + f3(pace)).join(', '))
notes.push(['Street: blows from the landing to the last wall', hard.length, 'frames', hard[hard.length - 1][1] - hard[0][1], ':', hard.map(([nm, n], i) => nm + ' ' + n + (i ? ' (' + (n - hard[i - 1][1]) + ')' : '')).join(', ')])

const targets = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-targets.json', 'utf8'))
const built = [...names.map((e) => [e.name, e.at ?? frame(e.t)]), ...cuts.map(([n, f]) => [n, f])]
const early = built.find((b) => b[0] === P.builtBorder)[1] - P.builtUntil
const frames = Object.fromEntries([...built, ...Object.entries(targets).filter(([k, v]) => v.seq > P.builtSeq && !built.some((b) => b[0] === k)).map(([k, v]) => [k, v.v + early])].sort((a, b) => a[1] - b[1]))
if (P.highway) {
  // every free stretch of his way on the Street's floor against the highway's wires, hoops and legs: the least his rim stands off them, the film
  // pictures that show him nearer than the plan allows; a road named in highwayClear must keep that rim on every frame or the tool stops
  const { TRACK, FLAP } = await server.ssrLoadModule('/src/table/real/play/ramps.ts')
  const H = makeHighway(L, TRACK, P.highway, FLAP)
  const byTime = [...legs].sort((x, y) => x.t - y.t)
  const placeAt = (q, t) => [q.p[0] + q.v[0] * (t - q.t) + 0.5 * q.acc[0] * (t - q.t) ** 2, q.p[1] + q.v[1] * (t - q.t) + 0.5 * q.acc[1] * (t - q.t) ** 2]
  byTime.forEach((q, i) => {
    if (q.k !== 'free' || q.z !== zStreet || q.fall) return
    const t1 = i + 1 < byTime.length ? byTime[i + 1].t : tEnd
    const from = names.filter((e) => Math.abs(e.t - q.t) < 1e-6).map((e) => e.name)
    const near = []
    let least = { gap: Infinity, id: '' }
    for (let n = frame(q.t); timeAt(n) < t1 - 1e-9; n++) {
      let worst = { gap: Infinity, id: '' }
      for (let k = 0; k < P.highway.fine; k++) {
        const t = timeAt(n) + ((timeAt(n + 1) - timeAt(n)) * k) / P.highway.fine
        if (t < q.t - 1e-9 || t > t1 - 1e-9) continue
        const r = H.rim(placeAt(q, t), R)
        if (r.gap < worst.gap) worst = r
      }
      if (worst.gap < least.gap) least = worst
      if (worst.gap < P.highway.rim) near.push(n + ' ' + f3(worst.gap) + ' ' + worst.id.split('.').slice(2).join('.'))
    }
    if (!near.length) return
    notes.push(['highway: after', from.join(',') || f3(q.t), 'least rim', f3(least.gap), 'off', least.id, 'frames under', P.highway.rim, ':', near.join('; ')])
    if (from.some((x) => (P.highwayClear ?? []).includes(x))) throw new Error('After ' + from.join(',') + ' his rim comes within ' + f3(least.gap) + ' of ' + least.id + ' on frames ' + near.join('; '))
  })
}
const out = {
  about: P.about,
  state: P.state,
  frames,
  fps, length, slope: g, full: P.full, edge: P.edge,
  clock: clock.map((c) => ({ ...c, t: Math.round(c.t * 1e9) / 1e9 })),
  legs: legs.map((l) => JSON.parse(JSON.stringify(l, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)))),
  names: [...names.map(({ at, ...e }) => ({ ...e, n: at ?? frame(e.t), t: Math.round(e.t * 1e6) / 1e6 })), ...cuts.map(([n, f, kind]) => ({ name: n, n: f, t: Math.round(timeAt(f) * 1e6) / 1e6, kind }))].sort((a, b) => a.n - b.n),
  tracks: JSON.parse(JSON.stringify(tracks, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))),
  steel: JSON.parse(JSON.stringify(steel, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))),
  causes: causes.map((c) => ({ name: c.name, n0: frame(c.t0), n1: until(c.t1), t0: Math.round(c.t0 * 1e6) / 1e6, t1: Math.round(c.t1 * 1e6) / 1e6 })),
  fire: [{ n: 0, state: 'none' }, ...(P.fireKeys ?? []).map(([nm, state]) => ({ n: frameOf(nm), state }))],
  ...(backed ? { leaps: backed.leaps.map((x) => ({ ...x, n: frame(x.t) })) } : {})
}
writeFileSync(root + '/src/scenes/pinball/take' + lay + win + '.json', JSON.stringify(out, null, 1) + '\n')
for (const n of notes) say(n.join(' '))
say('length', length)
for (const e of out.names) say(String(e.n).padStart(5), e.kind.padEnd(6), e.name)
await server.close()
