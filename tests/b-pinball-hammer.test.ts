import { describe, expect, it } from 'vitest'
import old from '../src/scenes/pinball/take.json'
import hammer from '../src/scenes/pinball/take-hammer.json'
import plan from '../src/scenes/pinball/take-plan-hammer.json'

// frames from his landing in the cup within which the plunger's tip is on him (ruling T127 n 1)
const SOON = 4
// frames within which the flipper takes him and throws him (ruling T127 n 4)
const ONE_MOVE = 4

const at = hammer.frames as Record<string, number>
const even = (name: string): boolean => at[name]! % 2 === 0

describe('the pinball take, the hammer lay', () => {
  it('keeps every name of the take of 694 frames', () => {
    for (const name of Object.keys(old.frames)) expect(at[name], name).toBeTypeOf('number')
    expect(hammer.length).toBeLessThan(old.length)
  })

  it('has the plunger on him at once and the four banks of lamps awake by his landing', () => {
    expect(at.plungerBlow! - at.cupCatch!).toBeLessThanOrEqual(SOON)
    const lamps = ['lampPlate', 'lampStreet', 'lampOffice', 'lampCorporate'].map((n) => at[n]!)
    lamps.forEach((n, i) => { if (i > 0) expect(n).toBeGreaterThan(lamps[i - 1]!) })
    expect(lamps[lamps.length - 1]).toBe(at.cupCatch)
  })

  it('lands the slam and each blow of the leaf on a film picture, the blows nearer each time, the kick after the last', () => {
    const blows = plan.thumpFrames.v.map((_, i) => 'houseThump.' + (i + 1))
    for (const name of ['houseSlam', ...blows]) expect(even(name), name).toBe(true)
    const frames = [...blows.map((n) => at[n]!), at.houseKick!]
    const apart = frames.slice(1).map((n, i) => n - frames[i]!)
    apart.forEach((d, i) => { if (i > 0) expect(d).toBeLessThan(apart[i - 1]!) })
    expect(at.houseOut).toBeLessThan(at.houseKick!)
    expect(at['houseThump.1']! - at.houseSlam!).toBe(plan.leafAfter.v)
  })

  it('drives him an equal share of the way to the mouth on each blow of the leaf', () => {
    const held = hammer.legs.filter((l) => l.st === 'house' && l.k === 'hold').map((l) => l.p![1]!)
    expect(held.length).toBe(plan.thumpFrames.v.length + 1)
    const steps = held.slice(1).map((y, i) => y - held[i]!)
    for (const s of steps) expect(s).toBeCloseTo(plan.houseIn.v / steps.length, 4)
  })

  it('takes him and throws him in one move of the flipper, the clicks on film pictures', () => {
    expect(at.click3! - at.click2!).toBeLessThanOrEqual(ONE_MOVE)
    for (const name of ['catchHeld', 'doorLit', 'windUp', 'shot4.5']) {
      expect(at[name]).toBeGreaterThanOrEqual(at.click2!)
      expect(at[name]).toBeLessThanOrEqual(at.click3!)
    }
    for (const name of ['click1', 'click2', 'click3']) expect(even(name), name).toBe(true)
    expect(at.s05! - at.click3!).toBe(old.frames.s05 - old.frames.click3)
  })
})
