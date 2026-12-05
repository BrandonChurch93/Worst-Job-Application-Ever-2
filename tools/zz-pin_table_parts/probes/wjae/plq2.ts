// Scratch probe (never wired): the drop plates the kit says are down, from two frames before the first to four after the last change, on the lay in take.json.
import { at } from '../clock'
import { partsAt, tableShapes } from '../kit/table-parts'
let last = ''
for (let n = 0; n <= at('out'); n++) {
  const s = partsAt(n)
  const now = JSON.stringify(s.down ?? [])
  if (now !== last) { console.log(n, now, tableShapes(s).filter((x) => x.id.startsWith('target.corporate.boardroom')).map((x) => (x.v ?? []).map((v) => +v.toFixed(2)).join('/')).join(' ')); last = now }
}
