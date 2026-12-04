import { roomLevel, tableLevels } from './src/scenes/pinball/kit/table-lights'
for (const n of [400, 412, 416, 417, 418, 419, 424]) console.log(n, JSON.stringify(tableLevels(n)).slice(0, 300), roomLevel(n))
