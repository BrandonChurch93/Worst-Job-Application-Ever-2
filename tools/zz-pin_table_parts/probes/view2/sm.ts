import { at, has } from '../clock'
import { WHIRL, doorSmear } from '../kit/table-parts'
const a = at('doorStrike')
const row: string[] = []
for (let n = a - 1; n <= a + 80; n++) row.push(`${n - a}:${(doorSmear(n) / WHIRL.full).toFixed(2)}`)
console.log(row.join(' '))
for (const k of ['doorTurn2', 'doorThrow', 'doorStill', 'shot1.4', 's02']) console.log(k, has(k) ? at(k) - a : '-')
