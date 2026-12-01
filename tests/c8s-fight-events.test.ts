import { describe, expect, it } from 'vitest'
import { BLASTS, FIGHT, fightContacts, fightPlaceAt } from '../src/boss/fight/choreo'
import { ESCAPES, HEAVY, STRUCK, fightEventCounts, fightEvents, fightEventsIn } from '../src/boss/fight/events'
import { STAB, SWIPE } from '../src/boss/film/act'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { CUE } from '../src/boss/film/cues'
import { legsAt } from '../src/boss/film/top'
import { boltAt } from '../src/boss/look1/marks'
import { BLOWS } from '../src/cursor/film/blows'

describe('the events of round two', () => {
  it('counts against the cue tables: one for each blow, each blast fired, each blast that hits, each escape, each shot struck aside, the one blow he takes', () => {
    const n = fightEventCounts()
    const hand = BLOWS.filter((b) => b.kind !== 'blast')
    expect(n['fight-fist-light'] + n['fight-fist-heavy']).toBe(hand.filter((b) => b.kind === 'punch').length)
    expect(n['fight-foot-light'] + n['fight-foot-heavy']).toBe(hand.filter((b) => b.kind === 'kick').length)
    expect(n['fight-fist-heavy'] + n['fight-foot-heavy']).toBe(hand.filter((b) => b.force >= HEAVY).length)
    expect(n['fight-blast-fire']).toBe(BLASTS.length)
    expect(n['fight-blast-hit']).toBe(BLOWS.filter((b) => b.kind === 'blast').length)
    expect(n['fight-blast-hit']).toBe(n['fight-blast-fire'])
    expect(n['fight-parry']).toBe(fightContacts().filter((c) => c.kind === 'parry').length)
    expect(n['fight-escape']).toBe(ESCAPES.length)
    expect(n['fight-struck']).toBe(STRUCK.length)
    expect(n).toEqual({ 'fight-fist-light': 14, 'fight-fist-heavy': 8, 'fight-foot-light': 2, 'fight-foot-heavy': 6, 'fight-blast-fire': 15, 'fight-blast-hit': 15, 'fight-parry': 7, 'fight-escape': 9, 'fight-struck': 1 })
    expect(fightEvents().length).toBe(77)
  })
  it('each blow that lands has its event on its frame, at its place, with its limb and its strength', () => {
    const all = fightEvents()
    for (const b of BLOWS) {
      const e = all.filter((x) => x.frame === b.frame && x.x === b.x && x.y === b.y && x.force === b.force)
      expect(e.length, `blow at ${b.frame}`).toBe(1)
      if (b.kind === 'blast') expect(e[0]!.name).toBe('fight-blast-hit')
      else { expect(e[0]!.limb).toBe(b.kind === 'kick' ? 'foot' : 'fist'); expect(e[0]!.name).toBe(`fight-${e[0]!.limb}-${b.force >= HEAVY ? 'heavy' : 'light'}`) }
    }
  })
  it('each blast leaves his hands before it hits, from where he is', () => {
    const fire = fightEvents().filter((e) => e.name === 'fight-blast-fire'), hit = fightEvents().filter((e) => e.name === 'fight-blast-hit')
    fire.forEach((f, n) => {
      expect(hit[n]!.frame).toBeGreaterThan(f.frame)
      expect(hit[n]!.frame - f.frame).toBeLessThanOrEqual(4)
      const p = fightPlaceAt(f.frame)!
      expect(Math.hypot(p[0] - f.x, p[1] - f.y)).toBeLessThan(1)
    })
  })
  it('all are inside round two, in the order of the film', () => {
    const all = fightEvents()
    for (const [n, e] of all.entries()) {
      expect(e.frame).toBeGreaterThanOrEqual(CUE.ROUND2)
      expect(e.frame).toBeLessThan(CUE.ARMS)
      expect(Number.isInteger(e.frame)).toBe(true)
      if (n) expect(e.frame).toBeGreaterThanOrEqual(all[n - 1]!.frame)
    }
    expect(FIGHT.from).toBe(CUE.ROUND2)
    expect(FIGHT.until).toBe(CUE.ARMS)
  })
  it('asked step by step, every event is given once; nothing outside round two or backwards', () => {
    for (const step of [0.5, 1, 2.5, 7]) {
      const got: string[] = []
      for (let was = CUE.ROUND2 - 40; was < CUE.ARMS + 40; was += step) for (const e of fightEventsIn(was, was + step)) got.push(`${e.frame} ${e.name} ${e.x} ${e.y}`)
      expect(got).toEqual(fightEvents().map((e) => `${e.frame} ${e.name} ${e.x} ${e.y}`))
    }
    expect(fightEventsIn(9200, 9100)).toEqual([])
    expect(fightEventsIn(9200, 9200)).toEqual([])
    expect(fightEventsIn(8000, 8867)).toEqual([])
    expect(fightEventsIn(9667, 9900)).toEqual([])
  })
  it('each escape is an attack of the boss, on the frame and at the place the boss has it, and he is clear of it', () => {
    const at = (what: string): typeof ESCAPES[number][] => ESCAPES.filter((e) => e.what === what)
    expect(at('spear')[0]!.frame).toBe(STAB.lands)
    expect([at('spear')[0]!.x, at('spear')[0]!.y]).toEqual([STAB.point[0], STAB.point[1]])
    for (const e of [...at('rocket'), ...at('shell')]) {
      const b = FILM_BREAKS.filter((r) => r.frame === e.frame && Math.hypot(r.x - e.x, r.y - e.y) < 1)
      expect(b.length, `${e.what} at ${e.frame}`).toBe(1)
      expect(b[0]!.thing).toBe('crater')
    }
    const blade = at('blade')[0]!
    expect(blade.frame).toBeGreaterThanOrEqual(SWIPE.cut[0])
    expect(blade.frame).toBeLessThanOrEqual(SWIPE.cut[1])
    const foot = legsAt(blade.frame)[SWIPE.leg]!.foot
    expect(Math.hypot(foot[0] - blade.x, foot[1] - blade.y)).toBeLessThan(2)
    const bolt = at('bolt')[0]!, fly = boltAt(bolt.frame).fly
    expect(boltAt(bolt.frame - 1).fly).toBeNull()
    expect(Math.hypot(fly!.a[0] - bolt.x, fly!.a[1] - bolt.y)).toBeLessThan(2)
    expect(at('beam').map((e) => e.frame)).toEqual([CUE.BEAMS3 + 12, CUE.BEAMS3 + 34, CUE.BEAMS3 + 56])
    for (const e of at('beam')) { const p = fightPlaceAt(e.frame - 3)!; expect(Math.hypot(p[0] - e.x, p[1] - e.y)).toBeLessThan(1.5) }
    // He was at the attack's place a few frames before, and is not there when it comes. The shell: he stood with both feet on the one flat slab beside the lifted one
    // (the floor ruling), his near foot 42 px from where it lands and inside its crater (58 px).
    for (const e of ESCAPES) {
      const now = fightPlaceAt(e.frame)!
      let near = 1e9
      for (let f = e.frame - 10; f < e.frame; f++) { const p = fightPlaceAt(f)!; near = Math.min(near, Math.hypot(p[0] - e.x, p[1] - e.y)) }
      expect(near, `${e.what} at ${e.frame}: where he was`).toBeLessThan(e.what === 'blade' ? 60 : e.what === 'shell' ? 66 : 30)
      expect(Math.hypot(now[0] - e.x, now[1] - e.y), `${e.what} at ${e.frame}: where he is`).toBeGreaterThan(e.what === 'blade' || e.what === 'spear' ? 30 : 48)
    }
    expect(STRUCK[0]!.frame).toBe(CUE.HIT3)
  })
})
