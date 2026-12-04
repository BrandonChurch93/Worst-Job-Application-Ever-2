#!/usr/bin/env python3
# Round 6 of the slow run: ONE fire through the change (one direction, turned by at most `turn` degrees a film frame; the streak halves each frame as the body comes), life in the body (length by frame, lumps that run to the point, embers shed from the point), heat on the glass by the root, the top kept inside the frame.
import sys
T=sys.argv[1]
def sub(path, pairs):
    s=open(path).read()
    for old,new in pairs:
        assert s.count(old)==1, (path, s.count(old), old[:70])
        s=s.replace(old,new)
    open(path,'w').write(s)

# ---- numbers
sub(T+'/src/table/pinfx.ts', [
 ("wave: [1.2, 2.6, 0.5], band: [2.2, 0.6, 3.0, 0.6],", "past: 10, turn: 22, morph: [0.15, 0.7], half: 9, streak: 5, flick: [0.22, 0.18, 0.08], room: [0.08, 1.2, 0.8], shed: [2, 4, 8], shedGo: [0.05, 0.13, 0.07], glass: [0.3, 0.05, 0.5], wave: [1.2, 30, 0.5], band: [2.2, 0.6, 24, 0.6],"),
 ("swayHz: 2.2, sway: 0.5,", "swayHz: 14, sway: 0.5,"),
 ("flow: [3.2, 4.6], tear: [0.4, 0.8, 0.4],", "flow: [52, 62], tear: [0.5, 0.7, 0.4],"),
 ("tipRed: 0.7, edge: 0.5 }", "tipRed: 0.7, edge: 0.3 }"),
])

# ---- the page: the film frame's number and the rates of the last frames
sub(T+'/src/pages/step3/pinfx.ts', [
 ("export const coilAt = ", "// For the one body of the slow run: the number of the film frame (the same for every sample of a frame, since each slow stretch begins where a film frame begins) and the eased rate of each of the last `RIDE.slowBody.past` film frames, the nearest first.\nexport const slowPast = (time: number): number[] => {\n  const out = [Math.floor(time * 60 / rateAt(sceneOf(Math.max(0, time))) + 1e-4)]\n  let t = time\n  for (let j = 0; j < RIDE.slowBody.past; j++) {\n    t -= rateAt(sceneOf(Math.max(0, t - 1e-6))) / 60\n    out.push(rateNear(t))\n  }\n  return out\n}\nexport const coilAt = "),
 ("[ride, rampAt(time), coil, rateNear(time)]", "[ride, rampAt(time), coil, rateNear(time), ...slowPast(time)]"),
])

# ---- the lights
L=T+'/src/table/real/lights/pinfx.ts'
vert_new = """  vBack = vec3(length(backS.xy) > 0.0001 ? normalize(backS.xy) : vec2(0.0, 1.0), length(backS) / max(backAll, 0.0001));
  // The one body of the slow run (kind 18) carries in its axis the way it points in the picture (x to the right, y up) and how long it is on this film frame, as a share of its length. Its length is cut so that its point stays inside the frame with room to spare, and so that it is never longer past the rim than the cap on a flame; never under a floor, so a ball right at the frame's edge still burns.
  if (aP.w > 17.5) {
    vec4 hc = projectionMatrix * vec4(heroV, 1.0);
    vec2 hn = hc.xy / max(hc.w, 0.0001);
    vec2 rN = 0.5 * uBall * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / max(-heroV.z, 1.0);
    vec2 bw = normalize(aAxis.xy + vec2(0.0, 0.00001));
    float root = ${RIDE.slowBody.root.toFixed(2)};
    float room = ${RIDE.slowBody.room[1]!.toFixed(2)} / rN.y + 1.0 - root;
    if (abs(bw.y) > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.y * sign(bw.y)) / (rN.y * abs(bw.y)) - root);
    if (abs(bw.x) > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.x * sign(bw.x)) / (rN.x * abs(bw.x)) - root);
    float most = ${(1 + RIDE.slowBody.flick[0]! * (1 + RIDE.slowBody.flick[2]!)).toFixed(3)};
    float base = max(min(aP.y, room / most), min(aP.y, ${(RIDE.slowBody.room[2]! * RIDE.slowBody.long).toFixed(2)}));
    vBack = vec3(bw, base * aAxis.z);
  }"""
frag_tail_new = """    a = smoothstep(0.0, ${RIDE.slowBody.edge.toFixed(2)}, dens) * (1.0 - smoothstep(0.85, 1.0, t)) * min(1.0, level);
    rgb = ramp(uClear, h) * a;
    // Heat on the glass by the root: a soft warm light inside the ball's outline on the fire's side, uneven and moving with the licks, nothing at the ball's middle. Light only: it adds and hides nothing.
    float inB = 1.0 - smoothstep(0.9, 1.0, length(p));
    float warmG = inB * (1.0 - a) * smoothstep(${RIDE.slowBody.glass[1]!.toFixed(2)}, ${RIDE.slowBody.glass[2]!.toFixed(2)}, u) * smoothstep(0.55, 0.95, length(p)) * (0.55 + 0.9 * n2) * ${RIDE.slowBody.glass[0]!.toFixed(2)} * min(1.0, level);
    rgb += ramp(uClear, 0.45) * warmG;"""
cpu_old_1162 = "      const bodyK = Math.min(1, Math.max(0, (slowRun - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!)))\n      const tonguesK = 1 - Math.min(1, Math.max(0, (slowRun - RIDE.slowBody.gone[0]!) / (RIDE.slowBody.gone[1]! - RIDE.slowBody.gone[0]!)))\n      if (bodyK > 0 && level * ride > 0) put(5, P[0], P[1], P[2], 0, 0, 0, RIDE.slowBody.size * BALL, RIDE.slowBody.long, 0.37, 18, level * ride * bodyK, 0, 0, 0)\n"
cpu_new = """      // ONE fire through the change: as the film slows, the streak's light halves on each film frame (RIDE.slowBody.half frames of ease) and the body comes with what the streak loses, in the streak's place, as long as the streak is seen and pointing the way it points.
      const tonguesRaw = slowRun <= 0 ? 1 : Math.pow(0.5, slowRun * RIDE.slowBody.half)
      const tonguesK = tonguesRaw < 0.02 ? 0 : tonguesRaw
      const bodyK = 1 - tonguesK
      if (bodyK > 0 && level * ride > 0) {
        // The picture's axes at the ball: toward the lens, up and to the right.
        const lens = ctx.byId.get('fx.hero')
        const eye = lens && lens.v ? local(z, lens.v[0]!, lens.v[1]!, lens.v[2]!) : [P[0], P[1], P[2] + 1]
        let ex = eye[0]! - P[0]
        let ey = eye[1]! - P[1]
        let ez = eye[2]! - P[2]
        const el = Math.hypot(ex, ey, ez) || 1
        ex /= el; ey /= el; ez /= el
        let ux = -ex * ez
        let uy = -ey * ez
        let uz = 1 - ez * ez
        const ul = Math.hypot(ux, uy, uz) || 1
        ux /= ul; uy /= ul; uz /= ul
        const rx = uy * ez - uz * ey
        const ry = uz * ex - ux * ez
        const rz = ux * ey - uy * ex
        // The way the fire points in the picture, found anew for each of the last film frames from where the ball was then, and turned from each to the next by no more than RIDE.slowBody.turn degrees: nothing is kept from frame to frame, and the fire never swings round in one frame. At full pace it is the streak's way (back along the way he came); on the slow run it leans to the side he came from and stands up where he comes at the lens.
        const rates = ctx.byId.get('pinfx.ride')?.v
        const most = RIDE.slowBody.turn * Math.PI / 180
        let ang = 0
        let seenNow = 1
        let morphNow = 1
        for (let j = RIDE.slowBody.past; j >= 0; j--) {
          const rj = j === 0 ? rate : (rates?.[4 + j] ?? rate)
          const sj = Math.min(1, 2 * (1 - rj))
          along(path, j / TRACK.hz, WAS)
          along(path, j / TRACK.hz + 2 / TRACK.hz + (RIDE.slowBack - 2 / TRACK.hz) * sj, B)
          let wx = B[0] - WAS[0]
          let wy = B[1] - WAS[1]
          let wz = B[2] - WAS[2]
          const wl = Math.hypot(wx, wy, wz) || 1
          wx /= wl; wy /= wl; wz /= wl
          // The streak: back along the way he came, a little risen.
          const lift = RIDE.rise + RIDE.slowRise * (1 - rj)
          const sa = wx * rx + wy * ry + (wz + lift) * rz
          const sb = wx * ux + wy * uy + (wz + lift) * uz
          const sl = Math.hypot(sa, sb)
          // The body: the side he came from as far as the picture sees it, and upward.
          const ba = wx * rx + wy * ry + wz * rz
          const bb = wx * ux + wy * uy + wz * uz
          const share = Math.hypot(ba, bb)
          const sees = Math.min(1, Math.max(0, (share - 0.1) / 0.4))
          const lean = sees * sees * (3 - 2 * sees) / (share || 1)
          let qa = ba * lean
          let qb = bb * lean + RIDE.slowBody.rise
          const ql = Math.hypot(qa, qb) || 1
          qa /= ql; qb /= ql
          const mj = Math.min(1, Math.max(0, (sj - RIDE.slowBody.morph[0]!) / (RIDE.slowBody.morph[1]! - RIDE.slowBody.morph[0]!)))
          const morph = mj * mj * (3 - 2 * mj)
          const ta = (sl > 0.0001 ? sa / sl : 0) * (1 - morph) + qa * morph
          const tb = (sl > 0.0001 ? sb / sl : 1) * (1 - morph) + qb * morph
          const raw = Math.atan2(tb, ta)
          if (j === RIDE.slowBody.past) ang = raw
          else {
            let d = raw - ang
            d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI
            ang += Math.max(-most, Math.min(most, d))
          }
          if (j === 0) { seenNow = Math.min(1, sl); morphNow = morph }
        }
        const ca = Math.cos(ang)
        const cb = Math.sin(ang)
        // Its length past its root, in ball radii: the streak's as the picture sees it, shrinking to the body's own.
        const long = Math.max(RIDE.slowBody.long, RIDE.slowBody.streak * seenNow) * (1 - morphNow) + RIDE.slowBody.long * morphNow
        // Life: on each film frame the point stands at another length (up, back, down, back: a fifth of it each step), the same through all the samples of a frame.
        const frameNo = rates?.[4] ?? Math.floor(time * 60)
        const flick = (n: number): number => { const m = ((n % 4) + 4) % 4; return 1 + (m === 1 ? RIDE.slowBody.flick[0]! : m === 3 ? -RIDE.slowBody.flick[1]! : 0) * (1 - RIDE.slowBody.flick[2]! + 2 * RIDE.slowBody.flick[2]! * chance(n, 252)) }
        const size = Math.max(RIDE.slowBody.size, (RIDE.slowBody.root + long * 1.3 + 0.4) / 2)
        put(5, P[0], P[1], P[2], ca, cb, flick(frameNo), size * BALL, long, 0.37, 18, level * ride * bodyK, 0, 0, 0)
        // Embers shed from the point: a few on each film frame, each gone in RIDE.slowBody.shed[2] frames. They stay where they were shed, climb and cool, so the ball leaves them behind.
        for (let k = 0; k < RIDE.slowBody.shed[2]!; k++) {
          const born = frameNo - k
          const count = RIDE.slowBody.shed[0]! + Math.floor(chance(born, 253) * (RIDE.slowBody.shed[1]! - RIDE.slowBody.shed[0]! + 0.999))
          along(path, k / TRACK.hz, WAS)
          const tipAt = (RIDE.slowBody.root + long * flick(born) * 0.92) * BALL / 2
          const a01 = (k + 0.5) / RIDE.slowBody.shed[2]!
          for (let i = 0; i < count; i++) {
            const key = born * 7 + i
            const go = span(RIDE.slowBody.shedGo, chance(key, 254)) * BALL
            const aside = (chance(key, 255) - 0.5) * 2 * RIDE.slowBody.shedGo[2]! * BALL
            const off = (chance(key, 256) - 0.5) * 0.3 * BALL
            // Per film frame: along the fire's way and upward, and a little to one side.
            const va = ca * 0.5 * go + aside
            const vb = (cb * 0.5 + 0.6) * go
            const pa = ca * tipAt - cb * off + va * (k + 0.5)
            const pb = cb * tipAt + ca * off + vb * (k + 0.5)
            put(6, WAS[0] + rx * pa + ux * pb, WAS[1] + ry * pa + uy * pb, WAS[2] + rz * pa + uz * pb, (rx * va + ux * vb) * 1.5, (ry * va + uy * vb) * 1.5, (rz * va + uz * vb) * 1.5, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 257)), a01, chance(key, 258), 2, level * ride * bodyK * (1 - 0.5 * a01), 0, 0)
          }
        }
      }
"""
sub(L, [
 ("  vec3 ax = (modelViewMatrix * vec4(aAxis, 0.0)).xyz;\n", "  // The one body of the slow run (kind 18) is a round piece: what rides in its axis is told below.\n  vec3 ax = (modelViewMatrix * vec4(aAxis * (1.0 - step(17.5, aP.w)), 0.0)).xyz;\n"),
 ("  float round = max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5));\n", "  float round = max(max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5)), step(17.5, aP.w));\n"),
 ("  vBack = vec3(length(backS.xy) > 0.0001 ? normalize(backS.xy) : vec2(0.0, 1.0), length(backS) / max(backAll, 0.0001));", vert_new),
 ("    vec2 bk = normalize(vBack.xy * smoothstep(0.1, 0.5, vBack.z) + vec2(0.0, ${RIDE.slowBody.rise.toFixed(2)}));\n", "    vec2 bk = normalize(vBack.xy + vec2(0.0, 0.00001));\n"),
 ("    float far = age;\n    float u = dot(p, bk);\n", "    float far = max(vBack.z, 0.2);\n    float u = dot(p, bk);\n"),
 ("    a = smoothstep(0.0, ${RIDE.slowBody.edge.toFixed(2)}, dens) * (1.0 - smoothstep(0.85, 1.0, t)) * min(1.0, level);\n    rgb = ramp(uClear, h) * a;", frag_tail_new),
 (cpu_old_1162, cpu_new),
 ("const P: [number, number, number] = [0, 0, 0]\n", "const P: [number, number, number] = [0, 0, 0]\nconst WAS: [number, number, number] = [0, 0, 0]\n"),
])
print('p_sp21 applied to', T)
