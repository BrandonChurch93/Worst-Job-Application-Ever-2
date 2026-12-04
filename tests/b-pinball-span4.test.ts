import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import { FLIP, railOf, table, floorZ } from '../src/table/layout'
import { ballAt, frameOf, steelAt, take, trackAt } from '../src/scenes/pinball/kit/path'

const lip = (() => { const o = table.openings.find((x) => x.id === plan.lipOf.v)!; return o.a[0]! > o.b[0]! ? o.a : o.b })()
const flipper = table.flippers.find((f) => f.id === 'street.flipper.right')!

describe('the pinball take, from the first click to the kick back', () => {
  it('names the way in its order and has none of the cut loop', () => {
    const order = ['click1', 'bank.1', 'bank.2', 'signHit', 'steelOut', 'kickBack', 'steelHit'].map(frameOf)
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    for (const gone of ['slingWire', 'wireOn', 'coilIn', 'coilOut', 'heldOn', 'heldOff', 'pressOff', 'wireCross.1', 'wireCross.2', 'shot4.1', 'shot4.2', 'shot4.3']) {
      expect(take.names.some((x) => x.name === gone)).toBe(false)
      expect((take.frames as Record<string, number>)[gone]).toBeUndefined()
    }
    expect(frameOf('steelOut') - frameOf('signHit')).toBe(plan.steelAfter.v)
  })

  it('is on no rail and rolls free on every frame between the click and the kick back', () => {
    for (let n = frameOf('click1') + 1; n < frameOf('kickBack'); n++) expect(ballAt(n).st).toBe('roll')
  })

  it('strikes the lip of the chute\'s mouth with his rim and the sign\'s flat face above its foot', () => {
    const at = take.names.find((x) => x.name === 'bank.2')!
    expect(at.id).toBe(plan.lipOn.v)
    let near = 9
    for (let k = -8; k <= 8; k++) { const b = ballAt(at.n + k / 8); near = Math.min(near, Math.hypot(b.x - lip[0]!, b.y - lip[1]!)) }
    expect(near).toBeGreaterThan(0.5 - 0.02)
    expect(near).toBeLessThan(0.5 + 0.1)
    const sign = take.names.find((x) => x.name === 'signHit')!
    expect(sign.id).toBe(plan.signOn.v)
  })

  it('crosses the highway wire only where it stands the plan\'s height over the floor', () => {
    const wire = railOf('highway').points
    const z0 = floorZ(2)
    for (let n = frameOf('click1'); n < frameOf('kickBack'); n++) {
      for (let k = 0; k < 8; k++) {
        const a = ballAt(n + k / 8)
        const b = ballAt(n + (k + 1) / 8)
        for (let i = 0; i + 1 < wire.length; i++) {
          const p = wire[i]!
          const q = wire[i + 1]!
          const side = (m: { x: number; y: number }): number => (q[0]! - p[0]!) * (m.y - p[1]!) - (q[1]! - p[1]!) * (m.x - p[0]!)
          if (side(a) * side(b) > 0) continue
          const u = ((a.x + b.x) / 2 - p[0]!) / (q[0]! - p[0]!)
          if (u < 0 || u > 1) continue
          expect(p[2]! + u * (q[2]! - p[2]!) - z0).toBeGreaterThanOrEqual(plan.wireLeast.v)
        }
      }
    }
  })

  it('never falls under the sign\'s part of full speed, and comes home in the planned frames', () => {
    for (let n = frameOf('click1') + 1; n < frameOf('kickBack'); n++) expect(ballAt(n).speed).toBeGreaterThan(take.full * 0.6)
    const sign = take.names.find((x) => x.name === 'signHit')!
    const home = take.names.find((x) => x.name === 'kickBack')!
    expect((home.t - sign.t) * take.fps).toBeCloseTo(plan.signHome.v, 2)
  })

  it('is knocked down the page by the steel ball\'s glancing blow: no stand, the steel ball home before he lands, the save within 30 frames', () => {
    const hit = frameOf('steelHit')
    expect(frameOf('steelHome')).toBeLessThan(frameOf('flipperOn'))
    expect(frameOf('click2') - hit).toBeLessThanOrEqual(30)
    for (let n = hit + 1; n < frameOf('click2'); n++) {
      expect(ballAt(n).speed).toBeGreaterThan(take.full * 0.17)
      expect(ballAt(n).y).toBeGreaterThan(ballAt(n - 1).y)
    }
    expect(plan.glance.v).toBeLessThanOrEqual(plan.stopSquare.v)
  })

  it('has the steel ball at the firehouse\'s mouth on steelOut\'s own frame, and none the frame before', () => {
    const out = frameOf('steelOut')
    const first = take.steel![0]!.legs[0]!
    const at = steelAt('steel', out)!
    expect(at.x).toBeCloseTo(first.p[0]!, 4)
    expect(at.y).toBeCloseTo(first.p[1]!, 4)
    expect(steelAt('steel', out - 1)).toBeNull()
    expect(steelAt('steel', frameOf('steelHit'))).not.toBeNull()
  })

  it('lets the flipper fall back to rest at once after the first click', () => {
    const up = frameOf('click1') + Math.ceil(FLIP.seconds * take.fps) + plan.clickStand.v
    expect(trackAt('flipper.' + flipper.index, up - plan.clickStand.v)).toBe(FLIP.up)
    expect(trackAt('flipper.' + flipper.index, up + 2)).toBeGreaterThan(trackAt('flipper.' + flipper.index, up))
    expect(trackAt('flipper.' + flipper.index, frameOf('bank.2'))).toBeCloseTo(trackAt('flipper.' + flipper.index, 0), 6)
  })
})
