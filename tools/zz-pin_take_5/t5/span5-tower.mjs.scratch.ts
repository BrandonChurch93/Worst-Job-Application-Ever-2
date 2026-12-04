// SCRATCH, UNREAD (pin_take_5), imported by nothing. A trial that would replace pipeline/change002/pinball-take-span5.mjs (pin_take_5's; md5 fb759dd88e351479c45804f4e3680411).
// SPAN 5 OF THE PINBALL TAKE, THE WIN (ruling T60). Called by pipeline/change002/pinball-take.mjs with its own tools (H) and with click3 (at).
// The flight: the flipper bats him up the Street's road to the foot of the ramp in the Street's top wall; the ramp throws him; one flight over the
// Office and the dead Corporate flippers down onto HQ's revolving door. The tower: through the door and HQ's own doors, HQ's lift carries him up floor
// by floor to the roof. Found from the plan's numbers and the layout, nothing set.
import { readFileSync } from 'node:fs'

const plan = JSON.parse(readFileSync(new URL('../../src/scenes/pinball/take-plan-span5.json', import.meta.url), 'utf8'))
const Q = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, v.v]))

// His ride UP a rail from its last point to its first under the win's pull: each stretch a piece of s against time, his true speed falling by the rise.
const rideUp = (H, rail, v0, t0) => {
  const pts = rail.points
  const flat = []
  let far = 0
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); flat.push({ a: far, b: far + d, k: Math.hypot(d, pts[i][2] - pts[i - 1][2]) / d, rise: (pts[i - 1][2] - pts[i][2]) / Math.hypot(d, pts[i][2] - pts[i - 1][2]) }); far += d }
  const pieces = []
  let t = t0
  let v = v0
  for (const q of flat.reverse()) {
    const acc = -Q.winPull * q.rise
    const need = (q.b - q.a) * q.k
    const disc = v * v + 2 * acc * need
    if (disc <= 0) throw new Error('He does not reach the top of ' + rail.id)
    pieces.push({ t, a: [q.b, -v / q.k, (-0.5 * acc) / q.k] })
    const u = Math.abs(acc) < 1e-9 ? need / v : (-v + Math.sqrt(disc)) / acc
    t += u
    v = Math.sqrt(disc)
  }
  const top = flat[flat.length - 1]
  return { pieces, T: t - t0, v1: v, lift: Math.asin(top.rise) }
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
  const climb = rideUp(H, ramp, vFoot, tFoot)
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

  // 5.6 the tower (rulings T60 point 5, T66 a to c, T75 i): HQ has him. He runs in level to the lift's foot just behind the front glass; the lift takes him
  // and carries him up, each floor in the plan's frames, to the top of the house; the roof's burst follows as the seventh blow.
  const front = hq.box[1] + hq.box[3]
  const yFoot = front - R - Q.liftBehind
  const zRoof = zTop + hq.h
  const tLiftOn = tDoors + (yDoors - yFoot) / vIn
  legs.push({ t: tDoors, k: 'free', st: 'house', p: [pOut[0], yDoors], v: [0, -vIn], acc: [0, 0], z: zTop })
  const tRise = (Q.floors * Q.floorFrames) / fps
  const tRoof = tLiftOn + tRise
  const yTop = yFoot - Q.liftLean
  legs.push({ t: tLiftOn, k: 'free', st: 'house', p: [pOut[0], yFoot], v: [0, -Q.liftLean / tRise], acc: [0, 0], z: zTop, zy: [[yTop, zRoof], [yFoot, zTop]] })
  causes.push({ name: 'houseLift', t0: tDoors, t1: tRoof })
  for (let k = 1; k <= Q.floors; k++) name('window.' + k, tLiftOn + ((k - 0.5) * Q.floorFrames) / fps, 'cue', hq.id)
  name('windowFirst', tLiftOn + (0.5 * Q.floorFrames) / fps, 'cue', hq.id)
  name('windowsRoof', tRoof, 'blow', hq.id)
  const vLift = Math.hypot(Q.liftLean, hq.h) / tRise
  if (tRoof - tDoors > 1) throw new Error('HQ holds him ' + f3((tRoof - tDoors) * fps) + ' frames, longer than the one second a catch may take')


  // the border of the sequence lies on burstStreet (ruling T62 C1). From rampThrow to the roof there is at most ONE cut, on burstCorporate's own frame
  // (ruling T76 d); if the flight's view can arrive at the door with no cut, the plan's switch takes it out.
  const nStrike = frame(tStrike)
  const nCorp = frame(tThrow + uEdge)
  const cuts = [['s05', frame(tBurst), 'border'], ...(Q.cutOnCorporate ? [['shot5.4', nCorp, 'cut']] : [])]

  notes.push(['span 5, the bat: he leaves click3 at', at.p.map(f3), 'at degrees', f3(Math.atan2(r1.v0[1], r1.v0[0]) * (180 / Math.PI)), 'frames to the ramp\'s foot', f3(r1.T * fps), 'speed there', f3(vFoot), 'the ramp turns him, degrees', f3(turn)])
  notes.push(['span 5, the ramp: frames', f3(climb.T * fps), 'speed he brings to its lip', f3(climb.v1), 'speed he is thrown with', f3(vLip), 'degrees over the board', f3(climb.lift * (180 / Math.PI))])
  notes.push(['span 5, the flight: pull', Q.winPull, 'slope in the air', Q.winAirSlope, 'frames', f3(uDown * fps), 'balls high over the lip', f3((vz * vz) / (2 * Q.winPull)), 'of 10 at the top', f3(len([up[0] * vh, up[1] * vh + (Q.winAirSlope ? g : 0) * fl.tTop]) / tenth), 'over the floor, balls:', clear.map((c) => c[0] + ' ' + f3(c[1])).join(', ')])
  notes.push(['span 5, the door: he comes down', uAir !== null ? 'on the door from the air' : 'on ' + landed + ' at ' + pDown.map(f3) + ' and rolls ' + f3(rolled), 'hqStrike at', pStrike.map(f3), 'balls over the floor', f3(zStrike - zTop), 'of 10', f3(speedStrike / tenth), 'over the ground of 10', f3(len(vStrike) / tenth), 'degrees under level', f3(Math.atan2(-vzStrike, len(vStrike)) * (180 / Math.PI))])
  notes.push(['span 5, frames: burstCorporate', nCorp, 'the cut', Q.cutOnCorporate ? nCorp : 'none', 'hqStrike', nStrike, 'true frames from the edge to the strike', f3((tStrike - tThrow - uEdge) * fps)])
  notes.push(['span 5, the door: he pushes through its reach, balls', f3(through), 'in frames', Q.doorTurnFrames, 'at of 10', f3(vDoor / tenth), 'doorTorn', frame(tTorn), 'he meets HQ\'s doors at', f3(yDoors), 'frames after doorTorn', f3(uDoors * fps), 'hqDoorsIn', frame(tDoors), 'at of 10', f3(vIn / tenth)])
  notes.push(['span 5, the tower: the lift\'s foot at', f3(yFoot), 'frames from HQ\'s doors', f3((tLiftOn - tDoors) * fps), 'the lift of 10', f3(vLift / tenth), 'balls a second', f3(vLift), 'frames a floor', Q.floorFrames, 'window.1', frame(tLiftOn + (0.5 * Q.floorFrames) / fps), 'windowsRoof', frame(tRoof), 'frames from hqStrike to windowsRoof', f3((tRoof - tStrike) * fps), 'frames HQ holds him', f3((tRoof - tDoors) * fps)])
  return { tEnd: tRoof, pEnd: [pOut[0], yTop, zRoof], cuts, strike: { t: tStrike, p: [pStrike[0], pStrike[1], zStrike], v: [vStrike[0], vStrike[1], vzStrike] } }
}
