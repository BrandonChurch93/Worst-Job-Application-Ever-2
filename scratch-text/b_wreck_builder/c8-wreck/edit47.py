def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/arena/wounds/stuff.ts',[
 # the band's numbers
 ("export const BAND = { more: 120, reach: [340, 640], power: 1.3 } as const",
  "// (The Builder, 7:38 PM MT: about twice as wide at the button.) `lip`: the soot lip's own half width by day; `ragged`: px the edge wanders either way; `edge`: the share of the width from which it thins out.\n// (The band stays off the words over the button: lip + more + ragged is less than their distance from the beam's line; held by a test.)\nexport const BAND = { lip: 62, more: 166, ragged: 13, edge: 0.74, reach: [340, 640], power: 1.3 } as const"),
 ("day: { value: new THREE.Vector3(0, 62, 0.97) }","day: { value: new THREE.Vector3(0, BAND.lip, 0.97) }"),
 # cell cracks
 ("float wNoise( vec2 p ) {\n  vec2 i = floor( p ), f = fract( p );\n  f = f * f * ( 3.0 - 2.0 * f );\n  return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );\n}\n",
  "float wNoise( vec2 p ) {\n  vec2 i = floor( p ), f = fract( p );\n  f = f * f * ( 3.0 - 2.0 * f );\n  return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );\n}\n// Broken ground: how far a place is from the nearest joint between two blocks, in blocks (0 on the joint). Straight joints that meet at angles: cracks, not worms.\nfloat wCrack( vec2 p ) {\n  vec2 i = floor( p ), f = fract( p );\n  float a = 8.0, b = 8.0;\n  for ( int y = -1; y <= 1; y++ ) for ( int x = -1; x <= 1; x++ ) {\n    vec2 g = vec2( float( x ), float( y ) );\n    float dd = length( g + vec2( wHash( i + g ), wHash( i + g + 17.3 ) ) - f );\n    if ( dd < a ) { b = a; a = dd; } else if ( dd < b ) b = dd;\n  }\n  return b - a;\n}\n"),
 # walls: no glow from below by day; trough without outline
 ("  wall += vec3( 0.95, 0.27, 0.04 ) * alive * ( 1.0 - trough ) * ( since < 0.0 ? 0.0 : 0.05 + 0.95 * left )",
  "  // (The Builder, 7:38 PM MT: the bed right of the button as rock, not an orange-brown strip; the trough left of the button without its dark outline, widening into the band.)\n  // By day the cut's ground is charred rock in blocks, bed and trough alike; the trough's low walls are that rock too, so it has no outline and lies in the band as its cracked middle.\n  vec3 rockDay = vec3( 0.062, 0.056, 0.051 ) * ( 0.5 + 0.85 * ( 0.55 * wNoise( vP * 0.16 + 3.0 ) + 0.45 * wNoise( vP * 0.47 + 11.0 ) ) ) * ( 0.42 + 0.58 * smoothstep( 0.03, 0.2, wCrack( vP * 0.045 + 3.0 ) ) );\n  wall = mix( wall, rockDay * ( 0.8 + 0.2 * vS.y ), trough * uDay.x * ( 1.0 - uBeam ) );\n  wall += vec3( 0.95, 0.27, 0.04 ) * ( 1.0 - 0.92 * uDay.x ) * alive * ( 1.0 - trough ) * ( since < 0.0 ? 0.0 : 0.05 + 0.95 * left )"),
 ("    floorCol += vec3( 0.15, 0.138, 0.126 ) * ( 0.3 + 1.1 * rock ) * ( 1.0 - 0.85 * bedCrack ) * uDay.x * clamp( vS.y * 1.3, 0.5, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );",
  "    floorCol += rockDay * ( 0.75 + 0.5 * rock ) * ( 1.0 - 0.85 * bedCrack ) * uDay.x * clamp( vS.y * 1.3, 0.6, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );"),
 ("* 0.42 * uDay.x * ( 1.0 - smoothstep( 4.0, 40.0,","* 0.5 * uDay.x * ( 1.0 - smoothstep( 2.0, 24.0,"),
 # the band: deeper, smoother
 ("    float calm = 1.0 - 0.7 * uDay.x;","    float calm = 1.0 - 0.85 * uDay.x;"),
 ("    vec3 thick = vCol.rgb * ( 0.45 + 0.8 * fine + 0.7 * lump );","    // (The Builder, 7:38 PM MT: a deeper, smoother charcoal.)\n    vec3 thick = vCol.rgb * mix( 0.45 + 0.8 * fine + 0.7 * lump, 0.78 + 0.22 * lump + 0.1 * fine, 0.85 * uDay.x );"),
 ("    a *= 1.0 - uDay.z * uDay.x * smoothstep( wide * 0.55, wide, off + 26.0 * ( wNoise( vP * 0.02 + 61.0 ) - 0.5 ) );",
  "    a *= 1.0 - uDay.z * uDay.x * smoothstep( wide * ${BAND.edge.toFixed(2)}, wide, off + ${glf(BAND.ragged * 2)} * ( wNoise( vP * 0.02 + 61.0 ) - 0.5 ) );"),
 ("float wide = uDay.y + ${glf(BAND.more)} * taper;","float wide = uDay.y + ${glf(BAND.more)} * taper;\n    // (Inside the band the soot lies thick by day: one charcoal, not a thin grey.)\n    if ( vLife.y < 0.0 && vLife.y > -1.5 ) a = mix( a, max( a, 0.9 ), uDay.x * ( 1.0 - smoothstep( wide * 0.5, wide * ${BAND.edge.toFixed(2)}, distance( vP, uBlast.xy + dv * dt ) ) ) * step( 0.3, a ) );"),
])
s=open('src/arena/wounds/stuff.ts').read()
i=s.index("      // (The approved picture: glowing cracks in long streaks along the beam's line"); j=s.index("    }\n  }\n  gl_FragColor = vec4( c, a * onSlab", i)
new="""      // (The Builder, 7:38 PM MT: glowing cracks in long streaks along the line; cracks, not flecks.) The band's ground is broken in blocks longer along the beam than across; the joints glow in two long
      // streaks, one on each side of the cut, that close toward the band's two points, in stretches with dark between. Never brighter than the button.
      vec2 bn = normalize( dv );
      float acr = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), vec2( -bn.y, bn.x ) );
      float jointD = wCrack( vec2( along / 46.0, acr / 21.0 ) + 9.0 );
      float mid = wide * 0.46 + 20.0 * ( wNoise( vec2( along * 0.011, sign( acr ) * 3.0 ) + 5.0 ) - 0.5 );
      float streak = ( 1.0 - smoothstep( 9.0, 30.0 + 0.1 * wide, abs( abs( acr ) - mid ) ) ) * smoothstep( 0.3, 0.55, wNoise( vec2( along * 0.009, sign( acr ) * 7.0 ) + 23.0 ) );
      streak = max( streak, 0.45 * smoothstep( 0.62, 0.8, wNoise( vec2( along * 0.014, acr * 0.03 ) + 37.0 ) ) ) * smoothstep( 14.0, 36.0, off ) * ( 1.0 - smoothstep( wide * 0.62, wide * 0.8, off ) );
      float breathe = 0.7 + 0.3 * sin( uFrame * 0.04 + along * 0.05 + acr * 0.03 );
      c *= 1.0 - 0.55 * uDay.x * ( 1.0 - smoothstep( 0.02, 0.09, jointD ) ) * ( 1.0 - streak );
      c += ( vec3( 0.5, 0.15, 0.022 ) * ( 1.0 - smoothstep( 0.035, 0.085, jointD ) ) + vec3( 0.2, 0.03, 0.006 ) * ( 1.0 - smoothstep( 0.06, 0.24, jointD ) ) ) * streak * breathe * uDay.x;
"""
s=s[:i]+new+s[j:]
open('src/arena/wounds/stuff.ts','w').write(s)
edit('src/arena/finish.ts',[
 ("export const DAY_SCORCH = { line: [60, 180], reach: [340, 640],","export const DAY_SCORCH = { line: [60, 228], reach: [340, 640],"),
])
