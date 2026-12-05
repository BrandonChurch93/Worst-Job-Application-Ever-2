// SCRATCH, UNREAD: would replace no file; a probe laid as tests/zz-globe2.test.ts for one run and taken away again. Where he is beside the two globe posts at HQ's doors round the jar's blows of the door's take.
import { test } from 'vitest'
test('globe', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const path: any = await import('../src/scenes/pinball/kit/path')
  const layout: any = await import('../src/table/layout')
  const posts = layout.table.posts.filter((p: any) => p.lamp)
  console.log('POSTS', JSON.stringify(posts))
  for (const name of ['jarKick', 'jarCorner', 'jarPane']) console.log('NAME', name, clock.has(name) ? clock.at(name) : 'none')
  for (let n = 612; n <= 628; n += 1) { const b = path.ballAt(n); console.log('N', n, b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), posts.map((p: any) => p.id.split('.').pop() + ' ' + Math.hypot(b.x + 0.5 - p.c[0], b.y + 0.5 - p.c[1]).toFixed(2) + '|' + Math.hypot(b.x - p.c[0], b.y - p.c[1]).toFixed(2)).join('  ')) }
})
