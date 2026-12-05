// SCRATCH, UNREAD: a probe; copy to tests/zz-held.test.ts to run; remove after. It prints the three boards' levels, his own light and the ramp's
// light by frame from the frame before click2, with the table's own shapes in the list first.
import { test } from 'vitest'
test('held', async () => {
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const clock: any = await import('../src/scenes/pinball/clock')
  const c2 = clock.at('click2'), ball = parts.BALL ?? 1
  for (let n = c2 - 1; n <= c2 + Number(process.env.HELD_N ?? 14); n++) {
    const out: any[] = []; parts.drawTable(n, out); lights.all(out, n)
    const h = out.find((s) => s.id.endsWith('lights.him')), r = out.find((s) => s.id.endsWith('lights.ramp')), l = lights.tableLevels(n)
    console.log('HELD n ' + n + ' click2+' + (n - c2) + ' boards ' + l.map((q: number) => q.toFixed(2)).join(' ') + ' him ' + (h ? h.v[0].toFixed(2) + ' reach ' + h.v[4].toFixed(0) : 'none') + ' ramp ' + (r ? r.v[0].toFixed(1) : 'none') + ' ball ' + ball)
  }
})
