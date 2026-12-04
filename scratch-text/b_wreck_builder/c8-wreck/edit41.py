def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
S='src/arena/wounds/stuff.ts'
rep(S,"  vec3 lipCol = vec3( 0.52, 0.5, 0.47 ) + vec3( 0.5, 0.68, 1.05 ) * uBeam;\n","""  // (The Builder, 6:45 PM MT: the pale lips go; the lips are broken slab edges, scorched dark toward the cut.) Pale only in the beam's own light; once it is out, a scorched broken edge.
  vec3 lipCol = mix( vec3( 0.1, 0.088, 0.078 ) * ( 0.65 + 0.7 * wNoise( vP * 0.3 + 2.0 ) ), vec3( 0.52, 0.5, 0.47 ), uBeam ) + vec3( 0.5, 0.68, 1.05 ) * uBeam;
""")
rep(S,"vec3( 0.034, 0.03, 0.027 ) * layer * block * ( 1.0 - 0.85 * smoothstep( 0.05, 0.7, vS.x ) )","vec3( 0.034, 0.03, 0.027 ) * ( 1.0 + 1.5 * uDay.x ) * layer * block * ( 1.0 - 0.85 * smoothstep( 0.05, 0.7, vS.x ) * ( 1.0 - 0.5 * uDay.x ) )")
rep(S,"""#endif
#ifdef FURROW
  // (The Builder, 5:16 PM MT: ONE channel through the button by day too, with embers in it.)""","""  // (The Builder, 6:45 PM MT: the bed is charred rock one can see by day: dark grey, rough, with embers glowing in its cracks. Not flat black: a bed, not a hole.)
  float bedCrack = 1.0 - smoothstep( 0.015, 0.06, abs( plates - 0.5 ) );
  {
    float rock = 0.55 * wNoise( vP * 0.16 + 3.0 ) + 0.45 * wNoise( vP * 0.47 + 11.0 );
    floorCol += vec3( 0.15, 0.138, 0.126 ) * ( 0.3 + 1.1 * rock ) * ( 1.0 - 0.85 * bedCrack ) * uDay.x * clamp( vS.y * 1.3, 0.5, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
  }
#endif
#ifdef FURROW
  // (The Builder, 5:16 PM MT: ONE channel through the button by day too, with embers in it.)""")
rep(S,"    embers = vec3( 0.78, 0.24, 0.04 ) * ember * ( 0.6 + 0.4 * sin( uFrame * 0.06 + vX.x * 0.21 + vX.y * 0.13 ) ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );\n","""    embers = vec3( 0.78, 0.24, 0.04 ) * ember * ( 0.6 + 0.4 * sin( uFrame * 0.06 + vX.x * 0.21 + vX.y * 0.13 ) ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
    // (in the cracks of the bed: thin glowing lines in stretches, dark between)
    embers += vec3( 0.8, 0.23, 0.035 ) * bedCrack * smoothstep( 0.42, 0.7, wNoise( vX * 0.02 + 27.0 ) ) * ( 0.55 + 0.3 * sin( uFrame * 0.045 + vX.x * 0.08 ) ) * uDay.x * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
    // (The Builder, 6:45 PM MT: the button sits in it with its glow under it.) The fallen button's own light on the bed round it.
    embers += vec3( 0.62, 0.2, 0.035 ) * 0.6 * uDay.x * ( 1.0 - smoothstep( 6.0, 64.0, length( max( abs( vX - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) ) ) );
""")
rep(S,"""    a *= 1.0 - uDay.z * uDay.x * smoothstep( uDay.y * 0.55, uDay.y, distance( vP, uBlast.xy + dv * dt ) );
""","""    // (The Builder, 6:45 PM MT: the scorched band of the approved picture round the channel: widest at the button, running out to a point at each end along the beam's line, with ember flecks.)
    float along = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), normalize( dv ) );
    float taper = pow( max( 0.0, 1.0 - abs( along ) / ( along < 0.0 ? ${glf(BAND.reach[0])} : ${glf(BAND.reach[1])} ) ), ${glf(BAND.power)} );
    float wide = uDay.y + ${glf(BAND.more)} * taper;
    float off = distance( vP, uBlast.xy + dv * dt );
    a *= 1.0 - uDay.z * uDay.x * smoothstep( wide * 0.55, wide, off + 26.0 * ( wNoise( vP * 0.02 + 61.0 ) - 0.5 ) );
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      float fleck = smoothstep( 0.84, 0.92, wNoise( vP * 0.47 + 53.0 ) ) * smoothstep( 0.38, 0.66, wNoise( vP * 0.03 + 11.0 ) );
      c += vec3( 0.8, 0.24, 0.04 ) * fleck * uDay.x * ( 0.55 + 0.35 * sin( uFrame * 0.05 + vP.x * 0.19 + vP.y * 0.11 ) ) * ( 1.0 - smoothstep( wide * 0.5, wide * 0.95, off ) );
    }
""")
rep(S,"import { walkLine } from '../clear'\n","import { KEEP, walkLine } from '../clear'\nimport { SIZE } from '../../boss/plan'\n")
rep(S,"const glf = (v: number): string => v.toFixed(1)\n","const glf = (v: number): string => v.toFixed(1)\n// (The Builder, 6:45 PM MT.) The scorched band round the channel by day: `more` px wider than the soot lip at the button, running out to nothing `reach` px before the button and after it.\nexport const BAND = { more: 120, reach: [340, 640], power: 1.3 } as const\nexport const bandAt = (along: number): number => Math.max(0, 1 - Math.abs(along) / (along < 0 ? BAND.reach[0] : BAND.reach[1])) ** BAND.power\n")
I='src/arena/wounds/index.ts'
rep(I,"""        const row = [S * 0.98 * lipOf(s, n, side), (S + 0.34) * lipOf(s, n, side) * wob, (S + 0.9) * wob].map((u, k) => marks.add(s.x + side * s.nx * s.half * u, s.y + side * s.ny * s.half * u, 0.3, { aCol: [...SOOT, [0.97, 0.86, 0][k]!], aLife: [s.born, -1, 0, 0] }))
        if (last && joined(all[m - 1]!.s, s)) for (let k = 0; k < 2; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)
""","""        // (The Builder, 6:45 PM MT: the scorched band round the channel, widest at the button, to a point at each end.) A fourth row, out to the band's edge, where the band is wider than the soot lip.
        const tp = bandAt(s.d - buttonD), ragged = 1 + 0.22 * Math.sin(n * 0.47 + side * 2.1) * Math.sin(n * 0.19 + 0.6)
        const row = [S * 0.98 * lipOf(s, n, side), (S + 0.34) * lipOf(s, n, side) * wob, (S + 0.9) * wob, (S + 0.9) * wob + (BAND.more * tp * ragged) / s.half].map((u, k) => marks.add(s.x + side * s.nx * s.half * u, s.y + side * s.ny * s.half * u, 0.3, { aCol: [...SOOT, [0.97, 0.86, 0.74 * Math.min(1, tp * 2.5), 0][k]!], aLife: [s.born, -1, 0, 0] }))
        if (last && joined(all[m - 1]!.s, s)) for (let k = 0; k < 3; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)
""")
rep(I,"    // Black lips on both sides of the cut, thinning to soot.\n","    // Black lips on both sides of the cut, thinning to soot.\n    const underAll = furrowUnder(), buttonD = underAll.length ? (underAll[0]!.d + underAll[underAll.length - 1]!.d) / 2 : 0\n")
A='src/arena/finish.ts'
rep(A,"export const DAY_SCORCH = { line: [50, 170], button: [30, 130], left: 0.22, steps: 16 } as const","// (The Builder, 6:45 PM MT: the band widest at the button, running out to a point at each end along the beam's line.) `line`: the band's half width at its ends and at the button; `reach`: px before the button and after it over which it runs out.\nexport const DAY_SCORCH = { line: [60, 180], reach: [340, 640], button: [30, 130], left: 0.22, steps: 16 } as const")
rep(A,"        const keep = Math.max(1 - soft(L[0], L[1], Math.hypot(x - s.sx - s.ux * along, y - s.sy - s.uy * along)), 1 - soft(B[0], B[1], offButton(x, y)))","        const from = (x - s.sx) * s.ux + (y - s.sy) * s.uy - s.at\n        const half = L[0] + (L[1] - L[0]) * Math.max(0, 1 - Math.abs(from) / (from < 0 ? DAY_SCORCH.reach[0] : DAY_SCORCH.reach[1])) ** 1.3\n        const keep = Math.max(1 - soft(half * 0.45, half, Math.hypot(x - s.sx - s.ux * along, y - s.sy - s.uy * along)), 1 - soft(B[0], B[1], offButton(x, y)))")
