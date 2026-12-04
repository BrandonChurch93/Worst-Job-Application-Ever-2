import { it } from 'vitest'
import { arrowHalts } from '../src/arena/wounds/arrow'
import { FIGHT_ON } from '../src/film-clock'
it('prints', () => {
  const l = arrowHalts()
  console.log(`RESTS lengths ${FIGHT_ON ? 'on' : 'off'}: ${l.length}`)
  l.forEach((a, i) => console.log(`REST ${i + 1}: (${a.x.toFixed(1)},${a.y.toFixed(1)}) from ${a.from} to ${a.to} gap ${a.gap}`))
})
