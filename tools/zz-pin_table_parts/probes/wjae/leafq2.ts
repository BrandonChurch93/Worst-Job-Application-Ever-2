// Scratch probe (never wired): the firehouse leaf's record on every frame from a little before the first thump to the kick, as the kit gives
// it on the lay that is in take.json. Read by the take's names only.
import { at, has } from '../clock'
import { partsAt } from '../kit/table-parts'
if (!has('houseThump.1') || !has('houseKick')) console.log('this lay has no thumps')
else for (let n = Math.floor(at('houseThump.1')) - 2; n <= Math.floor(at('houseKick')); n++) { const s = partsAt(n) as any; console.log(n, JSON.stringify(s.house)) }
