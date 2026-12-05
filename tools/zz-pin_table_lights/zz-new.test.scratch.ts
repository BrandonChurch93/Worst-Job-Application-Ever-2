// SCRATCH, UNREAD: a probe; copy to tests/zz-new.test.ts to run; remove after. On the take laid in the tree it prints the names the light kit asked
// for and did not find, the three boards' levels and his white light round click2, and whether any number in the draw list is not finite.
import { test } from 'vitest'
test('new', async () => {
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const clock: any = await import('../src/scenes/pinball/clock')
  let bad = 0
  const ids = new Map<string, number[]>()
  for (let n = 0; n < clock.at('out'); n++) {
    const out: any[] = []; parts.drawTable(n, out); const before = out.length; lights.all(out, n)
    if (out.some((s) => [s.x, s.y, s.z0, s.z1, ...(s.v ?? [])].some((q: number) => typeof q === 'number' && !Number.isFinite(q)))) bad++
    for (const s of out.slice(before)) { const k = s.id.replace(/\.\d+$/, ''); const r = ids.get(k); if (!r) ids.set(k, [n, n]); else r[1] = n }
  }
  console.log('NEW out ' + clock.at('out') + ' bad ' + bad + ' missing ' + JSON.stringify(lights.MISSING))
  const c2 = clock.at('click2')
  for (let n = c2 - 1; n <= clock.at('burstStreet') + 6; n++) {
    const out: any[] = []; parts.drawTable(n, out); lights.all(out, n)
    const h = out.find((s) => s.id.endsWith('lights.him')), r = out.find((s) => s.id.endsWith('lights.ramp'))
    console.log('NEW n ' + n + ' boards ' + lights.tableLevels(n).map((q: number) => q.toFixed(2)).join(' ') + ' him ' + (h ? h.v[0].toFixed(2) + ' reach ' + h.v[4].toFixed(0) : 'none') + ' ramp ' + (r ? r.v[0].toFixed(1) : 'none') + ' glows ' + out.filter((s) => /glow|blow/.test(s.id) && s.part === 'pinball-lights').map((s) => s.id.replace('pinball-lights.', '')).join(','))
  }
  if (process.env.NEW_IDS) for (const [k, r] of ids) console.log('NEWID ' + k + ' ' + r[0] + ' to ' + r[1])
})
