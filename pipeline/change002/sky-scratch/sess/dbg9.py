p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="    const stands = view.last ?? view.arrow\n"
assert s.count(a)==1
b=a+"""    if (frame !== null && !(globalThis as { __dbg?: boolean }).__dbg && shaft > 0.004 && frame >= 10250) {
      let root: THREE.Object3D = object
      while (root.parent) root = root.parent
      if (!root.getObjectByName('arena')) return
      ;(globalThis as { __dbg?: boolean }).__dbg = true
      const lines: string[] = []
      const k0 = (m: THREE.Mesh): boolean => { const k = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial; return !!k.color && ['be5418', '4a4744'].includes(k.color.getHexString()) }
      root.traverse((c) => {
        const m = c as THREE.Mesh
        if (!m.isMesh) return
        const part = String(m.userData.part)
        const path: string[] = []
        let vis = true
        for (let q: THREE.Object3D | null = c; q; q = q.parent) { if (!q.visible) vis = false; path.push(q.name || (q.type === 'Group' ? 'G' : q.type === 'Mesh' ? 'M' : q.type) + (q.parent ? q.parent.children.indexOf(q) : '')) }
        const ps = path.reverse().join('/')
        const isButton = ps.includes('boss-look1/G0/G0/G3')
        if (!(part.startsWith('cursor') && vis) && !isButton && !(vis && ps.includes('boss-') && k0(m))) return
        const k = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial
        lines.push((vis ? 'VIS ' : 'hid ') + part + ' ' + m.type + ((m as unknown as THREE.SkinnedMesh).isSkinnedMesh ? ':skinned' : '') + ((m as unknown as THREE.InstancedMesh).isInstancedMesh ? ':inst' + (m as unknown as THREE.InstancedMesh).count : '') + (m.morphTargetInfluences ? ':morph' : '') + ' ' + k.type + (k.transparent ? ':t' : '') + (k.depthWrite ? '' : ':nw') + (k.depthTest ? '' : ':nd') + ' side ' + k.side + ' ' + (k.color ? k.color.getHexString() : '-') + ' ord ' + c.renderOrder + ' auto ' + c.matrixAutoUpdate + ' verts ' + m.geometry.getAttribute('position').count + ' obc ' + (k.onBeforeCompile.toString().length > 30 ? 'own' : 'plain') + ' ' + ps)
      })
      console.log('DBG ' + lines.join('\\\\n'))
    }
"""
open(p,'w').write(s.replace(a,b))
