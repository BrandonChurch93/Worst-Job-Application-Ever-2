import sys, subprocess
t=sys.argv[1]
subprocess.check_call(['python3','/tmp/sess/conA.py',t]); subprocess.check_call(['python3','/tmp/sess/conInk.py',t])
p=t+'/src/arena/beyond.ts'; s=open(p).read()
kv=dict(a.split('=') for a in sys.argv[2:])
ground=kv.get('ground','{ fall: 1.2, haze: 0.15, reach: 170, far: [1500, 6000], grain: [0.55, 0.9, 700], order: 45.72 }')
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
rep("fade: [130, 70], ink:", "fade: [130, 70], ground: %s, ink:" % ground)
rep("uPage: { value: new THREE.Vector3(1, 1, 1) } },", "uPage: { value: new THREE.Vector3(1, 1, 1) }, uGround: { value: new THREE.Vector3(0, 1, 1) }, uFar: { value: new THREE.Vector2(1, 2) }, uGrain: { value: new THREE.Vector3(1, 0, 1) }, uAxis: { value: new THREE.Vector3(0, 0, -1) }, uFootAt: { value: new THREE.Vector2() } },")
rep("uniform float uInk; uniform vec4 uWords;", "uniform float uInk; uniform vec3 uGround; uniform vec2 uFar; uniform vec3 uGrain; uniform vec3 uAxis; uniform vec2 uFootAt; uniform vec4 uWords;")
rep("        gl_FragColor = vec4(uInk > 0.5 ? light * words / uPage : light * (1.0 - words), 1.0);",
    "        vec3 q = vec3(onPage - uFootAt, 0.0);\n        float pool = down > 0.0 ? 1.0 - smoothstep(0.0, 1.0, length(q - uAxis * dot(q, uAxis)) / uGround.z) : 0.0;\n        float grain = uGrain.x + uGrain.y * texture2D(uTex, onPage / uGrain.z + uTime * vec2(0.004, -0.003)).r;\n        vec3 fall = uColour * uK * uGround.x * pool * pool * grain * (1.0 - foot) * mix(1.0, uFace.x, face);\n        float haze = down > 0.0 ? mix(uGround.y, 1.0, smoothstep(uFar.x, uFar.y, length(rb))) : 1.0;\n        gl_FragColor = vec4(uInk > 0.5 ? fall + light * haze * words / uPage : light * haze * (1.0 - words), 1.0);")
rep("  coneMat.uniforms.uPage!.value.set(...BEYOND.cone.ink.page)\n", "  coneMat.uniforms.uPage!.value.set(...BEYOND.cone.ink.page)\n  coneMat.uniforms.uFar!.value.set(...BEYOND.cone.ground.far)\n  coneMat.uniforms.uGrain!.value.set(...BEYOND.cone.ground.grain)\n  coneMat.uniforms.uAxis!.value.set(-BEYOND.cone.from[0], -BEYOND.cone.from[1], -BEYOND.cone.from[2]).normalize()\n  coneMat.uniforms.uFootAt!.value.set(FALLEN.x - PAGE.w / 2, PAGE.h / 2 - FALLEN.y)\n")
rep("    coneInk.visible = cone.visible && way === 'I'\n", "    const g = way.split(':'), isG = g[0] === 'G'\n    const num = (i: number, d: number): number => (g[i] !== undefined && g[i] !== '' ? Number(g[i]) : d)\n    coneInk.visible = cone.visible && (way === 'I' || isG)\n    coneMat.uniforms.uGround!.value.set(isG ? num(1, BEYOND.cone.ground.fall) : 0, isG ? num(2, BEYOND.cone.ground.haze) : 1, num(3, BEYOND.cone.ground.reach))\n    const at = isG ? num(4, BEYOND.cone.ground.order) : 31\n    for (const [m, d] of [[coneBefore, -0.01], [cone, 0], [coneInk, 0.005], [coneAfter, 0.01]] as const) m.renderOrder = m.userData.order = at + d\n")
rep("if (cone.visible && (way === 'A' || way === 'I')) {", "if (cone.visible && (way === 'A' || way === 'I' || isG)) {")
rep("    coneMat.uniforms.uClear!.value.set(BEYOND.cone.clear[0], BEYOND.cone.clear[1], BEYOND.cone.clear[2])\n", "    const named = isG && coneOff.length > 0\n    coneMat.uniforms.uClear!.value.set(BEYOND.cone.clear[0], named ? -1e9 : BEYOND.cone.clear[1], named ? 0 : BEYOND.cone.clear[2])\n")
open(p,'w').write(s); print('conG applied')
