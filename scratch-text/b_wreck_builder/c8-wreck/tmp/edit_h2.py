import re,sys
p='src/arena/wounds/stuff.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:80])
    s=s.replace(a,b)
# 1 numbers
rep("flash: [0.955, 0.9894], flashMore: 1.2 } as const", "flash: [0.955, 0.9894], flashMore: 1.2, cap: 1.15, cool: [0.9873, 0.9], coolNear: [150, 250], coolUnder: [20, 70], coolCap: 0.42, off: [38, 70], isle: [0.5, 0.62], far: [260, 560, 0.55], left: 0.4 } as const")
# 2 helper
rep("""  return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
`""", """  return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
// A light held under a level: its colour kept, its brightest part no more than cap.
vec3 wCap( vec3 l, float cap ) { float m = max( l.r, max( l.g, l.b ) ); return l * min( 1.0, cap / max( m, 0.0001 ) ); }
`""")
# 3 ember colour with a cooling
rep("vec3 wEmber( float e, float glow ) { return vec3( 0.8, 0.06, 0.008 ) * glow + vec3( 1.0, 0.22, 0.03 ) * smoothstep( 0.58, 0.72, e ) + vec3( 0.55, 0.5, 0.12 ) * smoothstep( 0.86, 0.98, e ); }",
"""vec3 wEmber( float e, float glow ) { return vec3( 0.8, 0.06, 0.008 ) * glow + vec3( 1.0, 0.22, 0.03 ) * smoothstep( 0.58, 0.72, e ) + vec3( 0.55, 0.5, 0.12 ) * smoothstep( 0.86, 0.98, e ); }
// The same as it cools (k, 0 to 1): the yellow heart goes first, then the orange piece; the deep red glow stays.
vec3 wEmberCool( float e, float glow, float k ) { return vec3( 0.8, 0.06, 0.008 ) * glow + vec3( 1.0, 0.22, 0.03 ) * smoothstep( 0.58, 0.72, e ) * ( 1.0 - 0.9 * k ) + vec3( 0.55, 0.5, 0.12 ) * smoothstep( 0.86, 0.98, e ) * ( 1.0 - k ); }""")
# 4 the ground overlay
BX="${glf(KEEP.button.x - PAGE.w / 2)}"; BY="${glf(PAGE.h / 2 - KEEP.button.y)}"
rep("""      vec4 charDay = wChar( vP, 0.6 * nearEdge, hotHere * ( 1.0""", """      // (The sheet critic on sheet 74a: \\"some heat left of the kept ground at 10069: one small bed or veins at a third of the right's strength\\".) Left of the button the scorch is narrow
      // and the kept ground fills most of it: there the heat comes in over a short way from the kept ground, to the scorch's edge, at HEAT.left of the right's.
      float nearL = mix( 1.0, smoothstep( 4.0, 22.0, wKeptD( vP ) ), step( 0.5, uKept ) );
      float warmL = ( 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - 30.0, wide * ${BAND.edge.toFixed(2)} - 6.0, broken ) ) * smoothstep( -60.0, -140.0, along ) * nearL;
      hotHere = max( hotHere, ${glx(HEAT.left)} * warmth * warmL );
      vec4 charDay = wChar( vP, 0.6 * nearEdge, hotHere * ( 1.0""")
rep("""      vec3 glows = wEmber( charDay.z, glowDay ) * ( 0.85 + 0.15 * sin( uFrame * 0.05 + vP.x * 0.3 + vP.y * 0.2 ) );
      float beds =""", """      // (The sheet critic on sheet 74a: the cooling is seen. By 10238 no yellow-white cores near the housing and none brighter than the face under it; the cells there deep red with dark
      // crust over half of each; yellow only in the far beds. Nothing red within 60 px at 1920 of the housing.) cooled: 0 on the first frame without the beam, 1 from 192 frames after
      // the blast. byCap: by the button (whole within HEAT.coolNear[0] px of its box) and under it, where the lower bed lies.
      float dBox = length( max( abs( vP - vec2( %s, %s ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
      float cooled = clamp( ( ${glx(HEAT.cool[0])} - uHeat ) / ( ${glx(HEAT.cool[0])} - ${glx(HEAT.cool[1])} ), 0.0, 1.0 );
      float underCap = smoothstep( ${glx(HEAT.coolUnder[0])}, ${glx(HEAT.coolUnder[1])}, %s - vP.y );
      float byCap = max( 1.0 - smoothstep( ${glx(HEAT.coolNear[0])}, ${glx(HEAT.coolNear[1])}, dBox ), 0.85 * underCap );
      float coolK = cooled * byCap;
      vec3 glows = wEmberCool( charDay.z, glowDay, coolK ) * ( 0.85 + 0.15 * sin( uFrame * 0.05 + vP.x * 0.3 + vP.y * 0.2 ) );
      float beds =""" % (BX, BY, BY))
rep("""      c = mix( c, soot, uDay.x * inside * smoothstep( 0.02, 0.12, a0 ) );
""", """      // The left's small bed: the dim deep red of the crust between its cracks, in patches.
      glows += vec3( ${glx(HEAT.bed[0])}, ${glx(HEAT.bed[1])}, ${glx(HEAT.bed[2])} ) * 2.0 * ${glx(HEAT.left)} * fresh * breath * warmL * smoothstep( 0.3, 0.55, beds ) * ( 0.45 + 0.55 * wNoise( vP * 0.45 + 13.0 ) ) * ( 1.0 - 0.8 * bigDay );
      // (The sheet critic on sheet 74a: the lower bed is not a sheet, not a printed pattern of cells cut off sharp at its edges.) Dark plates of crust lie in the beds, a few tens of px
      // each, of unlike shape; toward the kept ground the glow ends in a ragged, bitten edge and not in an even fade; and the lower bed's far end is dimmer than its near.
      float isle = smoothstep( ${glx(HEAT.isle[0])}, ${glx(HEAT.isle[1])}, 0.65 * wNoise( vP * 0.024 + 17.0 ) + 0.35 * wNoise( vP * 0.07 + 3.0 ) );
      float bitten = mix( 1.0, smoothstep( 0.3, 0.46, smoothstep( 0.0, 70.0, wKeptD( vP ) ) * ( 0.5 + 1.0 * wNoise( vP * 0.05 + 29.0 ) ) ), step( 0.5, uKept ) );
      float farEnd = 1.0 - ${glx(HEAT.far[2])} * smoothstep( ${glx(HEAT.far[0])}, ${glx(HEAT.far[1])}, dBox ) * underCap;
      // As it cools the crust goes dark first, over half of each cell, and the glow draws back into the cracks; none of it within HEAT.off px of the button's box.
      float crust = smoothstep( 0.42, 0.58, wNoise( vP * 0.16 + 57.0 ) );
      glows *= ( 1.0 - 0.92 * isle ) * bitten * farEnd * ( 1.0 - 0.88 * coolK * crust ) * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox );
      // (The Builder, 1:27 AM MT, December 2: 0 px on the button's face, its word and the figure. MEASURED on render h1: 4 px of the face and 18 of the figure one level redder at
      // 10238. The cause: the film's lens spreads light over 1.3, post/look.ts glow threshold 1.5 less its knee 0.2, and these cells reached 2.35.) What glows here stays under the
      // lens's glow: no more than HEAT.cap once the beam is gone, and by the cap as it cools no more than HEAT.coolCap, a deep red.
      glows = wCap( glows, mix( 8.0, mix( ${glx(HEAT.cap)}, ${glx(HEAT.coolCap)}, coolK ), uAfter ) );
      c = mix( c, soot, uDay.x * inside * smoothstep( 0.02, 0.12, a0 ) );
""")
# 5 the hole's embers
rep("""  col += embers * max( bed, smoothstep( 0.4, 0.75, vS.x ) );
""", """  // (under the lens's glow by day, as the ground's: see HEAT.cap)
  embers = mix( embers, wCap( embers, ${glx(HEAT.cap)} ), uDay.x );
  col += embers * max( bed, smoothstep( 0.4, 0.75, vS.x ) );
""")
# 6 the wash on what stands in a bed
a="""    col += vec3( ${glx(HEAT.wash[0])}, ${glx(HEAT.wash[1])}, ${glx(HEAT.wash[2])} ) * smoothstep( ${glx(HEAT.fresh[0])}, ${glx(HEAT.fresh[1])}, uHeat ) * uAfter * inBed"""
rep(a, """    // (never lifting a piece over the lens's glow: see HEAT.cap)
    float litBefore = max( col.r, max( col.g, col.b ) );
"""+a)
i=s.index(a); j=s.index("\n", i)
s=s[:j+1]+"    col = wCap( col, max( litBefore, ${glx(HEAT.cap)} ) );\n"+s[j+1:]
# 7 the soot beyond the edge: swept grain, not a cloud
rep("""pow( beyond, 1.4 ) * ( 0.5 + 0.5 * wNoise( vP * 0.05 + 71.0 ) ) * ( 0.75 + 0.25 * wNoise( vP * 0.6 + 9.0 ) )""", """pow( beyond, 1.4 ) * ( 0.35 + 0.65 * wNoise( vec2( along * 0.022, acr0 * 0.11 ) + 71.0 ) ) * ( 0.45 + 0.55 * wNoise( vP * 1.1 + 9.0 ) )""")
open(p,'w').write(s)
