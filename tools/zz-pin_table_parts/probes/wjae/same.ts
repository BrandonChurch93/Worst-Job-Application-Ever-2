// Scratch probe (never wired): the working kit against the pushed head's kit (a copy beside this file), switches as committed: the firehouse's
// leaf and the whole table's list on every frame of the take that lies as take.json.
import { at } from '../clock'
import * as now from '../kit/table-parts'
import * as head from './table-parts.head'
let bad = 0
for (let n = 0; n <= at('out'); n++) {
  const a = JSON.stringify([now.houseDoor(n), now.leafGive(n), now.tableShapes(now.partsAt(n))])
  const b = JSON.stringify([head.houseDoor(n), head.leafGive(n), head.tableShapes(head.partsAt(n))])
  if (a !== b && bad++ < 4) console.log('differs on', n)
}
console.log('frames 0 to', at('out'), 'that differ:', bad)
