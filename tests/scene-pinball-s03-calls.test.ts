import { describe, expect, it } from 'vitest'
import { has, span, at as takeAt } from '../src/scenes/pinball/clock'
import { pointClickMarks } from '../src/scenes/pinball/kit/poses-1'
import { EVENTS, at, ballAt, rateAt, timeAt } from '../src/scenes/pinball/kit/s03-names'
import { calls, cues } from '../src/scenes/pinball/s03/cues'
import { HERO, actAt, glassAt, seatAt, wakeAt } from '../src/scenes/pinball/s03/hero'
import { machineAt, roomAt } from '../src/scenes/pinball/s03/table'
import { FX, fxAt, draw as drawEffects } from '../src/scenes/pinball/s03/effects'
import type { DrawList } from '../src/stage/types'

// Sequence 3 of the pinball scene, FIRED: the calls of its five layers, read against the take (the take the scene's clock reads).
// No frame is typed here either: every frame is an event of the take, or a named length from one.
const first = at('slam'), until = at('out')
const frames = Array.from({ length: until - first }, (_, i) => first + i)

describe('pinball scene, sequence 3: the take has what the sequence reads', () => {
  it('every event of the table of names is in the take, and they fall in order', () => {
    const order = ['cutIn', 'slam', 'thump1', 'thump2', 'kick', 'cut2', 'sling', 'loans', 'cut3', 'slowBegin', 'slowFull', 'land', 'click', 'out'] as const
    expect(Object.keys(EVENTS).sort()).toEqual([...order].sort())
    for (let i = 1; i < order.length; i++) expect(at(order[i]!), `${order[i - 1]} before ${order[i]}`).toBeGreaterThanOrEqual(at(order[i - 1]!))
  })
  it('the cut out of the firehouse falls after the kick and before the slingshot, which is struck inside shot 3.2 (lens notes 2, point 2)', () => {
    expect(at('cut2')).toBeGreaterThan(at('kick'))
    expect(at('cut2')).toBeLessThan(at('sling'))
    expect(at('cut3')).toBe(at('loans'))
  })
  it('the sequence starts on its border and ends on the frame before the next', () => {
    expect(span('s03')).toEqual({ from: first, until })
  })
  it('the film is slow only from the slowing to the click, and at full speed on the click', () => {
    for (const n of frames) {
      const r = rateAt(n)
      if (n < at('slowBegin') || n >= at('click')) expect(r, `frame ${n}`).toBe(1)
      else if (n >= at('slowFull')) expect(r, `frame ${n}`).toBeCloseTo(0.1, 6)
      else expect(r).toBeGreaterThan(0.1)
    }
    for (const n of frames.slice(1)) expect(timeAt(n)).toBeGreaterThan(timeAt(n - 1))
  })
})

describe('pinball scene, sequence 3: the hero', () => {
  it('is not seen while the firehouse holds him and is seen on every frame after', () => {
    for (const n of frames) expect(actAt(n).act === 'unseen', `frame ${n}`).toBe(n < at('kick'))
  })
  it('is thrown flat at each of the three blows and tumbles between, until he lands', () => {
    for (const e of ['kick', 'sling', 'loans'] as const) {
      expect(actAt(at(e)).act).toBe('flat')
      expect(actAt(at(e) + HERO.flat).act).toBe('tumble')
    }
    expect(actAt(at('land') - 1).act).toBe('tumble')
  })
  it('plants, turns and points from his landing, held still for the 20 frames before the click, on the film\'s own frames', () => {
    const acts = frames.filter((n) => n >= at('land') && n < at('click')).map((n) => actAt(n))
    expect(acts.every((a) => a.act === 'pointClick')).toBe(true)
    const phases = acts.map((a) => (a.act === 'pointClick' ? a.phase : ''))
    expect(phases.filter((p) => p === 'hold').length).toBe(HERO.hold)
    expect(phases.join(',')).toMatch(/^(plant,)+(turn,)+(hold,?)+$/)
    // The landing lies far enough before the click for the whole of the pose builder's act (35 frames or more).
    expect(at('click') - at('land')).toBeGreaterThanOrEqual(35)
  })
  it('his seat is the pose kit\'s: dead still in the frames held still but for the place the slowed ball carries him, never a size', () => {
    const eye: [number, number, number] = [900, -3000, 700]
    const m = pointClickMarks(at('land'), at('click'), HERO.hold)
    const a = seatAt(m.on, eye)!, b = seatAt(m.lift - 1, eye)!
    expect(Math.hypot(a.tip[0] - b.tip[0], a.tip[1] - b.tip[1], a.tip[2] - b.tip[2])).toBeLessThan(0.05)
    for (const n of frames) {
      const s = seatAt(n, eye)
      expect(s === null, `frame ${n}`).toBe(n < at('kick'))
      if (s) { expect(Object.keys(s).sort()).toEqual(['face', 'shift', 'tip']); expect(Math.hypot(...s.tip)).toBeCloseTo(1, 6) }
    }
    expect(Number.isFinite(glassAt(at('click')).v[0])).toBe(true)
  })
  it('dips on the click and rides point first to the border', () => {
    const c = actAt(at('click'))
    expect(c.act === 'pointClick' && c.phase === 'dip' && c.k === 0).toBe(true)
    expect(actAt(pointClickMarks(at('land'), at('click'), HERO.hold).done).act).toBe('pointFirst')
    expect(actAt(until - 1).act).toBe('pointFirst')
  })
})

describe('pinball scene, sequence 3: the machine', () => {
  it('the firehouse door is shut while it holds him and open again within a few frames of the kick', () => {
    expect(machineAt(at('slam') + 2).firehouse.door).toBe(1)
    expect(machineAt(at('kick') - 1).firehouse.door).toBe(1)
    expect(machineAt(at('kick') + 3).firehouse.door).toBe(0)
  })
  it('the windows flash red on the two thumps only', () => {
    expect(machineAt(at('thump1')).firehouse.flash).toBe(1)
    expect(machineAt(at('thump2')).firehouse.flash).toBe(1)
    expect(machineAt(at('thump1') - 1).firehouse.flash).toBe(0)
    for (const n of frames) if (n >= at('kick')) expect(machineAt(n).firehouse.flash).toBe(0)
  })
  it('NO FLIPPER FLIPS BEFORE HIS CLICK: the right Street flipper hangs or sags until the click, and wakes only under his point', () => {
    for (const n of frames) {
      const m = machineAt(n)
      if (n < at('land')) { expect(m.flipper.degrees, `frame ${n}`).toBe(25); expect(m.flipper.wake).toBe(0) }
      else if (n < at('click')) expect(m.flipper.degrees, `frame ${n}`).toBeGreaterThanOrEqual(25 - 1e-9)
      expect(m.dead).not.toContain(m.flipper.index)
    }
    expect(machineAt(at('click') - 1).flipper.wake).toBe(1)
    expect(wakeAt(at('click') - HERO.hold)).toBe(1)
    expect(wakeAt(at('land'))).toBe(0)
    expect(machineAt(at('click') + 4).flipper.degrees).toBeLessThan(0)
  })
  it('the drain lamps chase from the Student Loans blow to the click and all but stop as the film slows', () => {
    expect(machineAt(at('loans') - 1).drainChase.on).toBe(false)
    expect(machineAt(at('loans')).drainChase.on).toBe(true)
    expect(machineAt(at('click')).drainChase.on).toBe(false)
    const fast = machineAt(at('loans') + 10).drainChase.lamps - machineAt(at('loans') + 9).drainChase.lamps
    const slow = machineAt(at('click') - 1).drainChase.lamps - machineAt(at('click') - 2).drainChase.lamps
    expect(slow / fast).toBeCloseTo(0.1, 6)
  })
})

describe('pinball scene, sequence 3: the effects, the room and the cues', () => {
  it('steam rises while the house holds him; the ball burns from the kick to the border', () => {
    expect(fxAt(at('kick') - 1).steam.level).toBe(1)
    expect(fxAt(at('kick') + FX.steamClear).steam.level).toBe(0)
    for (const n of frames) { expect(fxAt(n).fire.on, `frame ${n}`).toBe(n >= at('kick')); if (n >= at('kick')) expect(ballAt(n).fire).not.toBe('none') }
  })
  it('the fire ages on the slowed clock: a tenth as fast in the slowed stretch', () => {
    const d = fxAt(at('click') - 1).fire.seconds - fxAt(at('click') - 2).fire.seconds
    expect(d).toBeCloseTo(0.1 / 60, 9)
  })
  it('the ring is whole through the frames held still, and the click\'s ring of light has run out before the next sequence', () => {
    for (let n = at('click') - HERO.hold; n < at('click'); n++) expect(fxAt(n).ring.level).toBe(1)
    expect(fxAt(at('land')).ring.level).toBe(0)
    expect(fxAt(at('click')).clickRing).toMatchObject({ on: true, k: 0 })
    expect(at('click') + FX.clickRing).toBeLessThanOrEqual(until)
    expect(fxAt(until - 1).clickRing.on && at('click') + FX.clickRing < until).toBe(false)
  })
  it('the lens is asked to shake on the two thumps only', () => {
    for (const n of frames) if (fxAt(n).shake > 0) expect(n >= at('thump1') && n < at('kick')).toBe(true)
  })
  it('the room keeps the Street lit and the dark whole', () => {
    for (const n of frames) expect(roomAt(n)).toMatchObject({ street: 1, dark: 1 })
  })
  it('every cue hangs on an event of the take; the click ducks all else; nothing sounds on his landing', () => {
    for (const c of cues) expect(has(c.at), c.at).toBe(true)
    expect(cues.length).toBe(calls.length)
    expect(calls.find((c) => c.name === 'click')).toMatchObject({ on: 'click', duck: true })
    expect(calls.some((c) => c.on === 'land')).toBe(false)
    expect(calls.filter((c) => c.name.includes('bell')).length).toBe(1)
    const f = cues.map((c) => takeAt(c.at))
    for (let i = 1; i < f.length; i++) expect(f[i]!).toBeGreaterThanOrEqual(f[i - 1]!)
    expect(Object.values(EVENTS).every((name) => has(name))).toBe(true)
  })
  it('the effects layer calls the kit: no fire while the house holds him, one fire after, the scorch trail where he rolled, steam at the eaves', () => {
    const drawn = (n: number): DrawList => { const out: DrawList = []; drawEffects({ n, seq: 's03', local: n - first, frames: until - first, u: (n - first) / (until - first), seconds: n / 60 }, out); return out }
    const ids = (n: number): string[] => drawn(n).map((s) => s.id)
    expect(ids(at('kick') - 1).some((i) => i.startsWith('pinfx.fire'))).toBe(false)
    expect(ids(at('kick') - 1).filter((i) => i.startsWith('pinfx.steam')).length).toBe(2)
    expect(ids(at('sling')).filter((i) => i.startsWith('pinfx.fire')).length).toBe(1)
    expect(ids(at('land')).includes('pinfx.trail')).toBe(true)
    // The fire is handed the path he came by, newest first: it streams back along his path, never ahead of him.
    const fire = drawn(at('sling') - 1).find((s) => s.id === 'pinfx.fire.0')!
    const b = ballAt(at('sling') - 1), w = ballAt(at('sling') - 3)
    expect(Math.sign(fire.v![8]! - fire.v![5]!) * Math.sign(w.x - b.x)).toBeGreaterThanOrEqual(0)
  })
})
