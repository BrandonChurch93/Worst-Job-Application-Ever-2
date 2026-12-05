// Scratch probe (never wired): what differs between the working kit and a copy beside this file on the frames given by a name and a reach.
import { at } from '../clock'
import * as now from '../kit/table-parts'
import * as head from './table-parts.head'
const from = Math.floor(at(process.argv[2] ?? 'doorHit.1')) + Number(process.argv[3] ?? 0)
for (let n = from; n < from + Number(process.argv[4] ?? 4); n++) {
  const a = now.partsAt(n) as unknown as Record<string, unknown>
  const b = head.partsAt(n) as unknown as Record<string, unknown>
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) console.log(n, k, JSON.stringify(a[k])?.slice(0, 200), '|', JSON.stringify(b[k])?.slice(0, 200))
}
