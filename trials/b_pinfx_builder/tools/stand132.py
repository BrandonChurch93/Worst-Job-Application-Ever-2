R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'; G='src/pages/step3/pinfx.ts'
# --- constants
sub(C, "through: 0.25, cool: [0.86, 0.4, 0.5], ember: 0.011 }", "through: 0.25, cool: [0.86, 0, 0.15], ember: 0.011, bloomLevel: 0, pool: 0.3, trail: [1.1, 2.2] }")
sub(C, "a spark, no pale disc before the lens.\n", "a spark, no pale disc before the lens. The ground round the standing ball stays dark, so the clear glass reads clear and the flames stand against the dark: the bloom is drawn at `bloomLevel` of itself (0: not at all), every pool of the fire's light on the floor at `pool` of itself, and the burnt trail on the floor fades out toward the standing ball (gone within `trail[0]` balls of its middle, whole from `trail[1]`), so the ball does not stand in a black patch with a cut edge.\n")
sub(C, "  burst: [2, 2],\n", "  burst: [2, 0],\n")
sub(C, "  glow: 2.2,\n", "  glow: 1.3,\n")
sub(C, "  level: [1.1, 0.6],\n  most8: [0.5, 1.0],\n", "  level: [1.1, 0.4],\n  most8: [0.5, 0.6],\n  puffs: 6,\n  puffLife: 0.1,\n  puffUp: 3.5,\n  puffWide: [0.2, 0.45],\n  puffDark: 0.8,\n")
sub(C, "and for those frames a true light of `burstLight` within `burstReach` balls on the table, the chrome and the glass.", "and for those frames a true light of `burstLight` within `burstReach` balls on the table, the chrome and the glass. The two frames are unlike: in the first a small hard white core, a thin bright torn ring and short uneven spokes; in the second the ring twice as wide and broken, the core gone orange and ragged, and hot pieces of steel thrown out as short streaks with dark ends. After them nothing of the burst is bright: `puffs` puffs of dark smoke rise from the place at `puffUp` balls a second for `puffLife` seconds, `puffWide` across at birth and death, `puffDark` thick, and thin away.")
sub(C, "stand: 0.8, colour: [1, 0.5, 0.15] }", "stand: 0.8, colour: [1, 0.5, 0.15], burst: 4 }")
sub(C, "and `stand` of that while the fire is taken down for the stand.", "and `stand` of that while the fire is taken down for the stand. In the two frames of a steel ball's burst within `burst` balls of the clear ball the light comes from the burst, in full.")
# --- page: the warm light comes from a burst
sub(G, "      const strength = Math.max(0, Math.min(1, level * (WARM.level", "      // In the frames of a steel ball's burst close by, the light on the glass comes from the burst.\n      let lit: number[] | null = null\n      for (const w of WORKED) {\n        if (!w[6]) continue\n        const age = time - w[0]! + WORKS.slack\n        if (age < 0 || age * 60 >= WORKS.burst[0]!) continue\n        const wx = w[1]! * BALL - head[0]\n        const wy = clampY(w[2]!) * BALL - head[1]\n        const wz = (floorZ(w[3]!) + 0.5) * BALL - head[2]\n        const far = Math.hypot(wx, wy, wz)\n        if (far > WARM.burst * BALL || far < 1) continue\n        lit = [wx / far, wy / far, wz / far]\n      }\n      const strength = lit ? Math.min(1, level) : Math.max(0, Math.min(1, level * (WARM.level")
sub(G, "v: [strength, dx / dl, dy / dl, dz / dl, WARM.colour[0]!", "v: [strength, lit ? lit[0]! : dx / dl, lit ? lit[1]! : dy / dl, lit ? lit[2]! : dz / dl, WARM.colour[0]!")
# --- lights: bloom, pool, trail
sub(L, "      if (stand > 0) put(0, path[0]!, path[1]!, path[2]!, 0, 0, 0, CALM.bloom * BALL / 2, 0, 0.23, 12, level * stand, 0, CALM.bloomUp, CALM.bloom)", "      if (stand > 0 && CALM.bloomLevel > 0) put(0, path[0]!, path[1]!, path[2]!, 0, 0, 0, CALM.bloom * BALL / 2, 0, 0.23, 12, level * stand * CALM.bloomLevel, 0, CALM.bloomUp, CALM.bloom)")
sub(L, "  gl_FragColor = vec4(rgb, a) * mix(1.0, uThrough * smoothstep(uBall * 0.5, uBall * 0.7, vHero.z - vView.z), glass);", "  // Round the standing ball the ground stays dark: the fire's pools are low, and the burnt trail fades out toward the ball.\n  float low = vP.w > 0.5 && vP.w < 1.5 ? mix(1.0, ${CALM.pool.toFixed(2)}, uStand) : 1.0;\n  float clearOf = vP.w > 1.5 && vP.w < 2.5 ? mix(1.0, smoothstep(uBall * ${CALM.trail[0]!.toFixed(2)}, uBall * ${CALM.trail[1]!.toFixed(2)}, length(vView - vHero)), uStand) : 1.0;\n  gl_FragColor = vec4(rgb, a) * mix(1.0, uThrough * smoothstep(uBall * 0.5, uBall * 0.7, vHero.z - vView.z), glass) * low * clearOf;")
# --- lights: the burst
s=open(R+L).read(); i=s.index("    // The burst of a burning steel ball: a solid piece,"); j=s.index("  } else if (kind > 12.5) {",i)
new = """    // The burst of a burning steel ball: solid pieces, since light that is only added does not show before flames. Two film frames, unlike each other (vQ.z: 0 the first, 1 the second). First: a small hard white core with a dark red edge, a thin bright ring torn by noise, short uneven spokes. Second: the ring twice as wide and broken, the core orange and ragged, hot pieces of steel thrown out as short streaks with dark ends.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float r = length(q);
    vec2 way = q / max(r, 0.001);
    float second = step(0.5, vQ.z);
    float lobes = fbm(way * 1.6 + seed * 19.0);
    float R = mix(0.33, 0.68, second) * (0.88 + 0.24 * lobes);
    float gaps = mix(0.5 + 0.5 * smoothstep(0.3, 0.5, fbm(way * 3.1 + seed * 5.0)), smoothstep(0.44, 0.56, fbm(way * 2.7 + seed * 31.0)), second);
    float ring = (1.0 - smoothstep(0.01, mix(0.028, 0.022, second), abs(r - R))) * gaps;
    float cells = mix(9.0, 12.0, second);
    float u = atan(q.y, q.x) / 6.2832 * cells + seed * 3.7;
    float cell = floor(u);
    float h1 = fract(sin(cell * 12.9898 + seed * 78.233) * 43758.5453);
    float h2 = fract(sin(cell * 39.346 + seed * 11.135) * 24634.6345);
    float h3 = fract(sin(cell * 73.156 + seed * 52.235) * 13758.5453);
    float across = abs(fract(u) - 0.5 - (h2 - 0.5) * 0.5) * 6.2832 * r / cells;
    float len = 0.2 + 0.4 * h1;
    float spoke = (1.0 - smoothstep(0.004, 0.014, across + 0.012 * r / len)) * smoothstep(0.07, 0.1, r) * (1.0 - smoothstep(len * 0.55, len, r)) * step(0.18, h3);
    float where = 0.4 + 0.5 * h1;
    float along = (r - where) / (0.05 + 0.05 * h3);
    float piece = (1.0 - smoothstep(0.006, 0.016, across)) * (1.0 - smoothstep(0.75, 1.0, abs(along))) * step(0.12, h2);
    float lines = mix(spoke, piece, second);
    float cr = r * (1.0 + (fbm(way * 2.3 + seed * 7.0) - 0.5) * mix(0.25, 0.8, second));
    float core = 1.0 - smoothstep(mix(0.085, 0.07, second), mix(0.105, 0.13, second), cr);
    float edge = (1.0 - smoothstep(mix(0.11, 0.13, second), mix(0.15, 0.2, second), cr)) * 0.7;
    vec3 lineC = mix(mix(uBurst, vec3(1.5, 0.75, 0.12), smoothstep(0.1, len, r)), mix(vec3(0.2, 0.03, 0.01), vec3(1.5, 1.1, 0.4), 1.0 - smoothstep(0.25, 0.8, abs(along))), second);
    float ra = ring * mix(0.95, 0.8, second);
    vec4 o = vec4(vec3(0.3, 0.035, 0.008) * edge, edge);
    o = vec4(mix(vec3(1.5, 1.2, 0.6), vec3(1.4, 0.5, 0.06), second) * ra, ra) + o * (1.0 - ra);
    o = vec4(lineC * lines, lines) + o * (1.0 - lines);
    o = vec4(mix(uBurst, vec3(1.5, 0.62, 0.08), second) * core, core) + o * (1.0 - core);
    float shown = smoothstep(0.0, 0.3, level);
    rgb = o.rgb * shown;
    a = o.a * shown;
"""
s=s[:i]+new+s[j:]; open(R+L,'w').write(s)
sub(L, "          put(at[0], at[1], at[2] + 0.5 * BALL, 0, 0, 0, WORKS.glow * BALL, WORKS.most8[1]!, id * 0.13, 8, k * WORKS.level[1]!, WORKS.glowColour)", "          put(at[0], at[1], at[2] + 0.5 * BALL, 0, 0, 0, WORKS.glow * BALL, WORKS.most8[1]!, id * 0.13, 8, k * WORKS.level[1]! * (frames < 1 ? 1 : 0.6), WORKS.glowColour)")
sub(L, "WORKS.heart * BALL, WORKS.most8[0]!, id * 0.29, 14, k, [0, 0, WORKS.before * BALL])", "WORKS.heart * BALL, WORKS.most8[0]!, id * 0.29, 14, k, [0, frames < 1 ? 0 : 1, WORKS.before * BALL])")
sub(L, "        for (let i = 0; i < WORKS.embers; i++) {\n          const life = WORKS.emberLife * (0.5 + 0.5 * chance(i, id * 31 + 123))", "        // After the two frames: dark smoke that rises from the place and thins away. Nothing of the burst is bright then.\n        const smoked = (frames - WORKS.burst[0]!) / 60\n        if (smoked >= 0 && smoked < WORKS.puffLife) {\n          const u = smoked / WORKS.puffLife\n          for (let i = 0; i < WORKS.puffs; i++) {\n            const turn = chance(i, id * 31 + 141) * Math.PI * 2\n            const out = (0.1 + 0.5 * chance(i, id * 31 + 142)) * BALL * (0.5 + u)\n            const long = (0.9 + 0.9 * u) * BALL * (0.7 + 0.6 * chance(i, id * 31 + 144))\n            put(at[0] + Math.cos(turn) * out, at[1] + Math.sin(turn) * out, at[2] + 0.3 * BALL + WORKS.puffUp * BALL * smoked * (0.6 + 0.8 * chance(i, id * 31 + 143)), Math.cos(turn) * 0.25 * long, Math.sin(turn) * 0.25 * long, long, span(WORKS.puffWide, u) * BALL, 0.16 + 0.6 * u, chance(i, id * 31 + 145), 0, 1, [0, WORKS.puffDark, 2])\n          }\n        }\n        for (let i = 0; i < WORKS.embers; i++) {\n          const life = WORKS.emberLife * (0.5 + 0.5 * chance(i, id * 31 + 123))")
