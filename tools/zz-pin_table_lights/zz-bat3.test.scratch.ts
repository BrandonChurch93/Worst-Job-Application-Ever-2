// SCRATCH, UNREAD: would replace no file; a probe laid as tests/zz-bat3.test.ts for one run and taken away again. On the take laid in the tree, for the frames round the second and third click: the boards' levels, the light kit's levels, the right Street bat's own shape and every lit shape of the light kit within four balls of the bat's pivot.
import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
test('bat3', async () => {
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const layout: any = await import('../src/table/layout')
  const bat = layout.table.flippers.find((x: any) => x.id === 'street.flipper.right')
  const rows: string[] = ['BAT ' + JSON.stringify(bat) + ' BALL ' + layout.BALL]
  for (const n of [462, 463, 464, 465, 466, 467, 468, 469, 470, 471, 472, 474]) {
    const out: any[] = []; parts.drawTable(n, out); const k = out.length; lights.all(out, n)
    const body = out.find((s: any) => s.id === 'flipper.street.flipper.right')
    const mine = out.filter((s: any) => String(s.part) === 'pinball-lights' && s.v && s.v[0] > 0.003)
    const near = mine.filter((s: any) => Math.hypot((s.x + (s.w ?? 0) / 2) / layout.BALL - bat.pivot[0], (s.y + (s.h ?? 0) / 2) / layout.BALL - bat.pivot[1]) < 4)
    rows.push(n + ' boards ' + lights.tableLevels(n).map((q: number) => q.toFixed(2)).join(' ') + ' L ' + JSON.stringify(lights.lightsAt ? Object.fromEntries(Object.entries(lights.lightsAt(n)).filter(([, v]) => typeof v === 'number').map(([a, v]) => [a, +(v as number).toFixed(2)])) : {}) + ' body ' + (body ? body.tone + ' ' + JSON.stringify(body.v ?? null) : 'none') + ' | ' + near.map((s: any) => s.id.replace('pinball-lights.', '') + ' ' + s.v[0].toFixed(3)).join(' ; '))
  }
  writeFileSync(process.env.BAT_OUT as string, rows.join('\n'))
})
