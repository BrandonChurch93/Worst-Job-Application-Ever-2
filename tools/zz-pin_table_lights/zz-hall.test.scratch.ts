// SCRATCH, UNREAD: a probe, copied to tests/zz-hall.test.ts for one run and removed. Prints the hall's glow, the gold and the flipper's lamp every second frame from hqStrike to drainIn, and the banks round the blackout, on the take laid as the file.
import { test } from 'vitest'
test('m12', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const at = clock.at
  const draw = (n: number): any[] => { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); return out }
  const row: string[] = []
  for (let n = at('hqStrike') - 2; n <= at('drainIn'); n += 2) {
    const o = draw(n), h = o.find((x) => x.id === 'pinball-lights.pane.hall'), g = o.find((x) => x.id === 'pinball-lights.gold')
    const fl = o.find((x) => x.id === 'pinball-lights.flipper.save'), ft = o.filter((x) => String(x.id).includes('flipper') && x.tone === 'light')
    row.push(n + ': hall ' + (h ? Number(h.v[0]).toFixed(2) : 'none') + ' gold ' + (g ? Number(g.v[0]).toFixed(2) : 'none') + ' flipperLight ' + (fl ? Number(fl.v[0]).toFixed(2) : 'none') + ' tops ' + ft.map((x) => x.id.split('.').slice(1).join('.') + '=' + Number(x.v[0]).toFixed(2)).join(','))
  }
  console.log('M12ROW\n' + row.join('\n'))
  const hall = draw(at('doorCatch.7') + 4).find((x) => x.id === 'pinball-lights.pane.hall'); console.log('HALL', JSON.stringify(hall))
  const st: string[] = []
  for (let n = at('lampsOut') - 2; n <= at('burstStreet') + 12; n += 1) { const L = lights.lightsAt(n); st.push(n + ': banks ' + L.banks.map((v: number) => v.toFixed(2)).join(' ') + ' flash ' + L.flash.map((v: number) => v.toFixed(2)).join(' ') + ' dark ' + L.dark.toFixed(2) + ' room ' + L.room.toFixed(3) + ' plate ' + L.plate.toFixed(2)) }
  console.log('STREETROW\n' + st.join('\n'))
  let bad = 0, thr = 0
  for (let n = 0; n < at('out'); n += 0.125) { try { for (const it of draw(n)) for (const k of it.v ?? []) if (typeof k === 'number' && !Number.isFinite(k)) bad++ } catch (e) { thr++ } }
  console.log('M12ALL not numbers', bad, 'threw', thr, 'missing', JSON.stringify(lights.MISSING))
})
