// THE DOOR'S BOUT (ruling T129 c, part a): after the backhand's catch the revolving door does not let him go. Round after round a wing takes him round the
// post, lets him go at a slingshot (doorFling.k), the slingshot kicks him back (slingBack.k) and the next wing meets him head on (doorCatch.k). The rounds
// are the plan's list boutRounds; with the right slingshot and the left one in turn his road is a figure of eight through the door.
// This file is called by span 5 behind the plan's switch hqBout; without the switch nothing of it runs and the take is as it was.
// One round is the backhand's own reckoning: the place on the door's circle from which, let go along the circle, he strikes the slingshot's face on the
// plan's frame; then the pace of the kick that brings him back to the circle on the plan's frame. Nothing carries him at rest: along the circle his pace
// rises evenly from what the wing's blow leaves him to the pace it lets him go at.

import { makeSim } from './pinball-sim.mjs'

// every name of the bout is built here: the first of a kind is bare (the backhand's own), the later ones carry their number
export const boutName = (kind, k) => (k <= 1 ? kind : kind + '.' + k)
// The save's own names carry their number from the first on.
export const saveName = (kind, n) => kind + '.' + n

export const bout = (H, at, Q) => {
  const { L, S, P, g, fps, R, legs, causes, notes, name, sub, len, unit, root1, f3 } = H
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const deg = 180 / Math.PI
  const door = at.c, r = at.r, sense = at.sense, z = at.z
  const stop = (t, n) => { if (n > 0 && typeof H.stop === 'function') H.stop(t, n) }
  const skipDoor = S.thing(0, at.id) ?? null
  const half = P.full / 2
  let t0 = at.t, th0 = at.th
  const rounds = []
  Q.boutRounds.forEach((q, i) => {
    const k = at.k + i
    const say = 'The bout, round ' + k + ' (' + q.on + '): '
    const face = L.table.slings.find((x) => x.id === q.on)
    if (!face) throw new Error(say + 'no such slingshot')
    const vS = q.in * P.full, vA = q.out * P.full
    if (vS < half - 1e-9) throw new Error(say + 'the wing\'s blow would leave him at ' + f3(q.in) + ' of full')
    if (vS > vA + 1e-9) throw new Error(say + 'the wing would let him go slower than its blow leaves him')
    if (vA > P.full + 1e-9) throw new Error(say + 'the wing would let him go faster than full')
    // the wing: from the catch round to the place from which, let go along the circle, he strikes the slingshot's face the plan's frames after the catch
    const wayA = (d) => {
      const th = th0 + sense * d
      const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
      const v = [-Math.sin(th) * vA * sense, Math.cos(th) * vA * sense]
      const Tc = (2 * d * r) / (vS + vA)
      const h = S.fly(X, v, 0, t0 + Tc, 1, skipDoor)
      return { d, th, X, v, Tc, h, ok: !!h && h.th.id === q.on, T: h ? Tc + h.T : null }
    }
    const aim = q.slingFrames / fps
    const from = 2 * Math.PI * (q.turns ?? 0)
    let dA = null
    const seen = []
    let a = wayA(from + 0.1)
    for (let d = from + 0.105; d < from + 2 * Math.PI; d += 0.005) {
      const b = wayA(d)
      if (b.ok) seen.push(b.T * fps)
      if (a.ok && b.ok && (a.T - aim) * (b.T - aim) <= 0) { dA = root1((x) => wayA(x).T - aim, d - 0.005, d); break }
      a = b
    }
    if (dA === null) throw new Error(say + 'no place on the door\'s circle sends him onto its face ' + q.slingFrames + ' frames after the catch; the clean places take ' + (seen.length ? f3(Math.min(...seen)) + ' to ' + f3(Math.max(...seen)) : 'no') + ' frames')
    const A = wayA(dA)
    if (!A.ok) throw new Error(say + 'let go at ' + f3(A.th * deg) + ' degrees he meets ' + (A.h ? A.h.th.id : 'nothing'))
    const tA = t0 + A.Tc, tB = t0 + A.T
    const wS = (sense * vS) / r, wA = (sense * vA) / r
    const piece = [{ t: t0, a: [th0, wS, (wA - wS) / (2 * A.Tc), 0] }]
    legs.push({ t: t0, k: 'carry', st: 'door', c: door, r, z, th: piece })
    causes.push({ name: boutName('doorFling', k), t0, t1: tA })
    // the wing's letting go is a cue, not a blow: nothing strikes him there (ruling T129 f)
    name(boutName('doorFling', k), tA, 'cue', at.id)
    legs.push({ t: tA, k: 'free', st: 'roll', p: A.X, v: A.v, acc: [0, g], z })
    // the slingshot's kick: off its square by the plan's degrees, at the plan's pace or at the pace that brings him to the door's circle on the plan's frame
    const F = A.h.p, nF = A.h.n
    if (Math.abs(q.off) > P.kickCone) throw new Error(say + 'the kick lies ' + q.off + ' degrees off the slingshot\'s square')
    const aB = Math.atan2(nF[1], nF[0]) + q.off / deg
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
    if (q.kick === null || q.kick === undefined) {
      const miss = (v) => { const b = wayB(v); return b ? b.T - q.catchFrames / fps : 1 }
      if (miss(half) * miss(P.full) > 0) throw new Error(say + 'kicked between half and full pace he is at the door after ' + f3((wayB(P.full)?.T ?? NaN) * fps) + ' to ' + f3((wayB(half)?.T ?? NaN) * fps) + ' frames, not ' + q.catchFrames)
      B = wayB(root1(miss, half, P.full))
    } else B = wayB(q.kick * P.full)
    if (!B) throw new Error(say + 'kicked back he does not come to the door')
    if (B.vB < half - 1e-9 || B.vB > P.full + 1e-9) throw new Error(say + 'the kick\'s pace is ' + f3(B.vB / P.full) + ' of full')
    const hitB = S.fly(F, B.w, 0, tB, B.T - 1 / (fps * 8), S.thing(0, q.on) ?? null)
    if (hitB) throw new Error(say + 'kicked back, on the way to the door he strikes ' + hitB.th.id + ' at ' + hitB.p.map(f3))
    const tC = tB + B.T
    const thC = Math.atan2(B.C[1] - door[1], B.C[0] - door[0])
    const against = -dot(unit(B.vC), [-Math.sin(thC) * sense, Math.cos(thC) * sense])
    if (against < q.headOn) throw new Error(say + 'he meets the wing with only ' + f3(against) + ' of his way against its turning')
    name(boutName('slingBack', k), tB, 'blow', q.on)
    legs.push({ t: tB, k: 'free', st: 'roll', p: F, v: B.w, acc: [0, g], z })
    name(boutName('doorCatch', k), tC, 'blow', at.id)
    stop(tC, q.stop)
    const along = sub(face.c, face.a)
    rounds.push({ k, on: q.on, first: { t0, t1: tA, c: door, r, th: piece, w0: wS, w1: wA, wingBehind: Math.asin(R / r) }, fling: { t: tA, th: A.th, p: A.X, v: A.v }, sling: { t: tB, p: F, share: dot(sub(F, face.a), along) / dot(along, along), v: B.w, pace: B.vB }, catch: { t: tC, th: thC, p: B.C, v: B.vC, against }, stop: [tC, q.stop] })
    notes.push(['THE BOUT, round', k, 'onto', q.on, 'taken at degrees', f3((((th0 * deg) % 360) + 360) % 360), 'at', f3(vS), 'degrees round', f3(dA * deg), 'frames round', f3(A.Tc * fps), 'let go at degrees', f3((((A.th * deg) % 360) + 360) % 360), 'at', f3(vA), 'balls to the face', f3(len(sub(F, A.X))), 'part of its face', f3(rounds[rounds.length - 1].sling.share), 'degrees off its square he comes', f3(Math.acos(Math.min(1, -dot(unit(A.h.v), nF))) * deg), 'frames from the catch to its blow', f3(A.T * fps), 'kicked degrees off its square', q.off, 'at', f3(B.vB), 'of full', f3(B.vB / P.full), 'balls back', f3(len(sub(B.C, F))), 'frames', f3(B.T * fps), 'meets the circle at degrees', f3(((thC * deg) + 360) % 360), 'part of his way against the turning', f3(against), 'stands', q.stop])
    t0 = tC
    th0 = thC
  })
  return { t: t0, th: th0, rounds }
}

// THE SAVE (ruling T129 c, part c; behind the plan's switch hqSave). The door throws him down the carpet at Corporate's drain, his way out, as the sling
// does (doorHurl.i). One of the dead Corporate flippers wakes (flipperWake): it swings up into his line and bats him back up at the door (saveBat.i);
// the door's wing meets him (doorCatch.k), takes him round and throws him down again. After the plan's last bat the flipper stays up; on the last
// throw it falls dead (flipperDead) and he passes its tip into the drain. The flipper's angle is a track of its own, handed back to the caller for the
// take's tracks; every flight here is flown against the flipper where that track has it at that moment, so a touch is a touch of the moving thing.
// The line down is the one from which he passes between the resting tips: only a flipper in mid swing reaches into it.

// a track's angle at a moment: pieces { t, a: [angle, rate] }, degrees and degrees a second
export const trackAt = (pieces, time) => {
  let c = pieces[0]
  for (const x of pieces) if (x.t <= time + 1e-12) c = x
  const u = time - c.t
  return (c.a[0] ?? 0) + (c.a[1] ?? 0) * u
}

export const save = (H, at, Q) => {
  const { L, P, g, fps, R, legs, causes, notes, name, sub, len, unit, root1, f3 } = H
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const deg = 180 / Math.PI
  const door = at.c, r = at.r, sense = at.sense, z = at.z, head = at.head
  const stop = (t, n) => { if (n !== null && n !== undefined && n >= 0 && typeof H.stop === 'function' && (n > 0 || Q.saveOnPicture)) H.stop(t, n) }
  const half = P.full / 2
  const flip = L.table.flippers.find((x) => x.id === Q.saveFlipper)
  if (!flip || flip.tier !== 0) throw new Error('The save: no such flipper on Corporate, ' + Q.saveFlipper)
  const rest = L.FLIP.rest, up = L.FLIP.up
  const track = [{ t: 0, a: [rest] }]
  const moving = makeSim(L, g, R, fps, (i, time) => (i === flip.index ? trackAt(track, time) : rest))
  const flipThing = moving.thing(0, flip.id)
  const vOut = Q.saveOut * P.full
  // the place on the door's circle from which, thrown along the circle, he rolls onto the drain's head (the sling's own aim)
  const shot = (th0, d) => {
    const th = th0 + sense * d
    const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
    const v = [-Math.sin(th) * vOut * sense, Math.cos(th) * vOut * sense]
    if (v[1] <= 0) return { ok: false }
    const u = (-v[1] + Math.sqrt(v[1] * v[1] + 2 * g * (head[1] - X[1]))) / g
    return { ok: true, d, th, X, v, u, miss: X[0] + v[0] * u - head[0] }
  }
  const aim = (th0, turns = 0) => {
    const from = 2 * Math.PI * turns
    for (let d = from + 0.02; d < from + 2 * Math.PI; d += 0.01) { const a = shot(th0, d - 0.01), b = shot(th0, d); if (a.ok && b.ok && a.miss * b.miss <= 0) return shot(th0, root1((x) => shot(th0, x).miss, d - 0.01, d)) }
    throw new Error('The save: no place on the door\'s circle throws him at Corporate\'s drain')
  }
  let t0 = at.t, th0 = at.th
  const bats = []
  const fall = Q.saveFall
  Q.saveBats.forEach((q, i) => {
    const k = at.k + i, n = i + 1
    const say = 'The save, bat ' + n + ': '
    // down: thrown at the drain; the flipper, the plan's degrees up its swing, stands in his line
    const W = aim(th0, q.turns ?? 0)
    const still = makeSim(L, g, R, fps, (j) => (j === flip.index ? q.at : rest))
    const h = still.fly(W.X, W.v, 0, 0, W.u, null)
    if (!h || h.th.id !== flip.id) throw new Error(say + 'with the flipper at ' + q.at + ' degrees he meets ' + (h ? h.th.id : 'nothing') + ' on his line down')
    const T = q.batFrames / fps - h.T
    if (T <= 0) throw new Error(say + 'the way down alone takes ' + f3(h.T * fps) + ' frames')
    const vIn = (2 * W.d * r) / T - vOut
    if (vIn < half - 1e-9) throw new Error(say + 'round the post in ' + f3(T * fps) + ' frames the wing\'s blow would leave him at ' + f3(vIn / P.full) + ' of full')
    if (vIn > vOut + 1e-9) throw new Error(say + 'round the post in ' + f3(T * fps) + ' frames he would start at ' + f3(vIn / P.full) + ' of full and be thrown slower')
    const w0 = (sense * vIn) / r, w1 = (sense * vOut) / r
    const piece = [{ t: t0, a: [th0, w0, (w1 - w0) / (2 * T), 0] }]
    const tH = t0 + T, tBat = tH + h.T
    legs.push({ t: t0, k: 'carry', st: 'door', c: door, r, z, th: piece })
    causes.push({ name: saveName('doorHurl', n), t0, t1: tH })
    name(saveName('doorHurl', n), tH, 'cue', at.id)
    legs.push({ t: tH, k: 'free', st: 'roll', p: W.X, v: W.v, acc: [0, g], z })
    // the flipper's swing: it begins so that it is the plan's degrees up on the bat's own moment
    const rate = (up - rest) / q.swing
    const tWake = tBat - (q.at - rest) / rate
    const last = track[track.length - 1]
    if (tWake < last.t - 1e-9 || Math.abs(trackAt(track, tWake) - rest) > 1e-6) throw new Error(say + 'the flipper is not back at rest when its swing must begin')
    track.push({ t: tWake, a: [rest, rate] }, { t: tWake + q.swing, a: [up] })
    if (i === 0) name('flipperWake', tWake, 'cue', flip.id)
    const hm = moving.fly(W.X, W.v, 0, tH, W.u, null)
    if (!hm || hm.th.id !== flip.id || Math.abs(hm.T - h.T) > 1 / (fps * 16)) throw new Error(say + 'against the swinging flipper he first meets ' + (hm ? hm.th.id + ' after ' + f3(hm.T * fps) : 'nothing') + ', not the flipper after ' + f3(h.T * fps) + ' frames')
    name(saveName('saveBat', n), tBat, 'blow', flip.id)
    stop(tBat, q.stop)
    // the bat: off the flipper's square by the plan's degrees, at the plan's pace or at the pace that brings him to the door's circle on the plan's frame
    const F = h.p, nF = h.n
    if (Math.abs(q.off) > P.kickCone) throw new Error(say + 'the bat lies ' + q.off + ' degrees off the flipper\'s square')
    const aB = Math.atan2(nF[1], nF[0]) + q.off / deg
    const wayB = (vB) => {
      const w = [Math.cos(aB) * vB, Math.sin(aB) * vB]
      const at2 = (u) => [F[0] + w[0] * u, F[1] + w[1] * u + 0.5 * g * u * u]
      const gap = (u) => len(sub(at2(u), door)) - r
      let u1 = 1 / (fps * 16)
      while (gap(u1) > 0) { u1 += 1 / (fps * 16); if (u1 > 1) return null }
      const Tb = root1(gap, u1 - 1 / (fps * 16), u1)
      return { vB, w, T: Tb, C: at2(Tb), vC: [w[0], w[1] + g * Tb] }
    }
    let B
    if (q.kick === null || q.kick === undefined) {
      const miss = (v) => { const b = wayB(v); return b ? b.T - q.catchFrames / fps : 1 }
      if (miss(half) * miss(P.full) > 0) throw new Error(say + 'batted between half and full pace he is at the door after ' + f3((wayB(P.full)?.T ?? NaN) * fps) + ' to ' + f3((wayB(half)?.T ?? NaN) * fps) + ' frames, not ' + q.catchFrames)
      B = wayB(root1(miss, half, P.full))
    } else B = wayB(q.kick * P.full)
    if (!B) throw new Error(say + 'batted back he does not come to the door')
    if (B.vB < half - 1e-9 || B.vB > P.full + 1e-9) throw new Error(say + 'the bat\'s pace is ' + f3(B.vB / P.full) + ' of full')
    // he must leave the flipper's face faster than the face itself comes on: flown against the swinging flipper he is clear of it all the way
    const hitB = moving.fly(F, B.w, 0, tBat, B.T - 1 / (fps * 8), flipThing)
    if (hitB) throw new Error(say + 'batted back, on the way to the door he strikes ' + hitB.th.id + ' at ' + hitB.p.map(f3) + ' after ' + f3(hitB.T * fps) + ' frames' + (hitB.th.id === flip.id ? ' (the flipper\'s face comes on faster than he leaves it)' : ''))
    const tC = tBat + B.T
    const thC = Math.atan2(B.C[1] - door[1], B.C[0] - door[0])
    const against = -dot(unit(B.vC), [-Math.sin(thC) * sense, Math.cos(thC) * sense])
    if (against < q.headOn) throw new Error(say + 'he meets the wing with only ' + f3(against) + ' of his way against its turning')
    legs.push({ t: tBat, k: 'free', st: 'roll', p: F, v: B.w, acc: [0, g], z })
    name(boutName('doorCatch', k), tC, 'blow', at.id)
    stop(tC, q.catchStop)
    // the flipper falls back to rest, but stays up after the last bat
    if (i < Q.saveBats.length - 1) { const tDrop = tWake + q.swing + q.hold / fps; track.push({ t: tDrop, a: [up, (rest - up) / fall] }, { t: tDrop + fall, a: [rest] }) }
    const face = (L.FLIP_REACH * Math.abs(rate)) / deg
    bats.push({ n, k, turn: { t0, t1: tH, c: door, r, th: piece, w0, w1, wingBehind: Math.asin(R / r) }, hurl: { t: tH, th: W.th, p: W.X, v: W.v }, wake: tWake, bat: { t: tBat, p: F, n: nF, at: q.at, v: B.w, pace: B.vB }, catch: { t: tC, th: thC, p: B.C, v: B.vC, against }, stops: [[tBat, q.stop], [tC, q.catchStop]] })
    notes.push(['THE SAVE, bat', n, 'taken at degrees', f3((((th0 * deg) % 360) + 360) % 360), 'at', f3(vIn), 'of full', f3(vIn / P.full), 'degrees round', f3(W.d * deg), 'frames round', f3(T * fps), 'thrown at degrees', f3((((W.th * deg) % 360) + 360) % 360), 'at', f3(vOut), 'from', W.X.map(f3), 'frames down', f3(h.T * fps), 'meets the flipper at', F.map(f3), 'the flipper degrees', q.at, 'its swing seconds', q.swing, 'its tip\'s pace', f3(face), 'woken frames before', f3((tBat - tWake) * fps), 'his way into its square degrees', f3(Math.acos(Math.min(1, -dot(unit(h.v), nF))) * deg), 'batted degrees off its square', q.off, 'at', f3(B.vB), 'of full', f3(B.vB / P.full), 'toward', B.w.map(f3), 'balls up', f3(len(sub(B.C, F))), 'frames', f3(B.T * fps), 'meets the circle at degrees', f3(((thC * deg) + 360) % 360), 'part of his way against the turning', f3(against), 'stands on the bat', q.stop ?? 0, 'on the catch', q.catchStop])
    t0 = tC
    th0 = thC
  })
  // the last throw is the caller's (the sling's own turn): on it the flipper falls dead and he passes its tip
  const end = (tH, W) => {
    const n = Q.saveBats.length + 1
    stop(tH, Q.saveLastStop)
    const tDead = tH + Q.saveDeadAfter / fps
    track.push({ t: tDead, a: [up, (rest - up) / fall] }, { t: tDead + fall, a: [rest] })
    name('flipperDead', tDead, 'cue', flip.id)
    const hit = moving.fly(W.X, W.v, 0, tH, W.u - 1 / (fps * 8), null)
    if (hit && !Q.outThrough.includes(hit.th.id)) throw new Error('The save: thrown the last time, with the flipper falling dead he strikes ' + hit.th.id + ' at ' + hit.p.map(f3) + ' frames after the throw ' + f3(hit.T * fps))
    let near = Infinity
    for (let u = 0; u <= W.u; u += 1 / (fps * 16)) { const p = [W.X[0] + W.v[0] * u, W.X[1] + W.v[1] * u + 0.5 * g * u * u]; const q = flipThing.at(p, tH + u); near = Math.min(near, len(sub(p, q)) - R - flipThing.rAt(p, tH + u)) }
    notes.push(['THE SAVE, the last throw', saveName('doorHurl', n), 'stands', Q.saveLastStop, 'the flipper falls dead frames after it', Q.saveDeadAfter, 'in seconds', fall, 'nearest he passes its face, balls', f3(near)])
    return { tDead, near }
  }
  return { t: t0, th: th0, bats, track, flipper: { id: flip.id, index: flip.index }, lastName: saveName('doorHurl', Q.saveBats.length + 1), end }
}
