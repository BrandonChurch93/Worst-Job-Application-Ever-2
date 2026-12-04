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
      if (w.startsWith('pp:') && f === 8600) { const [px, py] = w.slice(3).split('_').map(Number); const P = new THREE.Vector3(px! - PAGE.w / 2, PAGE.h / 2 - py!, 0); const box = new THREE.Box3(); const gg = globalThis as { __calls?: number }; gg.__calls = (gg.__calls ?? 0) + 1; console.log('DBG CALL ' + gg.__calls + ' kids of .0.0 = ' + at('.0.0')?.children.length + ' frame ' + frame); if (gg.__calls === 2) { const pathOf = (o: THREE.Object3D): string => { const out: string[] = []; for (let q: THREE.Object3D = o; q.parent; q = q.parent) out.unshift(String(q.parent.children.indexOf(q)) + (q.name ? '(' + q.name + ')' : '')); return out.join('.') }; const seenAll = (o: THREE.Object3D): boolean => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return false; return true }; for (const k of [30, 31]) at('.0.0.' + k)?.traverse((q) => { const m = q as THREE.Mesh; if (!m.geometry || !seenAll(q)) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); box.copy(m.geometry.boundingBox!).applyMatrix4(q.matrixWorld); if (P.x < box.min.x - 20 || P.x > box.max.x + 20 || P.y < box.min.y - 20 || P.y > box.max.y + 20 || box.max.x - box.min.x > 300) return; const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material; console.log('DBG PP ' + pathOf(q) + ' ' + q.type + ' ' + (mat?.name || mat?.type) + ' at ' + ((box.min.x + box.max.x) / 2 + PAGE.w / 2).toFixed(0) + ',' + (PAGE.h / 2 - (box.min.y + box.max.y) / 2).toFixed(0) + ' size ' + (box.max.x - box.min.x).toFixed(0) + 'x' + (box.max.y - box.min.y).toFixed(0) + ' z ' + box.min.z.toFixed(2) + '..' + box.max.z.toFixed(2) + ' cast ' + q.castShadow + ' recv ' + q.receiveShadow + ' tr ' + mat?.transparent + ' ro ' + q.renderOrder) }) } }
      if (w.startsWith('hn:')) for (const n of w.slice(3).split('+')) root.traverse((q) => { if (q.name === n) q.traverse((x) => { x.layers.disableAll(); g.__hid!.push(x) }) })
      if (w.startsWith('h:')) for (const n of w.slice(2).split('+')) at(n)?.traverse((q) => { q.layers.disableAll(); g.__hid!.push(q) }) }

    skyMat.uniforms.uK!.value""")
open(p,'w').write(s)
