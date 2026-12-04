p='src/arena/wounds/stuff.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("""      c += vec3( 0.8, 0.24, 0.04 ) * fleck * uDay.x * ( 0.55 + 0.35 * sin( uFrame * 0.05 + vP.x * 0.19 + vP.y * 0.11 ) ) * ( 1.0 - smoothstep( wide * 0.5, wide * 0.95, off ) );
""","""      c += vec3( 0.8, 0.24, 0.04 ) * fleck * uDay.x * ( 0.55 + 0.35 * sin( uFrame * 0.05 + vP.x * 0.19 + vP.y * 0.11 ) ) * ( 1.0 - smoothstep( wide * 0.5, wide * 0.95, off ) );
      // (The approved picture: glowing cracks in long streaks along the beam's line, on both sides of the cut.) Thin lines that run with the beam, in stretches, not on the lips and not at the band's edge.
      vec2 bn = normalize( dv );
      float acr = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), vec2( -bn.y, bn.x ) );
      float sn = 0.6 * wNoise( vec2( along * 0.012, acr * 0.055 ) + 71.0 ) + 0.4 * wNoise( vec2( along * 0.031, acr * 0.12 ) + 13.0 );
      float streak = ( 1.0 - smoothstep( 0.006, 0.03, abs( sn - 0.5 ) ) ) * smoothstep( 0.42, 0.66, wNoise( vec2( along * 0.006, acr * 0.02 ) + 5.0 ) );
      c += vec3( 0.85, 0.27, 0.04 ) * streak * uDay.x * ( 0.6 + 0.3 * sin( uFrame * 0.04 + along * 0.05 ) ) * smoothstep( 16.0, 40.0, off ) * ( 1.0 - smoothstep( wide * 0.45, wide * 0.85, off ) );
""")
open(p,'w').write(s)
