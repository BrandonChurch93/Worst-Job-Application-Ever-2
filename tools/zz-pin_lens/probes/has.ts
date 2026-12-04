import { has, at } from '/home/user/workspace/wjae/src/scenes/pinball/clock'
import { NAMES } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/take'
const o: string[] = []
for (const [k, v] of Object.entries(NAMES)) o.push(`${k}=${v}:${has(v) ? at(v) : 'GONE'}`)
console.log(o.join(' | '))
for (const v of ['shot5.1', 'rampOn', 'rampThrow', 'arcTop', 'burstStreet', 'coilOut', 'coilIn', 'shot4.2', 'shot4.3', 'slingHazard', 'wallTop', 'slowFull', 'slingWire', 'try3Land', 'houseLeaf', 'leafLand']) o.length = 0, console.log(v, has(v) ? at(v) : 'GONE')
