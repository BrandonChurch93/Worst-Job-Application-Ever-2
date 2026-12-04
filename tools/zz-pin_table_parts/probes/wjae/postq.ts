// Scratch probe (never wired): his place from the revolving door's post on named frames of the lay in take.json, and the bearing from the post to him.
import { partsAt } from '../kit/table-parts'
for (const n of [592, 605, 610, 627, 650, 668, 684, 704, 708, 724, 730]) { const s = partsAt(n) as any; const [x, y] = s.ball; console.log(n, x.toFixed(2), y.toFixed(2), 'bearing', (Math.atan2(y, x) * 180 / Math.PI).toFixed(0)) }
