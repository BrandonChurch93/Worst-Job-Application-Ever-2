p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="    seenFrom(coneMat)(renderer, scene, camera)\n    coneMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(cone.matrixWorld)\n"
assert s.count(a)==1
b=a+"""    if (!(globalThis as { __dbg?: boolean }).__dbg) {
      (globalThis as { __dbg?: boolean }).__dbg = true
      const lines: string[] = []
      let all = 0
      scene.traverse((c) => {
        const m = c as THREE.Mesh
        if (!m.isMesh) return
        all++
        const part = String(m.userData.part)
        const path: string[] = []
        let vis = true
        for (let q: THREE.Object3D | null = c; q; q = q.parent) { if (!q.visible) vis = false; path.push(q.name || (q.type === 'Group' ? 'G' : q.type === 'Mesh' ? 'M' : q.type) + (q.parent ? q.parent.children.indexOf(q) : '')) }
        if (!vis) return
        const ps = path.reverse().join('/')
        const k = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial
        if (!k) return
        const hex = k.color ? k.color.getHexString() : '-'
        if (!(part.startsWith('cursor') || ps.includes('stand') || ['be5418', '4a4744'].includes(hex) || ps.includes('boss-look1/G0/G0/G3'))) return
        lines.push(part + ' ' + m.type + ((m as unknown as THREE.SkinnedMesh).isSkinnedMesh ? ':skinned' : '') + ((m as unknown as THREE.InstancedMesh).isInstancedMesh ? ':inst' + (m as unknown as THREE.InstancedMesh).count : '') + ' ' + k.type + (k.transparent ? ':t' : '') + (k.depthWrite ? '' : ':nw') + (k.depthTest ? '' : ':nd') + ' side ' + k.side + ' ' + hex + ' ord ' + c.renderOrder + ' auto ' + c.matrixAutoUpdate + ' verts ' + m.geometry.getAttribute('position').count + ' st ' + (k.stencilWrite ? 'W' : '-') + k.stencilFunc + '/' + k.stencilRef + ' ' + ps)
      })
      console.log('DBG all meshes ' + all + '\\\\n' + lines.join('\\\\n'))
    }
"""
open(p,'w').write(s.replace(a,b))
