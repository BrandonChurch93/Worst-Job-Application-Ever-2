// Scratch probe (never pushed): the slab's lower edge against his glass's top, and the slab's seen height, through the cell's own lens, 960 by 540.
import * as THREE from 'three'
import { houseDoor } from '../kit/table-parts'
import { glassAt } from '../s03/hero'
import { lens } from '../s03/lens'
import { project, toWorld } from '../../../stage/camera'
import { BALL, floorZ, table } from '../../../table/layout'
import { DOOR, FIREHOUSE_DECK, MOUTH } from '../../../table/real/models/street/firehouse'
const H = table.models.find((m) => m.id === 'street.firehouse')!
const LEAF_Y = H.box[1] + H.box[3] - (FIREHOUSE_DECK.wall + DOOR.depth) / BALL
const x0 = H.bay?.[0] ?? H.box[0] + H.box[2] * 0.46, x1 = H.bay?.[1] ?? H.box[0] + H.box[2]
const half = ((x1 - x0) * BALL) / 2 - 0.6
const mid = ((x0 + x1) / 2) * BALL
const W = 960, Ht = 540
const world = (p: THREE.Vector3): [number, number, number] => toWorld(mid + p.x, LEAF_Y * BALL - p.y, floorZ(2) * BALL + p.z) as [number, number, number]
const from = Number(process.argv[2] ?? 387), to = Number(process.argv[3] ?? 412)
for (let n = from; n <= to; n++) {
  const pose = lens({ n } as never)!
  const g = glassAt(n)
  const c = project(pose, g.at as [number, number, number], W, Ht)
  const dist = Math.hypot(g.at[0] - pose.eye[0], g.at[1] - pose.eye[1], g.at[2] - pose.eye[2])
  const R = BALL / 2
  const r = (c.pxPerUnit * R) / Math.sqrt(1 - (R / dist) ** 2)
  const h = houseDoor(n)
  const foot = h.raise * DOOR.travel
  const inMouth = !(h.lean > DOOR.depth - 0.5)
  const drop = MOUTH.h - 0.5 - foot
  const long = inMouth ? Math.min(5 * DOOR.h, MOUTH.h - foot) : h.long > 0 ? h.long : Math.hypot(h.lean, drop)
  const rx = inMouth ? 0 : h.long > 0 ? -h.tilt : -Math.atan2(h.lean, drop)
  const m = new THREE.Matrix4().compose(new THREE.Vector3(0, -(inMouth ? Math.min(h.lean, DOOR.depth - 0.5) : h.lean), foot), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, h.skew, 0, 'XYZ')), new THREE.Vector3(1, 1, 1))
  // the slab's points in his middle's column of the picture (within 4 picture pixels of it)
  let low = -1e9, high = 1e9
  for (let i = 0; i <= 400; i++) for (const y of [-0.55, 2.5]) for (let k = 0; k <= 60; k++) {
    const q = project(pose, world(new THREE.Vector3(-half + (2 * half * i) / 400, y, -1.6 + ((long + 1.6) * k) / 60).applyMatrix4(m)), W, Ht)
    if (Math.abs(q.x - c.x) > 2) continue
    low = Math.max(low, q.y); high = Math.min(high, q.y)
  }
  // the stone head's lower front edge in the same column (hides what of the leaf lies above it while it is in its slot)
  let stone = 1e9
  for (let i = 0; i <= 400; i++) { const q = project(pose, world(new THREE.Vector3(-half + (2 * half * i) / 400, -(DOOR.depth + 3.4), MOUTH.h)), W, Ht); if (Math.abs(q.x - c.x) <= 2) stone = Math.min(stone, q.y) }
  const top = h.long > 0 || inMouth ? high : Math.max(high, stone)
  const down = Math.asin((pose.eye[2] - g.at[2]) / dist) * 180 / Math.PI
  if (process.argv[4]) console.error(JSON.stringify({ n, x: c.x, y: c.y, r, low, top }))
  console.log(n, h.long > 0 ? 'out ' : inMouth ? 'door' : 'slot', 'gap', (c.y - r - low).toFixed(1), 'seen height', (low - top).toFixed(1), '| glass top y', (c.y - r).toFixed(1), 'slab low y', low.toFixed(1), 'lens looks down', down.toFixed(0), 'scale', c.pxPerUnit.toFixed(2), '| slab low under the stone head', (low - stone).toFixed(1), 'his glass top under it', (c.y - r - stone).toFixed(1))
}
