import sys
p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="  veilOver.onBeforeRender = (_renderer, _scene, camera): void => { veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse) }\n"
assert s.count(a)==1
b="""  veilOver.onBeforeRender = (_renderer, _scene, camera): void => {
    veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const g = globalThis as { __dbg?: boolean }
    if (g.__dbg) return
    g.__dbg = true
    let root: THREE.Object3D = object
    while (root.parent) root = root.parent
    const lines: string[] = []
    const rayc = new THREE.Raycaster()
    for (const [x, y] of [PTS]) {
      rayc.setFromCamera(new THREE.Vector2(((x + 0.5) / 1920) * 2 - 1, 1 - ((y + 0.5) / 1080) * 2), camera)
      const got: [number, string][] = []
      root.traverse((c) => {
        const m = c as THREE.Mesh
        if (!m.isMesh) return
        for (let q: THREE.Object3D | null = c; q; q = q.parent) if (!q.visible) return
        let hits: THREE.Intersection[] = []
        try { hits = rayc.intersectObject(m, false) } catch { return }
        const h = hits[0]
        if (!h) return
        const path: string[] = []
        for (let q: THREE.Object3D | null = c; q; q = q.parent) path.push(q.name || (q.type === 'Group' ? 'G' : q.type === 'Mesh' ? 'M' : q.type) + (q.parent ? q.parent.children.indexOf(q) : ''))
        const k = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial
        got.push([h.distance, Math.round(h.distance) + ' ' + k.type + (k.transparent ? ':t' : '') + ' op ' + k.opacity + ' ' + (k.color ? k.color.getHexString() : '-') + ' inst ' + String(h.instanceId) + ' of ' + String((m as unknown as THREE.InstancedMesh).count) + ' part ' + String(m.userData.part) + ' ' + path.reverse().join('/')])
      })
      got.sort((u, v) => u[0] - v[0])
      lines.push('PX ' + x + ',' + y + '\\\\n  ' + got.slice(0, 4).map((v) => v[1]).join('\\\\n  '))
    }
    console.log('DBG ' + lines.join('\\\\n'))
  }
"""
open(p,'w').write(s.replace(a,b.replace('PTS',sys.argv[1])))
