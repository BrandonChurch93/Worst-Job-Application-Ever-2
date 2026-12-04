def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; I='src/arena/wounds/index.ts'; S='src/arena/wounds/stuff.ts'
# cracks and the old trench by day: gone, but for a hairline near the cut
rep(S,"""#ifdef TRENCH
  // Its walls give the floor back as the day returns, in grains: what stays is the thin dark line.
  if ( vS.x < 0.5 && wNoise( vP * 0.7 + 5.0 ) < uDay.x * 1.3 - 0.15 ) discard;
#endif""","""#ifdef TRENCH
  // (The Builder, 5:16 PM MT: no pale forked lines, nothing drawn across the pale slab; a few thin dark hairlines that leave the cut.)
  // As the day returns a crack or the swept beam's old trench gives the floor back, in grains. What stays is a hairline down its middle, broken, and only near the finishing beam's cut.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vX - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    float nearCut = 1.0 - smoothstep( 80.0, 210.0, distance( vX, uBlast.xy + bv * bt ) );
    float hair = step( abs( dot( d, normalize( vD.xy ) ) ), 1.3 ) * step( 0.5, nearCut * ( 0.55 + 0.9 * wNoise( vP * 0.04 + 3.0 ) ) );
    if ( hair < 0.5 && wNoise( vP * 0.7 + 5.0 ) < uDay.x * 1.3 - 0.15 ) discard;
    col = mix( col, vec3( 0.035, 0.03, 0.028 ), hair * uDay.x );
  }
#endif""")
# soot band beside the cut by day: a narrow lip
rep(S,"day: { value: new THREE.Vector3(0, 110, 0.94) }","day: { value: new THREE.Vector3(0, 62, 0.97) }")
# embers in the channel's cold bed
rep(S,"""#ifndef FURROW
  // (The Builder, 4:05 PM MT: the ground follows the day.) By day the cold bed""","""#ifdef FURROW
  // (The Builder, 5:16 PM MT: ONE channel through the button by day too, with embers in it.) A few small embers in the cold bed, dull and slowly breathing, in drifts with dark between:
  // far below the Submit button's own light, which stays the brightest warm thing.
  {
    float drift = smoothstep( 0.42, 0.7, wNoise( vP * 0.035 + 9.0 ) );
    float ember = smoothstep( 0.8, 0.9, wNoise( vP * 0.42 + 41.0 ) ) * drift;
    floorCol += vec3( 0.78, 0.24, 0.04 ) * ember * ( 0.6 + 0.4 * sin( uFrame * 0.06 + vP.x * 0.21 + vP.y * 0.13 ) ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
  }
#endif
#ifndef FURROW
  // (The Builder, 4:05 PM MT: the ground follows the day.) By day the cold bed""")
# broken pieces pale with the day
rep(S,"  vec3 col = base * ( 0.3 + 0.85 * max( 0.0, dot( n, uKey ) ) ) * uDim;\n  // The hole's light: on the underside","  vec3 col = base * ( 0.3 + 0.85 * max( 0.0, dot( n, uKey ) ) ) * uDim;\n  // (The Builder, 5:16 PM MT: broken pieces pale out with the day.) By day a piece's top is the floor's own pale, its broken sides a light grey.\n  col = mix( col, ( top * vec3( 0.86, 0.85, 0.83 ) * grain + ( 1.0 - top ) * ( clay * 2.2 + 0.2 ) ) * ( 0.62 + 0.4 * max( 0.0, dot( n, uKey ) ) ) * uDim, uDay.x * ( 1.0 - 0.6 * under ) );\n  // The hole's light: on the underside")
rep(S,"uBeamWay: now.beamWay, uKey: { value: key } }, vertexShader: PIECE_VERTEX","uBeamWay: now.beamWay, uDay: now.day, uKey: { value: key } }, vertexShader: PIECE_VERTEX")
rep(I,"    now.day.value.x = roomDayNow()\n","    now.day.value.x = roomDayNow()\n    // (Thrown stones pale with the day as the pieces do.)\n    lit.color.setScalar(1 + 0.55 * now.day.value.x)\n")
# the wave: the largest nearest the cut; the lip's own plates lift at the front
rep(F,"tornAt(s) + Math.round(W.late * h(id, 91)), span(W.sizes[h(id, 92) < W.share[0] ? 0 : h(id, 92) < W.share[1] ? 1 : 2]!, h(id, 98)), s.half * (FURROW.shoulder - 1) + span(W.out, h(id, 93) ** 1.5)","tornAt(s) + Math.round(W.late * h(id, 91)), span(W.sizes[cls]!, h(id, 98)), s.half * (FURROW.shoulder - 1) + span(W.out, cls === 2 ? 0.28 * h(id, 93) : cls === 1 ? 0.22 + 0.4 * h(id, 93) : 0.5 + 0.5 * h(id, 93))")
rep(F,"        const lip = s.half * FURROW.shoulder * lipAt(i, side)\n        const l = thrown(id,","        const lip = s.half * FURROW.shoulder * lipAt(i, side)\n        // (The Builder, 5:16 PM MT: the largest nearest the cut.) Its size, 0 small to 2 large: the large come to rest by the lip, the small are thrown farthest.\n        const cls = h(id, 92) < W.share[0] ? 0 : h(id, 92) < W.share[1] ? 1 : 2\n        const l = thrown(id,")
rep(F,"shade: 0.7 + 0.3 * h(id, 8), slab, from: s.born + Math.round(span(P.late, h(id, 9))), life: [s.born,","shade: 0.7 + 0.3 * h(id, 8), slab, from: tornAt(s) + Math.round(span(P.late, h(id, 9))), life: [s.born,")
