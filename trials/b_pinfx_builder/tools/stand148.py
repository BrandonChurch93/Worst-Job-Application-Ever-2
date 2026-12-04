R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
def between(path, a, b, new):
    s=open(R+path).read(); assert s.count(a)==1 and s.count(b)>=1, (a[:40], s.count(a), s.count(b))
    i=s.index(a); j=s.index(b, i)
    open(R+path,'w').write(s[:i]+new+s[j:])
s=open(R+C).read()
i=s.index("crown: [["); j=s.index("steelSmoke: 0,", i)
s=s[:i]+"crown: [[-1.05, -0.15, 0.55, 0.15, 0.2, 0], [-0.72, 0.2, 1.0, 0.22, -0.15, 1], [-0.4, -0.2, 0.7, 0.17, 0.22, 0], [0.0, 0.15, 1.45, 0.25, -0.2, 1], [0.36, -0.2, 0.85, 0.2, 0.1, 0], [0.76, 0.2, 1.25, 0.23, -0.2, 1], [1.08, -0.1, 0.55, 0.15, 0.15, 0]], crownOut: 0.1, crownLean: 0.15, crownFoot: 0.5, crownFlow: [9, 14], crownQuick: [18, 22], crownTorn: [1.1, 1.0], crownEdge: 0.11, crownGlow: [0.3, 0.14], crownSmoke: [0.032, 1.8, 0.9, 0.26], crownGaps: [-0.2, 0.56], crownRim: [0.1, 0.22, 0.85, 1.37], crownHeat: [[0.3, 0.02, 0.0], [0.95, 0.14, 0.01], [1.35, 0.42, 0.03], [1.45, 0.85, 0.1], [1.5, 1.3, 0.6]], "+s[j:]
open(R+C,'w').write(s)
sub(C, "the tips sway and are torn (`crownTorn`", "between the flames low fire runs along the rim (`crownRim`: its least height and how much more it may rise, in radii, and between which angles from the top it thins away to nothing, so the crown ends by thinning along the rim and not in a corner), with dark gaps down to the glass at `crownGaps`; a flame's heat falls from its foot to its tip and from its middle to its edge through `crownHeat` (deep red, red-orange, orange, yellow, and white only by the glass), in streaks that run up it; the tips sway and are torn (`crownTorn`")
between(L, "vec4 crownFlame(vec2 p,", "void main() {\n  vec3 ray = normalize(vView);",
"""vec4 crownFlame(vec2 p, float phi, float lean, float tall, float wide, float bend, float licks, float id) {
  vec2 s = vec2(sin(phi), cos(phi)) * 0.96;
  vec2 d = vec2(sin(lean), cos(lean));
  vec2 n = vec2(d.y, -d.x);
  vec2 g = p - s;
  float lt = tall * (0.35 + 1.3 * fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)));
  float al = dot(g, d) / lt;
  float ac = clamp(al, 0.0, 1.0);
  float sway = (fbm(vec2(ac * 2.2 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 1.1 * ac * lt;
  float bow = bend + (fbm(vec2(uTime * ${(CALM.crownQuick[0]! * 0.8).toFixed(1)} + id * 3.0, id * 13.7)) - 0.5) * 0.5;
  float b = dot(g, n) - bow * ac * ac * lt - sway;
  float wa = wide * pow(1.0 - ac, 0.7) * (1.0 + ${CALM.crownFoot.toFixed(2)} * (1.0 - smoothstep(0.0, 0.3, ac)));
  // A round foot and a pointed tip: no corner anywhere.
  float sd = wa - length(vec2(b, min(al, 0.0) * lt)) - max(al - 1.0, 0.0) * lt;
  // A lick broken off above the tip: it rises and shrinks to nothing, and the next one follows.
  float up = fract(uTime * 5.0 + id * 0.37);
  float at = 1.12 + 0.45 * up;
  float lb = dot(g, n) - bow * at * at * lt - (fbm(vec2(at * 2.2 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 1.1 * lt;
  float big = wide * 0.6 * (1.0 - up) * licks;
  float lick = big - length(vec2(lb, (al - at) * lt * 0.45));
  return sd > lick ? vec4(sd, al, b / max(wa, 0.02), 0.0) : vec4(lick, 0.9, lb / max(big, 0.02), 1.0);
}
""")
H="CALM.crownHeat"
def v3(k): return "vec3(${%s[%d]!.map((v) => v.toFixed(3)).join(', ')})"%(H,k)
between(L, "  } else if (kind > 16.5) {", "  } else if (kind > 15.5) {\n    // A tongue of the fire on the wire, rooted at the glass",
"""  } else if (kind > 16.5) {
    // The crown of the standing ball: single flames on the upper rim of the glass, in the picture's plane.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    float lean = vQ.z;
    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);
    vec4 one;
${CALM.crown.map((c, k) => `    one = crownFlame(p, ${c[0]!.toFixed(3)}, lean * 0.4 + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)}, ${c[2]!.toFixed(3)}, ${c[3]!.toFixed(3)}, lean * 0.6 + ${c[4]!.toFixed(3)}, ${c[5]!.toFixed(1)}, ${(k + 1).toFixed(1)} + seed);\\n    if (one.x > best.x) best = one;`).join('\\n')}
    // Low fire runs along the rim between the flames and thins away at the crown's ends.
    float phiP = atan(p.x, p.y);
    float rad = length(p) - 0.96;
    float ends = 1.0 - smoothstep(${CALM.crownRim[2]!.toFixed(2)}, ${CALM.crownRim[3]!.toFixed(2)}, abs(phiP));
    float hb = (${CALM.crownRim[0]!.toFixed(3)} + ${CALM.crownRim[1]!.toFixed(3)} * fbm(vec2(phiP * 3.0 + seed * 5.0, uTime * ${CALM.crownQuick[0]!.toFixed(1)}))) * ends;
    if (hb - rad > best.x) best = vec4(hb - rad, clamp(rad / 1.2, 0.0, 1.0), 0.5, 0.0);
    // The crown itself ends there too: a flame's side that reaches further round the ball thins away.
    best.x -= (1.0 - ends) * 0.5 * (1.0 - smoothstep(0.0, 0.6, rad));
    float sd = best.x;
    float al = clamp(best.y, 0.0, 1.4);
    vec2 flow = vec2(sin(lean * 0.6), cos(lean * 0.6));
    vec2 across = vec2(flow.y, -flow.x);
    float n1 = fbm(p * 2.4 - flow * uTime * ${CALM.crownFlow[0]!.toFixed(2)} + seed * 13.0);
    float n2 = fbm(p * 8.0 - flow * uTime * ${CALM.crownFlow[1]!.toFixed(2)} + seed * 29.0);
    // Streaks drawn out along the flames: fine across them, long along them.
    float st = fbm(vec2(dot(p, across) * 11.0 + seed * 3.0, dot(p, flow) * 1.6 - uTime * ${CALM.crownFlow[1]!.toFixed(2)}));
    float dens = sd / 0.2 - (n1 - 0.42) * ${CALM.crownTorn[0]!.toFixed(2)} * (0.15 + al) - (n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * (0.25 + 0.75 * al);
    // Dark gaps down to the glass.
    float notch = 0.0;
${CALM.crownGaps.map((g, k) => `    notch = max(notch, 1.0 - smoothstep(0.03, 0.11, abs(phiP - ${g.toFixed(3)} - (fbm(vec2(uTime * 6.0, ${(k * 7.3 + 1.1).toFixed(1)} + seed)) - 0.5) * 0.12)));`).join('\\n')}
    dens -= notch * 4.0 * (1.0 - smoothstep(0.1, 0.5, rad));
    float fa = smoothstep(0.0, ${CALM.crownEdge.toFixed(2)}, dens);
    // Its heat is graded: it falls from the foot to the tip and from the middle to the edge, so the orange widens toward the tips, the upper third is orange to red, and no band of one width runs round it. Streaks run up inside; darker gaps stand between them.
    float gap = smoothstep(0.5, 0.68, n2) * smoothstep(0.08, 0.4, al);
    float heat = smoothstep(0.0, 0.5 + 0.9 * al, dens) * (1.0 - 0.8 * smoothstep(0.2, 0.95, al)) * (0.45 + 1.1 * st) - 0.3 * gap;
    heat = clamp(heat, 0.0, 1.0);
    vec3 fc = heat < 0.3 ? mix(%s, %s, heat / 0.3) : heat < 0.6 ? mix(%s, %s, (heat - 0.3) / 0.3) : mix(%s, %s, (heat - 0.6) / 0.4);
    // White only in the lowest fifth, by the glass.
    fc = mix(fc, %s, (1.0 - smoothstep(0.06, 0.2, al)) * smoothstep(0.7, 1.2, dens) * smoothstep(0.35, 0.6, st));
    // The warm glow round the fire: added light, falling off from the flames' edge.
    float glow = ${CALM.crownGlow[0]!.toFixed(2)} * exp(-max(-sd, 0.0) / ${CALM.crownGlow[1]!.toFixed(2)}) * (0.8 + 0.4 * n1);
    // Smoke: one thin grey thread out of the tip of each of the two tallest flames, wavering, gone within one ball.
    float sm = 0.0;
${[...CALM.crown.map((c, k) => [c, k] as const)].sort((x, y) => y[0][2]! - x[0][2]!).slice(0, 2).map(([c, k]) => `    {
      float id = ${(k + 1).toFixed(1)} + seed;
      float lt = ${c[2]!.toFixed(3)} * (0.35 + 1.3 * fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)));
      float ln = lean * 0.4 + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)};
      vec2 d = vec2(sin(ln), cos(ln));
      float bow = lean * 0.6 + ${c[4]!.toFixed(3)} + (fbm(vec2(uTime * ${(CALM.crownQuick[0]! * 0.8).toFixed(1)} + id * 3.0, id * 13.7)) - 0.5) * 0.5;
      vec2 tip = vec2(sin(${c[0]!.toFixed(3)}), cos(${c[0]!.toFixed(3)})) * 0.96 + d * lt * 0.72 + vec2(d.y, -d.x) * (bow * 0.52 * lt + (fbm(vec2(1.58 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 0.8 * lt);
      vec2 su = normalize(d * 0.45 + vec2(0.0, 0.55));
      vec2 g = p - tip;
      float h = dot(g, su);
      float x = dot(g, vec2(su.y, -su.x)) - (fbm(vec2(h * 2.6 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.9 * smoothstep(0.0, 0.6, h);
      float hw = ${CALM.crownSmoke[0]!.toFixed(3)} * (0.6 + 1.3 * smoothstep(0.1, 1.5, h));
      float torn = fbm(vec2(x * 9.0 + id * 5.0, h * 3.0 - uTime * 2.0));
      sm = max(sm, (1.0 - smoothstep(hw * 0.45, hw, abs(x))) * smoothstep(0.0, 0.2, h) * (1.0 - smoothstep(${(CALM.crownSmoke[1]! * 0.5).toFixed(2)}, ${CALM.crownSmoke[1]!.toFixed(2)}, h)) * smoothstep(0.2, 0.45, torn + 0.25));
    }`).join('\\n')}
    sm *= ${CALM.crownSmoke[2]!.toFixed(2)};
    vec3 sc = vec3(${CALM.crownSmoke[3]!.toFixed(3)}, ${(CALM.crownSmoke[3]! * 0.96).toFixed(3)}, ${(CALM.crownSmoke[3]! * 0.94).toFixed(3)});
    // The thread lies over the tip it comes out of.
    rgb = ((fc * fa + vec3(1.0, 0.36, 0.06) * glow * (1.0 - fa)) * (1.0 - sm) + sc * sm) * level;
    a = (fa + sm * (1.0 - fa)) * level;
""" % (v3(0), v3(1), v3(1), v3(2), v3(2), v3(3), v3(4)))
sub(C, "warm: [5, 0.35, 0.5, 1.4],", "warm: [0, 0.35, 0.5, 1.4],")
