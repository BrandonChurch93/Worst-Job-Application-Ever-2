R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
s=open(R+C).read()
i=s.index("crown: [["); j=s.index("crownGaps:", i)
s=s[:i]+"crown: [[-1.05, -0.15, 0.65, 0.18, 0.2, 0], [-0.72, 0.2, 1.15, 0.25, -0.15, 1], [-0.4, -0.2, 0.8, 0.2, 0.22, 0], [0.0, 0.15, 1.55, 0.28, -0.2, 1], [0.36, -0.2, 0.95, 0.22, 0.1, 0], [0.76, 0.2, 1.35, 0.26, -0.2, 1], [1.08, -0.1, 0.65, 0.18, 0.15, 0]], crownOut: 0.1, crownLean: 0.15, crownFoot: 0.5, crownFlow: [16, 20], crownQuick: [30, 34], crownTorn: [1.1, 1.0], crownEdge: 0.11, crownGlow: [0.3, 0.14], crownSmoke: [0.03, 1.8, 0.6, 0.12], "+s[j:]
open(R+C,'w').write(s)
sub(C, "crownRim: [0.1, 0.22, 0.85, 1.37]", "crownRim: [0.14, 0.26, 0.85, 1.37]")
sub(C, "pool: 0.3,", "pool: 0.6,")
sub(L, "1.0 - smoothstep(0.03, 0.11, abs(phiP - ", "1.0 - smoothstep(0.02, 0.075, abs(phiP - ")
sub(L, "    dens -= notch * 4.0 * (1.0 - smoothstep(0.1, 0.5, rad));", "    dens -= notch * 4.0 * (1.0 - smoothstep(0.08, 0.38, rad));")
sub(L, "    float gap = smoothstep(0.5, 0.68, n2) * smoothstep(0.08, 0.4, al);", "    float gap = smoothstep(0.52, 0.7, n2) * smoothstep(0.25, 0.6, al);")
# the smoke: a soft thread that wavers slowly, no zigzag ribbon
sub(L, "(fbm(vec2(h * 2.6 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.9 * smoothstep(0.0, 0.6, h);\n      float hw = ${CALM.crownSmoke[0]!.toFixed(3)} * (0.6 + 1.3 * smoothstep(0.1, 1.5, h));",
        "(fbm(vec2(h * 1.1 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.7 * smoothstep(0.0, 0.8, h);\n      float hw = ${CALM.crownSmoke[0]!.toFixed(3)} * (0.7 + 1.6 * smoothstep(0.1, 1.5, h));")
sub(L, "sm = max(sm, (1.0 - smoothstep(hw * 0.45, hw, abs(x))) * smoothstep(0.0, 0.2, h)", "sm = max(sm, (1.0 - smoothstep(hw * 0.15, hw, abs(x))) * smoothstep(0.0, 0.2, h)")
