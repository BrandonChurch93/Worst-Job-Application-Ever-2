import * as THREE from 'three'
import { expect, test } from 'vitest'
import { FALL, makeFall } from '../src/arena/wounds/fall'
import { fightShotIn } from '../src/boss/film/shots'

test('where my pieces stand in the low lens', () => {
  const fall = makeFall(7, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial())
  const meshes = (): THREE.InstancedMesh[] => { const out: THREE.InstancedMesh[] = []; fall.object.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) out.push(o as THREE.InstancedMesh) }); return out }
  for (const own of [12060, 12063, 12079]) {
    const s = fightShotIn(own, [0, -110, 0])
    console.log('LENS', own, JSON.stringify(s?.pose))
    if (!s) continue
    const p = s.pose
    const eye = new THREE.Vector3(...p.eye), fwd = new THREE.Vector3(...p.target).sub(eye).normalize()
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(...(p.up ?? [0, 0, 1]))).normalize(), up = new THREE.Vector3().crossVectors(right, fwd)
    const t = Math.tan((p.fov * Math.PI) / 360), v = new THREE.Vector3()
    const on = (x: number, y: number, z: number): [number, number] => { const d = v.set(x, y, z).sub(eye).dot(fwd); return [Math.round(960 * (0.5 + v.dot(right) / (2 * d * t * (16 / 9)))), Math.round(540 * (0.5 - v.dot(up) / (2 * d * t)))] }
    fall.pose(own, true, 1)
    const g = fall.object.position, m = new THREE.Matrix4(), at = new THREE.Vector3()
    console.log('HULL MIDDLE on the ground', on(g.x, g.y, 0).join(','))
    for (const mesh of meshes()) {
      const near: string[] = []
      for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); if (m.elements[0] === 0 && m.elements[5] === 0) continue; at.setFromMatrixPosition(m); const [x, y] = on(at.x + g.x, at.y + g.y, at.z + g.z); if (mesh.count === FALL.stones && x < 500 && y > 430 && own === 12079) near.push(`${i}:(${x},${y}) page(${Math.round(at.x + 960)},${Math.round(650 - at.y)})`) }
      console.log('MESH count', mesh.count, 'in the box', near.length, near.join(' '))
    }
  }
  expect(FALL.strike).toBe(12060)
})
