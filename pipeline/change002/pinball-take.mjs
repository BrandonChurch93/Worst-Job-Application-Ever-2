import { createServer } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeSim } from './pinball-sim.mjs'
import { span5 } from './pinball-take-span5.mjs'
import { roundOne } from './pinball-take-round.mjs'
import { striker } from './pinball-take-striker.mjs'
import { back } from './pinball-take-back.mjs'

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
legs.push({ t: tEdge2, k: 'free', st: 'air', p: pLip2, v: vLip2, acc: [0, g], z: zOffice, fall: P.airFall })
const tAir = Math.sqrt((2 * (zOffice - zStreet)) / P.airFall)
const tLand2 = tEdge2 + tAir
const pLand = [pLip2[0] + vLip2[0] * tAir, pLip2[1] + vLip2[1] * tAir + 0.5 * g * tAir * tAir]
const vLand = [vLip2[0], vLip2[1] + g * tAir]
name('streetLand', tLand2, 'blow', 'street.floor')
cur = { t: tLand2, p: pLand, n: [0, 1], th: null, v: vLand }
const hC = send(vLand, 2, zStreet)
if (hC.th.id !== 'street.sling.right') throw new Error('On the Street he first meets ' + hC.th.id)
const tCrack = cur.t
name('slingCrack', tCrack, 'blow', hC.th.id)
const mouth = L.table.openings.find((o) => o.id === 'street.firehouse.door')
const stop = L.table.targets.find((x) => x.id === P.houseStop)
const front = [stop.box[0] + stop.box[2] + R, mouth.a[1] + R - P.houseIn]
const rFull = roll(cur.p, front, P.full)
const nOnFrame = frame(tCrack + rFull.T)
const tOnFrame = timeAt(P.touchPace === undefined ? nOnFrame : nOnFrame + (nOnFrame % 2)) - tCrack
const crackSpeed = P.slamOnFrame ? root1((v) => roll(cur.p, front, v).T - tOnFrame, P.full * P.crackLeast, P.full) : P.full
const rC = roll(cur.p, front, crackSpeed)
if (angle(rC.v0, cur.n) > P.kickCone) throw new Error('The crack lies too far off the slingshot\'s square')
legs.push({ t: tCrack, k: 'free', st: 'roll', p: cur.p, v: rC.v0, acc: [0, g], z: zStreet })
const hF = S.fly(cur.p, rC.v0, 2, tCrack, rC.T - 1 / (fps * 8), cur.th)
if (hF) throw new Error('On the way to the firehouse he strikes ' + hF.th.id + ' at ' + hF.p.map(f3))
const hJ = S.fly(cur.p, rC.v0, 2, tCrack, rC.T + 1 / fps, cur.th)
if (!hJ || hJ.th.id !== P.houseStop || Math.abs(hJ.T - rC.T) > 1 / (fps * 8)) throw new Error('At the firehouse he is not stopped by ' + P.houseStop + ' but by ' + (hJ ? hJ.th.id + ' at ' + hJ.p.map(f3) : 'nothing'))
const wire = L.railOf('highway').points
const xAt = (t) => cur.p[0] + rC.v0[0] * t
const yAt = (t) => cur.p[1] + rC.v0[1] * t + 0.5 * g * t * t
const wireY = (x) => wire[0][1] + ((wire[1][1] - wire[0][1]) * (x - wire[0][0])) / (wire[1][0] - wire[0][0])
const tWire = root1((t) => yAt(t) - wireY(xAt(t)), 0, rC.T)
name('wireHop', tCrack + tWire, 'cue', 'highway')
name('houseMouth', tCrack + root1((t) => xAt(t) - Math.max(mouth.a[0], mouth.b[0]), 0, rC.T), 'cue')
const tSlam = tCrack + rC.T
name('houseSlam', tSlam, 'blow', 'street.firehouse')
tracks['flipper.2'] = [{ t: 0, a: [rest] }, { t: tTip2, a: [rest + P.tipSag], w: [Math.hypot(P.tipSag, P.tipKnock), P.tipFade, P.tipSwing, Math.atan2(-P.tipSag, P.tipKnock)] }]

// 3.1 to 3.3: the firehouse holds him and kicks him out, Student Loans on the kick's own frame, the right Street slingshot, the top wall, the fall down the middle in slowed film, the dead flipper sags under him, he rolls to its tip, the click
const nSlam = frame(tSlam)
legs.push({ t: tSlam, k: 'hold', st: 'house', p: [front[0], front[1], zStreet] })
name('houseLeaf', timeAt(nSlam + P.leafAfter), 'cue', 'street.firehouse')
const tKick3 = timeAt(nSlam + P.houseHold) - P.kickLead / fps
causes.push({ name: 'houseHold', t0: tSlam, t1: tKick3 })
name('houseKick', tKick3, 'blow', 'street.firehouse')
const meet = (p, v, t, skip, want) => {
  const h = S.fly(p, v, 2, t, 1, skip)
  if (!h || h.th.id !== want) throw new Error('Bound for ' + want + ' he meets ' + (h ? h.th.id + ' at ' + h.p.map(f3) : 'nothing'))
  legs.push({ t, k: 'free', st: 'roll', p, v, acc: [0, g], z: zStreet })
  return h
}
const turned = (h) => add(h.v, h.n, -2 * dot(h.v, h.n))
const aKick = (P.loansOn ? P.houseKickAt : P.houseKickPlain) / deg
const out3 = [(mouth.a[0] + mouth.b[0]) / 2, front[1] + P.houseIn]
if (P.thumpDrive) {
  if (P.thumpFrames[P.thumpFrames.length - 1] !== P.houseHold - P.houseOut) throw new Error('The leaf\'s last blow does not fall houseOut frames before the kick')
  const driven = (i) => add(front, sub(out3, front), i / P.thumpFrames.length)
  P.thumpFrames.forEach((f, i) => {
    const t = timeAt(nSlam + f)
    name('houseThump.' + (i + 1), t, 'cue')
    if (P.sillBounce) {
      // the leaf's blow drives him down the page onto the sill in sillDown frames; the sill throws him back up into the next blow, the last time into the kick
      const tSill = timeAt(nSlam + f + P.sillDown)
      const tNext = i + 1 < P.thumpFrames.length ? timeAt(nSlam + P.thumpFrames[i + 1]) : tKick3
      const sill = add(driven(i + 1), [0, (P.drivesGrow ?? P.sillDeep)[i]])
      const down = sub(sill, driven(i)).map((x) => x / (tSill - t))
      const up = sub(driven(i + 1), sill).map((x) => x / (tNext - tSill))
      for (const [p, v, t0, t1] of [[driven(i), down, t, tSill], [sill, up, tSill, tNext]]) {
        const h = S.fly(p, v, 2, t0, t1 - t0 - 1 / (fps * 8), S.thing(2, P.houseStop))
        if (h && h.T > 1 / (fps * 8)) throw new Error('Between the leaf and the sill he strikes ' + h.th.id + ' at ' + h.p.map(f3))
        legs.push({ t: t0, k: 'free', st: 'house', p, v, acc: [0, 0], z: zStreet })
      }
      if (len(up) < P.full / 2) throw new Error('He springs back from the sill under half pace: ' + f3(len(up) / P.full))
      name('sillBounce.' + (i + 1), tSill, 'blow', 'street.firehouse')
      notes.push(['sill: blow', i + 1, 'he is driven balls', f3(len(sub(sill, driven(i)))), 'at of full', f3(len(down) / P.full), 'onto the sill at', sill.map(f3), 'springs back balls', f3(len(sub(driven(i + 1), sill))), 'at of full', f3(len(up) / P.full), 'to', driven(i + 1).map(f3)])
      return
    }
    legs.push({ t, k: 'free', st: 'house', p: driven(i), v: sub(driven(i + 1), driven(i)).map((x) => (x * fps) / P.houseOutFrames), acc: [0, 0], z: zStreet })
    legs.push({ t: t + P.houseOutFrames / fps, k: 'hold', st: 'house', p: [...driven(i + 1), zStreet] })
  })
  name('houseOut', timeAt(nSlam + P.houseHold - P.houseOut + (P.sillBounce && P.outOnSill ? P.sillDown : P.houseOutFrames)), 'cue', 'street.firehouse')
} else {
  P.thumpFrames.forEach((f, i) => name('houseThump.' + (i + 1), timeAt(nSlam + f), 'cue'))
  const tOut3 = timeAt(nSlam + P.houseHold - P.houseOut)
  legs.push({ t: tOut3, k: 'free', st: 'house', p: front, v: [((out3[0] - front[0]) * fps) / P.houseOutFrames, (P.houseIn * fps) / P.houseOutFrames], acc: [0, 0], z: zStreet })
  legs.push({ t: tOut3 + P.houseOutFrames / fps, k: 'hold', st: 'house', p: [out3[0], out3[1], zStreet] })
  name('houseOut', tOut3 + P.houseOutFrames / fps, 'cue', 'street.firehouse')
}
let at3 = { t: tKick3, p: out3, v: [Math.cos(aKick) * P.full, Math.sin(aKick) * P.full], th: null }
if (P.loansOn) {
  const hL = meet(at3.p, at3.v, at3.t, null, P.loansDrop)
  name('loansBlow', at3.t + hL.T, 'blow', hL.th.id, P.loansOnKick ? () => frame(tKick3) : undefined)
  at3 = { t: at3.t + hL.T, p: hL.p, v: turned(hL), th: hL.th }
}
const hH = meet(at3.p, at3.v, at3.t, at3.th, 'street.sling.right')
const tHazard = at3.t + hH.T
name('slingHazard', tHazard, 'blow', hH.th.id)
cur = { t: tHazard, p: hH.p, n: hH.n, th: hH.th, v: hH.v }
const vUp = off(P.hazardKick, P.full)
const hW = meet(cur.p, vUp, tHazard, cur.th, 'street.top')
const tWall = tHazard + hW.T
name('wallTop', tWall, 'blow', hW.th.id)
const flipS = L.table.flippers.find((f) => f.id === 'street.flipper.right')
const hD = meet(hW.p, turned(hW), tWall, hW.th, flipS.id)
const tLand3 = tWall + hD.T
name('try3Land', tLand3, 'blow', flipS.id)
// the right Street flipper's line at an angle: toward its tip, its square on his side, and his middle's own line along its narrowing face
const taper = (L.FLIP.tip - L.FLIP.radius) / L.FLIP_REACH
const lineAt = (a) => {
  const d = [-Math.cos(a / deg), Math.sin(a / deg)]
  const n = [-Math.sin(a / deg), -Math.cos(a / deg)]
  return { d, n, e: unit(add(d, n, taper)) }
}
const gapAt = (p, a) => {
  const q = lineAt(a)
  const s = Math.max(0, Math.min(L.FLIP_REACH, dot(sub(p, flipS.pivot), q.d)))
  return len(sub(p, add(flipS.pivot, q.d, s))) - R - L.FLIP.radius - taper * s
}
const sagTo = rest + P.landSag
const l0 = lineAt(rest)
const l1 = lineAt(sagTo)
const along = dot(hD.v, l0.e)
const vOn = [l1.e[0] * along, l1.e[1] * along]
const sagAt = (u) => add(hD.p, add(hD.v, vOn), u / 2)
const tSag = root1((u) => gapAt(sagAt(u), sagTo), 1e-5, P.sagMost)
const accSag = [(vOn[0] - hD.v[0]) / tSag, (vOn[1] - hD.v[1]) / tSag]
legs.push({ t: tLand3, k: 'free', st: 'roll', p: hD.p, v: hD.v, acc: accSag, z: zStreet })
causes.push({ name: 'flipperSag', t0: tLand3, t1: tLand3 + tSag })
const pOn = sagAt(tSag)
const accOn = [l1.e[0] * g * l1.e[1], l1.e[1] * g * l1.e[1]]
legs.push({ t: tLand3 + tSag, k: 'free', st: 'roll', p: pOn, v: vOn, acc: accOn, z: zStreet })
const way = (L.FLIP_REACH - P.click1Short - dot(sub(pOn, flipS.pivot), l1.d)) / dot(l1.e, l1.d)
if (way <= 0) throw new Error('He lands beyond the place of the click')
const tRoll = root1((u) => along * u + 0.5 * g * l1.e[1] * u * u - way, 0, 1)
const tClick = tLand3 + tSag + tRoll
const pClick = add(pOn, l1.e, way)
name('click1', tClick, 'blow', flipS.id)
const nClick = frame(tClick)
// the flipper's own track: it yields under him so that its face stays under his middle, hangs there, snaps on the click, stands up, falls back
const during = [0, 1, 2, 3].map((i) => (tSag * i) / 3)
const needs = during.map((u, i) => (i === 0 ? rest : root1((a) => gapAt(add(hD.p, add(hD.v, accSag, u / 2), u), a), rest - 1, sagTo + 5)))
const cubic = [0, 0, 0, 0]
during.forEach((ui, i) => {
  let poly = [needs[i]]
  during.forEach((uj, j) => {
    if (j === i) return
    const next = new Array(poly.length + 1).fill(0)
    poly.forEach((c, k) => { next[k] -= (c * uj) / (ui - uj); next[k + 1] += c / (ui - uj) })
    poly = next
  })
  poly.forEach((c, k) => { cubic[k] += c })
})
const snap = L.FLIP.seconds
tracks['flipper.' + flipS.index] = [{ t: 0, a: [rest] }, { t: tLand3, a: cubic }, { t: tLand3 + tSag, a: [sagTo] }, { t: tClick, a: [sagTo, (L.FLIP.up - sagTo) / snap] }, { t: tClick + snap, a: [L.FLIP.up] }]
let sagSlip = 0
for (let i = 0; i <= 16; i++) { const u = (tSag * i) / 16; const a = cubic[0] + u * (cubic[1] + u * (cubic[2] + u * cubic[3])); sagSlip = Math.max(sagSlip, Math.abs(gapAt(add(hD.p, add(hD.v, accSag, u / 2), u), a))) }
// T87: the click bats him to the left Street slingshot; it kicks him up the Street to the lip of the chute's mouth; the lip turns him onto the sign; the sign sends him home onto the right slingshot. The flipper falls back at once.
tracks['flipper.' + flipS.index].push({ t: tClick + snap + P.clickStand / fps, a: [L.FLIP.up, (rest - L.FLIP.up) / P.flipFall] }, { t: tClick + snap + P.clickStand / fps + P.flipFall, a: [rest] })
const slL = L.table.slings.find((x) => x.id === P.bank1On)
const slR = L.table.slings.find((x) => x.id === P.homeOn)
const fLd = unit(sub(slL.c, slL.a))
const fR = unit(sub(slR.c, slR.a))
const nR = fR[1] > 0 ? [-fR[1], fR[0]] : [fR[1], -fR[0]]
const faceR = (u) => add(add(slR.a, sub(slR.c, slR.a), u), nR, R)
const signBox = L.solids(L.table.models.find((m) => m.id === P.signOn)).reduce((a, q) => (q[0] + q[2] > a[0] + a[2] ? q : a))
const signCorner = [signBox[0] + signBox[2], signBox[1] + signBox[3]]
const lipEnds = L.table.openings.find((o) => o.id === P.lipOf)
const lipC = lipEnds.a[0] > lipEnds.b[0] ? lipEnds.a : lipEnds.b
const homeP = faceR(P.kickBackAt)
const homeT = P.signHome / fps
const wayIn = (at) => {
  const vB = roll(pClick, add(add(slL.a, sub(slL.c, slL.a), at), [fLd[1], -fLd[0]], R), P.full).v0
  const hB = S.fly(pClick, vB, 2, tClick, 1, S.thing(2, flipS.id))
  if (!hB || hB.th.id !== slL.id) return null
  const tryLip = (phi) => {
    const r = roll(hB.p, add(lipC, [Math.cos(phi / deg), Math.sin(phi / deg)], R), P.full * P.bankSpeed)
    const hT = S.fly(hB.p, r.v0, 2, tClick + hB.T, r.T + 0.2, hB.th)
    if (!hT || hT.th.id !== P.lipOn) return null
    const v2 = turned(hT)
    const hS = S.fly(hT.p, v2, 2, tClick + hB.T + hT.T, 2, hT.th)
    if (!hS || hS.th.id !== P.signOn || Math.abs(hS.n[1]) > 1e-6) return null
    const vBack = [(homeP[0] - hS.p[0]) / homeT, (homeP[1] - hS.p[1]) / homeT - 0.5 * g * homeT]
    const b = turned(hS)
    return { at, phi, vB, hB, r, hT, v2, hS, vBack, miss: Math.atan2(b[1], b[0]) - Math.atan2(vBack[1], vBack[0]) }
  }
  let a = null
  for (let phi = P.lipFan[0]; phi <= P.lipFan[1]; phi += 1) {
    const b = tryLip(phi)
    if (a && b && a.miss * b.miss <= 0) {
      let lo = a
      let hi = b
      for (let i = 0; i < 30; i++) { const m = tryLip((lo.phi + hi.phi) / 2); if (!m) break; if (m.miss * lo.miss > 0) lo = m; else hi = m }
      return lo
    }
    a = b
  }
  return null
}
const w4 = wayIn(P.bank1At)
if (!w4) throw new Error('No way from the left slingshot by the lip to the sign and home')
legs.push({ t: tClick, k: 'free', st: 'roll', p: pClick, v: w4.vB, acc: [0, g], z: zStreet })
const tBank1 = tClick + w4.hB.T
name('bank.1', tBank1, 'blow', slL.id)
if (angle(w4.r.v0, w4.hB.n) > P.kickCone) throw new Error('The first bank lies too far off the slingshot\'s square')
legs.push({ t: tBank1, k: 'free', st: 'roll', p: w4.hB.p, v: w4.r.v0, acc: [0, g], z: zStreet })
const tBank2 = tBank1 + w4.hT.T
name('bank.2', tBank2, 'blow', w4.hT.th.id)
legs.push({ t: tBank2, k: 'free', st: 'roll', p: w4.hT.p, v: w4.v2, acc: [0, g], z: zStreet })
const tSign = tBank2 + w4.hS.T
name('signHit', tSign, 'blow', w4.hS.th.id)
legs.push({ t: tSign, k: 'free', st: 'roll', p: w4.hS.p, v: w4.vBack, acc: [0, g], z: zStreet })
const home4 = S.fly(w4.hS.p, w4.vBack, 2, tSign, 2, w4.hS.th)
if (!home4 || home4.th.id !== slR.id || Math.abs(home4.T - homeT) * fps > 1e-3) throw new Error('Off the sign he does not come home onto the right slingshot where the plan wants him')
const tKickBack = tSign + home4.T
name('kickBack', tKickBack, 'blow', slR.id)
const wireAt = (x) => {
  for (let i = 0; i + 1 < wire.length; i++) if (x >= wire[i][0] && x <= wire[i + 1][0]) {
    const u = (x - wire[i][0]) / (wire[i + 1][0] - wire[i][0])
    return { y: wire[i][1] + u * (wire[i + 1][1] - wire[i][1]), z: wire[i][2] + u * (wire[i + 1][2] - wire[i][2]) - zStreet, way: (i ? len(sub(wire[1], wire[0])) : 0) + u * len(sub(wire[i + 1], wire[i])) }
  }
  return null
}
const crossWire = (p, v, T) => {
  const f = (t) => { const w = wireAt(p[0] + v[0] * t); return w ? p[1] + v[1] * t + 0.5 * g * t * t - w.y : null }
  for (let i = 0; i < 400; i++) {
    const a = f((T * i) / 400)
    const b = f((T * (i + 1)) / 400)
    if (a === null || b === null || a * b > 0) continue
    const t = root1(f, (T * i) / 400, (T * (i + 1)) / 400)
    return { t, at: wireAt(p[0] + v[0] * t) }
  }
  return null
}
const crosses = [crossWire(pClick, w4.vB, w4.hB.T), crossWire(w4.hB.p, w4.r.v0, w4.hT.T), crossWire(w4.hT.p, w4.v2, w4.hS.T), crossWire(w4.hS.p, w4.vBack, home4.T)]
crosses.forEach((c) => { if (c && c.at.z < P.wireLeast) throw new Error('He crosses the wire where it stands ' + f3(c.at.z) + ' balls over the floor') })
notes.push(['wire: balls over the floor where he crosses it, leg by leg from click1', crosses.map((c) => (c ? f3(c.at.z) : 'not'))])
// way C: the firehouse answers the sign's fire with one steel ball down his own road; the slingshot kicks him back up at the sign into it, a glancing blow; he gives it the part of his speed along the line of their middles and keeps the part across it, down the page; so knocked down he lands on the dead flipper and along it to the lip; the click takes him
const mouthP = [(mouth.a[0] + mouth.b[0]) / 2, mouth.a[1] + R]
const tSteelOut = P.steelLate === undefined ? timeAt(frame(tSign) + P.steelAfter) : tSign + P.steelLate / fps
const u0 = [Math.cos(P.steelAim / deg) * P.steelSpeed, Math.sin(P.steelAim / deg) * P.steelSpeed]
const flown = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
const sped = (v, u) => [v[0], v[1] + g * u]
let steelRoad, K, blow, tStop, steelIn, himOut, steelOut, vThrown, steelMeets, vSteel, home, steel, tPlunk, drop
let round = null
if (P.roundOne) {
  round = roundOne({ L, S, P, g, fps, R, legs, notes, name, frame, timeAt, add, sub, len, unit, angle, root1, f3, zStreet, flipS, mouthP, tSteelOut, crossWire, wireFoot: [wire[0][0], wire[0][1]] }, { t: tKickBack, p: home4.p, n: home4.n, th: home4.th })
  ;({ tStop, steel, drop, tPlunk } = round)
} else {
steelRoad = S.fly(mouthP, u0, 2, tSteelOut, 3, null)
if (!steelRoad || steelRoad.th.id !== slR.id) throw new Error('The steel ball\'s road ends on ' + (steelRoad ? steelRoad.th.id : 'nothing'))
K = home4
const age = tKickBack - tSteelOut
if (age <= 0) throw new Error('The steel ball leaves after the kick')
const blowAt = (th) => {
  const v0 = [Math.cos(th / deg) * P.full * P.kickBackSpeed, Math.sin(th / deg) * P.full * P.kickBackSpeed]
  const dp = sub(K.p, flown(mouthP, u0, age))
  const dv = sub(v0, sped(u0, age))
  const A = dot(dv, dv)
  const B = 2 * dot(dp, dv)
  const D = B * B - 4 * A * (dot(dp, dp) - 4 * R * R)
  if (D < 0 || B >= 0) return null
  const T = (-B - Math.sqrt(D)) / (2 * A)
  const q = flown(K.p, v0, T)
  const st = flown(mouthP, u0, age + T)
  const n = unit(sub(st, q))
  const vv = sped(v0, T); const give = dot(vv, n); const kept = [vv[0] - give * n[0], vv[1] - give * n[1]]
  return { th, v0, T, q, st, n, v: vv, u: sped(u0, age + T), off: angle(dv, n), offOwn: angle(vv, n), give, kept, side: dv[0] * n[1] - dv[1] * n[0] }
}
blow = null
for (let th = -180 - P.kickFan; th <= -180 + P.kickFan; th += 0.01) {
  const q = blowAt(th)
  if (q && q.kept[1] > 0 && (!blow || Math.abs(q.offOwn - P.glance) < Math.abs(blow.offOwn - P.glance))) blow = q
}
if (!blow || blow.off > P.stopSquare) throw new Error('The steel ball does not meet him within the plan\'s angle')
if (angle(blow.v0, K.n) > P.kickCone) throw new Error('The kick back lies too far off the slingshot\'s square')
const hK = S.fly(K.p, blow.v0, 2, tKickBack, blow.T, K.th)
if (hK) throw new Error('On the way to the steel ball he strikes ' + hK.th.id)
legs.push({ t: tKickBack, k: 'free', st: 'roll', p: K.p, v: blow.v0, acc: [0, g], z: zStreet })
tStop = tKickBack + blow.T
name('steelHit', tStop, 'blow', 'steel')
name('steelOut', tSteelOut, 'cue', P.signOn)
name('houseDoors', tSteelOut, 'cue', P.signOn)
name('heRolls', tStop, 'cue')
name('lampsOut', timeAt(frame(tStop) + P.lampsAfter), 'cue')
steelIn = dot(blow.u, blow.n)
himOut = P.steelThrow ? (blow.give + P.steelWeight * steelIn - P.steelWeight * P.steelGive * (blow.give - steelIn)) / (1 + P.steelWeight) : 0
steelOut = P.steelThrow ? (blow.give + P.steelWeight * steelIn + P.steelGive * (blow.give - steelIn)) / (1 + P.steelWeight) : blow.give
vThrown = add(blow.kept, blow.n, himOut)
legs.push({ t: tStop, k: 'free', st: 'roll', p: blow.q, v: vThrown, acc: [0, g], z: zStreet })
const steelOn = P.steelThrow ? add(blow.u, blow.n, steelOut - steelIn) : null
steelMeets = P.steelThrow ? S.fly(blow.st, steelOn, 2, tStop, 2, null) : null
if (P.steelThrow && (!steelMeets || steelMeets.th.id !== slR.id)) throw new Error('After its blow the steel ball meets ' + (steelMeets ? steelMeets.th.id + ' at ' + steelMeets.p.map(f3) : 'nothing'))
const tSteelKick = P.steelThrow ? tStop + steelMeets.T : tStop
const steelFrom = P.steelThrow ? steelMeets.p : blow.st
home = roll(steelFrom, mouthP, P.steelThrow ? P.full * P.steelHomeSpeed : steelOut)
vSteel = home.v0
if (P.steelThrow && angle(vSteel, steelMeets.n) > P.kickCone) throw new Error('The steel ball\'s way home lies too far off the slingshot\'s square: ' + f3(angle(vSteel, steelMeets.n)))
const steelBack = S.fly(steelFrom, vSteel, 2, tSteelKick, home.T - 1 / (fps * 8), P.steelThrow ? steelMeets.th : null)
if (steelBack) throw new Error('On its way back into the firehouse the steel ball meets ' + steelBack.th.id + ' at ' + steelBack.p.map(f3))
const tHome = tSteelKick + home.T
if (P.steelThrow) name('steelKick', tSteelKick, 'blow', slR.id)
name('steelHome', tHome, 'cue', P.signOn)
steel = [{ id: 'steel', t0: tSteelOut, t1: tHome, legs: [{ t: tSteelOut, p: mouthP, v: u0, acc: [0, g] }, ...(P.steelThrow ? [{ t: tStop, p: blow.st, v: steelOn, acc: [0, g] }] : []), { t: tSteelKick, p: steelFrom, v: vSteel, acc: [0, g] }] }]
tPlunk = tHome
drop = S.fly(blow.q, vThrown, 2, tStop, 3, null)
if (!drop || drop.th.id !== flipS.id) throw new Error('Knocked down by the steel ball, he lands on ' + (drop ? drop.th.id + ' at ' + drop.p.map(f3) : 'nothing'))
}
const tOn2 = round ? round.tOn2 : tStop + drop.T
name('flipperOn', tOn2, 'blow', flipS.id)
if (round && P.rollsWith === 'flipperOn') name('heRolls', tOn2, 'cue')
const along2 = dot(drop.v, l0.e)
const way2 = (L.FLIP_REACH - P.clickShort - dot(sub(drop.p, flipS.pivot), l0.d)) / dot(l0.e, l0.d)
if (way2 <= 0) throw new Error('He drops beyond the place of the click')
legs.push({ t: tOn2, k: 'free', st: 'roll', p: drop.p, v: [l0.e[0] * along2, l0.e[1] * along2], acc: [l0.e[0] * g * l0.e[1], l0.e[1] * g * l0.e[1]], z: zStreet })
const tRoll2 = root1((u) => along2 * u + 0.5 * g * l0.e[1] * u * u - way2, 0, 3)
const pClick2 = add(drop.p, l0.e, way2)
const hs = striker({ L, S, P, g, fps, R, legs, causes, notes, name, roll, frame, add, sub, len, unit, angle, root1, f3, stop: hitStop, timeAt }, { t: tOn2 + tRoll2, p: pClick2, th: S.thing(2, flipS.id), n: l0.n, steel })
const tClick2 = hs ? hs.t : tOn2 + tRoll2
if (hs) for (const [k, tr] of Object.entries(hs.tracks)) tracks[k].push(...tr)
name('click2', tClick2, 'blow', flipS.id)
if (round && P.lampsWith === 'click2') name('lampsOut', tClick2, 'cue')
const nClick2 = frame(tClick2)
name('catchHeld', timeAt(nClick2 + P.catchAfter), 'cue', flipS.id)
name('doorLit', timeAt(nClick2 + P.doorLitAfter), 'cue')
const tWind = timeAt(nClick2 + P.windAfter)
const tClick3 = timeAt(nClick2 + P.click3After)
name('windUp', tWind, 'cue', flipS.id)
name('click3', tClick3, 'blow', flipS.id)
const swing = P.click3Swing / fps
const oneMove = tWind < tClick2 + snap
const lifted = Math.min(1, (tClick3 - tClick2) / snap)
const aThrow = oneMove ? rest + (L.FLIP.up - rest) * lifted : L.FLIP.up + P.windDown
tracks['flipper.' + flipS.index].push({ t: tClick2, a: [rest, (L.FLIP.up - rest) / snap] }, { t: tClick2 + snap, a: [L.FLIP.up] }, ...(oneMove ? [] : [{ t: tWind, a: [L.FLIP.up, P.windDown / (tClick3 - tWind)] }, { t: tClick3, a: [L.FLIP.up + P.windDown, -P.windDown / swing] }, { t: tClick3 + swing, a: [L.FLIP.up] }]))
const arm = sub(pClick2, flipS.pivot)
const th0 = Math.atan2(arm[1], arm[0])
const turn = (a) => th0 - (a - rest) / deg
legs.push({ t: tClick2, k: 'carry', st: 'held', c: flipS.pivot, r: len(arm), z: zStreet, th: [{ t: tClick2, a: [th0, -(L.FLIP.up - rest) / snap / deg] }, ...(oneMove ? (lifted < 1 ? [] : [{ t: tClick2 + snap, a: [turn(L.FLIP.up)] }]) : [{ t: tClick2 + snap, a: [turn(L.FLIP.up)] }, { t: tWind, a: [turn(L.FLIP.up), -P.windDown / (tClick3 - tWind) / deg] }])] })
causes.push({ name: 'flipperCatch', t0: tClick2, t1: oneMove ? tClick3 : tClick2 + snap + 1 / fps })
const th3 = turn(aThrow)
const pClick3 = [flipS.pivot[0] + len(arm) * Math.cos(th3), flipS.pivot[1] + len(arm) * Math.sin(th3)]
const s5 = span5({ L, S, P, g, fps, R, legs, causes, notes, name, roll, frame, add, sub, len, unit, angle, root1, f3, stop: hitStop, timeAt }, { t: tClick3, p: pClick3, th: S.thing(2, flipS.id), n: lineAt(aThrow).n }, win ? 'take-plan-span5' + win + '.json' : undefined)
const saved = s5.slung && s5.slung.back ? s5.slung.back.save : undefined
if (saved) tracks['flipper.' + saved.flipper.index] = saved.track
if (s5.slung && P.doorAgain && P.doorFollow) {
  // the door's track through every carry of span 5, in the order of time: a wing stands behind his middle from each catch to each letting go, and between two carries the door turns on in the one sense, its rate changing evenly
  const back = s5.slung.back
  const turns = [...(back ? [back.first, ...(back.bout ?? []).map((x) => x.first), ...(saved ? saved.bats.map((x) => x.turn) : [])] : []), s5.slung.turn]
  const tSpin = timeAt(s5.cuts.find((c) => c[0] === 's05')[1])
  let tFrom = tSpin
  let from = W.thOut - W.thIn + seat + rates[2] * P.doorFade * (1 - Math.exp(-(tSpin - tThrow) / P.doorFade))
  let rate = 0
  const said = []
  turns.forEach((q, i) => {
    if (!(q.w0 > 0) || !(q.w1 > 0) || q.t0 < tFrom) throw new Error('The door\'s carry ' + (i + 1) + ' runs back or lies before the one ahead of it')
    const lead = q.t0 - tFrom
    const want = q.th[0].a[0] - q.wingBehind - P.doorWingAt / deg
    const even = ((rate + q.w0) * lead) / 2
    const gain = even + ((((want - from - even + quarter / 2) % quarter) + quarter) % quarter) - quarter / 2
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
const leg5 = legs.find((q) => q.t === tClick3 && q.k === 'free')
const foot5 = legs.find((q) => q.t > tClick3 && q.k === 'rail')
if (!round) {
let nearSteel = 9
let nearAfter = 9
for (let t = tSteelOut; t < tPlunk; t += 1 / (fps * 8)) {
  if (Math.abs(t - tStop) < 1 / (fps * 4)) continue
  const sl = steel[0].legs.reduce((a, q) => (q.t <= t ? q : a))
  const him = t < tKickBack ? flown(w4.hS.p, w4.vBack, t - tSign) : t < tStop ? flown(K.p, blow.v0, t - tKickBack) : !P.steelThrow || t < tOn2 ? flown(blow.q, vThrown, t - tStop) : hs && t >= tOn2 + tRoll2 && t < tClick2 ? hs.at(t) : t < tClick2 ? add(drop.p, l0.e, along2 * (t - tOn2) + 0.5 * g * l0.e[1] * (t - tOn2) * (t - tOn2)) : t < tClick3 ? pClick2 : t < foot5.t ? flown(leg5.p, leg5.v, t - tClick3) : null
  if (!him) break
  const apart = len(sub(flown(sl.p, sl.v, t - sl.t), him))
  if (t >= tSign) nearSteel = Math.min(nearSteel, apart)
  if (P.steelThrow && t >= tOn2) nearAfter = Math.min(nearAfter, apart)
}
if (nearSteel < 2 * R - 1e-3) throw new Error('He and the steel ball lie in one another: ' + f3(nearSteel))
if (P.steelThrow && nearAfter < P.steelClear) throw new Error('After he lands the steel ball comes nearer him than the plan lets it: ' + f3(nearAfter))
if (P.steelThrow) notes.push(['throw: weight', P.steelWeight, 'give', P.steelGive, 'along the line of middles he comes at', f3(blow.give), 'the steel ball at', f3(steelIn), 'he leaves at', f3(himOut), 'the steel ball at', f3(steelOut), 'thrown at', f3(len(vThrown)), 'toward', vThrown.map(f3), 'onto the flipper frames after the blow', f3(drop.T * fps), 'the steel ball meets the slingshot at', steelMeets.p.map(f3), 'frames after the blow', f3(steelMeets.T * fps), 'its way home off the slingshot\'s square', f3(angle(vSteel, steelMeets.n)), 'frames home', f3(home.T * fps), 'nearest they come after he lands, balls between middles', f3(nearAfter)])
notes.push(['steel: leaves frames after signHit', P.steelAfter, 'its road ends on the slingshot at', steelRoad.p.map(f3), 'frames', f3(steelRoad.T * fps), 'kick back at degrees', f3(blow.th), 'off the slingshot square', f3(angle(blow.v0, K.n)), 'blow at', blow.q.map(f3), 'frames after the kick', f3(blow.T * fps), 'off square', f3(blow.off), 'his speed', f3(len(blow.v)), 'its speed', f3(len(blow.u)), 'nearest they come otherwise', f3(nearSteel)])
notes.push(['GLANCE: off square by the two balls\' meeting', f3(blow.off), 'his own way off the line of middles', f3(blow.offOwn), 'he gives', f3(blow.give), 'keeps', f3(len(blow.kept)), 'toward', blow.kept.map(f3), 'of 10 before', f3(len(blow.v) / (P.full / 10)), 'after', f3(len(blow.kept) / (P.full / 10)), 'steel home frames', f3(home.T * fps), 'degrees between the push and its way home', f3(angle(vSteel, blow.n)), 'frames blow to flipper', f3(drop.T * fps), 'blow to click2', f3((tClick2 - tStop) * fps), 'lands at speed', f3(len(drop.v)), 'keeps along', f3(along2)])
notes.push(['steel after: it flies back to the firehouse\'s mouth with the part he gave it, frames', f3(home.T * fps), 'degrees between the push and its way home', f3(angle(vSteel, blow.n))])
}
notes.push(['drop: onto the flipper at', drop.p.map(f3), 'frames', f3(drop.T * fps), 'speed', f3(len(drop.v)), 'kept along it', f3(along2), 'balls from the pivot', f3(dot(sub(drop.p, flipS.pivot), l0.d)), 'rolled', f3(way2), 'frames', f3(tRoll2 * fps), 'click2 at', pClick2.map(f3), 'click3 at', pClick3.map(f3), 'flipper degrees', L.FLIP.up + P.windDown, 'seconds', f3(tClick3)])
const nBorder4 = nClick + P.s04After
if (nBorder4 > frame(tEnd)) throw new Error('The border of sequence 4 lies after the end of what exists')

notes.push(['kick: degrees from the table x', f3(aKick * deg), 'slingshot met at', hH.p.map(f3), 'frames after the kick', f3((tHazard - tKick3) * fps), 'degrees between his way and its square', f3(angle(hH.v, [-hH.n[0], -hH.n[1]])), 'he leaves it at degrees', f3(Math.atan2(vUp[1], vUp[0]) * deg)])
notes.push(['top wall met at', hW.p.map(f3), 'frames after the kick', f3((tWall - tKick3) * fps), 'flipper met at', hD.p.map(f3), 'frames after the kick', f3((tLand3 - tKick3) * fps), 'balls from the pivot', f3(dot(sub(hD.p, flipS.pivot), l0.d)), 'speed', f3(len(hD.v)), 'degrees between his way and its square', f3(angle(hD.v, [-hD.n[0], -hD.n[1]]))])
notes.push(['sag: seconds', f3(tSag), 'balls he sinks with it', f3(len(sub(pOn, add(hD.p, [l0.e[0] * along, l0.e[1] * along], tSag)))), 'speed kept along the flipper', f3(along), 'most the track parts from his middle, balls', sagSlip.toExponential(2), 'balls rolled to the click', f3(way), 'seconds', f3(tRoll), 'click at', pClick.map(f3)])
notes.push(['bat: he leaves at degrees', f3(Math.atan2(w4.vB[1], w4.vB[0]) * deg), 'degrees off the hanging flipper square', f3(angle(w4.vB, l1.n)), 'bank.1 on the left slingshot at', w4.hB.p.map(f3), 'part of its face', f3(w4.at), 'frames after the click', f3(w4.hB.T * fps), 'in off its square', f3(angle(w4.hB.v, [-w4.hB.n[0], -w4.hB.n[1]])), 'kick off its square', f3(angle(w4.r.v0, w4.hB.n)), 'speed', f3(len(w4.r.v0))])
notes.push(['bank.2 on the lip at', w4.hT.p.map(f3), 'its square there', w4.hT.n.map(f3), 'frames', f3(w4.hT.T * fps), 'speed in', f3(len(w4.hT.v)), 'sign met at', w4.hS.p.map(f3), 'balls above its foot corner', f3(signCorner[1] - w4.hS.p[1]), 'frames', f3(w4.hS.T * fps), 'speed in', f3(len(w4.hS.v)), 'out', f3(len(w4.vBack)), 'of full', f3(len(w4.vBack) / P.full), 'home on the right slingshot at', home4.p.map(f3), 'frames', f3(home4.T * fps), 'speed', f3(len(home4.v)), 'frames click1 to kickBack', f3((tKickBack - tClick) * fps)])
notes.push(['landing: he meets the cup this high over the Office floor', f3(hLand)])
notes.push(['notch between the low cup and', N.other.id, 'at', N.W.map(f3), 'he enters it at degrees', f3(s0)])
notes.push(['triple kick from', hU.p.map(f3), 'degrees off the cup\'s square', f3(angle(vK, hU.n)), 'tip met at', hT.p.map(f3), 'turned degrees', f3(angle(hT.v, vT2)), 'speed in', f3(len(hT.v)), 'out', f3(len(vT2))])
notes.push(['edge2 crossed at x', f3(pLip2[0]), 'lands on the Street at', pLand.map(f3), 'speed', f3(len(vLand))])
notes.push(['crack: of 10', f3((crackSpeed / P.full) * 10), 'balls a second', f3(crackSpeed), 'frames to the plate', f3(rC.T * fps), 'at full', f3(rFull.T * fps), 'the strike at frame', f3(tSlam * fps)])
notes.push(['Street slingshot met at', hC.p.map(f3), 'degrees between his way and its square', f3(angle(hC.v, [-hC.n[0], -hC.n[1]])), 'crack leaves at degrees off the square', f3(angle(rC.v0, hC.n)), 'speed at the door', f3(len(rC.v1))])
notes.push(['wire crossed at x', f3(xAt(tWire)), 'balls from its foot', f3(xAt(tWire) - wire[0][0]), 'wire this high there', f3(((wire[1][2] - wire[0][2]) * (xAt(tWire) - wire[0][0])) / (wire[1][0] - wire[0][0]))])
notes.push(['slope', g], ['sling1 place along its face', f3(u1), W.A.map(f3)])
notes.push(['lane mouth turns him, degrees', f3(angle([end.dx, end.dy], W.r1.v0))])
notes.push(['sling1: he comes in at degrees to the face', f3(90 - angle(W.r1.v1, [-fL.n[0], -fL.n[1]])), 'kick leaves at degrees off the face square', f3(angle(W.r2.v0, fL.n))])
notes.push(['door: in at degrees', f3((W.thIn * deg) % 360), 'out at degrees', f3((W.thOut * deg) % 360), 'first rate balls a second', f3(W.w[0] * P.doorReach), 'last', f3(rates[2] * P.doorReach), 'speed into the wing', f3(len(W.r2.v1))])
if (paced.length) notes.push(['touches set on their pictures by a slower clock: frame of the touch, frames slowed, part of true pace', paced.map(([n, over, pace]) => [n, over, f3(pace)].join(' ')).join('; ')])
notes.push(['tip: degrees between his way and the square of the tip', f3(angle(W.r3.v, [-W.n[0], -W.n[1]])), 'speed in', f3(len(W.r3.v)), 'out', f3(len(W.vT)), 'tip square', W.n.map(f3)])
notes.push(['edge crossed at x', f3(W.cross), 'cup met at', r4.p.map(f3), 'speed', f3(len(r4.v)), 'cup square', unit(sub(r4.p, cupTo.c)).map(f3)])

const length = frame(tEnd)
const cuts = [['s01', 0, 'border'], ['shot1.2', frame(laneTime(cup[1] - L.TIER_Y[2])), 'cut'], ['shot1.3', frame(tOut), 'cut'], ['shot2.1', frame(tOffice), 'cut'], ['s02', frame(tOffice), 'border'], ['shot2.4', frame(tKick), 'cut'], ['shot2.5', frame(tEdge2), 'cue'], ['shot3.1', frame(tSlam) - P.slamAfter, 'cue'], ['s03', frame(tSlam) - P.slamAfter, 'border'], ['shot3.2', frame(tKick3), 'cut'], ['shot3.3', frame(tLand3), 'cue'], ['s04', nBorder4, 'border'], ['shot4.4', frame(tStop) - P.shot44Before, 'cut'], ['shot4.5', nClick2 + P.shot45After, 'cut'], ...s5.cuts]
const targets = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-targets.json', 'utf8'))
const built = [...names.map((e) => [e.name, e.at ?? frame(e.t)]), ...cuts.map(([n, f]) => [n, f])]
const early = built.find((b) => b[0] === P.builtBorder)[1] - P.builtUntil
const frames = Object.fromEntries([...built, ...Object.entries(targets).filter(([k, v]) => v.seq > P.builtSeq && !built.some((b) => b[0] === k)).map(([k, v]) => [k, v.v + early])].sort((a, b) => a[1] - b[1]))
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
  fire: [{ n: 0, state: 'none' }],
  ...(backed ? { leaps: backed.leaps.map((x) => ({ ...x, n: frame(x.t) })) } : {})
}
writeFileSync(root + '/src/scenes/pinball/take' + lay + win + '.json', JSON.stringify(out, null, 1) + '\n')
for (const n of notes) say(n.join(' '))
say('length', length)
for (const e of out.names) say(String(e.n).padStart(5), e.kind.padEnd(6), e.name)
await server.close()
