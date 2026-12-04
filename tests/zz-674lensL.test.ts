import * as THREE from 'three'
import { test } from 'vitest'
import { FALL, makeFall } from '../src/arena/wounds/fall'
import { fightShotIn } from '../src/boss/film/shots'

test('probe, row L: where the hit\'s plates and bits, the lumps and he stand in the picture', () => {
  const fall = makeFall(7, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial())
  const meshes = (): THREE.InstancedMesh[] => { const out: THREE.InstancedMesh[] = []; fall.object.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) out.push(o as THREE.InstancedMesh) }); return out }
  for (const own of [12061, 12063, 12067, 12079]) {
    const s = fightShotIn(own, [0, -110, 0])
    if (!s) continue
    const p = s.pose
    const eye = new THREE.Vector3(...p.eye), fwd = new THREE.Vector3(...p.target).sub(eye).normalize()
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(...(p.up ?? [0, 0, 1]))).normalize(), up = new THREE.Vector3().crossVectors(right, fwd)
    const t = Math.tan((p.fov * Math.PI) / 360), v = new THREE.Vector3()
    const on = (x: number, y: number, z: number): [number, number] => { const d = v.set(x, y, z).sub(eye).dot(fwd); return [Math.round(960 * (0.5 + v.dot(right) / (2 * d * t * (16 / 9)))), Math.round(540 * (0.5 - v.dot(up) / (2 * d * t)))] }
    const far = (x: number, y: number): number => Math.round(Math.hypot(x - p.eye[0], y - p.eye[1]))
    fall.pose(own, true, 1)
    const g = fall.object.position, m = new THREE.Matrix4(), at = new THREE.Vector3(), sc = new THREE.Vector3(), q = new THREE.Quaternion()
    if (own === 12061) {
      console.log('PL him: foot', on(224.5 - 960, 540 - 462, 0).join(','), 'at 100 up', on(224.5 - 960, 540 - 462, 100).join(','), 'at 200 up', on(224.5 - 960, 540 - 462, 200).join(','), 'far', far(224.5 - 960, 540 - 462))
      console.log('PL hull middle: ground', on(g.x, g.y, 0).join(','), '100 up', on(g.x, g.y, 100).join(','), 'far', far(g.x, g.y), '; 100 page px nearer the lens on the ground', on(g.x + 100 * Math.cos(FALL.lens), g.y + 100 * Math.sin(FALL.lens), 0).join(','), '; 270 toward the lens', on(g.x + 270 * Math.cos(FALL.lens), g.y + 270 * Math.sin(FALL.lens), 0).join(','))
      for (const side of [-1, 1]) console.log('PL hull end', side, 'at 270:', on(g.x + 270 * Math.cos(FALL.lens + side * 1.57), g.y + 270 * Math.sin(FALL.lens + side * 1.57), 0).join(','), 'at 400:', on(g.x + 400 * Math.cos(FALL.lens + side * 1.57), g.y + 400 * Math.sin(FALL.lens + side * 1.57), 0).join(','))
    }
    const all = meshes()
    all.forEach((mesh, k) => {
      const list: string[] = []; let hi = 9999, hiAt = '', n = 0, inHis = 0
      for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); if (m.elements[0] === 0 && m.elements[5] === 0 && m.elements[10] === 0) continue; m.decompose(at, q, sc); n++
        const [x, y] = on(at.x + g.x, at.y + g.y, at.z + g.z); if (y < hi) { hi = y; hiAt = `${x},${y} z ${Math.round(at.z)}` }
        if (x < 260 && y > 100) inHis++
        if (mesh.count <= 3 || (mesh.count === 22 && (x < 300))) list.push(`#${i} picture ${x},${y} page (${Math.round(at.x + g.x + 960)},${Math.round(540 - at.y - g.y)}) z ${Math.round(at.z)} size ${Math.round(sc.x)} far ${far(at.x + g.x, at.y + g.y)}`) }
      console.log('PL own', own, 'mesh', k, 'count', mesh.count, 'shown', n, 'highest in the picture', hiAt, 'left of x 260:', inHis, list.join(' | '))
    })
  }
})
