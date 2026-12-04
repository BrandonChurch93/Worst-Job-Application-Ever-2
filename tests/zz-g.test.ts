await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
it('geysers', async () => {
  const rows: string[] = []
  const sig = async (p: number | null, wrap: boolean): Promise<string> => {
    vi.resetModules()
    const cfg = await import('../src/config')
    await import('../src/film/fight')
    const clock = await import('../src/film-clock')
    const cues = await import('../src/boss/film/cues')
    const lava = await import('../src/arena/lava/index')
    const alone = await import('../src/boss/film/alone')
    if (p !== null) { cues.setFilmFrame(cfg.sourceFrame(p, true)); clock.setPlayedFrame(p, cfg.ownFrame(p)) }
    const g = wrap ? alone.unseen(() => lava.geysers()) : lava.geysers()
    cues.setFilmFrame(null); clock.setPlayedFrame(null)
    return JSON.stringify(g.map((q: any) => [Math.round(q.x), Math.round(q.y), q.frame, Math.round(q.height)]))
  }
  const none = await sig(null, false)
  for (const p of [9430, 9560, 10000, 10720, 12050, 12950]) { const a = await sig(p, false), b = await sig(p, true); rows.push(`${p}: plain ${a === none ? 'same' : 'DIFFERS'} (${JSON.parse(a).length} jets, ${JSON.parse(a).filter((x: any, i: number) => JSON.stringify(x) !== JSON.stringify(JSON.parse(none)[i])).length} rows other) wrapped ${b === none ? 'same' : 'DIFFERS'}`) }
  console.log(`none ${JSON.parse(none).length} jets\n` + rows.join('\n'))
  expect(1).toBe(1)
}, 300000)
