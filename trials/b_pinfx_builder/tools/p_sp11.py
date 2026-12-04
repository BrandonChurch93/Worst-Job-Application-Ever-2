# spiral round 3b: seen end-on the tongues lean one way (back along the path he came) from one side of the rim; the fire passes before the ramp's parts close before it. usage: p_sp11.py TREE (files at sp10)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"uniform vec3 uWay;\nuniform float uStand;\nuniform float uEmber;\n","uniform vec3 uWay;\nuniform vec3 uBack;\nuniform float uStand;\nuniform float uEmber;\n")
old="""  vec3 fromHero = c.xyz - (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  ax += normalize(vec3(fromHero.xy, 0.0) + vec3(0.0, 0.00001, 0.0)) * full * ${RIDE.hugFan.toFixed(2)} * (1.0 - seen) * step(15.5, aP.w);
"""
new="""  vec3 heroV = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  // On a run the film shows slowly, such tongues do not stand round the ball like a crown: they are rooted on the one side of the rim where the way he came lies in the picture, and all lean that way, a little apart.
  vec3 eyeH = normalize(-heroV);
  vec3 backS = (modelViewMatrix * vec4(uBack, 1.0)).xyz - heroV;
  backS -= eyeH * dot(backS, eyeH);
  float oneWay = uSlow * step(15.5, aP.w) * step(0.0001, length(backS)) * (1.0 - smoothstep(${RIDE.slowOne[2]!.toFixed(2)}, ${RIDE.slowOne[3]!.toFixed(2)}, seen));
  backS = normalize(backS + vec3(0.0, 0.00001, 0.0));
  c.xyz += backS * uBall * ${RIDE.slowOne[0]!.toFixed(2)} * oneWay;
  vec3 fromHero = c.xyz - heroV;
  vec3 fanS = normalize(mix(normalize(vec3(fromHero.xy, 0.0) + vec3(0.0, 0.00001, 0.0)), backS, ${RIDE.slowOne[1]!.toFixed(2)} * oneWay));
  ax += fanS * full * ${RIDE.hugFan.toFixed(2)} * max(1.0 - seen, oneWay * ${RIDE.slowOne[4]!.toFixed(2)}) * step(15.5, aP.w);
"""
s=rep(s,old,new)
s=rep(s,"uEdge: { value: COMET.edgeHard }, uWay: { value: new THREE.Vector3() } },","uEdge: { value: COMET.edgeHard }, uWay: { value: new THREE.Vector3() }, uBack: { value: new THREE.Vector3() } },")
s=rep(s,"      m.mat.uniforms.uWay!.value.copy(b.mat.uniforms.uWay!.value)\n","      m.mat.uniforms.uWay!.value.copy(b.mat.uniforms.uWay!.value)\n      m.mat.uniforms.uBack!.value.copy(b.mat.uniforms.uBack!.value)\n")
old="      along(path, 2 / TRACK.hz, B)\n      const hl = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1\n"
new="      // Where he was a little while ago: the side of the picture the fire leans to when he comes at the lens.\n      along(path, RIDE.slowBack, B)\n      b.mat.uniforms.uBack!.value.set(B[0], B[1], B[2])\n"+old
s=rep(s,old,new)
c=rep(c,"slowSplay: 0.4, slowPull: 0.9,","slowSplay: 0.4, slowPull: 2, slowOne: [0.3, 0.6, 0.35, 0.8, 0.5], slowBack: 0.12,")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
