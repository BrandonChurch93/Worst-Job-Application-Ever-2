#!/usr/bin/env python3
# apply10d.py TREE: on top of 10c: the embers leave the outer half of the fire as it stood when they were shed, fly on along its way and fall; born on the first frames of the slow stretch only.
import sys
T = '/home/user/workspace/' + sys.argv[1] + '/'
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:90])
    return s.replace(old, new)
p = T + 'src/table/pinfx.ts'; s = open(p).read()
s = sub(s, "shedBig: 5, shedEdge: [0.12, 0.45], shedClear: [1.05, 1.3],", "shedBig: 3.2, shedEdge: [0.12, 0.45], shedClear: [1.05, 1.3], shedBorn: [1, 8], shedAt: [0.55, 0.85, 0.35], shedSeen: [1, 2.2],")
s = sub(s, "shed: [1, 2, 8], shedThrow: [1.15, 0.3],", "shed: [1, 1, 6],")
s = sub(s, "shedGo: [0.05, 0.02, 0.07, 0.012]", "shedGo: [0.05, 0.14, 0.26, 0.012]")
open(p, 'w').write(s)
p = T + 'src/table/real/lights/pinfx.ts'; s = open(p).read()
s = sub(s, "    float k0 = 0.0;\n", "    // An ember is put by the fire as it stood when the ember was shed (aQ.w: that many places of the way behind this one).\n    float k0 = shed > 0.5 ? floor(aQ.w + 0.5) : 0.0;\n")
a = s.index("    if (shed > 0.5) {\n      // An ember thrown off behind him")
b = s.index("  // The corona is a round piece whose axis is the way the ball goes")
s = s[:a] + """    if (shed > 0.5) {
      // An ember shed from the fire's outer half: it is put by the ball, on the fire as it stood when the ember was shed (axis x: the share of the fire's length, y: to one side, in radii). Since then (axis z: film frames) it has flown on along that way (aQ.z: radii a frame), drifted a little to one side (by its seed) and fallen (RIDE.slowBody.shedGo[3]: radii a frame, each frame). It is not drawn while it is young and still over the flame (RIDE.slowBody.shedSeen: from what age to what age, in film frames, it comes to its size), and nothing of it is drawn inside the outline of the ball (RIDE.slowBody.shedClear: from where to where, in radii from the ball's middle).
      vec2 side2 = vec2(-wayB.y, wayB.x);
      float drift = (fract(aP.z * 37.7) - 0.5) * ${(2 * RIDE.slowBody.shedGo[0]!).toFixed(3)};
      vec2 vel = wayB.xy * aQ.z + side2 * drift - vec2(0.0, ${(2 * RIDE.slowBody.shedGo[3]!).toFixed(4)} * aAxis.z);
      vec2 off2 = wayB.xy * (${RIDE.slowBody.root.toFixed(2)} + wayB.z * aAxis.x + aQ.z * aAxis.z) + side2 * (aAxis.y + drift * aAxis.z) - vec2(0.0, ${RIDE.slowBody.shedGo[3]!.toFixed(4)} * aAxis.z * aAxis.z);
      c.xyz = hv + vec3(off2, 0.0) * 0.5 * uBall;
      toEye = normalize(-c.xyz);
      ax = vec3(normalize(vel + vec2(0.0, 0.00001)), 0.0) * 0.02 * uBall;
      shedOut = smoothstep(${RIDE.slowBody.shedClear[0]!.toFixed(2)}, ${RIDE.slowBody.shedClear[1]!.toFixed(2)}, length(off2)) * smoothstep(${RIDE.slowBody.shedSeen[0]!.toFixed(2)}, ${RIDE.slowBody.shedSeen[1]!.toFixed(2)}, aAxis.z);
    }
  }
""" + s[b:]
a = s.index("        // Embers thrown off behind him: RIDE.slowBody.shed[0]")
b = s.index("      for (let k = 0; k < RIDE.hug; k++) {")
s = s[:a] + """        // Embers shed from the fire's outer half: RIDE.slowBody.shed[0] on every shed[1]-th film frame, each gone in shed[2] frames, and only on the first film frames of a slow stretch (RIDE.slowBody.shedBorn: from which to which, counted from the stretch's beginning), so none is left when the lens cuts. An ember leaves the fire between RIDE.slowBody.shedAt[0] and shedAt[1] of its length, up to shedAt[2] radii to one side, flies on along the fire's way (RIDE.slowBody.shedGo[1] to shedGo[2] radii a frame), drifts a little to one side (shedGo[0]), falls (shedGo[3]), cools and dies.
        for (let k = 0; k < RIDE.slowBody.shed[2]!; k++) {
          const born = frameNo - k
          if (((born % RIDE.slowBody.shed[1]!) + RIDE.slowBody.shed[1]!) % RIDE.slowBody.shed[1]! !== 0) continue
          // At the stretch's beginning the count grows from frame to frame; at its end it falls.
          const count = nearOf(k)
          if (count < RIDE.slowBody.shedBorn[0]! || count > RIDE.slowBody.shedBorn[1]! || nearOf(k + 1) !== count - 1) continue
          const a01 = Math.min(1, (k + lead) / RIDE.slowBody.shed[2]!)
          for (let i = 0; i < RIDE.slowBody.shed[0]!; i++) {
            const key = born * 7 + i
            put(6, P[0], P[1], P[2], RIDE.slowBody.shedAt[0]! + (RIDE.slowBody.shedAt[1]! - RIDE.slowBody.shedAt[0]!) * chance(key, 256), (chance(key, 255) - 0.5) * 2 * RIDE.slowBody.shedAt[2]!, k + lead, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 257)), a01, 10 + chance(key, 258), 2, level * ride * bodyK * (1 - 0.5 * a01), 0, RIDE.slowBody.shedGo[1]! + (RIDE.slowBody.shedGo[2]! - RIDE.slowBody.shedGo[1]!) * chance(key, 254), Math.round(k * rate))
          }
        }
      }
""" + s[b:]
open(p, 'w').write(s)
print('applied 10d to', sys.argv[1])
