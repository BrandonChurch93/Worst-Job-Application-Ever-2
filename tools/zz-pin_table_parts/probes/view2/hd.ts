import { houseDoor, leafGive, HOUSE } from '../kit/table-parts'
import { DOOR } from '../../../table/real/models/street/firehouse'
const o: string[] = []
for (let n = 386; n <= 418; n++) { const d = houseDoor(n); o.push(`${n}: raise ${d.raise.toFixed(3)} = ${(d.raise * DOOR.travel).toFixed(1)} pixels; give ${leafGive(n).toFixed(1)}; lean ${d.lean.toFixed(1)} skew ${d.skew.toFixed(3)}`) }
console.log(DOOR.travel, HOUSE.gives); console.log(o.join('\n'))
