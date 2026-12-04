// SCRATCH, UNREAD (order 715): a probe; copy to tests/zz-sk.test.ts to run; remove after. It prints the struck Street slingshot's shapes and the kit's glow and light on the frames round slingCrack.
import { test } from 'vitest'
test('sk', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const t = clock.at('slingCrack')
  for (const n of [t - 1, t, t + 0.5, t + 1, t + 2]) {
    const out: any[] = []; parts.drawTable(n, out); lights.all(out, n)
    console.log('SK ' + n + ' ' + out.filter((s) => /sling/.test(s.id) && /right/.test(s.id) && (s.id.includes('street') || s.id.includes('blow'))).map((s) => s.id + ' [' + s.part + ' ' + s.kind + ' z ' + s.z0.toFixed(0) + '-' + s.z1.toFixed(0) + ' v ' + JSON.stringify((s.v ?? []).slice(0, 4).map((x: number) => +x.toFixed(3))) + ']').join(' | '))
    console.log('SKB ' + n + ' ' + out.filter((s) => /glow\.blow|pinball-lights\.blow/.test(s.id)).map((s) => s.id + ' x ' + s.x.toFixed(0) + ' y ' + s.y.toFixed(0) + ' w ' + s.w.toFixed(0) + ' h ' + s.h.toFixed(0) + ' z ' + s.z0.toFixed(0) + ' v0 ' + s.v[0].toFixed(2)).join(' | '))
  }
})
