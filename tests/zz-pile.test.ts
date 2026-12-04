import { it } from 'vitest'
import { PAGE } from '../src/arena/layout'
import { HOLES, slamNear, slamRubble, rubbleOf, trench, trenchRubble, type Lump } from '../src/arena/wounds/plan'
it('prints', () => {
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  const all: { name: string; l: Lump }[] = []
  const add = (name: string, list: readonly Lump[]) => list.forEach((l, i) => all.push({ name: `${name}#${i}`, l }))
  if (foot >= 0) { add('slamNear', slamNear(foot)); add('slamRubble', slamRubble(foot)) }
  HOLES.forEach((o, n) => add(`rubble${n}${o.kind}`, rubbleOf(o, n)))
  add('trenchRubble', trenchRubble(trench()))
  const piles = new Map<string, { name: string; l: Lump }[]>()
  for (const a of all) { const k = `${Math.round((a.l.x + PAGE.w / 2) / 3)},${Math.round((PAGE.h / 2 - a.l.y) / 3)}`; piles.set(k, [...(piles.get(k) ?? []), a]) }
  let n = 0
  for (const [k, v] of piles) if (v.length >= 3) { n++; console.log(`PILE page (${Math.round(v[0]!.l.x + PAGE.w / 2)},${Math.round(PAGE.h / 2 - v[0]!.l.y)}) ${v.length} pieces: ${v.map((a) => `${a.name} ${a.l.size.toFixed(0)}px b${Math.round(a.l.born)}`).join(', ')}`.slice(0, 600)) }
  console.log('PILES', n, 'of', all.length, 'pieces')
})
