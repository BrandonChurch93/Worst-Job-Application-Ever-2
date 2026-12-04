// Scratch probe (never wired): the pipe's bulge by the working kit and by a copy on the frames about the pipe's second turn.
import { at } from '../clock'
import * as now from '../kit/table-parts'
import * as head from './table-parts.head'
for (let n = at('pipeTurn2') - 1; n <= at('pipeTurn2') + 5; n++) console.log(n, JSON.stringify(now.pipeBulge(n)), '|', JSON.stringify(head.pipeBulge(n)), '|', JSON.stringify((now.partsAt(n) as any).pipe), JSON.stringify((head.partsAt(n) as any).pipe))
