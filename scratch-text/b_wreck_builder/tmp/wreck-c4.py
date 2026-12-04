# state C3 (with its SCRATCH-DBG lines) -> state C4: takes away and breaks up only (the sheet critic, 11:13 PM MT, December 2)
import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)
# --- numbers
rep("light: { line: 2.1, beside: 1.7, halo: 0.6, deep:", "light: { line: 2.1, beside: 1.7, halo: 0.15, deep:")
rep("net: { piece: [0.5, 0.64], fine: 0.085 },", "net: { piece: [0.54, 0.64], fine: 0.085, wide: [0.03, 0.45] },")
rep("    veinRag: { wide: [0.55, 1.75, 21], gap: [0.26, 0.36, 12] },\n", """    // (It was wide [0.55, 1.75]: the pin read 2.4 * most as the whole width; it is the half: a core of 8.4 px, MEASURED by the critic on 93a as a bar 42 by 11 px.)
    veinRag: { wide: [0.4, 1.0, 21], gap: [0.26, 0.36, 12] },
    // (The sheet critic on sheets 93a and 93b, 11:13 PM MT, December 2, state C4: \\"it only takes away and breaks up, no new light\\": \\"(a) the light round the stone out,
    // both X's (film (598, 490) and about x 707); (b) the bar at x 633 to 673 broken or out; (c) on 10106 lumps of unlike size, a few large, many small, none in rows,
    // the left smear out; (d) the level band at the top of the strip out or broken; (e) the dashes fewer and unlike, or out\\". The Builder, 11:18 PM MT: never yellow,
    // no level raised, only falling.) Nothing below adds light: each is a factor of at most 1 on light that stood in state C3, or a narrower reach.
    // (a) `out` below holds the two places; forks: no seam of the bed and no joint of the coals burns at a fork, where three meet (seam, coal: [dark to, whole from] of
    // the fork's distance in the cells' own measure), so no crossing of arms stands. halo is 0.15 (it was 0.6: the light beside a seam, cut by the net, lay as strewn
    // dashes of one size; now it is a lip of about 5 px on a burning seam). net.wide: [per px, share] a wider noise in the net, so the pieces are of unlike length and
    // stand in groups; piece[0] from 0.5 to 0.54: fewer.
    // (b), (d) brk: a vein of the band past the button's reach lies in short unlike strokes: cells of `cell` px along it, stretched and squeezed by a noise (warp: [px,
    // px a wave]); in a cell the stroke begins at from[0] + from[1] * (its number) and is long[0] + long[1] * (another) of the cell long, never past the cell's end, so
    // a dark gap stands between any two and no stroke is shorter than the widest core is wide; `dark`: the share of cells with no stroke; level: [dimmest,
    // brightest] stroke; group: [px, from, to of a noise] the light beside a vein and its soft glow lie in groups of unlike length, side: what they keep between two
    // groups (MEASURED on draw g25: cut by the strokes themselves they stood as upright ticks across the vein); near: [from, whole] arena px off the button's box
    // over which the vein nearest the button, lit by this ground in the join's own shape, breaks the same way: from outside the whole button's ring (29 px).
    // (e) MEASURED on draws g24, g25, o4 and b18, own 10230: the strewn dashes are the join's own flecks on the kept ground (18, 18, 16 and 18 warm film px in
    // film x 440 to 530, y 425 to 452: in the join and with the heat off alike), not this light. fleckThin: [per px, from, to of a noise, arena y] outside the ring,
    // eased in with the walk, the flecks south of that arena y stand only in patches: fewer; nothing changes in the ring or north of it (the words).
    // (c) sizes: the lumps of the coals are of three sizes: where a noise stands over big[0] they are 1 / big[1] times as large, under small[0] 1 / small[1] times, and
    // a dark joint runs where two sizes meet (joint: how wide, against the noise); warp: [px, per px] the large and the small ones are pushed about, so none lie in rows.
    sizes: { big: [0.6, 0.5], small: [0.47, 1.35], warp: [12, 0.035], joint: 2 }, forks: { seam: [0.18, 0.4], coal: [0.15, 0.35] },
    brk: { cell: 14, warp: [4, 40], from: [0.15, 0.3], long: [0.35, 0.5], dark: 0.38, level: [0.7, 1], side: 0.3, group: [26, 0.42, 0.58], near: [34, 46] }, fleckThin: [0.03, 0.45, 0.6, 60],
""")
rep("out: [] as readonly (readonly [number, number, number, number])[],", "out: [[-62, -220, 22, 20], [47, -223, 20, 18]] as readonly (readonly [number, number, number, number])[],")
# --- the lumps of three sizes
rep("""  return vec3( b - a, c - a, id );
}
""", """  return vec3( b - a, c - a, id );
}
// (HEAT.light.sizes.) The coals' lumps in three sizes: F is wFork of the place at the coals' own size; where the sizes' noise is high the lumps are large, where it is
// low small, and a dark joint lies where two sizes meet. up: the upper patches' finer measure.
vec3 wLumps( vec3 F, vec2 p, float up ) {
  float n = 0.7 * wNoise( p * 0.04 + 131.0 ) + 0.3 * wNoise( p * 0.11 + 17.0 );
  vec2 q = p + 3.0 * ( vec2( wNoise( p * 0.13 + 7.0 ), wNoise( p * 0.13 + 31.0 ) ) - 0.5 ) + ${glx(HEAT.light.sizes.warp[0])} * ( vec2( wNoise( p * ${glx(HEAT.light.sizes.warp[1])} + 57.0 ), wNoise( p * ${glx(HEAT.light.sizes.warp[1])} + 83.0 ) ) - 0.5 );
  vec3 G = F;
  if ( n > ${glx(HEAT.light.sizes.big[0])} ) G = wFork( q * ${glx(HEAT.light.coal.cell * HEAT.light.sizes.big[1])} * up + 37.0 );
  else if ( n < ${glx(HEAT.light.sizes.small[0])} ) G = wFork( q * ${glx(HEAT.light.coal.cell * HEAT.light.sizes.small[1])} * up + 59.0 );
  G.x = min( G.x, ${glx(HEAT.light.sizes.joint)} * min( abs( n - ${glx(HEAT.light.sizes.big[0])} ), abs( n - ${glx(HEAT.light.sizes.small[0])} ) ) );
  return G;
}
""")
a = "        vec3 tornF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} + 113.0 );\n"
rep(a, a + "        tornF = wLumps( tornF, vP, 1.0 );\n")
a = "        vec3 vtF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} + 113.0 );\n"
rep(a, a + "        vtF = wLumps( vtF, vP, 1.0 );\n")
a = "        vec3 coalF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} * coalUp + 113.0 );\n"
rep(a, a + "        coalF = wLumps( coalF, vP, coalUp );\n")
# --- forks
a = "        float seamN = wCrack( sq * ${glx(HEAT.seam.cell)} + 71.0 );\n"
rep(a, a + "        // (HEAT.light.forks: no seam burns at a fork.)\n        float seamFork = smoothstep( ${glx(HEAT.light.forks.seam[0])}, ${glx(HEAT.light.forks.seam[1])}, wFork( sq * ${glx(HEAT.seam.cell)} + 71.0 ).y );\n")
a = "        float halo = 1.0 - smoothstep( seamW, seamW + ${glx(HEAT.light.halo)}, seamN );\n"
rep(a, a + "        halo *= seamFork;\n")
a = "        float arm = mix( ${glx(HEAT.light.arms[0])}, ${glx(HEAT.light.arms[1])}, smoothstep( 0.3, 0.7, wNoise( vP * 0.04 + 57.0 ) ) );\n"
rep(a, a + "        arm *= seamFork;\n")
a = "        float coalLip = 1.0 - smoothstep( coalW, coalW + ${glx(HEAT.light.coal.lip[1])}, coalF.x );\n"
rep(a, a + "        float coalFork = smoothstep( ${glx(HEAT.light.forks.coal[0])}, ${glx(HEAT.light.forks.coal[1])}, coalF.y );\n")
rep("wNoise( vP * 0.21 + 67.0 ) ) * coalLine * netK + ${glx(HEAT.light.coal.lip[0])} * coalLip * coalLip * ( 1.0 - coalLine ) )",
    "wNoise( vP * 0.21 + 67.0 ) ) * coalLine * coalFork * netK + ${glx(HEAT.light.coal.lip[0])} * coalLip * coalLip * coalFork * ( 1.0 - coalLine ) )")
# --- the net
rep("wNoise( vP * ${glx(HEAT.light.net.fine)} + 151.0 ) );",
    "${glx(1 - HEAT.light.net.wide[1])} * wNoise( vP * ${glx(HEAT.light.net.fine)} + 151.0 ) + ${glx(HEAT.light.net.wide[1])} * wNoise( vP * ${glx(HEAT.light.net.wide[0])} + 97.0 ) );")
# --- the veins' strokes
rep("      float veins = 0.0, veinCore = 0.0, veinBeside = 0.0, veinsP = 0.0;\n", "      float veins = 0.0, veinCore = 0.0, veinBeside = 0.0, veinsP = 0.0, veinsB = 0.0;\n")
a = "        float ragGap = smoothstep( ${glx(HEAT.light.veinRag.gap[0])}, ${glx(HEAT.light.veinRag.gap[1])}, wNoise( vec2( along / ${glx(HEAT.light.veinRag.gap[2])} + fi * 6.7, sd * 8.0 + 5.0 ) ) );\n"
rep(a, a + """        // (HEAT.light.brk: short unlike strokes with dark between, no bar.)
        float brAl = ( along + ${glx(HEAT.light.brk.warp[0])} * ( wNoise( vec2( along / ${glx(HEAT.light.brk.warp[1])} + fi * 2.9, sd * 7.0 + 13.0 ) ) - 0.5 ) ) / ${glx(HEAT.light.brk.cell)};
        vec2 brId = vec2( floor( brAl ), fi * 7.0 + sd * 3.0 + 0.5 );
        float brF = fract( brAl ), brS = ${glx(HEAT.light.brk.from[0])} + ${glx(HEAT.light.brk.from[1])} * wHash( brId ), brE = min( 1.0, brS + ${glx(HEAT.light.brk.long[0])} + ${glx(HEAT.light.brk.long[1])} * wHash( brId + 5.7 ) );
        float brK = step( ${glx(HEAT.light.brk.dark)}, wHash( brId + 11.3 ) ) * smoothstep( brS - 0.05, brS + 0.05, brF ) * ( 1.0 - smoothstep( brE - 0.05, brE + 0.05, brF ) ) * mix( ${glx(HEAT.light.brk.level[0])}, ${glx(HEAT.light.brk.level[1])}, wHash( brId + 23.9 ) );
        float brG = smoothstep( ${glx(HEAT.light.brk.group[1])}, ${glx(HEAT.light.brk.group[2])}, wNoise( vec2( along / ${glx(HEAT.light.brk.group[0])} + fi * 5.1, sd * 3.0 + 7.0 ) ) );
        float ragGap0 = ragGap;
        ragGap *= brK;
        veinsB = max( veinsB, lit * ( brK * ( 1.0 - smoothstep( 1.0, 2.8, far ) ) + 0.22 * brG * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );
""")
rep("        veinsP = max( veinsP, min( 1.0, part ) * lit * ragGap * ( ( 1.0 - smoothstep( 1.0 * ragW, 2.8 * ragW, far ) ) + 0.22 * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );\n",
    "        veinsP = max( veinsP, min( 1.0, part ) * lit * ( ragGap * ( 1.0 - smoothstep( 1.0 * ragW, 2.8 * ragW, far ) ) + 0.22 * ragGap0 * brG * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );\n")
rep("        veinBeside = max( veinBeside, part * lit * ( 1.0 - smoothstep( 2.0, ${glx(HEAT.light.veinFar)}, far ) ) );\n",
    "        veinBeside = max( veinBeside, part * lit * mix( ${glx(HEAT.light.brk.side)}, 1.0, brG ) * ( 1.0 - smoothstep( 2.0, ${glx(HEAT.light.veinFar)}, far ) ) );\n")
rep("      veinsP *= veinIn;\n", "      veinsP *= veinIn;\n      veinsB *= veinIn;\n")
rep("vec3( 0.52, 0.15, 0.025 ) * mix( veins, veinsP, nearV ) * veinCool",
    "vec3( 0.52, 0.15, 0.025 ) * mix( mix( veins, veinsB, smoothstep( ${glx(HEAT.light.brk.near[0])}, ${glx(HEAT.light.brk.near[1])}, dBoxV ) * uAfter ), veinsP, nearV ) * veinCool")
# --- the join's flecks, fewer outside the ring
rep("  return ${HEAT_OFF ? 'wave' : `mix( wave, ${glx(HEAT.light.fleckStill)}, calm ) * mix( 1.0, wVeinLeft( p, frame ), ring )`}; // SCRATCH-DBG (HEAT_OFF)\n",
    "  float thin = mix( 1.0, smoothstep( ${glx(HEAT.light.fleckThin[1])}, ${glx(HEAT.light.fleckThin[2])}, wNoise( p * ${glx(HEAT.light.fleckThin[0])} + 301.0 ) ), calm * ( 1.0 - smoothstep( ${glx(HEAT.light.fleckThin[3] - 20)}, ${glx(HEAT.light.fleckThin[3])}, p.y ) ) );\n  return ${HEAT_OFF ? 'wave' : `mix( wave, ${glx(HEAT.light.fleckStill)}, calm ) * mix( 1.0, wVeinLeft( p, frame ), ring ) * thin`}; // SCRATCH-DBG (HEAT_OFF)\n")
open(p, 'w').write(s); print('C4 written', len(s))
