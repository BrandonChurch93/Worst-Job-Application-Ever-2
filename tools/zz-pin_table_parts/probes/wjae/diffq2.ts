// Scratch probe (never wired): which of the table's shapes differ between the working kit and a copy beside this file, from a name on.
import { at } from '../clock'
import * as now from '../kit/table-parts'
import * as head from './table-parts.head'
const from = Math.floor(at('rampThrow'))
for (let n = from; n < from + 4; n++) {
  const a = now.tableShapes(now.partsAt(n)) as unknown as { id: string }[]
  const b = head.tableShapes(head.partsAt(n)) as unknown as { id: string }[]
  const bm = new Map(b.map((x) => [x.id, JSON.stringify(x)]))
  for (const x of a) if (bm.get(x.id) !== JSON.stringify(x)) console.log(n, x.id, JSON.stringify(x).slice(0, 260), '|', bm.get(x.id)?.slice(0, 260))
  if (JSON.stringify(now.houseDoor(n)) !== JSON.stringify(head.houseDoor(n))) console.log(n, 'houseDoor')
  if (JSON.stringify(now.leafGive(n)) !== JSON.stringify(head.leafGive(n))) console.log(n, 'leafGive')
}
