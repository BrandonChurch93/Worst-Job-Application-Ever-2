// SCRATCH, UNREAD (order 715; T127 ll, ad): a probe, it replaces no file and is imported by nothing. To run it: copy it into tests/ as zz-lost.test.ts, run vitest on that one file, and take it out again before tsc. It takes names out of the take in memory only. SETS is a list of lists of names in JSON (none: each name of the take alone; a star in a list: every name but those written with a mark of exclamation before them); CALLS a list of the kit's calls with commas (none: all of them); UNTIL and STEP the frames. Less this line its md5 is 11327adb066d24f28d8546755847d296.
import { test, vi } from 'vitest'
import raw from '../src/scenes/pinball/take.json'
// Names taken out of the take in memory only; every call of the light kit run on the parts kit's list, whole and half frames.
const SETS: string[][] = JSON.parse(process.env.SETS ?? '[]')
const UNTIL = Number(process.env.UNTIL ?? 694), STEP = Number(process.env.STEP ?? 1)
const CALLS = process.env.CALLS ? process.env.CALLS.split(',') : ['all', 'darkTable', 'wake', 'plate', 'doorLamp', 'hqGold', 'storm', 'houseFlash', 'drainChase', 'lampsOut', 'bursts', 'hqWindows', 'jackpot', 'flipperLit', 'blowsLit']
test('lost', { timeout: 3600000 }, async () => {
  const names = Object.keys((raw as any).frames)
  const sets = SETS.length ? SETS : names.map((k) => [k])
  const res: any[] = []
  for (const lost of sets) {
    vi.resetModules()
    vi.doMock('../src/scenes/pinball/take.json', () => { const t = JSON.parse(JSON.stringify(raw)); for (const k of lost.includes('*') ? names.filter((k) => !lost.includes('!' + k)) : lost) delete t.frames[k]; return { default: t } })
    let bad = 0, errs = 0, first = -1; let err = ''; const ids = new Set<string>(); let unsound: string[] = []
    try {
      const parts: any = await import('../src/scenes/pinball/kit/table-parts')
      const lights: any = await import('../src/scenes/pinball/kit/table-lights')
      for (let n = 0; n < UNTIL; n += STEP) for (const call of CALLS) {
        if (call !== 'all' && n % 1 !== 0) continue
        const out: any[] = []
        try { parts.drawTable(n, out); lights[call](out, n) } catch (e) { errs++; if (!err) err = call + '@' + n + ' ' + String((e as Error).stack ?? e).split('\n').slice(0, 3).join(' | ').slice(0, 260) }
        for (const it of out) { let b = false; JSON.stringify(it, (_k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) b = true; return v }); if (b) { bad++; ids.add(call + ':' + it.id); if (first < 0) first = n } }
      }
      unsound = [...(lights.UNSOUND ?? [])]
    } catch (e) { err = 'import ' + String((e as Error).stack ?? e).split('\n').slice(0, 3).join(' | ').slice(0, 260) }
    if (bad || errs || err || unsound.length) res.push({ lost: lost.join(','), bad, first, ids: [...ids].slice(0, 5), errs, err, unsound: unsound.length, u: unsound.slice(0, 4) })
  }
  console.log('LOST sets', sets.length, 'with a fault', res.length)
  for (const r of res) console.log('LOSTROW', JSON.stringify(r))
})
