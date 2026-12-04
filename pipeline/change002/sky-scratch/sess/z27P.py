import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
rep("""  const edgeMat = new THREE.ShaderMaterial({
""","""  const edgeNone = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: true })
  edgeNone.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type)
  edgeNone.depthTexture.format = THREE.DepthStencilFormat
  edgeNone.depthTexture.minFilter = edgeNone.depthTexture.magFilter = THREE.NearestFilter
  const noneMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })
  const edgeMat = new THREE.ShaderMaterial({
""")
rep("uniforms: { tDepth: { value: edgeTarget.depthTexture }, tSeen: { value: edgeTarget.texture }, uPixel:","uniforms: { tDepth: { value: edgeTarget.depthTexture }, tSeen: { value: edgeTarget.texture }, tNone: { value: edgeNone.depthTexture }, uNone: { value: 0 }, uPixel:")
rep("""      varying vec2 vUv;
      vec3 placeOf(vec2 uv) {""","""      uniform sampler2D tNone; uniform float uNone;
      varying vec2 vUv;
      vec3 placeOf(vec2 uv) {""")
rep("""        if (d0 >= 1.0) return 0.0;
""","""        if (d0 >= 1.0) return 0.0;
        if (uNone > 0.0) {
          float qn = 1.0 - texture2D(tNone, uv).x;
          if (qn > 0.0 && abs(qn - (1.0 - d0)) <= uNone * (1.0 - d0)) return 0.0;
        }
""")
rep("edgeNow = { wide: 0 }","edgeNow = { wide: 0, none: [] as readonly string[], same: 0, layer: 0 }")
rep("""    renderer.render(scene, camera)
    renderer.setRenderTarget(was)
    renderer.shadowMap.autoUpdate = keep.auto""","""    renderer.render(scene, camera)
    u.uNone!.value = 0
    if (edgeNow.none.length > 0 && scene instanceof THREE.Scene) {
      const marked: THREE.Object3D[] = []
      scene.traverse((o) => { if (edgeNow.none.includes(o.name)) o.traverse((c) => { if (!c.layers.isEnabled(edgeNow.layer)) { c.layers.enable(edgeNow.layer); marked.push(c) } }) })
      if (String((globalThis as { __cone?: unknown }).__cone ?? '').startsWith('D')) {
        const v = new THREE.Vector3(), seen: string[] = []
        scene.traverse((o) => { if (/^(look1-gun|thigh|shin|foot)/.test(o.name)) { let on = true; for (let a: THREE.Object3D | null = o; a; a = a.parent) on = on && a.visible; v.setFromMatrixPosition(o.matrixWorld).project(camera); seen.push(`${o.name} ${on ? 'on' : 'off'} ${Math.round((v.x * 0.5 + 0.5) * 960)},${Math.round((0.5 - v.y * 0.5) * 540)} of ${o.parent?.parent?.name || o.parent?.name}`) } })
        console.log('DBG ' + seen.join(' | '))
      }
      if (marked.length > 0) {
        const layers = camera.layers.mask, over = scene.overrideMaterial, back = scene.background
        if (edgeNone.width !== size.x || edgeNone.height !== size.y) edgeNone.setSize(size.x, size.y)
        camera.layers.set(edgeNow.layer)
        scene.overrideMaterial = noneMat
        scene.background = null
        renderer.setRenderTarget(edgeNone)
        renderer.clear(true, true, true)
        renderer.render(scene, camera)
        camera.layers.mask = layers
        scene.overrideMaterial = over
        scene.background = back
        for (const c of marked) c.layers.disable(edgeNow.layer)
        u.uNone!.value = edgeNow.same
      }
    }
    renderer.setRenderTarget(was)
    renderer.shadowMap.autoUpdate = keep.auto""")
rep("""        edgeNow.wide = e.rim[1]
""","""        edgeNow.wide = e.rim[1]
        const way = String((globalThis as { __cone?: unknown }).__cone ?? 'A')
        edgeNow.none = way.startsWith('L') ? way.slice(1).split('+').filter((n) => n.length > 0) : way === 'Z' ? [] : e.none
        edgeNow.same = e.same
        edgeNow.layer = e.layer
""")
rep("colour: [0.6, 0.78, 1] } }","colour: [0.6, 0.78, 1], none: ['look1-gun'], same: 0.004, layer: 30 } }")
open(p,'w').write(s)
