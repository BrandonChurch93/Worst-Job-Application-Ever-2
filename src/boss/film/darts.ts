import * as THREE from 'three'
import { filmFrameNow } from './cues'

export const BOLT = { colour: [2.4, 1.5, 0.45], thin: [1, 0.28, 0.28], tail: 90, gold: [1.7, 1.05, 0.32], spark: [1.5, 0.95, 0.3], still: 0.5, near: 4, same: 0.002 } as const

let hot: THREE.MeshBasicMaterial | null = null
const bolt = (): THREE.MeshBasicMaterial => (hot ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(BOLT.colour[0], BOLT.colour[1], BOLT.colour[2]), toneMapped: false }))

const gilded = new Map<THREE.Material, THREE.MeshBasicMaterial>()
function gild(mesh: THREE.Mesh, c: readonly number[]): void {
  const from = mesh.material as THREE.MeshBasicMaterial
  let to = gilded.get(from)
  if (!to) {
    to = from.clone()
    to.color.setRGB(from.color.r * c[0]!, from.color.g * c[1]!, from.color.b * c[2]!)
    gilded.set(from, to)
    gilded.set(to, to)
  }
  mesh.material = to
}

export function filmDart<T extends THREE.Object3D>(root: T, part: { pool: THREE.Object3D; tail: THREE.Mesh; body: THREE.Mesh; glint: THREE.Object3D }): T {
  const update = root.updateMatrixWorld.bind(root)
  const seen = { frame: Number.NEGATIVE_INFINITY, x: 0, y: 0, flies: false }
  root.updateMatrixWorld = (force?: boolean): void => {
    const frame = filmFrameNow()
    if (frame !== null) {
      if (frame !== seen.frame) {
        seen.flies = Math.abs(frame - seen.frame) <= BOLT.near && Math.hypot(root.position.x - seen.x, root.position.y - seen.y) > BOLT.still
        seen.frame = frame
        seen.x = root.position.x
        seen.y = root.position.y
      }
      part.body.material = bolt()
      part.body.scale.set(BOLT.thin[0], BOLT.thin[1], BOLT.thin[2])
      gild(part.tail, BOLT.gold)
      part.tail.scale.x = Math.min(part.tail.scale.x, BOLT.tail)
      part.glint.visible = false
      part.body.visible = seen.flies
      part.tail.visible = seen.flies
      part.pool.visible = seen.flies
    }
    update(force)
  }
  return root
}

export function filmSpark<T extends THREE.Object3D>(root: T, part: { star: THREE.Mesh; rest: THREE.Mesh[] }): T {
  const update = root.updateMatrixWorld.bind(root)
  const seen = { frame: Number.NEGATIVE_INFINITY, size: 0, held: false }
  root.updateMatrixWorld = (force?: boolean): void => {
    const frame = filmFrameNow()
    if (frame !== null) {
      if (frame !== seen.frame) {
        seen.held = Math.abs(frame - seen.frame) <= BOLT.near && Math.abs(part.star.scale.x - seen.size) < BOLT.same
        seen.frame = frame
        seen.size = part.star.scale.x
      }
      for (const o of [part.star, ...part.rest]) gild(o, BOLT.spark)
      if (seen.held) part.star.visible = false
      for (const o of part.rest) o.visible = !seen.held
    }
    update(force)
  }
  return root
}
