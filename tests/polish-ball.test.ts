import { beforeAll, describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage, type Driver, type Pointer } from '../src/stage/stage'
import { FLIP, FLIP_REACH, GRAVITY, R, TH, TIER_Y, table } from '../src/table/layout'
import { Machine, prepare } from '../src/table/physics'

const beats = config.film.beats.filter((b) => b.unit === 'pinball')
// The machine page's film every three seconds, as the port's decided change left it in merge 43: the port's own branch gives these 14 values and so does the merged tree.
// Before that change main gave a78db9db, 67595780, 53b15e3d, 92be0fa4, 28fb4385, d8bd0843, bde2c563, 053aaa9a, 5600a8f9, 1900be91, 84a92fe6, c836ba9e, baedfda5, 61fc457c, and this file's own branch gave the same.
// The fall down the feed tube of round 25 (pipeline/phase5/polish-port2.md) changes the second and the third, 8af59575 and 7d7bc7da before it: the ball and the view at 6 s are the ones of before, the arrow's turn in the ball is 5e-10 rad off, and at 9 s one number of the arrow's pose is 1e-16 off. From step 2195 (9.15 s) on the state is the state of before.
// The sixth, seventh and eighth (18, 21 and 24 s) were f235b7d4, f676307c, f011e14b until agent/polish-lamps: at those moments a ball is in reach of a window and the state holds that window's count. With the count left out the state of every frame is as it was (tests/polish-lamps.test.ts).
// The sixth and the twelfth (18 and 36 s) were 4acc54a8 and e4c14da4 until the limiter on a window's rise (the commit after 80ef3d6c on agent/c8s-pinball): a window is lit at both moments and the state now holds the limiter's memory of it, `lit`.
// The tenth (30 s) was 420eefd8 until the film's rail camera followed the ball on the straight run into the coil (3dd83a62 on agent/c8s-pinball): the arrow turns its face to the lens, so its saved turn differs on film frames 6532 to 6599 and nowhere else.
// The tenth was 373909b4 until the film's rail camera went over to the coil's camera in one ease and the cut onto the rail came two frames later (1ad5fb4b on agent/c8s-pinball): the same cause, the arrow's saved turn toward the lens, on the same film frames 6532 to 6599.
// The tenth was cceefd36 until the film's view of the firehouse moved with the ball (b54881a7 on agent/c8s-pinball): the arrow's saved turn toward the lens differs on film frames 6496 to 6599 and nowhere else.
// All 14 were 0c82370c, 6474d7b7, fddf8dcb, 77214010, e0b7e202, ee08f02d, 85a3ce9d, a4551791, 44f414bd, f6c64de4, f924ac3f, 76098653, 2e84ac2e, ee4ef3d0 until the effects helper's saved state `pfx` was left out of what is folded (`told` below): it differed on 2519 of the film's 2520 frames between agent/c8s-pinball and the ninth join (6fbdb53f) and nothing else did, so the join was red. These 14 are the same on both trees. `pfx` is pinned over the same 2520 film frames by tests/pinfx.test.ts, 'the saved state of the effects', 'is the same at every film frame of the pinball scene when the take is replayed'.
const MAIN = ['6f8a8e0d', 'de8e632d', 'ff8c7714', '6837ca64', '72761d70', 'f81e8297', 'bf7c68b9', 'a93f2bd0', 'e766502b', '536843c0', '74dd71d5', 'bbba1889', '7dfe76e8', '012a7baa']
// What `Stage.hash` folds (page, cursor, step, index, phase), folded the same way, without `pfx`: that is the effects helper's own saved state, which his own tests pin, and it changes with his work.
const told = (stage: Stage): string => {
  const saved = stage['save']() as { page: { s: Record<string, unknown> }; cursor: unknown; step: number; index: number; phase: string }
  const { pfx: _effects, ...rest } = saved.page.s
  const text = JSON.stringify({ page: { ...saved.page, s: rest }, cursor: saved.cursor, step: saved.step, index: saved.index, phase: saved.phase })
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}
const DEG = Math.PI / 180
const bat = table.flippers.find((f) => f.tier === 1 && f.side === 'right')!
const onBat = (along: number): [number, number] => {
  const a = FLIP.rest * DEG
  const d = [-Math.cos(a), Math.sin(a)]
  const n = [-Math.sin(a), -Math.cos(a)]
  const rad = FLIP.radius + ((FLIP.tip - FLIP.radius) * along) / FLIP_REACH
  return [bat.pivot[0] + d[0]! * along + n[0]! * (rad + R + 0.002), bat.pivot[1] + d[1]! * along + n[1]! * (rad + R + 0.002)]
}
const machine = (live: boolean, along = 1.9): Machine => {
  const m = new Machine()
  m.live = live
  const p = onBat(along)
  m.toPlane(0, p[0], p[1], 0, 0)
  m.shot = [10, TIER_Y[1]! + 5.1, 17]
  return m
}

describe('the ball off a visitor\'s flipper', () => {
  beforeAll(async () => {
    await prepare()
  })

  it('leaves the film as it was: the take replayed gives the same state every three seconds', () => {
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const seen: string[] = []
    for (let k = 0; k < 168 && !s.finished; k++) {
      s.advance(60)
      if (k % 12 === 11) seen.push(told(s))
    }
    if (process.env.BALL_WAS) console.log('MAIN', JSON.stringify(seen))
    expect(seen).toEqual(MAIN)
  })

  it('keeps the set shot at the end of an armed stroke when the switch is off', () => {
    const m = machine(false)
    const names: string[] = []
    for (let i = 0; i < 30; i++) for (const e of m.step(false, true)) names.push(e.name)
    expect(names).toContain('shot')
    expect(m.flip[1]).toBe(1)
    m.free()
  })

  it('reaches the full stroke in 17 steps with the switch off and in 8 with it on, and holds it while the key is held', () => {
    for (const [live, steps] of [[false, 17], [true, 8]] as [boolean, number][]) {
      const m = new Machine()
      m.live = live
      let full = -1
      for (let i = 1; i <= 40; i++) {
        m.step(false, true)
        if (full < 0 && m.flip[1] === 1) full = i
        if (full > 0) expect(m.flip[1]).toBe(1)
      }
      expect(full).toBe(steps)
      m.free()
    }
  })

  it('falls back in 12 steps and bounces once, low, before it lies still, in live play', () => {
    const m = new Machine()
    m.live = true
    for (let i = 0; i < 20; i++) m.step(false, true)
    const seen: number[] = []
    for (let i = 0; i < 40; i++) {
      m.step(false, false)
      seen.push(m.flip[1])
    }
    expect(seen[11]).toBe(0)
    expect(seen.slice(0, 11).every((v) => v > 0)).toBe(true)
    const bounce = seen.slice(12, 22)
    expect(Math.max(...bounce)).toBeGreaterThan(0.05)
    expect(Math.max(...bounce)).toBeLessThanOrEqual(0.1)
    expect(seen.slice(22).every((v) => v === 0)).toBe(true)
    m.free()
  })

  it('lets no set shot replace a visitor\'s stroke, and the ball keeps what the bat gave it but for the slope', () => {
    const m = machine(true)
    const names: string[] = []
    for (let i = 0; i < 9; i++) for (const e of m.step(false, true)) names.push(e.name)
    expect(names).toContain('flipper')
    expect(names).not.toContain('shot')
    let b = m.balls[0]!
    const speed = Math.hypot(b.vx, b.vy)
    expect(speed).toBeGreaterThanOrEqual(30)
    expect(b.vy).toBeLessThan(-25)
    expect(speed * speed).toBeGreaterThan(2 * GRAVITY * (b.y - TIER_Y[1]!))
    expect(speed * speed).toBeGreaterThan(2 * GRAVITY * (b.y - TIER_Y[1]! - TH / 2) * 2)
    for (let i = 0; i < 6; i++) {
      const was = [b.vx, b.vy]
      const events = m.step(false, true)
      b = m.balls[0]!
      if (events.length > 0) break
      expect(b.vx - was[0]!).toBeCloseTo(0, 6)
      expect(b.vy - was[1]!).toBeCloseTo(GRAVITY / stepHz, 4)
    }
    m.free()
  })

  it('throws harder from the middle of the bat than from beside the pivot', () => {
    const out = [0.4, 1.9].map((along) => {
      const m = machine(true, along)
      m.step(false, true)
      const b = m.balls[0]!
      m.free()
      return Math.hypot(b.vx, b.vy)
    })
    expect(out[0]!).toBeGreaterThan(5)
    expect(out[1]!).toBeGreaterThan(out[0]! + 5)
  })

  it('still delivers every beat by its deadline with the flippers never pressed and with both pressed all the time', () => {
    const drivers: Driver[] = [
      { name: 'bot', input: () => ({ x: 300, y: 900, down: false }) as Pointer },
      { name: 'bot', input: (v: { step: number }) => ({ x: 300, y: 900, down: false, flipLeft: Math.floor(v.step / 60) % 2 === 0, flipRight: Math.floor(v.step / 45) % 2 === 0 }) as Pointer }
    ]
    for (const driver of drivers) {
      const s = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver, seed: config.seed })
      while (s.entryIndex === 0 && s.time < 80) s.advance(24)
      expect(s.entryIndex).toBe(1)
      expect(s.gagsReached).toEqual(expect.arrayContaining(beats.map((b) => b.id)))
      expect(s.time).toBeLessThanOrEqual(config.live.pinball.sceneSeconds + config.live.idleSeconds + 2)
      expect(s.events.some((e) => e.name === 'shot')).toBe(false)
      expect(s.events.some((e) => e.name === 'drain')).toBe(true)
    }
  })

  it('has the ball save lob the ball to the scoops and to the ramp in live play: with the flippers never pressed no tow carries it to one of them', () => {
    const tow = Machine.prototype.tow
    const seen: string[] = []
    Machine.prototype.tow = function (this: Machine, i: number, x: number, y: number, speed: number, then: string): void {
      if (then === 'hold:office.inbox' || then === 'hold:street.firehouse' || then === 'rail:highway') seen.push(then)
      tow.call(this, i, x, y, speed, then)
    }
    try {
      const s = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver: { name: 'bot', input: () => ({ x: 300, y: 900, down: false }) as Pointer }, seed: config.seed })
      while (s.entryIndex === 0 && s.time < 80) s.advance(24)
      expect(s.entryIndex).toBe(1)
      expect(seen).toEqual([])
      expect(s.gagsReached).toEqual(expect.arrayContaining(beats.map((b) => b.id)))
    } finally {
      Machine.prototype.tow = tow
    }
  })
})
