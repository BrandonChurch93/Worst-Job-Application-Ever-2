#!/usr/bin/env python3
# Round 6 of the slow run, laid on the round 5 files: ONE fire through the change. The way it points in the picture is found in the shader, with the true view, from where the ball was on the last film frames, and turned by at most `turn` degrees a frame; the streak's light halves each frame as the body comes in its place. Life in the body: its length by frame, lumps that run to the point, embers shed from the point. Heat on the glass by the root. Its point kept inside the frame.
import sys
T=sys.argv[1]
def sub(path, pairs):
    s=open(path).read()
    for old,new in pairs:
        assert s.count(old)==1, (path, s.count(old), old[:70])
        s=s.replace(old,new)
    open(path,'w').write(s)

sub(T+'/src/table/pinfx.ts', [
 ("wave: [1.2, 2.6, 0.5], band: [2.2, 0.6, 3.0, 0.6],", "past: 10, turn: 22, morph: [0.15, 0.7], half: 9, streak: 5, flick: [0.22, 0.18, 0.08], room: [0.08, 1.2, 0.8], shed: [2, 4, 8], shedGo: [0.1, 0.26, 0.14], shedAt: [0.92, 0.6], glass: [0.3, 0.05, 0.5], wave: [1.2, 30, 0.5], band: [2.2, 0.6, 24, 0.6],"),
 ("swayHz: 2.2, sway: 0.5,", "swayHz: 14, sway: 0.5,"),
 ("flow: [3.2, 4.6], tear: [0.4, 0.8, 0.4],", "flow: [52, 62], tear: [0.5, 0.7, 0.4],"),
 ("tipRed: 0.7, edge: 0.5 }", "tipRed: 0.7, edge: 0.3 }"),
])

sub(T+'/src/pages/step3/pinfx.ts', [
 ("export const coilAt = ", "// For the one fire of the slow run: the number of the film frame (the same for every sample of a frame, since each slow stretch begins where a film frame begins) and the eased rate of each of the last film frames, the nearest first: as many as the fire's way is turned over (`RIDE.slowBody.past`) and its embers live (`RIDE.slowBody.shed`).\nexport const slowPast = (time: number): number[] => {\n  const out = [Math.floor(time * 60 / rateAt(sceneOf(Math.max(0, time))) + 1e-4)]\n  let t = time\n  for (let j = 0; j < RIDE.slowBody.past + RIDE.slowBody.shed[2]!; j++) {\n    t -= rateAt(sceneOf(Math.max(0, t - 1e-6))) / 60\n    out.push(rateNear(t))\n  }\n  return out\n}\nexport const coilAt = "),
 ("[ride, rampAt(time), coil, rateNear(time)]", "[ride, rampAt(time), coil, rateNear(time), ...slowPast(time)]"),
])

L=T+'/src/table/real/lights/pinfx.ts'
vert_ax = """  // The one body of the slow run (kind 18) is a round piece, and an ember shed from its point (kind 2 with a seed of 10 or more) is put by the picture: what rides in their axes is told below.
  float body = step(17.5, aP.w);
  float shed = step(1.5, aP.w) * step(aP.w, 2.5) * step(9.5, aP.z);
  vec3 ax = (modelViewMatrix * vec4(aAxis * (1.0 - max(body, shed)), 0.0)).xyz;
  // The way the one fire of the slow run points in the picture (x to the right, y up), and its length past its root in ball radii. It is found anew for each of the last film frames from the way the ball came then (uPast: that way, and how slow the film was), and turned from each to the next by no more than a set angle: nothing is kept from frame to frame, and the fire never swings round in one frame. At full pace it is the streak's way, back along the way he came and as long as the streak is seen; on the slow run it leans to the side he came from and stands up where he comes at the lens.
  vec3 wayB = vec3(0.0, 1.0, ${RIDE.slowBody.long.toFixed(2)});
  if (body + shed > 0.5) {
    vec3 hv = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
    vec3 eh = normalize(-hv);
    vec3 upV = (modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;
    float k0 = shed > 0.5 ? aAxis.z : 0.0;
    float ang = 0.0;
    float seenS = 1.0;
    float morphS = 1.0;
    for (int i = 0; i <= ${RIDE.slowBody.past}; i++) {
      vec4 pj = uPast[int(k0 + float(${RIDE.slowBody.past} - i) + 0.5)];
      vec3 w = (modelViewMatrix * vec4(pj.xyz, 0.0)).xyz;
      vec3 s3 = w + upV * (${RIDE.rise.toFixed(2)} + ${(RIDE.slowRise * 0.5).toFixed(3)} * pj.w);
      s3 -= eh * dot(s3, eh);
      vec3 b3 = w - eh * dot(w, eh);
      vec2 q2 = normalize((length(b3.xy) > 0.0001 ? normalize(b3.xy) : vec2(0.0, 1.0)) * smoothstep(0.1, 0.5, length(b3)) + vec2(0.0, ${RIDE.slowBody.rise.toFixed(2)}));
      float mo = smoothstep(${RIDE.slowBody.morph[0]!.toFixed(2)}, ${RIDE.slowBody.morph[1]!.toFixed(2)}, pj.w);
      vec2 t2 = mix(length(s3.xy) > 0.0001 ? normalize(s3.xy) : vec2(0.0, 1.0), q2, mo);
      float raw = atan(t2.y, t2.x + 0.00001);
      if (i == 0) ang = raw;
      else {
        float d = raw - ang;
        d -= floor(d / 6.2832 + 0.5) * 6.2832;
        ang += clamp(d, -${(RIDE.slowBody.turn * Math.PI / 180).toFixed(4)}, ${(RIDE.slowBody.turn * Math.PI / 180).toFixed(4)});
      }
      if (i == ${RIDE.slowBody.past}) {
        seenS = min(1.0, length(s3));
        morphS = mo;
      }
    }
    wayB = vec3(cos(ang), sin(ang), mix(max(${RIDE.slowBody.long.toFixed(2)}, ${RIDE.slowBody.streak.toFixed(2)} * seenS), ${RIDE.slowBody.long.toFixed(2)}, morphS));
    if (shed > 0.5) {
      // An ember shed from the point: it is put where the ball was when it left the point (its place), at the point as it stood then (axis x: the share of the length, y: to one side, in radii), and has flown since (axis z: film frames) along the fire's way and upward (aQ.z: radii a frame) and to one side (aQ.w).
      vec2 vel = wayB.xy * 0.5 * aQ.z + vec2(aQ.w, 0.6 * aQ.z);
      vec2 off2 = wayB.xy * (${RIDE.slowBody.root.toFixed(2)} + wayB.z * aAxis.x) + vec2(-wayB.y, wayB.x) * aAxis.y + vel * (aAxis.z + 0.5);
      c.xyz += vec3(off2, 0.0) * 0.5 * uBall;
      toEye = normalize(-c.xyz);
      ax = vec3(vel, 0.0) * 0.75 * uBall;
    }
  }
"""
vert_back = """  vBack = vec3(length(backS.xy) > 0.0001 ? normalize(backS.xy) : vec2(0.0, 1.0), length(backS) / max(backAll, 0.0001));
  // The body's length on this film frame (axis z: its share) is cut so that its point stays inside the frame with room to spare, and so that it is never longer past the rim than the cap on a flame; never under a floor, so a ball right at the frame's edge still burns.
  if (body > 0.5) {
    vec4 hc = projectionMatrix * vec4(heroV, 1.0);
    vec2 hn = hc.xy / max(hc.w, 0.0001);
    vec2 rN = 0.5 * uBall * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / max(-heroV.z, 1.0);
    float rootB = ${RIDE.slowBody.root.toFixed(2)};
    float room = ${RIDE.slowBody.room[1]!.toFixed(2)} / rN.y + 1.0 - rootB;
    if (abs(wayB.y) > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.y * sign(wayB.y)) / (rN.y * abs(wayB.y)) - rootB);
    if (abs(wayB.x) > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.x * sign(wayB.x)) / (rN.x * abs(wayB.x)) - rootB);
    float base = max(min(wayB.z, room / ${(1 + 0.22 * 1.08).toFixed(3)}), min(wayB.z, ${(0.8 * 2.3).toFixed(2)}));
    vBack = vec3(wayB.xy, base * aAxis.z);
  }"""
vert_back = vert_back.replace("${(1 + 0.22 * 1.08).toFixed(3)}", "${(1 + RIDE.slowBody.flick[0]! * (1 + RIDE.slowBody.flick[2]!)).toFixed(3)}").replace("${(0.8 * 2.3).toFixed(2)}", "${(RIDE.slowBody.room[2]! * RIDE.slowBody.long).toFixed(2)}")
frag_tail_new = """    a = smoothstep(0.0, ${RIDE.slowBody.edge.toFixed(2)}, dens) * (1.0 - smoothstep(0.85, 1.0, t)) * min(1.0, level);
    rgb = ramp(uClear, h) * a;
    // Heat on the glass by the root: a soft warm light inside the ball's outline on the fire's side, uneven and moving with the licks, nothing at the ball's middle. Light only: it adds and hides nothing.
    float inB = 1.0 - smoothstep(0.9, 1.0, length(p));
    float warmG = inB * (1.0 - a) * smoothstep(${RIDE.slowBody.glass[1]!.toFixed(2)}, ${RIDE.slowBody.glass[2]!.toFixed(2)}, u) * smoothstep(0.55, 0.95, length(p)) * (0.55 + 0.9 * n2) * ${RIDE.slowBody.glass[0]!.toFixed(2)} * min(1.0, level);
    rgb += ramp(uClear, 0.45) * warmG;"""
cpu_old = "      const bodyK = Math.min(1, Math.max(0, (slowRun - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!)))\n      const tonguesK = 1 - Math.min(1, Math.max(0, (slowRun - RIDE.slowBody.gone[0]!) / (RIDE.slowBody.gone[1]! - RIDE.slowBody.gone[0]!)))\n      if (bodyK > 0 && level * ride > 0) put(5, P[0], P[1], P[2], 0, 0, 0, RIDE.slowBody.size * BALL, RIDE.slowBody.long, 0.37, 18, level * ride * bodyK, 0, 0, 0)\n"
cpu_new = """      // ONE fire through the change: as the film slows, the streak's light halves on each film frame (RIDE.slowBody.half frames of ease) and the body comes with what the streak loses, in the streak's place, as long as the streak is seen and pointing the way it points.
      const tonguesRaw = slowRun <= 0 ? 1 : Math.pow(0.5, slowRun * RIDE.slowBody.half)
      const tonguesK = tonguesRaw < 0.02 ? 0 : tonguesRaw
      const bodyK = 1 - tonguesK
      if (bodyK > 0 && level * ride > 0) {
        // The way the ball came on each of the last film frames, and how slow the film was then: the shader turns the fire's way from these (see wayB there).
        const rates = ctx.byId.get('pinfx.ride')?.v
        const ways = b.mat.uniforms.uPast!.value as THREE.Vector4[]
        for (let j = 0; j < ways.length; j++) {
          const rj = j === 0 ? rate : (rates?.[4 + j] ?? rate)
          const sj = Math.min(1, 2 * (1 - rj))
          along(path, j / TRACK.hz, WAS)
          along(path, j / TRACK.hz + 2 / TRACK.hz + (RIDE.slowBack - 2 / TRACK.hz) * sj, B)
          const wx = B[0] - WAS[0]
          const wy = B[1] - WAS[1]
          const wz = B[2] - WAS[2]
          const wl = Math.hypot(wx, wy, wz) || 1
          ways[j]!.set(wx / wl, wy / wl, wz / wl, sj)
        }
        // Life: on each film frame the point stands at another length (up, back, down, back: a fifth of it each step), the same through all the samples of a frame.
        const frameNo = rates?.[4] ?? Math.floor(time * 60)
        const flick = (n: number): number => { const m = ((n % 4) + 4) % 4; return 1 + (m === 1 ? RIDE.slowBody.flick[0]! : m === 3 ? -RIDE.slowBody.flick[1]! : 0) * (1 - RIDE.slowBody.flick[2]! + 2 * RIDE.slowBody.flick[2]! * chance(n, 252)) }
        const size = slowRun < RIDE.slowBody.morph[1]! ? Math.max(RIDE.slowBody.size, (RIDE.slowBody.root + RIDE.slowBody.streak * 1.3 + 0.4) / 2) : RIDE.slowBody.size
        put(5, P[0], P[1], P[2], 0, 0, flick(frameNo), size * BALL, RIDE.slowBody.long, 0.37, 18, level * ride * bodyK, 0, 0, 0)
        // Embers shed from the point: a few on each film frame, each gone in RIDE.slowBody.shed[2] frames. They stay where they were shed, climb and cool, so the ball leaves them behind.
        for (let k = 0; k < RIDE.slowBody.shed[2]!; k++) {
          const born = frameNo - k
          const count = RIDE.slowBody.shed[0]! + Math.floor(chance(born, 253) * (RIDE.slowBody.shed[1]! - RIDE.slowBody.shed[0]! + 0.999))
          along(path, k / TRACK.hz, WAS)
          const a01 = (k + 0.5) / RIDE.slowBody.shed[2]!
          for (let i = 0; i < count; i++) {
            const key = born * 7 + i
            put(6, WAS[0], WAS[1], WAS[2], flick(born) * RIDE.slowBody.shedAt[0]!, (chance(key, 256) - 0.5) * RIDE.slowBody.shedAt[1]!, k, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 257)), a01, 10 + chance(key, 258), 2, level * ride * bodyK * (1 - 0.5 * a01), 0, span(RIDE.slowBody.shedGo, chance(key, 254)), (chance(key, 255) - 0.5) * 2 * RIDE.slowBody.shedGo[2]!)
          }
        }
      }
"""
sub(L, [
 ("uniform vec3 uBack;\nuniform float uStand;", "uniform vec3 uBack;\nuniform vec4 uPast[${RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1}];\nuniform float uStand;"),
 ("  vec3 ax = (modelViewMatrix * vec4(aAxis, 0.0)).xyz;\n", vert_ax),
 ("  float round = max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5));\n", "  float round = max(max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5)), body) * (1.0 - shed);\n"),
 ("  vBack = vec3(length(backS.xy) > 0.0001 ? normalize(backS.xy) : vec2(0.0, 1.0), length(backS) / max(backAll, 0.0001));", vert_back),
 ("    vec2 bk = normalize(vBack.xy * smoothstep(0.1, 0.5, vBack.z) + vec2(0.0, ${RIDE.slowBody.rise.toFixed(2)}));\n", "    vec2 bk = normalize(vBack.xy + vec2(0.0, 0.00001));\n"),
 ("    float far = age;\n    float u = dot(p, bk);\n", "    float far = max(vBack.z, 0.2);\n    float u = dot(p, bk);\n"),
 ("    a = smoothstep(0.0, ${RIDE.slowBody.edge.toFixed(2)}, dens) * (1.0 - smoothstep(0.85, 1.0, t)) * min(1.0, level);\n    rgb = ramp(uClear, h) * a;", frag_tail_new),
 (cpu_old, cpu_new),
 ("const P: [number, number, number] = [0, 0, 0]\n", "const P: [number, number, number] = [0, 0, 0]\nconst WAS: [number, number, number] = [0, 0, 0]\n"),
 ("uBack: { value: new THREE.Vector3() } }", "uBack: { value: new THREE.Vector3() }, uPast: { value: Array.from({ length: RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1 }, () => new THREE.Vector4(0, 0, 1, 0)) } }"),
 ("      m.mat.uniforms.uBack!.value.copy(b.mat.uniforms.uBack!.value)\n", "      m.mat.uniforms.uBack!.value.copy(b.mat.uniforms.uBack!.value)\n      for (let j = 0; j < (b.mat.uniforms.uPast!.value as THREE.Vector4[]).length; j++) (m.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!.copy((b.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!)\n"),
])
print('p_sp22 applied to', T)
