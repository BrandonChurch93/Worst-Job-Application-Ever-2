import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { ballAt, frameOf, namesOf, rateAt, take, takeLength, timeAt, trackAt } from '../src/scenes/pinball/kit/path'

const plan = JSON.parse(readFileSync('src/scenes/pinball/take-plan.json', 'utf8')) as Record<string, { v: number; what: string }>

describe('the pinball take', () => {
  it('reads the same ball at the same n, whatever was asked before', () => {
    const a = ballAt(240)
    for (let n = takeLength - 1; n >= 0; n -= 7) ballAt(n)
    expect(ballAt(240)).toEqual(a)
  })

  it('gives every name a frame inside the take, in the order the choreography shows them', () => {
    const order = ['s01', 'cupCatch', 'launch', 'sling1', 'doorStrike', 'doorThrow', 'tipTouch', 'officeLand']
    const frames = order.map(frameOf)
    for (let i = 1; i < frames.length; i++) expect(frames[i]!).toBeGreaterThan(frames[i - 1]!)
    expect(frames[frames.length - 1]!).toBeLessThanOrEqual(takeLength)
    expect(() => frameOf('noSuchName')).toThrow()
  })

  it('never moves him farther in a frame than his own speed carries him', () => {
    const carried = (plan.leapCuts!.v as unknown as string[]).map(frameOf)
    for (let n = 0; n < takeLength - 1; n++) {
      if (carried.includes(n + 1)) continue
      const a = ballAt(n)
      const b = ballAt(n + 1)
      let top = 0
      for (let k = 0; k <= 8; k++) top = Math.max(top, ballAt(n + k / 8).speed * rateAt(n + k / 8))
      expect(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)).toBeLessThanOrEqual((top / take.fps) * 1.05 + 0.01)
    }
  })

  it('lets him rest only where a thing holds him', () => {
    const blows = namesOf('blow').map((e) => e.n)
    for (let n = 0; n < takeLength; n++) {
      const b = ballAt(n)
      if (b.speed >= plan.still!.v) continue
      const struck = blows.some((m) => n >= m && n - m <= plan.causeFrames!.v) && ballAt(n + 1).speed > b.speed
      if (!struck) expect(['cup', 'held', 'bowl', 'house']).toContain(b.st)
    }
  })

  it('takes no more than a fifth of his speed within six frames without a blow beside it', () => {
    const blows = namesOf('blow').map((e) => e.n)
    for (let n = 0; n < takeLength; n++) {
      const a = ballAt(n)
      if (a.speed < plan.still!.v || ['cup', 'held', 'bowl', 'house'].includes(a.st)) continue
      for (let m = n + 1; m <= Math.min(takeLength - 1, n + plan.fallFrames!.v); m++) {
        if (ballAt(m).speed >= a.speed * (1 - plan.fall!.v)) continue
        expect(blows.some((f) => f >= n - plan.causeFrames!.v && f <= m + plan.causeFrames!.v)).toBe(true)
      }
    }
  })

  it('never lets him go faster than the launch by more than the slope gives', () => {
    const top = Math.min(...Array.from({ length: frameOf('s02') }, (_, n) => ballAt(n).y))
    for (let n = 0; n < frameOf('s02'); n++) { const b = ballAt(n); if (b.st !== 'air') expect(b.speed).toBeLessThanOrEqual(Math.sqrt(take.full * take.full + 2 * take.slope * (b.y - top)) + 0.01) }
  })

  it('turns the door three whole turns of twelve, ten and eight frames from the strike', () => {
    const at = frameOf('doorStrike')
    const t0 = take.names.find((e) => e.name === 'doorStrike')!.t
    const turned = (frames: number): number => {
      const p = take.tracks.door!
      let k = 0
      for (let i = 0; i < p.length; i++) if (p[i]!.t <= t0 + frames / take.fps + 1e-9) k = i
      const u = t0 + frames / take.fps - p[k]!.t
      const a = p[k]!.a
      return a[0]! + u * (a[1]! + u * (a[2]! + u * a[3]!))
    }
    const behind = 2 * Math.PI - turned(12)
    expect(behind).toBeGreaterThanOrEqual(0)
    expect(behind).toBeLessThan(Math.PI / 2)
    expect(turned(22) - turned(12)).toBeCloseTo(2 * Math.PI, 3)
    expect(turned(30) - turned(22)).toBeCloseTo(2 * Math.PI, 3)
    expect(trackAt('door', at - 5)).toBe(0)
    expect(timeAt(at)).toBeCloseTo(at / take.fps, 9)
  })

  it('names the plunger\'s strike on the last frame he is at rest: two frames after the launch, its true time kept beside it, and he is off on the next', () => {
    const blow = take.names.find((x) => x.name === 'plungerBlow')!
    expect(blow.kind).toBe('blow')
    expect(blow.id).toBe(take.names.find((x) => x.name === 'launch')!.id)
    expect(blow.n).toBe(frameOf('launch') + 2)
    expect(blow.t * take.fps).toBeGreaterThan(blow.n)
    expect(blow.t * take.fps).toBeLessThan(blow.n + plan.blowShown!.v)
    const rest = ballAt(frameOf('launch'))
    const on = ballAt(blow.n)
    expect(Math.hypot(on.x - rest.x, on.y - rest.y)).toBeLessThan(1e-6)
    const off = ballAt(blow.n + 1)
    expect(Math.hypot(off.x - on.x, off.y - on.y)).toBeGreaterThan(0.01)
  })

  it('says what every number of the plan is', () => {
    for (const [k, v] of Object.entries(plan)) expect(v.what.length, k).toBeGreaterThan(10)
  })
})
