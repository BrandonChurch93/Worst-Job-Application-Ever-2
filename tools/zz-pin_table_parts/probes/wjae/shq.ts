// Scratch probe (never wired): the beach's record and the plates that are down, wherever either changes, on the lay in take.json.
import { at } from '../clock'
import { partsAt } from '../kit/table-parts'
let last = ''
for (let n = 0; n <= at('out'); n++) {
  const s = partsAt(n)
  const b = s.beach ?? []
  const now = JSON.stringify([b.length, b[0]! >= 0, s.down ?? []])
  if (now !== last) { console.log(n, 'beach', JSON.stringify(b.map((v) => +v.toFixed(3))), 'plates down', JSON.stringify(s.down ?? [])); last = now }
}
