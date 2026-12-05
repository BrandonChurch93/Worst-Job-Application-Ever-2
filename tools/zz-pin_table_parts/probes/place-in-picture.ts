// Scratch probe (never wired): where a place of the table (balls) falls in the late lens's picture on a frame after a name.
import { at } from '../clock'
import { lateViewAt } from '../kit/lens/late'
import { take as standing } from '../kit/lens/take'
import { seen } from '../kit/lens/math'
const [name, plus, x, y, z] = [process.argv[2]!, Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5]), Number(process.argv[6])]
const n = at(name) + plus
const v = lateViewAt(standing, n)!
const q = seen(v, [x, y, z])
console.log(name, '+', plus, '(', n, '):', (q.x * 960).toFixed(0), (q.y * 540).toFixed(0), 'of 960 by 540; a ball there', (q.ball * 540).toFixed(0), 'pixels', q.ahead ? '' : 'BEHIND THE LENS')
