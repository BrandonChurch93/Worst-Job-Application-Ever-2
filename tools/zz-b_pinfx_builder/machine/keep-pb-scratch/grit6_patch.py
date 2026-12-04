import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("""    float r = ${GRIT.grain[0].toFixed(1)} + ${(GRIT.grain[1] - GRIT.grain[0]).toFixed(1)} * h1;
    float dx = (fract(u) - (0.3 + 0.4 * h2)) * ${(GRIT.wide * 2 / 7).toFixed(2)};
    float dy = (fract(w) - (0.15 + 0.3 * h3)) * ${(GRIT.long * 2 / 4).toFixed(2)};
    // The grain itself is whole; the streak above it is fainter and dies upward.
    float body = abs(dy) <= r ? 1.0 : dy > 0.0 ? 0.45 * (1.0 - smoothstep(r, r + ${GRIT.streak.toFixed(1)}, dy)) : 0.0;
    float grain = (1.0 - smoothstep(r * 0.6, r, abs(dx))) * body * step(0.85 - 0.3 * uLevel, fract(h1 * 271.3));""","""    // FOUR SIZES (most of them small, the rest middling to large chips), each longer one way than the other and TURNED its own way:
    // not a scatter of equal upright squares.
    float h4 = fract(h1 * 331.9);
    // The larger chips are mostly in the pieces that fall faster (vFast).
    h4 = h4 * 0.55 + 0.45 * vFast;
    float r = h4 < 0.45 ? ${GRIT.grain[0].toFixed(1)} : h4 < 0.68 ? ${GRIT.grain[1].toFixed(1)} : h4 < 0.86 ? ${GRIT.grain[2].toFixed(1)} : ${GRIT.grain[3].toFixed(1)};
    float dx = (fract(u) - (0.3 + 0.4 * h2)) * ${(GRIT.wide * 2 / 7).toFixed(2)};
    float dy = (fract(w) - (0.2 + 0.3 * h3)) * ${(GRIT.long * 2 / 4).toFixed(2)};
    // Turned between 17 and 73 degrees to one side or the other: no chip stands with an upright edge.
    float turn = (0.3 + 0.97 * fract(h1 * 719.3)) * (fract(h1 * 937.1) < 0.5 ? 1.0 : -1.0);
    vec2 q = vec2(cos(turn) * dx + sin(turn) * dy, cos(turn) * dy - sin(turn) * dx);
    // A chip is a shard, not a square: longer one way, with one corner broken off at its own slant.
    float chip = (1.0 - smoothstep(r * 0.75, r, abs(q.x))) * (1.0 - smoothstep(r * (0.3 + 0.25 * h2), r * (0.42 + 0.25 * h2), abs(q.y))) * (1.0 - smoothstep(r * 0.15, r * 0.4, q.x * (0.5 + h3) + q.y * (1.6 - h3) - r * 0.25));
    // The grain itself is whole; the streak above it is thin, fainter and dies upward.
    float streak = dy > 0.0 ? 0.4 * (1.0 - smoothstep(0.0, r + ${GRIT.streak.toFixed(1)}, dy)) * (1.0 - smoothstep(r * 0.3, r * 0.6, abs(dx))) : 0.0;
    float grain = max(chip, streak) * step(0.85 - 0.3 * uLevel, fract(h1 * 271.3));""")
rep("const GRIT = { wide: 30, long: 36, grain: [1.4, 2.1], streak: 4, drop: 1.5, life: 8 }","const GRIT = { wide: 30, long: 36, grain: [0.9, 1.4, 2.1, 2.9], streak: 4, drop: 1.5, life: 8 }")
rep("mix(vec3(0.52, 0.09, 0.045), vec3(0.42, 0.3, 0.24), step(0.75, h2))","mix(vec3(0.66, 0.15, 0.07), vec3(0.56, 0.43, 0.35), step(0.62, h2))")
rep("a piece's half width and half length in pixels of the table, a grain's half width (least, most), its streak.","a piece's half width and half length in pixels of the table, a grain's half length (its four sizes), its streak.")
rep("varying float vSeed;\nvarying float vFall;\nvoid main() {\n  float t = uAge / 60.0;","varying float vSeed;\nvarying float vFall;\nvarying float vFast;\nvoid main() {\n  float t = uAge / 60.0;\n  vFast = aSeed.z;")
rep("varying float vSeed;\nvarying float vFall;\nvoid main() {\n  float d = length(vUv);","varying float vSeed;\nvarying float vFall;\nvarying float vFast;\nvoid main() {\n  float d = length(vUv);")
rep("-(1000.0 + 400.0 * aSeed.z) * mine - 3000.0 * mine * mine);","-(850.0 + 700.0 * aSeed.z) * mine - 3000.0 * mine * mine);")
rep("step(0.85 - 0.3 * uLevel, fract(h1 * 271.3))","step(0.85 - 0.4 * uLevel, fract(h1 * 271.3))")
rep("float fade = (1.0 - vK * vK) * step(0.0005, vK)","float fade = (1.0 - smoothstep(0.8, 1.0, vK)) * step(0.0005, vK)")
rep("level 0 to 2: the share","level 0 to 2: the share") if False else None
open(p,'w').write(s)
