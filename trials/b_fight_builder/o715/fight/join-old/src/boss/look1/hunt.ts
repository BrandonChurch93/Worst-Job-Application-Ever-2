import * as THREE from 'three'
import { ARENA, PILLARS } from '../../arena/layout'
import { roomLightNow } from '../../arena/roomlight'
import { HUNT, huntAt } from '../film/act'
import { order, soft } from './draw'

export function makeHunt(object: THREE.Group): { pose(frame: number | null, live: boolean): number } {
  const E = HUNT.eye, dot = soft()
  const glow = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  const pool = order(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glow()), 45.9)
  pool.name = 'hunt-pool'
  const at = PILLARS.find((p) => p.id === E.wall.id)!, half = ARENA.pillar.side / 2, x = at.x + half + 1.5 - 960, y = 540 - at.y
  const face = new THREE.BufferGeometry()
  face.setAttribute('position', new THREE.Float32BufferAttribute([x, y - half, E.wall.from, x, y + half, E.wall.from, x, y + half, E.wall.to, x, y - half, E.wall.to], 3))
  face.setAttribute('uv', new THREE.Float32BufferAttribute([0.15, 0.1, 0.85, 0.1, 0.85, 0.9, 0.15, 0.9], 2))
  face.setIndex([0, 1, 2, 0, 2, 3])
  const wall = order(new THREE.Mesh(face, glow()), 45.9)
  wall.name = 'hunt-wall'
  pool.visible = wall.visible = false
  pool.frustumCulled = wall.frustumCulled = false
  object.add(pool, wall)
  return {
    pose(frame, live) {
      const h = frame !== null && live ? huntAt(frame) : null
      pool.visible = !!h && h.pool.k > 0
      wall.visible = !!h && h.wall > 0
      if (!h) return 0
      const room = 0.35 + 0.65 * roomLightNow()
      pool.position.set(h.pool.x - 960, 540 - h.pool.y, 2)
      pool.scale.set(h.pool.r, h.pool.r, 1)
      ;(pool.material as THREE.MeshBasicMaterial).color.setRGB(E.tone[0]! * h.pool.k * room, E.tone[1]! * h.pool.k * room, E.tone[2]! * h.pool.k * room)
      ;(wall.material as THREE.MeshBasicMaterial).color.setRGB(E.tone[0]! * h.wall * room, E.tone[1]! * h.wall * room, E.tone[2]! * h.wall * room)
      return h.look
    }
  }
}
