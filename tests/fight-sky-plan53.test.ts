import { createHash } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'

// The sky and the words of the fight under the clock's switch (clock/plan.json). As committed it names the 55-bar cut, and then both are what they were
// before the switch was read, frame for frame. With the cut of 53 bars, each place of the sky stands on the same place of the music.
const PLAN = '../src/scenes/fight/clock/plan.json'
const load = async (plan: 'cut55' | 'plan53' | null) => {
  vi.resetModules()
  if (plan === null) vi.doUnmock(PLAN)
  else vi.doMock(PLAN, () => ({ default: { plan } }))
  return { now: await import('../src/scenes/fight/clock/now'), sky: await import('../src/scenes/fight/kit/sky'), words: await import('../src/scenes/fight/kit/words') }
}
type Sky = Awaited<ReturnType<typeof load>>['sky']
const places = (S: Sky['SKY']): string[] => [...S.comes, ...S.dusk.map((k) => k[0]), S.settles[0], ...S.whites.map((w) => w.at), ...S.leaves, ...S.night, ...S.ring.opens, ...S.ring.closes]
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const STEPPED = ['flash', 'stroke', 'x', 'y'] as const, RAMPED = ['storm', 'dark', 'ring', 'heavy', 'hard'] as const

describe('the fight sky and words under the clock\'s switch', () => {
  it('as committed plays the 55-bar cut, the sky and the words equal by hash to what they were', async () => {
    const { now, sky, words } = await load(null)
    expect(now.PLAN).toBe('cut55')
    const { at, SEQUENCES } = now.cut55
    const rows: string[] = []
    for (let n = at('1.1'); n <= at('56.1'); n++) rows.push(JSON.stringify([n, sky.skyAt(n), sky.oldFrameAt(n), sky.lampAt(n)]))
    expect(rows.length).toBe(6287)
    expect(md5(rows.join('\n'))).toBe('27025c02fac1350e258ee278a37df8d7')
    expect(md5(JSON.stringify([words.PANEL_LOW, words.panelRows(), SEQUENCES.map((s) => words.captionsOf(s.id))]))).toBe('8d6159f659bf157c4c833f3cfdaa56ea')
  })

  it('on the cut of 53 bars has every place under the number its bar has there, by the clock\'s own table of the two cuts', async () => {
    const a = await load('cut55'), b = await load('plan53')
    expect(b.now.PLAN).toBe('plan53')
    const { TRACK, at, fromToday } = b.now.plan53
    const was = places(a.sky.SKY), is = places(b.sky.SKY)
    expect(is.length).toBe(was.length)
    was.forEach((old, i) => {
      const [bar, beat] = old.split('.') as [string, string]
      const there = TRACK.find((t) => t.today === Number(bar))
      expect(there, old).toBeDefined()
      expect(is[i], old).toBe(`${there!.bar}.${beat}`)
      const moved = fromToday(a.now.cut55.at(old))
      expect(moved, old).not.toBeNull()
      expect(Math.abs(at(is[i]!) - moved!.frame), old).toBeLessThanOrEqual(1)
    })
  })

  it('on the cut of 53 bars strikes, bolts and lamps as today on the same place of the music, and its ramps stand within a frame of today\'s', async () => {
    const a = await load('cut55'), b = await load('plan53')
    const { at, today } = b.now.plan53
    let shared = 0
    const most: Record<string, number> = {}
    for (let n = at('1.1'); n < at('54.1'); n++) {
      const t = today(n)
      if (!t) continue
      shared++
      const x = b.sky.skyAt(n), y = a.sky.skyAt(t.frame)
      for (const k of STEPPED) expect(x[k], `${k} on ${n}`).toBe(y[k])
      const cut = n >= at('28.4a') && n < at('29.1')
      for (const k of RAMPED) if (k !== 'ring' || !cut) most[k] = Math.max(most[k] ?? 0, Math.abs(x[k] - y[k]))
      if (n >= at('28.4a') && n <= at('29.1')) expect(x.ring, `ring on ${n}`).toBe(0)
      expect(b.sky.oldFrameAt(n), `old frame on ${n}`).toBe(a.sky.oldFrameAt(t.frame))
      expect(b.sky.lampAt(n), `lamp on ${n}`).toEqual(a.sky.lampAt(t.frame))
    }
    expect(shared).toBe(5601)
    for (const k of RAMPED) expect(most[k], k).toBeLessThan(0.02)
  })

  it('on the cut of 53 bars holds the standing storm through the new bars 9 to 12 and ends as today ends', async () => {
    const a = await load('cut55'), b = await load('plan53')
    const { at } = b.now.plan53
    for (let n = at('9.1'); n < at('13.1'); n++) expect(b.sky.skyAt(n), `frame ${n}`).toMatchObject({ storm: 1, dark: a.sky.SKY.least, flash: 0, ring: 0, stroke: -1, heavy: 1, hard: 1 })
    const last = b.sky.skyAt(at('54.1') - 1), was = a.sky.skyAt(a.now.cut55.at('56.1') - 1)
    expect({ ...last, seconds: 0 }).toEqual({ ...was, seconds: 0 })
  })

  it('on the cut of 53 bars gives the rows of that cut\'s table, and a row in bars carried from the 55-bar cut stands on the frames it has there, moved by the run\'s whole shift', async () => {
    const a = await load('cut55')
    const old = a.words.panelRows()
    const b = await load('plan53')
    const { CAPTIONS, SEQUENCES, at, fromToday } = b.now.plan53
    const rows = b.words.panelRows()
    expect(rows.map((r) => r.line.words)).toEqual(CAPTIONS.map((c) => c.text))
    for (const [i, r] of rows.entries()) {
      const c = CAPTIONS[i]!
      expect([r.first, r.until], c.in).toEqual([b.words.lineFrame(c.in), b.words.lineFrame(c.out)])
      expect([r.line.start, r.line.end], c.in).toEqual([r.first / b.now.plan53.GRID.fps, r.until / b.now.plan53.GRID.fps])
      expect(Math.abs(r.first - at(c.in)), c.in).toBeLessThanOrEqual(1)
      expect(Math.abs(r.until - at(c.out)), c.out).toBeLessThanOrEqual(1)
      expect(r.until, c.in).toBeGreaterThan(r.first)
    }
    const kept = old.filter((r) => fromToday(r.first))
    expect(kept.map((r) => r.line.words)).toEqual(rows.map((r) => r.line.words))
    expect(rows.map((r) => r.first)).toEqual(kept.map((r) => fromToday(r.first)!.frame))
    expect(rows.map((r) => r.until)).toEqual(kept.map((r) => fromToday(r.until - 1)!.frame + 1))
    for (let i = 1; i < rows.length; i++) expect(rows[i]!.first, rows[i]!.line.words).toBeGreaterThanOrEqual(rows[i - 1]!.until)
    expect(rows.filter((r) => r.line.words.startsWith('But then')).map((r) => [r.first, r.until])).toEqual([[2314, 2514], [2514, 2714]])
    for (const name of ['9.1', '10.3+', '12.4a', '54.1']) expect(b.words.lineFrame(name), name).toBe(at(name))
    for (const name of ['1.1', '5.1', '13.1', '25.2', '33.1', '41.1', '50.1', '53.4a']) expect(a.words.lineFrame(name), name).toBe(a.now.cut55.at(name))
    expect(SEQUENCES.flatMap((s) => b.words.captionsOf(s.id)).map((c) => c.text)).toEqual(CAPTIONS.map((c) => c.text))
    expect(b.words.captionsOf('s3')).toEqual([])
  })
})
