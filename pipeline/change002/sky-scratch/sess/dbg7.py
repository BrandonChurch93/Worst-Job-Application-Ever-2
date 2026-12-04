p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="  veilOver.onBeforeRender = (_renderer, _scene, camera): void => { veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse) }\n"
assert s.count(a)==1
b="""  veilOver.onBeforeRender = (_renderer, _scene, camera): void => {
    veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const g = globalThis as { __dbgF?: number | null }
    if (g.__dbgF === filmFrameNow()) return
    g.__dbgF = filmFrameNow()
    let root: THREE.Object3D = object
    while (root.parent) root = root.parent
    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld)
    const px = (v: THREE.Vector3): string => { const q = v.clone().project(camera); return Math.round((q.x * 0.5 + 0.5) * 1920) + ',' + Math.round((0.5 - q.y * 0.5) * 1080) }
    const far = capNow.at.distanceTo(eye)
    const cs = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => px(capNow.at.clone().addScaledVector(capNow.long, i! * capNow.half.x).addScaledVector(capNow.wide, j! * capNow.half.y)))
    const lines: string[] = ['FRAME ' + filmFrameNow() + ' cap on ' + capNow.on.value + ' centre px ' + px(capNow.at) + ' corners ' + cs.join(' ') + ' world ' + capNow.at.toArray().map((v) => Math.round(v)).join(',') + ' eye ' + eye.toArray().map((v) => Math.round(v)).join(',') + ' far ' + Math.round(far)]
    for (const [i, j] of [[0, 0], [0.5, 0.3], [-0.5, -0.3], [1.07, 0], [-1.07, 0], [0, 1.22], [0, -1.22]]) {
      const aim = capNow.at.clone().addScaledVector(capNow.long, i! * capNow.half.x).addScaledVector(capNow.wide, j! * capNow.half.y)
      const rayc = new THREE.Raycaster(eye, aim.clone().sub(eye).normalize())
      const reach = aim.distanceTo(eye)
      lines.push(' aim ' + i + ',' + j + ' px ' + px(aim))
      root.traverse((c) => {
        const m = c as THREE.Mesh
        if (!m.isMesh) return
        for (let q: THREE.Object3D | null = c; q; q = q.parent) if (!q.visible) return
        let hits: THREE.Intersection[] = []
        try { hits = rayc.intersectObject(m, false) } catch { return }
        const h = hits[0]
        if (!h || h.distance > reach + 30) return
        const path: string[] = []
        for (let q: THREE.Object3D | null = c; q; q = q.parent) path.push(q.name || (q.type === 'Group' ? 'G' : q.type === 'Mesh' ? 'M' : q.type) + (q.parent ? q.parent.children.indexOf(q) : ''))
        const k = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial
        lines.push('  in front by ' + Math.round(reach - h.distance) + ' ' + k.type + (k.transparent ? ':t' : '') + (k.depthWrite ? ':DW' : ':nw') + (k.depthTest ? '' : ':nd') + (k.colorWrite ? '' : ':nocolour') + ' op ' + k.opacity + ' ' + (k.color ? k.color.getHexString() : '-') + ' inst ' + String(h.instanceId) + ' part ' + String(m.userData.part) + ' ' + path.reverse().join('/'))
      })
    }
    console.log('DBG ' + lines.join('\\\\n'))
  }
"""
s=s.replace(a,b)
c="    veilOver.visible = veil.visible && capNow.on.value > 0\n"
assert s.count(c)==1
s=s.replace(c,c+"    { const g = globalThis as { __dbgP?: number | null }; if (g.__dbgP !== frame) { g.__dbgP = frame; console.log('DBG POSE frame ' + frame + ' cap on ' + capNow.on.value + ' veil ' + veil.visible + ' seen ' + seen.toFixed(3) + ' dusk ' + dusk.toFixed(3)) } }\n")
open(p,'w').write(s)
s=open(p).read()
a="    const t = view.time\n    const storm = stormOf(view)\n    const frame = filmFrameNow()\n"
assert s.count(a)==1
b=a+"    { const h = (globalThis as { __hide?: string }).__hide; if (h) { const [n, i] = h.split('#'); let root: THREE.Object3D = object; while (root.parent) root = root.parent; root.traverse((c) => { if (c.name === n) (i === undefined ? c : c.children[Number(i)]!).scale.set(0, 0, 0) }) } }\n"
open(p,'w').write(s.replace(a,b))
