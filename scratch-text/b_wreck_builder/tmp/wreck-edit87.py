import sys
root=sys.argv[1]
def edit(path, reps):
    p=root+'/'+path; s=open(p).read()
    for a,b in reps:
        if s.count(a)==0: continue
        assert s.count(a)==1, (path, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/arena/wounds/stuff.ts', [
("export const NEAR_DUST = { from: 520, to: 900 } as const",
 """// (The Builder, 7:50 AM MT, December 2: "Bind the thinning of that old dust to the slam's low lens alone (8226 to 8251) for now; the other low lenses 8164 to 8206 stay as on
// the join until a pair with and without is drawn and judged.") frames: from how many frames before the slam's feet land to how many after them it holds; index.ts sets
// now.nearDust to 1 on those frames alone.
export const NEAR_DUST = { from: 520, to: 900, frames: [3, 22] } as const"""),
("  if ( uLow > 0.5 && aLife.y < 0.2 ) a *=","  if ( uLow > 0.5 && uNearDust > 0.5 && aLife.y < 0.2 ) a *="),
("const PUFF_VERTEX = /* glsl */ `\nuniform float uLow;\n","const PUFF_VERTEX = /* glsl */ `\nuniform float uLow;\nuniform float uNearDust;\n"),
("  return new THREE.ShaderMaterial({ uniforms: { uLow: now.low, uPuffOff","  return new THREE.ShaderMaterial({ uniforms: { uLow: now.low, uNearDust: now.nearDust, uPuffOff"),
("  return new THREE.ShaderMaterial({ uniforms: { uLow: now.low, uFrame: now.frame, uDim: now.dim, uNight: now.night, uBeam: now.beam, uDust: now.dust }, vertexShader: PUFF_VERTEX","  return new THREE.ShaderMaterial({ uniforms: { uLow: now.low, uNearDust: now.nearDust, uFrame: now.frame, uDim: now.dim, uNight: now.night, uBeam: now.beam, uDust: now.dust }, vertexShader: PUFF_VERTEX"),
("dust: { value: new THREE.Vector2(1e9, 1e9) }, hot: { value: 0 }, low: { value: 0 },","dust: { value: new THREE.Vector2(1e9, 1e9) }, hot: { value: 0 }, low: { value: 0 }, nearDust: { value: 0 },"),
])
