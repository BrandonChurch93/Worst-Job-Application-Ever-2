// SCRATCH, UNREAD: a probe, copied to tests/ under a name ending .test.ts for one run and removed. It prints, for the frames round wallTop, his place
// and every lit shape of the light kit within eight balls of him: its id, place in balls, height in pixels, size and level.
import { test } from 'vitest'
test('wall', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const path: any = await import('../src/scenes/pinball/kit/path')
  const layout: any = await import('../src/table/layout')
  const B = layout.BALL
  const t = clock.at('wallTop')
  for (let n = t - 6; n <= t + 6; n++) {
    const out: any[] = []; parts.drawTable(n, out); const before = out.length; lights.all(out, n)
    const b = path.ballAt(n)
    const near = out.filter((s) => s.part === 'pinball-lights' && s.tone === 'light' && (s.v?.[0] ?? 0) > 0.01 && Math.hypot((s.x + s.w / 2) / B - b.x, (s.y + s.h / 2) / B - b.y) < 8)
    console.log('WALL n ' + n + (n === t ? ' wallTop' : '') + ' he ' + [b.x, b.y, b.z].map((q: number) => q.toFixed(2)).join(' ') + ' | ' + near.map((s) => s.id.replace('pinball-lights.', '') + ' at ' + ((s.x + s.w / 2) / B).toFixed(2) + ' ' + ((s.y + s.h / 2) / B).toFixed(2) + ' z ' + s.z0.toFixed(0) + '..' + s.z1.toFixed(0) + ' size ' + (s.w / B).toFixed(2) + 'x' + (s.h / B).toFixed(2) + ' v ' + s.v[0].toFixed(2)).join(' | '))
  }
})
