import re,sys
p='src/arena/wounds/stuff.ts'; s=open(p).read(); n=0
def rep(a,b,count=1):
    global s,n
    assert s.count(a)==count, (a[:60], s.count(a))
    s=s.replace(a,b); n+=1
# numbers
rep("bed: [0.2, 0.016, 0.005], bedFrom: [0.1, 0.36]", "bed: [0.3, 0.024, 0.007], bedFrom: [0.06, 0.32]")
rep("coolCap: 0.42, off: [38, 70], isle: [0.5, 0.62], far: [260, 560, 0.55], left: 0.4 }", "coolCap: 0.5, off: [38, 70], isle: [0.55, 0.67], far: [260, 560, 0.55], left: 0.4, wide: 0.12, leftEdge: [14, 2], leftOff: [26, 44] }")
# the first breath also widens the beds
rep("float breath = 1.0 + ${glx(HEAT.flashMore)} * smoothstep( ${glx(HEAT.flash[0])}, ${glx(HEAT.flash[1])}, uHeat );",
    "float flashK = smoothstep( ${glx(HEAT.flash[0])}, ${glx(HEAT.flash[1])}, uHeat );\n      float breath = 1.0 + ${glx(HEAT.flashMore)} * flashK;\n      // (The Builder: no later frame redder than the first without the beam. MEASURED on draw h2: 10106 was redder than 10069, 2.71 against 2.07 in 100.) In that first second the\n      // beds are also wider and their dark plates smaller: HEAT.wide off the beds' levels and onto the plates' at the breath's whole, none of it a second later.\n      float widen = ${glx(HEAT.wide)} * flashK;")
rep("smoothstep( 0.3 - ${glx(HEAT.firstWide)} * first, 0.62 - ${glx(HEAT.firstWide)} * first, beds )", "smoothstep( 0.3 - ${glx(HEAT.firstWide)} * first - widen, 0.62 - ${glx(HEAT.firstWide)} * first - widen, beds )")
rep("float bed = fresh * warm * nearKept * smoothstep( ${glx(HEAT.bedFrom[0])}, ${glx(HEAT.bedFrom[1])}, beds );", "float bed = fresh * warm * nearKept * smoothstep( ${glx(HEAT.bedFrom[0])} - widen, ${glx(HEAT.bedFrom[1])} - widen, beds );")
rep("float isle = smoothstep( ${glx(HEAT.isle[0])}, ${glx(HEAT.isle[1])}, 0.65", "float isle = smoothstep( ${glx(HEAT.isle[0])} + widen, ${glx(HEAT.isle[1])} + widen, 0.65")
# the left bed: its own edge, not bitten
rep("float warmL = ( 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - 30.0, wide * ${BAND.edge.toFixed(2)} - 6.0, broken ) ) * smoothstep( -60.0, -140.0, along ) * nearL;",
    "float warmL = ( 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - ${glx(HEAT.leftEdge[0])}, wide * ${BAND.edge.toFixed(2)} - ${glx(HEAT.leftEdge[1])}, broken ) ) * smoothstep( -60.0, -140.0, along ) * nearL;")
old_left = [l for l in s.split('\n') if l.strip().startswith('glows += vec3( ${glx(HEAT.bed[0])}, ${glx(HEAT.bed[1])}, ${glx(HEAT.bed[2])} ) * 2.0 * ${glx(HEAT.left)}')]
assert len(old_left)==1, len(old_left)
rep(old_left[0], "      vec3 leftBed = vec3( ${glx(HEAT.bed[0])}, ${glx(HEAT.bed[1])}, ${glx(HEAT.bed[2])} ) * 2.0 * ${glx(HEAT.left)} * fresh * breath * warmL * smoothstep( 0.22 - widen, 0.5 - widen, beds ) * ( 0.45 + 0.55 * wNoise( vP * 0.45 + 13.0 ) ) * ( 1.0 - 0.8 * bigDay );")
rep("glows *= ( 1.0 - 0.92 * isle ) * bitten * farEnd * ( 1.0 - 0.88 * coolK * crust ) * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox );",
    "glows *= bitten;\n      // (the left's bed lies in the narrow scorch beside his walk: it is not bitten back from the kept ground by 70 px, which would leave none of it, but ends HEAT.leftOff px from it)\n      glows += leftBed * mix( 1.0, smoothstep( ${glx(HEAT.leftOff[0])}, ${glx(HEAT.leftOff[1])}, wKeptD( vP ) ), step( 0.5, uKept ) );\n      glows *= ( 1.0 - 0.92 * isle ) * farEnd * ( 1.0 - 0.88 * coolK * crust ) * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox );")
rep("float nearL = mix( 1.0, smoothstep( 4.0, 22.0, wKeptD( vP ) ), step( 0.5, uKept ) );", "float nearL = mix( 1.0, smoothstep( 4.0, 14.0, wKeptD( vP ) ), step( 0.5, uKept ) );")
open(p,'w').write(s); print('edits',n)
