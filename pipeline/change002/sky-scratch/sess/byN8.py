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
      if (w === 'cur' && f === 8600 && frame !== f) { const e = (o: THREE.Object3D | null): string => { if (!o) return 'none'; const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); o.matrixWorld.decompose(p, q, sc); return (o.name || o.type) + (o.visible ? '' : '(hid)') + ' page ' + (p.x + PAGE.w / 2).toFixed(1) + ',' + (PAGE.h / 2 - p.y).toFixed(1) + ' z ' + p.z.toFixed(2) + ' scale ' + sc.toArray().map((v) => v.toFixed(3)).join(',') }; console.log('DBG CUR ' + frame + ' view.arrow ' + view.arrow.x.toFixed(1) + ',' + view.arrow.y.toFixed(1)); const walk = (o: THREE.Object3D, path: string): void => { console.log('DBG CUR ' + path + ' ' + e(o) + ' mat ' + (((o as THREE.Mesh).material as THREE.Material | undefined)?.type ?? '-') + ' ud ' + JSON.stringify(o.userData).slice(0, 60)); o.children.forEach((c, i) => walk(c, path + '.' + i)) }; walk(at('.1')!, '.1') }
      if (w.startsWith('hn:')) for (const n of w.slice(3).split('+')) root.traverse((q) => { if (q.name === n) q.traverse((x) => { x.layers.disableAll(); g.__hid!.push(x) }) })
      if (w.startsWith('h:')) for (const n of w.slice(2).split('+')) at(n)?.traverse((q) => { q.layers.disableAll(); g.__hid!.push(q) }) }

    skyMat.uniforms.uK!.value""")
open(p,'w').write(s)
