R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
s=open(R+C).read()
i=s.index("crown: [["); j=s.index("crownOut:", i)
# seat, lean, height, half width, bend, licks, and how far inside the outline of the glass its foot shows (1: not at all)
s=s[:i]+"crown: [[-1.0, -0.15, 0.65, 0.18, 0.2, 0, 1], [-0.7, 0.2, 1.15, 0.25, -0.15, 1, 0.95], [-0.4, -0.2, 0.8, 0.2, 0.22, 0, 1], [0.0, 0.15, 1.55, 0.28, -0.2, 1, 1], [0.36, -0.2, 0.95, 0.22, 0.1, 0, 0.94], [0.76, 0.2, 1.35, 0.26, -0.2, 1, 1], [1.02, -0.1, 0.65, 0.18, 0.15, 0, 0.96]], "+s[j:]
open(R+C,'w').write(s)
sub(C, "crownEdge: [0.11, 0.3],", "crownEdge: [0.24, 0.3],")
sub(C, "crownSmoke: [0.04, 1.5, 0.8, 0.3],", "crownSmoke: [0.04, 1.5, 0, 0.3],")
sub(C, "wash: 0.15,", "wash: 0.15, washFront: [0.1, 0.05, 0.95],")
sub(C, "its bend, and whether licks break off above its tip)", "its bend, whether licks break off above its tip, and how far inside the outline of the glass its foot shows, as a share of the radius: 1 for a flame that ends at the outline, less for a tongue that licks over the rim onto the front of the glass)")
sub(C, "The scorch at a hit is laid", "A second light, `washFront` (its strength, and from where to where across the ball it falls off, in radii toward the fire), lies before the glass and the arrow on the fire's side only: light on the arrow's upper edge, no shape. The scorch at a hit is laid")
sub(C, "  core: [0.1, 0.2, 0.27],", "  core: [0.085, 0.14, 0.2],")
# flames: less sway in the thin top, so no ribbon
sub(L, "id * 9.1)) - 0.5) * 1.7 * ac * lt;", "id * 9.1)) - 0.5) * 1.2 * ac * lt;")
sub(L, "id * 9.1)) - 0.5) * 1.7 * lt;\n  float big", "id * 9.1)) - 0.5) * 1.2 * lt;\n  float big")
# which flame won, for its foot inside the outline
sub(L, "    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);\n    vec4 one;\n", "    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);\n    vec4 one;\n    float inTo = 1.0;\n")
sub(L, "${(k + 1).toFixed(1)} + seed);\\n    if (one.x > best.x) best = one;`).join('\\n')}", "${(k + 1).toFixed(1)} + seed);\\n    if (one.x > best.x) { best = one; inTo = ${c[6]!.toFixed(3)}; }`).join('\\n')}")
sub(L, "    if (hb - rad > best.x) best = vec4(hb - rad, clamp(rad / 1.2, 0.0, 1.0), 0.5, 0.0);", "    if (hb - rad > best.x) { best = vec4(hb - rad, clamp(rad / 1.2, 0.0, 1.0), 0.5, 0.0); inTo = 1.0; }")
# edge: soft, see-through, never dark; the red is in the tips
sub(L, "    float heat = smoothstep(0.0, 0.5 + 0.9 * al, dens) * (1.0 - 0.8 * smoothstep(0.2, 0.95, al)) * (0.45 + 1.1 * st) - 0.3 * gap;",
       "    float heat = (0.42 + 0.58 * smoothstep(0.0, 0.5 + 0.9 * al, dens)) * (1.0 - 0.86 * smoothstep(0.2, 0.95, al)) * (0.25 + 1.5 * st) - 0.4 * gap * smoothstep(0.2, 0.6, dens);")
# a thin top is thinned away, so no ribbon stands over a tip
sub(L, "    float fa = smoothstep(-0.6 * ${CALM.crownEdge[1]!.toFixed(2)} * age,", "    dens -= 0.5 * smoothstep(0.75, 1.1, al) * (1.0 - best.w);\n    float fa = smoothstep(-0.6 * ${CALM.crownEdge[1]!.toFixed(2)} * age,")
# inside the outline of the glass: only the feet of the tongues that lick over the rim, torn at their lower end
sub(L, "    // Its heat is graded:", "    float rr = length(p);\n    fa *= smoothstep(inTo - 0.06 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr);\n    // Its heat is graded:")
sub(L, "    float glow = ${CALM.crownGlow[0]!.toFixed(2)} * exp(-max(-sd, 0.0) / ${CALM.crownGlow[1]!.toFixed(2)}) * (0.8 + 0.4 * n1);", "    float glow = ${CALM.crownGlow[0]!.toFixed(2)} * exp(-max(-sd, 0.0) / ${CALM.crownGlow[1]!.toFixed(2)}) * (0.8 + 0.4 * n1) * smoothstep(0.94, 1.0, rr);\n    sm *= smoothstep(0.94, 1.0, rr);") if False else None
s=open(R+L).read()
a="    float glow = ${CALM.crownGlow[0]!.toFixed(2)} * exp(-max(-sd, 0.0) / ${CALM.crownGlow[1]!.toFixed(2)}) * (0.8 + 0.4 * n1);"
assert s.count(a)==1
s=s.replace(a, a[:-1]+" * smoothstep(0.94, 1.0, rr);")
a="    sm *= ${CALM.crownSmoke[2]!.toFixed(2)};"
assert s.count(a)==1
s=s.replace(a, a[:-1]+" * smoothstep(0.94, 1.0, rr);")
open(R+L,'w').write(s)
# the crown is cut inside the outline by itself
sub(L, "* (kind > 14.5 && kind < 15.5 ? 0.0 : 1.0);\n  keep = min(keep, mix(1.0, uThrough", "* ((kind > 14.5 && kind < 15.5) || kind > 16.5 ? 0.0 : 1.0);\n  keep = min(keep, mix(1.0, uThrough")
# the light before the glass and the arrow, on the fire's side
sub(L, "    float wash = smoothstep(mix(-0.55, ${CALM.washFall[0]!.toFixed(2)}, uStand), mix(1.0, ${CALM.washFall[1]!.toFixed(2)}, uStand), s) * inside * (0.8 + 0.4 * fl);",
       "    float before = step(0.8, seed);\n    float wash = smoothstep(mix(mix(-0.55, ${CALM.washFall[0]!.toFixed(2)}, uStand), ${CALM.washFront[1]!.toFixed(2)}, before), mix(mix(1.0, ${CALM.washFall[1]!.toFixed(2)}, uStand), ${CALM.washFront[2]!.toFixed(2)}, before), s) * inside * mix(0.8 + 0.4 * fl, 1.0, before);")
sub(L, "      if (CALM.wash > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 1, 0.66 * BALL, CALM.wash, 0.47, 15, level * held, 0, 0, -CALM.washBack * BALL)\n",
       "      if (CALM.wash > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 1, 0.66 * BALL, CALM.wash, 0.47, 15, level * held, 0, 0, -CALM.washBack * BALL)\n      // And a little of it before the glass and the arrow, on the fire's side: light on the arrow's upper edge.\n      if (CALM.washFront[0]! > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 1, 0.66 * BALL, CALM.washFront[0]!, 0.9, 15, level * held, 0, 0, 0.6 * BALL)\n")
sub(L, "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 6 +", "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 7 +")
# burst: orange round a smaller white core
sub(L, "    vec3 coreC = mix(mix(vec3(1.5, 0.95, 0.3), uBurst, smoothstep(0.25, 0.7, core)),", "    vec3 coreC = mix(mix(vec3(1.4, 0.5, 0.06), uBurst, smoothstep(0.45, 0.9, core)),")
