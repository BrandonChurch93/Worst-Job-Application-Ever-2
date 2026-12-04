R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(C, "[-1.28, -0.2, 0.5, 0.16, 0.25, 0, 1]", "[-1.2, -0.2, 0.5, 0.16, 0.25, 0, 1]")
sub(C, "[1.3, 0.2, 0.45, 0.15, -0.2, 0, 1]", "[1.22, 0.2, 0.45, 0.15, -0.2, 0, 1]")
sub(C, "crownRim: [0.14, 0.26, 1.15, 1.6], crownBarb: [0.38, 4.5, 4]", "crownRim: [0.14, 0.26, 1.3, 1.75], crownBarb: [0.3, 4.5, 4]")
sub(L, "(fract(ac * ${CALM.crownBarb[1]!.toFixed(1)} - uTime * ${CALM.crownBarb[2]!.toFixed(1)} + id * 0.71 + 0.5 * step(0.0, b) + 1.5 * fbm(vec2(id * 3.1, ac * 1.5))) - 0.35)", "(barb(fract(ac * ${CALM.crownBarb[1]!.toFixed(1)} - uTime * ${CALM.crownBarb[2]!.toFixed(1)} + id * 0.71 + 0.5 * step(0.0, b) + 1.5 * fbm(vec2(id * 3.1, ac * 1.5)))) - 0.4)")
sub(L, "// One flame of the crown on the standing ball,", "// A side tongue's outline along a flame: it runs out slowly and comes back in quickly, with no corner.\nfloat barb(float s) { return smoothstep(0.0, 0.7, s) * (1.0 - smoothstep(0.7, 1.0, s)); }\n// One flame of the crown on the standing ball,")
sub(L, "(n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * (0.3 + 0.3 * al);", "(n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * 0.45 * (1.0 - smoothstep(0.35, 0.8, al));")
sub(L, "float heat = (0.58 - 0.42 * smoothstep(0.3, 0.95, al)) * (0.75 + 0.5 * st) +", "float heat = (0.58 - 0.42 * smoothstep(0.3, 0.95, al)) * mix(0.75 + 0.5 * st, 1.0, smoothstep(0.4, 0.8, al)) +")
