def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:90])
    return s.replace(a, b)


p = 'src/arena/wounds/stuff.ts'
s = open(p).read()

# 1. the helper: the one curve by itself, the cooling, and the veins' breath calmed outside the ring.
i = s.index("export const veinCoolGlsl = (): string => /* glsl */ `")
j = s.index("`\n", i + 60) + 2
new = '''export const veinCoolGlsl = (): string => /* glsl */ `
// The one curve of the heat through the walk (the arena helper's lavaDayFade): 1 until HEAT.light.veinFade.from of the walk, a half every HEAT.light.veinFade.half of it.
float wHeatLeft( float frame ) {
  return pow( 0.5, max( 0.0, clamp( ( frame - ${glf(CUE.WALK)} ) / ${glf(CUE.PRESS - CUE.WALK)}, 0.0, 1.0 ) - ${glx(HEAT.light.veinFade.from)} ) / ${glx(HEAT.light.veinFade.half)} );
}
float wVeinRing( vec2 p ) {
  float d = length( max( abs( p - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
  return smoothstep( ${glx(HEAT.light.veinRing[0])}, ${glx(HEAT.light.veinRing[1])}, d );
}
float wVeinCool( vec2 p, float frame ) { return mix( 1.0, wHeatLeft( frame ), wVeinRing( p ) ); }
// The kept ground's long veins through the walk, for their breath (0.4 to 1, the join's): inside the ring the join's breath, untouched; outside it the breath is calmed to
// HEAT.light.breath of its swing (eased in over the walk's first HEAT.light.veinFade.from, before the cooling begins) and the vein cools on the one curve.
float wVeinWalk( vec2 p, float frame, float breathe ) {
  float ring = wVeinRing( p );
  float calm = ring * smoothstep( 0.0, ${glx(HEAT.light.veinFade.from)}, ( frame - ${glf(CUE.WALK)} ) / ${glf(CUE.PRESS - CUE.WALK)} );
  return mix( breathe, 0.7 + ${glx(HEAT.light.breath)} * ( breathe - 0.7 ), calm ) * mix( 1.0, wHeatLeft( frame ), ring );
}
`
'''
s = s[:i] + new + s[j:]

# the numbers' mirror for the tests
a = "  const t = Math.min(1, Math.max(0, (d - HEAT.light.veinRing[0]) / (HEAT.light.veinRing[1] - HEAT.light.veinRing[0])))\n  return 1 + (h - 1) * t * t * (3 - 2 * t)\n}\n"
s = rep(s, a, a + '''// The same for the kept veins' breath: what the join's breath (0.4 to 1) becomes at (x, y) on file frame f.
export function veinWalkAt(x: number, y: number, f: number, breathe: number): number {
  const d = Math.hypot(Math.max(Math.abs(x - (KEEP.button.x - PAGE.w / 2)) - SIZE.button.w / 2, 0), Math.max(Math.abs(y - (PAGE.h / 2 - KEEP.button.y)) - SIZE.button.h / 2, 0))
  const t = Math.min(1, Math.max(0, (d - HEAT.light.veinRing[0]) / (HEAT.light.veinRing[1] - HEAT.light.veinRing[0]))), ring = t * t * (3 - 2 * t)
  const u = Math.min(1, Math.max(0, (f - CUE.WALK) / (CUE.PRESS - CUE.WALK) / HEAT.light.veinFade.from)), calm = ring * u * u * (3 - 2 * u)
  return (breathe + (0.7 + HEAT.light.breath * (breathe - 0.7) - breathe) * calm) * veinCoolAt(x, y, f)
}
''')

# 2. the bed's light and the far veins' hot light fall on the one curve.
s = rep(s, "        float lightL = uHeat >= ${glx(HEAT.slow.knee)} ? 1.0 : exp( -( ${glx(HEAT.slow.knee)} - uHeat ) / ${glx(HEAT.light.fall)} );\n",
        "        // (The sheet critic, 12:33 PM MT, December 2, on sheets 83k and 83l: the fall too slow, 71 in 100 from 10250 to 10370 where the curve asks 53. The Builder, 5:19 AM MT:\n"
        "        // about half of 10106's red on 10238, about a quarter on 10370.) The bed's light falls on the one curve of the heat, the veins' own.\n"
        "        float lightL = wHeatLeft( uFrame );\n")
s = rep(s, "        float veinL = uHeat >= ${glx(HEAT.slow.knee)} ? 1.0 : exp( -( ${glx(HEAT.slow.knee)} - uHeat ) / ${glx(HEAT.light.fall)} );\n",
        "        float veinL = wHeatLeft( uFrame );\n")

# 3. the stain on the grey band in the east out; the outs as a list.
a = "        vec2 po = ( vP - vec2( ${glx(HEAT.light.out[0][0])}, ${glx(HEAT.light.out[0][1])} ) ) / vec2( ${glx(HEAT.light.out[0][2])}, ${glx(HEAT.light.out[0][3])} );\n        lightM *= footK * ( 1.0 - smoothstep( 0.2, 0.6, exp( -dot( po, po ) ) ) );\n"
s = rep(s, a, "        float outK = 1.0;\n${HEAT.light.out.map((o) => `        { vec2 po = ( vP - vec2( ${glx(o[0])}, ${glx(o[1])} ) ) / vec2( ${glx(o[2])}, ${glx(o[3])} ); outK *= 1.0 - smoothstep( 0.2, 0.6, exp( -dot( po, po ) ) ); }`).join('\\n')}\n        lightM *= footK * outK;\n")
s = rep(s, "out: [[286, -58, 46, 34]] }", "out: [[286, -58, 46, 34], [287, -172, 56, 40]], breath: 0.3, isles: [0.12, 0.8, 0.1], tile: [0.3, 0.45, 0.62], rim: 0.3 }")

# 4. the bed crusts over in pieces: dark islands that grow, not a cross-fade.
a = "        float lightAll = slowNear * uAfter * ( 1.0 - smoothstep( ${glx(HEAT.light.by[0])}, ${glx(HEAT.light.by[1])}, uHeat ) );\n"
s = rep(s, a,
        "        // (The sheet critic, 12:33 PM MT, December 2: \\\\\"the bed must crust over in pieces (dark islands that grow), not cross-fade\\\\\".) Each place of the bed turns at its own\n"
        "        // moment between the two heats: a low noise over the plates says when, so the crust comes as islands that grow and join.\n"
        "        float turnT = 1.0 - smoothstep( ${glx(HEAT.light.by[0])}, ${glx(HEAT.light.by[1])}, uHeat );\n"
        "        float turnAt = ${glx(HEAT.light.isles[0])} + ${glx(HEAT.light.isles[1])} * ( 0.65 * wNoise( vP * 0.021 + 91.0 ) + 0.35 * wNoise( vP * 0.083 + 47.0 ) );\n"
        "        float lightAll = slowNear * uAfter * smoothstep( turnAt - ${glx(HEAT.light.isles[2])}, turnAt + ${glx(HEAT.light.isles[2])}, turnT * ( 1.0 + 2.0 * ${glx(HEAT.light.isles[2])} ) );\n")

# 5. no flat orange tile: the light beside the lips is broken by crust, hotter at the bed's core, dark at its rim.
a = "        float footK = smoothstep( 0.0, 0.07, warm - ${glx(HEAT.light.foot[0])} - footN );\n"
s = rep(s, a, "        float footK = smoothstep( 0.0, 0.07, warm - ${glx(HEAT.light.foot[0])} - footN ) * ( ${glx(1 - HEAT.light.rim)} + ${glx(HEAT.light.rim)} * smoothstep( 0.0, 0.3, warm - ${glx(HEAT.light.foot[0])} - footN ) );\n")
a = "${glx(HEAT.light.beside)} * halo * halo * ( 0.7 + 0.3 * wNoise( vP * 0.45 + 13.0 ) ) );\n"
s = rep(s, a, "${glx(HEAT.light.beside)} * halo * halo * ( 0.7 + 0.3 * wNoise( vP * 0.45 + 13.0 ) ) * mix( ${glx(HEAT.light.tile[0])}, 1.0, smoothstep( ${glx(HEAT.light.tile[1])}, ${glx(HEAT.light.tile[2])}, wNoise( vP * 0.16 + 29.0 ) ) ) );\n")
s = rep(s, "    // yields: px on either side of a lit vein", "    // breath: how much of the join's breath the kept veins keep outside the ring through the walk; isles: when a place of the bed crusts over (first, spread, soft edge, of the\n    // turn between the two heats of `by`); tile: the light beside the lips under bits of crust (what is left under one, the noise's two levels); rim: how much darker the\n    // bed's light is at its rim than in its core.\n    // yields: px on either side of a lit vein")
s = rep(s, "by: [0.9, 0.967],", "by: [0.905, 0.98],")
open(p, 'w').write(s)

p = 'src/arena/wounds/old.ts'
s = open(p).read()
s = rep(s, "* breathe * wVeinCool( vP, uFrame );", "* wVeinWalk( vP, uFrame, breathe );")
i = s.index("// THE ONE LINE THAT IS NOT THE JOIN'S")
j = s.index("import * as THREE")
s = s[:i] + '''// THE ONE LINE THAT IS NOT THE JOIN'S (the Builder, 11:44 AM and 12:09 PM MT, December 2; the sheet critic, 12:33 PM MT): in the mark's fragment the long veins' light (the line
// that begins c += vec3( 0.52, 0.15, 0.025 ) * veins) ends in ONE factor, wVeinWalk( vP, uFrame, breathe ) from stuff.ts (veinCoolGlsl), where the join's line ended in breathe.
// Inside the button's box and its ring, and before the walk, that factor IS breathe and the line is the join's. Outside the ring, through the walk: the breath is calmed (it
// hid the fall: three frames of the walk did not fall in a line by count) and the vein cools on the one curve of the heat (0.469 on 10250, 0.25 at the press), eased in over
// 21 px. So the veins round the button cool with the bed, and the cap's box, its 10 px ring at 960 and the words' box stay the join's, px for px.
''' + s[j:]
i = s.index("      // (ADDED, the one line of this file that is not the join's.")
j = s.index("      c += vec3( 0.52, 0.15, 0.025 ) * veins * max( uDay.x")
s = s[:i] + "      // (ADDED, the one line of this file that is not the join's: its last factor was breathe. See the head of this file.)\n" + s[j:]
open(p, 'w').write(s)

p = 'tests/c8-wounds-heat.test.ts'
s = open(p).read()
s = rep(s, "    expect(old.split('* breathe * wVeinCool( vP, uFrame );').length - 1).toBe(1)\n",
        "    expect(old.split('* wVeinWalk( vP, uFrame, breathe );').length - 1).toBe(1)\n"
        "    // (the kept veins' breath: the join's inside the ring on every frame; outside it calmed to at most 1 in 10 of the vein's light through the walk proper)\n"
        "    for (let f = CUE.GONE; f <= SCENE.last; f += 7) for (const b of [0.4, 0.7, 1]) expect(veinWalkAt(bx + hw + 10, by, f, b)).toBe(b)\n"
        "    for (const f of [CUE.GONE, CUE.WALK]) for (const b of [0.4, 0.7, 1]) expect(veinWalkAt(bx + hw + 300, by, f, b)).toBe(b)\n"
        "    for (let f = 10237; f <= SCENE.last; f += 7) { const lo = veinWalkAt(bx + hw + 300, by, f, 0.4), hi = veinWalkAt(bx + hw + 300, by, f, 1); expect((hi - lo) / (hi + lo)).toBeLessThanOrEqual(0.1301) }\n")
s = rep(s, "import { HEAT, heatAt, veinCoolAt } from", "import { HEAT, heatAt, veinCoolAt, veinWalkAt } from")
open(p, 'w').write(s)
print('OK')
