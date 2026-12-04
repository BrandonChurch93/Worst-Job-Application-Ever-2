import { it } from 'vitest'
import { at } from '/home/user/workspace/wjae/src/scenes/pinball/clock'
it('names', () => {
  const out: string[] = []
  for (const n of ['s03','shot3.1','houseSlam','houseThump.1','houseThump.2','houseOut','houseKick','loansBlow','shot3.2','slingHazard','wallTop','slowBegin','slowFull','try3Land','shot3.3','slowEnd','click1','s04','slingWire','wireOn','shot4.1','shot4.2','coilOut','shot4.3','bank.1','bank.2','signHit','lampsOut','out']) {
    let v: unknown
    try { v = at(n) } catch (e) { v = 'NOT ON THE CLOCK: ' + String((e as Error).message).slice(0, 80) }
    out.push(`${n} ${v}`)
  }
  console.log(out.join('\n'))
})
