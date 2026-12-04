// Scratch probe (never wired): the firehouse's eject plate frame by frame on the take that lies as take.json: where its face stands (pixels inside
// the wall line), his far rim there, the gap between them, and the leaf's foot over the floor beside the plate's top.
import { at } from '../clock'
import { ballAt } from '../kit/path'
import { EJECT, houseDoor, houseEject } from '../kit/table-parts'
import { BALL, table } from '../../../table/layout'
import { DOOR } from '../../../table/real/models/street/firehouse'
const m = table.models.find((x) => x.id === 'street.firehouse')!
const front = m.box[1] + m.box[3]
let worst = 99
for (let n = at(EJECT.in) - 5; n <= at(EJECT.out) + 14; n++) {
  const f = houseEject(n)
  const b = ballAt(n)
  const rim = (front - (b.y - 0.5)) * BALL
  const foot = houseDoor(n).raise * DOOR.travel
  const slot = 11.5
  const before = Math.abs(b.x - 5.05) < EJECT.half / BALL + 0.5
  if (f !== undefined && before) worst = Math.min(worst, f - rim)
  console.log(n, 'plate', f === undefined ? 'not drawn' : f.toFixed(1), '| his far rim', rim.toFixed(1), before ? 'before the plate' : 'beside it', '| face off his glass', f === undefined ? '-' : (f - rim).toFixed(1), '| leaf foot', foot.toFixed(0), f !== undefined && foot < EJECT.high + 2 && f < slot + 2 ? "LEAF ON THE PLATE" : "")
}
console.log('least gap of face and glass while he is before it', worst.toFixed(2))
