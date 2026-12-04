import * as THREE from 'three'
import { test } from 'vitest'
import { FALL, makeFall } from '../src/arena/wounds/fall'
test('probe: how near to him on the page (he stands at page 224.5, 462) any shown piece of the fall comes', () => {
  const fall = makeFall(7, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial())
  const meshes: THREE.InstancedMesh[] = []; fall.object.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) meshes.push(o as THREE.InstancedMesh) })
  const m = new THREE.Matrix4(), at = new THREE.Vector3(), sc = new THREE.Vector3(), q = new THREE.Quaternion()
  for (const own of [12001, 12005, 12009, 12061, 12063, 12067, 12071, 12075, 12079, 12083]) {
    fall.pose(own, true, 1)
    const g = fall.object.position; const out: string[] = []
    meshes.forEach((mesh, k) => {
      let best = 9e9, bs = '', n = 0, in64 = 0, box = 0
      for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); if (m.elements[0] === 0 && m.elements[5] === 0 && m.elements[10] === 0) continue; m.decompose(at, q, sc); n++
        const px = at.x + g.x + 960, py = 540 - at.y - g.y, d = Math.hypot(px - 224.5, py - 462) - 0.5 * Math.max(sc.x, sc.y)
        if (d < 64) in64++
        if (px >= 850 && px <= 1050 && py >= 120 && py <= 300) box++
        if (d < best) { best = d; bs = `(${Math.round(px)},${Math.round(py)}) z ${Math.round(at.z)} across ${Math.round(Math.max(sc.x, sc.y))}` } }
      if (n) out.push(`mesh ${k}: shown ${n}, nearest edge ${Math.round(best)} page px at ${bs}, within 64: ${in64}, in the arena's box: ${box}`)
    })
    console.log('HM own', own, 'played', own - 391, '|', out.join(' | '))
  }
  console.log('HM FALL.rest', FALL.rest, 'strike', FALL.strike)
})
