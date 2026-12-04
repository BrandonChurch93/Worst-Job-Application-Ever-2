// SCRATCH, UNREAD (order 715): a probe, it replaces no file and is imported by nothing. See the lines below for what it prints and how it is run.
// A probe of the door's two lights on the take laid as the file src/scenes/pinball/take.json. Copy to tests/zz-door.test.ts, run
// `npx vitest run tests/zz-door.test.ts`, remove it before tsc. It prints, every second frame from hqStrike to drainIn: how far he is from the door's
// light in balls, the door's light's power and its height over Corporate's floor in balls, HQ's gold the same; then, over every eighth of a frame
// of the scene, how many values are not numbers, how many frames threw and what the kit found missing.
import { test } from 'vitest'
test('door', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const path: any = await import('../src/scenes/pinball/kit/path'); const lay: any = await import('../src/table/layout'); const B = lay.BALL
  const at = clock.at
  const draw = (n: number): any[] => { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); return out }
  const row: string[] = []
  let errs = 0
  const dx = draw(at('hqStrike')).find((x) => x.id === 'pinball-lights.door')
  for (let n = at('hqStrike') - 2; n <= at('drainIn') + 2; n += 2) {
    let o: any[] = []; try { o = draw(n) } catch (e) { errs++; continue }
    const d = o.find((x) => x.id === 'pinball-lights.door'), g = o.find((x) => x.id === 'pinball-lights.gold'), b = path.ballAt(n)
    const r = dx ? Math.hypot(b.x * B - dx.x, b.y * B - dx.y) / B : -1
    row.push(n + ': he ' + r.toFixed(1) + ' door ' + (d ? Number(d.v[0]).toFixed(1) + '@' + (d.z0 / B + 1).toFixed(2) : 'none') + ' gold ' + (g ? Number(g.v[0]).toFixed(1) + '@' + (g.z0 / B + 1).toFixed(2) : 'none'))
  }
  console.log('DOORROW errors', errs, '\n' + row.join('\n'))
  let bad = 0, thr = 0
  for (let n = 0; n < at('out'); n += 0.125) { try { for (const it of draw(n)) for (const k of it.v ?? []) if (typeof k === 'number' && !Number.isFinite(k)) bad++ } catch (e) { thr++ } }
  console.log('DOORALL not numbers', bad, 'threw', thr, 'missing', JSON.stringify(lights.MISSING))
})
