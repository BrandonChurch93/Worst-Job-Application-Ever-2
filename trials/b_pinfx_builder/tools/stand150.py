R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(C, "crownEdge: 0.11,", "crownEdge: [0.11, 0.6],")
sub(C, "crownSmoke: [0.03, 1.8, 0.6, 0.12],", "crownSmoke: [0.04, 1.8, 0.7, 0.3],")
sub(C, "between the flames low fire runs along the rim", "the flames' edge is `crownEdge[0]` soft on a ball that stands and `crownEdge[1]` on one that moves fast, for the film's blur draws a hard edge that moves as a stair; between the flames low fire runs along the rim")
# the height and the sway of a flame change more from frame to frame
sub(L, "  float lt = tall * (0.35 + 1.3 * fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)));\n  float al = dot(g, d) / lt;",
       "  float lt = tall * (0.5 + 0.75 * clamp((fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)) - 0.5) * 2.6 + 0.5, 0.0, 1.0));\n  float al = dot(g, d) / lt;")
sub(L, "      float lt = ${c[2]!.toFixed(3)} * (0.35 + 1.3 * fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)));",
       "      float lt = ${c[2]!.toFixed(3)} * (0.5 + 0.75 * clamp((fbm(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)) - 0.5) * 2.6 + 0.5, 0.0, 1.0));")
sub(L, "id * 9.1)) - 0.5) * 1.1 * ac * lt;", "id * 9.1)) - 0.5) * 1.7 * ac * lt;")
sub(L, "id * 9.1)) - 0.5) * 1.1 * lt;\n  float big", "id * 9.1)) - 0.5) * 1.7 * lt;\n  float big")
sub(L, "id * 9.1)) - 0.5) * 0.8 * lt);\n      vec2 su", "id * 9.1)) - 0.5) * 1.2 * lt);\n      vec2 su")
sub(L, "    float fa = smoothstep(0.0, ${CALM.crownEdge.toFixed(2)}, dens);", "    float fa = smoothstep(0.0, mix(${CALM.crownEdge[0]!.toFixed(2)}, ${CALM.crownEdge[1]!.toFixed(2)}, age), dens);")
sub(L, "put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, 0, 0.31, 17, level * held, 0, lean, 0)", "put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, 0)")
# the smoke is lit by its fire at its foot
sub(L, "    rgb = ((fc * fa + vec3(1.0, 0.36, 0.06) * glow * (1.0 - fa)) * (1.0 - sm) + sc * sm) * level;", "    rgb = ((fc * fa + vec3(1.0, 0.36, 0.06) * glow * (1.0 - fa)) * (1.0 - sm) + sc * (0.75 + 0.5 * n1) * sm) * level;")
