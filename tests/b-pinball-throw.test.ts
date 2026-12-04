import { describe, expect, it } from 'vitest'
import hammer from '../src/scenes/pinball/take-hammer.json'
import thrown from '../src/scenes/pinball/take-throw.json'
import joined from '../src/scenes/pinball/take-throw-sling.json'
import plan from '../src/scenes/pinball/take-plan-throw.json'

// frames between the blows of the firehouse's hammer (ruling T128 a 6)
const APART = 6
// most frames from the steel ball's blow to the second click: the stretch that was a trickle of 24 frames in the hammer lay
const SOON = 8
// part of a frame within which a blow's touch lies before its film picture (ruling T127 vv)
const NEAR = 0.25

const at = thrown.frames as Record<string, number>
const even = (name: string): boolean => at[name]! % 2 === 0
const touch = (name: string): number => thrown.names.find((x) => x.name === name)!.t * thrown.fps

describe('the pinball take, the throw lay', () => {
  it('keeps every name of the hammer lay and names the steel ball\'s meeting with the slingshot', () => {
    for (const name of Object.keys(hammer.frames)) expect(at[name], name).toBeTypeOf('number')
    expect(at.steelKick).toBeGreaterThan(at.steelHit!)
    expect(at.steelHome).toBeGreaterThan(at.steelKick!)
  })

  it('lands the hammer\'s five blows six frames apart on film pictures', () => {
    const blows = ['houseSlam', ...plan.thumpFrames.v.map((_, i) => 'houseThump.' + (i + 1)), 'houseKick']
    for (const name of blows) expect(even(name), name).toBe(true)
    blows.slice(1).forEach((name, i) => expect(at[name]! - at[blows[i]!]!, name).toBe(APART))
  })

  it('throws him from the steel ball\'s blow onto the flipper and into the click with no trickle', () => {
    expect(at.click2! - at.steelHit!).toBeLessThanOrEqual(SOON)
    expect(at.flipperOn).toBeGreaterThan(at.steelHit!)
    expect(at.flipperOn).toBeLessThan(at.click2!)
    const leg = thrown.legs.find((l) => Math.abs(l.t - touch('steelHit') / thrown.fps) < 1e-6 && l.k === 'free')!
    const pace = Math.hypot(leg.v![0]!, leg.v![1]!)
    expect(pace).toBeGreaterThan(thrown.full * 0.9)
    expect(pace).toBeLessThanOrEqual(thrown.full)
  })

  it('has the steel ball\'s blow and the clicks on film pictures, the blow\'s touch and the second click\'s within a quarter frame', () => {
    for (const name of ['steelHit', 'click1', 'click2', 'click3']) expect(even(name), name).toBe(true)
    for (const name of ['steelHit', 'click2', 'click3']) expect(at[name]! - touch(name), name).toBeLessThanOrEqual(NEAR)
  })

  it('sends the steel ball on into the slingshot and home in three legs', () => {
    const steel = thrown.steel[0]!
    expect(steel.legs.length).toBe(3)
    expect(steel.legs[1]!.t * thrown.fps).toBeCloseTo(touch('steelHit'), 3)
    expect(steel.legs[2]!.t * thrown.fps).toBeCloseTo(touch('steelKick'), 3)
    expect(plan.steelWeight.v).toBeGreaterThan(1)
  })

  it('turns the headquarters\' door for its second blow from s05, quickening, in the joined take only', () => {
    expect(thrown.tracks.door.length).toBe(joined.tracks.door.length - 3)
    const [spin, strike, fade] = joined.tracks.door.slice(-3)
    expect(spin!.t * joined.fps).toBeCloseTo((joined.frames as Record<string, number>).s05!, 3)
    expect(spin!.a[1]).toBe(0)
    expect(spin!.a[2]).toBeGreaterThan(0)
    expect(strike!.a[1]).toBeGreaterThan(0)
    expect(strike!.a[2]).toBeGreaterThan(0)
    expect(fade!.t).toBeGreaterThan(strike!.t)
    expect((joined.frames as Record<string, number>).doorSling).toBeGreaterThan((joined.frames as Record<string, number>).hqStrike!)
  })
})
