// SCRATCH, UNREAD: a probe; copy to tests/zz-door2.test.ts to run; remove after. On the take laid in the tree it prints, from two frames before
// hqStrike to two after pipeIn, the three boards' levels and the first number of each of the light kit's shapes at the door (gold, door, flash,
// window, pane, core, down, flipper), with the frames the flood and the floors rise on and the names asked and not found.
import { test } from 'vitest'
test('door2', async () => {
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const clock: any = await import('../src/scenes/pinball/clock')
  const names = new Map<number, string[]>()
  for (const x of clock.NAMES) names.set(x.frame, [...(names.get(x.frame) ?? []), x.name])
  let last = ''
  for (let n = clock.at('hqStrike') - 2; n <= Math.min(clock.at('out') - 1, clock.at('pipeIn') + 2); n++) {
    const out: any[] = []; parts.drawTable(n, out); const k = out.length; lights.all(out, n)
    const mine = out.slice(k).filter((s: any) => s.part === 'pinball-lights')
    const sum = new Map<string, { c: number; m: number }>()
    for (const s of mine) { const id = s.id.replace('pinball-lights.', '').replace(/\.\d+$/, ''); const r = sum.get(id) ?? { c: 0, m: 0 }; r.c++; r.m = Math.max(r.m, s.v?.[0] ?? 0); sum.set(id, r) }
    const line = 'boards ' + lights.tableLevels(n).map((q: number) => q.toFixed(2)).join(' ') + ' | ' + [...sum].map(([id, r]) => id + (r.c > 1 ? 'x' + r.c : '') + '=' + r.m.toFixed(2)).join(' ')
    if (line !== last || names.has(n)) console.log('DOOR2 n ' + n + ' ' + (names.get(n) ?? []).join(',') + ' ' + line)
    last = line
  }
  console.log('DOOR2 flood ' + JSON.stringify(lights.floodFrames()) + ' floors ' + JSON.stringify(lights.floorFrames()) + ' missing ' + JSON.stringify(lights.MISSING))
})
