import { describe, expect, it } from 'vitest'
import { BAND, markStuff } from '../src/arena/wounds/stuff'
import { WORDS } from '../src/arena/wounds/arrow'
import { PAGE } from '../src/arena/layout'

// (The Builder, 12:32 AM MT, December 1, on the soot at film frame 10250, seen from above by day.)
describe('the soot round the cut by day', () => {
  const day = markStuff(false, 0).fragmentShader
  it('the grit thins out over about twice the distance it did (34 px), inside the reach the Builder set for it', () => {
    expect(BAND.spray).toBeGreaterThanOrEqual(34 * 1.7)
    expect(BAND.spray).toBeLessThanOrEqual(60)
  })
  it('the chips differ in size three to one or more, are larger than the grit, and stop before the grit does', () => {
    expect(BAND.chip.size[1] / BAND.chip.size[0]).toBeGreaterThanOrEqual(3)
    expect(BAND.chip.cell).toBeGreaterThanOrEqual(2 * BAND.grit)
    expect(BAND.chip.share).toBeLessThan(1)
    expect(BAND.chip.shadow).toBeGreaterThanOrEqual(2)
    expect(BAND.chip.shadow).toBeLessThanOrEqual(8)
  })
  it('neither grit nor chips lie on the words Click to submit or within 10 px of them', () => {
    expect(BAND.clear).toBeGreaterThanOrEqual(10)
    // The words' box, in the arena's frame, stands in the day's soot code with that clearance in front of it.
    const box = `step( ${BAND.clear.toFixed(1)}, length( max( abs( vP - vec2( ${(WORDS.x - PAGE.w / 2).toFixed(1)}, ${(PAGE.h / 2 - WORDS.y).toFixed(1)} ) ) - vec2( ${WORDS.half[0].toFixed(1)}, ${WORDS.half[1].toFixed(1)} ), 0.0 ) ) )`
    expect(day).toContain(`ground *= ${box}`)
    // Both the grit and the chips are laid on that ground.
    expect(day).toMatch(/grainA = [^;]*\* ground/)
    expect(day).toMatch(/chipOn = [^;]*\* ground/)
  })
  it('embers by day: two or three short veins near the rim and no long vein', () => {
    expect(BAND.ember.veins.length).toBeGreaterThanOrEqual(2)
    expect(BAND.ember.veins.length).toBeLessThanOrEqual(3)
    // Short: far under the 150 px at which a vein counts as long.
    expect(2 * BAND.ember.long).toBeLessThanOrEqual(75)
    expect(BAND.ember.rim).toBeGreaterThanOrEqual(0.5)
    expect(BAND.ember.rim).toBeLessThan(1)
    for (const [at, side] of BAND.ember.veins) {
      // Inside the band's length, and not at the button, where the ground must be darkest.
      expect(at!).toBeGreaterThan(-BAND.reach[0] + BAND.ember.long)
      expect(at!).toBeLessThan(BAND.reach[1] - BAND.ember.long)
      expect(Math.abs(at!)).toBeGreaterThanOrEqual(100)
      expect(Math.abs(side!)).toBe(1)
    }
    // The long veins and the joints' long streaks burn only while the day is away.
    for (const line of day.split('\n').filter((l) => /\bveins \* /.test(l) && l.includes('c +='))) expect(line).toContain('( 1.0 - uDay.x )')
    expect(day).not.toMatch(/\* streak \* uDay\.x/)
  })
})
