// SCRATCH, a find, laid in no take of the film (rulings T130 w, T130 an, T130 bd 1). BACK TO START in three shown stretches, each ending on a blow
// and the two cuts between them leaping time in the open lane. One: at the first revolving door the door, having caught him, slings him at its own
// rate straight back at the lane's mouth and the mouth's wall strikes him; the blow stands, then the cut. Two: he comes down the last of the lane at
// the pace the table's slope alone has given him and lands in the cup, which dips deeper in the measure of his pace; the plunger is drawn and fired
// as the first time and strikes him; the blow stands, then the cut. Three: he is seen coming for two film pictures, strikes the outer wall of the
// lane's top corner, comes out of the mouth and to the door as the first time. Called by a patched copy of the take's tool (lay.sh beside this file)
// with that tool's own things; it returns the moment of the second strike on the door, the leaps with the time each skips, and the door's track.
export const back = (C, tDoor1) => {
  const { P, fps, g, legs, causes, notes, tracks, name, root1, f3, launch, railLen, cup, zStreet, zTop, door, E, W, slingL, kickAcc, wait, frame } = C
  const B = P.backToStart
  const full = P.launchSpeed
  const deg = 180 / Math.PI
  const len = (a) => Math.hypot(a[0], a[1])
  const pts = launch.points
  const far = [0]
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  // his run along the lane from sA to sB, up it or down it, his true speed going evenly from v0 to v1: the pieces of s against time, and the time
  const run = (sA, sB, v0, v1, t0) => {
    const dir = sB > sA ? 1 : -1
    const parts = []
    let d3 = 0
    for (let i = 1; i < pts.length; i++) {
      const a = Math.max(Math.min(sA, sB), far[i - 1])
      const b = Math.min(Math.max(sA, sB), far[i])
      if (b <= a + 1e-12) continue
      const d = far[i] - far[i - 1]
      const k = Math.hypot(d, pts[i][2] - pts[i - 1][2]) / d
      parts.push({ a, b, k })
      d3 += (b - a) * k
    }
    if (dir < 0) parts.reverse()
    const T = (2 * d3) / (v0 + v1)
    const acc = (v1 - v0) / T
    const pieces = []
    let t = 0
    for (const q of parts) {
      const v = v0 + acc * t
      pieces.push({ t: t0 + t, a: [dir > 0 ? q.a : q.b, (dir * v) / q.k, (dir * 0.5 * acc) / q.k] })
      const need = (q.b - q.a) * q.k
      t += Math.abs(acc) < 1e-9 ? need / v : (-v + Math.sqrt(v * v + 2 * acc * need)) / acc
    }
    return { pieces, T }
  }
  // a blow on the outer wall of a turn: the wall stands at half the turn, he keeps what he has along it and the plan's part of the rest
  const keeps = (turn) => Math.hypot(Math.cos(turn / 2), B.wallBounce * Math.sin(turn / 2))
  const leaps = []

  // his run along the lane under the table's slope alone, from sA to sB with v0: on each stretch of the lane the slope pulls him by as much as that
  // stretch runs down the table, so that his speed squared changes by twice the slope times the way down, as in a free roll
  const fall = (sA, sB, v0, t0) => {
    const dir = sB > sA ? 1 : -1
    const parts = []
    for (let i = 1; i < pts.length; i++) {
      const a = Math.max(Math.min(sA, sB), far[i - 1])
      const b = Math.min(Math.max(sA, sB), far[i])
      if (b <= a + 1e-12) continue
      const d = far[i] - far[i - 1]
      const d3 = Math.hypot(d, pts[i][2] - pts[i - 1][2])
      parts.push({ a, b, k: d3 / d, acc: (dir * g * (pts[i][1] - pts[i - 1][1])) / d3 })
    }
    if (dir < 0) parts.reverse()
    const pieces = []
    let t = 0
    let v = v0
    for (const q of parts) {
      pieces.push({ t: t0 + t, a: [dir > 0 ? q.a : q.b, (dir * v) / q.k, (dir * 0.5 * q.acc) / q.k] })
      const need = (q.b - q.a) * q.k
      const sq = v * v + 2 * q.acc * need
      if (sq <= 0) throw new Error('He comes to a stand on the lane')
      t += Math.abs(q.acc) < 1e-9 ? need / v : (-v + Math.sqrt(sq)) / q.acc
      v = Math.sqrt(sq)
    }
    return { pieces, T: t, v1: v }
  }

  // 1 the door's sling: it turns on at its own rate, the rate of its throw, and lets him go along its circle at the lane's mouth
  const w0 = W.w[0]
  const wOut = w0
  const out = w0 * P.doorReach
  const way = (th) => {
    const Q = [door[0] + P.doorReach * Math.cos(th), door[1] + P.doorReach * Math.sin(th)]
    const v = [-Math.sin(th) * out, Math.cos(th) * out]
    const T = (E[0] - Q[0]) / v[0]
    return { Q, v, T, miss: Q[1] + v[1] * T + 0.5 * g * T * T - E[1] }
  }
  const thGo = root1((x) => way(x).miss, B.goFrom / deg, B.goTo / deg)
  let turn = thGo - W.thIn
  while (turn <= 0) turn += 2 * Math.PI
  while (turn > 2 * Math.PI) turn -= 2 * Math.PI
  const Tc = turn / w0
  const hAcc = 0
  legs.push({ t: tDoor1, k: 'carry', st: 'door', c: door, r: P.doorReach, z: zTop, th: [{ t: tDoor1, a: [W.thIn, w0, hAcc, 0] }] })
  const tGo = tDoor1 + Tc
  name('doorBack', tGo, 'cue', 'corporate.revolving')
  const w = way(thGo)
  legs.push({ t: tGo, k: 'free', st: 'roll', p: w.Q, v: w.v, acc: [0, g], z: zTop })
  const tMouth = tGo + w.T

  // 2 the mouth's wall turns him into the lane at the pace he has; so many frames on, off the film's pictures; the first leap; the slope's way down
  const vE = [w.v[0], w.v[1] + g * w.T]
  const lineUp = [pts[pts.length - 2][0] - pts[pts.length - 1][0], pts[pts.length - 2][1] - pts[pts.length - 1][1]]
  const turnM = Math.acos((vE[0] * lineUp[0] + vE[1] * lineUp[1]) / (len(vE) * len(lineUp)))
  const vM = len(vE) * keeps(turnM)
  const tL1 = tMouth + B.topFrames / fps
  // (the mouth's blow is set on a film picture by the take's own clock; here the clock's slower pace is spread over the whole way from the door's
  // strike to the mouth's blow, so that the pace on screen changes on those two blows and nowhere between them)
  const pace = P.touchPace
  if (B.mouthPace !== undefined) P.touchPace = B.mouthPace
  name('laneMouth', tMouth, 'blow', 'launch')
  P.touchPace = pace
  causes.push({ name: 'laneClimb', t0: tMouth, t1: tL1 })
  const sL1 = root1((x) => fall(railLen, x, vM, 0).T - B.topFrames / fps, railLen - 12, railLen - 0.01)
  const d1 = fall(railLen, sL1, vM, tMouth)
  legs.push({ t: tMouth, k: 'rail', st: 'rail', id: 'launch', s: d1.pieces })
  // (where the plan draws the plunger before he comes, the cup is not there to take him: he runs on the last of the way to the housing, and the
  // frames to the cup are counted to the housing)
  const toHouse = (x) => { const f = fall(x, 0, fall(sL1, x, d1.v1, 0).v1, 0); return f.T + (B.drawBefore ? P.housingRest / f.v1 : 0) }
  const sIn = root1((x) => toHouse(x) - B.cupFrames / fps, 0.2, 20)
  const gone = fall(sL1, sIn, d1.v1, 0)
  let slowest = Math.min(vM, d1.v1)
  for (let x = railLen - 0.05; x > sIn; x -= 0.05) slowest = Math.min(slowest, fall(railLen, x, vM, 0).v1)
  name('leap.1', tL1, 'cue', 'launch')
  leaps.push({ name: 'leap.1', t: tL1, from: sL1, to: sIn, balls: sL1 - sIn, skip: gone.T })
  const d3 = fall(sIn, 0, gone.v1, tL1)
  legs.push({ t: tL1, k: 'rail', st: 'rail', id: 'launch', s: d3.pieces })
  const tCup2 = tL1 + d3.T
  const vCup = d3.v1

  // 3 the cup, the spring and the plunger as the first time, by the same numbers: the tip is drawn to the same depth and fired by the same law; of
  // the cup's own things only its dip answers to his pace, and that in the measure of his pace to the first drop's
  const wait2 = B.drawFrames === undefined ? wait : B.drawFrames / fps
  const pull2 = P.pull * (B.drawMore ?? 1)
  const dip = (P.cupDip * vCup) / P.dropSpeed
  let tLaunch2, tFace2
  const tStrike2 = Math.sqrt((2 * (pull2 - P.housingRest)) / kickAcc)
  if (B.drawBefore) {
    // the plunger is drawn while he comes down the lane and stands cocked as he arrives: he strikes the housing, and it is released on that moment
    // or, where the plan gives the frames from catch to blow, so much before it that its tip strikes him that many frames after he has landed;
    // the draw is ended so many frames before the catch (cockedBefore), so that it is shown fully drawn before it is let go
    tFace2 = tCup2 + P.housingRest / vCup
    tLaunch2 = B.blowAfter === undefined ? tFace2 : tFace2 + B.blowAfter / fps - tStrike2
    if (tLaunch2 > tFace2 + 1e-9) throw new Error('The second release would come after the catch: the plan\'s frames from catch to blow are more than the tip\'s way takes')
    const tDrawn = B.cockedBefore === undefined ? tLaunch2 : tFace2 - B.cockedBefore / fps
    if (tDrawn > tLaunch2 + 1e-9) throw new Error('The plunger is let go before its second draw has ended')
    if (tDrawn - wait2 < tracks.plunger[tracks.plunger.length - 1].t) throw new Error('The plunger is not at rest when its second draw begins')
    // (drawn fast at first and slowing into the cocked stand, so that most of the draw is on the first pictures after the cut)
    tracks.plunger.push({ t: tDrawn - wait2, a: [0, (2 * pull2) / P.pull / wait2, -pull2 / P.pull / (wait2 * wait2)] })
    if (tDrawn < tLaunch2 - 1e-9) tracks.plunger.push({ t: tDrawn, a: [pull2 / P.pull] })
    // (a release before the catch has no name: it falls between pictures; the plunger's track carries it)
    name('cupCatch.2', tFace2, 'blow', 'plunger')
    legs.push({ t: tCup2, k: 'hold', st: 'cup', p: [cup[0], cup[1], zStreet], off: [{ t: tCup2, a: [0, vCup, 0] }, { t: tFace2, a: [P.housingRest] }] })
  } else {
    name('cupCatch.2', tCup2, 'blow', 'plunger')
    tLaunch2 = tCup2 + wait2
    tFace2 = tCup2 + wait2 * Math.sqrt(P.housingRest / pull2)
    causes.push({ name: 'cupSpring.2', t0: tCup2, t1: tLaunch2 })
    legs.push({ t: tCup2, k: 'hold', st: 'cup', p: [cup[0], cup[1], zStreet], off: [{ t: tCup2, a: [0, 0, pull2 / (wait2 * wait2)], w: [dip, P.cupDipFade, P.cupDipSwing, 0] }, { t: tFace2, a: [P.housingRest] }] })
    tracks.plunger.push({ t: tCup2, a: [0, 0, pull2 / P.pull / (wait2 * wait2)], w: [dip / P.pull, P.cupDipFade, P.cupDipSwing, 0] })
  }
  if (!(B.drawBefore && tLaunch2 < tFace2 - 1e-9)) name('launch.2', tLaunch2, 'blow', 'plunger')
  const tStroke2 = B.drawMore === undefined ? (2 * P.pull) / full : Math.sqrt((2 * pull2) / kickAcc)
  const up = B.drawMore === undefined ? full : kickAcc * tStroke2
  const tBlow2 = tLaunch2 + tStrike2
  // (as at the mouth: the clock's slower pace into the blow is spread over the whole way from the release, so that it changes on the release)
  if (B.strikePace !== undefined) P.touchPace = B.strikePace
  name('plungerBlow.2', tBlow2, 'blow', 'plunger', () => frame(tBlow2) - P.blowShown)
  P.touchPace = pace
  const vBlow2 = kickAcc * tStrike2
  legs.push({ t: tBlow2, k: 'free', st: 'cup', p: [cup[0], cup[1] + P.housingRest], v: [0, -vBlow2], acc: [0, -kickAcc], z: zStreet })
  const tRail2 = tLaunch2 + tStroke2
  tracks.plunger.push({ t: tLaunch2, a: [pull2 / P.pull, 0, (-0.5 * kickAcc) / P.pull] }, { t: tRail2, a: [0] })

  // 4 onto the lane at full pace, off the film's pictures; the second leap; the blow on the outer wall of the lane's top corner; out of the mouth
  // (the leap so many whole frames after the blow, so that it falls on a picture with no change of the clock's pace)
  const tL2 = tBlow2 + B.upFrames / fps
  const sL2 = up * (tL2 - tRail2)
  const u1 = run(0, sL2, up, up, tRail2)
  legs.push({ t: tRail2, k: 'rail', st: 'rail', id: 'launch', s: u1.pieces })
  const iTop = B.topPoint
  const sTop = far[iTop]
  const sR = sTop - (up * B.topIn) / fps
  name('leap.2', tL2, 'cue', 'launch')
  leaps.push({ name: 'leap.2', t: tL2, from: sL2, to: sR, balls: sR - sL2, skip: (sR - sL2) / up })
  const u2 = run(sR, sTop, up, up, tL2)
  const tTop = tL2 + u2.T
  name('laneTop', tTop, 'blow', 'launch')
  const dirOf = (i) => [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]]
  const a = dirOf(iTop - 2)
  const b = dirOf(iTop + 1)
  const turnT = Math.acos((a[0] * b[0] + a[1] * b[1]) / (len(a) * len(b)))
  const vT = up * keeps(turnT)
  if (vT > full) throw new Error('Off the lane\'s top corner he is faster than the lane\'s own pace: he would slow with no blow on him')
  const sBack2 = root1((s) => run(sTop, s, vT, full, 0).T - P.laneBack / fps, sTop + 0.01, sTop + 4)
  const u3 = run(sTop, sBack2, vT, full, tTop)
  const u4 = run(sBack2, railLen, full, full, tTop + u3.T)
  legs.push({ t: tL2, k: 'rail', st: 'rail', id: 'launch', s: [...u2.pieces, ...u3.pieces, ...u4.pieces] })
  const tOut2 = tTop + u3.T + u4.T
  // (from the top corner's blow to the second strike on the door the clock's slower pace is spread from blow to blow, as at the mouth; the caller
  // names the door's strike and then calls after(), which gives the take its own pace back)
  if (B.outPace !== undefined) P.touchPace = B.outPace
  name('laneOut.2', tOut2, 'cue')
  legs.push({ t: tOut2, k: 'free', st: 'roll', p: E, v: W.r1.v0, acc: [0, g], z: zTop })
  const tS2 = tOut2 + W.r1.T
  name('sling1.2', tS2, 'blow', slingL.id)
  legs.push({ t: tS2, k: 'free', st: 'roll', p: W.A, v: W.r2.v0, acc: [0, g], z: zTop })
  const tDoor = tS2 + W.r2.T

  // the door's own track: a wing behind him through the sling, then it runs down evenly to rest on a quarter turn, and all it does later turns on from there
  const quarter = Math.PI / 2
  const seat = -((((P.doorWingAt / deg - W.thIn - quarter / 2) % quarter) + quarter) % quarter)
  const tSeat = Math.min(P.doorSeat / fps, Tc / 2)
  const thAt = (u) => w0 * u + hAcc * u * u
  const D = turn + seat
  const rest = quarter * Math.ceil((D + (wOut * B.doorDown) / (2 * fps)) / quarter)
  const Td = (2 * (rest - D)) / wOut
  if (tGo + Td >= tDoor) throw new Error('The door is not at rest again before he strikes it the second time')
  const doorTrack = (old) => [old[0], { t: tDoor1, a: [0, (thAt(tSeat) + seat) / tSeat, 0, 0] }, { t: tDoor1 + tSeat, a: [thAt(tSeat) + seat, w0 + 2 * hAcc * tSeat, hAcc, 0] }, { t: tGo, a: [D, wOut, -wOut / (2 * Td), 0] }, { t: tGo + Td, a: [rest] }, ...old.slice(1).map((p) => ({ ...p, a: [p.a[0] + rest, ...p.a.slice(1)] }))]

  notes.push(['BACK TO START: the door turns on degrees', f3(turn * deg), 'in frames', f3(Tc * fps), 'at its rate', f3(w0), 'lets him go at degrees', f3((thGo * deg) % 360), 'at balls a second', f3(out), 'frames to the mouth', f3(w.T * fps), 'he comes to it at', f3(len(vE)), 'meets the lane\'s line off by degrees', f3(turnM * deg), 'keeps', f3(keeps(turnM)), 'balls a second after the mouth\'s wall', f3(vM), 'at the leap', f3(d1.v1), 'his slowest on the lane', f3(slowest), 'leap.1 from balls up the lane', f3(sL1), 'to', f3(sIn), 'skips frames', f3(gone.T * fps), 'he comes out of it at', f3(gone.v1), 'the cup: he lands at', f3(vCup), '(the first drop at', P.dropSpeed + ')', 'the cup dips balls', f3(dip), '(the first', P.cupDip + ')', 'the spring drawn balls', f3(pull2), '(the first', P.pull + ')', 'over frames', f3(wait2 * fps), '(the first', f3(wait * fps) + ')', B.drawBefore ? 'drawn before he comes; he is at the housing frames after the cup\'s place' : 'he lies against the housing from frames after the catch', f3((tFace2 - tCup2) * fps), 'released frames before the blow', f3((tBlow2 - tLaunch2) * fps), 'and before the catch', f3((tFace2 - tLaunch2) * fps), 'the tip strikes him at', f3(vBlow2), 'frames from catch to blow', f3((tBlow2 - tCup2) * fps), 'he is on the lane frames after the blow', f3((tRail2 - tBlow2) * fps), 'at balls a second', f3(up), 'of the lane\'s own pace', f3(up / full), 'leap.2 from', f3(sL2), 'to', f3(sR), 'skips frames', f3(((sR - sL2) / up) * fps), 'the top corner at balls up the lane', f3(sTop), 'a turn of degrees', f3(turnT * deg), 'he keeps', f3(keeps(turnT)), 'balls a second', f3(vT), 'the door after the sling: runs down evenly in frames', f3(Td * fps), 'through degrees', f3((rest - D) * deg), 'at rest frames before the second strike', f3((tDoor - tGo - Td) * fps), 'true frames from the first strike to the second', f3((tDoor - tDoor1) * fps)])
  return { tDoor, leaps: leaps.map((x) => ({ name: x.name, t: Math.round(x.t * 1e6) / 1e6, from: f3(x.from), to: f3(x.to), balls: f3(x.balls), skip: Math.round(x.skip * 1e6) / 1e6, frames: f3(x.skip * fps) })), doorTrack, after: () => { P.touchPace = pace } }
}
