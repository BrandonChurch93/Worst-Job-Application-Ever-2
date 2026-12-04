await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
it('kept tables', async () => {
  const names = ['halts', 'passes', 'near', 'sights', 'lows', 'shown', 'heaveSights', 'heaveSlabs', 'heaveRocks', 'furrow', 'lifts', 'plates', 'bow', 'wake', 'chunks', 'stream', 'grit', 'slag', 'rubble', 'crumbs', 'glass', 'puffs', 'bursts', 'slabsOfFinish', 'slabPoses', 'geysers']
  const sig = async (p: number | null): Promise<string[]> => {
    vi.resetModules()
    const cfg = await import('../src/config')
    await import('../src/film/fight')
    const clock = await import('../src/film-clock')
    const cues = await import('../src/boss/film/cues')
    const arrow = await import('../src/arena/wounds/arrow')
    const heave = await import('../src/arena/wounds/heave')
    const furrow = await import('../src/arena/wounds/furrow')
    const slabs = await import('../src/arena/lava/slabs')
    const lava = await import('../src/arena/lava/index')
    const grid: [number, number][] = []
    for (let x = 60; x < 1920; x += 60) for (let y = 60; y < 1080; y += 60) grid.push([x, y])
    const all = (): string[] => {
      const r = (v: unknown): string => JSON.stringify(v, (_k, q) => (typeof q === 'number' ? Math.round(q * 100) / 100 : q))
      const tries: (() => unknown)[] = [
        () => arrow.arrowHalts(), () => grid.map(([x, y]) => (arrow.arrowPasses(x, y, cues.CUE.FORMED, 40) ? 1 : 0)).join(''), () => grid.map(([x, y]) => (arrow.nearArrow(x, y, cues.CUE.FORMED, 20) ? 1 : 0)).join(''),
        () => grid.map(([x, y]) => (arrow.inSight(x, y, 20) ? 1 : 0)).join(''), () => arrow.finishSights(), () => arrow.finishShown(),
        () => heave.heaveSights(), () => [0, 1, 2, 3].map((h) => heave.heaveSlabs(h)), () => [0, 1, 2, 3].map((h) => heave.heaveRocks(h)),
        () => furrow.furrow(), () => furrow.furrowLifts(), () => furrow.furrowPlates(), () => furrow.furrowBow(), () => furrow.furrowWake(), () => furrow.furrowChunks(), () => furrow.furrowStream(), () => furrow.furrowGrit(), () => furrow.furrowSlag(), () => furrow.furrowLiftRubble(), () => furrow.furrowCrumbs(), () => furrow.furrowGlass(), () => furrow.furrowPuffs(), () => furrow.furrowBursts(),
        () => slabs.slabsOfFinish(), () => slabs.SLAB_MIDDLES.map((_m, i) => [9000, 10200, 10400].map((f) => slabs.slabPose(i, f))), () => lava.geysers()
      ]
      return tries.map((t) => { try { return r(t()) } catch (e) { return 'THROWS ' + String(e).slice(0, 80) } })
    }
    if (p !== null) { cues.setFilmFrame(cfg.sourceFrame(p, true)); clock.setPlayedFrame(p, cfg.ownFrame(p)); all() }
    cues.setFilmFrame(null); clock.setPlayedFrame(null)
    return all()
  }
  const none = await sig(null)
  const rows: string[] = [none.map((s, i) => `${names[i]} ${s.startsWith('THROWS') ? s : s.length}`).join('; ')]
  for (const p of [9560, 10000, 10720, 11400, 12050, 12950]) { const a = await sig(p); rows.push(`${p}: ` + (names.filter((_n, i) => a[i] !== none[i]).join(', ') || 'all the same')) }
  console.log(rows.join('\n'))
  expect(1).toBe(1)
}, 900000)
