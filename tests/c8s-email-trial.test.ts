import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { preparePages } from '../src/pages'
import { SOLO, soloDraft, soloForce, soloNow } from '../src/pages/step1/solo'
import { seats } from '../src/pages/step1/keyboard'
import { cutOfBuild } from '../tools/lib/cut-build.mjs'

// The film's trial of step 1 with one Email field (change note 012, items 5 to 12; the fire written out on December 2).
// The trial is off when no switch is set: the kept tests of step 1 hold the film as it was and are not touched by this file.
// Here the switch is set (soloForce('one'), what email=one does in the address of a film frame) and the trial's own expectations are held.

const load = (file: string): Promise<any> => {
  if (file === '/src/film/cut.ts') return import('../src/film/cut')
  if (file === '/src/pages/index.ts') return import('../src/pages')
  if (file === '/src/stage/stage.ts') return import('../src/stage/stage')
  throw new Error(`the test loads no ${file}`)
}

interface Event { frame: number; name: string; x: number; y: number }
let was: Event[] = []
let one: Event[] = []
let frames = { was: 0, one: 0 }
let problems: string[] = []
const keyOf = (x: number, y: number): string => seats.find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h)?.name ?? 'the deck'
const of = (list: Event[], name: string): number[] => list.filter((e) => e.name === name).map((e) => e.frame)

beforeAll(async () => {
  await preparePages()
  const step1 = async (which: 'was' | 'one'): Promise<Event[]> => {
    soloForce(which)
    const { list, problems: found } = await cutOfBuild(load)
    soloForce(null)
    const unit = list.units.find((u: { id: string }) => u.id === 'step1')
    frames[which] = list.frameCount
    if (which === 'one') problems = found
    return list.events.filter((e: Event) => e.frame >= unit.first && e.frame <= unit.last)
  }
  was = await step1('was')
  one = await step1('one')
}, 240_000)
afterAll(() => soloForce(null))

describe('the trial is off when no switch is set', () => {
  it('SOLO.film is "was", and with no film frame and no address the trial is not on', () => {
    expect(SOLO.film).toBe('was')
    expect(soloNow()).toBe(false)
  })
  it('the drafts of December 2 stand as named: the letter kept, the blast at 900 px a second', () => {
    expect(soloDraft()).toEqual({ letter: 'kept', blast: 900 })
  })
})

describe('the trial, with its switch set', () => {
  // (the cut's problems of other parts are not this file's to hold: on the join of December 2 the fight's own problem stood in the list. Held here: none that names step 1. Builder, December 2, 1:42 PM MT)
  it('adds no frame to the film and gives a cut with no problem that names step 1', () => {
    expect(frames.one).toBe(frames.was)
    expect(problems.filter((p) => /\bstep1\b/.test(p))).toEqual([])
  })
  // (the frame of Browse is the next part's own and moves with it: held here is only that the trial does not move it)
  it('keeps the times ruled: the turrets rise on 1362, the slab drops on 1920, the field is done on 2204, Browse is pressed on the frame it was', () => {
    expect([...new Set(of(one, 'turret-rise'))]).toEqual([1362])
    expect(of(one, 'slab-drop')).toEqual([1920])
    expect(of(one, 'field-done')).toEqual([2204])
    expect(of(one, 'browse-press')).toEqual(of(was, 'browse-press'))
  })
  it('throws him once: one blast strikes him, on the T key on frame 1672', () => {
    expect(of(one, 'bolt-hit-cursor')).toEqual([1672])
    const burst = one.filter((e) => e.name === 'bolt-hit' && e.frame === 1672)
    expect(burst.map((e) => keyOf(e.x, e.y))).toEqual(['t'])
  })
  it('presses Enter on 1872, the last key before the slab', () => {
    const presses = one.filter((e) => e.name === 'key-press' && e.frame < 1920)
    const last = presses[presses.length - 1]!
    expect(keyOf(last.x, last.y)).toBe('enter')
    expect(last.frame).toBe(1872)
  })
  it('has at most three blasts in the air on any frame', () => {
    const fires = of(one, 'bolt-fire')
    const bursts = of(one, 'bolt-hit')
    let most = 0
    for (let f = 1362; f <= 1920; f++) most = Math.max(most, fires.filter((x) => x <= f).length - bursts.filter((x) => x <= f).length)
    expect(most).toBeGreaterThan(0)
    expect(most).toBeLessThanOrEqual(3)
  })
  it('presses no key again that a blast has burned, and lets no blast burst on M, Enter or Backspace', () => {
    const presses = one.filter((e) => e.name === 'key-press').map((e) => ({ frame: e.frame, key: keyOf(e.x, e.y) }))
    const again: string[] = []
    const kept: string[] = []
    for (const b of one.filter((e) => e.name === 'bolt-hit')) {
      const key = keyOf(b.x, b.y)
      if (['m', 'enter', 'backspace'].includes(key)) kept.push(`${key} on ${b.frame}`)
      if (key === 'space' || key === 'the deck') continue
      for (const p of presses) if (p.key === key && p.frame > b.frame) again.push(`${key} burned on ${b.frame}, pressed on ${p.frame}`)
    }
    expect(again).toEqual([])
    expect(kept).toEqual([])
  })
  it('drops one slab only and blows up both turrets after it', () => {
    expect(of(one, 'slab-drop').length).toBe(1)
    expect(of(one, 'turret-blow').length).toBe(2)
    expect(Math.min(...of(one, 'turret-blow'))).toBeGreaterThan(1920)
  })
})
