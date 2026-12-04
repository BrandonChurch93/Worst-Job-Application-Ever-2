R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "crown: [[-1.2, -0.3, 0.75, 0.2, 0.25, 0], [-0.8, 0.3, 1.15, 0.24, -0.15, 1], [-0.42, -0.25, 0.6, 0.17, 0.3, 0], [0.0, 0.35, 1.5, 0.25, -0.3, 1], [0.4, -0.3, 0.85, 0.2, 0.1, 0], [0.82, 0.25, 1.3, 0.23, -0.25, 1], [1.22, -0.3, 0.65, 0.18, 0.2, 0]], crownOut: 0.3, crownLean: 0.6, crownFlow: [3.2, 5.5], crownTorn: [1.0, 0.75], crownEdge: 0.11, crownGlow: [0.3, 0.14], crownSmoke: [0.028, 1.8, 0.75, 0.15],",
       "crown: [[-1.2, -0.3, 0.65, 0.2, 0.25, 0], [-0.82, 0.3, 1.0, 0.24, -0.15, 1], [-0.36, -0.25, 0.55, 0.17, 0.3, 0], [0.0, 0.35, 1.25, 0.25, -0.3, 1], [0.46, -0.3, 0.75, 0.2, 0.1, 0], [0.8, 0.25, 1.1, 0.23, -0.25, 1], [1.22, -0.3, 0.6, 0.18, 0.2, 0]], crownOut: 0.18, crownLean: 0.6, crownFoot: 0.5, crownFlow: [3.2, 5.5], crownTorn: [1.1, 1.0], crownEdge: 0.11, crownGlow: [0.3, 0.14], crownSmoke: [0.028, 1.8, 0.8, 0.2], steelSmoke: 0,")
sub(C, "a side flame leans out from the glass", "each flame is broader at its foot by `crownFoot`, so neighbours' feet touch; a side flame leans out from the glass")
sub(C, "its darkness and its grey). A tongue", "its darkness and its grey). The smoke of the steel balls is thinned to `steelSmoke` of itself there: close to the lens their threads together are a dark band over the floor beside the ball. A tongue")
sub(L, "  float lt = tall * (0.82 + 0.36 * fbm(vec2(uTime * 2.4 + id * 17.0, id * 5.3)));\n  float al = dot(g, d) / lt;", "  float lt = tall * (0.88 + 0.24 * fbm(vec2(uTime * 2.4 + id * 17.0, id * 5.3)));\n  float al = dot(g, d) / lt;")
sub(L, "float lt = ${c[2]!.toFixed(3)} * (0.82 + 0.36 * fbm(", "float lt = ${c[2]!.toFixed(3)} * (0.88 + 0.24 * fbm(")
sub(L, "  float wa = wide * pow(1.0 - ac, 0.6) * (1.0 + 0.25 * sin(ac * 7.0 + id * 4.0 - uTime * 9.0) * ac);", "  float wa = wide * pow(1.0 - ac, 0.6) * (1.0 + 0.25 * sin(ac * 7.0 + id * 4.0 - uTime * 9.0) * ac) * (1.0 + ${CALM.crownFoot.toFixed(2)} * (1.0 - smoothstep(0.0, 0.3, ac)));")
sub(L, "    float n2 = fbm(p * 6.5 - flow", "    float n2 = fbm(p * 8.0 - flow")
sub(L, "    float heart = smoothstep(0.3, 0.8, dens) * (1.0 - smoothstep(0.4, 0.85, al));\n    float hv = 0.16 + 0.2 * smoothstep(0.0, 0.3, dens) + 0.62 * heart * (0.8 + 0.4 * n1) - 0.1 * smoothstep(0.6, 1.0, al);",
       "    float heart = smoothstep(0.42, 1.0, dens) * (1.0 - smoothstep(0.35, 0.8, al));\n    float hv = 0.16 + 0.2 * smoothstep(0.0, 0.35, dens) + 0.62 * heart * (0.65 + 0.7 * n2) - 0.1 * smoothstep(0.6, 1.0, al);")
sub(L, "    a = min(a, mix(1.0, 0.9, lean));\n", "    a = min(a, mix(1.0, 0.9, lean));\n    // At the stand the smoke of the steel balls is thinned: close to the lens it is a dark band over the floor.\n    a *= mix(1.0, ${CALM.steelSmoke.toFixed(2)}, uStand * step(0.5, steel) * step(-0.05, vQ.w));\n")
