import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { atOf } from '../src/scenes/fight/contract'
import { placesAt } from '../src/scenes/fight/kit/lens'
import { rows } from '../src/scenes/fight/s8-bars-046-055/lens'
it('pl', () => {
  const out: string[] = []
  for (const film of [12376, 12462, 12490, 12519, 12547, 12548, 12576, 12605, 12632]) { const a = atOf(film - 7004), p = placesAt(rows, a); out.push(`${film} he ${p.hero.map((v) => v.toFixed(0)).join(',')} machine ${p.machine.map((v) => v.toFixed(0)).join(',')}`) }
  writeFileSync('/tmp/k1/zz-pl.txt', out.join('\n') + '\n')
})
