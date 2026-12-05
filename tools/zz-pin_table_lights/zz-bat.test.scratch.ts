// SCRATCH, UNREAD: a probe; copy to tests/zz-bat.test.ts to run; remove after. On the take laid in the tree it prints, by frame, the light kit's shapes whose id holds the word flipper: which bat a click lights.
import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
test('bat', async () => {
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const rows: string[] = []
  for (const n of [420, 422, 423, 424, 426, 428, 430, 434, 435, 466, 467, 468, 470, 471, 472, 476, 482, 483]) { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); rows.push(n + ' ' + out.filter((s) => String(s.part) === 'pinball-lights' ? /flipper/.test(s.id) : false).map((s) => s.id + ' ' + (s.v ?? []).slice(0, 1).map((q: number) => q.toFixed(3)) + ' x' + Math.round(s.x) + ' y' + Math.round(s.y)).join(' | ')) }
  writeFileSync(process.env.BAT_OUT as string, rows.join('\n'))
})
