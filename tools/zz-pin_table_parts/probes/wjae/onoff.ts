import { at, has } from '../clock'
import { KIT_SWITCH, partsAt, tableShapes } from '../kit/table-parts'
const K = KIT_SWITCH as Record<string, boolean>
const out = at('out')
const name = (n: number): string => { let best = ''; let bn = -1; for (const x of ['in', 'slingCrack', 'houseMouth', 'houseSlam', 'houseThump.1', 'houseKick', 'steelOut', 'steelGone.1', 'steelGone.2', 'steelGone.3', 'topStrike', 'flipperOn']) if (has(x) && at(x) <= n && at(x) > bn) { bn = at(x); best = x } return `${best}+${n - bn}` }
for (const word of process.argv.slice(2)) {
  const keep = K[word]!
  const differ: number[] = []
  for (let n = 0; n <= out; n++) {
    K[word] = false
    const off = JSON.stringify(tableShapes(partsAt(n)))
    K[word] = true
    const on = JSON.stringify(tableShapes(partsAt(n)))
    if (on !== off) differ.push(n)
  }
  K[word] = keep
  console.log(word, 'frames that differ on against off:', differ.length, differ.length ? `first ${differ[0]} (${name(differ[0]!)}) last ${differ[differ.length - 1]} (${name(differ[differ.length - 1]!)})` : '', 'of', out + 1)
}
for (const x of ['houseMouth', 'houseSlam', 'houseThump.1', 'steelOut', 'steelGone.1', 'steelGone.2', 'steelGone.3']) if (has(x)) console.log(x, at(x))
