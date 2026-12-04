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
      if (w.startsWith('pt:') && g.__said !== f) { g.__said = f; const [px, py] = w.slice(3).split(',').map(Number); const P = new THREE.Vector3(px! - PAGE.w / 2, PAGE.h / 2 - py!, 0); const box = new THREE.Box3(); const seenAll = (o: THREE.Object3D): boolean => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return false; return true }; const pathOf = (o: THREE.Object3D): string => { const out: string[] = []; for (let q: THREE.Object3D = o; q.parent; q = q.parent) out.unshift(String(q.parent.children.indexOf(q)) + (q.name ? '(' + q.name + ')' : '')); return out.join('.') }; root.traverse((q) => { const m = q as THREE.Mesh; if (!m.geometry || !seenAll(q)) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); box.copy(m.geometry.boundingBox!).applyMatrix4(q.matrixWorld); const cx = (box.min.x + box.max.x) / 2, cy = (box.min.y + box.max.y) / 2; if (Math.hypot(cx - P.x, cy - P.y) > 70 || box.max.x - box.min.x > 90 || box.max.y - box.min.y > 90) return; const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material; console.log('DBG PT ' + f + ' ' + pathOf(q) + ' ' + q.type + ' ' + (mat?.name || mat?.type) + ' at ' + (cx + PAGE.w / 2).toFixed(0) + ',' + (PAGE.h / 2 - cy).toFixed(0) + ' size ' + (box.max.x - box.min.x).toFixed(0) + 'x' + (box.max.y - box.min.y).toFixed(0) + ' z ' + box.min.z.toFixed(2) + '..' + box.max.z.toFixed(2) + ' cast ' + q.castShadow + ' recv ' + q.receiveShadow + ' tr ' + mat?.transparent + ' op ' + (mat?.opacity ?? 0).toFixed(2) + ' ro ' + q.renderOrder) }) }
      if (w.startsWith('hn:')) for (const n of w.slice(3).split('+')) root.traverse((q) => { if (q.name === n) q.traverse((x) => { x.layers.disableAll(); g.__hid!.push(x) }) })
      if (w.startsWith('h:')) for (const n of w.slice(2).split('+')) at(n)?.traverse((q) => { q.layers.disableAll(); g.__hid!.push(q) }) }

    skyMat.uniforms.uK!.value""")
open(p,'w').write(s)
