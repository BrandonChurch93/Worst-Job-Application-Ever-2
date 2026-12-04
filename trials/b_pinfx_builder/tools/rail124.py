R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:60], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "wires: 0, corona: 0,", "wires: 0, corona: 0, splay: 0.3, clearOf: 1.6, shine: [[58.15, 40], [36, 10]], shineLong: 3.2, shineWide: 1.5, shineLift: 9, shineLevel: 1,")
sub(C, "hugLong: [1.1, 2.8],", "hugLong: [0.9, 3.1],")
sub(C, "On the ride the glow laid along the wires is drawn", "The chrome is a mirror, so a lamp gives it only a pin of light: the fire's reflection is drawn on it, a thin broken warm line (`shineWide` page pixels to each side, thinner than the wire, `shineLift` nearer the lens, `shineLevel` strong) along each of the ramp's wires (`shine`: how far to each side of the ball's way and how far over its foot each pair lies) for `shineLong` balls back from the ball, strongest beside the fire. The tongues at the glass lean out from the way the ball came by `splay`. A tongue or a thread of smoke that points at the lens is not cut by the parts of the ramp that stand within `clearOf` balls before it (it is tested for depth that much nearer the lens, its place and size unchanged), and such a thread of smoke thins away: seen end-on it is a dark bar. On the ride the glow laid along the wires is drawn")
# VERT: depth pull for end-on wire fire
sub(L, "  vBig = uBall * projectionMatrix[1][1] / max(-c.z, 1.0);\n  gl_Position = projectionMatrix * vec4(p, 1.0);\n",
"""  vBig = uBall * projectionMatrix[1][1] / max(-c.z, 1.0);
  gl_Position = projectionMatrix * vec4(p, 1.0);
  // A piece of the fire on the wire that points at the lens is tested for depth nearer the lens than it stands, so the parts of the ramp right round the ball do not cut it into blocks. Its place and its size in the picture stay.
  float wireFire = max(step(15.5, aP.w), step(0.5, aP.w) * step(aP.w, 1.5) * step(aQ.w, -0.5));
  float pull = min(uBall * ${RIDE.clearOf.toFixed(2)} * (1.0 - vFore) * wireFire, 0.6 * max(-p.z - 1.0, 0.0));
  vec4 nearer = projectionMatrix * vec4(p + normalize(-p) * pull, 1.0);
  gl_Position.z = nearer.z / nearer.w * gl_Position.w;
""")
# vFore for kind 16 is after the fan: need the true end-on share. Use seen (before the fan) instead.
sub(L, "(1.0 - vFore) * wireFire", "(1.0 - seen) * wireFire")
# smoke end-on thins
sub(L, "    a = min(a, mix(1.0, 0.9, lean));\n", "    a = min(a, mix(1.0, 0.9, lean));\n    // A thread of the wire's smoke that points at the lens is a dark bar across the picture: it thins away.\n    a *= mix(1.0, smoothstep(0.25, 0.7, vFore), lean);\n")
# tongue: less even
sub(L, "let ax = rx * 0.55 + hbx\n        let ay = ry * 0.55 + hby", "let ax = rx * RIDE.splay + hbx\n        let ay = ry * RIDE.splay + hby")
sub(L, "float dens = body * 1.15 - n * (0.25 + 0.8 * y) - (streak - 0.5) * 0.5 * (0.4 + y);", "float dens = body * 1.15 - n * (0.3 + 0.95 * y) - (streak - 0.5) * 0.7 * (0.4 + y);")
# frag kind 9: shine
sub(L, """    float x = abs(vUv.x);
    float n = fbm(vec2(vUv.y * 2.3 + seed * 31.0, seed * 7.0 + uTime * 1.3));
    float core = pow(max(0.0, 1.0 - x), 1.6) * smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)) * (0.55 + 0.75 * n);
""", """    float x = abs(vUv.x);
    float n = fbm(vec2(vUv.y * 2.3 + seed * 31.0, seed * 7.0 + uTime * 1.3));
    float core = pow(max(0.0, 1.0 - x), 1.6) * smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)) * (0.55 + 0.75 * n);
    // The fire's reflection in the chrome (a piece whose second number is 1): a thin warm line on the wire, thinner than the wire, broken along its length and flickering, strongest beside the fire. It is light on the metal, so the wire shows through it.
    float shine = step(0.5, age);
    float brk = smoothstep(0.34, 0.6, fbm(vec2(vUv.y * 1.3 + seed * 31.0 - uTime * 5.0, seed * 7.0)));
    float line = pow(max(0.0, 1.0 - x), 1.2) * smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)) * brk * vQ.z * level;
""")
sub(L, """    a = clamp(core * 1.5, 0.0, 1.0) * show * level * 0.75;
    rgb = hot * core * 1.5 * show * level * (0.85 + 0.15 * sin(uTime * 23.0 + seed * 40.0));
""", """    a = mix(clamp(core * 1.5, 0.0, 1.0) * show * level * 0.75, clamp(line, 0.0, 1.0) * 0.5, shine);
    rgb = mix(hot * core * 1.5 * show * level * (0.85 + 0.15 * sin(uTime * 23.0 + seed * 40.0)), mix(vec3(1.25, 0.32, 0.03), vec3(1.5, 0.85, 0.25), clamp(line, 0.0, 1.0)) * line, shine);
""")
# TS: shine pieces
sub(L, "      // Small embers thrown back along the way it came, cooling to red.\n", """      // The fire's reflection in the chrome of the ramp's wires beside it.
      for (let j = 0; j < TRACK.points - 1 && j / TRACK.hz < since && far[j]! < RIDE.shineLong * BALL; j++) {
        along(path, j / TRACK.hz, P)
        along(path, (j + 1) / TRACK.hz, B)
        const dx = B[0] - P[0]
        const dy = B[1] - P[1]
        const fl = Math.hypot(dx, dy)
        if (fl < 0.5) continue
        const t = far[j]! / (RIDE.shineLong * BALL)
        const near = (0.45 + 0.55 * Math.min(1, t * 4)) * (1 - t)
        for (let w = 0; w < RIDE.shine.length; w++) {
          for (const side of [-1, 1]) {
            const ox = (-dy / fl) * side * (RIDE.shine[w]![0]! - 1)
            const oy = (dx / fl) * side * (RIDE.shine[w]![0]! - 1)
            put(2, P[0] + ox - dx * 0.45, P[1] + oy - dy * 0.45, P[2] - BALL / 2 + RIDE.shine[w]![1]! - (B[2] - P[2]) * 0.45, dx * 1.9, dy * 1.9, (B[2] - P[2]) * 1.9, RIDE.shineWide, 1, chance(j * 4 + w * 2 + (side + 1) / 2, 241), 9, level * ride * RIDE.shineLevel, 0, near, RIDE.shineLift)
          }
        }
      }
      // Small embers thrown back along the way it came, cooling to red.
""")
