import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; low,grow,round_,foot=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5]
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep("over that face only this share of it is drawn, and it comes back to the whole over this many page px inward from the face's edge.\n",
    "over that face only this share of it is drawn, and it comes back to the whole over this many page px inward from the face's edge. clear: the same holds for the button's rim and for the arrow, whose black arms and legs it turns pale: within this many page px outward of the face's edge, and within this many of the arrow's place, the shaft is drawn only on what lies lower than this many px above the floor, so the ground there keeps it and what stands on the ground does not. foot: the dark band the button stands in on the ground is part of how the button reads, so within this many page px outward of the face's edge on the floor the shaft is not drawn, and it comes back to the whole over this many more.\n")
rep("past: 0.14, face: [0, 8] }","past: 0.14, face: [0, 8], clear: [%s, %s, %s], foot: [%s] }"%(low,grow,round_,foot))
rep("transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,\n    uniforms: { uTex: { value: tex }, uEye:",
    "transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,\n    uniforms: { uTex: { value: tex }, uToClip: { value: new THREE.Matrix4() }, uClear: { value: new THREE.Vector3() }, uBase: { value: new THREE.Vector2() }, uFoot: { value: new THREE.Vector2() }, uArrow: { value: new THREE.Vector2() }, uEye:")
rep("uniform float uCapTop; uniform vec2 uFace; varying float vU; varying float vT; varying vec3 vAt;\n      void main() {\n        vec3 sight = vAt - uEye;\n",
    "uniform float uCapTop; uniform vec2 uFace; uniform mat4 uToClip; uniform vec3 uClear; uniform vec2 uBase; uniform vec2 uFoot; uniform vec2 uArrow; varying float vU; varying float vT; varying vec3 vAt;\n      void main() {\n        vec3 sight = vAt - uEye;\n        float down = (uClear.x - uEye.z) / (abs(sight.z) > 0.0001 ? sight.z : -0.0001);\n        vec3 floorAt = uEye + sight * down;\n        vec2 rb = floorAt.xy - uBase;\n        vec2 rt = vec2(rb.x * uCapTurn.x + rb.y * uCapTurn.y, rb.y * uCapTurn.x - rb.x * uCapTurn.y);\n        float edge = length(vec2(max(abs(rt.x) - (uCap.z - uCap.w), 0.0), rt.y)) - uCap.w;\n        float away = min(edge - uClear.y, length(floorAt.xy - uArrow) - uClear.z);\n        float foot = down > 0.0 ? 1.0 - smoothstep(uFoot.x, uFoot.x + uFoot.y, edge) : 0.0;\n        vec4 clip = uToClip * vec4(floorAt, 1.0);\n        gl_FragDepth = down > 0.0 && away < 0.0 && clip.w > 0.0 ? clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0) : 0.0;\n")
rep("  cone.onBeforeRender = seenFrom(coneMat)\n",
    "  cone.onBeforeRender = (renderer, scene, camera): void => {\n    seenFrom(coneMat)(renderer, scene, camera)\n    coneMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(cone.matrixWorld)\n  }\n")
rep("    coneMat.uniforms.uFace!.value.set(BEYOND.cone.face[0], BEYOND.cone.face[1])\n",
    "    coneMat.uniforms.uFace!.value.set(BEYOND.cone.face[0], BEYOND.cone.face[1])\n    coneMat.uniforms.uClear!.value.set(BEYOND.cone.clear[0], BEYOND.cone.clear[1], BEYOND.cone.clear[2])\n    coneMat.uniforms.uBase!.value.set(cx, cy)\n    const stands = view.last ?? view.arrow\n    coneMat.uniforms.uArrow!.value.set(stands.x - PAGE.w / 2, PAGE.h / 2 - stands.y)\n")
rep("* smoothstep(0.0, 0.3, vT) * (1.0 - smoothstep(0.8, 1.0, vT));\n        gl_FragColor = vec4(uColour * uK * a * mix","* smoothstep(0.0, 0.3, vT) * (1.0 - smoothstep(0.8, 1.0, vT)) * (1.0 - foot);\n        gl_FragColor = vec4(uColour * uK * a * mix")
rep("    coneMat.uniforms.uBase!.value.set(cx, cy)\n","    coneMat.uniforms.uBase!.value.set(cx, cy)\n    coneMat.uniforms.uFoot!.value.set(BEYOND.cone.foot[0], BEYOND.cone.foot[1])\n")
open(p,'w').write(s)
