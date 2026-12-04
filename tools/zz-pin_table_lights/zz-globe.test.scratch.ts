// SCRATCH, UNREAD: a probe, copied to tests/ under a name ending .test.ts for one run and removed. It prints what the kit lays at the right globe from two frames before globeKnock to twelve after, and counts throws and values that are no numbers over the whole take.
import { test } from 'vitest'
test('gk', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const at = clock.at
  const draw = (n: number): any[] => { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); return out }
  const g = at('globeKnock')
  console.log('GK names', g, at('flipperThud'), at('flipperDead'), at('drainIn'))
  for (const n of [g - 2, g - 1, g, g + 1, g + 2, g + 3, g + 4, g + 5, g + 6, g + 8, g + 10, g + 12]) {
    const o = draw(n)
    console.log('GK ' + n + ' ' + o.filter((s) => /globe/.test(s.id)).map((s) => s.id + ' ' + s.part + ' ' + s.kind + ' v ' + JSON.stringify((s.v ?? []).map((x: number) => +x.toFixed(3)))).join(' | ') + ' banks ' + lights.lightsAt(n).banks.map((v: number) => v.toFixed(2)).join(' '))
  }
  let bad = 0, thr = 0
  for (let n = 0; n < at('out'); n += 0.125) { try { for (const it of draw(n)) for (const k of it.v ?? []) if (typeof k === 'number' && !Number.isFinite(k)) bad++ } catch (e) { thr++ } }
  console.log('GKALL not numbers', bad, 'threw', thr, 'missing', JSON.stringify(lights.MISSING))
})
