import * as THREE from 'three'
import { test } from 'vitest'
import { makeFall } from '../src/arena/wounds/fall'
test('probe: from which own frame no piece of the fall moves', () => {
  const fall = makeFall(7, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial())
  const meshes: THREE.InstancedMesh[] = []; fall.object.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) meshes.push(o as THREE.InstancedMesh) })
  const snap = (): Float32Array[] => meshes.map((m) => Float32Array.from(m.instanceMatrix.array as Float32Array))
  let was: Float32Array[] | null = null
  for (let own = 12070; own <= 12097; own++) {
    fall.pose(own, true, 1); const now = snap()
    if (was) { const moved = now.map((a, k) => { let mx = 0, n = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - was![k][i]); if (d > 1e-6) n++; if (d > mx) mx = d } return n ? `mesh ${k}: ${n} numbers, largest ${mx.toFixed(3)}` : '' }).filter(Boolean)
      console.log('ST own', own - 1, '->', own, '(played', own - 392, '->', own - 391, '):', moved.length ? moved.join(' | ') : 'NOTHING MOVES', '| group shown', fall.object.visible) }
    was = now
  }
})
