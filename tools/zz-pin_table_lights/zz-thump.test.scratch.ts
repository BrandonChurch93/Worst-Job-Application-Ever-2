// SCRATCH, UNREAD (order 715): a probe, it replaces no file and is imported by nothing. Copied into tests/ as zz-thump.test.ts and run alone, it prints the firehouse's red frame by frame from houseSlam to after houseKick, on the take that lies as the file, with the names the kit could not find and the count of numbers that are not numbers. Taken out again before tsc.
import { test } from 'vitest'
// The firehouse's red by the take's names, on the take laid as the file.
test('thump', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const at = clock.at, rows: string[] = []
  for (let n = at('houseSlam') - 2; n <= at('houseKick') + 6; n++) {
    const l = lights.lightsAt(n); const out: any[] = []; parts.drawTable(n, out); lights.all(out, n)
    const names = ['houseSlam', 'houseThump.1', 'houseThump.2', 'houseThump.3', 'houseOut', 'houseKick'].filter((k) => clock.has(k) && at(k) === n)
    const house = out.filter((s) => s.part === 'pinball-lights' && /house/.test(s.id)).map((s) => s.id.replace('pinball-lights.', '') + ' ' + (s.v?.[0] ?? 0).toFixed(2))
    rows.push(`${n} red ${l.houseRed.toFixed(3)} ${names.join(',')} | ${house.join('; ')}`)
  }
  let bad = 0
  for (let n = 0; n < at('out'); n += 0.5) { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); for (const it of out) { let b = false; JSON.stringify(it, (_k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) b = true; return v }); if (b) bad++ } }
  console.log('THUMP out', at('out'), 'missing', JSON.stringify(lights.MISSING), 'unsound', JSON.stringify(lights.UNSOUND ?? null), 'not numbers', bad)
  for (const r of rows) console.log('THUMPROW', r)
})
