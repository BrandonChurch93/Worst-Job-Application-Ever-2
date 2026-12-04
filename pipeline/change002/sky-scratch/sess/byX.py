import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    object.visible = true\n\n    skyMat.uniforms.uK!.value"
assert s.count(a)==1
s=s.replace(a,"""    object.visible = true
    { const g = globalThis as { __cone?: string; __hid?: THREE.Object3D[]; __said?: boolean }; const w = g.__cone ?? ''
      for (const o of g.__hid ?? []) o.layers.set(0)
      g.__hid = []
      const at = (path: string): THREE.Object3D => { let o: THREE.Object3D = path.startsWith('^') ? object.parent!.parent! : object.parent!; for (const i of path.replace('^', '').split('.').filter((x) => x !== '')) o = o.children[Number(i)]!; return o }
      const tell = (o: THREE.Object3D, i: number): string => { let n = 0; const mats = new Set<string>(); o.traverse((q) => { n++; const m = (q as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m)) mats.add(m.name || m.type) }); return i + ':' + (o.name || o.type) + (o.visible ? '' : '(hidden)') + ' n' + n + ' order' + o.renderOrder + ' [' + [...mats].slice(0, 5).join(',') + ']' }
      if (w.startsWith('ls:') && !g.__said) { g.__said = true; console.log('DBG kids ' + at(w.slice(3)).children.map(tell).join(' | ')) }
      if (w.startsWith('p:')) for (const n of w.slice(2).split('+')) at(n).traverse((q) => { q.layers.disableAll(); g.__hid!.push(q) }) }

    skyMat.uniforms.uK!.value""")
open(p,'w').write(s)
