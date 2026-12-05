// SPAN 5 OF THE PINBALL TAKE, THE WIN (ruling T60). Called by pipeline/change002/pinball-take.mjs with its own tools (H) and with click3 (at).
// The flight: the flipper bats him up the Street's road to the foot of the ramp in the Street's top wall; the ramp throws him; one flight over the
// Office and the dead Corporate flippers down onto HQ's revolving door.
// THE FIRST PLAN (take-plan-span5.json): the tower: through the door and HQ's own doors, HQ's lift carries him up floor by floor to the roof. The way
// out: the roof's burst throws him through the top of HQ's front onto the carpet, he rolls through the gap of the dead Corporate flippers into
// Corporate's drain, and the cut finds him in the pipe.
// THE SECOND PLAN (take-plan-span5-sling.json, its switches hqSling and pipeGive on): the door does not let him through. Its wing takes him round the
// post and throws him back down the carpet, through the same gap, into Corporate's drain; he never goes into HQ, and the tower pays out behind him as
// cues with no ball in them. In the pipe the riser's lid is the tube's round wall, and the last bend's wall gives under his blow so that he comes to
// the take's end at the old film's pace. Found from the plan's numbers and the layout, nothing set.
// THE THIRD PLAN (take-plan-span5-backhand.json, the second with its switch hqBackhand on): before the sling the wing lets him go at the left Corporate
// slingshot, the slingshot kicks him back, the next wing meets him head on, and only then is he thrown down the carpet. The take stands a few frames on
// the strike and on the catch; those stands are the take's own clock's (the caller's stop), not a leg of his.
import { readFileSync } from 'node:fs'
import { bout, save } from './pinball-take-bout.mjs'
import { ending } from './pinball-take-end.mjs'
import { lap, doorEnd } from './pinball-take-door5.mjs'
import { plates } from './pinball-take-plates.mjs'
import { jar } from './pinball-take-jar.mjs'

// The plan's numbers: called as it always was the span reads its first plan and lays the first take's span bit for bit; called with a plan's file name
// as a third word it reads that plan (take-plan-span5-sling.json: the door's sling and the pipe's bend that gives, both behind that plan's switches).
const PLAN = 'take-plan-span5.json'
const read = (file) => Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../../src/scenes/pinball/' + file, import.meta.url), 'utf8'))).map(([k, v]) => [k, v.v]))
let Q = read(PLAN)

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

export const span5 = (H, at, planFile = PLAN) => {
  Q = read(planFile)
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
  // THE MOUTH'S LIP IS A BLOW (behind the plan's word rampBlow; ruling T131 gu 1): where the mouth turns him onto the ramp's line he strikes its lip
  // as he would a wall: the part of his pace along the ramp's line is kept, the part across it the lip takes; rampOn is then a blow with the
  // plan's stand on it, and the ramp carries him up with what is left, or the lay stops and says so. Off, rampOn is a cue and he keeps all.
  const kept = Q.rampBlow ? Math.cos((turn * Math.PI) / 180) : 1
  const vFoot = len(r1.v1) * kept
  name('rampOn', tFoot, Q.rampBlow ? 'blow' : 'cue', ramp.id)
  if (Q.rampBlow) {
    if (Q.rampStand) H.stop(tFoot, Q.rampStand)
    notes.push(['span 5, THE RAMP\'S MOUTH, a blow: he comes at of full', f3(len(r1.v1) / P.full), 'degrees off the ramp\'s line', f3(turn), 'keeps of his pace', f3(kept), 'goes up at of full', f3(vFoot / P.full), 'stands', Q.rampStand ?? 0])
  }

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


  // 5.4s THE SLING (behind the plan's switch hqSling; rulings T127 j and s): the revolving door does not let him through. Its wing takes him round the post and
  // throws him back down the carpet at Corporate's drain. He never goes into HQ; the tower's steps are names with no ball in them.
  let uGate, tGate, vGate, tRoof = null, top5 = null, zBurst = null, glass = null, slung = null
  const chute = L.railOf(Q.outRail)
  const head = [chute.points[0][0], chute.points[0][1]]
  if (Q.hqSling) {
    const r = len(sub(pStrike, door))
    const thIn = Math.atan2(pStrike[1] - door[1], pStrike[0] - door[0])
    const tan0 = [-Math.sin(thIn), Math.cos(thIn)]
    const own = dot(vStrike, tan0)
    const sense = Q.slingSense === 0 ? Math.sign(own) : Q.slingSense
    let vOut = Q.slingOut * P.full
    // where the last turn begins: at the strike, or (the backhand) where the next wing takes him
    let t0 = tStrike, th0 = thIn, z0 = Q.slingHigh ? zStrike : zTop, back = null, saved = null, end5 = null
    // where the wing lets him go: the one place on its circle from which, thrown along the circle at that speed, he rolls to the drain's head
    const shot = (d) => {
      const th = th0 + sense * d
      const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
      const v = [-Math.sin(th) * vOut * sense, Math.cos(th) * vOut * sense]
      if (v[1] <= 0) return { ok: false }
      const u = (-v[1] + Math.sqrt(v[1] * v[1] + 2 * g * (head[1] - X[1]))) / g
      return { ok: true, th, X, v, u, miss: X[0] + v[0] * u - head[0] }
    }
    // 5.4b THE BACKHAND (behind the plan's switch hqBackhand, on only in take-plan-span5-backhand.json; rulings T128 a and c): the wing that bats him lets
    // him go at the left Corporate slingshot (doorFling); the slingshot kicks him back at the door (slingBack) so that he meets the next wing head on,
    // against its turning (doorCatch); that wing takes him round and throws him down the carpet (doorSling, as in the sling). The two blows that stand
    // a moment (the strike and the catch) are handed to the take's own clock, H.stop, which stops the whole take on the touch.
    if (Q.hqBackhand) {
      const stop = (t, n) => { if (n > 0 && typeof H.stop === 'function') H.stop(t, n) }
      const deg = 180 / Math.PI
      const skipDoor = S.thing(0, 'corporate.revolving') ?? null
      const vS = Q.slingIn * P.full, vA = Q.backOut * P.full
      if (vS > vA + 1e-9) throw new Error('The backhand: the first wing would let him go slower than its blow leaves him')
      // the first wing: from the strike round to the place from which, let go along the circle, he strikes the slingshot's face the plan's frames after the strike
      const wayA = (d) => {
        const th = thIn + sense * d
        const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
        const v = [-Math.sin(th) * vA * sense, Math.cos(th) * vA * sense]
        const Tc = (2 * d * r) / (vS + vA)
        const h = S.fly(X, v, 0, tStrike + Tc, 1, skipDoor)
        return { d, th, X, v, Tc, h, ok: !!h && h.th.id === Q.backOn, T: h ? Tc + h.T : null }
      }
      const aim = Q.backSlingFrames / fps
      let dA = null, seen = []
      for (let d = 0.2; d < 2 * Math.PI; d += 0.005) {
        const a = wayA(d - 0.005), b = wayA(d)
        if (b.ok) seen.push(b.T * fps)
        if (a.ok && b.ok && (a.T - aim) * (b.T - aim) <= 0) { dA = root1((x) => wayA(x).T - aim, d - 0.005, d); break }
      }
      if (dA === null) throw new Error('The backhand: no place on the door\'s circle sends him onto ' + Q.backOn + ' ' + Q.backSlingFrames + ' frames after the strike; the clean places take ' + (seen.length ? f3(Math.min(...seen)) + ' to ' + f3(Math.max(...seen)) : 'no') + ' frames')
      const A = wayA(dA)
      if (!A.ok) throw new Error('The backhand: let go at ' + f3(A.th * deg) + ' degrees he meets ' + (A.h ? A.h.th.id : 'nothing'))
      const tA = tStrike + A.Tc, tB = tStrike + A.T
      const wS = (sense * vS) / r, wA = (sense * vA) / r
      stop(tStrike, Q.backStrikeStop)
      legs.push({ t: tStrike, k: 'carry', st: 'door', c: door, r, z: z0, th: [{ t: tStrike, a: [thIn, wS, (wA - wS) / (2 * A.Tc), 0] }] })
      causes.push({ name: 'doorFling', t0: tStrike, t1: tA })
      name('doorFling', tA, 'blow', 'corporate.revolving')
      legs.push({ t: tA, k: 'free', st: 'roll', p: A.X, v: A.v, acc: [0, g], z: zTop })
      // the slingshot's kick: off its square by the plan's degrees, at the plan's pace or at the pace that brings him to the door's circle on the plan's frame
      const F = A.h.p, nF = A.h.n
      if (Math.abs(Q.backOff) > P.kickCone) throw new Error('The backhand: the kick lies ' + Q.backOff + ' degrees off the slingshot\'s square')
      const aB = Math.atan2(nF[1], nF[0]) + Q.backOff / deg
      const wayB = (vB) => {
        const w = [Math.cos(aB) * vB, Math.sin(aB) * vB]
        const at2 = (u) => [F[0] + w[0] * u, F[1] + w[1] * u + 0.5 * g * u * u]
        const gap = (u) => len(sub(at2(u), door)) - r
        let u1 = 1 / (fps * 16)
        while (gap(u1) > 0) { u1 += 1 / (fps * 16); if (u1 > 1) return null }
        const T = root1(gap, u1 - 1 / (fps * 16), u1)
        return { vB, w, T, C: at2(T), vC: [w[0], w[1] + g * T] }
      }
      let B
      if (Q.backKick === null) {
        const miss = (v) => { const b = wayB(v); return b ? b.T - Q.backCatchFrames / fps : 1 }
        if (miss(P.full / 2) * miss(P.full) > 0) throw new Error('The backhand: kicked between half and full pace he is at the door after ' + f3(wayB(P.full).T * fps) + ' to ' + f3((wayB(P.full / 2)?.T ?? NaN) * fps) + ' frames, not ' + Q.backCatchFrames)
        B = wayB(root1(miss, P.full / 2, P.full))
      } else B = wayB(Q.backKick * P.full)
      if (!B) throw new Error('The backhand: kicked back he does not come to the door')
      const hitB = S.fly(F, B.w, 0, tB, B.T - 1 / (fps * 8), S.thing(0, Q.backOn) ?? null)
      if (hitB) throw new Error('The backhand: kicked back, on the way to the door he strikes ' + hitB.th.id + ' at ' + hitB.p.map(f3))
      const tC = tB + B.T
      const thC = Math.atan2(B.C[1] - door[1], B.C[0] - door[0])
      const against = -dot(unit(B.vC), [-Math.sin(thC) * sense, Math.cos(thC) * sense])
      if (against < Q.backHeadOn) throw new Error('The backhand: he meets the wing with only ' + f3(against) + ' of his way against its turning')
      name('slingBack', tB, 'blow', Q.backOn)
      legs.push({ t: tB, k: 'free', st: 'roll', p: F, v: B.w, acc: [0, g], z: zTop })
      name('doorCatch', tC, 'blow', 'corporate.revolving')
      stop(tC, Q.backCatchStop)
      t0 = tC
      th0 = thC
      z0 = zTop
      back = { fling: { t: tA, th: A.th, p: A.X, v: A.v }, sling: { t: tB, p: F, share: dot(sub(F, L.table.slings.find((x) => x.id === Q.backOn).a), unit(sub(L.table.slings.find((x) => x.id === Q.backOn).c, L.table.slings.find((x) => x.id === Q.backOn).a))) / len(sub(L.table.slings.find((x) => x.id === Q.backOn).c, L.table.slings.find((x) => x.id === Q.backOn).a)), v: B.w, pace: B.vB }, catch: { t: tC, th: thC, p: B.C, v: B.vC, against }, stops: [[tStrike, Q.backStrikeStop], [tC, Q.backCatchStop]], first: { t0: tStrike, t1: tA, c: door, r, th: [{ t: tStrike, a: [thIn, wS, (wA - wS) / (2 * A.Tc), 0] }], w0: wS, w1: wA, wingBehind: Math.asin(R / r) } }
      notes.push(['span 5, THE BACKHAND: let go at degrees', f3(A.th * deg), 'frames after the strike', f3(A.Tc * fps), 'at', f3(vA), 'onto', Q.backOn, 'part of its face', f3(back.sling.share), 'frames after the strike', f3(A.T * fps), 'kicked back degrees off its square', Q.backOff, 'at', f3(B.vB), 'parts of full', f3(B.vB / P.full), 'balls', f3(len(sub(B.C, F))), 'frames', f3(B.T * fps), 'meets the door\'s circle at degrees', f3(((thC * deg) + 360) % 360), 'part of his way against the turning', f3(against)])
      // 5.4e THE DOOR'S NEW END (behind the plan's switch hqDoor5, on only in take-plan-span5-door.json; rulings T131 em, et, gd, gh, ic, io): the door
      // does not let him go after the catch. Lap 1 (pinball-take-door5.mjs), then the laps other files fly, called here in the order of the plan's
      // list laps (each word a call imported above: plates, jar; each lays its own legs, names and stands and hands back its catch and its round),
      // then the saves, the gold blow on HQ's golden doors and the way out on the door's wing onto the end of the dead left flipper, all from the
      // plan named in door5Plan. The bout, the save and the last turn below are not laid. The floors' names are laid here and in that file, one on
      // each catch in rising order and the roof's on the gold blow, so the pay-out behind him is not named here.
      // The door's mark names are laid by this chain alone (ruling T131 iz 2): those of the plan's list lapMarks on the other files' catches here,
      // the saves' own in that file, all on the door.
      if (Q.hqDoor5) {
        const D = read(Q.door5Plan)
        if (D.firstFloor) name(D.firstFloor, tC, 'cue', D.floorsOn)
        const at5 = { c: door, r, sense, z: zTop, id: 'corporate.revolving', head, n: 1 }
        const one = lap(H, { ...at5, t: tC, th: thC, k: 2 }, D)
        back.bout = [...one.rounds]
        let cur = { t: one.t, th: one.th }
        const calls = { plates, jar }
        for (const [i, word] of (D.laps ?? []).entries()) {
          if (!calls[word]) throw new Error('The door\'s new end knows no lap by the word ' + word)
          const x = calls[word](H, { c: door, r, sense, z: zTop, id: 'corporate.revolving', t: cur.t, th: cur.th, k: 2 + back.bout.length, word: true }, Q)
          if (!x) throw new Error('The lap ' + word + ' was not laid')
          back.bout.push(x.round)
          if ((D.lapFloors ?? [])[i]) name(D.lapFloors[i], x.t, 'cue', D.floorsOn)
          if ((D.lapMarks ?? [])[i]) name(D.lapMarks[i], x.t, 'cue', 'corporate.revolving')
          cur = { t: x.t, th: x.th }
        }
        end5 = doorEnd(H, { ...at5, t: cur.t, th: cur.th, k: 2 + back.bout.length }, D)
        end5.drainStand = D.drainStand ?? 0
      }
      // 5.4c THE BOUT (behind the plan's switch hqBout, on only in take-plan-span5-bout.json; ruling T129 c): after the catch the door does not let him
      // go; the rounds of pinball-take-bout.mjs run from the catch and the last turn begins on the last round's catch
      if (Q.hqBout) {
        const o = bout(H, { t: tC, th: thC, c: door, r, sense, z: zTop, id: 'corporate.revolving', k: 2 }, Q)
        t0 = o.t
        th0 = o.th
        back.bout = o.rounds
      }
      // 5.4d THE SAVE (behind the plan's switch hqSave, on only in take-plan-span5-save.json; ruling T129 c part c): the door throws him at the drain, a
      // Corporate flipper wakes and bats him back at the door, the plan's times over; the last turn below is then the last throw, on which the flipper
      // falls dead and he passes its tip
      if (Q.hqSave) {
        saved = save(H, { t: t0, th: th0, c: door, r, sense, z: zTop, id: 'corporate.revolving', k: 2 + (back.bout ? back.bout.length : 0), head }, Q)
        t0 = saved.t
        th0 = saved.th
        back.save = { bats: saved.bats, track: saved.track, flipper: saved.flipper }
      }
    }
    if (end5) {
      // the door's new end has flown him down to the level of the drain's head; its one record is the door's last turn
      uGate = end5.drain.u
      tGate = end5.t
      vGate = end5.drain.v[1]
      name('drainIn', tGate, 'blow', 'corporate.gate')
      // a stand on that blow where the plan has one (its word drainStand): with it the pipe's mouth falls on a picture of the film
      if (end5.drainStand) H.stop(tGate, end5.drainStand)
      const first5 = end5.bats[0].flipper
      back.save = { bats: [], rows: end5.bats, tracks: end5.tracks, flipper: first5, track: end5.tracks[first5.index] }
      slung = { r, thIn, sense, own, tSling: end5.fling.t, vEnd: end5.drain.v, hit: 'nothing', beside: end5.drain.miss, turn: end5.turn, back, door5: { gold: end5.gold, take: end5.take, fling: end5.fling, thud: end5.thud, quarters: end5.quarters } }
      notes.push(['span 5, THE DOOR\'S NEW END: laps', back.bout.length, 'bats', end5.bats.length, 'the gold blow on frame', frame(end5.gold.t), 'the thud on', frame(end5.thud.t), 'drainIn', frame(tGate), 'balls beside the drain\'s head there', f3(end5.drain.miss), 'the door\'s one record runs frames', frame(end5.turn.t0), 'to', frame(end5.turn.t1), 'in pieces', end5.turn.th.length])
    } else {
    let dOut = null
    for (let d = 0.02; d < 2 * Math.PI; d += 0.01) { const a = shot(d - 0.01), b = shot(d); if (a.ok && b.ok && a.miss * b.miss <= 0) { dOut = root1((x) => shot(x).miss, d - 0.01, d); break } }
    if (dOut === null) throw new Error('No place on the door\'s circle throws him at Corporate\'s drain')
    let W = shot(dOut)
    const fin = saved ? ending(H, { c: door, r, sense, th0, head, z: zTop }, Q, P.endPlan) : null
    if (fin) { dOut = fin.d; W = fin.W; vOut = fin.vOut }
    // the turn: his pace along the circle rises evenly from what the wing's blow leaves him to the throw's speed
    const turnFrames = saved ? Q.saveLastFrames : back ? Q.backFrames : Q.slingFrames, turnIn = back ? Q.backIn : Q.slingIn
    let T, vIn
    if (turnFrames !== null) { T = turnFrames / fps; vIn = (2 * dOut * r) / T - vOut } else { vIn = turnIn === 'own' ? Math.abs(own) : turnIn * P.full; T = (2 * dOut * r) / (vIn + vOut) }
    if (vIn < 0) throw new Error('The turn\'s frames are more than the way round takes from a stand')
    if (vIn > vOut + 1e-9) throw new Error('Round the post in ' + f3(T * fps) + ' frames he would start at ' + f3(vIn) + ' and be thrown slower, at ' + f3(vOut))
    const w0 = (sense * vIn) / r, w1 = (sense * vOut) / r
    if (back && vIn < P.full / 2 - 1e-9) throw new Error('The backhand: the wing\'s blow would leave him at ' + f3(vIn / P.full) + ' of full')
    legs.push({ t: t0, k: 'carry', st: 'door', c: door, r, z: z0, th: [{ t: t0, a: [th0, w0, (w1 - w0) / (2 * T), 0] }] })
    const tSling = t0 + T
    // with the save on, the last throw carries the save's own name and is a cue as its other throws are; else it is doorSling as it always was
    const thrown5 = saved ? saved.lastName : 'doorSling'
    causes.push({ name: thrown5, t0, t1: tSling })
    name(thrown5, tSling, saved ? 'cue' : 'blow', 'corporate.revolving')
    if (saved) back.save.end = saved.end(tSling, W)
    const hit8 = S.fly(W.X, W.v, 0, tSling, W.u - 1 / (fps * 8), S.thing(0, 'corporate.revolving') ?? null)
    if (hit8 && !Q.outThrough.includes(hit8.th.id)) throw new Error('Slung, on the way down to Corporate\'s drain he strikes ' + hit8.th.id + ' at ' + hit8.p.map(f3) + ' frames after the throw ' + f3((hit8.t - tSling) * fps))
    legs.push({ t: tSling, k: 'free', st: 'roll', p: W.X, v: W.v, acc: [0, g], z: zTop })
    const laid = fin ? fin.lay(tSling) : null
    uGate = laid ? laid.u : W.u
    tGate = tSling + uGate
    const vEnd = laid ? laid.v : [W.v[0], W.v[1] + g * W.u]
    vGate = vEnd[1]
    name('drainIn', tGate, 'blow', 'corporate.gate')
    // the tower pays out behind him: its steps and the roof's burst are names on HQ, no ball in them
    const hqId = L.table.models.find((m) => m.id === 'corporate.hq').id
    const t1 = (back && Q.payFromCatch ? t0 : tStrike) + Q.payAfter / fps
    const steps = Q.glassFloors + 2
    for (let k = 1; k <= steps; k++) name('window.' + k, t1 + ((k - 1) * Q.payEvery) / fps, 'cue', hqId)
    name('windowFirst', t1, 'cue', hqId)
    const tPay = t1 + ((steps - 1) * Q.payEvery + Q.payRoofAfter) / fps
    name('windowsRoof', tPay, 'cue', hqId)
    // for the door's own turning track (the take's generator lays it): his angle round the post through the turn, as the carried leg has it
    slung = { r, thIn, sense, own, dOut, W, T, vIn, vOut, tSling, tPay, vEnd, hit: hit8 ? hit8.th.id : 'nothing', turn: { t0, t1: tSling, c: door, r, th: [{ t: t0, a: [th0, w0, (w1 - w0) / (2 * T), 0] }], w0, w1, wingBehind: Math.asin(R / r) }, ...(back ? { back } : {}) }
    notes.push(['span 5, THE SLING: balls from the post', f3(r), 'he strikes at degrees round it', f3(thIn * 180 / Math.PI), 'his own pace along the circle', f3(own), 'sense', sense, 'degrees round', f3(dOut * 180 / Math.PI), 'balls round', f3(dOut * r), 'frames', f3(T * fps), 'pace at the start', f3(vIn), 'of full', f3(vIn / P.full), 'at the throw', f3(vOut), 'thrown at', W.X.map(f3), 'way', W.v.map(f3), 'degrees off straight down', f3(Math.atan2(W.v[0], W.v[1]) * 180 / Math.PI), 'doorSling', frame(tSling), 'at frames', f3(tSling * fps), 'frames to the gate', f3(W.u * fps), 'drainIn', frame(tGate), 'at frames', f3(tGate * fps), 'pace at the gate', f3(len(vEnd)), 'down the page', f3(vEnd[1]), 'he passes', slung.hit, 'frames from hqStrike to drainIn', f3((tGate - tStrike) * fps), 'window.1', frame(t1), 'windowsRoof', frame(tPay)])
    }
  } else {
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
  tRoof = tSlab + back.T
  top5 = back.place(back.T)
  zBurst = back.high(back.T)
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
  glass = { under: zRoof - (out5.high(uGlass) + R), across: pLand[0] - hq.box[0], frames: uGlass * fps }
  if (glass.under - R < Q.roofSlab) throw new Error('On his way out through HQ\'s front he strikes the roof')
  if (hq.h - glass.under - R < Q.lobbyHigh) throw new Error('On his way out through HQ\'s front he strikes the band over the doors, ' + f3(Q.lobbyHigh - (hq.h - glass.under - R)) + ' balls into it')
  name('winLand', tLand, 'blow', carpet.id)

  // 5.8 he keeps what he has along the ground and rolls down the carpet, through the gap of the dead Corporate flippers, into Corporate's drain (drainIn)
  if (Math.abs(head[0] - pLand[0]) > 1e-6) throw new Error('Corporate\'s drain does not lie on his line')
  uGate = root1((u) => pLand[1] + out5.vEnd[1] * u + 0.5 * g * u * u - head[1], 0, (head[1] - pLand[1]) / out5.vEnd[1])
  const hit8 = S.fly(pLand, out5.vEnd, 0, tLand, uGate - 1 / (fps * 8), S.thing(0, 'corporate.revolving') ?? null)
  if (hit8 && !Q.outThrough.includes(hit8.th.id)) throw new Error('On the way down to Corporate\'s drain he strikes ' + hit8.th.id + ' at ' + hit8.p.map(f3))
  legs.push({ t: tLand, k: 'free', st: 'roll', p: pLand, v: out5.vEnd, acc: [0, g], z: zTop })
  tGate = tLand + uGate
  vGate = out5.vEnd[1] + g * uGate
  name('drainIn', tGate, 'blow', 'corporate.gate')

  notes.push(['span 5, the door: he pushes through its reach, balls', f3(through), 'in frames', Q.doorTurnFrames, 'at of 10', f3(vDoor / tenth), 'doorTorn', frame(tTorn), 'he meets HQ\'s doors at', f3(yDoors), 'frames after doorTorn', f3(uDoors * fps), 'hqDoorsIn', frame(tDoors), 'at of 10', f3(vIn / tenth)])
  notes.push(['span 5, the tower: the lift\'s foot at', f3(yFoot), 'frames from HQ\'s doors', f3((tLiftOn - tDoors) * fps), 'through the lobby of 10', f3(vLobby / tenth), 'through the glass floors of 10', f3(vLift / tenth), 'balls a second', f3(vLift), 'balls a glass floor', f3(floorHigh), 'frames a floor', Q.floorFrames, 'window.1', frame(tLiftOn), 'the roof\'s slab struck', frame(tSlab), 'falls back balls', f3(zUnder - zBurst), 'windowsRoof', frame(tRoof), 'frames from hqStrike to windowsRoof', f3((tRoof - tStrike) * fps), 'frames HQ holds him', f3((tRoof - tDoors) * fps)])
  notes.push(['span 5, the roof: thrown at of 10', 10, 'from balls under the roof (his top)', f3(zRoof - zBurst - 2 * R), 'degrees under level', f3(dive), 'frames in the air', f3(out5.T * fps), 'his centre goes through the front glass, balls under the roof', f3(glass.under), 'balls from HQ\'s left side', f3(glass.across), 'his foot over the band over the doors', f3(hq.h - glass.under - R - Q.lobbyHigh), 'frames after windowsRoof', f3(glass.frames), 'winLand', frame(tLand), 'at', pLand.map(f3), 'of 10 whole', f3(Math.hypot(out5.vEnd[1], out5.vzEnd) / tenth), 'of 10 along the ground', f3(out5.vEnd[1] / tenth)])
  }
  // 5.9 down Corporate's drain; at its foot the cut (shot5.6) finds him in the pipe's riser (pipeIn), at the speed he has; he strikes the riser's lid
  // (pipeTurn1), runs the level tube, strikes the last bend's wall (pipeTurn2) and rides down the outlet to the take's end (out), at Thursday's pace
  // (ruling T106). The 25.6 balls under the table between drain and riser get no frames (ruling T62 C6): the one leap of the take, across a cut.
  const down = rideRail(H, chute, vGate, tGate, false)
  legs.push({ t: tGate, k: 'rail', st: 'rail', id: chute.id, s: down.pieces })
  const tPipe = tGate + down.T
  // THE PIPE (ruling T106): he rides the MIDDLE LINE OF THE DRAWN TUBE, as the page's own code lays it (src/table/real/frame/loader.ts, `line` and
  // `drainWay`: the rail's places from the riser's top on, lifted so that the tube lies on the page, the last bend rounded in chords), not the bare
  // rail under the page. Heights here are the floor under him (his middle half a ball higher), as everywhere in the take. Under the riser's top he
  // comes up the rail's own riser, under the page.
  const bare = L.railOf(Q.pipeRail).points
  const iR = Q.pipeBend
  if (bare.length !== iR + 3) throw new Error('The pipe\'s rail is not a riser, one level run, one bend and the outlet')
  if (Q.tubeChords < 2 || Q.tubeChords % 2 !== 0) throw new Error('The bend\'s chords are not an even number: its blow has no middle')
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  const mix3 = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k)
  const pR = [bare[iR][0], bare[iR][1], Q.tubeFloor]
  const pB = [bare[iR + 1][0], bare[iR + 1][1], Q.tubeFloor]
  const pO = bare[iR + 2]
  const round = Math.min(Q.tubeBend, d3(pR, pB) * 0.45, d3(pB, pO) * 0.45)
  const c0 = mix3(pB, pR, round / d3(pR, pB))
  const c1 = mix3(pB, pO, round / d3(pB, pO))
  const line = [...bare.slice(0, iR), pR]
  const iBend0 = line.length
  for (let k = 0; k <= Q.tubeChords; k++) { const u = k / Q.tubeChords; line.push([0, 1, 2].map((i) => c0[i] * (1 - u) * (1 - u) + pB[i] * 2 * u * (1 - u) + c1[i] * u * u)) }
  // the bend's blow lies at the bend's middle; a plan may name another of the bend's drawn points for it (pipeBlowChord, counted from the bend's
  // first: the same wall, struck further round)
  const chord2 = Q.pipeBlowChord === undefined ? Q.tubeChords / 2 : Q.pipeBlowChord
  if (!Number.isInteger(chord2) || chord2 < 1 || chord2 > Q.tubeChords) throw new Error('The bend\'s blow does not lie on a drawn point of the bend')
  const iBlow2 = iBend0 + chord2
  line.push(pO)
  const along = [0]
  for (let i = 1; i < line.length; i++) along.push(along[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const far = along[along.length - 1]
  const bend = along[iR]
  const dir3 = (i) => { const d = d3(line[i + 1], line[i]); return [0, 1, 2].map((k) => (line[i + 1][k] - line[i][k]) / d) }
  const between = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
  // THE PACE (ruling T106 b, g): he goes in at the drain's full pace and loses speed only at the pipe's two turns, each a blow on the turn's outer
  // wall, so that he comes to Thursday's pace inside the pipe by causes seen; between the turns he does not slow.
  // A blow on the outer wall of a turn: the wall stands at half the turn; he keeps what he has along it and gets back the plan's part of what he
  // brings into it.
  const keeps = (turn) => Math.hypot(Math.cos(turn / 2), Q.pipeTurnBounce * Math.sin(turn / 2))
  const turn1 = between(dir3(iR - 1), dir3(iR))
  const turn2 = between(dir3(iBend0 - 1), dir3(line.length - 2))
  // At the riser's top the wall he strikes is the riser's lid, level over him: it takes his rise, he keeps what he has along the page (and the plan's
  // part of his rise), and the tube's round wall turns that into the level run.
  const level = Math.hypot(line[iR][0] - line[iR - 1][0], line[iR][1] - line[iR - 1][1]) / d3(line[iR], line[iR - 1])
  // THE BEND THAT GIVES (behind the plan's switch pipeGive; rulings T127 aa and hh): the lid is read as the tube's round wall at half the turn, and the last bend's wall GIVES under
  // his blow: it takes what it must so that he comes to the take's end at the join's pace (found below, nothing set).
  const keep1 = Q.pipeLid && !Q.pipeGive ? Math.hypot(level, Q.pipeTurnBounce * Math.sqrt(1 - level * level)) : keeps(turn1)
  const blowsAt = [[iR, keep1], [iBlow2, keeps(turn2)]]
  // the plan's frames more; with the bend that gives the plan may hold the word 'even' in their place: then they are found here, near pipeGiveNear,
  // so that the take's end falls pipeEvenShort of a frame before an even frame of the take's own clock
  let pipeMore = Q.pipeGive ? Q.pipeGiveMore : Q.pipeMore
  // his ride down the line from `from` to `to` (balls along its plan): each straight piece a leg of its own, his speed falling by the rise and growing
  // by the fall (the pull of the win's thrown legs, as on every rail), and falling at each turn's blow
  const rideLine = (v0, t0, from, to) => {
    const out = []
    const hits = []
    let t = t0
    let v = v0
    for (let i = 1; i < line.length; i++) {
      const hit = blowsAt.find((b) => b[0] === i - 1)
      if (hit && along[i - 1] > from - 1e-9 && along[i - 1] < to - 1e-9) { hits.push({ t, v0: v, v1: v * hit[1], p: line[i - 1] }); v *= hit[1] }
      const a = Math.max(along[i - 1], from)
      const b = Math.min(along[i], to)
      if (b <= a + 1e-9) continue
      const d = along[i] - along[i - 1]
      const k = d3(line[i], line[i - 1]) / d
      const acc = (Q.winPull * (line[i - 1][2] - line[i][2])) / (d * k)
      const need = (b - a) * k
      const disc = v * v + 2 * acc * need
      if (disc <= 0) throw new Error('He does not reach the end of the pipe')
      const u = Math.abs(acc) < 1e-9 ? need / v : (-v + Math.sqrt(disc)) / acc
      const e = [(line[i][0] - line[i - 1][0]) / d, (line[i][1] - line[i - 1][1]) / d]
      const p = [line[i - 1][0] + e[0] * (a - along[i - 1]), line[i - 1][1] + e[1] * (a - along[i - 1])]
      out.push({ t, k: 'free', st: 'pipe', p, v: [(e[0] * v) / k, (e[1] * v) / k], acc: [(e[0] * acc) / k, (e[1] * acc) / k], z: line[i - 1][2], zy: [[line[i - 1][1], line[i - 1][2]], [line[i][1], line[i][2]]] })
      t += u
      v = Math.sqrt(disc)
    }
    return { legs: out, T: t - t0, v1: v, hits }
  }
  // the take ends on the tube's last stretch short of its end, he still going: THURSDAY'S OWN PLACE of its first played frame (ruling T106 a)
  const lastFlat = far - along[along.length - 2]
  notes.push(['span 5, PIPE LINE: points', line.map((q, i) => i + ': ' + q.map(f3).join(',') + ' along ' + f3(along[i])).join(' | '), 'iR', iR, 'iBend0', iBend0, 'iBlow2', iBlow2, 'level', f3(level), 'turn1', f3(turn1 * 180 / Math.PI), 'turn2', f3(turn2 * 180 / Math.PI)])
  if (Q.pipeEndBefore < 0 || Q.pipeEndBefore >= lastFlat) throw new Error('The take\'s end does not lie on the pipe\'s last stretch')
  const endAt = far - Q.pipeEndBefore
  const last = line[line.length - 1]
  const prev = line[line.length - 2]
  const pEnd = [0, 1, 2].map((i) => last[i] + ((prev[i] - last[i]) * Q.pipeEndBefore) / lastFlat)
  // found in the riser, going down the page as he went into the drain, so far under its top that the pipe takes the plan's frames more than it would
  // from the riser's top itself (ruling T80 d)
  const whole = (from) => rideLine(down.v1, tPipe, from, endAt).T
  const more = (from) => whole(from) - whole(bend) - pipeMore / fps
  const pipeAt = (frames) => {
    pipeMore = frames
    blowsAt[1][1] = keeps(turn2)
    if (Q.pipeGive) {
      const short = (k) => { blowsAt[1][1] = k; if (more(0) < 0) throw new Error('The pipe under its riser\'s top is shorter than the plan\'s frames more'); return rideLine(down.v1, tPipe, root1(more, 0, bend - 1e-6), endAt).v1 - Q.joinPace }
      const drawn = keeps(turn2)
      if (short(drawn) <= 0) throw new Error('The bend\'s wall as drawn already leaves him at or under the join\'s pace; it has nothing to give')
      if (short(Q.giveLeast) >= 0) throw new Error('Even keeping only ' + Q.giveLeast + ' of his pace at the bend he comes to the join too fast')
      blowsAt[1][1] = root1(short, Q.giveLeast, drawn)
    }
    if (more(0) < 0) throw new Error('The pipe under its riser\'s top is shorter than the plan\'s frames more')
    const cap = root1(more, 0, bend - 1e-6)
    return { cap, ride9: rideLine(down.v1, tPipe, cap, endAt) }
  }
  if (pipeMore === 'even') {
    if (!Q.pipeGive) throw new Error('The word even for the pipe\'s frames more is read only with the bend that gives')
    // where the take's own clock has a moment after its last stand, in frames (the clock runs true from there on)
    const filmAt = (t) => { if (typeof H.timeAt !== 'function') return t * fps; const n = frame(t); return n - (H.timeAt(n) - t) * fps }
    const endOn = (frames) => filmAt(tPipe + pipeAt(frames).ride9.T)
    const want = 2 * Math.round((endOn(Q.pipeGiveNear) + Q.pipeEvenShort) / 2) - Q.pipeEvenShort
    const lo = Math.max(0.05, Q.pipeGiveNear - 1.5), hi = Q.pipeGiveNear + 1.5
    if ((endOn(lo) - want) * (endOn(hi) - want) > 0) throw new Error('No frames more within a frame and a half of ' + Q.pipeGiveNear + ' set the take\'s end before the even frame ' + f3(want + Q.pipeEvenShort))
    pipeMore = root1((x) => endOn(x) - want, lo, hi)
    notes.push(['span 5, the pipe\'s frames more, found for an even end:', f3(pipeMore), 'the end falls on the take\'s frame', f3(want + Q.pipeEvenShort)])
  }
  const { cap, ride9 } = pipeAt(pipeMore)
  if (ride9.hits.length !== 2) throw new Error('He does not strike both turns of the pipe')
  const tBend = ride9.hits[0].t
  for (const leg of ride9.legs) legs.push(leg)
  name('pipeIn', tPipe, 'blow', Q.pipeRail)
  ride9.hits.forEach((h, i) => name('pipeTurn' + (i + 1), h.t, 'blow', Q.pipeRail))
  if (Q.pipeGive) causes.push({ name: 'pipeGive', t0: ride9.hits[1].t, t1: ride9.hits[1].t })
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
  notes.push(['span 5, the way out: frames down the carpet to the drain', f3(uGate * fps), 'drainIn', frame(tGate), 'of 10', f3(vGate / tenth), 'frames in the drain', f3(down.T * fps), 'pipeIn', frame(tPipe), 'of 10', f3(down.v1 / tenth), 'found balls of plan under the riser\'s top', f3(bend - cap), 'strikes its lid on', frame(tBend), 'frames after pipeIn', f3((tBend - tPipe) * fps), 'frames in the pipe', f3(ride9.T * fps), 'out', frame(tOut), 'at frames', f3(tOut * fps), 'of 10', f3(ride9.v1 / tenth), 'the take ends at', pEnd.map(f3), 'balls before the rail\'s end', Q.pipeEndBefore, 'frames from hqStrike to out', f3((tOut - tStrike) * fps)])
  notes.push(['span 5, the pipe: its turns, degrees', f3((turn1 * 180) / Math.PI), f3((turn2 * 180) / Math.PI), 'he keeps at each', f3(keep1), f3(blowsAt[1][1]), 'the blows:', ride9.hits.map((h, k) => 'pipeTurn' + (k + 1) + ' frame ' + frame(h.t) + ' balls a second ' + f3(h.v0) + ' to ' + f3(h.v1)).join('; '), 'balls a second at the end', f3(ride9.v1), 'balls a frame', f3(ride9.v1 / fps)])
  return { tEnd: tOut, pEnd, cuts, strike: { t: tStrike, p: [pStrike[0], pStrike[1], zStrike], v: [vStrike[0], vStrike[1], vzStrike] }, roof: tRoof === null ? null : { t: tRoof, p: [top5[0], top5[1], zBurst] }, slung, glass, bend: { t: tBend, from: bend - cap } }
}
