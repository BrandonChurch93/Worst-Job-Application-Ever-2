import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { HOLES, slamNear, slamRubble, rubbleOf, trench, trenchRubble, type Lump } from '../src/arena/wounds/plan'
it('prints', () => {
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  const out: string[] = []
  const add = (name: string, list: readonly Lump[]) => list.forEach((l, i) => out.push(`${name}#${i} ${l.x.toFixed(2)} ${l.y.toFixed(2)} ${l.size.toFixed(2)} ${Math.round(l.born)}`))
  if (foot >= 0) { add('slamNear', slamNear(foot)); add('slamRubble', slamRubble(foot)) }
  HOLES.forEach((o, n) => add(`rubble${n}${o.kind}`, rubbleOf(o, n)))
  add('trenchRubble', trenchRubble(trench()))
  writeFileSync(process.env.ZOUT!, out.join('\n') + '\n')
})
