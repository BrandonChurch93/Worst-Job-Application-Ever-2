import { existsSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import type { Scene } from '../src/scenes/types'

// The fight scene with the keeper's switch on the second plan (clock/plan.json saying plan53, which is never committed so: here it is said to the test
// alone). Wiring's two files then build the scene from the second clock, and a cell of the 55-bar cut plays in its new place without being touched.
const load = async (plan: 'cut55' | 'plan53') => {
  vi.resetModules()
  vi.doMock('../src/scenes/fight/clock/plan.json', () => ({ default: { plan } }))
  await import('./setup')
  const fight = await import('../src/scenes/fight')
  const clock = await import('../src/scenes/fight/clock/plan53')
  const contract = await import('../src/scenes/fight/contract')
  return { scene: fight.scene as Scene, borders: fight.borders, plan53: clock, contract }
}
const picture = (s: Scene, n: number): string => { const f = s.frameAt(n); return JSON.stringify([f.frame.list, f.frame.cursors, f.pose]) }

describe('the fight scene on the second plan', () => {
  it('takes its length, its sequences and its places from the second clock', async () => {
    const { scene, plan53, borders, contract } = await load('plan53')
    expect(contract.PLAN).toBe('plan53')
    expect(scene.frames).toBe(plan53.GRID.frames)
    expect(scene.frames).toBe(5601)
    expect(scene.spans.map((s) => s.id)).toEqual(['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'].filter((id) => plan53.SEQUENCES.find((s) => s.id === id)!.frames > 0))
    expect(scene.spans[scene.spans.length - 1]!.until).toBe(scene.frames)
    expect(scene.placeFrame('54.1')).toBe(scene.frames)
    expect(scene.placeFrame('5.1')).toBe(0)
    expect(scene.trackLead).toBe(-plan53.at('1.1'))
    expect(scene.trackSecondsAt!(0)).toBe(plan53.GRID.trackSecondsAtOrigin)
    expect(borders).toBe(plan53.BORDERS)
  })

  it('plays a cell of the 55-bar cut frame for frame where the two cuts share their bars and the new plan has no folder of its own, and nothing of it in the bars only the new cut has', async () => {
    const now = await load('plan53')
    // A sequence of the new plan that has a folder of cells plays those; the frames asked here lie in the sequences that have none yet.
    const own = (n: number): boolean => existsSync(`src/scenes/fight/${now.contract.newSpanAt(n).folder}`)
    const asked = now.plan53.RUNS.filter((r) => r.frame + r.frames > 0).flatMap((r) => [Math.max(0, r.frame), r.frame + Math.floor(r.frames / 2), r.frame + r.frames - 1]).filter((n) => !own(n))
    expect(asked.length).toBeGreaterThan(9)
    const shown = asked.map((n) => picture(now.scene, n))
    const again = [...asked].reverse().map((n) => picture(now.scene, n)).reverse()
    expect(again).toEqual(shown)
    const bare = [now.plan53.at('9.1'), now.plan53.at('11.1'), now.plan53.at('13.1') - 1]
    for (const n of bare) {
      expect(now.plan53.today(n)).toBeNull()
      const f = now.scene.frameAt(n)
      if (!own(n)) { expect(f.frame.list).toEqual([]); expect(f.frame.cursors).toEqual([]) }
      expect(f.frame.time).toBe(n / now.plan53.GRID.fps)
    }
    const places = asked.map((n) => now.plan53.today(n)!.frame)
    const lines = now.scene.captions(), cues = now.scene.cues()
    const then = await load('cut55')
    expect(then.contract.PLAN).toBe('cut55')
    expect(then.scene.frames).toBe(5829)
    expect(places.map((n) => picture(then.scene, n))).toEqual(shown)

    // The words and the sounds of the 55-bar cut are carried to where their bars now lie; what lies in a bar the new cut does not play is left out.
    const moved = (n: number) => now.plan53.fromToday(n)
    const oldLines = then.scene.captions().filter((l) => moved(l.from))
    expect(lines.map((l) => l.text)).toEqual(oldLines.map((l) => l.text))
    expect(lines.map((l) => l.from)).toEqual(oldLines.map((l) => moved(l.from)!.frame))
    for (const l of lines) { expect(l.to).toBeGreaterThan(l.from); expect(l.to).toBeLessThanOrEqual(now.scene.frames) }
    const oldCues = then.scene.cues().filter((c) => moved(c.frame))
    expect(cues.map((c) => c.name).sort()).toEqual(oldCues.map((c) => c.name).sort())
    expect(cues.map((c) => c.frame).sort((a, b) => a - b)).toEqual(oldCues.map((c) => moved(c.frame)!.frame).sort((a, b) => a - b))
    for (let i = 1; i < cues.length; i++) expect(cues[i]!.frame).toBeGreaterThanOrEqual(cues[i - 1]!.frame)
    for (const c of cues) { expect(c.frame).toBeGreaterThanOrEqual(-now.scene.trackLead); expect(c.frame).toBeLessThan(now.scene.frames) }
    // The spoken lines of today's bars 17 to 24 stand on the new bars 21 to 28, 457 frames on.
    const said = then.scene.captions().filter((l) => l.from >= then.scene.placeFrame('17.1') && l.from < then.scene.placeFrame('25.1'))
    expect(said.length).toBeGreaterThan(0)
    for (const l of said) expect(lines.find((x) => x.text === l.text && x.from === l.from + 457)).toBeTruthy()
  })
})
