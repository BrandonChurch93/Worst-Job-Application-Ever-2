// THE DOOR'S BOUT (ruling T129 c, part a): after the backhand's catch the revolving door does not let him go. Round after round a wing takes him round the
// post, lets him go at a slingshot (doorFling.k), the slingshot kicks him back (slingBack.k) and the next wing meets him head on (doorCatch.k). The rounds
// are the plan's list boutRounds; with the right slingshot and the left one in turn his road is a figure of eight through the door.
// This file is called by span 5 behind the plan's switch hqBout; without the switch nothing of it runs and the take is as it was.
// One round is the backhand's own reckoning: the place on the door's circle from which, let go along the circle, he strikes the slingshot's face on the
// plan's frame; then the pace of the kick that brings him back to the circle on the plan's frame. Nothing carries him at rest: along the circle his pace
// rises evenly from what the wing's blow leaves him to the pace it lets him go at.

// every name of the bout is built here: the first of a kind is bare (the backhand's own), the later ones carry their number
export const boutName = (kind, k) => (k <= 1 ? kind : kind + '.' + k)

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
