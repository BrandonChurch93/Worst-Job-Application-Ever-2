import { take, at, has } from '../take'
import { ballAt } from '../kit/path'
for (let n = 655; n <= 690; n++) { const p = ballAt(n) as any; console.log(n, JSON.stringify(p).slice(0, 120)) }
