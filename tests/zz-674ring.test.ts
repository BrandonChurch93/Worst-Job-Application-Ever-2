import * as THREE from 'three'
import { expect, test } from 'vitest'
import { FALL, makeFall } from '../src/arena/wounds/fall'
import { fightShotIn } from '../src/boss/film/shots'

test('ring round the hull in the side lens', () => {
  const fall = makeFall(7, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial())
  const own = 12063
  const s = fightShotIn(own, [0, -110, 0])!
  const p = s.pose
  const eye = new THREE.Vector3(...p.eye), fwd = new THREE.Vector3(...p.target).sub(eye).normalize()
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(...(p.up ?? [0, 0, 1]))).normalize(), up = new THREE.Vector3().crossVectors(right, fwd)
  const t = Math.tan((p.fov * Math.PI) / 360), v = new THREE.Vector3()
  const on = (x: number, y: number, z: number): [number, number, number] => { const d = v.set(x, y, z).sub(eye).dot(fwd); return [Math.round(960 * (0.5 + v.dot(right) / (2 * d * t * (16 / 9)))), Math.round(540 * (0.5 - v.dot(up) / (2 * d * t))), Math.round(d)] }
  fall.pose(own, true, 1)
  const g = fall.object.position
  console.log('G', g.x, g.y, g.z, 'way to the lens rad', Math.atan2(eye.y - g.y, eye.x - g.x).toFixed(3), 'far', Math.hypot(eye.y - g.y, eye.x - g.x).toFixed(0))
  for (const r of [150, 280, 400]) { const row: string[] = []; for (let a = 0; a < 360; a += 30) { const q = on(g.x + r * Math.cos(a * Math.PI / 180), g.y + r * Math.sin(a * Math.PI / 180), 0); row.push(a + ':' + q.join(',')) } console.log('RING', r, row.join('  ')) }
  console.log('UP 0/100/200 at hull', on(g.x, g.y, 0).join(','), on(g.x, g.y, 100).join(','), on(g.x, g.y, 200).join(','))
  fall.object.traverse((o) => { const ge = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; const at = ge?.getAttribute?.('aAt'), li = ge?.getAttribute?.('aLife'), wy = ge?.getAttribute?.('aWay'); if (!at || !li || !wy) return
    const bands = new Array(12).fill(0), runs = new Array(12).fill(0); let live = 0
    for (let i = 0; i < FALL.dust; i++) { if (at.getW(i) <= 0) continue; live++; const an = (Math.atan2(wy.getY(i), wy.getX(i)) * 180 / Math.PI + 360) % 360; bands[Math.floor(an / 30)]++; runs[Math.floor(an / 30)] += li.getZ(i) }
    console.log('DUST live', live, 'of', FALL.dust, 'by 30 degrees', bands.join(','), 'mean run', runs.map((r, k) => bands[k] ? Math.round(r / bands[k]) : 0).join(',')) })
  expect(FALL.strike).toBe(12060)
})
