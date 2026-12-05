// SCRATCH, UNREAD: a probe; copy to tests/zz-m23.test.ts to run; remove after. On the take laid in the tree it prints, by frame, the light kit's
// blow lights and plate glows in the dark and the catch's flash (pool and glass) round the first catches.
import { test } from 'vitest'
test('m23', async () => {
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const clock: any = await import('../src/scenes/pinball/clock')
  const row = (n: number) => { const out: any[] = []; parts.drawTable(n, out); const k = out.length; lights.all(out, n); return out.slice(k) }
  for (let n = clock.at('lampsOut'); n <= clock.at('burstStreet') + 2; n++) console.log('M23 dark n ' + n + ' ' + row(n).filter((s: any) => /\.blow\./.test(s.id)).map((s: any) => s.id.replace('pinball-lights.', '') + '=' + s.v[0].toFixed(2) + '@' + Math.round(s.x) + ',' + Math.round(s.y)).join(' '))
  const names = clock.NAMES.filter((x: any) => x.name.startsWith('doorCatch'))
  for (const c of names) for (const d of [-1, 0, 1, 3, 6, 7]) { const n = c.frame + d; console.log('M23 ' + c.name + (d < 0 ? ' less 1' : ' + ' + d) + ' n ' + n + ' ' + row(n).filter((s: any) => /flash/.test(s.id)).map((s: any) => s.id.replace('pinball-lights.', '') + '=' + s.v[0].toFixed(2) + ' z ' + s.z0.toFixed(0)).join(' ')) }
})
