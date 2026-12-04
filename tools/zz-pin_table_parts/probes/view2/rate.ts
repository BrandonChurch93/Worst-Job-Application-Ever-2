import { at } from '../clock'
import { doorRate, doorSmear, doorTurn, WHIRL } from '../kit/table-parts'
const o: string[] = []
for (let n = at('doorStrike'); n <= at('doorThrow') + 4; n += 3) o.push(`${n - at('doorStrike')}:${(doorRate(n) / (2 * Math.PI)).toFixed(2)}/${(doorSmear(n) / WHIRL.full).toFixed(2)}/${(doorTurn(n) / (2 * Math.PI)).toFixed(2)}`)
console.log('frames after doorStrike : turns a second / sweep share / turns so far'); console.log(o.join('  '))
