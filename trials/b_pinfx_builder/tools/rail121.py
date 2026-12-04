R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
c='src/table/pinfx.ts'
sub(c, "hugLong: [1.3, 2.7], hugWide: [0.2, 0.52], hugSide: 0.55, hugBreath: 0.35, hugHeart: [0.45, 1.6, 0.3, 0.7],", "hugLong: [1.1, 2.8], hugWide: [0.16, 0.6], hugSide: 0.5, hugBreath: 0.35, hugHeart: [0.5, 1.3], hugFan: 0.9,")
sub(c, "lap: 0.07,", "lap: 0.035,")
sub(c, "smoke: 18, smokeFrom: 0.04, smokeLife: 0.5, smokeGoes: 0.88, smokeSide: 0.75, smokeDark: 2.4, smokeWide: [0.2, 0.4],", "smoke: 22, smokeFrom: 0.05, smokeLife: 0.5, smokeGoes: 0.8, smokeSide: 0.7, smokeDark: 1.3, smokeWide: [0.35, 0.8],")
f='src/table/real/lights/pinfx.ts'
# VERT: a tongue of the wire fire that points at the camera is fanned out from the ball
sub(f, "  ax += vec3(0.0, 1.0, 0.0) * full * uLean * (1.0 - seen) * (1.0 - round);",
       "  ax += vec3(0.0, 1.0, 0.0) * full * uLean * (1.0 - seen) * (1.0 - round);\n  // A tongue of the fire on the wire that points at the camera is fanned out from the ball, so it is seen as a flame that stands off the glass and not as a band.\n  vec3 fromHero = c.xyz - (modelViewMatrix * vec4(uHero, 1.0)).xyz;\n  ax += normalize(vec3(fromHero.xy, 0.0) + vec3(0.0, 0.00001, 0.0)) * full * ${RIDE.hugFan.toFixed(2)} * (1.0 - seen) * step(15.5, aP.w);")
# FRAG kind 16
s=open(R+f).read()
i0=s.index("  } else if (kind > 15.5) {"); i1=s.index("  } else if (kind > 14.5) {")
s=s[:i0]+"""  } else if (kind > 15.5) {
    // A tongue of the fire on the wire, rooted at the glass: wide at its root, widest a third of the way along, ending in one soft tip. No fork, no scraps, no hard edge. Its heat is its own: yellow along its middle, orange in its body, dark red at its edge and toward its tip, drawn out in streaks that climb it; and the white-yellow heart of the whole fire lies against the glass.
    float y = vUv.y;
    float t = uTime;
    float bend = (fract(seed * 7.31) - 0.5) * 0.6 * y * y + (fbm(vec2(seed * 53.0 + y * 1.9 - t * 2.6, seed * 19.0)) - 0.5) * 0.55 * y;
    float x = vUv.x + bend;
    float w = 0.8 * (y < 0.34 ? mix(0.6, 1.0, smoothstep(0.0, 0.34, y)) : pow(max(0.0, 1.0 - (y - 0.34) / 0.66), 0.8));
    float body = 1.0 - abs(x) / max(w, 0.0001);
    float n = fbm(vec2(x * 2.6 + seed * 71.0, y * 3.4 - t * 5.5 + seed * 13.0));
    float streak = fbm(vec2(x * 6.5 + seed * 43.0, y * 1.5 - t * 6.0 + seed * 3.0));
    float dens = body * 1.15 - n * (0.25 + 0.8 * y) - (streak - 0.5) * 0.5 * (0.4 + y);
    dens *= 1.0 - smoothstep(0.75, 1.0, abs(vUv.x));
    a = smoothstep(0.0, 0.5, dens) * smoothstep(0.0, 0.14, y) * (1.0 - 0.6 * smoothstep(0.55, 1.0, y)) * level;
    float heart = (1.0 - smoothstep(${RIDE.hugHeart[0]!.toFixed(3)}, ${RIDE.hugHeart[1]!.toFixed(3)}, off / uBall)) * smoothstep(0.1, 0.6, dens) * (0.6 + 0.8 * streak);
    float own = pow(clamp(dens, 0.0, 1.0), 1.4) * (1.0 - 0.7 * smoothstep(0.2, 0.95, y)) * (0.55 + 0.9 * streak);
    float heat = clamp(max(own, heart), 0.0, 1.0);
    rgb = ramp(uClear, 0.12 + 0.88 * heat) * a;
"""+s[i1:]
open(R+f,'w').write(s)
# smoke of the wire
sub(f, "* mix(mix(1.9, 1.05, fat), 0.8, soot) * mix(1.0, 1.5, lean);", "* mix(mix(1.9, 1.05, fat), 0.8, soot) * mix(1.0, 0.6, lean);")
sub(f, "    float d = thread * smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y)) - n * 0.6;", "    float d = thread * smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y)) - n * mix(0.6, 0.45, lean);")
sub(f, "fat * (1.0 - soot)) * mix(1.0, 0.3, lean) * a;", "fat * (1.0 - soot)) * mix(1.0, 0.4, lean) * a;")
sub(f, "P[2] + (0.2 + 0.8 * a01) * BALL, sx * 1.5 * BALL", "P[2] + (0.5 + 1.1 * a01) * BALL, sx * 1.5 * BALL")
print('ok')
