import { describe, expect, it } from 'vitest'
import { ballAt, frameOf, namesOf, rateAt, timeAt } from '../src/scenes/pinball/s03/standin-take'
import { EVENTS, at, cueFrames, cues } from '../src/scenes/pinball/s03/cues'
import { HERO, actAt, wakeAt } from '../src/scenes/pinball/s03/hero'
import { machineAt } from '../src/scenes/pinball/s03/machine'
import { FX, fxAt } from '../src/scenes/pinball/s03/fx'
import { roomAt } from '../src/scenes/pinball/s03/room'

// Sequence 3 of the pinball scene, FIRED: the calls of its five layers, read against the take (whichever take lies at src/scenes/pinball/take.ts).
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
    const borders = namesOf('border').map((b) => b.n)
    expect(borders).toContain(first)
    expect(borders).toContain(until)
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
    expect(phases.filter((p) => p === 'plant').length).toBe(Math.min(HERO.plant, at('click') - HERO.hold - at('land')))
    expect(phases.join(',')).toMatch(/^(plant,)+(turn,)*(hold,?)+$/)
    // The place he points at is the flipper under him, and it does not jump in the frames held still (the ball goes at a tenth).
    const a = actAt(at('click') - HERO.hold), b = actAt(at('click') - 1)
    if (a.act === 'pointClick' && b.act === 'pointClick') expect(Math.hypot(a.to.x - b.to.x, a.to.y - b.to.y)).toBeLessThan(1.5)
  })
  it('dips on the click and rides point first to the border', () => {
    const c = actAt(at('click'))
    expect(c.act === 'pointClick' && c.phase === 'dip' && c.k === 0).toBe(true)
    expect(actAt(at('click') + HERO.dip).act).toBe('pointFirst')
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
    for (const c of cues) expect(() => frameOf(EVENTS[c.on])).not.toThrow()
    expect(cues.find((c) => c.name === 'click')).toMatchObject({ on: 'click', duck: true })
    expect(cues.some((c) => c.on === 'land')).toBe(false)
    expect(cues.filter((c) => c.name.includes('bell')).length).toBe(1)
    const f = cueFrames()
    for (let i = 1; i < f.length; i++) expect(f[i]!.frame).toBeGreaterThanOrEqual(f[i - 1]!.frame)
  })
})
