p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="  veilOver.onBeforeRender = (_renderer, _scene, camera): void => { veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse) }\n"
assert s.count(a)==1
b="""  veilOver.onBeforeRender = (_renderer, _scene, camera): void => {
    veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    if ((globalThis as { __dbg?: boolean }).__dbg) return
    (globalThis as { __dbg?: boolean }).__dbg = true
    let root: THREE.Object3D = object
    while (root.parent) root = root.parent
    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld)
    const rayc = new THREE.Raycaster(eye, capNow.at.clone().sub(eye).normalize())
    const far = capNow.at.distanceTo(eye)
    const lines: string[] = ['cap at ' + capNow.at.toArray().map((v) => Math.round(v)).join(',') + ' eye ' + eye.toArray().map((v) => Math.round(v)).join(',') + ' far ' + Math.round(far)]
    root.traverse((c) => {
      const m = c as THREE.Mesh
      if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh) return
      for (let q: THREE.Object3D | null = c; q; q = q.parent) if (!q.visible) return
      let hits: THREE.Intersection[] = []
      try { hits = rayc.intersectObject(m, false) } catch { return }
      const h = hits[0]
      if (!h || h.distance > far + 30) return
      const path: string[] = []
      for (let q: THREE.Object3D | null = c; q; q = q.parent) path.push(q.name || (q.type === 'Group' ? 'G' : q.type === 'Mesh' ? 'M' : q.type) + (q.parent ? q.parent.children.indexOf(q) : ''))
      const k = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial
      lines.push('in front by ' + Math.round(far - h.distance) + ' ' + k.type + (k.transparent ? ':t' : '') + (k.depthWrite ? ':DW' : ':nw') + (k.depthTest ? '' : ':nd') + (k.colorWrite ? '' : ':nocolour') + ' op ' + k.opacity + ' ' + (k.color ? k.color.getHexString() : '-') + ' part ' + String(m.userData.part) + ' ord ' + c.renderOrder + ' ' + path.reverse().join('/'))
    })
    console.log('DBG ' + lines.join('\\n'))
  }
"""
open(p,'w').write(s.replace(a,b))
print('dbg3 applied')
