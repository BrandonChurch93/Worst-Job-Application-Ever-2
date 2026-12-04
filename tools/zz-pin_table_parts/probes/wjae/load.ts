// Scratch probe (never wired): does the parts kit load on the take that lies as take.json, and does the table draw on every sixth frame to out.
import { at, has } from '../clock'
import { partsAt, tableShapes } from '../kit/table-parts'
const out = at('out')
let made = 0
for (let n = 0; n <= out; n += Number(process.argv[2] ?? 6)) { tableShapes(partsAt(n)); made++ }
console.log('loaded; out', out, 'frames laid', made, 'doorSling', has('doorSling') ? at('doorSling') : 'none', 'doorTorn', has('doorTorn'))
