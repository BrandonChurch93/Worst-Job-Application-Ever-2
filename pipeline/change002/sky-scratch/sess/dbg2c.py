p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="    const stands = view.last ?? view.arrow\n"
assert s.count(a)==1
b=a+"""    if (frame !== null && !(globalThis as { __dbg?: boolean }).__dbg && shaft > 0.004 && frame >= 10250) {
      let root: THREE.Object3D = object
      while (root.parent) root = root.parent
      if (!root.getObjectByName('arena')) return
      ;(globalThis as { __dbg?: boolean }).__dbg = true
      const groups = new Map<string, { n: number; vis: number; ord: Set<number>; mats: Set<string>; st: Set<string> }>()
      const orange: string[] = []
      root.traverse((c) => {
        const m = c as THREE.Mesh
        if (!m.isMesh) return
        let vis = true
        const path: string[] = []
        for (let q: THREE.Object3D | null = c; q; q = q.parent) { if (!q.visible) vis = false; path.push(q.name || (q.type === 'Group' ? 'G' : q.type === 'Mesh' ? 'M' : q.type) + (q.parent ? q.parent.children.indexOf(q) : '')) }
        path.reverse()
        const key = String(m.userData.part) + ' | ' + path.slice(0, 6).join('/')
        const g = groups.get(key) ?? { n: 0, vis: 0, ord: new Set<number>(), mats: new Set<string>(), st: new Set<string>() }
        groups.set(key, g)
        g.n++
        if (vis) g.vis++
        g.ord.add(c.renderOrder)
        for (const k of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) {
          if (g.mats.size < 10) g.mats.add(k.type.replace('Mesh', '').replace('Material', '') + (k.transparent ? ':t' : '') + (k.depthTest ? '' : ':nd') + (k.depthWrite ? '' : ':nw') + ' ' + (k.color ? k.color.getHexString() : '-'))
          g.st.add((k.stencilWrite ? 'W' : '-') + k.stencilFunc + '/' + k.stencilRef + '/' + k.stencilFuncMask + '/' + k.stencilWriteMask + '/' + k.stencilZPass)
          if (k.color && k.color.r > 0.6 && k.color.b < 0.25 && k.color.g < k.color.r * 0.6) orange.push((vis ? 'VIS ' : 'hid ') + k.color.getHexString() + ' ' + String(m.userData.part) + ' ' + String(m.userData.shape) + ' ord ' + c.renderOrder + ' ' + path.join('/'))
        }
      })
      const lines: string[] = []
      for (const [key, g] of groups) lines.push(key + ' n ' + g.n + ' vis ' + g.vis + ' ord ' + [...g.ord].join(',') + ' st ' + [...g.st].join(' ') + ' mats ' + [...g.mats].join('; '))
      console.log('DBG ' + lines.join('\\n') + '\\nORANGE\\n' + orange.join('\\n'))
    }
"""
open(p,'w').write(s.replace(a,b))
print('dbg2 applied')
