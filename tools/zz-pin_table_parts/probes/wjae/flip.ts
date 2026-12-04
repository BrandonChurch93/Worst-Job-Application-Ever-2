// Scratch probe (never wired): the layout's flippers by index and id, and the degrees of the right Corporate flipper about the save's names.
import { at, has } from '../clock'
import { flipperDeg } from '../kit/table-parts'
import { table } from '../../../table/layout'
console.log(table.flippers.map((f) => `${f.index} ${f.id}`).join(' | '))
const f = table.flippers.find((x) => x.id === 'corporate.flipper.right')!
if (has('flipperWake')) for (let n = at('flipperWake') - 3; n <= at('flipperDead') + 9; n++) console.log(n, flipperDeg(f.index, n).toFixed(1))
