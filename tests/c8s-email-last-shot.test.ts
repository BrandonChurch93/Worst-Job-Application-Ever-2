import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { preparePages } from '../src/pages'
import { SOLO, soloForce } from '../src/pages/step1/solo'
import { seats } from '../src/pages/step1/keyboard'
import { cutOfBuild } from '../tools/lib/cut-build.mjs'

// The film's trial of step 1 with one Email field: the last shot before Enter bursts on the key beside him (December 2; it stood on T, two rows off him, near him by figure only).
// New expectations only; the kept tests of step 1 are not touched by this file.

const load = (file: string): Promise<any> => {
  if (file === '/src/film/cut.ts') return import('../src/film/cut')
  if (file === '/src/pages/index.ts') return import('../src/pages')
  if (file === '/src/stage/stage.ts') return import('../src/stage/stage')
  throw new Error(`the test loads no ${file}`)
}

interface Event { frame: number; name: string; x: number; y: number }
let one: Event[] = []
const keyOf = (x: number, y: number): string => seats.find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h)?.name ?? 'the deck'
const of = (name: string): number[] => one.filter((e) => e.name === name).map((e) => e.frame)

beforeAll(async () => {
  await preparePages()
  soloForce('one')
  const { list } = await cutOfBuild(load)
  soloForce(null)
  const unit = list.units.find((u: { id: string }) => u.id === 'step1')
  one = list.events.filter((e: Event) => e.frame >= unit.first && e.frame <= unit.last)
}, 240_000)
afterAll(() => soloForce(null))

describe('the last shot before Enter', () => {
  it('bursts on frame 1864 on b, the key beside the n he pressed the frame before', () => {
    const bursts = one.filter((e) => e.name === 'bolt-hit' && e.frame < 1872)
    const last = bursts[bursts.length - 1]!
    expect(last.frame).toBe(1864)
    expect(keyOf(last.x, last.y)).toBe('b')
    const presses = one.filter((e) => e.name === 'key-press' && e.frame < 1864)
    const before = presses[presses.length - 1]!
    expect(before.frame).toBe(1863)
    expect(keyOf(before.x, before.y)).toBe('n')
  })
  it('is the left gun\'s, fired on 1821, and lands where it is written', () => {
    const shot = SOLO.shots[SOLO.shots.length - 1]!
    expect(shot.from).toBe(0)
    expect([shot.fire + 1140, shot.lands + 1140]).toEqual([1821, 1864])
    expect(shot.on).toEqual([1004, 952])
    expect(of('bolt-fire')).toContain(1821)
  })
  it('moves no other shot: sixteen landings on the frames they stood on', () => {
    expect(of('bolt-hit').filter((f) => f < 1920)).toEqual([1451, 1512, 1570, 1610, 1646, 1672, 1734, 1741, 1758, 1772, 1772, 1789, 1836, 1839, 1853, 1864])
    expect(of('bolt-fire').filter((f) => f < 1920).sort((a, b) => a - b)).toEqual([1433, 1474, 1546, 1582, 1621, 1630, 1676, 1703, 1730, 1734, 1757, 1768, 1793, 1804, 1821, 1848])
  })
  it('is no burst on a key he has still to press: Enter alone is pressed after it', () => {
    const later = one.filter((e) => e.name === 'key-press' && e.frame > 1864 && e.frame < 1920)
    expect(later.map((e) => keyOf(e.x, e.y))).toEqual(['enter'])
  })
})
