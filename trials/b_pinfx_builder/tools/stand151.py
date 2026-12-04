R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(C, "crownSmoke: [0.04, 1.8, 0.7, 0.3],", "crownSmoke: [0.04, 1.5, 0.8, 0.3], crownSmokeOf: [[2, -0.5], [4, 0.45]],")
sub(C, "from the tips of the two tallest flames one thin grey thread of smoke each rises (`crownSmoke`: its half width and its length in radii, its darkness and its grey)", "from the tips of two flames one thin grey thread of smoke each rises (`crownSmoke`: its half width and its length in radii, its darkness and its grey; `crownSmokeOf`: which flames, and how far each thread drifts to the side as it rises: the two tallest flames reach the top of the frame when the lens is close, and a thread from them would not be in the picture)")
sub(L, "${[...CALM.crown.map((c, k) => [c, k] as const)].sort((x, y) => y[0][2]! - x[0][2]!).slice(0, 2).map(([c, k]) => `    {", "${CALM.crownSmokeOf.map(([k, drift]) => [CALM.crown[k!]!, k!, drift!] as const).map(([c, k, drift]) => `    {")
sub(L, "      vec2 su = normalize(d * 0.45 + vec2(0.0, 0.55));", "      vec2 su = normalize(d * 0.3 + vec2(${drift.toFixed(2)}, 0.7));")
