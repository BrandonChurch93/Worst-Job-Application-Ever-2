import sys
p=sys.argv[1]+'/src/cursor/model/effects.ts'
s=open(p).read()
a="    this.sweat(look, surface)\n    this.cloud(look, surface)\n"
assert s.count(a)==1
s=s.replace(a,a+"""    { const g = globalThis as { __seq?: string[]; __sqSaid?: string }
      const seq = g.__seq ?? []
      const k = seq.findIndex((q) => q.startsWith('cursor-effects'))
      if (k >= 0) { const sig = seq.length + ' drawn, puffs at ' + k + ': ' + seq.slice(Math.max(0, k - 14), k + 10).join('  >  '); if (sig !== g.__sqSaid) { g.__sqSaid = sig; console.log('DBG SEQ ' + sig) } }
      g.__seq = []
      let top: THREE.Object3D = this.root; while (top.parent) top = top.parent
      top.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || m.userData.__w) return; const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material | undefined; if (!mat || !mat.transparent) return; m.userData.__w = true
        let path = ''; for (let q: THREE.Object3D | null = m; q && path.length < 60; q = q.parent) if (q.name) path = q.name + '/' + path
        m.onBeforeRender = () => { g.__seq!.push(String(m.userData.part ?? '-') + ' [' + path + (mat.name || mat.type) + '] ro' + m.renderOrder + ' id' + m.id) } }) }
""")
open(p,'w').write(s)
