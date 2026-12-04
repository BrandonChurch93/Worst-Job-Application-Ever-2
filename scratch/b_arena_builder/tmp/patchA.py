p='src/arena/breaks.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:70]
    s=s.replace(a,b)
rep("  const ring: [number, number][] = [[far, 0], [-far, 0], [0, far], [0, -far], [near, near], [-near, near], [near, -near], [-near, -near]]",
"  const ring: [number, number][] = [[far, 0], [-far, 0], [0, far], [0, -far], [near, near], [-near, near], [near, -near], [-near, -near], [2 * far, 0], [-2 * far, 0], [0, 2 * far], [0, -2 * far], [2 * near, 2 * near], [-2 * near, 2 * near], [2 * near, -2 * near], [-2 * near, -2 * near]]")
rep("data[at + 3] = lit ? Math.round(255 * (0.62 + 0.38 * (inside / 8))) : 52","data[at + 3] = lit ? Math.round(255 * (0.62 + 0.38 * (inside / 16))) : 52")
open(p,'w').write(s)
p='src/arena/ground.ts'; s=open(p).read()
rep("mix( vec3( 1.15, 0.27, 0.02 ), vec3( 2.0, 0.72, 0.075 ), smoothstep( 0.66, 1.0, arenaW.a ) )","mix( vec3( 1.1, 0.24, 0.018 ), vec3( 1.75, 0.5, 0.04 ), smoothstep( 0.66, 1.0, arenaW.a ) )")
open(p,'w').write(s)
p='src/arena/wreck.ts'; s=open(p).read()
rep("const DUST = 44\n","const DUST = 96\n")
rep("        const born = 0.3 * rnd(seed, 990, d.k)\n","        const born = 0.22 * rnd(seed, 990, d.k)\n")
rep("        const dark = 0.5 * Math.sin(Math.PI * Math.sqrt(g)) * (1 - g * 0.55)\n        const size = 50 + 170 * g + 50 * rnd(seed, 991, d.k)","        const dark = 0.42 * Math.sin(Math.PI * Math.sqrt(g)) * (1 - g * 0.55)\n        const size = 34 + 130 * g + 40 * rnd(seed, 991, d.k)")
open(p,'w').write(s)
