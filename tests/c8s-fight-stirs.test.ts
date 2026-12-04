// THE STIRS of bars 24 to 26 of the 53-bar cut: a trial behind a switch (kit/fight-hero-even.ts). Off, nothing changes; on, the plain arrow lying
// pinned at his waking place pulls for the edge and gains nothing, lifts his point and drops it, looks back, and shakes before the grip.
// Frames are scene frames of the 53-bar cut. With ZZ_OUT set the figures are written to that file.
import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { at, today } from '../src/scenes/fight/clock/plan53'
import { heroEvenAt, heroEvenSpot } from '../src/scenes/fight/kit/fight-hero-even'
import { WAKE, heroAt } from '../src/scenes/fight/kit/fight-hero-keys'
import { LENGTH } from '../src/scenes/fight/kit/fight-moves'

const AWAY = Math.PI * 0.62, DEG = 180 / Math.PI
const on = (n: number) => heroEvenAt(n, true)!
const far = (n: number): number => Math.hypot(on(n).plain!.x - WAKE.x, on(n).plain!.y - WAKE.y)
const lean = (n: number): number => on(n).pose.lean * DEG
const A = { from: at('24.1'), to: at('25.1') }, B = { from: at('25.3'), to: at('26.3') - 4 }
const inside = (n: number): boolean => (n > A.from && n < A.to) || (n > B.from && n < B.to)

describe('the stirs of bars 24 to 26 (a trial behind a switch)', () => {
  it('off, every frame is as before; on, every frame outside the two stretches and the first and last frame of each is as before', () => {
    let changed = 0
    for (let n = at('21.1') - 2; n <= at('33.1') + 2; n += 0.5) {
      expect(heroEvenAt(n, false)).toEqual(heroEvenAt(n))
      expect(heroEvenSpot(n, false)).toEqual(heroEvenSpot(n))
      // the carried bars answer up to his leap of 28.4+; the leap itself is the new keys'
      if (n <= at('28.4+') && n >= at('21.1')) expect(heroEvenAt(n)).toEqual(heroAt(today(n)!.frame))
      if (!inside(n)) expect(heroEvenAt(n, true), `frame ${n}`).toEqual(heroEvenAt(n))
      else if (JSON.stringify(heroEvenAt(n, true)) !== JSON.stringify(heroEvenAt(n))) changed++
    }
    expect(changed).toBeGreaterThan(300)
  })

  it('he is the plain arrow in every stirred frame: no limb, his own length, never further than the pull from his waking place, no lift from 25.1 on', () => {
    for (let n = A.from; n <= B.to; n++) {
      if (!inside(n)) continue
      const s = on(n)
      expect(s.plain, `frame ${n}`).not.toBeNull()
      expect(s.limbs).toBe(0)
      expect(s.pose.arms).toBe(0)
      expect(s.pose.legs).toBe(0)
      expect(s.pose.stretch).toBeGreaterThanOrEqual(LENGTH.least)
      expect(s.pose.stretch).toBeLessThanOrEqual(LENGTH.most)
      expect(s.wear).toBe(3)
      expect(far(n), `frame ${n}`).toBeLessThanOrEqual(12.01)
      if (n >= B.from) { expect(s.plain!.up).toBe(0); expect(s.pose.ground, `frame ${n}`).toBeCloseTo(3, 6); expect(far(n)).toBeLessThanOrEqual(4.01) }
      else { expect(s.plain!.up).toBeLessThanOrEqual(0.1321); expect(s.pose.ground).toBeLessThanOrEqual(8.001) }
    }
  })

  it('THE TAB: 24.1 the turn ends on the edge within eight frames; 24.2 he gains 12 pixels in six frames and has lost them ten frames on; 24.3 his point lifts in eight frames and shakes; 24.4 it is down in three and he lies dead still to the bar line', () => {
    expect(lean(at('24.1') + 4) - AWAY * DEG).toBeCloseTo(0.4 * DEG, 3)
    for (let n = at('24.1') + 8; n <= at('24.2'); n++) { expect(lean(n)).toBeCloseTo(AWAY * DEG, 6); expect(far(n)).toBeLessThan(0.01); expect(on(n).pose.ground).toBeCloseTo(3, 6) }
    expect(far(at('24.2') + 6)).toBeCloseTo(12, 3)
    for (let n = at('24.2') + 1; n <= at('24.2') + 6; n++) expect(far(n)).toBeGreaterThan(far(n - 1))
    for (let n = at('24.2') + 7; n <= at('24.2') + 16; n++) expect(far(n)).toBeLessThan(far(n - 1))
    expect(far(at('24.2') + 16)).toBeLessThan(0.01)
    // toward the left edge: he has gone left on the page
    expect(on(at('24.2') + 6).plain!.x).toBeLessThan(WAKE.x - 10)
    const up = (n: number): number => on(n).plain!.up
    expect(up(at('24.3'))).toBe(0)
    for (let n = at('24.3') + 1; n <= at('24.3') + 8; n++) expect(up(n)).toBeGreaterThan(up(n - 1))
    expect(up(at('24.3') + 8)).toBeCloseTo(0.12, 6)
    for (let n = at('24.3') + 9; n < at('24.4'); n++) { expect(Math.abs(up(n) - 0.12)).toBeLessThanOrEqual(0.0121); expect(JSON.stringify(on(n)), `shaking, ${n}`).not.toBe(JSON.stringify(on(n - 1))) }
    expect(up(at('24.4') + 3)).toBe(0)
    for (let n = at('24.4') + 4; n < at('25.1'); n++) expect(on(n), `still, ${n}`).toEqual(on(at('24.4') + 3))
  })

  it('THE LOOK: from 25.3 his point turns 135 degrees flat on the floor over one beat, a little more on each frame, and is held to 26.1', () => {
    for (let n = B.from + 2; n <= at('25.4'); n++) expect(lean(n)).toBeLessThan(lean(n - 1))
    expect(lean(at('25.4'))).toBeCloseTo((AWAY - Math.PI * 0.75) * DEG, 6)
    for (let n = B.from; n <= at('25.4'); n++) { expect(far(n), `on his place, ${n}`).toBeLessThan(1); expect(Math.abs(lean(n) - lean(n - 1)), `turn, ${n}`).toBeLessThanOrEqual(8) }
    for (let n = at('25.4'); n < at('26.1'); n++) { expect(on(n)).toEqual(on(at('25.4'))); expect(far(n)).toBeLessThan(0.01) }
  })

  it('THE SHAKE: from 26.1 he trembles across his heading, 1 pixel either way growing to 4, no two frames alike, and is back on the edge\'s way for the grip', () => {
    expect(far(at('26.1'))).toBeCloseTo(1, 2)
    let most = 0
    for (let n = at('26.1') + 1; n < B.to; n++) { expect(JSON.stringify(on(n)), `frame ${n}`).not.toBe(JSON.stringify(on(n - 1))); most = Math.max(most, far(n)) }
    expect(most).toBeGreaterThan(3.8)
    // The swing back: no frame turns him more than 20 degrees, and the last stirred frame is within 6 degrees of the grip's heading.
    for (let n = at('26.1') + 1; n <= B.to; n++) expect(Math.abs(lean(n) - lean(n - 1)), `turn, ${n}`).toBeLessThanOrEqual(20)
    expect(Math.abs(lean(B.to - 1) - AWAY * DEG)).toBeLessThanOrEqual(6)
    expect(heroEvenAt(B.to, true)).toEqual(heroEvenAt(B.to))
    expect(heroEvenAt(at('26.3'), true)).toEqual(heroEvenAt(at('26.3')))
  })

  it('prints his place, turn and tip on the frames about each stir', () => {
    const r = (v: number): string => v.toFixed(1)
    const rows: string[] = ['THE STIRS (a trial, switch on), 53-bar cut, scene frames: his middle on the page, pixels from his waking place, height, where his point shows (lean, degrees), tip of his plane, turn since the frame before']
    for (const [name, a, b] of [['24.1', 0, 9], ['24.2', 0, 22], ['24.3', 0, 12], ['24.4', -2, 5], ['25.3', 0, 30], ['26.1', -1, 6], ['26.3', -16, 0]] as const) {
      rows.push(`-- ${name}`)
      for (let n = at(name) + a; n <= at(name) + b; n++) { const s = on(n); rows.push(`${n}  (${r(s.plain?.x ?? NaN)},${r(s.plain?.y ?? NaN)})  off ${s.plain ? r(far(n)) : '-'}  high ${r(s.pose.ground)}  lean ${r(lean(n))}  tip ${(s.plain?.up ?? 0).toFixed(3)}  turn ${r(lean(n) - lean(n - 1))}${s.plain ? '' : '  (arm out: the carried keys)'}`) }
    }
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, rows.join('\n') + '\n')
    expect(rows.length).toBeGreaterThan(90)
  })
})
