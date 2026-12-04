import sys
p=sys.argv[1]+'/src/cursor/view.ts'
s=open(p).read()
a="    this.gold?.apply(c, turn)\n"
assert s.count(a)==1
s=s.replace(a,a+"""    { const g = globalThis as { __cone?: string; __trSaid?: string }; const w = g.__cone ?? ''
      if (this.trail) { const m = this.trail.root.children[0] as THREE.Mesh
        if (w === 'notrail') this.trail.root.visible = false
        m.renderOrder = w === 'trailtop' ? 1e6 : w === 'trailbot' ? -1e6 : 0
        const sig = w + ' trail vis ' + this.trail.root.visible + ' id ' + m.id + ' mat ' + (m.material as THREE.Material).id + ' ro ' + m.renderOrder + ' part ' + String(m.userData.part) + ' uK ' + ((m.material as THREE.ShaderMaterial).uniforms.uK!.value as number).toFixed(3) + ' pos ' + Array.from(this.trail.root.matrix.elements.slice(12, 15)).map((v) => v.toFixed(1)).join(',')
        if (sig !== g.__trSaid) { g.__trSaid = sig; console.log('DBG ' + sig) } }
      if (w === 'nogold' && this.gold) this.gold.root.visible = false }
""")
open(p,'w').write(s)
