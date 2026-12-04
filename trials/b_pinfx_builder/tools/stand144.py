R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "edge: 0.2, rim: 8,", "edge: 0.2, crown: [[-1.2, -0.3, 0.75, 0.2, 0.25, 0], [-0.8, 0.3, 1.15, 0.24, -0.15, 1], [-0.42, -0.25, 0.6, 0.17, 0.3, 0], [0.0, 0.35, 1.5, 0.25, -0.3, 1], [0.4, -0.3, 0.85, 0.2, 0.1, 0], [0.82, 0.25, 1.3, 0.23, -0.25, 1], [1.22, -0.3, 0.65, 0.18, 0.2, 0]], crownOut: 0.3, crownLean: 0.6, crownFlow: [3.2, 5.5], crownTorn: [1.0, 0.75], crownEdge: 0.11, crownGlow: [0.3, 0.14], crownSmoke: [0.028, 1.8, 0.75, 0.15], rim: 0,")
sub(C, "wisps: 8,", "wisps: 0,")
sub(C, "soot: 0.3,", "soot: 0,")
sub(C, "A tongue on the rim is torn by noise", "At the stand the fire is one crown of single flames on the upper rim of the glass as the lens sees it, drawn on one piece that faces the lens (`crown`: for each flame its seat on the rim as an angle from the top of the ball, its own lean, its height and its half width at the foot in ball radii, its bend, and whether licks break off above its tip). The feet keep their seats and touch their neighbours, the tips sway and are torn (`crownTorn`: by large licks and by small notches, which climb at `crownFlow` radii a second); the heart is yellow-white through the lower half of each flame, orange round it and red at the edge and tip; a side flame leans out from the glass by `crownOut` of its seat's angle, and the whole crown leans against the way of the ball, `crownLean` at the most. Round the fire a warm glow is added (`crownGlow`: how strong, and how far it reaches in radii), and from the tips of the two tallest flames one thin grey thread of smoke each rises (`crownSmoke`: its half width and its length in radii, its darkness and its grey). A tongue on the rim is torn by noise")
# GLSL: one flame of the crown
sub(L, "void main() {\n  vec3 ray = normalize(vView);\n  float off = length(cross(ray, vHero));",
"""// One flame of the crown on the standing ball, in the picture's plane, measured in ball radii from the ball's middle. Its seat on the rim is fixed; it tapers to a point, bends, and sways the more the higher. Gives how far inside its edge the place lies, how far along it, and how far its tip has swayed.
vec3 crownFlame(vec2 p, float phi, float lean, float tall, float wide, float bend, float licks, float id) {
  vec2 s = vec2(sin(phi), cos(phi)) * 0.96;
  vec2 d = vec2(sin(lean), cos(lean));
  vec2 n = vec2(d.y, -d.x);
  vec2 g = p - s;
  float lt = tall * (0.82 + 0.36 * fbm(vec2(uTime * 2.4 + id * 17.0, id * 5.3)));
  float al = dot(g, d) / lt;
  float ac = clamp(al, 0.0, 1.0);
  float sway = (fbm(vec2(ac * 2.0 - uTime * 2.6 + id * 31.0, id * 9.1)) - 0.5) * 0.7 * ac * lt;
  float b = dot(g, n) - bend * ac * ac * lt - sway;
  float wa = wide * pow(1.0 - ac, 0.6) * (1.0 + 0.25 * sin(ac * 7.0 + id * 4.0 - uTime * 9.0) * ac);
  float sd = wa - abs(b) - max(al - 1.0, 0.0) * lt - max(-al, 0.0) * lt * 0.6;
  // A lick broken off above the tip: it rises and shrinks to nothing, and the next one follows.
  float up = fract(uTime * 2.3 + id * 0.37);
  float at = 1.1 + 0.4 * up;
  float lb = dot(g, n) - bend * at * at * lt - (fbm(vec2(at * 2.0 - uTime * 2.6 + id * 31.0, id * 9.1)) - 0.5) * 0.7 * lt;
  float big = wide * 0.42 * (1.0 - up) * licks;
  float lick = big - length(vec2(lb, (al - at) * lt * 0.45));
  return vec3(max(sd, lick), al, wa);
}
void main() {
  vec3 ray = normalize(vView);
  float off = length(cross(ray, vHero));""")
import json
crown = None
# the crown branch, unrolled over the flames in the template
sub(L, "  } else if (kind > 15.5) {\n    // A tongue of the fire on the wire, rooted at the glass",
"""  } else if (kind > 16.5) {
    // The crown of the standing ball: single flames on the upper rim of the glass, in the picture's plane.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    float lean = vQ.z;
    vec3 best = vec3(-9.0, 0.0, 0.2);
    vec3 one;
    vec2 tipA = vec2(0.0);
    vec2 tipB = vec2(0.0);
${CALM.crown.map((c, k) => `    one = crownFlame(p, ${c[0]!.toFixed(3)}, lean + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)}, ${c[2]!.toFixed(3)}, ${c[3]!.toFixed(3)}, ${c[4]!.toFixed(3)}, ${c[5]!.toFixed(1)}, ${(k + 1).toFixed(1)} + seed);\n    if (one.x > best.x) best = one;`).join('\\n')}
    float sd = best.x;
    float al = clamp(best.y, 0.0, 1.4);
    vec2 flow = vec2(sin(lean), cos(lean));
    float n1 = fbm(p * 2.4 - flow * uTime * ${CALM.crownFlow[0]!.toFixed(2)} + seed * 13.0);
    float n2 = fbm(p * 6.5 - flow * uTime * ${CALM.crownFlow[1]!.toFixed(2)} + seed * 29.0);
    float dens = sd / 0.2 - (n1 - 0.42) * ${CALM.crownTorn[0]!.toFixed(2)} * (0.15 + al) - (n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * (0.25 + 0.75 * al);
    float fa = smoothstep(0.0, ${CALM.crownEdge.toFixed(2)}, dens);
    // Yellow-white through the lower half of each flame, orange round it, red only at the edge and the tip; darker gaps inside.
    float heart = smoothstep(0.3, 0.8, dens) * (1.0 - smoothstep(0.4, 0.85, al));
    float hv = 0.16 + 0.2 * smoothstep(0.0, 0.3, dens) + 0.62 * heart * (0.8 + 0.4 * n1) - 0.1 * smoothstep(0.6, 1.0, al);
    hv *= 1.0 - 0.3 * smoothstep(0.52, 0.72, n2) * smoothstep(0.15, 0.5, al);
    vec3 fc = ramp(uClear, hv);
    // The warm glow round the fire: added light, falling off from the flames' edge.
    float glow = ${CALM.crownGlow[0]!.toFixed(2)} * exp(-max(-sd, 0.0) / ${CALM.crownGlow[1]!.toFixed(2)}) * (0.8 + 0.4 * n1);
    // Smoke: one thin grey thread from the tip of each of the two tallest flames, wavering, gone within one ball.
    float sm = 0.0;
${[...CALM.crown.map((c, k) => [c, k] as const)].sort((x, y) => y[0][2]! - x[0][2]!).slice(0, 2).map(([c, k]) => `    {
      float id = ${(k + 1).toFixed(1)} + seed;
      float lt = ${c[2]!.toFixed(3)} * (0.82 + 0.36 * fbm(vec2(uTime * 2.4 + id * 17.0, id * 5.3)));
      float ln = lean + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)};
      vec2 d = vec2(sin(ln), cos(ln));
      vec2 tip = vec2(sin(${c[0]!.toFixed(3)}), cos(${c[0]!.toFixed(3)})) * 0.96 + d * lt * 0.9 + vec2(d.y, -d.x) * (${c[4]!.toFixed(3)} * 0.81 * lt + (fbm(vec2(1.8 - uTime * 2.6 + id * 31.0, id * 9.1)) - 0.5) * 0.63 * lt);
      vec2 su = normalize(d * 0.45 + vec2(0.0, 0.55));
      vec2 g = p - tip;
      float h = dot(g, su);
      float x = dot(g, vec2(su.y, -su.x)) - (fbm(vec2(h * 1.7 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.55 * smoothstep(0.0, 0.7, h);
      float hw = ${CALM.crownSmoke[0]!.toFixed(3)} * (1.0 + 0.9 * smoothstep(0.2, 1.5, h));
      float torn = fbm(vec2(x * 9.0 + id * 5.0, h * 3.0 - uTime * 2.0));
      sm = max(sm, (1.0 - smoothstep(hw * 0.45, hw, abs(x))) * smoothstep(0.0, 0.12, h) * (1.0 - smoothstep(${(CALM.crownSmoke[1]! * 0.5).toFixed(2)}, ${CALM.crownSmoke[1]!.toFixed(2)}, h)) * smoothstep(0.2, 0.45, torn + 0.25));
    }`).join('\\n')}
    sm *= ${CALM.crownSmoke[2]!.toFixed(2)};
    vec3 sc = vec3(${CALM.crownSmoke[3]!.toFixed(3)}, ${(CALM.crownSmoke[3]! * 0.96).toFixed(3)}, ${(CALM.crownSmoke[3]! * 0.94).toFixed(3)}) * sm;
    rgb = (fc * fa + (sc + vec3(1.0, 0.36, 0.06) * glow) * (1.0 - fa)) * level;
    a = (fa + sm * (1.0 - fa)) * level;
  } else if (kind > 15.5) {
    // A tongue of the fire on the wire, rooted at the glass""")
# CPU: one piece for the crown
sub(L, "      // The fire's light on the glass, from above: behind the arrow, so nothing of it lies on the arrow's face.\n",
"""      // The crown of flames on the upper rim: one piece that faces the lens, leaned against the way of the ball.
      if (CALM.crown.length > 0) {
        const lean = Math.max(-CALM.crownLean, Math.min(CALM.crownLean, Math.atan2(bx * rx + by * ry + bz * rz, 1 + bx * ux + by * uy + bz * uz)))
        put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, 0, 0.31, 17, level * held, 0, lean, 0)
      }
      // The fire's light on the glass, from above: behind the arrow, so nothing of it lies on the arrow's face.
""")
sub(L, "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 5 + CALM.rim + CALM.wisps +", "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 6 + CALM.rim + CALM.wisps +")
# burst: a larger core with a soft fall-off, no cut spikes in the first frame; the second hot at its heart
sub(L, "    float lines = mix(spoke, piece, second);\n    float cr = r * (1.0 + (fbm(way * 2.3 + seed * 7.0) - 0.5) * mix(0.3, 0.9, second));\n    float core = 1.0 - smoothstep(mix(0.115, 0.07, second), mix(0.14, 0.14, second), cr);\n    float edge = (1.0 - smoothstep(mix(0.15, 0.14, second), mix(0.21, 0.24, second), cr)) * 0.7;",
"""    float lines = mix(0.0, piece, second);
    float cr = r * (1.0 + (fbm(way * 2.3 + seed * 7.0) - 0.5) * mix(0.12, 0.9, second));
    float core = 1.0 - smoothstep(mix(${WORKS.core[0]!.toFixed(3)}, 0.07, second), mix(${WORKS.core[1]!.toFixed(3)}, 0.14, second), cr);
    float edge = (1.0 - smoothstep(mix(${WORKS.core[1]!.toFixed(3)}, 0.14, second), mix(${WORKS.core[2]!.toFixed(3)}, 0.24, second), cr)) * 0.7;""")
sub(L, "    vec4 o = vec4(mix(vec3(0.3, 0.035, 0.008), vec3(0.9, 0.2, 0.02), second) * edge, edge);\n    o = vec4(lineC * lines, lines) + o * (1.0 - lines);\n    o = vec4(mix(uBurst, vec3(1.5, 0.6, 0.07), second) * core, core) + o * (1.0 - core);",
"""    vec4 o = vec4(mix(vec3(1.3, 0.42, 0.05), vec3(1.1, 0.3, 0.03), second) * edge, edge);
    o = vec4(lineC * lines, lines) + o * (1.0 - lines);
    // The first frame's core falls off softly: white, then yellow, then orange. The second is hot at its heart.
    vec3 coreC = mix(mix(vec3(1.5, 0.95, 0.3), uBurst, smoothstep(0.25, 0.7, core)), mix(vec3(1.5, 0.6, 0.07), vec3(1.6, 1.3, 0.7), 1.0 - smoothstep(0.02, 0.09, cr)), second);
    o = vec4(coreC * core, core) + o * (1.0 - core);""")
sub(C, "  burstLight: 5,", "  core: [0.13, 0.3, 0.42],\n  burstLight: 5,")
