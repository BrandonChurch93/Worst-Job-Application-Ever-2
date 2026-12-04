// Scratch probe (never wired): the pipe's swell frame by frame on the take that lies as take.json, and the shapes the stand-in part is laid by.
import { at } from '../clock'
import { partsAt, pipeBulge, tableShapes } from '../kit/table-parts'
for (let n = at('pipeTurn2') - 1; n <= at('out'); n++) {
  const list = tableShapes(partsAt(n))
  const mine = list.filter((x) => x.part === 'pinball-pipe')
  console.log(n, 'swell', JSON.stringify(pipeBulge(n)?.map((v) => +v.toFixed(3)) ?? null), '| shapes of the stand-in', mine.length, mine.filter((x) => x.kind === 'anchor').map((x) => x.id).join(' '), '| old loader shapes', list.filter((x) => x.part === 'loader').length)
}
