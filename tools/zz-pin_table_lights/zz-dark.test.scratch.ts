// SCRATCH, UNREAD: a probe, copied to tests/zz-dark.test.ts for one run and removed. Prints the three banks, the flash, the dark, the plate and the door's lamp from four frames before lampsOut to six after burstStreet on the take laid as the file, and counts throws and values that are no numbers over the whole take.
import { test } from 'vitest'
test('dc', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const at = clock.at
  const draw = (n: number): any[] => { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); return out }
  const st: string[] = []
  for (let n = at('lampsOut') - 4; n <= at('burstStreet') + 6; n += 2) { const L = lights.lightsAt(n); st.push(n + ': banks ' + L.banks.map((v: number) => v.toFixed(2)).join(' ') + ' flash ' + L.flash.map((v: number) => v.toFixed(2)).join(' ') + ' dark ' + L.dark.toFixed(2) + ' plate ' + L.plate.toFixed(2) + ' doorLamp ' + L.doorLamp.level.toFixed(2)) }
  console.log('DCROW click2 ' + at('click2') + ' lampsOut ' + at('lampsOut') + '\n' + st.join('\n'))
  let bad = 0, thr = 0
  for (let n = 0; n < at('out'); n += 0.125) { try { for (const it of draw(n)) for (const k of it.v ?? []) if (typeof k === 'number' && !Number.isFinite(k)) bad++ } catch (e) { thr++ } }
  console.log('DCALL not numbers', bad, 'threw', thr, 'missing', JSON.stringify(lights.MISSING))
})
