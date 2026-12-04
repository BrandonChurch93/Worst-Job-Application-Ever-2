p='/home/user/workspace/wja-scratch/c8/wreck-wt/src/arena/wounds/stuff.ts'; s=open(p).read()
# 1. the shared crusting function, after wEmberCool
a="vec3 wEmberCool( float e, float glow, float k ) {"
assert s.count(a)==1
i=s.index(a); j=s.index("\n",i)+1
fn='''// How far a place of the hot ground has crusted over at a heat (HEAT.light.by, isles): 0 while it is as hot as on 10106, 1 from 10238's heat on; each place turns at its
// own moment between the two, a low noise over the plates says when, so that the crust comes as dark islands that grow and join, not as a cross-fade.
float wCrusted( vec2 p, float heat ) {
  float turnT = 1.0 - smoothstep( ${glx(HEAT.light.by[0])}, ${glx(HEAT.light.by[1])}, heat );
  float turnAt = ${glx(HEAT.light.isles[0])} + ${glx(HEAT.light.isles[1])} * ( 0.65 * wNoise( p * 0.021 + 91.0 ) + 0.35 * wNoise( p * 0.083 + 47.0 ) );
  return smoothstep( turnAt - ${glx(HEAT.light.isles[2])}, turnAt + ${glx(HEAT.light.isles[2])}, turnT * ( 1.0 + 2.0 * ${glx(HEAT.light.isles[2])} ) );
}
'''
s=s[:j]+fn+s[j:]
# 2. the mark shader uses it
b0=s.index("        float turnT = 1.0 - smoothstep("); b1=s.index("        glows = mix( glows, seamGlow,")
old=s[b0:b1]; assert old.count("\n")==3, old.count("\n")
s=s[:b0]+"        float lightAll = slowNear * uAfter * wCrusted( vP, uHeat );\n"+s[b1:]
# 3. the furrow's bed
c="  vec4 charDay = wChar( vX, 0.0, min( 1.0, 1.3 * uHeat ), 1.0, bigDay, litDay, glowDay );"
assert s.count(c)==1
s=s.replace(c,'''  // (The sheet critic, 12:33 PM MT, December 2, on sheets 83k and 83l: \\"red soft stain with a pale crack on the flat grey band in the east\\", \\"paint on a slab's top,
  // forbidden\\"; \\"the stain out\\". MEASURED by layers hidden on 10250: it was this bed's own dull red, the cut's bed past the button still at the blast's heat while the
  // ground beside it had crusted.) The bed crusts over with the ground beside it, place by place (wCrusted): crusted, it keeps HEAT.light.bedLeft of its heat, a few embers
  // in its cracks and no red on the crust.
  vec4 charDay = wChar( vX, 0.0, min( 1.0, 1.3 * uHeat ) * mix( 1.0, ${glx(HEAT.light.bedLeft)}, wCrusted( vX, uHeat ) ), 1.0, bigDay, litDay, glowDay );''')
d="isles: [0.12, 0.8, 0.1],"
assert s.count(d)==1
s=s.replace(d,"isles: [0.12, 0.8, 0.1], bedLeft: 0.15,")
open(p,'w').write(s)
