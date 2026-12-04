import { test, vi } from 'vitest'
const LOST = (process.env.LOST ?? '').split(',').filter(Boolean)
vi.mock('../src/scenes/pinball/take.json', async (orig) => {
  const m: any = await orig()
  const t = JSON.parse(JSON.stringify(m.default ?? m))
  for (const k of LOST) delete t.frames[k]
  return { default: t }
})
test('where', async () => {
  const table = await import('../src/scenes/pinball/s01/table')
  const hero = await import('../src/scenes/pinball/s01/hero')
  const fxs = await import('../src/scenes/pinball/s01/effects')
  const ball = await import('../src/scenes/pinball/s01/ball')
  const seen = new Map<string, number>()
  const walk = (o: any, path: string): void => { if (typeof o === 'number') { if (!Number.isFinite(o)) seen.set(path, (seen.get(path) ?? 0) + 1) } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, path + '.' + (Array.isArray(o) ? '#' : k)) }
  const errs = new Map<string, number>()
  for (let n = 0; n < 200; n += 0.5) {
    const a: any = { n, seq: 1, local: n, frames: 200, u: n / 200, seconds: n / 60 }
    walk(hero.cursor(a), 'hero')
    for (const [nm, d] of [['table', table.draw], ['fx', fxs.draw], ['ball', ball.draw]] as const) { const out: any = []; try { (d as any)(a, out) } catch (e) { const s = nm + ': ' + String(e).slice(0, 120); errs.set(s, (errs.get(s) ?? 0) + 1) } walk(out, nm) }
  }
  console.log('WHERE', JSON.stringify([...seen]), 'ERRS', JSON.stringify([...errs]), 'E', JSON.stringify(table.E))
})
