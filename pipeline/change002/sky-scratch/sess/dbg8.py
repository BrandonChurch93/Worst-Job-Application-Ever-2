p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="    const t = view.time\n    const storm = stormOf(view)\n    const frame = filmFrameNow()\n"
assert s.count(a)==1
b=a+"    { const h = (globalThis as { __hide?: string }).__hide; if (h) { const [n, ...ix] = h.split('#'); let root: THREE.Object3D = object; while (root.parent) root = root.parent; root.traverse((c) => { if (c.name !== n) return; let q: THREE.Object3D = c; for (const i of ix) q = q.children[Number(i)]!; q.traverse((m) => { const k = (m as THREE.Mesh).material; if (k) for (const one of Array.isArray(k) ? k : [k]) one.visible = false }) }) } }\n"
open(p,'w').write(s.replace(a,b))
