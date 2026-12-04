def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, a[:90], s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
L='/home/user/workspace/repo/src/table/real/lights/pinfx.ts'
T='/home/user/workspace/repo/src/table/pinfx.ts'
edit(L, [
 # 3a: at rest the fire is low
 ("    const lives = FIRE.slowLife + (1 - FIRE.slowLife) * fast\n",
  "    const lives = FIRE.slowLife + (1 - FIRE.slowLife) * fast\n    // A ball at rest burns low: its fire stands about 1.2 balls high, behind and round it.\n    const low = FIRE.restTall + (1 - FIRE.restTall) * fast\n"),
 ("      const rise = FIRE.climb * BALL * age * (0.5 + chance(key, 6)) * (crown ? 1.5 : 1)\n", "      const rise = FIRE.climb * BALL * age * (0.5 + chance(key, 6)) * (crown ? 1.5 : 1) * low\n"),
 ("      const long = FIRE.tall * BALL * grow * small * (1 +", "      const long = FIRE.tall * BALL * grow * small * low * (1 +"),
 # 3b: a steel ball's tail starts behind the ball, so the ball is seen
 ("      if (!crown && behind >= 1) continue\n", "      if (!crown && behind >= 1) continue\n      // A steel ball's tail starts behind the ball, so the ball itself is seen.\n      if (steel && !crown && far[Math.min(TRACK.points - 1, Math.round(back * TRACK.hz))]! < FIRE.steelClear * BALL) continue\n"),
 # 1: the corona
 ("    if (steel && dark > 0) put(3,", "    if (!steel && level > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 0, FIRE.corona * BALL / 2, 0, 0.61, 11, level, 0, 0, FIRE.corona)\n    if (steel && dark > 0) put(3,"),
 ("const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 3 + 2 * RAIL.frames", "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 4 + 2 * RAIL.frames"),
 ("  } else if (kind > 9.5) {\n",
  "  } else if (kind > 10.5) {\n    // The corona of the ball with the arrow: its own fire hugging it, white-gold, torn by the noise of the flames, taller above the ball than under it, never an even ring. Solid where it is thick, so it shows on a bright table, and it is the brightest thing round any ball.\n    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0) * vQ.w;\n    float r = length(q);\n    vec2 way = q / max(r, 0.001);\n    float n1 = fbm(way * 1.9 + vec2(seed * 13.0, -uTime * 1.5));\n    float n2 = fbm(q * 3.4 + vec2(seed * 7.0, -uTime * 3.1));\n    float reach = 1.0 + (0.1 + 1.5 * n1 * n1) * (0.45 + 0.55 * smoothstep(-0.6, 0.9, way.y)) * (vQ.w - 1.0) * 0.8;\n    float d = clamp((reach - r) / max(reach - 1.0, 0.001), 0.0, 1.0);\n    float dens = d - n2 * (0.25 + 0.6 * (1.0 - d));\n    float inner = smoothstep(0.9, 1.0, r);\n    a = smoothstep(0.0, 0.5, dens) * inner * level * 0.92;\n    rgb = mix(vec3(1.45, 0.8, 0.22), vec3(1.7, 1.55, 1.1), smoothstep(0.15, 0.7, dens)) * a + vec3(1.2, 0.8, 0.3) * exp(-max(0.0, r - 1.0) * 3.2) * inner * level * 0.35 * (0.6 + 0.8 * n1);\n  } else if (kind > 9.5) {\n"),
 ("  float keep = mix(1.0, max(front, behind), uGuard);\n", "  float keep = kind > 10.5 ? 1.0 : mix(1.0, max(front, behind), uGuard);\n"),
 # 3c: torn tongues
 ("    float dens = body * (1.1 - 0.4 * age) - n * (0.4 + 0.5 * age + 0.55 * y);\n",
  "    // The tip breaks into pieces: a finer noise eats the upper half, so the tongue ends in torn scraps and not in a point.\n    float scraps = fbm(vec2(x * 7.3 + seed * 43.0, y * 9.0 - t * 3.3 + seed * 3.0));\n    float dens = body * (1.1 - 0.4 * age) - n * (0.4 + 0.5 * age + 0.55 * y) - smoothstep(0.35, 0.95, y) * scraps * 0.85;\n"),
 ("    a = smoothstep(0.0, mix(0.46, 0.2, smoothstep(0.2, 0.8, vFore)), dens);\n", "    a = smoothstep(0.0, mix(0.5, 0.36, smoothstep(0.2, 0.8, vFore)), dens);\n"),
 # 2: embers at ball-gone in place of the stars
 ("      const cx = at[0]\n      const cy = at[1]\n      const cz = at[2] + high\n",
  "      if (ofBall) {\n        // Where a burning steel ball bursts (the burst itself is the pinball helper's): embers that arc out, fall and die.\n        for (let i = 0; i < WORKS.embers; i++) {\n          const life = WORKS.emberLife * (0.5 + 0.5 * chance(i, id * 31 + 123))\n          if (age >= life) continue\n          const turn = chance(i, id * 31 + 124) * Math.PI * 2\n          const out = span(WORKS.emberOut, chance(i, id * 31 + 126)) * BALL\n          const up = span(WORKS.emberUp, chance(i, id * 31 + 125)) * BALL\n          const zz = at[2] + 0.5 * BALL + up * age - 0.5 * WORKS.emberFall * BALL * age * age\n          if (zz < at[2] + 2) continue\n          const vz = up - WORKS.emberFall * BALL * age\n          put(at[0] + Math.cos(turn) * out * age, at[1] + Math.sin(turn) * out * age, zz, Math.cos(turn) * out * WORKS.emberLong, Math.sin(turn) * out * WORKS.emberLong, vz * WORKS.emberLong, WORKS.emberWide * BALL * (0.6 + 0.8 * chance(i, id * 31 + 128)), age / life, chance(i, id * 31 + 129), 2, 1, [1, 0, 0])\n        }\n        continue\n      }\n      const cx = at[0]\n      const cy = at[1]\n      const cz = at[2] + high\n"),
])
edit(T, [
 ("  steelShare: 0.4,\n", "  steelShare: 0.3,\n  steelClear: 0.75,\n  restTall: 0.6,\n  corona: 2.3,\n"),
 ("  steelSize: 0.55,\n", "  steelSize: 0.45,\n"),
 ("  steelReach: 0.5,\n", "  steelReach: 0.4,\n"),
 ("  colours: [[1.5, 0.3, 0.08],", "  embers: 26,\n  emberLife: 0.9,\n  emberOut: [1.5, 6],\n  emberUp: [4, 11],\n  emberFall: 30,\n  emberLong: 0.03,\n  emberWide: 0.07,\n  colours: [[1.5, 0.3, 0.08],"),
])
print('edited')
