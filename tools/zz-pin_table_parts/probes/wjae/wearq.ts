// Scratch probe (never wired): the door's marks as the kit gives them from the first mark's blow to the scene's end, on the lay in take.json.
import { at, has } from '../clock'
import { WEAR, doorWear } from '../kit/table-parts'
const first = [WEAR.bent, WEAR.hangs, WEAR.cap].filter((x) => has(x)).map((x) => Math.floor(at(x)))
if (first.length === 0) console.log('this lay names no mark')
else for (let n = Math.min(...first) - 1; n <= at('out'); n++) { const w = doorWear(n); console.log(n, w ? w.map((v) => +v.toFixed(3)).join(' ') : '-') }
