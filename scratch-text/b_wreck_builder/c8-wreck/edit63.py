p='src/arena/wounds/stuff.ts'
s=open(p).read()
a="  floorCol *= smoothstep( 0.02, 0.12, tBed );\n"
assert s.count(a)==1
s=s.replace(a,a+"""  // (Where the channel is shallow, round the button and under his walk, its bed lies open to the day's light and stood lighter than the soot beside it: MEASURED at 10250 from above 78 to 120 of 255
  // against 43 to 77; the approved picture is darkest at the button. Three things lit it: the last dull warmth of the bed, its rubble in full light, its rock in full light.
  // By day the dull warmth goes (what still glows is the embers in the cracks), and rubble and rock lie in the bed's own shade, shallow or deep.)
  floorCol *= 1.0 - uDay.x * ( 1.0 - smoothstep( 0.12, 0.3, tBed ) );
""")
a="vec3( 0.075, 0.068, 0.062 ) * rub * ( 0.45 + 0.55 * wNoise( vP * 0.4 ) ) ) * clamp( vS.y * 1.3, 0.1, 1.0 ) * ( 0.35 + 0.65 * uDim )"
assert s.count(a)==1
s=s.replace(a,"vec3( 0.075, 0.068, 0.062 ) * rub * ( 0.45 + 0.55 * wNoise( vP * 0.4 ) ) ) * clamp( vS.y * 1.3, 0.1, 1.0 - 0.7 * uDay.x ) * ( 0.35 + 0.65 * uDim )")
a="* uDay.x * clamp( vS.y * 1.3, 0.6, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );\n  }\n#endif"
assert s.count(a)==1
s=s.replace(a,"* uDay.x * clamp( vS.y * 1.3, 0.5, 0.6 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );\n  }\n#endif")
open(p,'w').write(s)
