// SCRATCH, UNREAD: would replace no file; a probe laid as tests/zz-globe3.test.ts for one run and taken away again. HQ's box and where he is beside the two globe posts at HQ's doors on the frames before the gold strike of the door's take.
import { test } from 'vitest'
test('globe', async () => {
  const path: any = await import('../src/scenes/pinball/kit/path')
  const layout: any = await import('../src/table/layout')
  const posts = layout.table.posts.filter((p: any) => p.lamp)
  const hq = layout.table.models.find((x: any) => x.id === 'corporate.hq')
  console.log('HQ', JSON.stringify(hq), 'BALL', layout.BALL)
  for (let n = 680; n <= 694; n += 1) { const b = path.ballAt(n); console.log('N', n, b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), posts.map((p: any) => p.id.split('.').pop() + ' ' + Math.hypot(b.x - p.c[0], b.y - p.c[1]).toFixed(2)).join('  ')) }
})
