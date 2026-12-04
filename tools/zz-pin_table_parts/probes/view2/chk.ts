import { partsAt, CLEAR } from '../kit/table-parts'
import { DOOR as OLD_DOOR } from '../../../table/real/models/corporate/revolving'
import { at } from '../clock'
const a = at('doorStrike'), b = at('doorThrow')
console.log('doorStrike', a, 'doorThrow', b, 'rest', OLD_DOOR.rest, CLEAR.over)
for (let n = a; n <= b; n += 3) { const s = partsAt(n) as any; const [bx, by] = s.ball; const d = Math.hypot(bx, by); const out: string[] = []
  for (let k = 0; k < 4; k++) { const w = OLD_DOOR.rest - s.door + k * Math.PI / 2; let near = 9; for (const r of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) near = Math.min(near, Math.hypot(r * Math.cos(w) - bx, -r * Math.sin(w) - by)); out.push(near.toFixed(2)) }
  console.log(n, 'd', d.toFixed(2), 'wings pass', out.join(' ')) }
