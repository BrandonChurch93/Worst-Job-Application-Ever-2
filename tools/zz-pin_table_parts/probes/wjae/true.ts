// Scratch probe (never pushed): the leaf as the poser turns it (three's own turning), its corners against his glass and the stone.
import * as THREE from 'three'
import { houseDoor, leafHim, HOUSE } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { BALL, table } from '../../../table/layout'
import { DOOR, FIREHOUSE_DECK, MOUTH } from '../../../table/real/models/street/firehouse'
const H = table.models.find((m) => m.id === 'street.firehouse')!
const LEAF_Y = H.box[1] + H.box[3] - (FIREHOUSE_DECK.wall + DOOR.depth) / BALL
const x0 = H.bay?.[0] ?? H.box[0] + H.box[2] * 0.46, x1 = H.bay?.[1] ?? H.box[0] + H.box[2]
const half = ((x1 - x0) * BALL) / 2 - 0.6
const mid = (x0 + x1) / 2
const from = Number(process.argv[2] ?? 386), to = Number(process.argv[3] ?? 418)
for (let n = from; n <= to; n++) {
  const h = houseDoor(n)
  const b = ballAt(n)
  const j = leafHim(n)
  const give = j[2]
  const c = new THREE.Vector3((b.x - mid) * BALL + j[0], -(b.y - LEAF_Y) * BALL - j[1], BALL / 2 + give) // x across, y back (minus: forward), z up
  const foot = h.raise * DOOR.travel
  if (!(h.lean > DOOR.depth - 0.5)) { console.log(n, 'in the mouth, raise', h.raise.toFixed(3), 'lean', h.lean.toFixed(1)); continue }
  const drop = MOUTH.h - 0.5 - foot
  const long = h.long > 0 ? h.long : Math.hypot(h.lean, drop)
  const rx = h.long > 0 ? -h.tilt : -Math.atan2(h.lean, drop)
  const m = new THREE.Matrix4().compose(new THREE.Vector3(0, -h.lean, foot), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, h.skew, 0, 'XYZ')), new THREE.Vector3(1, 1, 1))
  // sample the leaf's box: across -half..half, depth -0.55..2.5, along -1.6..long
  let least = 1e9, top = -1e9, stone = 1e9, low = 1e9
  for (let i = 0; i <= 40; i++) for (const y of [-0.55, 2.5]) for (let k = 0; k <= 40; k++) {
    const p = new THREE.Vector3(-half + (2 * half * i) / 40, y, -1.6 + ((long + 1.6) * k) / 40).applyMatrix4(m)
    least = Math.min(least, p.distanceTo(c))
    top = Math.max(top, p.z)
    low = Math.min(low, p.z)
    // forward of the slot's line: -p.y. The stone: over the mouth's top, the frame's face 8.5 + 3.4, the bead 8.5 + 4.6 (to 2.6 over the top), the keystone 8.5 + 5.6 (middle 14 wide, from 1.5 under the top to 13.5 over)
    const fwd = -p.y
    if (p.z > MOUTH.h) stone = Math.min(stone, fwd - (DOOR.depth + 3.4))
    if (p.z > MOUTH.h && p.z < MOUTH.h + 2.6) stone = Math.min(stone, fwd - (DOOR.depth + 4.6))
    if (p.z > MOUTH.h - 1.5 && p.z < MOUTH.h + 13.5 && Math.abs(p.x) < 7) stone = Math.min(stone, fwd - (DOOR.depth + 5.6))
  }
  console.log(n, 'give', give.toFixed(1), 'foot', foot.toFixed(1), 'long', long.toFixed(1), 'tilt from level', (90 + (rx * 180) / Math.PI).toFixed(0), 'skew', h.skew.toFixed(3), 'least', (least / BALL).toFixed(3), 'top over mouth', (top - MOUTH.h).toFixed(1), 'before the stone', stone > 1e8 ? '-' : stone.toFixed(2), 'him x', c.x.toFixed(1), 'gives', HOUSE.gives)
}
