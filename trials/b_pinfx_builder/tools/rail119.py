import re,io
R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)

# ---- constants
c='src/table/pinfx.ts'
sub(c, "export const RIDE = { from: 'ramp-roll', to: 'spiral', ease: 0.08, pieces: 22, clear: 0.1, long: 3.7, flow: 30, tall: 1.5, wide: [0.86, 0.16], spread: 0.2, rise: 0.25, taper: 0.8, shorter: 0.45, torn: 0.75, fade: 0.35, tuck: 0.75 }",
"""// On the wire the fire starts at the glass: `hug` tongues rooted `hugAt` balls from the ball's middle, round the `hugArc` radians to each side of the way it came, each living `hugLife` seconds, `hugLong` balls long (shorter at the sides) and `hugWide` across, swept back along the wire; on that side the flames lap up to `lap` of a ball over the rim of the glass, never further. Every piece's heat is its own: a core of white-yellow no wider than `core` of the piece (`cool` at the most), an orange body, red-brown tips; the pieces stand `tallVary` uneven. `embers` small sparks are thrown back along the way with `emberBack` of the ball's speed and `emberOut` balls a second to the sides, living `emberLife`; `smoke` thin dark threads are left `smokeFrom` seconds behind the ball, `smokeSide` balls to the sides, for `smokeLife` seconds, `smokeDark` thick. The fire lights the glass: a warm uneven light on the rim of the glass on the fire's side (`rim` strong, no ring: it is broken and lies on that side only) and a warm light that falls off across the ball from that side (`wash`), drawn `before` balls nearer the lens.
export const RIDE = { from: 'ramp-roll', to: 'spiral', ease: 0.08, pieces: 34, clear: 0.1, long: 3.7, flow: 30, tall: 1.5, wide: [0.42, 0.13], spread: 0.42, rise: 0.25, taper: 0.8, shorter: 0.45, torn: 0.75, fade: 0.35, tuck: 0.75, tallVary: [0.5, 1.5], hug: 18, hugAt: 0.36, hugArc: 1.9, hugLife: 0.3, hugLong: [0.5, 1.2], hugWide: [0.13, 0.2], lap: 0.07, core: 0.4, cool: 0.95, embers: 30, emberLife: 0.5, emberBack: 0.5, emberOut: [0.5, 2.4], smoke: 14, smokeFrom: 0.05, smokeLife: 0.5, smokeSide: 0.6, smokeDark: 0.7, rim: 0.8, wash: 0.2, before: 0.6 }""")

# ---- shader + pieces
f='src/table/real/lights/pinfx.ts'
sub(f, "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 4 + 2 * RAIL.frames + RIDE.pieces",
       "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 4 + 2 * RAIL.frames + RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 1")
# VERT
sub(f, "uniform float uEmber;\nvarying vec2 vUv;", "uniform float uEmber;\nuniform float uRide;\nvarying vec2 vUv;")
sub(f, "float round = max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5));",
       "float round = max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w));")
sub(f, "float ember = step(1.5, aP.w) * step(aP.w, 2.5) * uStand;",
       "float ember = step(1.5, aP.w) * step(aP.w, 2.5) * max(uStand, uRide * (1.0 - aQ.y));")
sub(f, "float capWide = ((aP.w > 7.5 && aP.w < 8.5) || aP.w > 13.5) && aP.y > 0.0", "float capWide = ((aP.w > 7.5 && aP.w < 8.5) || (aP.w > 13.5 && aP.w < 14.5)) && aP.y > 0.0")
# FRAG
sub(f, "uniform vec3 uBurst;\nvarying vec2 vUv;", "uniform vec3 uBurst;\nuniform float uRide;\nvarying vec2 vUv;")
sub(f, "  float cw = vQ.w - 2.0 * twin;", "  // A tongue whose last number is under 0 belongs to the fire on the wire that starts at the glass (see RIDE).\n  float rd = kind > 0.5 && kind < 1.5 && vQ.w < -0.5 ? 1.0 : 0.0;\n  float cw = max(vQ.w, 0.0) - 2.0 * twin;")
sub(f, "    dens -= uStand * (1.0 - steel) * (1.0 - clamp(cw, 0.0, 1.0)) * smoothstep(0.3, 0.85, y)",
       "    dens -= max(uStand, uRide) * (1.0 - steel) * (1.0 - clamp(cw, 0.0, 1.0)) * smoothstep(0.3, 0.85, y)")
sub(f, "    float calm = uStand * (1.0 - steel) * (1.0 - cm);", "    float calm = max(uStand, uRide) * (1.0 - steel) * (1.0 - cm);\n    float wire = uRide * (1.0 - steel) * (1.0 - cm) * (1.0 - uStand);")
sub(f, "    heat = mix(heat, clamp(own, 0.0, 1.0) * uCool, calm);",
       "    // On the wire the white-yellow is a thin core in the middle of each tongue, no wider than a share of it; round it the body is orange, broken by darker orange, and the tips are red-brown.\n    float coreX = 1.0 - smoothstep(0.0, ${RIDE.core.toFixed(3)}, xs / max(wide, 0.0001));\n    heat = mix(heat, clamp(own * mix(1.0, 0.42 + 0.85 * coreX * (1.0 - smoothstep(0.25, 0.7, y)), wire), 0.0, 1.0) * mix(uCool, ${RIDE.cool.toFixed(3)}, wire), calm);")
sub(f, "    hot = mix(hot, mix(vec3(1.5, 0.62, 0.1), vec3(0.8, 0.1, 0.02), smoothstep(0.0, 0.7, age)), uStand);",
       "    hot = mix(hot, mix(vec3(1.5, 0.62, 0.1), vec3(0.8, 0.1, 0.02), smoothstep(0.0, 0.7, age)), max(uStand, uRide * (1.0 - steel)));")
sub(f, "  } else if (kind > 13.5) {\n    // The burst of a burning steel ball",
"""  } else if (kind > 14.5) {
    // The fire's light on the glass of the ball with the arrow: no shape of its own, only light. On the rim of the glass on the fire's side a warm uneven light, broken by noise and gone on the side away from the fire, so it is no ring; and a warm light that falls off across the ball from that side, the same on the glass and on the arrow.
    vec3 f = ray * dot(ray, vHero) - vHero;
    float r = length(f) / (0.5 * uBall);
    vec3 ws = vWay - ray * dot(vWay, ray);
    float sn = length(ws);
    // The side of the fire: where the ball came from; under the ball when it comes at the lens or stands.
    vec3 fd = normalize(mix(vec3(0.0, -1.0, 0.0), -ws / max(sn, 0.0001), smoothstep(0.15, 0.4, sn)));
    float s = dot(f, fd) / (0.5 * uBall);
    float turn = s / max(r, 0.2);
    float ang = atan(f.y, f.x);
    float n = fbm(vec2(cos(ang), sin(ang)) * 2.1 + vec2(seed * 7.0, uTime * 2.3));
    float fl = fbm(vec2(cos(ang), sin(ang)) * 4.6 + vec2(r * 3.0 - uTime * 3.4, seed * 3.0));
    float inside = 1.0 - smoothstep(0.965, 1.0, r);
    float band = smoothstep(0.62 + 0.3 * n, 0.97, r) * inside;
    float rim = band * smoothstep(-0.1, 0.8, turn) * smoothstep(0.28, 0.6, n + 0.3 * smoothstep(0.3, 1.0, turn)) * (0.45 + 0.9 * fl);
    float wash = smoothstep(-0.55, 1.0, s) * inside * (0.8 + 0.4 * fl);
    float ar = clamp(vQ.z * rim, 0.0, 0.92) * level;
    float aw = clamp(vP.y * wash, 0.0, 0.5) * level;
    a = ar + aw * (1.0 - ar);
    rgb = mix(vec3(1.25, 0.4, 0.06), vec3(1.5, 0.95, 0.32), smoothstep(0.2, 0.9, rim)) * ar + vec3(1.35, 0.55, 0.12) * aw * (1.0 - ar);
  } else if (kind > 13.5) {
    // The burst of a burning steel ball""")
sub(f, "  float keep = kind > 10.5 && kind < 12.5 ? 1.0 : mix(1.0, max(front, behind), uGuard);",
       "  float keep = (kind > 10.5 && kind < 12.5) || kind > 14.5 ? 1.0 : mix(1.0, max(front, behind), uGuard);")
sub(f, "  // A tongue's twin of soot ends at the ball's middle",
"""  // On the wire the fire starts at the glass: on the side the ball came from its tongues are drawn right up to the rim and lap a little over it, unevenly; never further in, so the face of the ball stays clear.
  float lapN = fbm(vec2(fore.x, fore.y) / uBall * 5.2 + vec2(uTime * 1.3, -uTime * 2.9));
  float edgeIn = uBall * (0.5 - ${(RIDE.lap * 2).toFixed(3)} * lapN);
  float hugK = smoothstep(edgeIn, edgeIn + uBall * 0.03, off) * (1.0 - smoothstep(-0.3, -0.12, lead)) * smoothstep(0.15, 0.4, seen);
  keep = max(keep, rd * uGuard * (1.0 - uStand) * hugK);
  // A tongue's twin of soot ends at the ball's middle""")
sub(f, "uCrowd: { value: 0 }, uStand: { value: 0 }, uThrough:", "uCrowd: { value: 0 }, uStand: { value: 0 }, uRide: { value: 0 }, uThrough:")
# JS
sub(f, "  let guard = false\n", "  let guard = false\n  let rideNow = 0\n")
sub(f, "    // The tongues.\n    for (let i = 0; i < FIRE.flames && level > 0; i++) {", "    if (ball === 0) rideNow = ride\n    // The tongues.\n    for (let i = 0; i < FIRE.flames && level > 0; i++) {")
sub(f, "const long = RIDE.tall * BALL * (0.8 + 0.4 * chance(key, 201)) * (1 - RIDE.shorter * thin)", "const long = RIDE.tall * BALL * span(RIDE.tallVary, chance(key, 201)) * (1 - RIDE.shorter * thin)")
sub(f, "level * ride * (1 - RIDE.fade * thin), 0, u * 0.9, 0)\n      }\n    }\n",
"""level * ride * (1 - RIDE.fade * thin), 0, u * 0.9, -1)
      }
      // The fire starts at the glass: tongues rooted just inside the ball's outline on the side it came from, swept back along the wire. They go with the ball.
      along(path, 0, P)
      along(path, 2 / TRACK.hz, B)
      const hl = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1
      const hbx = (B[0] - P[0]) / hl
      const hby = (B[1] - P[1]) / hl
      const hbz = (B[2] - P[2]) / hl
      for (let k = 0; k < RIDE.hug; k++) {
        const life = RIDE.hugLife * (0.7 + 0.6 * chance(k, 211))
        const u = time / life + chance(k, 212)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const key = k + cyc * 131
        const phi = (chance(key, 213) - 0.5) * 2 * RIDE.hugArc
        const rx = Math.cos(phi) * hbx - Math.sin(phi) * hby
        const ry = Math.cos(phi) * hby + Math.sin(phi) * hbx
        const aside = Math.abs(phi) / RIDE.hugArc
        const long = span(RIDE.hugLong, chance(key, 214)) * BALL * (1 - 0.55 * aside) * (0.55 + 0.45 * Math.sin(Math.PI * a01))
        let ax = rx * 0.5 + hbx
        let ay = ry * 0.5 + hby
        let az = hbz + RIDE.rise
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        put(1, P[0] + rx * RIDE.hugAt * BALL, P[1] + ry * RIDE.hugAt * BALL, P[2], ax, ay, az, span(RIDE.hugWide, chance(key, 215)) * BALL, a01 * 0.5, chance(key, 216), 1, level * ride, 0, 0, -1)
      }
      // Small embers thrown back along the way it came, cooling to red.
      for (let i = 0; i < RIDE.embers; i++) {
        const life = RIDE.emberLife * (0.7 + 0.6 * chance(i, 221))
        const u = time / life + chance(i, 222)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const age = a01 * life
        if (age > since) continue
        const key = i + cyc * 131
        along(path, age, P)
        along(path, age + 2 / TRACK.hz, B)
        const turn = chance(key, 223) * Math.PI * 2
        const out = span(RIDE.emberOut, chance(key, 224)) * BALL
        const share = RIDE.emberBack * (0.3 + 0.7 * chance(key, 225)) * TRACK.hz / 2
        const vx = (B[0] - P[0]) * share + Math.cos(turn) * out
        const vy = (B[1] - P[1]) * share + Math.sin(turn) * out
        const vz = (B[2] - P[2]) * share + (chance(key, 226) - 0.3) * 1.5 * BALL
        put(2, P[0] + hbx * 0.4 * BALL + vx * age, P[1] + hby * 0.4 * BALL + vy * age, P[2] + vz * age, vx * FIRE.emberLong, vy * FIRE.emberLong, vz * FIRE.emberLong, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 227)), a01, chance(key, 228), 2, level * ride, 0, 0)
      }
      // A thin dark smoke left where the ball was, at the sides of the tail: threads that stay where they were made and thin out.
      for (let i = 0; i < RIDE.smoke; i++) {
        const life = RIDE.smokeLife * (0.8 + 0.4 * chance(i, 231))
        const u = time / life + chance(i, 232)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const age = a01 * life
        if (age > since) continue
        const key = i + cyc * 131
        const from = Math.min((TRACK.points - 3) / TRACK.hz, RIDE.smokeFrom + age)
        along(path, from, P)
        along(path, from + 2 / TRACK.hz, B)
        const sl = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1
        const side = (chance(key, 233) < 0.5 ? -1 : 1) * (0.25 + 0.75 * chance(key, 234)) * RIDE.smokeSide * BALL * (1 + a01)
        const sx = (B[0] - P[0]) / sl
        const sy = (B[1] - P[1]) / sl
        put(0, P[0] - sy * side, P[1] + sx * side, P[2] + (0.2 + 0.8 * a01) * BALL, sx * 1.5 * BALL - sy * side * 0.5, sy * 1.5 * BALL + sx * side * 0.5, (0.3 + 0.5 * a01) * BALL, span(FIRE.smokeWide, a01) * BALL * (0.8 + 0.4 * chance(key, 235)), a01, chance(key, 236), 0, 1, 0, RIDE.smokeDark * level * ride)
      }
    }
""")
sub(f, "      // A white light on the arrow from the camera's side, so the arrow in the burning ball is never a dark mark.",
"""      // The fire lights the glass of its ball: on the wire a warm light on the rim on the fire's side and across the ball from there.
      if (ride > 0) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0, gl > 0.01 ? gy / gl : 0, gl > 0.01 ? gz / gl : 0, 0.58 * BALL, RIDE.wash, 0.47, 15, level * ride, 0, RIDE.rim, RIDE.before * BALL)
      // A white light on the arrow from the camera's side, so the arrow in the burning ball is never a dark mark.""")
sub(f, "  b.mat.uniforms.uCrowd!.value = crowd\n  b.mesh.visible = n > 0\n  return pools", "  b.mat.uniforms.uCrowd!.value = crowd\n  b.mat.uniforms.uRide!.value = rideNow\n  b.mesh.visible = n > 0\n  return pools")
print('ok')
