import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:70], s.count(a))
    s=s.replace(a,b)
rep("import { CAP_GLSL, capUniforms } from '../boss/film/cap'","import { CAP_GLSL, capNow, capUniforms } from '../boss/film/cap'")
rep("this share of the veil (its shade, its flash and its lights alike) is drawn; it comes back to the whole over this many px outward from the cap's edge, and the cap is taken with this share of the depth of its side walls;","this share of the veil (its shade, its flash and its lights alike) is drawn; it comes back to the whole over this many px outward from the cap's edge, the cap is taken with this share of the depth of its side walls, and whatever stands this many px or more in front of the cap's top keeps the whole veil, by the depth of the picture, so nothing in front of the cap goes bright in a shaded scene;")
rep("face: [0, 2, 1], shaft","face: [0, 2, 1, 4], shaft")
rep("function veilStuff(tex: THREE.Texture): THREE.ShaderMaterial {\n  const v = BEYOND.veil, f = BEYOND.flash\n  return new THREE.ShaderMaterial({\n    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false,",
"function veilStuff(tex: THREE.Texture, under: THREE.ShaderMaterial | null = null): THREE.ShaderMaterial {\n  const v = BEYOND.veil, f = BEYOND.flash\n  return new THREE.ShaderMaterial({\n    transparent: true, depthWrite: false, depthTest: under !== null, depthFunc: under ? THREE.GreaterDepth : THREE.LessEqualDepth, toneMapped: false, fog: false,")
rep("    uniforms: {\n      uTex: { value: tex }, uTime: { value: 0 }, uClose: { value: 0 }, uFlash: { value: 0 }, uFrom: { value: new THREE.Vector2(1, 0) }, uSeen: { value: 1 },","    uniforms: under ? under.uniforms : {\n      uTex: { value: tex }, uTime: { value: 0 }, uClose: { value: 0 }, uFlash: { value: 0 }, uFrom: { value: new THREE.Vector2(1, 0) }, uSeen: { value: 1 },")
rep("uFace: { value: new THREE.Vector3(v.face[0], v.face[1], v.face[2]) }, ...capUniforms()","uFace: { value: new THREE.Vector4(v.face[0], v.face[1], v.face[2], v.face[3]) }, uToClip: { value: new THREE.Matrix4() }, ...capUniforms()")
rep("      uniform vec3 uFace; varying vec3 vW;","      uniform vec4 uFace; uniform mat4 uToClip; varying vec3 vW;")
rep("        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), 1.0);\n      }`",
"""        ${under ? /* glsl */ `
        vec3 ray = vW - cameraPosition;
        vec3 capUp = cross(uCapLong, uCapWide);
        float den = dot(ray, capUp);
        float along = abs(den) > 1e-4 ? dot(uCapAt - cameraPosition, capUp) / den : 0.0;
        if (face <= 0.0 || along <= 0.0) discard;
        vec4 clip = uToClip * vec4(cameraPosition + ray * along - normalize(ray) * uFace.w, 1.0);
        gl_FragDepth = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen) / max(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), vec3(1e-4)), 1.0);` : /* glsl */ `
        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), 1.0);`}
      }`""")
rep("  veil.frustumCulled = false\n","""  veil.frustumCulled = false
  const veilOverMat = veilStuff(tex, veilMat)
  const veilOver = new THREE.Mesh(veil.geometry, veilOverMat)
  veilOver.position.z = BEYOND.veil.high
  veilOver.renderOrder = veilOver.userData.order = BEYOND.veil.order
  veilOver.frustumCulled = false
  veilOver.onBeforeRender = (_renderer, _scene, camera): void => { veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse) }
""")
rep("ash, embers, veil, cone,","ash, embers, veil, veilOver, cone,")
rep("    veil.visible = seen > 0.004 && (dusk > 0.004 || flash.k > 0)\n","    veil.visible = seen > 0.004 && (dusk > 0.004 || flash.k > 0)\n    veilOver.visible = veil.visible && capNow.on.value > 0\n")
rep("for (const m of [skyMat, bedMat, veilMat, shadowMat,","for (const m of [skyMat, bedMat, veilMat, veilOverMat, shadowMat,")
open(p,'w').write(s)
print('veil4 applied')
