// SCRATCH, UNREAD (order 715): a probe, it replaces no file and is imported by nothing. Copied into tests/ as zz-row.test.ts and run alone with A and B (two frames) and NAMES (names with commas), it prints the kit's levels frame by frame between the two, with the names that fall on each, on the take that lies as the file. Taken out again before tsc.
import { test } from 'vitest'
test('row', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const at = clock.at, A = Number(process.env.A), B = Number(process.env.B)
  const all = Object.entries(clock.FRAMES ?? {}) as [string, number][]
  let bad = 0, errs = 0, err = ''
  for (let n = 0; n < at('out'); n += 0.5) { const out: any[] = []; try { parts.drawTable(n, out); lights.all(out, n) } catch (e) { errs++; if (!err) err = n + ' ' + String(e).slice(0, 200) } for (const it of out) { let b = false; JSON.stringify(it, (_k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) b = true; return v }); if (b) bad++ } }
  console.log('ROWHEAD out', at('out'), 'missing', JSON.stringify(lights.MISSING), 'unsound', JSON.stringify(lights.UNSOUND ?? null), 'not numbers', bad, 'errors', errs, err)
  for (let n = A; n <= B; n++) {
    const l = lights.lightsAt(n)
    const names = (process.env.NAMES ?? '').split(',').filter((k) => clock.has(k) && Math.round(at(k)) === n)
    console.log('ROW', n, 'banks', l.banks.map((x: number) => x.toFixed(2)).join(' '), 'flash', l.flash.map((x: number) => x.toFixed(2)).join(' '), 'dark', l.dark.toFixed(2), 'flip', l.flipper.toFixed(2), 'door', JSON.stringify(l.doorLamp), 'gold', l.hqGold.toFixed(2), 'plate', l.plate.toFixed(2), 'win', l.windows.toFixed(2), 'room', l.room.toFixed(2), '|', names.join(','))
  }
})
