import { test } from 'vitest'
import { ballAt } from '../src/scenes/pinball/kit/path'
import { doorTurn } from '../src/scenes/pinball/kit/table-parts'
import { table } from '../src/table/layout'
import { at } from '../src/scenes/pinball/clock'
test('door', () => {
  const door = table.holds.find((h) => h.id === 'corporate.revolving')!
  const o: string[] = []; let prevT = 0, prevD = 0
  for (let n = at('doorStrike') - 1; n <= at('doorThrow') + 2; n++) {
    const b = ballAt(n) as any
    const dx = b.x - door.c[0], dy = b.y - door.c[1]
    let th = Math.atan2(dy, dx) * 180 / Math.PI
    const d = doorTurn(n) * 180 / Math.PI
    while (th - prevT > 180) th -= 360; while (th - prevT < -180) th += 360
    o.push(`${n}: r ${Math.hypot(dx, dy).toFixed(2)} his ${th.toFixed(0)} (${(th - prevT).toFixed(0)}) door ${d.toFixed(0)} (${(d - prevD).toFixed(0)}) gap ${((((th - d) % 90) + 90) % 90).toFixed(1)} z ${(b.z ?? 0).toFixed(2)}`)
    prevT = th; prevD = d
  }
  console.log(o.join('\n'))
})
