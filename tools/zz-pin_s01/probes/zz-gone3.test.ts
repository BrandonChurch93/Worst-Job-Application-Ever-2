import { test, vi } from 'vitest'
const LOST = (process.env.LOST ?? '').split(',').filter(Boolean)
vi.mock('../src/scenes/pinball/take.json', async (orig) => {
  const m: any = await orig()
  const t = JSON.parse(JSON.stringify(m.default ?? m))
  for (const k of LOST) delete t.frames[k]
  return { default: t }
})
test('whose', async () => {
  const parts = await import('../src/scenes/pinball/kit/table-parts')
  const lights = await import('../src/scenes/pinball/kit/table-lights')
  const res: any = {}
  for (const [nm, fn] of [['parts.drawTable', (n: number, o: any) => (parts as any).drawTable(n, o)], ['lights.all', (n: number, o: any) => (lights as any).all(o, n)], ['both', (n: number, o: any) => { (parts as any).drawTable(n, o); (lights as any).all(o, n) }]] as const) {
    let bad = 0; const kinds = new Map<string, number>(); let first = -1, last = -1
    for (let n = 0; n < 200; n++) { const out: any[] = []; try { fn(n, out) } catch (e) { res[nm + ' err'] = String(e).slice(0, 100) }
      for (const it of out) { const s = JSON.stringify(it, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? 'NAN' : v)); if (s.includes('NAN')) { bad++; if (first < 0) first = n; last = n; const key = Object.keys(it).join('/') + ' ' + Object.keys(it).filter((k) => typeof it[k] === 'string').map((k) => k + '=' + it[k]).join(',').slice(0, 80); kinds.set(key, (kinds.get(key) ?? 0) + 1) } } }
    res[nm] = { bad, first, last, kinds: [...kinds].slice(0, 6) }
  }
  console.log('WHOSE', JSON.stringify(res))
})
