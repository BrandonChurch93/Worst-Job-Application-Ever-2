// Scratch probe (never wired): a Corporate slingshot's kick frame by frame on the take that lies as take.json, and the shapes its stand-in is laid by.
import { at, has } from '../clock'
import { KICK, partsAt, tableShapes, wedgeKick } from '../kit/table-parts'
for (let k = 1; has(KICK.name + (k > 1 ? `.${k}` : '')); k++) {
  const name = KICK.name + (k > 1 ? `.${k}` : '')
  for (let n = at(name) - 1; n <= at(name) + 6; n++) {
    const list = tableShapes(partsAt(n))
    console.log(name, n, 'kick', JSON.stringify(wedgeKick(n)?.map((v) => +v.toFixed(3)) ?? null), '| stand-in shapes', list.filter((x) => x.part === KICK.part).length, '| old shapes', list.filter((x) => x.part === KICK.old).length)
  }
}
