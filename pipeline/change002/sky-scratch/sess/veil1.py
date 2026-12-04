import sys,re
tree=sys.argv[1]; share=sys.argv[2]; ramp=sys.argv[3]
p=tree+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
rep("how dark the cloud shadows that drift over the middle are;", "how dark the cloud shadows that drift over the middle are; face: in the film the Submit button keeps its own colour under the storm, so over its top face this share of the veil (its shade, its flash and its lights alike) is drawn, and it comes back to the whole over this many page px inward from the face's edge;")
rep("bar: [0.5, 0.68], shaft: {", f"bar: [0.5, 0.68], face: [{share}, {ramp}], shaft: {{")
rep("uEyeColour: { value: v3(BEYOND.pool.colour) }, uBar: { value: new THREE.Vector2(...v.bar) }\n", "uEyeColour: { value: v3(BEYOND.pool.colour) }, uBar: { value: new THREE.Vector2(...v.bar) },\n      uEye: { value: new THREE.Vector3() }, uCap: { value: new THREE.Vector4() }, uCapTurn: { value: new THREE.Vector2(1, 0) }, uCapTop: { value: 0 }, uFace: { value: new THREE.Vector2(1, 1) }\n")
rep("uniform vec2 uRingAt; uniform vec3 uRing; uniform vec2 uWheelAt; uniform vec4 uWheel; uniform vec3 uEyeColour; uniform vec2 uBar;\n", "uniform vec2 uRingAt; uniform vec3 uRing; uniform vec2 uWheelAt; uniform vec4 uWheel; uniform vec3 uEyeColour; uniform vec2 uBar;\n      uniform vec3 uEye; uniform vec4 uCap; uniform vec2 uCapTurn; uniform float uCapTop; uniform vec2 uFace;\n")
rep("        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen), 1.0);\n", """        vec3 sight = vec3(vPx, 0.0) - uEye;
        float capAt = (uCapTop - uEye.z) / (abs(sight.z) > 0.0001 ? sight.z : -0.0001);
        vec2 hit = uEye.xy + sight.xy * capAt - uCap.xy;
        vec2 on = vec2(hit.x * uCapTurn.x + hit.y * uCapTurn.y, hit.y * uCapTurn.x - hit.x * uCapTurn.y);
        float off = length(vec2(max(abs(on.x) - (uCap.z - uCap.w), 0.0), on.y)) - uCap.w;
        float face = capAt > 0.0 ? 1.0 - smoothstep(-uFace.y, 0.0, off) : 0.0;
        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), 1.0);
""")
rep("  cone.onBeforeRender = (renderer, scene, camera): void => {", "  veil.onBeforeRender = (_renderer, _scene, camera): void => {\n    veilMat.uniforms.uEye!.value.copy(veil.worldToLocal(near.setFromMatrixPosition(camera.matrixWorld)))\n  }\n  cone.onBeforeRender = (renderer, scene, camera): void => {")
rep("    veilMat.uniforms.uShaftAt!.value.set(FALLEN.x - PAGE.w / 2, PAGE.h / 2 - FALLEN.y)\n", "    veilMat.uniforms.uShaftAt!.value.set(FALLEN.x - PAGE.w / 2, PAGE.h / 2 - FALLEN.y)\n    veilMat.uniforms.uCap!.value.copy(coneMat.uniforms.uCap!.value)\n    veilMat.uniforms.uCapTurn!.value.copy(coneMat.uniforms.uCapTurn!.value)\n    veilMat.uniforms.uCapTop!.value = coneMat.uniforms.uCapTop!.value - veil.position.z\n    veilMat.uniforms.uFace!.value.set(frame === null ? 1 : BEYOND.veil.face[0], BEYOND.veil.face[1])\n")
open(p,'w').write(s); print('veil1 applied',share,ramp)
