import sys, os, subprocess
t=sys.argv[1]
subprocess.check_call(['python3','/tmp/sess/fill.py',t])
p=t+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
k=os.environ.get('UK','0.25'); D=os.environ.get('UD','50')
rep("bedOut: 2600, above: 29 },", "bedOut: 2600, above: 29, under: [%s, %s] }," % (k, D))
rep("(foot), the bed below. above:", "(foot), the bed below, and under: where the far ground is drawn under the page too (`bedWhole`), the veins glow less there than in the open, as [the share of the glow kept, over how many px inward from the gap's edge it falls to that], so the ground under the page's edge does not stand louder than the strip beyond it. above:")
rep("function bedStuff(tex: THREE.Texture): THREE.ShaderMaterial {\n  const f = BEYOND.field\n  return new THREE.ShaderMaterial({\n    toneMapped: false, fog: false,\n    uniforms: {",
    "function bedStuff(tex: THREE.Texture, ring: THREE.ShaderMaterial | null = null, gap: readonly [number, number] = [0, 0]): THREE.ShaderMaterial {\n  const f = BEYOND.field, u = BEYOND.skirt.under\n  return new THREE.ShaderMaterial({\n    toneMapped: false, fog: false,\n    uniforms: ring ? ring.uniforms : {")
rep("* mix(uFar.x, 1.0, warm) * (1.0 - band);\n        vec3 col",
    "* mix(uFar.x, 1.0, warm) * (1.0 - band);${ring ? `\n        glow *= mix(1.0, ${u[0].toFixed(3)}, smoothstep(0.0, ${u[1].toFixed(1)}, min(${gap[0].toFixed(1)} - abs(vAt.x), ${gap[1].toFixed(1)} - abs(vAt.y))));` : ''}\n        vec3 col")
rep("  const plug = new THREE.Mesh(new THREE.PlaneGeometry(inner * 2, innerY * 2), bedMat)\n", "  const plugMat = bedStuff(tex, bedMat, [inner, innerY])\n  const plug = new THREE.Mesh(new THREE.PlaneGeometry(inner * 2, innerY * 2), plugMat)\n")
rep("for (const m of [skyMat, bedMat, veilMat,", "for (const m of [skyMat, bedMat, plugMat, veilMat,")
open(p,'w').write(s)
