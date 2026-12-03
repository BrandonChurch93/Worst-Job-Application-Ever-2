import { describe, expect, it } from 'vitest'
import { frameAt } from '../src/boss/fight/score'
import { fightContacts, fightLimbsIn, fightPlaceIn, fightPoseIn, fightSkids } from '../src/boss/fight/choreo'

// The sheet critic, 5:13 PM MT December 2: "he moves on each of the four, 40 px or more at 960 between gather (9408, 9415, 9422, 9429) and contact (9411, 9418,
// 9425, 9432), no two moves alike"; "one of the four is met and not dodged: the foot stops on his gloves and he is driven back 20 px or more". The owner, note
// 013: "some of the scenes look like an exact copy from one another". As committed before he hopped back 34 px four times.
describe('round two: the four stamps (46.4 to 46.4a) answered four unlike ways', () => {
  const S = ['46.4', '46.4e', '46.4+', '46.4a'].map((b) => frameAt(b))
  const at = (f: number): [number, number, number] => fightPlaceIn(f)!
  it('the four land on own 9411, 9418, 9425 and 9432, and the backfist of 47.1 on 9439 where it did', () => {
    expect(S).toEqual([9411, 9418, 9425, 9432])
    expect(frameAt('47.1')).toBe(9439)
    // His height above the ground under him, not above the page's flat floor: the slabs lie at other heights on other trees (wiring MEASURED 42 for 38 on
    // a4eee659, 9:34 PM MT; his height less the ground is 57 on both).
    expect(at(9439).slice(0, 2).map((v) => Math.round(v))).toEqual([627, 430])
    expect(at(9439)[2] - fightPoseIn(9439)!.ground).toBeCloseTo(57, 1)
    expect(fightContacts().length).toBe(37)
  })
  it('he stands still on the fourth frame before each (where the machine reads his place) and is 80 units of the page or more away as each of the first three lands', () => {
    for (const f of S) expect(Math.hypot(at(f - 3)[0] - at(f - 4)[0], at(f - 3)[1] - at(f - 4)[1]), `still before ${f}`).toBeLessThanOrEqual(4)
    for (const f of S.slice(0, 3)) expect(Math.hypot(at(f)[0] - at(f - 3)[0], at(f)[1] - at(f - 3)[1], at(f)[2] - at(f - 3)[2]), `the move at ${f}`).toBeGreaterThanOrEqual(80)
  })
  it('no two alike: a hop back west, a slide east low and leant far back, a back handspring west upside down and high, and a stamp met', () => {
    const [hop, slide, spring, met] = S as [number, number, number, number]
    // The hop: away from the machine, upright, his feet under him again as it lands.
    expect(at(hop)[0] - at(hop - 3)[0]).toBeLessThanOrEqual(-80)
    expect(Math.abs(fightPoseIn(hop)!.lean)).toBeLessThan(0.5)
    // The slide: toward the machine, his middle lower than standing, leant back 50 degrees or more.
    expect(at(slide)[0] - at(slide - 3)[0]).toBeGreaterThanOrEqual(120)
    expect(at(slide)[2]).toBeLessThan(at(slide - 4)[2] - 15)
    expect(fightPoseIn(slide)!.lean).toBeGreaterThan(0.87)
    // The handspring: away again, his middle 100 units or more above the floor and he upside down (turned 150 to 210 degrees) as the forelegs land.
    expect(at(spring)[0] - at(spring - 3)[0]).toBeLessThanOrEqual(-80)
    expect(at(spring)[2]).toBeGreaterThanOrEqual(100)
    expect(Math.abs(fightPoseIn(spring)!.lean - Math.PI)).toBeLessThan(Math.PI / 6)
    // The fourth is met: he does not leave. Both gloves are over his head as it lands, and it drives him back 40 units or more over the next two frames, his shoes ploughing the floor.
    expect(Math.hypot(at(met)[0] - at(met - 3)[0], at(met)[1] - at(met - 3)[1])).toBeLessThanOrEqual(20)
    for (const h of fightPoseIn(met)!.hands) expect(h[1]).toBeGreaterThanOrEqual(58)
    expect(at(met)[0] - at(met + 2)[0]).toBeGreaterThanOrEqual(40)
    expect(at(met + 1)[0]).toBeLessThan(at(met)[0] - 20)
    expect(fightSkids().some((k) => k.from === met && k.to === met + 2), 'his shoes plough the floor from the frame it lands to two frames after').toBe(true)
  })
  it('no limb is over its own length on any frame of the four (arm 43, leg 40)', () => {
    for (let f = S[0]! - 4; f <= S[3]! + 4; f++) fightLimbsIn(f)!.forEach((l, n) => expect(l[1], `limb ${n} on ${f}`).toBeLessThanOrEqual((n < 2 ? 43 : 40) + 0.5))
  })
})
