import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    object.visible = true\n\n    skyMat.uniforms.uK!.value"
assert s.count(a)==1
s=s.replace(a,"""    object.visible = true
    { const g = globalThis as { __cone?: string; __hid?: THREE.Object3D[]; __said?: number }; const w = g.__cone ?? ''
      for (const o of g.__hid ?? []) o.layers.set(0)
      g.__hid = []
      let root: THREE.Object3D = object; while (root.parent) root = root.parent
      const at = (path: string): THREE.Object3D | null => { let o: THREE.Object3D | undefined = root; for (const i of path.split('.').filter((x) => x !== '')) o = o?.children[Number(i)]; return o ?? null }
      const tell = (o: THREE.Object3D, i: number): string => { let n = 0; const mats = new Set<string>(); o.traverse((q) => { n++; const m = (q as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m)) mats.add(m.name || m.type) }); return i + ':' + (o.name || o.type) + (o.visible ? '' : '(hid)') + ' n' + n + (o === object ? ' MINE' : '') + ' [' + [...mats].slice(0, 3).join(',') + ']' }
      const f = Math.floor(frame ?? -1)
      if (w.startsWith('ls:') && g.__said !== f) { g.__said = f; for (const q of w.slice(3).split('+')) console.log('DBG ' + f + ' kids of ' + q + ' = ' + (at(q)?.children.map(tell).join(' | ') ?? 'none')) }
      if (w === 'tree' && g.__said !== f) { g.__said = f; const walk = (o: THREE.Object3D, path: string, d: number): void => { let n = 0; o.traverse(() => { n++ }); if (n < 12 || d > 6) return; console.log('DBG ' + f + ' kids of ' + path + ' = ' + o.children.map(tell).join(' | ')); o.children.forEach((c, i) => walk(c, path + '.' + i, d + 1)) }; walk(root, '', 0) }
      if (w.startsWith('hn:')) for (const n of w.slice(3).split('+')) root.traverse((q) => { if (q.name === n) q.traverse((x) => { x.layers.disableAll(); g.__hid!.push(x) }) })
      if (w === 'sp') { const seen = new Set<string>(); root.traverse((q) => { if ((q as THREE.Sprite).isSprite || (q as THREE.Points).isPoints) { if (q.visible) { let p: THREE.Object3D | null = q; const names: string[] = []; while (p) { names.push(p.name || p.type); p = p.parent }; seen.add(names.join('<')) } if ((q as THREE.Sprite).isSprite) { q.layers.disableAll(); g.__hid!.push(q) } } }); if (g.__said !== f) { g.__said = f; console.log('DBG SP ' + [...seen].join(' || ')) } }
      if (w.startsWith('io:')) { const os = w.slice(3).split('+').map(Number); root.traverse((q) => { if ((q as THREE.InstancedMesh).isInstancedMesh && os.includes(q.renderOrder)) { q.layers.disableAll(); g.__hid!.push(q) } }) }
      if (w.startsWith('mw:') && g.__said !== f) { g.__said = f; for (const q of w.slice(3).split('+')) { const o = at(q); if (o) { o.updateWorldMatrix(true, false); const k = o.userData.ground as { width: number; top: number; tall: number } | undefined; console.log('DBG MW ' + f + ' ' + q + ' ' + (o.name || o.type) + ' ' + Array.from(o.matrixWorld.elements).map((v) => v.toFixed(3)).join(',') + (k ? ' kept ' + k.width + ' ' + k.top + ' ' + k.tall : '') + ' scaleZ ' + o.scale.z) } } }
      if (w.startsWith('mn:') && g.__said !== f) { g.__said = f; for (const q of w.slice(3).split('+')) root.traverse((o) => { if (o.name === q || (q === 'MINE' && o === object) || (q === 'SLAB' && o.userData.ground)) { o.updateWorldMatrix(true, false); let par = ''; let p = o.parent; while (p) { par += '<' + (p.name || p.type) + (p.matrixAutoUpdate ? '' : '!'); p = p.parent }; console.log('DBG MN ' + f + ' ' + q + ' ' + Array.from(o.matrixWorld.elements).map((v) => v.toFixed(3)).join(',') + ' ' + par) } }) }
      if (w.startsWith('h:')) for (const n of w.slice(2).split('+')) at(n)?.traverse((q) => { q.layers.disableAll(); g.__hid!.push(q) }) }

    skyMat.uniforms.uK!.value""")
open(p,'w').write(s)
