// Scratch probe (never wired): the post's cap in flight by the kit's own numbers: frames to its landing, its highest rise, how far it goes across.
import take from '../take.json'
import { WEAR } from '../kit/table-parts'
import { DOOR } from '../../../table/real/models/corporate/revolving'
import { BALL } from '../../../table/layout'
const top = DOOR.foot + DOOR.tall + 1.3
const height = (x: number): number => WEAR.rise * ((1 - Math.exp(-WEAR.slow * x)) / WEAR.slow) * take.fps - (WEAR.fall * x * x) / 2
const low = -(top - 3.6)
let land = 0.1
while (land < 3 && height(land) > low) land += 1 / take.fps
let peak = 0
for (let x = 0; x < land; x += 1 / take.fps) peak = Math.max(peak, height(x))
const gone = ((1 - Math.exp(-WEAR.slow * land)) / WEAR.slow) * take.fps
console.log('fps', take.fps, 'ball', BALL, 'post top', top.toFixed(1), 'post radius', DOOR.post, 'tall', DOOR.tall, 'foot', DOOR.foot)
console.log('frames to landing', Math.round(land * take.fps), 'peak over the post', peak.toFixed(1), 'across', (Math.hypot(...WEAR.side) * gone).toFixed(1), 'pixels of the table')
