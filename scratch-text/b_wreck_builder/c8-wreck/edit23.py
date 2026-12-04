def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:70],s.count(a)); open(p,'w').write(s.replace(a,b))
S='src/arena/wounds/stuff.ts'; I='src/arena/wounds/index.ts'; F='src/arena/wounds/furrow.ts'
# --- uniforms
rep(S,"beamWay: { value: new THREE.Vector4(1, 0, 100, 0) } }","beamWay: { value: new THREE.Vector4(1, 0, 100, 0) }, blast: { value: new THREE.Vector4(0, 0, 1, 0) }, blastK: { value: new THREE.Vector3(0, 1, 1e9) } }")
rep(S,"// burnt: where the boss came down (arena x, y)","// blast: the finishing beam's line on the floor (arena frame: where it begins, where it ends). blastK: how far it has put out what glowed near it before (0 to 1), how far that reaches, px, and the film frame it fires at.\n// burnt: where the boss came down (arena x, y)")
QUENCH = """// (The Builder, 1:28 and 2:09 PM MT: ONE channel from the arrow's place through the button's place, the craters second to it, fewer glowing patches elsewhere.)
// How far the finishing blast has put out what glowed at a place before it fired: all of it near the beam's line, none beyond its reach.
uniform vec4 uBlast;
uniform vec3 uBlastK;
float wQuench( vec2 p, float born ) {
  vec2 v = uBlast.zw - uBlast.xy;
  float t = clamp( dot( p - uBlast.xy, v ) / max( 1.0, dot( v, v ) ), 0.0, 1.0 );
  return uBlastK.x * step( born, uBlastK.z - 0.5 ) * smoothstep( uBlastK.y, uBlastK.y * 0.45, distance( p, uBlast.xy + v * t ) );
}
"""
rep(S,"varying vec2 vS;\n${LAVA}\nvoid main() {\n  float age = ( uFrame - vC.w ) / 60.0;","varying vec2 vS;\n${LAVA}\n"+QUENCH+"void main() {\n  float age = ( uFrame - vC.w ) / 60.0;")
rep(S,"  float tWall = 0.34 + 0.3 * heat;\n  float wallLight = 0.3 + 0.7 * heat;\n#endif","  float tWall = 0.34 + 0.3 * heat;\n  float wallLight = 0.3 + 0.7 * heat;\n  // An older crater near the finishing beam's line is blown out by it: a dark bowl with a few dull veins.\n  float quench = wQuench( vC.xy, vC.w );\n  tBed *= 1.0 - 0.86 * quench;\n  tWall *= 1.0 - 0.8 * quench;\n  wallLight *= 1.0 - 0.8 * quench;\n#endif")
rep(S,"  float wallLight = 1.0;\n#ifdef FURROW","  float wallLight = 1.0;\n#ifndef FURROW\n  // The swept beam's old trench near the finishing beam's line is blown out by it as the craters are.\n  { float quench = wQuench( vX, vC.w ); tBed *= 1.0 - 0.86 * quench; tWall *= 1.0 - 0.8 * quench; }\n#endif\n#ifdef FURROW")
rep(S,"varying vec2 vP;\n${LAVA}\nvoid main() {\n  float age = ( uFrame - vLife.x ) / 60.0;\n  if ( age < 0.0 ) discard;\n  // Only the part that lies on this slab's own top","varying vec2 vP;\n${LAVA}\n"+QUENCH+"void main() {\n  float age = ( uFrame - vLife.x ) / 60.0;\n  if ( age < 0.0 ) discard;\n  // Only the part that lies on this slab's own top")
rep(S,"* step( vLife.x, uBurntAt + 0.5 );\n","* step( vLife.x, uBurntAt + 0.5 );\n  // And where the finishing beam passed, what glowed before it is put out.\n  heat *= 1.0 - 0.9 * wQuench( vP, vLife.x );\n")
rep(S,"uFrame: now.frame, uDim: now.dim, uNight: now.night },\n    vertexShader: HOLE_VERTEX","uFrame: now.frame, uDim: now.dim, uNight: now.night, uBlast: now.blast, uBlastK: now.blastK },\n    vertexShader: HOLE_VERTEX")
rep(S,"uBurnt: now.burnt, uBurntAt: now.burntAt }, vertexShader: MARK_VERTEX","uBurnt: now.burnt, uBurntAt: now.burntAt, uBlast: now.blast, uBlastK: now.blastK }, vertexShader: MARK_VERTEX")
# --- furrow from above: walls cool with the bed; a pale broken lip
rep(S,"( since < 0.0 ? 0.0 : 0.3 + 0.7 * left ) * pow( smoothstep( 0.22, 0.98, vS.x ), 1.7 )","( since < 0.0 ? 0.0 : 0.05 + 0.95 * left ) * pow( smoothstep( 0.22, 0.98, vS.x ), 1.7 )")
rep(S,"  vec3 lipCol = vec3( 0.3, 0.285, 0.265 );","  // (From above the cut is drawn by its two lips: the pale broken edge of the floor on both sides of a dark channel.)\n  vec3 lipCol = vec3( 0.52, 0.5, 0.47 );")
# --- pieces: the beam's light on every torn edge
rep(S,"  col += ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.1 + 2.6 * facing ) + vec3( 0.42, 0.58, 0.95 ) * facing ) * uBeam * reach;","  col += ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.1 + 2.6 * facing ) + vec3( 0.42, 0.58, 0.95 ) * facing ) * uBeam * reach;\n  // (The Builder, 2:09 PM MT: a bright torn edge.) The beam's light runs along every broken edge of a piece, on the faces that look away from it too: a thin bright line where two faces meet.\n  vec3 a3 = abs( vAt );\n  float torn = smoothstep( 0.41, 0.49, a3.x + a3.y + a3.z - max( a3.x, max( a3.y, a3.z ) ) - min( a3.x, min( a3.y, a3.z ) ) );\n  col += vec3( 0.6, 0.78, 1.2 ) * torn * ( 0.4 + 0.6 * facing ) * uBeam * reach;")
# --- index: set the blast's line and how far it has quenched
rep(I,"    { const b = finishBeamAt(Math.floor(f)); now.beam.value","    { const line = furrow(), Q = FURROW.quench; if (line.length) { const a = line[0]!, b = line[line.length - 1]!; now.blast.value.set(a.x, a.y, b.x, b.y); now.blastK.value.set(Math.min(1, Math.max(0, (f - CUE.FIRE) / Q.frames)), Q.reach, CUE.FIRE) } }\n    { const b = finishBeamAt(Math.floor(f)); now.beam.value")
rep(F,"  // (The Builder, 1:17 PM MT: the ground goes on tearing behind the head","  // (The Builder, 1:28 and 2:09 PM MT: one channel, the craters second to it.) What glowed before the blast within `reach` px of the beam's line is put out by it over `frames` frames: all of it within 0.45 of the reach.\n  quench: { reach: 620, frames: 40 },\n  // (The Builder, 1:17 PM MT: the ground goes on tearing behind the head")
# --- dust: pale plumes thrown up over the far lip, where the low lens sees them over the beam
rep(F,"  dustEvery: 5, dustSize: [60, 120],","  // (The Builder, 2:09 PM MT: pale dust thrown up.) In front of the hands every other puff rises over the lip away from the lens, `plume` px over the floor, so that it stands pale over the beam.\n  dustEvery: 3, dustSize: [60, 120], plume: [30, 230],")
rep(F,"    const close = j % 3 === 1 ? furrowNear().filter((s) => s.born + 2 <= f && s.open > 0.6) : []","    const close = j % 2 === 1 ? furrowNear().filter((s) => s.born + 2 <= f && s.open > 0.6) : []")
rep(F,"if (!inFinishSight(x + PAGE.w / 2, PAGE.h / 2 - y, 60, f)) add({ x, y, z: 6, size: span(FURROW.dustSize, h(j, 111)) * 0.6, born: f, smoke: false, seed: h(j, 112), far: 40 + 50 * h(j, 113), wx: -s.nx, wy: -s.ny })","if (!inFinishSight(x + PAGE.w / 2, PAGE.h / 2 - y, 60, f)) add({ x, y, z: span(FURROW.plume, h(j, 114)), size: span(FURROW.dustSize, h(j, 111)) * 0.75, born: f, smoke: false, seed: h(j, 112), far: 40 + 70 * h(j, 113), wx: -s.nx, wy: -s.ny })")
