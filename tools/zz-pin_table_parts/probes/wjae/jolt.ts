import { joltAt } from '../s03/hero'
import { leafHim, houseDoor } from '../kit/table-parts'
let worst = 0
for (let n = 380; n <= 420; n += 0.25) { const j = joltAt(n), m = leafHim(n); worst = Math.max(worst, Math.abs(j[0] - m[0]), Math.abs(-j[1] - m[1]), Math.abs(j[2] - m[2])) }
console.log('leafHim against the cell joltAt, 380 to 420 by quarter frames: worst difference', worst)
for (let n = 386; n <= 417; n++) { const m = leafHim(n); const h = houseDoor(n); console.log(n, 'him fwd', m[1].toFixed(1), 'up', m[2].toFixed(1), '| foot', (h.raise * 114).toFixed(1), 'lean', h.lean.toFixed(1), 'long', h.long, 'tilt', ((h.tilt * 180) / Math.PI).toFixed(0), 'skew', h.skew.toFixed(3)) }
