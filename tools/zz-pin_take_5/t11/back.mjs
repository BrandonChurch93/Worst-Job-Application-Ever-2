// SCRATCH, a find, laid in no take of the film (ruling T130 w). BACK TO START: at the first revolving door the door, having caught him, slings him
// straight back at the lane's mouth; the mouth's wall turns him down the lane; a cut leaps the lane's middle; he lands in the cup at full pace, the
// spring is driven deeper than by the first drop and the plunger strikes him a second time, at full pace on the blow itself; he goes up the lane past
// the Street's dark lamp, a cut leaps the middle again, he strikes the outer wall of the lane's top corner, comes out of the mouth and to the door as
// the first time. Called by a patched copy of the take's tool (lay.sh beside this file) with that tool's own things; it returns the moment of the
// second strike on the door, the leaps with the time each skips, and the door's track.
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

  // 1 the door's sling: it turns on in its own sense, his pace rising evenly to the full, and lets him go along its circle at the lane's mouth
  const w0 = W.w[0]
  const wOut = full / P.doorReach
  const way = (th) => {
    const Q = [door[0] + P.doorReach * Math.cos(th), door[1] + P.doorReach * Math.sin(th)]
    const v = [-Math.sin(th) * full, Math.cos(th) * full]
    const T = (E[0] - Q[0]) / v[0]
    return { Q, v, T, miss: Q[1] + v[1] * T + 0.5 * g * T * T - E[1] }
  }
  const thGo = root1((x) => way(x).miss, B.goFrom / deg, B.goTo / deg)
  let turn = thGo - W.thIn
  while (turn <= 0) turn += 2 * Math.PI
  while (turn > 2 * Math.PI) turn -= 2 * Math.PI
  const Tc = turn / ((w0 + wOut) / 2)
  const hAcc = (wOut - w0) / (2 * Tc)
  legs.push({ t: tDoor1, k: 'carry', st: 'door', c: door, r: P.doorReach, z: zTop, th: [{ t: tDoor1, a: [W.thIn, w0, hAcc, 0] }] })
  const tGo = tDoor1 + Tc
  name('doorBack', tGo, 'cue', 'corporate.revolving')
  const w = way(thGo)
  legs.push({ t: tGo, k: 'free', st: 'roll', p: w.Q, v: w.v, acc: [0, g], z: zTop })
  const tMouth = tGo + w.T

  // 2 the mouth's wall turns him into the lane; he has his pace back as after the lane's knocks; so many frames down the top run; the first leap
  const vE = [w.v[0], w.v[1] + g * w.T]
  const lineUp = [pts[pts.length - 2][0] - pts[pts.length - 1][0], pts[pts.length - 2][1] - pts[pts.length - 1][1]]
  const turnM = Math.acos((vE[0] * lineUp[0] + vE[1] * lineUp[1]) / (len(vE) * len(lineUp)))
  const vM = len(vE) * keeps(turnM)
  name('laneMouth', tMouth, 'blow', 'launch')
  const sBack = root1((s) => run(railLen, s, vM, full, 0).T - P.laneBack / fps, railLen - 6, railLen - 0.01)
  const d1 = run(railLen, sBack, vM, full, tMouth)
  const tL1 = tMouth + B.topFrames / fps
  if (tL1 <= tMouth + d1.T) throw new Error('The first leap falls before he has his pace back')
  const sL1 = sBack - full * (tL1 - tMouth - d1.T)
  const d2 = run(sBack, sL1, full, full, tMouth + d1.T)
  legs.push({ t: tMouth, k: 'rail', st: 'rail', id: 'launch', s: [...d1.pieces, ...d2.pieces] })
  const sIn = (full * B.cupFrames) / fps
  name('leap.1', tL1, 'cue', 'launch')
  leaps.push({ name: 'leap.1', t: tL1, from: sL1, to: sIn, balls: sL1 - sIn, skip: (sL1 - sIn) / full })
  const d3 = run(sIn, 0, full, full, tL1)
  legs.push({ t: tL1, k: 'rail', st: 'rail', id: 'launch', s: d3.pieces })
  const tCup2 = tL1 + d3.T

  // 3 the cup: he lands at full pace, the spring is driven so deep that the tip, fired, strikes him at full pace on the blow itself
  name('cupCatch.2', tCup2, 'blow', 'plunger')
  // (the catch to the blow in as many frames as the first time: the deeper spring drives the tip so much harder that it meets him at full pace)
  const tLaunch2 = tCup2 + wait
  const tStrike2 = B.cupHold / fps - wait
  const kick2 = full / tStrike2
  const pull2 = P.housingRest + (full * tStrike2) / 2
  const tFace2 = tCup2 + wait * Math.sqrt(P.housingRest / pull2)
  causes.push({ name: 'cupSpring.2', t0: tCup2, t1: tLaunch2 })
  legs.push({ t: tCup2, k: 'hold', st: 'cup', p: [cup[0], cup[1], zStreet], off: [{ t: tCup2, a: [0, 0, pull2 / (wait * wait)], w: [P.cupDip * B.dip, P.cupDipFade, P.cupDipSwing, 0] }, { t: tFace2, a: [P.housingRest] }] })
  tracks.plunger.push({ t: tCup2, a: [0, 0, pull2 / P.pull / (wait * wait)], w: [(P.cupDip * B.dip) / P.pull, P.cupDipFade, P.cupDipSwing, 0] })
  name('launch.2', tLaunch2, 'blow', 'plunger')
  const tBlow2 = tLaunch2 + tStrike2
  name('plungerBlow.2', tBlow2, 'blow', 'plunger', () => frame(tBlow2) - P.blowShown)
  const vBlow2 = kick2 * tStrike2
  legs.push({ t: tBlow2, k: 'free', st: 'cup', p: [cup[0], cup[1] + P.housingRest], v: [0, -vBlow2], acc: [0, 0], z: zStreet })
  const tRail2 = tBlow2 + P.housingRest / vBlow2
  tracks.plunger.push({ t: tLaunch2, a: [pull2 / P.pull, 0, (-0.5 * kick2) / P.pull] }, { t: tBlow2, a: [P.housingRest / P.pull, -vBlow2 / P.pull, 0] }, { t: tRail2, a: [0] })

  // 4 up the lane at full pace past the Street's dark lamp; the second leap; the blow on the outer wall of the lane's top corner; out of the mouth
  // (the leap so many whole frames after the blow, so that it falls on a picture with no change of the clock's pace)
  const tL2 = tBlow2 + B.upFrames / fps
  const sL2 = full * (tL2 - tRail2)
  const u1 = run(0, sL2, full, full, tRail2)
  legs.push({ t: tRail2, k: 'rail', st: 'rail', id: 'launch', s: u1.pieces })
  const iTop = B.topPoint
  const sTop = far[iTop]
  const sR = sTop - (full * B.topIn) / fps
  name('leap.2', tL2, 'cue', 'launch')
  leaps.push({ name: 'leap.2', t: tL2, from: sL2, to: sR, balls: sR - sL2, skip: (sR - sL2) / full })
  const u2 = run(sR, sTop, full, full, tL2)
  const tTop = tL2 + u2.T
  name('laneTop', tTop, 'blow', 'launch')
  const dirOf = (i) => [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]]
  const a = dirOf(iTop - 2)
  const b = dirOf(iTop + 1)
  const turnT = Math.acos((a[0] * b[0] + a[1] * b[1]) / (len(a) * len(b)))
  const vT = full * keeps(turnT)
  const sBack2 = root1((s) => run(sTop, s, vT, full, 0).T - P.laneBack / fps, sTop + 0.01, sTop + 4)
  const u3 = run(sTop, sBack2, vT, full, tTop)
  const u4 = run(sBack2, railLen, full, full, tTop + u3.T)
  legs.push({ t: tL2, k: 'rail', st: 'rail', id: 'launch', s: [...u2.pieces, ...u3.pieces, ...u4.pieces] })
  const tOut2 = tTop + u3.T + u4.T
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

  notes.push(['BACK TO START: the door turns on degrees', f3(turn * deg), 'in frames', f3(Tc * fps), 'lets him go at degrees', f3((thGo * deg) % 360), 'at balls a second', full, 'frames to the mouth', f3(w.T * fps), 'he meets the lane\'s line off by degrees', f3(turnM * deg), 'keeps', f3(keeps(turnM)), 'balls a second after the mouth\'s wall', f3(vM), 'leap.1 from balls up the lane', f3(sL1), 'to', f3(sIn), 'skips frames', f3(((sL1 - sIn) / full) * fps), 'the cup: he lands at', full, '(the first drop at', P.dropSpeed + ')', 'the spring drawn balls', f3(pull2), '(the first', P.pull + ')', 'the tip driven at balls a second a second', f3(kick2), '(the first', f3(kickAcc) + ')', 'it strikes him at', f3(vBlow2), '(the first at', f3(kickAcc * Math.sqrt((2 * (P.pull - P.housingRest)) / kickAcc)) + ')', 'frames from catch to blow', f3((tBlow2 - tCup2) * fps), 'leap.2 from', f3(sL2), 'to', f3(sR), 'skips frames', f3(((sR - sL2) / full) * fps), 'the top corner at balls up the lane', f3(sTop), 'a turn of degrees', f3(turnT * deg), 'he keeps', f3(keeps(turnT)), 'balls a second', f3(vT), 'true frames from the first strike to the second', f3((tDoor - tDoor1) * fps)])
  return { tDoor, leaps: leaps.map((x) => ({ name: x.name, t: Math.round(x.t * 1e6) / 1e6, from: f3(x.from), to: f3(x.to), balls: f3(x.balls), skip: Math.round(x.skip * 1e6) / 1e6, frames: f3(x.skip * fps) })), doorTrack }
}
