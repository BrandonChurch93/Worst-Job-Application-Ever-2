R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "warm: [12, 0.9, 0, 2.4],", "warm: [6, 0.9, 0, 2],")
sub(C, "poolSteel: 0.1, emberFewer: 0.55,", "poolSteel: 0.1, soot: 0.3, torn: [1.25, 1.15, 7, 11], emberFewer: 0.55,")
sub(C, "together, close to the lens, they are a brown speckled stain on the floor beside the ball.", "together, close to the lens, they are a brown speckled stain on the floor beside the ball; and the trail's soot is laid at `soot` of itself, for without its glow it is a dark band with no shape. A tongue on the rim is torn by noise that is as fine along it as across it (`torn`: how strongly its large licks and its small tears eat into it, and how fast each climbs, in half widths of the tongue a second), so its edge is ragged, and inside it darker red gaps stand between the hot streaks.")
sub(C, "The fire lights its ball from behind and above: a true lamp of `warm[0]` power and `warmColour`, `warm[1]` balls above the ball's middle in the picture and `warm[2]` balls behind it, reaching `warm[3]` balls, so the glass and the arrow's far edge are warm and the arrow's face stays white.",
       "The fire lights the table round its ball: a true lamp of `warm[0]` power and `warmColour`, `warm[1]` balls above the ball's middle in the picture and `warm[2]` balls behind it, reaching `warm[3]` balls; the arrow's face stays white.")
# the vertex shader hands on how long a piece is for its width
sub(L, "varying float vBig;\nvoid main() {", "varying float vBig;\nvarying float vLong;\nvoid main() {")
sub(L, "varying float vBig;\n", "varying float vBig;\nvarying float vLong;\n", 2) if False else None
s=open(R+L).read()
i=s.index("const FRAG = /* glsl */ `"); j=s.index("varying float vBig;\n", i)
s=s[:j]+"varying float vBig;\nvarying float vLong;\n"+s[j+len("varying float vBig;\n"):]
open(R+L,'w').write(s)
sub(L, "  vec3 side = normalize(cross(dir, toEye)) * wideE * slim;\n", "  vec3 side = normalize(cross(dir, toEye)) * wideE * slim;\n  // How long the piece is for its half width, as drawn.\n  vLong = len / max(wideE * slim, 0.0001);\n")
# the standing tongue: torn by noise that is as fine along it as across it, with darker gaps inside
sub(L, "    dens *= 1.0 - smoothstep(0.75, 1.0, abs(vUv.x));\n    a = smoothstep(0.0, mix(0.34,",
       """    float gaps = 0.0;
    if (vQ.z > 0.5) {
      // On the standing ball: the same measure along the tongue as across it.
      float Y = y * vLong * ${CALM.rimQuad.toFixed(2)};
      float lick = fbm(vec2(x * 0.9 + seed * 71.0, Y * 0.9 - uTime * ${CALM.torn[2]!.toFixed(1)} + seed * 13.0));
      float rip = fbm(vec2(x * 2.4 + seed * 29.0, Y * 2.4 - uTime * ${CALM.torn[3]!.toFixed(1)} + seed * 61.0));
      dens = body * 1.1 - (lick - 0.42) * ${CALM.torn[0]!.toFixed(2)} * (0.3 + 0.9 * y) - (rip - 0.4) * ${CALM.torn[1]!.toFixed(2)} * smoothstep(0.12, 0.9, y) * (0.6 + 0.8 * age);
      streak = fbm(vec2(x * 3.4 + seed * 43.0, Y * 0.8 - uTime * ${CALM.torn[3]!.toFixed(1)} + seed * 3.0));
      gaps = smoothstep(0.5, 0.72, rip) * smoothstep(0.1, 0.35, y);
    }
    dens *= 1.0 - smoothstep(0.75, 1.0, abs(vUv.x));
    a = smoothstep(0.0, mix(0.34,""")
sub(L, "    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);\n    rgb = ramp(uClear, mix(0.1, 0.04, step(0.5, vQ.z)) + 0.9 * heat) * a;",
       "    // Darker red gaps stand inside the standing tongue, between its hot streaks.\n    own *= 1.0 - 0.7 * gaps;\n    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);\n    rgb = ramp(uClear, mix(0.1, 0.04, step(0.5, vQ.z)) + 0.9 * heat) * a;")
# burst core larger
sub(L, "    float core = 1.0 - smoothstep(mix(0.08, 0.06, second), mix(0.1, 0.13, second), cr);\n    float edge = (1.0 - smoothstep(mix(0.11, 0.13, second), mix(0.16, 0.22, second), cr)) * 0.7;",
       "    float core = 1.0 - smoothstep(mix(0.115, 0.07, second), mix(0.14, 0.14, second), cr);\n    float edge = (1.0 - smoothstep(mix(0.15, 0.14, second), mix(0.21, 0.24, second), cr)) * 0.7;")
sub(L, "* smoothstep(0.06, 0.09, r) * (1.0 - smoothstep(len * 0.5, len, r + (torn - 0.5) * 0.12))", "* smoothstep(0.09, 0.12, r) * (1.0 - smoothstep(len * 0.5, len, r + (torn - 0.5) * 0.12))")
sub(L, "    float len = 0.12 + 0.34 * h1 * h1;\n", "    float len = 0.17 + 0.3 * h1 * h1;\n")
# trail soot thin at the stand
sub(L, "    rgb *= mix(1.0, ${CALM.lace.toFixed(2)}, uStand);\n  } else if (vP.w > 3.5) {", "    rgb *= mix(1.0, ${CALM.lace.toFixed(2)}, uStand);\n    a *= mix(1.0, ${CALM.soot.toFixed(2)}, uStand);\n  } else if (vP.w > 3.5) {")
