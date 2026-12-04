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
s=s[:i]+"crown: [[-1.26, -0.3, 0.7, 0.13, 0.25, 0], [-0.86, 0.3, 1.15, 0.16, -0.15, 1], [-0.5, -0.25, 0.65, 0.12, 0.3, 0], [-0.02, 0.35, 1.5, 0.17, -0.3, 1], [0.34, -0.3, 0.9, 0.13, 0.1, 0], [0.84, 0.25, 1.35, 0.16, -0.25, 1], [1.22, -0.3, 0.7, 0.12, 0.2, 0]], crownOut: 0.18, crownLean: 0.45, crownFoot: 0.5, crownFlow: [9, 14], crownQuick: [10, 14], crownTorn: [1.1, 1.0], crownEdge: 0.11, crownGlow: [0.3, 0.14], crownSmoke: [0.028, 1.8, 0.9, 0.2], "+s[j:]
open(R+C,'w').write(s)
sub(C, "the tips sway and are torn (`crownTorn`: by large licks and by small notches, which climb at `crownFlow` radii a second)", "the tips sway and are torn (`crownTorn`: by large licks and by small notches, which climb at `crownFlow` radii a second; `crownQuick`: how fast a flame's height and its sway change, so no two film frames are one picture)")
between(L, "vec3 crownFlame(vec2 p,", "void main() {\n  vec3 ray = normalize(vView);",
"""vec4 crownFlame(vec2 p, float phi, float lean, float tall, float wide, float bend, float licks, float id) {
  vec2 s = vec2(sin(phi), cos(phi)) * 0.96;
  vec2 d = vec2(sin(lean), cos(lean));
  vec2 n = vec2(d.y, -d.x);
  vec2 g = p - s;
  float lt = tall * (0.8 + 0.4 * fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)));
  float al = dot(g, d) / lt;
  float ac = clamp(al, 0.0, 1.0);
  float sway = (fbm(vec2(ac * 2.2 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 0.9 * ac * lt;
  float bow = bend + (fbm(vec2(uTime * ${(CALM.crownQuick[0]! * 0.8).toFixed(1)} + id * 3.0, id * 13.7)) - 0.5) * 0.5;
  float b = dot(g, n) - bow * ac * ac * lt - sway;
  float wa = wide * pow(1.0 - ac, 0.7) * (1.0 + ${CALM.crownFoot.toFixed(2)} * (1.0 - smoothstep(0.0, 0.3, ac)));
  float sd = wa - abs(b) - max(al - 1.0, 0.0) * lt - max(-al, 0.0) * lt * 2.5;
  // A lick broken off above the tip: it rises and shrinks to nothing, and the next one follows.
  float up = fract(uTime * 5.0 + id * 0.37);
  float at = 1.12 + 0.45 * up;
  float lb = dot(g, n) - bow * at * at * lt - (fbm(vec2(at * 2.2 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 0.9 * lt;
  float big = wide * 0.55 * (1.0 - up) * licks;
  float lick = big - length(vec2(lb, (al - at) * lt * 0.45));
  return sd > lick ? vec4(sd, al, b / max(wa, 0.02), 0.0) : vec4(lick, 1.0, lb / max(big, 0.02), 1.0);
}
""")
between(L, "  } else if (kind > 16.5) {", "  } else if (kind > 15.5) {\n    // A tongue of the fire on the wire, rooted at the glass",
"""  } else if (kind > 16.5) {
    // The crown of the standing ball: single flames on the upper rim of the glass, in the picture's plane.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    float lean = vQ.z;
    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);
    vec4 one;
${CALM.crown.map((c, k) => `    one = crownFlame(p, ${c[0]!.toFixed(3)}, lean * 0.4 + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)}, ${c[2]!.toFixed(3)}, ${c[3]!.toFixed(3)}, lean * 0.6 + ${c[4]!.toFixed(3)}, ${c[5]!.toFixed(1)}, ${(k + 1).toFixed(1)} + seed);\\n    if (one.x > best.x) best = one;`).join('\\n')}
    float sd = best.x;
    float al = clamp(best.y, 0.0, 1.4);
    vec2 flow = vec2(sin(lean * 0.6), cos(lean * 0.6));
    vec2 across = vec2(flow.y, -flow.x);
    float n1 = fbm(p * 2.4 - flow * uTime * ${CALM.crownFlow[0]!.toFixed(2)} + seed * 13.0);
    float n2 = fbm(p * 8.0 - flow * uTime * ${CALM.crownFlow[1]!.toFixed(2)} + seed * 29.0);
    // Streaks drawn out along the flames: fine across them, long along them.
    float st = fbm(vec2(dot(p, across) * 9.0 + seed * 3.0, dot(p, flow) * 2.0 - uTime * ${CALM.crownFlow[1]!.toFixed(2)}));
    float dens = sd / 0.2 - (n1 - 0.42) * ${CALM.crownTorn[0]!.toFixed(2)} * (0.15 + al) - (n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * (0.25 + 0.75 * al);
    float fa = smoothstep(0.0, ${CALM.crownEdge.toFixed(2)}, dens);
    // Yellow-white through the lower half of each flame, in streaks; orange round it; red only at the edge and the tip; darker gaps inside.
    float low = 1.0 - smoothstep(0.3, 0.75, al);
    float heart = (1.0 - smoothstep(0.2, 0.7, abs(best.z) + (st - 0.5) * 1.1)) * low * smoothstep(0.1, 0.45, dens);
    float gap = smoothstep(0.5, 0.68, n2) * smoothstep(0.08, 0.4, al);
    float hv = 0.2 + 0.3 * smoothstep(0.0, 0.2 + 0.4 * n1, dens) + 0.46 * heart - 0.2 * gap - 0.14 * smoothstep(0.55, 1.0, al);
    vec3 fc = ramp(uClear, hv) * (0.82 + 0.36 * n1);
    // The warm glow round the fire: added light, falling off from the flames' edge.
    float glow = ${CALM.crownGlow[0]!.toFixed(2)} * exp(-max(-sd, 0.0) / ${CALM.crownGlow[1]!.toFixed(2)}) * (0.8 + 0.4 * n1);
    // Smoke: one thin grey thread out of the tip of each of the two tallest flames, wavering, gone within one ball.
    float sm = 0.0;
${[...CALM.crown.map((c, k) => [c, k] as const)].sort((x, y) => y[0][2]! - x[0][2]!).slice(0, 2).map(([c, k]) => `    {
      float id = ${(k + 1).toFixed(1)} + seed;
      float lt = ${c[2]!.toFixed(3)} * (0.8 + 0.4 * fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)));
      float ln = lean * 0.4 + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)};
      vec2 d = vec2(sin(ln), cos(ln));
      float bow = lean * 0.6 + ${c[4]!.toFixed(3)} + (fbm(vec2(uTime * ${(CALM.crownQuick[0]! * 0.8).toFixed(1)} + id * 3.0, id * 13.7)) - 0.5) * 0.5;
      vec2 tip = vec2(sin(${c[0]!.toFixed(3)}), cos(${c[0]!.toFixed(3)})) * 0.96 + d * lt * 0.72 + vec2(d.y, -d.x) * (bow * 0.52 * lt + (fbm(vec2(1.58 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 0.65 * lt);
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
""")
sub(C, "warm: [6, 0.9, 0, 2],", "warm: [5, 0.35, 0.5, 1.4],")
