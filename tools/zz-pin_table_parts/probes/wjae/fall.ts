// Scratch probe (never wired): the leaf's fall onto him, frame by frame: the door's own figures and where it would lie on him.
import { houseDoor, leafOnHim, leafHim, leafLands } from '../kit/table-parts'
const from = Number(process.argv[2] ?? process.argv[3]), to = Number(process.argv[3] ?? process.argv[4]), step = Number(process.argv[4] ?? 1)
console.log('lands', leafLands())
for (let n = from; n <= to + 1e-6; n += step) {
  const d = houseDoor(n), o = leafOnHim(n), h = leafHim(n)
  console.log(n.toFixed(2), 'raise', d.raise.toFixed(4), 'lean', d.lean.toFixed(1), 'long', d.long.toFixed(1), 'tilt', d.tilt.toFixed(3), 'skew', d.skew.toFixed(3), '| on him: raise', o.raise.toFixed(4), 'lean', o.lean.toFixed(1), '| him', h.map((v) => v.toFixed(1)).join(' '))
}
