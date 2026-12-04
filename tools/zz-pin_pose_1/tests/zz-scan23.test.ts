import { test } from 'vitest'
import { lens as l4 } from '../src/scenes/pinball/s04/lens'
import { lens as l5 } from '../src/scenes/pinball/s05/lens'
import { atOf } from '../src/scenes/pinball/contract'
import { at } from '../src/scenes/pinball/clock'
test('scan', () => {
  const b = (nm: string) => { try { return at(nm) } catch { return 'none' } }
  console.log('s23 clock', ['s04', 'shot4.1', 'shot4.5', 'click3', 's05', 'shot5.2', 'shot5.6', 'out'].map((x) => x + ' ' + b(x)).join(', '))
  const bad: string[] = []
  for (let n = at('s04'); n < at('out'); n += 0.5) { try { const p = (n < at('s05') ? l4 : l5)(atOf(n)); if (!p) bad.push(n + ' null') } catch (e: any) { bad.push(n + ' ' + e.message) } }
  console.log('s23 bad', bad.length, bad.slice(0, 4))
})
