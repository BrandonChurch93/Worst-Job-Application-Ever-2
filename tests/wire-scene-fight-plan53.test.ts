import { existsSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import type { At } from '../src/scenes/fight/contract'
import type { DrawList } from '../src/stage/types'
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
  const room = await import('../src/scenes/fight/kit/room')
  // How many shapes the room and the sky lay at the head of a frame's list: the room's own count and the sky's one.
  const ahead = (at: At): number => { const out: DrawList = []; room.roomShapes(at, out); return out.length + 1 }
  return { scene: fight.scene as Scene, borders: fight.borders, plan53: clock, contract, ahead }
}
const picture = (s: Scene, n: number): string => { const f = s.frameAt(n); return JSON.stringify([f.frame.list, f.frame.cursors, f.pose]) }
// The room and the sky read the clock that plays, so they have a thin cell in every folder of the new plan and are asked with its frame: what is carried
// from the 55-bar cut is what lies behind them on the list, with the arrow and the lens.
const behind = (s: Scene, n: number, ahead: number, lens = true): string => { const f = s.frameAt(n); return JSON.stringify([f.frame.list.slice(ahead), f.frame.cursors, lens ? f.pose : null]) }
// Under the second plan the machine is one body of wiring's on every frame (one53.ts). Where the carried cell pushed its body, the one body stands in its
// place on the list; told back into the carried cell's own shape, the list is the 55-bar cut's again. Hidden, it is no shape of that cut and is left out.
const ONE = 'fight-machine-one-53'
const carriedBehind = (s: Scene, n: number, ahead: number, old: number, lens = true): string => {
  const f = s.frameAt(n)
  const list = f.frame.list.slice(ahead).filter((x) => !(x.part === ONE && x.v?.[1] === 0)).map((x) => (x.part === ONE ? { ...x, id: 'fight-machine', part: 'fight-machine', v: [old] } : x))
  return JSON.stringify([list, f.frame.cursors, lens ? f.pose : null])
}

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
    // A sequence of the new plan whose folder holds the arrow's cell plays its own cells; the frames asked here lie in the sequences that have none yet.
    const own = (n: number): boolean => existsSync(`src/scenes/fight/${now.contract.newSpanAt(n).folder}/hero.ts`)
    const asked = now.plan53.RUNS.filter((r) => r.frame + r.frames > 0).flatMap((r) => [Math.max(0, r.frame), r.frame + Math.floor(r.frames / 2), r.frame + r.frames - 1]).filter((n) => !own(n))
    expect(asked.length).toBeGreaterThan(5)
    const shown = asked.map((n) => picture(now.scene, n))
    const again = [...asked].reverse().map((n) => picture(now.scene, n)).reverse()
    expect(again).toEqual(shown)
    // In bars 21 to 28 the folder has a lens cell that answers only from the last half beat of bar 28: there the lens is the camera's own function's, and
    // before it the carried one.
    const cut = now.plan53.at('28.4+'), next = now.plan53.at('29.1')
    const ownLens = (n: number): boolean => n >= cut && n < next
    const kit = await import('../src/scenes/fight/kit/lens53')
    const thin = await import('../src/scenes/fight/n3-bars-021-028/lens')
    expect('fades' in thin).toBe(false)
    expect(thin.lens(now.contract.newAtOf(cut - 1))).toBeNull()
    expect(thin.lens(now.contract.newAtOf(now.plan53.at('21.1')))).toBeNull()
    for (const n of [cut, cut + 1, next - 1]) {
      expect(kit.lensPlan53(n)).not.toBeNull()
      expect(now.scene.frameAt(n).pose).toEqual(kit.lensPlan53(n))
    }
    expect(JSON.stringify(now.scene.frameAt(cut).pose)).not.toBe(JSON.stringify(now.scene.frameAt(cut - 1).pose))
    const carried = asked.map((n) => carriedBehind(now.scene, n, now.ahead(now.contract.newAtOf(n)), now.contract.atOf(now.plan53.today(n)!.frame).n, !ownLens(n)))
    for (const n of asked) expect(now.scene.frameAt(n).frame.list.length).toBeGreaterThan(now.ahead(now.contract.newAtOf(n)))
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
    expect(places.map((n, i) => behind(then.scene, n, then.ahead(then.contract.atOf(n)), !ownLens(asked[i]!)))).toEqual(carried)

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

  it('keeps one machine body on the list of every frame of the second plan, and none of it on the 55-bar cut', async () => {
    const now = await load('plan53')
    const fight = await import('../src/scenes/fight')
    expect(Object.keys(fight.parts)).toContain(ONE)
    const borders = now.contract.NEW_PICTURE_SPANS.flatMap((s) => [s.first, s.until - 1])
    const asked = [...new Set([...Array.from({ length: Math.ceil(now.scene.frames / 16) }, (_, i) => i * 16), ...borders, 0.5, now.plan53.at('21.1') - 0.5])].sort((a, b) => a - b)
    let shown = 0, hidden = 0
    for (const n of asked) {
      const list = now.scene.frameAt(n).frame.list
      const mine = list.filter((s) => s.part === ONE)
      expect(mine.length, `frame ${n}`).toBe(1)
      expect(mine[0]!.id).toBe(ONE)
      expect(mine[0]!.v?.[0]).toBe(n)
      expect([0, 1]).toContain(mine[0]!.v?.[1])
      expect(list.some((s) => s.part === 'fight-machine' || s.part === 'fight-machine-53'), `frame ${n}`).toBe(false)
      if (mine[0]!.v?.[1] === 1) shown++; else hidden++
    }
    expect(shown).toBeGreaterThan(100)
    // In the bars of the new count the one body stands where that count's body stood: its fire comes next on the list.
    for (const n of [now.plan53.at('9.1'), now.plan53.at('13.1'), now.plan53.at('21.1') - 1]) {
      const list = now.scene.frameAt(n).frame.list, i = list.findIndex((s) => s.part === ONE)
      expect(list[i]!.v).toEqual([n, 1])
      expect(list[i + 1]!.part).toBe('fight-machine-fire-53')
    }
    // The machine of bars 29 to 41 is behind its owner's switch, off as committed: no table shows a machine there, and the one body is on the list, hidden.
    const even = await import('../src/scenes/fight/kit/machine-even')
    if (!even.EVEN.on) {
      for (const n of [now.plan53.at('29.1'), now.plan53.at('35.1'), now.plan53.at('42.1') - 1]) expect(now.scene.frameAt(n).frame.list.find((s) => s.part === ONE)!.v).toEqual([n, 0])
      expect(hidden).toBeGreaterThan(50)
    }
    const then = await load('cut55')
    const old = await import('../src/scenes/fight')
    expect(Object.keys(old.parts)).not.toContain(ONE)
    for (let n = 0; n < then.scene.frames; n += 64) expect(then.scene.frameAt(n).frame.list.some((s) => s.part === ONE)).toBe(false)
  })
})
