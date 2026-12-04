// Scratch probe (never wired): the firehouse's leaf frame by frame over the hammer (the take that lies as take.json): its raise, lean, skew and
// rattle beside his place before the slot and the raise at which it lies on him.
import { at, has } from '../clock'
import { houseDoor, leafOnHim, leafLands } from '../kit/table-parts'
import { ballAt } from '../kit/path'
const a = at('houseSlam') - 3, b = at('houseKick') + 4
console.log('names', ['houseSlam', 'houseLeaf', 'houseThump.1', 'houseThump.2', 'houseThump.3', 'houseOut', 'houseKick'].map((k) => `${k} ${has(k) ? at(k) : '-'}`).join(', '), 'leaf lands', leafLands())
for (let n = a; n <= b; n++) {
  const d = houseDoor(n), o = leafOnHim(n), q = ballAt(n)
  console.log(n, 'raise', d.raise.toFixed(3), 'on him', o.raise.toFixed(3), 'lean', d.lean.toFixed(1), 'skew', d.skew.toFixed(3), 'rattle', d.rattle.toFixed(2), 'long', d.long.toFixed(0), '| he', q.x.toFixed(2), q.y.toFixed(3))
}
