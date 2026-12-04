// probe: my five files on a take that has lost names (the take's frames are edited in memory, nothing on disk changes)
import { test, expect, vi } from 'vitest'
const LOST = (process.env.LOST ?? '').split(',').filter(Boolean)
vi.mock('../src/scenes/pinball/take.json', async (orig) => {
  const m: any = await orig()
  const t = JSON.parse(JSON.stringify(m.default ?? m))
  for (const k of LOST) delete t.frames[k]
  if (process.env.SAME) t.frames.launch = t.frames.cupCatch, t.frames.plungerBlow = t.frames.cupCatch + 2
  return { default: t }
})
test('gone', async () => {
  const { has } = await import('../src/scenes/pinball/clock')
  const table = await import('../src/scenes/pinball/s01/table')
  const { cues } = await import('../src/scenes/pinball/s01/cues')
  const hero = await import('../src/scenes/pinball/s01/hero')
  const fxs = await import('../src/scenes/pinball/s01/effects')
  const ball = await import('../src/scenes/pinball/s01/ball')
  for (const k of LOST) expect(has(k)).toBe(false)
  let bad = 0, drawn = 0
  const walk = (o: any): void => { if (typeof o === 'number') { if (!Number.isFinite(o)) bad++ } else if (o && typeof o === 'object') for (const v of Object.values(o)) walk(v) }
  for (let n = 0; n < 200; n += 0.5) {
    const a: any = { n, seq: 1, local: n, frames: 200, u: n / 200, seconds: n / 60 }
    const pose = hero.cursor(a); walk(pose)
    for (const d of [table.draw, fxs.draw, ball.draw]) { const out: any = []; try { d(a, out) } catch (e) { const s = String(e); if (s.includes('no frame called')) throw e } walk(out); drawn++ }
  }
  console.log('GONE lost', LOST.join(',') || '-', 'same', !!process.env.SAME, '| names gone by my count', table.gone().length, '| cues', cues.length, cues.map((c) => c.at).join(' '), '| not a number', bad, '| draws', drawn)
})
