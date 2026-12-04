import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep("""    peeking = true
    edge.visible = false
""","""    peeking = true
    edge.visible = false
    const way = String((globalThis as { __cone?: unknown }).__cone ?? 'A')
    const thin: THREE.Material[] = []
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
      if (!m) return
      let shown = true, chain = ''
      for (let q: THREE.Object3D | null = o; q; q = q.parent) { shown = shown && q.visible; chain += '/' + (q.name || q.type) }
      for (const st of Array.isArray(m) ? m : [m]) if (st.transparent && st.depthWrite) {
        if (!thin.includes(st)) thin.push(st)
        if (way === 'L' && shown) console.log('DBG', thin.indexOf(st), o.type, st.type, 'opacity', st.opacity, 'order', o.renderOrder, 'count', (o as THREE.InstancedMesh).count ?? '-', 'side', st.side, 'blend', st.blending, 'vc', st.vertexColors, Object.keys((o as THREE.Mesh).geometry.attributes).join(','), chain)
      }
    })
    const off = thin.filter((_, i) => way === 'B' || way === 'D' + i)
    for (const st of off) st.depthWrite = false
""")
rep("""    renderer.render(scene, camera)
    renderer.setRenderTarget(was)
""","""    renderer.render(scene, camera)
    for (const st of off) st.depthWrite = true
    renderer.setRenderTarget(was)
""")
open(p,'w').write(s)
