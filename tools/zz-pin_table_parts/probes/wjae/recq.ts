// Scratch probe (never wired): one line a frame of the kit's record and draw list on the lay in take.json, to a file named in the first word.
import { writeFileSync } from 'node:fs'
import { FRAMES } from '../clock'
import { partsAt, tableShapes } from '../kit/table-parts'
const lines: string[] = []
for (let n = 0; n < FRAMES; n++) { const p = partsAt(n); lines.push(JSON.stringify([p, tableShapes(p)])) }
writeFileSync(process.argv[2]!, lines.join('\n'))
console.log('frames', FRAMES)
