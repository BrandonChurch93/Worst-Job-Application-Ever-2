def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, a[:90], s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
L='/home/user/workspace/repo/src/table/real/lights/pinfx.ts'
T='/home/user/workspace/repo/src/table/pinfx.ts'
edit(L, [
 # A. lean
 ("uniform float uOver;\nvarying vec2 vUv;", "uniform float uOver;\nuniform float uLean;\nvarying vec2 vUv;"),
 ("  float full = length(ax);\n  ax -= toEye * dot(ax, toEye);\n",
  "  float full = length(ax);\n  // A flame that stands on a roof is seen end-on from above: there it is leaned toward the top of the picture by `uLean` of its length, so the camera still sees a flame and not a dot.\n  float seen = full > 0.0001 ? length(ax - toEye * dot(ax, toEye)) / full : 1.0;\n  ax += vec3(0.0, 1.0, 0.0) * full * uLean * (1.0 - seen) * (1.0 - round);\n  ax -= toEye * dot(ax, toEye);\n"),
 ("  vFore = mix(full > 0.0001 ? len / full : 1.0, 1.0, round);", "  vFore = mix(full > 0.0001 ? min(1.0, len / full) : 1.0, 1.0, round);"),
 ("uCrowd: { value: 0 }, uOver:", "uCrowd: { value: 0 }, uLean: { value: 0 }, uOver:"),
 # B. ring out: no blue, and the white head is torn by the flames' own noise
 ("    float head = (1.0 - smoothstep(uBerth.x, uBerth.x * 1.7, off)) * (1.0 - smoothstep(0.0, 0.3, tail)) * smoothstep(0.1, 0.4, dens) * uGuard * (1.0 - steel);\n",
  "    // It is torn by the flames' own noise and reaches out unevenly, so it is no ring.\n    float head = (1.0 - smoothstep(uBerth.x, uBerth.x * (1.15 + 0.75 * lick), off)) * (1.0 - smoothstep(0.0, 0.3, tail)) * smoothstep(0.1, 0.4, dens) * smoothstep(0.25, 0.7, lick) * uGuard * (1.0 - steel);\n    // The comet of the last shot: all the fire near its head is white-hot.\n    head = max(head, uComet * vQ.w * smoothstep(0.25, 0.7, bare) * (1.0 - smoothstep(0.0, 0.3, tail)) * (1.0 - steel));\n"),
 ("    // One thin blue root right at the clear ball: the flames that lick its edge, as the camera sees it. Made of the flames, so it is uneven and alive, not a drawn ring; nowhere else is the fire blue.\n    float rim = uGuard * (1.0 - steel) * smoothstep(uBerth.x * 0.92, uBerth.x * 1.06, off) * (1.0 - smoothstep(uBerth.x * 1.04, uBerth.x * 1.2, off)) * (1.0 - smoothstep(0.3, 0.75, heat)) * (1.0 - smoothstep(0.0, 0.1, tail));\n    rgb = mix(rgb, uRoot, rim * 0.2);\n", ""),
 # C. steel rim in the dark
 ("  } else if (kind > 8.5) {\n    // A stretch of wire",
  "  } else if (kind > 9.5) {\n    // The light of its fire on a steel ball while the lamps are out: its edge shines on the side of the fire, unevenly, with one glint, so it reads as a ball of steel and not as a black disc.\n    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);\n    float r = length(q);\n    float nz = sqrt(max(0.0, 1.0 - r * r));\n    vec2 lit = normalize(vec2(sin(seed * 6.283) * 0.7, 1.0));\n    float side = 0.5 + 0.5 * dot(q / max(r, 0.001), lit);\n    float n = fbm(q * 2.3 + seed * 17.0 + vec2(0.0, -uTime * 1.1));\n    float edge = pow(1.0 - nz, 2.2) * (0.2 + 0.8 * side * side) * (0.6 + 0.8 * n);\n    vec2 g = q - lit * 0.5;\n    float glint = exp(-dot(g, g) * 34.0) * (0.75 + 0.25 * sin(uTime * 31.0 + seed * 50.0));\n    float disc = 1.0 - smoothstep(0.94, 1.0, r);\n    rgb = (uSteel[2] * edge * 1.5 + vec3(1.2, 0.95, 0.6) * glint) * level * disc;\n    a = 0.0;\n  } else if (kind > 8.5) {\n    // A stretch of wire"),
 ("const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 2 + 2 * RAIL.frames", "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 3 + 2 * RAIL.frames"),
 ("    const power = FIRE.lightPower * (steel ? FIRE.steelLight : 1) * Math.max(level, smoulder * 0.35) * flick * (1 + 0.3 * burst)\n    ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL, colour: steel ? LIGHT_STEEL : LIGHT_CLEAR, power, reach: FIRE.lightReach * BALL })\n    pools.push([path[0]!, path[1]!, path[2]!, glow * flick * (1 + 0.2 * burst), steel, ball])\n",
  "    if (steel && dark > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 0, BALL / 2, 0, ball * 0.37, 10, dark * level * FIRE.steelRim, 1, 0, BALL * 0.55)\n    // The comet of the last shot throws far more light, and farther: it races over the floor and the lamps as the ball passes.\n    const power = FIRE.lightPower * (steel ? FIRE.steelLight : 1) * Math.max(level, smoulder * 0.35) * flick * (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet)\n    ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL, colour: steel ? LIGHT_STEEL : LIGHT_CLEAR, power, reach: FIRE.lightReach * BALL * (1 + (COMET.reach - 1) * comet) })\n    pools.push([path[0]!, path[1]!, path[2]!, glow * flick * (1 + 0.2 * burst) * (1 + (COMET.pool - 1) * comet), steel, ball])\n"),
 ("  const crowd = Math.min(1, fires.reduce(", "  const dark = ctx.byId.get('pinfx.dark')?.v?.[0] ?? 0\n  const crowd = Math.min(1, fires.reduce("),
 # E. roof glow patch and lean
 ("      const flick = 0.75 + 0.25 * Math.sin(time * 19 + m * 2.1 + Math.sin(time * 7.7 + m) * 2)\n",
  "      const flick = 0.75 + 0.25 * Math.sin(time * 19 + m * 2.1 + Math.sin(time * 7.7 + m) * 2)\n      // The bed of the fire: a soft uneven glow on the roof, which is what the camera sees of it from above.\n      put(at[0], at[1] + (round ? 0 : (TOWN.share / 2 - 0.5) * h), at[2] + 0.1 * BALL, 0, 0, 0, TOWN.bed * Math.max(w, h), 0, m * 0.37, 3, level, TOWN.bedPower * flick)\n"),
 ("  b.geo.instanceCount = n\n  b.mat.uniforms.uTime!.value = time\n  const hero = ctx.byId.get('pinfx.fire.0')\n", "  b.geo.instanceCount = n\n  b.mat.uniforms.uTime!.value = time\n  b.mat.uniforms.uLean!.value = TOWN.lean\n  const hero = ctx.byId.get('pinfx.fire.0')\n"),
])
edit(T, [
 ("export const COMET = { at: 'last-shot', rise: 0.3, life: 1.6, wide: 1.3, hot: 0.4 }", "export const COMET = { at: 'last-shot', rise: 0.3, life: 1.6, wide: 2.3, hot: 1, light: 3.2, reach: 2.4, pool: 2.2 }"),
 ("  steelShare: 0.4,\n", "  steelShare: 0.4,\n  steelRim: 1,\n"),
 ("smokeClimb: 1.6, light: 1.3, reach: 3.2, gust: 45, die: 0.3 }", "smokeClimb: 1.6, light: 1.3, reach: 3.2, gust: 45, die: 0.3, lean: 0.8, bed: 0.42, bedPower: 1.1 }"),
])
print('edited')
