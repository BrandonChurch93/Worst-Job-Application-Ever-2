import { createServer } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
import { span5 } from '../../pipeline/change002/pinball-take-span5.mjs'

const root = path.resolve('.')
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
  return n
}
// The last film frame whose time is not after a true time.
const until = (t) => {
  const n = frame(t)
  return timeAt(n) * fps <= t * fps + 1e-6 ? n : n - 1
}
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
legs.push({ t: tLaunch + tStrike, k: 'free', st: 'cup', p: [cup[0], cup[1] + P.housingRest], v: [0, -kickAcc * tStrike], acc: [0, -kickAcc], z: zStreet })
notes.push(['plunger: he follows the tip back balls', P.housingRest, 'and rests against the housing from frame', f3(tFace * fps), 'the tip draws on to', P.pull, 'fires on', f3(tLaunch * fps), 'strikes him frames later', f3(tStrike * fps), 'at balls a second', f3(kickAcc * tStrike), 'he is on the lane at', f3((tLaunch + tStroke) * fps)])
tracks.plunger.push({ t: tLaunch, a: [1, 0, -0.5 * kickAcc / P.pull] }, { t: tLaunch + tStroke, a: [0] })
const tRail = tLaunch + tStroke
const railLen = L.railLength(launch)
const up = ride(launch, 0, P.arcFrom, P.launchSpeed, P.launchSpeed, tRail)
const tArc = tRail + up.T
const over = ride(launch, P.arcFrom, railLen, P.launchSpeed, P.launchSpeed, tArc)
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
const tDoor = tS1 + W.r2.T
name('doorStrike', tDoor, 'blow', 'corporate.revolving')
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
const tOnFrame = timeAt(frame(tCrack + rFull.T)) - tCrack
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
name('houseLeaf', (nSlam + P.leafAfter) / fps, 'cue', 'street.firehouse')
P.thumpFrames.forEach((f, i) => name('houseThump.' + (i + 1), (nSlam + f) / fps, 'cue'))
const tKick3 = (nSlam + P.houseHold - P.kickLead) / fps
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
const tOut3 = (nSlam + P.houseHold - P.houseOut) / fps
legs.push({ t: tOut3, k: 'free', st: 'house', p: front, v: [((out3[0] - front[0]) * fps) / P.houseOutFrames, (P.houseIn * fps) / P.houseOutFrames], acc: [0, 0], z: zStreet })
legs.push({ t: tOut3 + P.houseOutFrames / fps, k: 'hold', st: 'house', p: [out3[0], out3[1], zStreet] })
name('houseOut', tOut3 + P.houseOutFrames / fps, 'cue', 'street.firehouse')
let at3 = { t: tKick3, p: out3, v: [Math.cos(aKick) * P.full, Math.sin(aKick) * P.full], th: null }
if (P.loansOn) {
  const hL = meet(at3.p, at3.v, at3.t, null, P.loansDrop)
  name('loansBlow', at3.t + hL.T, 'blow', hL.th.id)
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
const nSlow = frame(tWall)
clock.push({ n: nSlow, t: timeAt(nSlow), r0: 1, r1: P.slowRate, len: P.slowFrames })
name('slowBegin', timeAt(nSlow), 'cue')
name('slowFull', timeAt(nSlow + P.slowFrames), 'cue')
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
const way = (L.FLIP_REACH - P.clickShort - dot(sub(pOn, flipS.pivot), l1.d)) / dot(l1.e, l1.d)
if (way <= 0) throw new Error('He lands beyond the place of the click')
const tRoll = root1((u) => along * u + 0.5 * g * l1.e[1] * u * u - way, 0, 1)
const tClick = tLand3 + tSag + tRoll
const pClick = add(pOn, l1.e, way)
const nClick = frame(tClick)
name('slowEnd', timeAt(nClick - 1), 'cue')
name('click1', tClick, 'blow', flipS.id)
clock.push({ n: nClick, t: timeAt(nClick), r0: 1, r1: 1, len: 0 })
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
// the click bats him up the table: the top of the left Street slingshot kicks him onto the wire's foot, or he is batted straight to it; the wire, the coil, out of the coil's foot; what he meets first ends what exists
const hw = L.railOf('highway')
const coil = L.railOf('spiral')
const foot = [hw.points[0][0], hw.points[0][1]]
const wireWay = unit(sub(hw.points[1], hw.points[0]))
let on4 = { t: tClick, p: pClick, th: S.thing(2, flipS.id), n: null, v: null }
if (P.wireBank) {
  const slW = L.table.slings.find((x) => x.id === 'street.sling.left')
  const fd = unit(sub(slW.c, slW.a))
  const vB = roll(pClick, add(add(slW.a, sub(slW.c, slW.a), P.wireBankAt), [fd[1], -fd[0]], R), P.full).v0
  const hB = meet(pClick, vB, tClick, on4.th, slW.id)
  name('slingWire', tClick + hB.T, 'blow', slW.id)
  on4 = { t: tClick + hB.T, p: hB.p, th: hB.th, n: hB.n, v: vB }
}
const rW = roll(on4.p, foot, P.full)
if (on4.n && angle(rW.v0, on4.n) > P.kickCone) throw new Error('The kick onto the wire lies too far off the slingshot\'s square')
legs.push({ t: on4.t, k: 'free', st: 'roll', p: on4.p, v: rW.v0, acc: [0, g], z: zStreet })
const hF4 = S.fly(on4.p, rW.v0, 2, on4.t, rW.T - 1 / (fps * 8), on4.th)
if (hF4) throw new Error('On the way to the wire\'s foot he strikes ' + hF4.th.id + ' at ' + hF4.p.map(f3))
const tWireOn = on4.t + rW.T
name('wireOn', tWireOn, 'cue', 'highway')
const up4 = ride(hw, 0, L.railLength(hw), len(rW.v1), P.full * P.wireTop, tWireOn)
legs.push({ t: tWireOn, k: 'rail', st: 'rail', id: 'highway', s: up4.pieces })
const tCoilIn = tWireOn + up4.T
causes.push({ name: 'wireClimb', t0: tWireOn, t1: tCoilIn })
name('coilIn', tCoilIn, 'cue', 'spiral')
const down4 = ride(coil, 0, L.railLength(coil), P.full * P.wireTop, P.full * P.coilFoot, tCoilIn)
legs.push({ t: tCoilIn, k: 'rail', st: 'rail', id: 'spiral', s: down4.pieces })
const tCoilOut = tCoilIn + down4.T
name('coilOut', tCoilOut, 'cue', 'spiral')
const pOut4 = [coil.points[coil.points.length - 1][0], coil.points[coil.points.length - 1][1]]
const vOut4 = [unit(coil.out)[0] * P.full * P.coilFoot, unit(coil.out)[1] * P.full * P.coilFoot]
legs.push({ t: tCoilOut, k: 'free', st: 'roll', p: pOut4, v: vOut4, acc: [0, g], z: zStreet })
const hB = S.fly(pOut4, vOut4, 2, tCoilOut, 1, null)
if (!hB || hB.th.id !== P.rampFloor) throw new Error('Out of the coil\'s foot he meets ' + (hB ? hB.th.id : 'nothing'))
// 4.3: the lane's floor and the held flipper are one ramp; off its tip onto the left slingshot, the right one, the sign, back onto the right slingshot, back up
const tFloor = tCoilOut + hB.T
const eF = hB.n[1] < 0 ? [hB.n[1], -hB.n[0]] : [-hB.n[1], hB.n[0]]
const upR = L.FLIP.up + P.rampGive
const qR = lineAt(upR)
const baseR = add(flipS.pivot, qR.n, R + L.FLIP.radius)
const denR = eF[0] * qR.e[1] - eF[1] * qR.e[0]
const wayF = ((baseR[0] - hB.p[0]) * qR.e[1] - (baseR[1] - hB.p[1]) * qR.e[0]) / denR
const slide = (e, v0, way) => {
  const acc = g * e[1]
  const T = Math.abs(acc) < 1e-9 ? way / v0 : (-v0 + Math.sqrt(v0 * v0 + 2 * acc * way)) / acc
  return { T, v1: v0 + acc * T, acc: [e[0] * acc, e[1] * acc] }
}
const onFloor = slide(eF, len(hB.v), wayF)
legs.push({ t: tFloor, k: 'free', st: 'roll', p: hB.p, v: [eF[0] * len(hB.v), eF[1] * len(hB.v)], acc: onFloor.acc, z: zStreet })
const tRampOn = tFloor + onFloor.T
const pRampOn = add(hB.p, eF, wayF)
name('heldOn', tRampOn, 'cue', flipS.id)
const wayR = (L.FLIP_REACH - dot(sub(pRampOn, flipS.pivot), qR.d)) / dot(qR.e, qR.d)
const onRamp = slide(qR.e, onFloor.v1, wayR)
legs.push({ t: tRampOn, k: 'free', st: 'roll', p: pRampOn, v: [qR.e[0] * onFloor.v1, qR.e[1] * onFloor.v1], acc: onRamp.acc, z: zStreet })
const tRampOff = tRampOn + onRamp.T
const pRampOff = add(pRampOn, qR.e, wayR)
name('heldOff', tRampOff, 'cue', flipS.id)
const tPressOff = tRampOff + P.pressAfter / fps
name('pressOff', tPressOff, 'cue', flipS.id)
tracks['flipper.' + flipS.index].push({ t: tRampOn, a: [L.FLIP.up, (P.rampGive * fps) / P.rampGiveIn] }, { t: tRampOn + P.rampGiveIn / fps, a: [upR] }, { t: tRampOff, a: [upR, (-P.rampGive * fps) / P.pressAfter] }, { t: tPressOff, a: [L.FLIP.up, (rest - L.FLIP.up) / P.flipFall] }, { t: tPressOff + P.flipFall, a: [rest] })
const slL = L.table.slings.find((x) => x.id === 'street.sling.left')
const slR = L.table.slings.find((x) => x.id === 'street.sling.right')
const h1 = meet(pRampOff, [qR.e[0] * onRamp.v1, qR.e[1] * onRamp.v1], tRampOff, S.thing(2, flipS.id), slL.id)
const tBank1 = tRampOff + h1.T
name('bank.1', tBank1, 'blow', slL.id)
const fR = unit(sub(slR.c, slR.a))
const nR = fR[1] > 0 ? [-fR[1], fR[0]] : [fR[1], -fR[0]]
const faceR = (u) => add(add(slR.a, sub(slR.c, slR.a), u), nR, R)
const r12 = roll(h1.p, faceR(P.bank2At), P.full * P.bankSpeed)
if (angle(r12.v0, h1.n) > P.kickCone) throw new Error('The first bank lies too far off the slingshot\'s square')
const h2 = meet(h1.p, r12.v0, tBank1, h1.th, slR.id)
const tBank2 = tBank1 + h2.T
name('bank.2', tBank2, 'blow', slR.id)
const signBox = L.solids(L.table.models.find((m) => m.id === P.signOn)).reduce((a, q) => (q[0] + q[2] > a[0] + a[2] ? q : a))
const signCorner = [signBox[0] + signBox[2], signBox[1] + signBox[3]]

{
const t0 = Date.now()
const wr = L.railOf('highway').points
const wz = (x, y) => { let best = null; for (let i = 0; i + 1 < wr.length; i++) { const a = wr[i], b = wr[i + 1]; const dx = b[0] - a[0], dy = b[1] - a[1]; const u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); if (u < 0 || u > 1) continue; const d = (x - a[0] - dx * u) * dy - (y - a[1] - dy * u) * dx; const z = a[2] + u * (b[2] - a[2]) - zStreet; if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, z, x: a[0] + dx * u } } return best }
const low = (p, v, T) => { let m = 9; let prev = null; for (let i = 0; i <= 80; i++) { const t = (T * i) / 80; const x = p[0] + v[0] * t, y = p[1] + v[1] * t + 0.5 * g * t * t; const w = wz(x, y); if (w && prev && w.d * prev.d < 0 && Math.abs(w.d) < 0.5 && Math.abs(prev.d) < 0.5) m = Math.min(m, w.z); prev = w } return m }
const fLv = unit(sub(slL.c, slL.a))
const nL = [fLv[1], -fLv[0]]
say('SL', JSON.stringify(slL), 'nL', nL.map(f3).join(','), 'pClick', pClick.map(f3).join(','))
say('WIRE', JSON.stringify(wr.map((q) => q.map((c) => +c.toFixed(3)))), 'zStreet', zStreet)
say('THINGS', L.table.models.filter((m) => m.tier === 2).map((m) => m.id + (m.solid ? ' ' + JSON.stringify(L.solids(m).map((q) => q.map((c) => +c.toFixed(2)))) : ' soft')).join(' | '))
say('SEGS', L.table.segs.filter((m) => m.tier === 2).map((m) => m.id + ' ' + JSON.stringify([m.a, m.b])).join(' | '))
say('POSTS', L.table.posts.filter((m) => m.tier === 2).map((m) => m.id + ' ' + JSON.stringify(m.c) + ' ' + m.r).join(' | '))
say('BUMP', L.table.bumpers.filter((m) => m.tier === 2).map((m) => m.id + ' ' + JSON.stringify(m.c) + ' ' + m.r).join(' | '), 'TARG', L.table.targets.filter((m) => m.tier === 2).map((m) => m.id + ' ' + m.kind + ' ' + JSON.stringify(m.box)).join(' | '))

const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u) }
const boxD = (p, b) => Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[1] - b[3]))
const tb = L.table
const nearest = (p, v, T, skip) => { let best = { d: 9, id: '' }; for (let i = 3; i <= 77; i++) { const t = (T * i) / 80; const q = [p[0] + v[0] * t, p[1] + v[1] * t + 0.5 * g * t * t]; const see = (id, d) => { if (!skip.includes(id) && d - R < best.d) best = { d: d - R, id, at: q.map(f3).join(','), fr: f3(t * fps) } }
  for (const s of tb.segs) if (s.tier === 2) { const o = tb.openings.find((o) => segD(o.a, s.a, s.b) < 0.01 && segD(o.b, s.a, s.b) < 0.01); if (!o) see(s.id, segD(q, s.a, s.b)); else { see(s.id, Math.min(segD(q, s.a, o.a), segD(q, o.b, s.b), segD(q, s.a, o.b), segD(q, o.a, s.b))) } }
  for (const s of tb.posts) if (s.tier === 2) see(s.id, Math.hypot(q[0] - s.c[0], q[1] - s.c[1]) - s.r)
  for (const m of tb.models) if (m.tier === 2 && m.solid) for (const b of L.solids(m)) see(m.id, boxD(q, b))
  for (const m of tb.targets) if (m.tier === 2 && m.kind !== 'spinner') see(m.id, boxD(q, m.box))
  for (const s of tb.slings) if (s.tier === 2) see(s.id, Math.min(segD(q, s.a, s.c), segD(q, s.a, s.b), segD(q, s.b, s.c)))
} return best }
say('OPEN', JSON.stringify(tb.openings.filter((o) => Math.abs(o.a[1] - 38.05) < 0.1)))
for (const u1 of [0.5, 0.6]) {
  const p1 = add(add(slL.a, sub(slL.c, slL.a), u1), nL, R)
  const vB = roll(pClick, p1, P.full).v0
  const hB = S.fly(pClick, vB, 2, tClick, 1, S.thing(2, flipS.id))
  if (!hB || hB.th.id !== slL.id) continue
  const front = (a1) => {
    const c = Math.cos(a1 / deg), sn = Math.sin(a1 / deg)
    const d = [hB.n[0] * c - hB.n[1] * sn, hB.n[0] * sn + hB.n[1] * c]
    const v1 = [d[0] * P.full * P.bankSpeed, d[1] * P.full * P.bankSpeed]
    const hT = S.fly(hB.p, v1, 2, tClick + hB.T, 2, hB.th)
    if (!hT || !hT.th.id.endsWith('top')) return null
    const v2 = turned(hT)
    const hS = S.fly(hT.p, v2, 2, tClick + hB.T + hT.T, 2, hT.th)
    if (!hS || hS.th.id !== P.signOn || Math.abs(hS.n[0]) < 0.999) return null
    return { a1, v1, hT, v2, hS }
  }
  const back = (f, sp) => {
    const b = turned(f.hS)
    const vBack = [(b[0] / len(b)) * P.full * sp, (b[1] / len(b)) * P.full * sp]
    const home = S.fly(f.hS.p, vBack, 2, 0, 2, f.hS.th)
    if (!home || home.th.id !== slR.id) return null
    return { vBack, home, share: dot(sub(home.p, faceR(0)), fR) / len(sub(slR.c, slR.a)) }
  }
  const fronts = []
  for (let a1 = -36; a1 <= -16; a1 += 0.1) { const f = front(a1); if (f) fronts.push(f) }
  if (fronts.length) { const a = fronts[0].a1 - 0.1, b = fronts[fronts.length - 1].a1 + 0.1; fronts.length = 0; for (let a1 = a; a1 <= b; a1 += 0.004) { const f = front(a1); if (f) fronts.push(f) } }
  say('U', u1, 'fronts', fronts.length, fronts.length ? f3(fronts[0].a1) + ' to ' + f3(fronts[fronts.length - 1].a1) : '')
  const solve = (sp) => {
    let prev = null
    for (const f of fronts) { const b = back(f, sp); const cur = b ? { f, b } : null; if (prev && cur && (prev.b.share - P.kickBackAt) * (cur.b.share - P.kickBackAt) <= 0 && Math.abs(prev.f.a1 - cur.f.a1) < 0.006) {
      let lo = prev.f.a1, hi = cur.f.a1, slo = prev.b.share - P.kickBackAt, out = cur
      for (let k = 0; k < 28; k++) { const mid = (lo + hi) / 2; const fm = front(mid); const bm = fm && back(fm, sp); if (!bm) break; out = { f: fm, b: bm }; if ((bm.share - P.kickBackAt) * slo <= 0) hi = mid; else { lo = mid; slo = bm.share - P.kickBackAt } }
      return out }
      prev = cur }
    return null
  }
  let last = null
  const want = 19.207
  let got = null
  for (const f of fronts.filter((_, i) => i % 40 === 0)) say('  front a1', f.a1.toFixed(3), 'top', f.hT.p.map(f3).join(','), 'sign up', f3(signCorner[1] - f.hS.p[1]))
  for (let sp = 0.60; sp <= 0.681; sp += 0.04) { const q = solve(sp); if (!q) { say('  sp', f3(sp), 'none'); last = null; continue } say('  sp', f3(sp), 'a1', f3(q.f.a1), 'top', q.f.hT.p.map(f3).join(','), 'sign up', f3(signCorner[1] - q.f.hS.p[1]), 'home fr', f3(q.b.home.T * fps), 'share', f3(q.b.share)); if (last && (last.q.b.home.T * fps - want) * (q.b.home.T * fps - want) <= 0) got = [last.sp, sp]; last = { sp, q } }
  if (got) {
    let [lo, hi] = got; let q = null
    for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; q = solve(mid); if (!q) break; if (q.b.home.T * fps > want) lo = mid; else hi = mid }
    if (q) {
      const sp = (lo + hi) / 2
      const f = q.f, b = q.b
      say('WAY u1', u1, 'left slingshot met at', hB.p.map(f3).join(','), 'frames after click1', f3(hB.T * fps), 'in off square', f3(angle(hB.v, [-hB.n[0], -hB.n[1]])), 'kick off square', f3(f.a1), 'speed', f3(len(f.v1)))
      say('   top met at', f.hT.p.map(f3).join(','), 'square', f.hT.n.map(f3).join(','), 'frames', f3(f.hT.T * fps), 'speed in', f3(len(f.hT.v)), 'wire', f3(low(hB.p, f.v1, f.hT.T)), 'nearest', JSON.stringify(nearest(hB.p, f.v1, f.hT.T, [slL.id, f.hT.th.id])))
      say('   sign met at', f.hS.p.map(f3).join(','), 'up from the foot corner', f3(signCorner[1] - f.hS.p[1]), 'frames', f3(f.hS.T * fps), 'speed in', f3(len(f.hS.v)), 'wire', f3(low(f.hT.p, f.v2, f.hS.T)), 'nearest', JSON.stringify(nearest(f.hT.p, f.v2, f.hS.T, [f.hT.th.id, P.signOn])))
      say('   sign speed share', sp.toFixed(5), 'out', f3(len(b.vBack)), 'home', b.home.p.map((c) => c.toFixed(4)).join(','), 'frames', f3(b.home.T * fps), 'share', b.share.toFixed(4), 'speed in', f3(len(b.home.v)), 'wire', f3(low(f.hS.p, b.vBack, b.home.T)), 'nearest', JSON.stringify(nearest(f.hS.p, b.vBack, b.home.T, [P.signOn, slR.id])))
      say('   frames click1 to kickBack', f3((hB.T + f.hT.T + f.hS.T + b.home.T) * fps), 'kick to the mouth off the right square', f3(angle(sub([5.05, 42.05], b.home.p), b.home.n)), 'flipper track at the slingshot', f3(S.thing ? 0 : 0))
    }
  }
}
say('ms', Date.now() - t0)
}
await server.close()
process.exit(0)
const trySign = (psi) => {
  const r = roll(h2.p, add(signCorner, [Math.cos(psi / deg), Math.sin(psi / deg)], R), P.full * P.bankSpeed)
  const hit = S.fly(h2.p, r.v0, 2, tBank2, r.T + 0.2, h2.th)
  if (!hit || hit.th.id !== P.signOn) return null
  const back = turned(hit)
  const vBack = [(back[0] / len(back)) * P.full * P.signSpeed, (back[1] / len(back)) * P.full * P.signSpeed]
  const home = S.fly(hit.p, vBack, 2, tBank2 + hit.T, 2, hit.th)
  return { r, hit, vBack, home, share: home && home.th.id === slR.id ? dot(sub(home.p, faceR(0)), fR) / len(sub(slR.c, slR.a)) : null }
}
let psiLo = null
let psiHi = null
for (let psi = 0; psi <= 90; psi += 0.25) {
  const q = trySign(psi)
  if (!q || q.share === null) continue
  if (q.share <= P.kickBackAt) psiLo = psiLo ?? psi
  if (q.share >= P.kickBackAt) psiHi = psi
}
if (psiLo === null || psiHi === null) throw new Error('Off the sign he does not come back onto the right slingshot where the plan wants him')
const psiSign = root1((psi) => { const q = trySign(psi); return q && q.share !== null ? q.share - P.kickBackAt : 1 }, psiHi, psiLo)
const sg = trySign(psiSign)
if (angle(sg.r.v0, h2.n) > P.kickCone) throw new Error('The second bank lies too far off the slingshot\'s square')
legs.push({ t: tBank2, k: 'free', st: 'roll', p: h2.p, v: sg.r.v0, acc: [0, g], z: zStreet })
const tSign = tBank2 + sg.hit.T
name('signHit', tSign, 'blow', sg.hit.th.id)
legs.push({ t: tSign, k: 'free', st: 'roll', p: sg.hit.p, v: sg.vBack, acc: [0, g], z: zStreet })
const tKickBack = tSign + sg.home.T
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
const cross1 = crossWire(h2.p, sg.r.v0, sg.hit.T)
const cross2 = crossWire(sg.hit.p, sg.vBack, sg.home.T)
if (cross1) name('wireCross.1', tBank2 + cross1.t, 'cue', 'highway')
if (cross2) name('wireCross.2', tSign + cross2.t, 'cue', 'highway')
notes.push(['wire crossed on the way to the sign', cross1 ? [f3(cross1.at.way), 'balls from its foot, where it stands', f3(cross1.at.z), 'balls over the floor'] : 'not', 'and on the way back', cross2 ? [f3(cross2.at.way), f3(cross2.at.z)] : 'not'])
// way C: the firehouse answers the sign's fire with one steel ball down his own road; the slingshot kicks him back up at the sign into it, square; he gives it his speed and stands; the slope takes him down onto the dead flipper and along it to the lip; the click takes him
const mouthP = [(mouth.a[0] + mouth.b[0]) / 2, mouth.a[1] + R]
const tSteelOut = timeAt(frame(tSign) + P.steelAfter)
const u0 = [Math.cos(P.steelAim / deg) * P.steelSpeed, Math.sin(P.steelAim / deg) * P.steelSpeed]
const flown = (p, v, u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
const sped = (v, u) => [v[0], v[1] + g * u]
const steelRoad = S.fly(mouthP, u0, 2, tSteelOut, 3, null)
if (!steelRoad || steelRoad.th.id !== slR.id) throw new Error('The steel ball\'s road ends on ' + (steelRoad ? steelRoad.th.id : 'nothing'))
const K = sg.home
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
  return { th, v0, T, q, st, n, v: sped(v0, T), u: sped(u0, age + T), off: angle(dv, n), side: dv[0] * n[1] - dv[1] * n[0] }
}
let blow = null
for (let th = -180 - P.kickFan; th <= -180 + P.kickFan; th += 0.05) {
  const q = blowAt(th)
  if (q && (!blow || q.off < blow.off)) blow = q
}
if (!blow || blow.off > P.stopSquare) throw new Error('The steel ball does not meet him square')
if (angle(blow.v0, K.n) > P.kickCone) throw new Error('The kick back lies too far off the slingshot\'s square')
const hK = S.fly(K.p, blow.v0, 2, tKickBack, blow.T, K.th)
if (hK) throw new Error('On the way to the steel ball he strikes ' + hK.th.id)
legs.push({ t: tKickBack, k: 'free', st: 'roll', p: K.p, v: blow.v0, acc: [0, g], z: zStreet })
const tStop = tKickBack + blow.T
name('steelOut', tSteelOut, 'cue', P.signOn)
name('houseDoors', tSteelOut, 'cue', P.signOn)
name('steelHit', tStop, 'blow', 'steel')
name('heRolls', tStop, 'cue')
name('lampsOut', timeAt(frame(tStop) + P.lampsAfter), 'cue')
legs.push({ t: tStop, k: 'free', st: 'roll', p: blow.q, v: [0, 0], acc: [0, g], z: zStreet })
const home = roll(blow.st, mouthP, len(blow.v))
const vSteel = home.v0
const steelBack = S.fly(blow.st, vSteel, 2, tStop, home.T - 1 / (fps * 8), null)
if (steelBack) throw new Error('On its way back into the firehouse the steel ball meets ' + steelBack.th.id + ' at ' + steelBack.p.map(f3))
const tHome = tStop + home.T
name('steelHome', tHome, 'cue', P.signOn)
const steel = [{ id: 'steel', t0: tSteelOut, t1: tHome, legs: [{ t: tSteelOut, p: mouthP, v: u0, acc: [0, g] }, { t: tStop, p: blow.st, v: vSteel, acc: [0, g] }] }]
const tPlunk = tHome
const drop = S.fly(blow.q, [0, 1e-6], 2, tStop, 3, null)
if (!drop || drop.th.id !== flipS.id) throw new Error('Stopped, he drops onto ' + (drop ? drop.th.id : 'nothing'))
const tOn2 = tStop + drop.T
name('flipperOn', tOn2, 'blow', flipS.id)
const along2 = dot(drop.v, l0.e)
const way2 = (L.FLIP_REACH - P.clickShort - dot(sub(drop.p, flipS.pivot), l0.d)) / dot(l0.e, l0.d)
if (way2 <= 0) throw new Error('He drops beyond the place of the click')
legs.push({ t: tOn2, k: 'free', st: 'roll', p: drop.p, v: [l0.e[0] * along2, l0.e[1] * along2], acc: [l0.e[0] * g * l0.e[1], l0.e[1] * g * l0.e[1]], z: zStreet })
const tRoll2 = root1((u) => along2 * u + 0.5 * g * l0.e[1] * u * u - way2, 0, 3)
const tClick2 = tOn2 + tRoll2
const pClick2 = add(drop.p, l0.e, way2)
const nClick2 = frame(tClick2)
name('click2', tClick2, 'blow', flipS.id)
name('catchHeld', timeAt(nClick2 + P.catchAfter), 'cue', flipS.id)
name('doorLit', timeAt(nClick2 + P.doorLitAfter), 'cue')
const tWind = timeAt(nClick2 + P.windAfter)
const tClick3 = timeAt(nClick2 + P.click3After)
name('windUp', tWind, 'cue', flipS.id)
name('click3', tClick3, 'blow', flipS.id)
const swing = P.click3Swing / fps
tracks['flipper.' + flipS.index].push({ t: tClick2, a: [rest, (L.FLIP.up - rest) / snap] }, { t: tClick2 + snap, a: [L.FLIP.up] }, { t: tWind, a: [L.FLIP.up, P.windDown / (tClick3 - tWind)] }, { t: tClick3, a: [L.FLIP.up + P.windDown, -P.windDown / swing] }, { t: tClick3 + swing, a: [L.FLIP.up] })
const arm = sub(pClick2, flipS.pivot)
const th0 = Math.atan2(arm[1], arm[0])
const turn = (a) => th0 - (a - rest) / deg
legs.push({ t: tClick2, k: 'carry', st: 'held', c: flipS.pivot, r: len(arm), z: zStreet, th: [{ t: tClick2, a: [th0, -(L.FLIP.up - rest) / snap / deg] }, { t: tClick2 + snap, a: [turn(L.FLIP.up)] }, { t: tWind, a: [turn(L.FLIP.up), -P.windDown / (tClick3 - tWind) / deg] }] })
causes.push({ name: 'flipperCatch', t0: tClick2, t1: tClick2 + snap + 1 / fps })
const th3 = turn(L.FLIP.up + P.windDown)
const pClick3 = [flipS.pivot[0] + len(arm) * Math.cos(th3), flipS.pivot[1] + len(arm) * Math.sin(th3)]
const s5 = span5({ L, S, P, g, fps, R, legs, causes, notes, name, roll, frame, add, sub, len, unit, angle, root1, f3 }, { t: tClick3, p: pClick3, th: S.thing(2, flipS.id), n: lineAt(L.FLIP.up + P.windDown).n })
const tEnd = s5.tEnd
legs.push({ t: tEnd, k: 'hold', st: 'pipe', p: s5.pEnd })
let nearSteel = 9
for (let t = tSteelOut; t < tPlunk; t += 1 / (fps * 8)) {
  if (Math.abs(t - tStop) < 1 / (fps * 4)) continue
  const sl = steel[0].legs.reduce((a, q) => (q.t <= t ? q : a))
  const him = t < tKickBack ? flown(sg.hit.p, sg.vBack, t - tSign) : t < tStop ? flown(K.p, blow.v0, t - tKickBack) : flown(blow.q, [0, 0], t - tStop)
  if (t >= tSign) nearSteel = Math.min(nearSteel, len(sub(flown(sl.p, sl.v, t - sl.t), him)))
}
if (nearSteel < 2 * R - 1e-3) throw new Error('He and the steel ball lie in one another: ' + f3(nearSteel))
notes.push(['steel: leaves frames after signHit', P.steelAfter, 'its road ends on the slingshot at', steelRoad.p.map(f3), 'frames', f3(steelRoad.T * fps), 'kick back at degrees', f3(blow.th), 'off the slingshot square', f3(angle(blow.v0, K.n)), 'stop at', blow.q.map(f3), 'frames after the kick', f3(blow.T * fps), 'off square', f3(blow.off), 'his speed', f3(len(blow.v)), 'its speed', f3(len(blow.u)), 'nearest they come otherwise', f3(nearSteel)])
notes.push(['steel after: it flies back to the firehouse\'s mouth with his speed, frames', f3(home.T * fps), 'degrees between the push and its way home', f3(angle(vSteel, blow.n))])
notes.push(['drop: onto the flipper at', drop.p.map(f3), 'frames', f3(drop.T * fps), 'speed', f3(len(drop.v)), 'kept along it', f3(along2), 'balls from the pivot', f3(dot(sub(drop.p, flipS.pivot), l0.d)), 'rolled', f3(way2), 'frames', f3(tRoll2 * fps), 'click2 at', pClick2.map(f3), 'click3 at', pClick3.map(f3), 'flipper degrees', L.FLIP.up + P.windDown, 'seconds', f3(tClick3)])
const nBorder4 = nClick + P.s04After
if (nBorder4 > frame(tEnd)) throw new Error('The border of sequence 4 lies after the end of what exists')

notes.push(['kick: degrees from the table x', f3(aKick * deg), 'slingshot met at', hH.p.map(f3), 'frames after the kick', f3((tHazard - tKick3) * fps), 'degrees between his way and its square', f3(angle(hH.v, [-hH.n[0], -hH.n[1]])), 'he leaves it at degrees', f3(Math.atan2(vUp[1], vUp[0]) * deg)])
notes.push(['top wall met at', hW.p.map(f3), 'frames after the kick', f3((tWall - tKick3) * fps), 'flipper met at', hD.p.map(f3), 'frames after the kick', f3((tLand3 - tKick3) * fps), 'balls from the pivot', f3(dot(sub(hD.p, flipS.pivot), l0.d)), 'speed', f3(len(hD.v)), 'degrees between his way and its square', f3(angle(hD.v, [-hD.n[0], -hD.n[1]]))])
notes.push(['sag: seconds', f3(tSag), 'balls he sinks with it', f3(len(sub(pOn, add(hD.p, [l0.e[0] * along, l0.e[1] * along], tSag)))), 'speed kept along the flipper', f3(along), 'most the track parts from his middle, balls', sagSlip.toExponential(2), 'balls rolled to the click', f3(way), 'seconds', f3(tRoll), 'click at', pClick.map(f3)])
notes.push(['bat: he leaves at degrees', f3(Math.atan2((on4.v ?? rW.v0)[1], (on4.v ?? rW.v0)[0]) * deg), 'degrees off the hanging flipper square', f3(angle(on4.v ?? rW.v0, l1.n)), 'slingshot met at', on4.p.map(f3), 'frames after the click', f3((on4.t - tClick) * fps), 'kick degrees off its square', on4.n ? f3(angle(rW.v0, on4.n)) : 'none', 'frames to the wire\'s foot', f3(rW.T * fps), 'degrees the wire turns him', f3(angle(rW.v1, wireWay))])
notes.push(['wire: frames', f3(up4.T * fps), 'speed at its foot', f3(len(rW.v1)), 'at its top', f3(P.full * P.wireTop), 'coil: frames', f3(down4.T * fps), 'speed at its foot', f3(P.full * P.coilFoot), 'after the coil he first meets', hB.th.id, 'at', hB.p.map(f3), 'frames after', f3(hB.T * fps)])
notes.push(['held flipper as a ramp: floor met at', hB.p.map(f3), 'frames after coilOut', f3(hB.T * fps), 'on the flipper at', pRampOn.map(f3), 'balls from its pivot', f3(dot(sub(pRampOn, flipS.pivot), qR.d)), 'kink degrees', f3(angle(eF, qR.e)), 'frames on the floor', f3(onFloor.T * fps), 'on the flipper', f3(onRamp.T * fps), 'off at', pRampOff.map(f3), 'speed', f3(onRamp.v1), 'heading', f3(Math.atan2(qR.e[1], qR.e[0]) * deg)])
notes.push(['bank.1 at', h1.p.map(f3), 'frames after the tip', f3(h1.T * fps), 'in off its square', f3(angle(h1.v, [-h1.n[0], -h1.n[1]])), 'out off its square', f3(angle(r12.v0, h1.n)), 'bank.2 at', h2.p.map(f3), 'frames', f3(h2.T * fps), 'in off its square', f3(angle(h2.v, [-h2.n[0], -h2.n[1]])), 'out off its square', f3(angle(sg.r.v0, h2.n))])
notes.push(['sign: aim degrees round the corner', f3(psiSign), 'met at', sg.hit.p.map(f3), 'square', sg.hit.n.map(f3), 'frames from bank.2', f3(sg.hit.T * fps), 'speed in', f3(len(sg.hit.v)), 'out', f3(len(sg.vBack)), 'back on the slingshot at', sg.home.p.map(f3), 'frames', f3(sg.home.T * fps), 'speed', f3(len(sg.home.v))])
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
notes.push(['tip: degrees between his way and the square of the tip', f3(angle(W.r3.v, [-W.n[0], -W.n[1]])), 'speed in', f3(len(W.r3.v)), 'out', f3(len(W.vT)), 'tip square', W.n.map(f3)])
notes.push(['edge crossed at x', f3(W.cross), 'cup met at', r4.p.map(f3), 'speed', f3(len(r4.v)), 'cup square', unit(sub(r4.p, cupTo.c)).map(f3)])

const length = frame(tEnd)
const cuts = [['s01', 0, 'border'], ['shot1.2', frame(tRail + ride(launch, 0, cup[1] - L.TIER_Y[2], P.launchSpeed, P.launchSpeed, 0).T), 'cut'], ['shot1.3', frame(tOut), 'cut'], ['shot2.1', frame(tOffice), 'cut'], ['s02', frame(tOffice), 'border'], ['shot2.4', frame(tKick), 'cut'], ['shot2.5', frame(tEdge2), 'cue'], ['shot3.1', frame(tSlam) - P.slamAfter, 'cue'], ['s03', frame(tSlam) - P.slamAfter, 'border'], ['shot3.2', frame(tKick3), 'cut'], ['shot3.3', frame(tLand3), 'cue'], ['shot4.1', nBorder4, 'cut'], ['s04', nBorder4, 'border'], ['shot4.2', frame(tCoilIn), 'cut'], ['shot4.3', frame(tCoilOut), 'cut'], ['shot4.4', frame(tStop) - P.shot44Before, 'cut'], ['shot4.5', nClick2 + P.shot45After, 'cut'], ...s5.cuts]
const targets = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-targets.json', 'utf8'))
const built = [...names.map((e) => [e.name, frame(e.t)]), ...cuts.map(([n, f]) => [n, f])]
const early = built.find((b) => b[0] === P.builtBorder)[1] - P.builtUntil
const frames = Object.fromEntries([...built, ...Object.entries(targets).filter(([k, v]) => v.seq > P.builtSeq && !built.some((b) => b[0] === k)).map(([k, v]) => [k, v.v + early])].sort((a, b) => a[1] - b[1]))
const out = {
  about: P.about,
  state: P.state,
  frames,
  fps, length, slope: g, full: P.full, edge: P.edge,
  clock: clock.map((c) => ({ ...c, t: Math.round(c.t * 1e9) / 1e9 })),
  legs: legs.map((l) => JSON.parse(JSON.stringify(l, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)))),
  names: [...names.map((e) => ({ ...e, n: frame(e.t), t: Math.round(e.t * 1e6) / 1e6 })), ...cuts.map(([n, f, kind]) => ({ name: n, n: f, t: Math.round(timeAt(f) * 1e6) / 1e6, kind }))].sort((a, b) => a.n - b.n),
  tracks: JSON.parse(JSON.stringify(tracks, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))),
  steel: JSON.parse(JSON.stringify(steel, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))),
  causes: causes.map((c) => ({ name: c.name, n0: frame(c.t0), n1: until(c.t1), t0: Math.round(c.t0 * 1e6) / 1e6, t1: Math.round(c.t1 * 1e6) / 1e6 })),
  fire: [{ n: 0, state: 'none' }]
}
writeFileSync(root + '/src/scenes/pinball/take.json', JSON.stringify(out, null, 1) + '\n')
for (const n of notes) say(n.join(' '))
say('length', length)
for (const e of out.names) say(String(e.n).padStart(5), e.kind.padEnd(6), e.name)
await server.close()
