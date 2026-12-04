import sys
R=sys.argv[1]
p=R+'/src/arena/index.ts'; s=open(p).read()
a="      beyond?.object.removeFromParent()\n      beyond?.dispose()\n"; assert s.count(a)==1
n="""      const G = globalThis as unknown as { __r?: { info: { memory: { geometries: number; textures: number } } }; __leak?: unknown[] }
      const mem = (): number[] => (G.__r ? [G.__r.info.memory.geometries, G.__r.info.memory.textures] : [])
      const geos = new Set<THREE.BufferGeometry>(), gone = new Set<unknown>(), mats = new Set<THREE.Material>(), kept: string[] = []
      beyond?.object.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry && !geos.has(m.geometry)) { geos.add(m.geometry); const g = m.geometry; g.addEventListener('dispose', () => gone.add(g)) }
        for (const t of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) if (!mats.has(t)) { mats.add(t); t.addEventListener('dispose', () => gone.add(t)) }
      })
      const all0 = mem()
      const far = beyond?.object
      beyond?.object.removeFromParent()
      beyond?.dispose()
      const all1 = mem()
      far?.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry && !gone.has(m.geometry)) kept.push('geo:' + (o.name || o.type)); for (const t of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) if (!gone.has(t)) kept.push('mat:' + (o.name || o.type)) })
      ;(G.__leak ??= []).push({ geos: geos.size, mats: mats.size, gone: gone.size, kept, before: all0, after: all1 })
"""
s=s.replace(a,n); open(p,'w').write(s)
p=R+'/src/boss/look1/dread.ts'; s=open(p).read()
a="  const dimmed = [...new Set(bossMetals(kit))].map((mat) => ({ mat, base: mat.color.clone(), metal: mat.metalness, env: mat.envMapIntensity }))\n"; assert s.count(a)==1
n="  const dimmed = [...new Set(bossMetals(kit))].map((mat) => { const w = (mat.userData.was ??= { base: mat.color.clone(), metal: mat.metalness, env: mat.envMapIntensity }) as { base: THREE.Color; metal: number; env: number }; return { mat, base: w.base, metal: w.metal, env: w.env } })\n"
if len(sys.argv)>2 and sys.argv[2]=='boss': s=s.replace(a,n); open(p,'w').write(s)
