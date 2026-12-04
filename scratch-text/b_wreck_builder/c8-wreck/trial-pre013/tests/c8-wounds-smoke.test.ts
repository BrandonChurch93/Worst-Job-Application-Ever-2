// (The Builder, 3:23 PM MT, December 1: the thin smoke at the button in his approved picture: one thin pale column rising from the ground at the upper right of the cap, never across the cap
// face, the word Submit or the words Click to submit. Earlier: the foot of a smoke thread stays at least 40 px clear of the rim of the button.)
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { COLUMNS, SMOKE, smokeAt, smokeClear } from '../src/arena/wounds/smoke'
import { KEEP } from '../src/arena/clear'
import { SIZE } from '../src/boss/look1/pose'
import { WORDS } from '../src/arena/wounds/arrow'

describe('the thin smoke at the Submit button by day', () => {
  it('is one column that leaves the ground at the upper right of the cap, its foot 40 px or more clear of the rim', () => {
    expect(SMOKE.foot[0]).toBeGreaterThan(KEEP.button.x)
    expect(SMOKE.foot[0]).toBeLessThan(KEEP.button.x + SIZE.button.w / 2 + 40)
    expect(SMOKE.foot[1]).toBeLessThan(KEEP.button.y - SIZE.button.h / 2)
    expect(smokeClear().foot).toBeGreaterThanOrEqual(SMOKE.rim)
    expect(SMOKE.rim).toBeGreaterThanOrEqual(40)
  })
  it('never lies across the cap face or the word Submit, seen from above: every puff at its widest sway stays 40 px or more off the button', () => {
    expect(smokeClear().button).toBeGreaterThanOrEqual(40)
    // It rises up the page, away from the button, all the way.
    for (let i = 1; i <= 20; i++) expect(smokeAt(i / 20).y).toBeLessThan(smokeAt((i - 1) / 20).y)
  })
  it('never lies on the words Click to submit: every puff at its widest sway stays 20 px or more off their box', () => {
    expect(SMOKE.words).toBeGreaterThanOrEqual(20)
    expect(smokeClear().words).toBeGreaterThanOrEqual(SMOKE.words)
    // The words' box is the one the wreck keeps clear everywhere else.
    expect(WORDS.half[0]).toBeGreaterThanOrEqual(92)
  })
  it('has a few more thin columns farther along the cut (note 013: scorched and smoking), none left of the button where the arrow walks and kneels, none near the button, the words or his walk', () => {
    expect(COLUMNS[0]).toBe(SMOKE)
    // (The sheet critic on sheet 68: two or three soft columns, unlike in height and lean.)
    expect(COLUMNS.length).toBeGreaterThanOrEqual(2)
    expect(COLUMNS.length).toBeLessThanOrEqual(3)
    for (const c of COLUMNS.slice(1)) {
      const clear = smokeClear(c)
      expect(c.foot[0]).toBeGreaterThan(KEEP.button.x + SIZE.button.w / 2)
      expect(clear.foot).toBeGreaterThanOrEqual(SMOKE.rim)
      expect(clear.button).toBeGreaterThanOrEqual(40)
      expect(clear.words).toBeGreaterThanOrEqual(SMOKE.words)
      expect(clear.walk).toBeGreaterThanOrEqual(SMOKE.walk)
      // All lean the same way: up the page and to the right.
      expect(c.top[0]).toBeGreaterThan(c.foot[0])
      expect(c.top[1]).toBeLessThan(c.foot[1])
      // None denser or wider than the one at the button.
      expect(c.thick).toBeLessThanOrEqual(SMOKE.thick)
      expect(c.half[1]).toBeLessThanOrEqual(SMOKE.half[1])
    }
    expect(smokeClear().walk).toBeGreaterThanOrEqual(SMOKE.walk)
  })
  it('is thin: narrow at the foot, widening as it rises, and each puff weak', () => {
    expect(smokeAt(0).half).toBeLessThanOrEqual(8)
    expect(smokeAt(1).half).toBeGreaterThanOrEqual(3 * smokeAt(0).half)
    expect(smokeAt(1).half).toBeLessThanOrEqual(40)
    const src = readFileSync(new URL('../src/arena/wounds/smoke.ts', import.meta.url), 'utf8')
    expect(src).toMatch(/min\( 0\.4, thick \)/)
    // Gone at the top, and seen only by day from the frame the boss is gone.
    expect(src).toMatch(/1\.0 - smoothstep\( 0\.72, 1\.0, s \) \) \* uOn/)
    expect(src).toContain('uOn: now.seam')
    // It grows as the glow falls, by the wreck's own heat number.
    expect(src).toContain('uHeat: now.heat')
  })
})
