# ask 7: at the stand the fireworks and a roof's fire fade out at the picture's own edge. usage: p177i.py TREE
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; s=open(L).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:80]); return txt.replace(old,new)
i=s.index('const FRAG'); vert=s[:i]; rest=s[i:]
vert=rep(vert,"varying float vLong;\n","varying float vLong;\nvarying vec3 vClip;\n")
vert=rep(vert,"  gl_Position.z = nearer.z / nearer.w * gl_Position.w;\n","  gl_Position.z = nearer.z / nearer.w * gl_Position.w;\n  vClip = gl_Position.xyw;\n")
j=rest.index("  gl_FragColor = vec4(rgb * keep * (1.0 - line)"); k=rest.index('\n',j)
frag=rest[:k]; tail=rest[k:]
frag=rep(frag,"varying float vLong;\n","varying float vLong;\nvarying vec3 vClip;\nuniform float uFrame;\n")
frag=rep(frag,"  gl_FragColor = vec4(rgb * keep * (1.0 - line) + vec3(0.07, 0.04, 0.025) * line, a * keep + line * (1.0 - a * keep));","  // At the stand nothing of the fireworks or of a roof's fire is cut off by the picture's own edge: it fades out over the last pixels before it (uFrame).\n  float inFrame = mix(1.0, smoothstep(0.0, ${CALM.frame[0]!.toFixed(3)}, 1.0 - abs(vClip.x / vClip.z)) * smoothstep(0.0, ${CALM.frame[1]!.toFixed(3)}, 1.0 - abs(vClip.y / vClip.z)), uFrame);\n  gl_FragColor = vec4(rgb * keep * (1.0 - line) + vec3(0.07, 0.04, 0.025) * line, a * keep + line * (1.0 - a * keep)) * inFrame;")
tail=rep(tail,"uniforms: { uTime: { value: 0 }, uHero: { value: new THREE.Vector3() }, uBerth:","uniforms: { uFrame: { value: 0 }, uTime: { value: 0 }, uHero: { value: new THREE.Vector3() }, uBerth:")
tail=rep(tail,"  b.mat.uniforms.uStand!.value = standOf(z, ctx, b.mat.uniforms.uHero!.value)\n","  b.mat.uniforms.uStand!.value = standOf(z, ctx, b.mat.uniforms.uHero!.value)\n  b.mat.uniforms.uFrame!.value = ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0\n",2)
open(L,'w').write(vert+frag+tail)
C=T+'/src/table/pinfx.ts'; c=open(C).read()
c=rep(c,"crownPaleAt: [3, 6]","frame: [0.03, 0.05], crownPaleAt: [3, 6]"); open(C,'w').write(c); print('patched',T)
