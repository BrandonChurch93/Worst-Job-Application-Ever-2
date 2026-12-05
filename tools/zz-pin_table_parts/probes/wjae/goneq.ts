// Scratch probe (never wired): the door's wings about the name the wing goes on (seconds since each went, the turn each went on), on the lay in take.json.
import { at, has } from '../clock'
import { partsAt } from '../kit/table-parts'
if (!has('wingGone')) console.log('wingGone not in the take')
else for (const d of [-1, 0, 1, 12]) console.log(at('wingGone') + d, JSON.stringify((partsAt(at('wingGone') + d).wings ?? []).map((v) => +v.toFixed(3))))
