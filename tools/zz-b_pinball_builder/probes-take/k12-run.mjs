import { createServer } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'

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
legs.push({ t: tCup, k: 'hold', st: 'cup', p: [cup[0], cup[1], zStreet], off: [{ t: tCup, a: [0, 0, P.pull / (wait * wait)], w: [P.cupDip, P.cupDipFade, P.cupDipSwing, 0] }] })
tracks.plunger = [{ t: 0, a: [0] }, { t: tCup, a: [0, 0, 1 / (wait * wait)], w: [P.cupDip / P.pull, P.cupDipFade, P.cupDipSwing, 0] }]
P.lampSeconds.forEach((s, i) => name(['lampPlate', 'lampStreet', 'lampOffice', 'lampCorporate'][i], s, 'cue'))
name('ringStreet', P.lampSeconds[0] + P.ringStreetAfter / fps, 'cue', 'street.flipper.right')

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
const rC = roll(cur.p, front, P.full)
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
tracks['flipper.' + flipS.index] = [{ t: 0, a: [rest] }, { t: tLand3, a: cubic }, { t: tLand3 + tSag, a: [sagTo] }, { t: tClick, a: [sagTo, (L.FLIP.up - sagTo) / snap] }, { t: tClick + snap, a: [L.FLIP.up] }, { t: tClick + P.flipUp / fps, a: [L.FLIP.up, (rest - L.FLIP.up) / P.flipFall] }, { t: tClick + P.flipUp / fps + P.flipFall, a: [rest] }]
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
name('rampOn', tRampOn, 'cue', flipS.id)
const wayR = (L.FLIP_REACH - dot(sub(pRampOn, flipS.pivot), qR.d)) / dot(qR.e, qR.d)
const onRamp = slide(qR.e, onFloor.v1, wayR)
legs.push({ t: tRampOn, k: 'free', st: 'roll', p: pRampOn, v: [qR.e[0] * onFloor.v1, qR.e[1] * onFloor.v1], acc: onRamp.acc, z: zStreet })
const tRampOff = tRampOn + onRamp.T
const pRampOff = add(pRampOn, qR.e, wayR)
name('rampOff', tRampOff, 'cue', flipS.id)
name('pressOff', tRampOff + P.pressAfter / fps, 'cue', flipS.id)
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
name('houseDoors', tKickBack, 'cue', P.signOn)

const mouthP = [(mouth.a[0] + mouth.b[0]) / 2, mouth.a[1] + R]
const posAt = (p, v, t) => [p[0] + v[0] * t, p[1] + v[1] * t + 0.5 * g * t * t]
const velAt = (v, t) => [v[0], v[1] + g * t]
const steelLines = []
for (let phi = -10; phi <= 40; phi += 2.5) for (const sp of [6, 8, 10, 12, 14, 16, 20]) {
  const u0 = [Math.cos(phi / deg) * sp, Math.sin(phi / deg) * sp]
  const h = S.fly(mouthP, u0, 2, 0, 3, null)
  if (!h) continue
  const foot = hw.points[0]
  let nearFoot = 9
  for (let t = 0; t < h.T; t += 1 / 240) nearFoot = Math.min(nearFoot, len(sub(posAt(mouthP, u0, t), foot)))
  if (process.env.LINES) say('steel', phi, sp, h.th.id, h.p.map(f3).join(','), 'frames', f3(h.T * fps), 'nearest the wire foot', f3(nearFoot))
  if (h.th.id === flipS.id) steelLines.push({ phi, sp, u0, T: h.T, end: h.p, nearFoot })
}
say('steel lines onto the right flipper', steelLines.length)
const K = sg.home
const run = (line, th, T0, d, vk, log) => {
  let p = K.p, v = [Math.cos(th / deg) * vk, Math.sin(th / deg) * vk], t = 0, skip = K.th
  const hits = []
  const used = new Set()
  for (let step = 0; step < 8; step++) {
    const solid = S.fly(p, v, 2, tKickBack + t, 1.2, skip)
    const lim = solid ? solid.T : 1.2
    let best = null
    for (let i = 0; i < 3; i++) {
      if (used.has(i)) continue
      const ts = t - (T0 + i * d)
      const lo = Math.max(0, -ts), hi = Math.min(lim, line.T - ts)
      if (hi <= lo) continue
      const sp0 = posAt(mouthP, line.u0, ts + lo), sv0 = velAt(line.u0, ts + lo)
      const hp0 = posAt(p, v, lo), hv0 = velAt(v, lo)
      const dp = sub(hp0, sp0), dv = sub(hv0, sv0)
      const A = dot(dv, dv), B = 2 * dot(dp, dv), C = dot(dp, dp) - 4 * R * R
      if (C < 0) { if (!best || lo < best.T) best = { T: lo, i, bad: true }; continue }
      const D = B * B - 4 * A * C
      if (D < 0 || B >= 0) continue
      const tau = (-B - Math.sqrt(D)) / (2 * A)
      if (tau < 0 || lo + tau > hi) continue
      if (!best || lo + tau < best.T) best = { T: lo + tau, i }
    }
    if (best && best.bad) return { hits, fail: 'inside steel ' + best.i }
    if (best) {
      const hp = posAt(p, v, best.T), hv = velAt(v, best.T)
      const ts = t + best.T - (T0 + best.i * d)
      const sp1 = posAt(mouthP, line.u0, ts), sv = velAt(line.u0, ts)
      const n = unit(sub(hp, sp1))
      const rel = sub(hv, sv)
      const v2 = add(hv, n, -2 * dot(rel, n))
      hits.push({ i: best.i, t: t + best.T, p: hp, v0: hv, v1: v2, n, on: angle(rel, [-n[0], -n[1]]), sv })
      used.add(best.i)
      p = hp; v = v2; t += best.T; skip = null
      continue
    }
    if (!solid) return { hits, fail: 'nothing' }
    return { hits, end: solid, tEnd: t + solid.T, pFrom: p, vFrom: v, tFrom: t }
  }
  return { hits, fail: 'too many' }
}
let found = 0
const outRows = []
for (const line of steelLines) for (let th = -200; th <= -100; th += 4) for (let T0 = -6; T0 <= 14; T0 += 2) for (const d of [6, 8]) for (const vk of [0.7]) {
  const r = run(line, th, T0 / fps, d / fps, P.full * vk)
  if (r.hits.length !== 3 || r.fail) continue
  if (r.hits.map((h) => h.i).join('') !== '012') continue
  if (!r.end || r.end.th.id !== flipS.id) continue
  if (!(r.hits[0].v1[1] > 0 && r.hits[1].v1[1] > 0)) continue
  if (r.hits[2].on > 30) continue
  const spd = r.hits.map((h) => len(h.v1))
  if (Math.max(...spd) > P.full) continue
  found++
  outRows.push([line.phi, line.sp, th, T0, d, r.hits.map((h) => f3(h.t * fps) + '@' + h.p.map(f3).join(',') + ' on ' + f3(h.on) + ' v ' + f3(len(h.v0)) + '>' + f3(len(h.v1))).join(' | '), 'flipper', f3(r.tEnd * fps), r.end.p.map(f3).join(','), 'foot', f3(line.nearFoot)].join(' '))
}
say('found', found)
for (const r of outRows.slice(0, 60)) say(r)
process.exit(0)
const tEnd = tKickBack
legs.push({ t: tEnd, k: 'hold', st: 'end', p: [sg.home.p[0], sg.home.p[1], zStreet] })
const nBorder4 = nClick + P.s04After
if (nBorder4 > frame(tEnd)) throw new Error('The border of sequence 4 lies after the end of what exists')

notes.push(['kick: degrees from the table x', f3(aKick * deg), 'slingshot met at', hH.p.map(f3), 'frames after the kick', f3((tHazard - tKick3) * fps), 'degrees between his way and its square', f3(angle(hH.v, [-hH.n[0], -hH.n[1]])), 'he leaves it at degrees', f3(Math.atan2(vUp[1], vUp[0]) * deg)])
notes.push(['top wall met at', hW.p.map(f3), 'frames after the kick', f3((tWall - tKick3) * fps), 'flipper met at', hD.p.map(f3), 'frames after the kick', f3((tLand3 - tKick3) * fps), 'balls from the pivot', f3(dot(sub(hD.p, flipS.pivot), l0.d)), 'speed', f3(len(hD.v)), 'degrees between his way and its square', f3(angle(hD.v, [-hD.n[0], -hD.n[1]]))])
notes.push(['sag: seconds', f3(tSag), 'balls he sinks with it', f3(len(sub(pOn, add(hD.p, [l0.e[0] * along, l0.e[1] * along], tSag)))), 'speed kept along the flipper', f3(along), 'most the track parts from his middle, balls', sagSlip.toExponential(2), 'balls rolled to the click', f3(way), 'seconds', f3(tRoll), 'click at', pClick.map(f3)])
notes.push(['bat: he leaves at degrees', f3(Math.atan2((on4.v ?? rW.v0)[1], (on4.v ?? rW.v0)[0]) * deg), 'degrees off the hanging flipper square', f3(angle(on4.v ?? rW.v0, l1.n)), 'slingshot met at', on4.p.map(f3), 'frames after the click', f3((on4.t - tClick) * fps), 'kick degrees off its square', on4.n ? f3(angle(rW.v0, on4.n)) : 'none', 'frames to the wire\'s foot', f3(rW.T * fps), 'degrees the wire turns him', f3(angle(rW.v1, wireWay))])
notes.push(['wire: frames', f3(up4.T * fps), 'speed at its foot', f3(len(rW.v1)), 'at its top', f3(P.full * P.wireTop), 'coil: frames', f3(down4.T * fps), 'speed at its foot', f3(P.full * P.coilFoot), 'after the coil he first meets', hB.th.id, 'at', hB.p.map(f3), 'frames after', f3(hB.T * fps)])
notes.push(['ramp: floor met at', hB.p.map(f3), 'frames after coilOut', f3(hB.T * fps), 'on the flipper at', pRampOn.map(f3), 'balls from its pivot', f3(dot(sub(pRampOn, flipS.pivot), qR.d)), 'kink degrees', f3(angle(eF, qR.e)), 'frames on the floor', f3(onFloor.T * fps), 'on the flipper', f3(onRamp.T * fps), 'off at', pRampOff.map(f3), 'speed', f3(onRamp.v1), 'heading', f3(Math.atan2(qR.e[1], qR.e[0]) * deg)])
notes.push(['bank.1 at', h1.p.map(f3), 'frames after the tip', f3(h1.T * fps), 'in off its square', f3(angle(h1.v, [-h1.n[0], -h1.n[1]])), 'out off its square', f3(angle(r12.v0, h1.n)), 'bank.2 at', h2.p.map(f3), 'frames', f3(h2.T * fps), 'in off its square', f3(angle(h2.v, [-h2.n[0], -h2.n[1]])), 'out off its square', f3(angle(sg.r.v0, h2.n))])
notes.push(['sign: aim degrees round the corner', f3(psiSign), 'met at', sg.hit.p.map(f3), 'square', sg.hit.n.map(f3), 'frames from bank.2', f3(sg.hit.T * fps), 'speed in', f3(len(sg.hit.v)), 'out', f3(len(sg.vBack)), 'back on the slingshot at', sg.home.p.map(f3), 'frames', f3(sg.home.T * fps), 'speed', f3(len(sg.home.v))])
notes.push(['landing: he meets the cup this high over the Office floor', f3(hLand)])
notes.push(['notch between the low cup and', N.other.id, 'at', N.W.map(f3), 'he enters it at degrees', f3(s0)])
notes.push(['triple kick from', hU.p.map(f3), 'degrees off the cup\'s square', f3(angle(vK, hU.n)), 'tip met at', hT.p.map(f3), 'turned degrees', f3(angle(hT.v, vT2)), 'speed in', f3(len(hT.v)), 'out', f3(len(vT2))])
notes.push(['edge2 crossed at x', f3(pLip2[0]), 'lands on the Street at', pLand.map(f3), 'speed', f3(len(vLand))])
notes.push(['Street slingshot met at', hC.p.map(f3), 'degrees between his way and its square', f3(angle(hC.v, [-hC.n[0], -hC.n[1]])), 'crack leaves at degrees off the square', f3(angle(rC.v0, hC.n)), 'speed at the door', f3(len(rC.v1))])
notes.push(['wire crossed at x', f3(xAt(tWire)), 'balls from its foot', f3(xAt(tWire) - wire[0][0]), 'wire this high there', f3(((wire[1][2] - wire[0][2]) * (xAt(tWire) - wire[0][0])) / (wire[1][0] - wire[0][0]))])
notes.push(['slope', g], ['sling1 place along its face', f3(u1), W.A.map(f3)])
notes.push(['lane mouth turns him, degrees', f3(angle([end.dx, end.dy], W.r1.v0))])
notes.push(['sling1: he comes in at degrees to the face', f3(90 - angle(W.r1.v1, [-fL.n[0], -fL.n[1]])), 'kick leaves at degrees off the face square', f3(angle(W.r2.v0, fL.n))])
notes.push(['door: in at degrees', f3((W.thIn * deg) % 360), 'out at degrees', f3((W.thOut * deg) % 360), 'first rate balls a second', f3(W.w[0] * P.doorReach), 'last', f3(rates[2] * P.doorReach), 'speed into the wing', f3(len(W.r2.v1))])
notes.push(['tip: degrees between his way and the square of the tip', f3(angle(W.r3.v, [-W.n[0], -W.n[1]])), 'speed in', f3(len(W.r3.v)), 'out', f3(len(W.vT)), 'tip square', W.n.map(f3)])
notes.push(['edge crossed at x', f3(W.cross), 'cup met at', r4.p.map(f3), 'speed', f3(len(r4.v)), 'cup square', unit(sub(r4.p, cupTo.c)).map(f3)])

const length = frame(tEnd)
const cuts = [['s01', 0, 'border'], ['shot1.2', frame(tRail + ride(launch, 0, cup[1] - L.TIER_Y[2], P.launchSpeed, P.launchSpeed, 0).T), 'cut'], ['shot1.3', frame(tOut), 'cut'], ['shot2.1', frame(tOffice), 'cut'], ['s02', frame(tOffice), 'border'], ['shot2.4', frame(tKick), 'cut'], ['shot2.5', frame(tEdge2), 'cue'], ['shot3.1', frame(tSlam) - P.slamAfter, 'cue'], ['s03', frame(tSlam) - P.slamAfter, 'border'], ['shot3.2', frame(tKick3), 'cut'], ['shot3.3', frame(tLand3), 'cue'], ['shot4.1', nBorder4, 'cut'], ['s04', nBorder4, 'border'], ['shot4.2', frame(tCoilIn), 'cut'], ['shot4.3', frame(tCoilOut), 'cut']]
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
  causes: causes.map((c) => ({ name: c.name, n0: frame(c.t0), n1: until(c.t1), t0: Math.round(c.t0 * 1e6) / 1e6, t1: Math.round(c.t1 * 1e6) / 1e6 })),
  fire: [{ n: 0, state: 'none' }]
}
if (0) writeFileSync(root + '/src/scenes/pinball/take.json', JSON.stringify(out, null, 1) + '\n')
for (const n of notes) say(n.join(' '))
say('length', length)
for (const e of out.names) say(String(e.n).padStart(5), e.kind.padEnd(6), e.name)
await server.close()
