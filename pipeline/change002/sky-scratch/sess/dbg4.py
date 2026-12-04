p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="  veilOver.onBeforeRender = (_renderer, _scene, camera): void => { veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse) }\n"
assert s.count(a)==1
s=s.replace(a,"  veilOver.onBeforeRender = (_renderer, _scene, camera): void => { veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); veilMat.uniforms.uFace!.value.w = (globalThis as { __bias?: number }).__bias ?? 4 }\n")
a="        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen) / max(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), vec3(1e-4)), 1.0);`"
assert s.count(a)==1
s=s.replace(a,"        gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);`")
open(p,'w').write(s); print('dbg4 applied')
