import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:60]
    s=s.replace(a,b)
rep("face: [0, 8], clear: [3, 24, 150], foot: [16, 3] }","face: [0, 8], clear: [3, -100000, 0], foot: [-100000, 3], mark: 64, order: [30.9, 31.05], lift: [-1, -4] }")
rep("    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,\n    uniforms: { uTex: { value: tex }, uToClip:",
    "    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,\n    stencilWrite: true, stencilRef: BEYOND.cone.mark, stencilFuncMask: BEYOND.cone.mark, stencilWriteMask: 0, stencilFunc: THREE.NotEqualStencilFunc,\n    uniforms: { uTex: { value: tex }, uToClip:")
rep("  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false\n","""  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false
  const kept = { colorWrite: false, depthWrite: false, transparent: true, stencilWrite: true, stencilWriteMask: BEYOND.cone.mark, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.ReplaceStencilOp }
  const markOn = new THREE.MeshBasicMaterial({ ...kept, stencilRef: BEYOND.cone.mark, polygonOffset: true, polygonOffsetFactor: BEYOND.cone.lift[0], polygonOffsetUnits: BEYOND.cone.lift[1] })
  const markOff = new THREE.MeshBasicMaterial({ ...kept, stencilRef: 0, depthTest: false })
  const twins: THREE.Mesh[] = []
  const nowhere = new THREE.Matrix4().makeScale(0, 0, 0)
  const twin = (of: THREE.Mesh, stuff: THREE.Material, order: number): void => {
    const many = of as unknown as THREE.InstancedMesh
    const m = many.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, stuff, many.count) : new THREE.Mesh(of.geometry, stuff)
    if (many.isInstancedMesh) (m as THREE.InstancedMesh).instanceMatrix = many.instanceMatrix
    m.frustumCulled = false
    m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false
    m.renderOrder = m.userData.order = order
    m.onBeforeRender = (): void => {
      let seen = true
      for (let q: THREE.Object3D | null = of; q; q = q.parent) if (!q.visible) seen = false
      m.matrixWorld.copy(seen ? of.matrixWorld : nowhere)
      if (many.isInstancedMesh) (m as THREE.InstancedMesh).count = many.count
    }
    object.add(m)
    twins.push(m)
  }
  const shaftMarks = (on: boolean): void => {
    if (on && twins.length === 0) {
      let root: THREE.Object3D = object
      while (root.parent) root = root.parent
      const take = (g: THREE.Object3D | undefined): void => { g?.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent) { twin(m, markOn, BEYOND.cone.order[0]); twin(m, markOff, BEYOND.cone.order[1]) } }) }
      take(root.getObjectByName('finish')?.getObjectByName('stand')?.children[0])
      take(root.getObjectByName('boss-look1')?.children[0]?.children[0]?.children[3])
      if (twins.length) console.log('DBG twins ' + twins.length)
    }
    for (const m of twins) m.visible = on
  }
""")
rep("    cone.visible = shaft > 0.004\n","    cone.visible = shaft > 0.004\n    shaftMarks(cone.visible)\n")
open(p,'w').write(s)
print('cone3 applied')
