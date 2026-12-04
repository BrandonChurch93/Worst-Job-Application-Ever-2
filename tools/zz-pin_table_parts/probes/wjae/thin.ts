// Scratch probe (never wired): on named frames of the take that lies as take.json, his place from the revolving door's post (balls) and how near
// each of the four wings passes his middle (balls), by the angles the kit turns the door to.
import { partsAt, tableShapes, THIN, wingThin } from '../kit/table-parts'
const QUARTER = Math.PI / 2
for (const n of [592, 604, 605, 608, 626, 627, 650, 668, 684, 704, 724]) {
  const s = partsAt(n) as any
  const [bx, by] = s.ball as [number, number]
  const out: string[] = []
  for (let k = 0; k < 4; k++) {
    let least = 99
    for (let r = 0.05; r <= 1.0; r += 0.05) for (const sign of [1]) { const a = sign * (s.door) + k * QUARTER; least = Math.min(least, Math.hypot(r * Math.cos(a) - bx, r * Math.sin(a) - by)) }
    out.push(least.toFixed(2))
  }
  console.log(n, 'he', bx.toFixed(2), by.toFixed(2), 'from post', Math.hypot(bx, by).toFixed(2), '| thin', wingThin(n), '| smear', s.smear.toFixed(3), '| wings near', out.join(' '))
}
