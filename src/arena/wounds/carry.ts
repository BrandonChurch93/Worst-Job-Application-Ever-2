// Where a piece thrown from one slab of the floor to another is, in the arena's frame (x = page x - 960, y = 540 - page y, z up, page px): it leaves the slab it lay on where that slab has
// carried it and comes down on the slab it lands on where that one has, passing from the one to the other evenly along its way. The slabs' poses are the arena helper's (slabMatrix).
import * as THREE from 'three'
import { slabMatrix } from '../lava/slabs'
import { lumpAt, type Lump } from './plan'

const a = new THREE.Vector3(), b = new THREE.Vector3(), m = new THREE.Matrix4()

// (`kept`: a slab's pose at a frame is the same for every piece asked about; one who asks about many pieces on the same frames hands in a map and each pose is worked out once.
// MEASURED 4:20 AM MT, December 2: the search for the three steered plates asked for the same poses many thousand times and took three quarters of the 14 s the wounds took to make.)
export type Poses = Map<number, THREE.Matrix4>
function pose(slab: number, f: number, kept?: Poses): THREE.Matrix4 {
  if (!kept) return slabMatrix(slab, f, m)
  const key = slab * 1e6 + f
  let at = kept.get(key)
  if (!at) { at = slabMatrix(slab, f, new THREE.Matrix4()); kept.set(key, at) }
  return at
}
export function carriedAt(l: Lump, f: number, kept?: Poses): { x: number; y: number; z: number } | null {
  const age = (f - l.born) / 60, p = lumpAt(l, age)
  if (!p.shown) return null
  b.set(p.x, p.y, p.z).applyMatrix4(pose(l.slab, f, kept))
  const k = Math.min(1, age / l.air)
  if (l.slab0 === undefined || l.slab0 === l.slab || k >= 1) return { x: b.x, y: b.y, z: b.z }
  a.set(p.x, p.y, p.z).applyMatrix4(pose(l.slab0, f, kept))
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k }
}
