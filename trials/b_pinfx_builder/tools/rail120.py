R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
c='src/table/pinfx.ts'
sub(c, "pieces: 44, clear: 0.05, long: 3.4,", "pieces: 16, clear: 1.1, long: 3.6,")
sub(c, "hug: 22, hugAt: 0.36, hugArc: 2.0, hugLife: 0.3, hugLong: [0.55, 1.25], hugWide: [0.18, 0.3],", "hug: 6, hugAt: 0.4, hugArc: 1.45, hugLife: 0.34, hugLong: [1.3, 2.7], hugWide: [0.2, 0.52], hugSide: 0.55, hugBreath: 0.35, hugHeart: [0.45, 1.6, 0.3, 0.7],")
sub(c, "export const RIDE = {", "// The tongues that start at the glass are few (`hug`) and unlike: each has its own place round the rim, its own width (`hugWide`, half widths in balls, at its widest, a third of the way along) and length (`hugLong`, shorter at the sides by `hugSide`), breathes by `hugBreath` over `hugLife` seconds and ends in one soft tip; dark air stands between them. The white-yellow heart of the fire lies against the glass and fades back (`hugHeart`: gone between the first two numbers of balls behind the ball's middle and between the last two of balls to the side).\nexport const RIDE = {")
f='src/table/real/lights/pinfx.ts'
# VERT
sub(f, "float round = max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w));",
       "float round = max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5));")
sub(f, "  c.xyz += toEye * uOver * step(0.5, aP.w) * step(aP.w, 1.5) * (1.0 - smoothstep(0.0, 0.3, aQ.z));",
       "  c.xyz += toEye * uOver * max(step(0.5, aP.w) * step(aP.w, 1.5) * max(1.0 - smoothstep(0.0, 0.3, aQ.z), step(aQ.w, -0.5)), step(15.5, aP.w));")
sub(f, "  float tongue = step(0.5, aP.w) * step(aP.w, 1.5) * (1.0 - clamp(aQ.w, 0.0, 1.0));",
       "  float tongue = max(step(0.5, aP.w) * step(aP.w, 1.5) * (1.0 - clamp(aQ.w, 0.0, 1.0)), step(15.5, aP.w));")
# FRAG: rd for kind 16 too (the guard at the end)
sub(f, "  float rd = kind > 0.5 && kind < 1.5 && vQ.w < -0.5 ? 1.0 : 0.0;", "  float rd = (kind > 0.5 && kind < 1.5 && vQ.w < -0.5) || kind > 15.5 ? 1.0 : 0.0;")
# kind 1 on the wire: no fork, no S, no cut, softer edge, fewer scraps
sub(f, "    float fork = step(0.33, shape) * (1.0 - step(0.66, shape));\n    x += step(0.66, shape) * 0.2 * sin(y * 5.5 + seed * 40.0) * y;",
       "    float fork = step(0.33, shape) * (1.0 - step(0.66, shape)) * (1.0 - rd);\n    x += step(0.66, shape) * 0.2 * sin(y * 5.5 + seed * 40.0) * y * (1.0 - rd);")
sub(f, "- smoothstep(mix(0.35, 0.15, far), 0.95, y) * scraps * 0.85;", "- smoothstep(mix(0.35, 0.15, far), 0.95, y) * scraps * 0.85 * (1.0 - 0.6 * rd);")
sub(f, "abs(y - cut))) * 0.9 * (1.0 - 0.5 * rd);", "abs(y - cut))) * 0.9 * (1.0 - rd);")
sub(f, "    float dens = body * (1.1 - 0.4 * age) * (1.0 + 0.7 * rd) - n *", "    float dens = body * (1.1 - 0.4 * age) * (1.0 + 0.3 * rd) - n *")
sub(f, "    float own = smoothstep(0.08, 0.85, dens / (1.0 + 0.7 * rd)) *", "    float own = smoothstep(0.08, 0.85, dens / (1.0 + 0.3 * rd)) *")
sub(f, "max(cm * uEdge, rd * 0.4)), dens);", "cm * uEdge), dens);")
sub(f, "    dens -= max(uStand, uRide) * (1.0 - steel)", "    dens -= max(uStand, uRide * 0.4) * (1.0 - steel)")
sub(f, "  } else if (kind > 14.5) {\n    // The fire's light on the glass",
"""  } else if (kind > 15.5) {
    // A tongue of the fire on the wire, rooted at the glass: wide at its root, widest a third of the way along, ending in one soft tip. No fork, no scraps, no hard edge. Its heat is its own (yellow in the middle of its lower half, orange in its body, dark red at its edge and tip), and the white-yellow heart of the whole fire lies against the glass.
    float y = vUv.y;
    float t = uTime;
    float bend = (fract(seed * 7.31) - 0.5) * 0.55 * y * y + (fbm(vec2(seed * 53.0 + y * 1.9 - t * 2.6, seed * 19.0)) - 0.5) * 0.5 * y;
    float x = vUv.x + bend;
    float w = 0.8 * (y < 0.34 ? mix(0.6, 1.0, smoothstep(0.0, 0.34, y)) : pow(max(0.0, 1.0 - (y - 0.34) / 0.66), 0.8));
    float body = 1.0 - abs(x) / max(w, 0.0001);
    float n = fbm(vec2(x * 2.6 + seed * 71.0, y * 3.4 - t * 5.5 + seed * 13.0));
    float fine = fbm(vec2(x * 6.1 + seed * 43.0, y * 7.0 - t * 8.0 + seed * 3.0));
    float dens = body * 1.15 - n * (0.2 + 0.75 * y) - (fine - 0.5) * 0.25;
    dens *= 1.0 - smoothstep(0.75, 1.0, abs(vUv.x));
    a = smoothstep(0.0, 0.42, dens) * (1.0 - 0.6 * smoothstep(0.55, 1.0, y)) * level;
    vec3 rel = vView - vHero;
    vec3 wy = normalize(vWay + vec3(0.0, 0.0, 0.00001));
    float backBy = -dot(rel, wy) / uBall;
    float aside = length(rel - wy * dot(rel, wy)) / uBall;
    float heart = (1.0 - smoothstep(${RIDE.hugHeart[0]!.toFixed(3)}, ${RIDE.hugHeart[1]!.toFixed(3)}, backBy)) * (1.0 - smoothstep(${RIDE.hugHeart[2]!.toFixed(3)}, ${RIDE.hugHeart[3]!.toFixed(3)}, aside)) * smoothstep(0.1, 0.55, dens) * (0.7 + 0.6 * n);
    float own = smoothstep(0.05, 0.9, dens) * (1.0 - 0.65 * smoothstep(0.15, 0.95, y)) * (0.7 + 0.5 * fine);
    float heat = clamp(max(own * 0.7, heart), 0.0, 1.0);
    rgb = ramp(uClear, 0.2 + 0.8 * heat) * a;
  } else if (kind > 14.5) {
    // The fire's light on the glass""")
# JS: the hug loop replaced by few unlike tongues
s=open(R+f).read()
i0=s.index("      for (let k = 0; k < RIDE.hug; k++) {")
i1=s.index("      // Small embers thrown back along the way it came, cooling to red.")
s=s[:i0]+"""      for (let k = 0; k < RIDE.hug; k++) {
        // Each has its own place round the rim, from one side of the way it came to the other, and its own size: the ones straight behind the ball are the longest.
        const place = (k + 0.5) / RIDE.hug * 2 - 1 + (chance(k, 213) - 0.5) * 0.5 / RIDE.hug
        const phi = place * RIDE.hugArc
        const life = RIDE.hugLife * (0.7 + 0.6 * chance(k, 211))
        const breath = 1 - RIDE.hugBreath * (0.5 + 0.5 * Math.sin(time / life * 2 * Math.PI + chance(k, 212) * 6.283))
        const rx = Math.cos(phi) * hbx - Math.sin(phi) * hby
        const ry = Math.cos(phi) * hby + Math.sin(phi) * hbx
        const long = span(RIDE.hugLong, chance(k, 214)) * BALL * (1 - RIDE.hugSide * Math.abs(place)) * breath
        let ax = rx * 0.55 + hbx
        let ay = ry * 0.55 + hby
        let az = hbz + RIDE.rise
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        put(1, P[0] + rx * RIDE.hugAt * BALL, P[1] + ry * RIDE.hugAt * BALL, P[2], ax, ay, az, span(RIDE.hugWide, chance(k, 215)) * BALL * (0.85 + 0.15 * breath), 0, chance(k, 216), 16, level * ride, 0, 0, -1)
      }
"""+s[i1:]
open(R+f,'w').write(s)
print('ok')
