import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
rep("face: [0, 8], clear: [3, 24, 150], foot: [16, 3] }", "face: [0, 8], clear: [3, 24, 150], foot: [16, 3], off: ['stand', 'boss-button'], mark: 64, lift: [1, 2], fade: [130, 70] }")
rep("transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,\n    uniforms: { uTex: { value: tex }, uToClip:",
    "transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,\n    stencilWrite: true, stencilWriteMask: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: BEYOND.cone.mark, stencilFuncMask: BEYOND.cone.mark,\n    uniforms: { uTex: { value: tex }, uToClip:")
rep("  cone.renderOrder = cone.userData.order = 31\n", """  cone.renderOrder = cone.userData.order = 31
  const coneOff: THREE.Mesh[] = []
  const stamp = { colorWrite: false, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilWriteMask: BEYOND.cone.mark, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }
  const coneMark = new THREE.MeshBasicMaterial({ ...stamp, depthTest: true, stencilRef: BEYOND.cone.mark, polygonOffset: true, polygonOffsetFactor: -BEYOND.cone.lift[0], polygonOffsetUnits: -BEYOND.cone.lift[1] })
  const coneWipe = new THREE.MeshBasicMaterial({ ...stamp, depthTest: false, stencilRef: 0 })
  const noDraw = new THREE.BufferGeometry()
  noDraw.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3))
  const noStuff = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, transparent: true })
  const coneBefore = new THREE.Mesh(noDraw, noStuff), coneAfter = new THREE.Mesh(noDraw, noStuff)
  const stamped = (stuff: THREE.Material) => (r: THREE.WebGLRenderer, sc: THREE.Scene, c: THREE.Camera): void => {
    for (const m of coneOff) {
      if (!m.layers.test(c.layers)) continue
      m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, m.matrixWorld)
      r.renderBufferDirect(c, sc, m.geometry, stuff, m, null as never)
    }
  }
  coneBefore.onBeforeRender = stamped(coneMark)
  coneAfter.onBeforeRender = stamped(coneWipe)
  coneBefore.frustumCulled = coneAfter.frustumCulled = false
  coneBefore.renderOrder = coneBefore.userData.order = 30.9
  coneAfter.renderOrder = coneAfter.userData.order = 31.1
  coneBefore.visible = coneAfter.visible = false
""")
rep("object.add(sky, bed, plates, shadows, ash, embers, veil, veilOver, cone, lit,", "object.add(sky, bed, plates, shadows, ash, embers, veil, veilOver, coneBefore, cone, coneAfter, lit,")
rep("    cone.visible = shaft > 0.004\n    coneMat.uniforms.uK!.value = shaft * BEYOND.cone.gain\n", """    const way = (globalThis as { __cone?: string }).__cone ?? 'A'
    const faded = way === 'B' && frame !== null ? 1 - smooth((frame - (CUE.PRESS - BEYOND.cone.fade[0])) / (BEYOND.cone.fade[0] - BEYOND.cone.fade[1])) : 1
    cone.visible = shaft * faded > 0.004 && way !== 'off'
    coneMat.uniforms.uK!.value = shaft * faded * BEYOND.cone.gain
    coneOff.length = 0
    if (cone.visible && way === 'A') {
      let root: THREE.Object3D = object
      while (root.parent) root = root.parent
      const solid = (m: THREE.Mesh): boolean => { const of = m.material as THREE.Material; return !Array.isArray(m.material) && of.visible && !of.transparent && of.colorWrite && of.depthWrite }
      const walk = (o: THREE.Object3D): void => { if (!o.visible) return; const m = o as THREE.Mesh; if (m.isMesh && solid(m)) coneOff.push(m); for (const c of o.children) walk(c) }
      for (const name of BEYOND.cone.off) {
        const found = root.getObjectByName(name)
        let seen = found !== undefined
        for (let up = found?.parent; up && seen; up = up.parent) seen = up.visible
        if (found && seen) walk(found)
        if ((globalThis as { __dbg?: boolean }).__dbg) { const all: string[] = []; found?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const of = m.material as THREE.Material; all.push((m.name || '-') + '<' + (m.parent?.name || '-') + ' ' + of.type + (of.transparent ? ' T' : '') + (of.colorWrite ? '' : ' noColour') + (of.depthWrite ? '' : ' noDepth') + (of.visible ? '' : ' hid') + (m.visible ? '' : ' off')) } }); console.warn('DBG ' + frame + ' ' + name + ' found ' + (found !== undefined) + ' seen ' + seen + ' kept ' + coneOff.length + ' | ' + all.join(' ; ')) }
      }
    }
    coneBefore.visible = coneAfter.visible = coneOff.length > 0
""")
open(p,'w').write(s); print('conA applied')
