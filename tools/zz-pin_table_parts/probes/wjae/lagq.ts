// Scratch probe (never wired): the door's turn a frame (degrees) and the marked wing's numbers about the catch named in the first word, on the lay in take.json.
import { at, has } from '../clock'
import { doorTurn, partsAt } from '../kit/table-parts'
const name = process.argv[2] ?? 'wingHangs'
if (!has(name)) console.log(name, 'not in the take')
else for (let n = at(name) - 1; n <= at(name) + 22; n++) console.log(n, 'door', ((doorTurn(n) * 180) / Math.PI).toFixed(1), 'step', (((doorTurn(n) - doorTurn(n - 1)) * 180) / Math.PI).toFixed(1), 'marks', JSON.stringify((partsAt(n).wear ?? []).map((v, i) => (i > 0 && i < 5 ? +((v * 180) / Math.PI).toFixed(1) : +v.toFixed(2)))))
