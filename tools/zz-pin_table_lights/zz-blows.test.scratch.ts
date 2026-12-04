// SCRATCH, UNREAD: a probe, copied to tests/ under a name ending .test.ts for one run and removed. It prints the kit's sheet and light of each lit blow on the frame before the blow, the blow's own frame and the two after.
import { test } from 'vitest'
test('sc', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const at = clock.at
  const draw = (n: number): any[] => { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); return out }
  for (const name of ['slingCrack', 'slingHazard', 'sling1', 'slingWire', 'wallTop', 'loansBlow']) {
    if (!clock.has(name)) { console.log('SC ' + name + ' none'); continue }
    const t = at(name)
    for (const n of [Math.floor(t) - 1, Math.floor(t), Math.floor(t) + 1, Math.floor(t) + 2]) {
      const o = draw(n)
      console.log('SC ' + name + ' at ' + t + ' n ' + n + ': ' + o.filter((s) => /pinball-lights\.(glow\.blow|light\.blow|blow)/.test(s.id) || (/blow/.test(s.id) && s.part === 'pinball-lights')).map((s) => s.id + ' v0 ' + (s.v?.[0] ?? 0).toFixed(2)).join(' | '))
    }
  }
})
