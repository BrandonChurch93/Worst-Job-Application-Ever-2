// Scratch probe (never wired): what the revolving door's stand-in carries on a frame (its numbers), on the take that lies as take.json.
import { partsAt, tableShapes, WHIRL } from '../kit/table-parts'
for (const n of [107, 108, 124, 124.25, 142, 142.5, 143, 530]) {
  const s = tableShapes(partsAt(n)).filter((x) => (x as { part?: string }).part === WHIRL.part || JSON.stringify(x).includes(WHIRL.part))
  console.log(n, s.length, s.map((x) => JSON.stringify((x as { v?: number[] }).v?.map((v) => +v.toFixed(2)))).join(' | ').slice(0, 300))
}
