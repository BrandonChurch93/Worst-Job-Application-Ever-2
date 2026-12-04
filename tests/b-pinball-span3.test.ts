import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import { FLIP, FLIP_REACH, table } from '../src/table/layout'
import { ballAt, frameOf, rateAt, take, trackAt } from '../src/scenes/pinball/kit/path'

const flipper = table.flippers.find((f) => f.id === 'street.flipper.right')!
const gap = (n: number): number => {
  const b = ballAt(n)
  const a = (trackAt('flipper.' + flipper.index, n) * Math.PI) / 180
  const d = [-Math.cos(a), Math.sin(a)]
  const rel = [b.x - flipper.pivot[0]!, b.y - flipper.pivot[1]!]
  const s = Math.max(0, Math.min(FLIP_REACH, rel[0]! * d[0]! + rel[1]! * d[1]!))
  return Math.hypot(rel[0]! - d[0]! * s, rel[1]! - d[1]! * s) - 0.5 - FLIP.radius - ((FLIP.tip - FLIP.radius) * s) / FLIP_REACH
}

describe('the pinball take, from the firehouse to the first click', () => {
  it('holds him in the firehouse no more frames than the plan allows and kicks him at full speed', () => {
    const slam = frameOf('houseSlam')
    const kick = frameOf('houseKick')
    expect(kick - slam).toBeLessThanOrEqual(plan.houseHold.v)
    for (let n = slam; n < kick; n++) expect(ballAt(n).st).toBe('house')
    expect(ballAt(kick).speed).toBeGreaterThan(take.full - 0.5)
    expect(frameOf('houseThump.2') - frameOf('houseThump.1')).toBe(plan.thumpFrames.v[1]! - plan.thumpFrames.v[0]!)
    expect(frameOf('houseLeaf') - slam).toBe(plan.leafAfter.v)
    expect(take.names.find((e) => e.name === 'houseSlam')!.t * take.fps).toBeCloseTo(slam, 4)
    expect(frameOf('shot3.2')).toBe(kick)
  })

  it('stops him under the door leaf, deeper than the mouth, and brings him forward to the mouth before the kick', () => {
    const slam = frameOf('houseSlam')
    const out = frameOf('houseOut')
    const door = table.openings.find((o) => o.id === 'street.firehouse.door')!
    const mouth = door.a[1]! + 0.5
    for (let n = slam; n <= out - plan.houseOutFrames.v; n++) expect(ballAt(n).y).toBeCloseTo(mouth - plan.houseIn.v, 4)
    expect(ballAt(out).y).toBeCloseTo(mouth, 4)
    const stop = table.targets.find((o) => o.id === plan.houseStop.v)!
    expect(ballAt(slam).x).toBeCloseTo(stop.box[0]! + stop.box[2]! + 0.5, 4)
    expect(ballAt(slam - 1).speed).toBeGreaterThan(take.full * plan.crackLeast.v)
    expect(ballAt(out).x).toBeCloseTo((door.a[0]! + door.b[0]!) / 2, 4)
    expect(frameOf('s03')).toBe(slam - plan.slamAfter.v)
    expect(out).toBe(frameOf('houseKick') - plan.houseOut.v + plan.houseOutFrames.v)
    expect(out).toBeLessThan(frameOf('houseKick'))
  })

  it('strikes Student Loans on the frame of the kick while its switch is on', () => {
    if (plan.loansOn.v) expect(frameOf('loansBlow')).toBe(frameOf('houseKick'))
    else expect(take.frames.loansBlow).toBeUndefined()
  })

  it('keeps the order: kick, slingshot, top wall, landing, click, border', () => {
    const order = ['houseKick', 'slingHazard', 'wallTop', 'try3Land', 'click1', 's04'].map(frameOf)
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    expect(frameOf('s04') - frameOf('click1')).toBeGreaterThanOrEqual(9)
    expect(take.length).toBeGreaterThanOrEqual(frameOf('s04'))
  })

  it('slows the film from the frame of the top wall blow, in the planned frames, to the planned rate, and runs true from the click', () => {
    const begin = frameOf('slowBegin')
    expect(begin).toBe(frameOf('wallTop'))
    expect(rateAt(begin)).toBe(1)
    expect(frameOf('slowFull') - begin).toBe(plan.slowFrames.v)
    for (let n = begin; n < frameOf('slowFull'); n++) expect(rateAt(n + 1)).toBeLessThan(rateAt(n))
    for (let n = frameOf('slowFull'); n < frameOf('click1'); n++) expect(rateAt(n)).toBeCloseTo(plan.slowRate.v, 9)
    expect(frameOf('slowEnd')).toBe(frameOf('click1') - 1)
    expect(rateAt(frameOf('click1'))).toBe(1)
    expect(frameOf('slowFull')).toBeLessThan(frameOf('try3Land'))
  })

  it('never slows him in the slowed film: his own speed stays near full from the kick to the landing', () => {
    for (let n = frameOf('houseKick'); n < frameOf('try3Land'); n++) expect(ballAt(n).speed).toBeGreaterThan(take.full * 0.95)
  })

  it('keeps the flipper still until he lands, and under his middle from the landing to the click', () => {
    const land = frameOf('try3Land')
    const click = frameOf('click1')
    for (let n = 0; n < land; n++) expect(trackAt('flipper.' + flipper.index, n)).toBe(FLIP.rest)
    for (let n = land; n < click; n++) expect(Math.abs(gap(n))).toBeLessThan(0.002)
    expect(trackAt('flipper.' + flipper.index, click - 1)).toBeCloseTo(FLIP.rest + plan.landSag.v, 6)
    expect(click - land).toBeGreaterThanOrEqual(35)
  })

  it('gives the fall of his speed on the flipper a named cause, and rolls him on at about half speed', () => {
    const sag = take.causes.find((c) => c.name === 'flipperSag')!
    expect(sag.n0).toBe(frameOf('try3Land'))
    for (let n = sag.n1 + 2; n < frameOf('click1'); n++) {
      const v = ballAt(n).speed / take.full
      expect(v).toBeGreaterThan(0.45)
      expect(v).toBeLessThan(0.6)
      expect(ballAt(n).speed).toBeGreaterThanOrEqual(ballAt(n - 1).speed - 1e-9)
    }
  })

  it('snaps the flipper up on the click and bats him away at full speed', () => {
    const click = frameOf('click1')
    expect(ballAt(click).speed).toBeGreaterThan(take.full - 0.5)
    expect(trackAt('flipper.' + flipper.index, click + 5)).toBe(FLIP.up)
    expect(trackAt('flipper.' + flipper.index, click + 1)).toBeLessThan(trackAt('flipper.' + flipper.index, click))
  })
})
