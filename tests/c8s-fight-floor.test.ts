// Order C8-S9, the floor ruling: the film's floor is slabs that heave and lift, and the fight's poses are drawn on a flat one. The fight lifts what it plants.
import { describe, expect, it } from 'vitest'
import { FIGHT, RIDE, TOE_STAR, fightCarryAt, fightContacts, fightFxAt, fightLiftAt, fightPlaceAt, fightPoseAt } from '../src/boss/fight/choreo'
import { floorHigh, toPage } from '../src/boss/finish/acting'

const UP = Math.PI / 2 - 0.698
// Each sole at a film frame: where it is on the page, how high it is, how high it was drawn, and the floor under it.
function soles(f: number) {
  const p = fightPoseAt(f)!, lift = fightLiftAt(f)
  return [0, 1].map((i) => {
    const c = toPage({ ...p, rise: 1, tip: UP }, p.feet[i]![0], p.feet[i]![1], 0)
    return { z: c.z, drawn: c.z - lift[i]!, floor: floorHigh(c.x, c.y, f), lift: lift[i]! }
  })
}
const FRAMES = Array.from({ length: FIGHT.until - FIGHT.from }, (_, n) => FIGHT.from + n)

describe('C8-S9 the fight stands on the floor as it is', () => {
  it('the floor of round two does heave under him: some planted sole is carried 10 px or more', () => {
    expect(Math.max(...FRAMES.flatMap((f) => soles(f).filter((s) => s.drawn <= RIDE.on).map((s) => Math.abs(s.floor))))).toBeGreaterThan(10)
  })

  it('a sole that is planted lies within 2 px of the floor under that foot, at every frame', () => {
    let planted = 0
    for (const f of FRAMES) for (const s of soles(f)) {
      if (s.drawn > RIDE.on) continue
      planted++
      expect(Math.abs(s.z - s.floor), `frame ${f}: sole ${s.z.toFixed(1)}, floor ${s.floor.toFixed(1)}`).toBeLessThanOrEqual(2)
    }
    expect(planted).toBeGreaterThan(300)
  })

  it('no sole is ever under a slab, planted or in the air', () => {
    for (const f of FRAMES) for (const s of soles(f)) {
      if (s.z >= RIDE.deck) continue
      expect(s.z - s.floor, `frame ${f}: sole ${s.z.toFixed(1)}, floor ${s.floor.toFixed(1)}`).toBeGreaterThanOrEqual(-0.5)
    }
  })

  it('high in the air and on the boss he is free: nothing is added from the deck height up', () => {
    for (const f of FRAMES) for (const s of soles(f)) if (s.drawn >= RIDE.deck) expect(Math.abs(s.lift), `frame ${f}`).toBe(0)
  })

  it('the pose tells the flame where the floor is, and the lens\'s place rides with the body', () => {
    for (const f of FRAMES) {
      const p = fightPoseAt(f)!, [a, b] = fightLiftAt(f)
      if (a === 0 && b === 0) continue
      expect(p.floor, `frame ${f}`).toBeCloseTo(floorHigh(p.x, p.y, f), 6)
      expect(Number.isFinite(fightPlaceAt(f)![2])).toBe(true)
    }
  })

  it('no blow leaves its mark: the flash of a fist, a shoe or a parry is drawn where the list has it plus what the floor lifts that limb by, and that is never more than the floor under him', () => {
    let limbs = 0
    for (const c of fightContacts()) {
      if (c.kind === 'blast') continue
      limbs++
      const up = fightCarryAt(c.frame), [a, b] = fightLiftAt(c.frame)
      // The lists are whole px (half a px of rounding). A fist's star stands at most 9 px past the row (the knuckles); a wide flash round a shoe 8 px behind its sole.
      // A shoe that lands level has its star moved to the toe as drawn (`TOE_STAR`): that move is taken off before the measure.
      const toe = TOE_STAR[c.frame] ?? [0, 0]
      const far = (h: { x: number; y: number; z: number }): number => Math.hypot(h.x - toe[0] - c.x, h.y - c.y, h.z - toe[1] - c.z - up)
      // A fist's WIDE flash has its middle 12 px back from the knuckles along the blow (behind the glove, off the edge of the thing struck).
      const hit = fightFxAt(c.frame).hits.find((h) => h.limb && far(h) <= (h.big ? 12.51 : 9.51))
      expect(hit, `frame ${c.frame}`).toBeDefined()
      expect(Math.abs(up), `frame ${c.frame}`).toBeLessThanOrEqual(Math.max(Math.abs(a), Math.abs(b)) + 0.01)
    }
    expect(limbs).toBeGreaterThanOrEqual(24)
  })

  it('a foot in the air is not thrown about by the slabs it passes: its lift moves 12 px a frame at most unless it must clear one', () => {
    for (const f of FRAMES.slice(1)) {
      const now = soles(f), before = soles(f - 1)
      for (const i of [0, 1]) {
        const s = now[i]!, q = before[i]!
        if (s.drawn <= RIDE.on || q.drawn <= RIDE.on) continue
        // It had to be lifted to clear the slab under it: that is the floor's doing.
        if (s.z - s.floor <= RIDE.clear + 0.01 || q.z - q.floor <= RIDE.clear + 0.01) continue
        // A foot that comes down fast lets go of its lift as fast: only a lift that moves more than the foot itself is a throw.
        expect(Math.abs(s.lift - q.lift), `frame ${f}`).toBeLessThanOrEqual(12 + Math.abs(s.drawn - q.drawn))
      }
    }
  })
})
