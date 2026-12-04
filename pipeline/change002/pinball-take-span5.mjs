// SPAN 5 OF THE PINBALL TAKE, THE WIN (ruling T60). Called by pipeline/change002/pinball-take.mjs with its own tools (H) and with click3 (at).
// The flight: the flipper bats him up the Street's road to the foot of the ramp in the Street's top wall; the ramp throws him; one flight over the
// Office and the dead Corporate flippers down onto HQ's revolving door. The tower: through the door and HQ's own doors, HQ's lift carries him up floor
// by floor to the roof. The way out: the roof's burst throws him through the top of HQ's front onto the carpet, he rolls through the gap of the dead
// Corporate flippers into Corporate's drain, and the cut finds him in the pipe. Found from the plan's numbers and the layout, nothing set.
import { readFileSync } from 'node:fs'

const plan = JSON.parse(readFileSync(new URL('../../src/scenes/pinball/take-plan-span5.json', import.meta.url), 'utf8'))
const Q = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, v.v]))

// His ride along a rail under the win's pull, UP it from its last point to its first or DOWN it from its first to its last: each stretch a piece of s
// against time, his true speed falling by the rise and growing by the fall. from and to: how far along the rail's plan the ride begins and ends (down only).
const rideRail = (H, rail, v0, t0, up, from = 0, to = Infinity) => {
  const pts = rail.points
  let flat = []
  let far = 0
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const d3 = Math.hypot(d, pts[i][2] - pts[i - 1][2]); flat.push({ a: far, b: far + d, k: d3 / d, rise: (pts[i - 1][2] - pts[i][2]) / d3 }); far += d }
  if (up) flat.reverse()
  else flat = flat.filter((q) => q.b > from + 1e-9 && q.a < to - 1e-9).map((q) => ({ ...q, a: Math.max(q.a, from), b: Math.min(q.b, to) }))
  const pieces = []
  let t = t0
  let v = v0
  for (const q of flat) {
    const acc = Q.winPull * q.rise * (up ? -1 : 1)
    const need = (q.b - q.a) * q.k
    const disc = v * v + 2 * acc * need
    if (disc <= 0) throw new Error('He does not reach the end of ' + rail.id)
    pieces.push({ t, a: up ? [q.b, -v / q.k, (-0.5 * acc) / q.k] : [q.a, v / q.k, (0.5 * acc) / q.k] })
    const u = Math.abs(acc) < 1e-9 ? need / v : (-v + Math.sqrt(disc)) / acc
    t += u
    v = Math.sqrt(disc)
  }
  const top = flat[flat.length - 1]
  return { pieces, T: t - t0, v1: v, lift: Math.asin(Math.abs(top.rise)), far }
}

// A thrown leg: from p (page) at height z with ground velocity v and upward speed vz, until he is at the height zEnd on the way down.
// His height is written against his place down the page in fine knots; the page's slope acts on him only if the plan says so.
const thrown = (H, t0, p, v, vz, z, zEnd) => {
  const G = Q.winPull
  const a = Q.winAirSlope ? H.g : 0
  const disc = vz * vz - 2 * G * (zEnd - z)
  if (disc < 0) throw new Error('Thrown, he does not rise to ' + zEnd)
  const T = (vz + Math.sqrt(disc)) / G
  const place = (u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * a * u * u]
  const high = (u) => z + vz * u - 0.5 * G * u * u
  const steps = Math.max(2, Math.ceil(T * H.fps * Q.zyKnots))
  const zy = []
  for (let i = 0; i <= steps; i++) { const u = (T * i) / steps; zy.push([place(u)[1], high(u)]) }
  if (zy[0][0] > zy[steps][0]) zy.reverse()
  for (let i = 1; i < zy.length; i++) if (zy[i][0] <= zy[i - 1][0]) throw new Error('A thrown leg turns back along the page; its height cannot be written against it')
  return { leg: { t: t0, k: 'free', st: 'air', p, v, acc: [0, a], z, zy }, T, place, high, tTop: vz / G, vEnd: [v[0], v[1] + a * T], vzEnd: vz - G * T }
}

export const span5 = (H, at) => {
  const { L, S, P, g, fps, R, legs, causes, notes, name, roll, frame, add, sub, len, unit, angle, root1, f3 } = H
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const zStreet = L.floorZ(2)
  const zOffice = L.floorZ(1)
  const zTop = L.floorZ(0)
  const tenth = P.full / 10

  // 5.1 click3: the flipper bats him up the Street's road to the ramp's foot
  const ramp = L.railOf(Q.rampRail)
  const rp = ramp.points
  const foot = [rp[rp.length - 1][0], rp[rp.length - 1][1]]
  const lip = [rp[0][0], rp[0][1]]
  const up = unit(sub(lip, foot))
  const r1 = roll(at.p, foot, P.full)
  if (at.n && angle(r1.v0, at.n) > P.kickCone) throw new Error('The bat to the ramp lies ' + f3(angle(r1.v0, at.n)) + ' degrees off the flipper\'s square')
  const hit1 = S.fly(at.p, r1.v0, 2, at.t, r1.T - 1 / (fps * 8), at.th ?? null)
  if (hit1) throw new Error('On the way to the ramp\'s foot he strikes ' + hit1.th.id + ' at ' + hit1.p.map(f3))
  const turn = angle(r1.v1, up)
  if (turn > Q.rampTurnMost) throw new Error('The ramp would turn him ' + f3(turn) + ' degrees')
  legs.push({ t: at.t, k: 'free', st: 'roll', p: at.p, v: r1.v0, acc: [0, g], z: zStreet })
  const tBurst = at.t + Q.burstStreetAfter / fps
  name('burstStreet', tBurst, 'cue')
  const tFoot = at.t + r1.T
  const vFoot = len(r1.v1)
  name('rampOn', tFoot, 'cue', ramp.id)

  // 5.2 the ramp carries him up and, snapping up under him at its lip, throws him at full speed (ruling T60 E); with the snap off it only carries him
  const climb = rideRail(H, ramp, vFoot, tFoot, true)
  legs.push({ t: tFoot, k: 'rail', st: 'rail', id: ramp.id, s: climb.pieces })
  const tThrow = tFoot + climb.T
  causes.push({ name: 'rampClimb', t0: tFoot, t1: tThrow })
  name('rampThrow', tThrow, 'blow', ramp.id)
  name('burstOffice', tThrow, 'cue')
  const vLip = Q.rampSnap ? P.full : climb.v1
  const vh = vLip * Math.cos(climb.lift)
  const vz = vLip * Math.sin(climb.lift)

  // 5.3 the one flight, over the Office and the dead Corporate flippers, down at HQ's door: he strikes the revolving door from the air, or lands and rolls into it
  const door = L.holdOf('corporate.revolving').c
  const fl = thrown(H, tThrow, lip, [up[0] * vh, up[1] * vh], vz, rp[0][2], zTop)
  const gapAir = (u) => len(sub(fl.place(u), door)) - P.doorReach
  let uAir = null
  for (let u = 0; u < fl.T; u += 1 / (fps * 16)) if (gapAir(Math.min(fl.T, u + 1 / (fps * 16))) <= 0) { uAir = root1(gapAir, u, Math.min(fl.T, u + 1 / (fps * 16))); break }
  const edge = L.TIER_Y[1]
  const uEdge = root1((u) => edge - fl.place(u)[1], 0, fl.T)
  const uDown = uAir ?? fl.T
  const pDown = fl.place(uDown)
  if (pDown[1] >= edge) throw new Error('He comes down short of Corporate, at ' + pDown.map(f3))
  legs.push(fl.leg)
  name('arcTop', tThrow + fl.tTop, 'cue')
  name('burstCorporate', tThrow + uEdge, 'cue')
  // what he passes over: the low cup on the middle line, the Office's top wall, the board's edge, the tips of the dead Corporate flippers
  const cupLow = L.table.bumpers.filter((b) => b.tier === 1 && Math.abs(b.c[0] - lip[0]) < b.r + R)
  const flips = L.table.flippers.filter((f) => f.tier === 0)
  const tipY = Math.max(...flips.map((f) => f.pivot[1] + L.FLIP_REACH * L.SIN25))
  const wallY = L.table.segs.find((s) => s.id === 'office.top').a[1]
  const over = []
  for (const b of cupLow) for (const y of [b.c[1] + b.r + R, b.c[1] - b.r - R]) over.push([b.id, y, zOffice])
  over.push(['office.top', wallY, zOffice], ['the board\'s edge', edge, zTop])
  if (pDown[1] < tipY - R) over.push(['corporate flipper tips', tipY - R, zTop])
  const clear = over.map(([id, y, floor]) => { const u = root1((x) => y - fl.place(x)[1], 0, fl.T); return [id, fl.high(u) - floor] })
  const low = clear.find((c) => c[1] < Q.overLeast)
  if (low) throw new Error('In the flight he passes only ' + f3(low[1]) + ' balls over the floor at ' + low[0])
  let tStrike, pStrike, vStrike, zStrike, vzStrike, rolled = 0, landed = 'none'
  if (uAir !== null) {
    // from the air
    tStrike = tThrow + uAir
    pStrike = pDown
    vStrike = [up[0] * vh, up[1] * vh + (Q.winAirSlope ? g : 0) * uAir]
    zStrike = fl.high(uAir)
    vzStrike = vz - Q.winPull * uAir
  } else {
    // a landing, then the roll up the carpet into the door
    const head = L.railOf('chute.corporate').points[0][1]
    if (pDown[1] > head - Q.landClear) throw new Error('He comes down on the head of Corporate\'s drain ramp, at ' + pDown.map(f3))
    const tLand = tThrow + fl.T
    const touch = S.fly(pDown, fl.vEnd, 0, tLand, 2 / (fps * 64), null)
    if (touch) throw new Error('He comes down on ' + touch.th.id + ' at ' + pDown.map(f3))
    const carpet = L.table.flats?.find((x) => /carpet/.test(x.id ?? ''))
    landed = carpet && carpet.box && pDown[1] <= carpet.box[1] + carpet.box[3] + R ? 'carpetLand' : 'corporateLand'
    name(landed, tLand, 'blow', landed === 'carpetLand' ? 'corporate.carpet' : 'corporate.floor')
    legs.push({ t: tLand, k: 'free', st: 'roll', p: pDown, v: fl.vEnd, acc: [0, g], z: zTop })
    const at2 = (u) => [pDown[0] + fl.vEnd[0] * u, pDown[1] + fl.vEnd[1] * u + 0.5 * g * u * u]
    const gapDoor = (u) => len(sub(at2(u), door)) - P.doorReach
    let uHi = 0
    while (gapDoor(uHi) > 0) { uHi += 1 / (fps * 16); if (uHi > 1.5) throw new Error('Landed, he does not come to the revolving door') }
    const uRoll = root1(gapDoor, uHi - 1 / (fps * 16), uHi)
    const hit4 = S.fly(pDown, fl.vEnd, 0, tLand, uRoll, null)
    if (hit4) throw new Error('On the way up to the door he strikes ' + hit4.th.id + ' at ' + hit4.p.map(f3))
    tStrike = tLand + uRoll
    pStrike = at2(uRoll)
    vStrike = [fl.vEnd[0], fl.vEnd[1] + g * uRoll]
    zStrike = zTop
    vzStrike = 0
    rolled = pDown[1] - pStrike[1]
    if (Q.rampSnap && rolled > Q.rollMost) throw new Error('He rolls ' + f3(rolled) + ' balls to the door')
  }
  name('hqStrike', tStrike, 'blow', 'corporate.revolving')
  const speedStrike = Math.hypot(len(vStrike), vzStrike)
  if (Q.rampSnap && speedStrike < Q.strikeLeast * tenth) throw new Error('He strikes the door at ' + f3(speedStrike / tenth) + ' of 10')

  // 5.4 the revolving door: it turns against him while he pushes through its reach, the frames the plan gives it; then it is torn off its post (doorTorn).
  // He sinks onto the carpet as he pushes through; with breakDoor off the door is not seen torn and this way cannot be shown.
  const way = unit(vStrike)
  if (Math.abs(way[0]) > 1e-6) throw new Error('The way through the door is laid for a line straight up the table; his line leans ' + f3(way[0]))
  const through = -2 * dot(sub(pStrike, door), way)
  if (!(through > 0)) throw new Error('He does not go through the door\'s reach')
  const pOut = add(pStrike, way, through)
  const tTorn = tStrike + Q.doorTurnFrames / fps
  const vDoor = through / (Q.doorTurnFrames / fps)
  if (vDoor > len(vStrike)) throw new Error('The door\'s reach is longer than he goes in its frames; it would not hold against him')
  legs.push({ t: tStrike, k: 'free', st: 'door', p: pStrike, v: [way[0] * vDoor, way[1] * vDoor], acc: [0, 0], z: zStrike, ...(zStrike > zTop + 1e-9 ? { zy: [[pOut[1], zTop], [pStrike[1], zStrike]] } : {}) })
  causes.push({ name: 'doorTurn', t0: tStrike, t1: tTorn })
  name('doorTorn', tTorn, 'blow', 'corporate.revolving')

  // 5.5 HQ's own doors: he rolls on up the carpet and meets them on the lobby's line (hqDoorsIn); they are blown inward and he does not slow at them
  const hq = L.table.models.find((m) => m.id === 'corporate.hq')
  const lobby = L.table.openings.find((o) => o.id === 'corporate.lobby')
  if (Math.abs(pOut[0] - (lobby.a[0] + lobby.b[0]) / 2) > Math.abs(lobby.a[0] - lobby.b[0]) / 2 - R) throw new Error('He does not meet HQ\'s doors within the lobby\'s opening')
  const yDoors = lobby.a[1] + R
  if (pOut[1] < yDoors) throw new Error('Out of the door\'s reach he is already past HQ\'s doors')
  const vOut = [way[0] * vDoor, way[1] * vDoor]
  const uDoors = pOut[1] - yDoors < 1e-9 ? 0 : root1((u) => pOut[1] + vOut[1] * u + 0.5 * g * u * u - yDoors, 0, (pOut[1] - yDoors) / (vDoor * 0.5))
  if (uDoors > 0) {
    const hit5 = S.fly(pOut, vOut, 0, tTorn, uDoors - 1 / (fps * 8), S.thing(0, 'corporate.revolving') ?? null)
    if (hit5 && hit5.th.id !== 'corporate.revolving' && hit5.th.id !== 'corporate.doors') throw new Error('Between the door and HQ\'s doors he strikes ' + hit5.th.id + ' at ' + hit5.p.map(f3))
    legs.push({ t: tTorn, k: 'free', st: 'roll', p: pOut, v: vOut, acc: [0, g], z: zTop })
  }
  const tDoors = tTorn + uDoors
  const vIn = -(vOut[1] + g * uDoors)
  name('hqDoorsIn', tDoors, 'cue', 'corporate.doors')

  // 5.6 the tower (rulings T60 point 5, T66 a to c, T75 i): HQ has him. He runs in level to the lift's foot just behind the front glass; the lift takes
  // him (window.1, the lobby) and carries him up through the lobby, as high as the model builds it, in one floor's frames; his top strikes into each of
  // the glass floors in turn (window.2 on), each floor in the plan's frames, and then the roof's slab from below (the last window).
  const front = hq.box[1] + hq.box[3]
  const yFoot = front - R - Q.liftBehind
  const zRoof = zTop + hq.h
  const tLiftOn = tDoors + (yDoors - yFoot) / vIn
  legs.push({ t: tDoors, k: 'free', st: 'house', p: [pOut[0], yDoors], v: [0, -vIn], acc: [0, 0], z: zTop })
  const zGlass = zTop + Q.lobbyHigh - 2 * R
  const zUnder = zRoof - Q.roofSlab - 2 * R
  const floorHigh = (zUnder - zGlass) / Q.glassFloors
  const dFloor = Q.floorFrames / fps
  const dLobby = Q.lobbyFrames / fps
  const tGlass = tLiftOn + dLobby
  const tSlab = tGlass + Q.glassFloors * dFloor
  const lean = Q.liftLean / (tSlab - tLiftOn)
  const yGlass = yFoot + lean * dLobby
  const yTop = yFoot + Q.liftLean
  if (yTop + R >= front) throw new Error('The lift\'s line leans him into HQ\'s front glass')
  legs.push({ t: tLiftOn, k: 'free', st: 'house', p: [pOut[0], yFoot], v: [0, lean], acc: [0, 0], z: zTop, zy: [[yFoot, zTop], [yGlass, zGlass]] })
  legs.push({ t: tGlass, k: 'free', st: 'house', p: [pOut[0], yGlass], v: [0, lean], acc: [0, 0], z: zGlass, zy: [[yGlass, zGlass], [yTop, zUnder]] })
  causes.push({ name: 'houseLift', t0: tDoors, t1: tSlab })
  name('window.1', tLiftOn, 'blow', hq.id)
  name('windowFirst', tLiftOn, 'cue', hq.id)
  for (let k = 1; k <= Q.glassFloors; k++) name('window.' + (k + 1), tGlass + (k - 1) * dFloor, 'blow', hq.id)
  name('window.' + (Q.glassFloors + 2), tSlab, 'blow', hq.id)
  const vLobby = (zGlass - zTop) / dLobby
  const vLift = floorHigh / dFloor
  // the slab turns him back: he falls from it, at the speed he struck it with, under the pull alone, for the plan's frames; then the roof bursts
  const back = thrown(H, tSlab, [pOut[0], yTop], [0, lean], -vLift * Q.roofBounce, zUnder, zUnder - vLift * Q.roofBounce * (Q.roofAfter / fps) - 0.5 * Q.winPull * (Q.roofAfter / fps) ** 2)
  legs.push(back.leg)
  const tRoof = tSlab + back.T
  const top5 = back.place(back.T)
  const zBurst = back.high(back.T)
  name('windowsRoof', tRoof, 'blow', hq.id)
  if (tRoof - tDoors > 1) throw new Error('HQ holds him ' + f3((tRoof - tDoors) * fps) + ' frames, longer than the one second a catch may take')

  // 5.7 the roof's burst throws him out at full speed through the top of HQ's front (ruling T75 h), straight down the table, at the one angle that sets
  // him down whole on the carpet, the plan's part of a ball above its foot; in the air nothing but the pull acts on him
  const carpet = L.table.flats.find((x) => x.id === 'corporate.carpet')
  const yLand = carpet.box[1] + carpet.box[3] - Q.landFoot
  const reach = (deg) => { const a = (deg * Math.PI) / 180; const vd = P.full * Math.sin(a); return (P.full * Math.cos(a) * (-vd + Math.sqrt(vd * vd + 2 * Q.winPull * (zBurst - zTop)))) / Q.winPull }
  if (reach(0) < yLand - top5[1] || reach(89) > yLand - top5[1]) throw new Error('No throw from under the roof at full speed comes down on the carpet')
  const dive = root1((d) => reach(d) - (yLand - top5[1]), 0, 89)
  const out5 = thrown(H, tRoof, top5, [0, P.full * Math.cos((dive * Math.PI) / 180)], -P.full * Math.sin((dive * Math.PI) / 180), zBurst, zTop)
  legs.push(out5.leg)
  const tLand = tRoof + out5.T
  const pLand = out5.place(out5.T)
  // where his centre goes through the front glass, for the panes that blow out with the burst
  const uGlass = root1((u) => front - out5.place(u)[1], 0, out5.T)
  const glass = { under: zRoof - (out5.high(uGlass) + R), across: pLand[0] - hq.box[0], frames: uGlass * fps }
  if (glass.under - R < Q.roofSlab) throw new Error('On his way out through HQ\'s front he strikes the roof')
  if (hq.h - glass.under - R < Q.lobbyHigh) throw new Error('On his way out through HQ\'s front he strikes the band over the doors, ' + f3(Q.lobbyHigh - (hq.h - glass.under - R)) + ' balls into it')
  name('winLand', tLand, 'blow', carpet.id)

  // 5.8 he keeps what he has along the ground and rolls down the carpet, through the gap of the dead Corporate flippers, into Corporate's drain (drainIn)
  const chute = L.railOf(Q.outRail)
  const head = [chute.points[0][0], chute.points[0][1]]
  if (Math.abs(head[0] - pLand[0]) > 1e-6) throw new Error('Corporate\'s drain does not lie on his line')
  const uGate = root1((u) => pLand[1] + out5.vEnd[1] * u + 0.5 * g * u * u - head[1], 0, (head[1] - pLand[1]) / out5.vEnd[1])
  const hit8 = S.fly(pLand, out5.vEnd, 0, tLand, uGate - 1 / (fps * 8), S.thing(0, 'corporate.revolving') ?? null)
  if (hit8 && !Q.outThrough.includes(hit8.th.id)) throw new Error('On the way down to Corporate\'s drain he strikes ' + hit8.th.id + ' at ' + hit8.p.map(f3))
  legs.push({ t: tLand, k: 'free', st: 'roll', p: pLand, v: out5.vEnd, acc: [0, g], z: zTop })
  const tGate = tLand + uGate
  const vGate = out5.vEnd[1] + g * uGate
  name('drainIn', tGate, 'blow', 'corporate.gate')

  // 5.9 down Corporate's drain; at its foot the cut (shot5.6) finds him in the pipe's cap (pipeIn), at the speed he has, and he rides the pipe to its
  // mouth (out). The 25.6 balls under the table between them get no frames (ruling T62 C6): the one leap of the take, across a cut.
  const down = rideRail(H, chute, vGate, tGate, false)
  legs.push({ t: tGate, k: 'rail', st: 'rail', id: chute.id, s: down.pieces })
  const tPipe = tGate + down.T
  const pipe = L.railOf(Q.pipeRail)
  let bend = 0
  for (let i = 1; i <= Q.pipeBend; i++) bend += Math.hypot(pipe.points[i][0] - pipe.points[i - 1][0], pipe.points[i][1] - pipe.points[i - 1][1])
  // found above the bend, going down the page as he went into the drain, so far above it that the pipe takes the plan's frames more than it would from
  // the bend itself (ruling T80 d); he slows as the pipe rises to the bend, so he is above the bend for fewer frames than that
  const whole = (from) => rideRail(H, pipe, down.v1, tPipe, false, from).T
  const more = (from) => whole(from) - whole(bend) - Q.pipeMore / fps
  if (more(0) < 0) throw new Error('The pipe above its bend is shorter than the plan\'s frames more')
  const cap = root1(more, 0, bend - 1e-6)
  // the take ends on the pipe's rail short of its end, he still going: the place that lies on the pixel where Thursday's film has him (ruling T91 C)
  const pp = pipe.points
  const last = pp[pp.length - 1]
  const prev = pp[pp.length - 2]
  const lastFlat = Math.hypot(last[0] - prev[0], last[1] - prev[1])
  if (Q.pipeEndBefore < 0 || Q.pipeEndBefore >= lastFlat) throw new Error('The take\'s end does not lie on the pipe\'s last stretch')
  const endAt = rideRail(H, pipe, down.v1, tPipe, false, 0).far - Q.pipeEndBefore
  const pEnd = [0, 1, 2].map((i) => last[i] + ((prev[i] - last[i]) * Q.pipeEndBefore) / lastFlat)
  const ride9 = rideRail(H, pipe, down.v1, tPipe, false, cap, endAt)
  const tBend = tPipe + rideRail(H, pipe, down.v1, tPipe, false, cap, bend).T
  legs.push({ t: tPipe, k: 'rail', st: 'pipe', id: pipe.id, s: ride9.pieces })
  name('pipeIn', tPipe, 'blow', pipe.id)
  const tOut = tPipe + ride9.T
  causes.push({ name: 'pipeClimb', t0: tPipe, t1: tOut })

  // the border of the sequence lies on burstStreet (ruling T62 C1). From rampThrow to the roof there is at most ONE cut, on burstCorporate's own frame
  // (ruling T76 d); if the flight's view can arrive at the door with no cut, the plan's switch takes it out.
  const nStrike = frame(tStrike)
  const nCorp = frame(tThrow + uEdge)
  const cuts = [['s05', frame(tBurst), 'border'], ...(Q.cutOnCorporate ? [['shot5.4', nCorp, 'cut']] : []), ['shot5.6', frame(tPipe), 'cut'], ['out', frame(tOut), 'border']]

  notes.push(['span 5, the bat: he leaves click3 at', at.p.map(f3), 'at degrees', f3(Math.atan2(r1.v0[1], r1.v0[0]) * (180 / Math.PI)), 'frames to the ramp\'s foot', f3(r1.T * fps), 'speed there', f3(vFoot), 'the ramp turns him, degrees', f3(turn)])
  notes.push(['span 5, the ramp: frames', f3(climb.T * fps), 'speed he brings to its lip', f3(climb.v1), 'speed he is thrown with', f3(vLip), 'degrees over the board', f3(climb.lift * (180 / Math.PI))])
  notes.push(['span 5, the flight: pull', Q.winPull, 'slope in the air', Q.winAirSlope, 'frames', f3(uDown * fps), 'balls high over the lip', f3((vz * vz) / (2 * Q.winPull)), 'of 10 at the top', f3(len([up[0] * vh, up[1] * vh + (Q.winAirSlope ? g : 0) * fl.tTop]) / tenth), 'over the floor, balls:', clear.map((c) => c[0] + ' ' + f3(c[1])).join(', ')])
  notes.push(['span 5, the door: he comes down', uAir !== null ? 'on the door from the air' : 'on ' + landed + ' at ' + pDown.map(f3) + ' and rolls ' + f3(rolled), 'hqStrike at', pStrike.map(f3), 'balls over the floor', f3(zStrike - zTop), 'of 10', f3(speedStrike / tenth), 'over the ground of 10', f3(len(vStrike) / tenth), 'degrees under level', f3(Math.atan2(-vzStrike, len(vStrike)) * (180 / Math.PI))])
  notes.push(['span 5, frames: burstCorporate', nCorp, 'the cut', Q.cutOnCorporate ? nCorp : 'none', 'hqStrike', nStrike, 'true frames from the edge to the strike', f3((tStrike - tThrow - uEdge) * fps)])
  notes.push(['span 5, the door: he pushes through its reach, balls', f3(through), 'in frames', Q.doorTurnFrames, 'at of 10', f3(vDoor / tenth), 'doorTorn', frame(tTorn), 'he meets HQ\'s doors at', f3(yDoors), 'frames after doorTorn', f3(uDoors * fps), 'hqDoorsIn', frame(tDoors), 'at of 10', f3(vIn / tenth)])
  notes.push(['span 5, the tower: the lift\'s foot at', f3(yFoot), 'frames from HQ\'s doors', f3((tLiftOn - tDoors) * fps), 'through the lobby of 10', f3(vLobby / tenth), 'through the glass floors of 10', f3(vLift / tenth), 'balls a second', f3(vLift), 'balls a glass floor', f3(floorHigh), 'frames a floor', Q.floorFrames, 'window.1', frame(tLiftOn), 'the roof\'s slab struck', frame(tSlab), 'falls back balls', f3(zUnder - zBurst), 'windowsRoof', frame(tRoof), 'frames from hqStrike to windowsRoof', f3((tRoof - tStrike) * fps), 'frames HQ holds him', f3((tRoof - tDoors) * fps)])
  notes.push(['span 5, the roof: thrown at of 10', 10, 'from balls under the roof (his top)', f3(zRoof - zBurst - 2 * R), 'degrees under level', f3(dive), 'frames in the air', f3(out5.T * fps), 'his centre goes through the front glass, balls under the roof', f3(glass.under), 'balls from HQ\'s left side', f3(glass.across), 'his foot over the band over the doors', f3(hq.h - glass.under - R - Q.lobbyHigh), 'frames after windowsRoof', f3(glass.frames), 'winLand', frame(tLand), 'at', pLand.map(f3), 'of 10 whole', f3(Math.hypot(out5.vEnd[1], out5.vzEnd) / tenth), 'of 10 along the ground', f3(out5.vEnd[1] / tenth)])
  notes.push(['span 5, the way out: frames down the carpet to the drain', f3(uGate * fps), 'drainIn', frame(tGate), 'of 10', f3(vGate / tenth), 'frames in the drain', f3(down.T * fps), 'pipeIn', frame(tPipe), 'of 10', f3(down.v1 / tenth), 'found balls above the pipe\'s bend', f3(bend - cap), 'takes the bend on', frame(tBend), 'frames after pipeIn', f3((tBend - tPipe) * fps), 'frames in the pipe', f3(ride9.T * fps), 'out', frame(tOut), 'of 10', f3(ride9.v1 / tenth), 'the take ends at', pEnd.map(f3), 'balls before the rail\'s end', Q.pipeEndBefore, 'frames from hqStrike to out', f3((tOut - tStrike) * fps)])
  return { tEnd: tOut, pEnd, cuts, strike: { t: tStrike, p: [pStrike[0], pStrike[1], zStrike], v: [vStrike[0], vStrike[1], vzStrike] }, roof: { t: tRoof, p: [top5[0], top5[1], zBurst] }, glass, bend: { t: tBend, from: bend - cap } }
}
