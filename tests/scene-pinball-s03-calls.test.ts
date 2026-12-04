import { describe, expect, it } from 'vitest'
import { has, span, at as takeAt } from '../src/scenes/pinball/clock'
import { pointClickMarks } from '../src/scenes/pinball/kit/poses-1'
import { EVENTS, at, ballAt, rateAt, timeAt } from '../src/scenes/pinball/kit/s03-names'
import { calls, cues } from '../src/scenes/pinball/s03/cues'
import { HERO, actAt, glassAt, jabAt, seatAt, tipOnAt, wakeAt } from '../src/scenes/pinball/s03/hero'
import { MACHINE, machineAt, roomAt } from '../src/scenes/pinball/s03/table'
import { FX, fxAt, draw as drawEffects } from '../src/scenes/pinball/s03/effects'
import type { DrawList } from '../src/stage/types'

// Sequence 3 of the pinball scene, FIRED: the calls of its five layers, read against the take (the take the scene's clock reads).
// No frame is typed here either: every frame is an event of the take, or a named length from one.
const first = at('cutIn'), until = at('out')
const frames = Array.from({ length: until - first }, (_, i) => first + i)

describe('pinball scene, sequence 3: the take has what the sequence reads', () => {
  it('every event of the table of names is in the take, and they fall in order', () => {
    const order = ['cutIn', 'slam', 'thump1', 'thump2', 'squeeze', 'kick', 'cut2', 'loans', 'sling', 'wall', 'slowBegin', 'slowFull', 'land', 'slowEnd', 'click', 'out'] as const
    expect(Object.keys(EVENTS).sort()).toEqual([...order].sort())
    for (let i = 1; i < order.length; i++) expect(at(order[i]!), `${order[i - 1]} before ${order[i]}`).toBeGreaterThanOrEqual(at(order[i - 1]!))
  })
  it('the cut out of the firehouse falls on the kick\'s own frame, and it is the sequence\'s one cut: one view from the kick through the click (T34)', () => {
    expect(at('cut2')).toBe(at('kick'))
    expect(at('sling')).toBeGreaterThan(at('cut2'))
    expect(Object.keys(EVENTS).filter((e) => e.startsWith('cut'))).toEqual(['cutIn', 'cut2'])
  })
  it('the leaf stops him at the firehouse\'s mouth: he lies still from the slam to the leaf\'s last blow, which brings him forward a little (T41 d, T51)', () => {
    const a = ballAt(at('slam')), b = ballAt(at('squeeze') - 1), c = ballAt(at('kick'))
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(1e-3)
    expect(Math.hypot(c.x - a.x, c.y - a.y)).toBeLessThan(0.3)
    expect(c.y).toBeGreaterThanOrEqual(a.y)
  })
  it('the sequence starts on the take\'s border; the firehouse holds him no longer than 30 frames; a stand-in ends early, never late (T28, T29 b)', () => {
    expect(span('s03').from).toBe(first)
    expect(until).toBeLessThanOrEqual(span('s03').until)
    expect(at('kick') - at('slam')).toBeLessThanOrEqual(30)
  })
  it('HE KEEPS HIS SPEED: never under 8 of 10 in true balls a second but on the dead flipper that sags under him, where he keeps about 5 (T40, point 2); nowhere does he stand', () => {
    for (const n of frames) if (n >= at('kick')) expect(ballAt(n).speed, `frame ${n}`).toBeGreaterThanOrEqual((n >= at('land') && n < at('click') ? 0.45 : 0.8) * 36)
  })
  it('the film slows from a blow\'s own frame (T29, point 5)', () => {
    expect(at('loans')).toBe(at('kick')) // Student Loans on the kick's own frame (T40, point 3)
    expect(at('slowBegin')).toBeGreaterThan(at('sling')) // the top wall's blow (T40, point 4)
    expect(at('slowFull')).toBeLessThan(at('land'))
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
  it('is seen on every frame: running in until the leaf lands (T59 f), held under it through the hold (T28, T33), then thrown', () => {
    for (const n of frames) { expect(actAt(n).act, `frame ${n}`).not.toBe('unseen'); expect(actAt(n).act === 'held', `frame ${n}`).toBe(n >= at('slam') && n < at('kick')); expect(actAt(n).act === 'runIn', `frame ${n}`).toBe(n < at('slam')) }
  })
  it('is thrown flat at each of the three blows and tumbles when the last has rung out, until he lands', () => {
    for (const e of ['kick', 'sling', 'slowBegin'] as const) expect(actAt(at(e)).act).toBe('flat')
    expect(actAt(at('land') - 2).act).toBe('tumble')
    expect(actAt(at('land') - 1).act).toBe('tumble')
  })
  it('plants, turns and points from his landing, held still before the click, on the film\'s own frames', () => {
    const acts = frames.filter((n) => n >= at('land') && n < at('click')).map((n) => actAt(n))
    expect(acts.every((a) => a.act === 'pointClick')).toBe(true)
    const phases = acts.map((a) => (a.act === 'pointClick' ? a.phase : ''))
    // Held still from the pose kit's own mark `on` to his jab: the 20 frames asked for where the landing leaves room, never under T31's 12; the jab
    // lies HERO.jab frames before the click (cause before effect, ruling T67 b), so the click's own frame finds him already thrusting.
    const held = jabAt() - tipOnAt()
    expect(phases.filter((p) => p === 'hold').length).toBe(held)
    expect(held).toBeGreaterThanOrEqual(12)
    expect(phases.filter((p) => p === 'dip').length).toBe(HERO.jab)
    expect(phases.join(',')).toMatch(/^(plant,)+(turn,)+(hold,)+(dip,?)+$/)
    // The landing lies far enough before the click for the whole of the pose builder's act (35 frames or more).
    expect(at('click') - at('land')).toBeGreaterThanOrEqual(35)
  })
  it('his seat is the pose kit\'s: dead still in the frames held still but for the place the slowed ball carries him, never a size', () => {
    const eye: [number, number, number] = [900, -3000, 700]
    const m = pointClickMarks(at('land'), jabAt(), HERO.hold)
    const a = seatAt(m.on, eye)!, b = seatAt(m.lift - 1, eye)!
    expect(Math.hypot(a.tip[0] - b.tip[0], a.tip[1] - b.tip[1], a.tip[2] - b.tip[2])).toBeLessThan(0.05)
    for (const n of frames) {
      const s = seatAt(n, eye)
      expect(s === null, `frame ${n}`).toBe(false)
      if (s) { expect(Object.keys(s).sort()).toEqual(['face', 'shift', 'tip']); expect(Math.hypot(...s.tip)).toBeCloseTo(1, 6) }
    }
    expect(Number.isFinite(glassAt(at('click')).v[0])).toBe(true)
  })
  it('jabs two frames before the click and rides point first to the border', () => {
    const c = actAt(jabAt())
    expect(c.act === 'pointClick' && c.phase === 'dip' && c.k === 0).toBe(true)
    expect(jabAt()).toBe(at('click') - HERO.jab)
    const done = pointClickMarks(at('land'), jabAt(), HERO.hold).done
    if (done < until) { expect(actAt(done).act).toBe('pointFirst'); expect(actAt(until - 1).act).toBe('pointFirst') }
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
    expect(wakeAt(pointClickMarks(at('land'), at('click'), HERO.hold).on)).toBe(1)
    expect(wakeAt(at('land'))).toBe(0)
    expect(machineAt(at('click') + 4).flipper.degrees).toBeLessThan(0)
  })
  it('the drain lamps chase from the Student Loans blow to the click and all but stop as the film slows', () => {
    expect(machineAt(at('loans') - 1).drainChase.on).toBe(false)
    expect(machineAt(at('loans')).drainChase.on).toBe(true)
    expect(machineAt(at('click')).drainChase.on).toBe(false)
    const first2 = machineAt(at('loans') + 1).drainChase.lamps - machineAt(at('loans')).drainChase.lamps
    const slow = machineAt(at('click') - 1).drainChase.lamps - machineAt(at('click') - 2).drainChase.lamps
    expect(slow).toBeCloseTo((0.1 * MACHINE.chase) / 60, 6)
    expect(first2 / slow).toBeGreaterThan(9)
  })
})

describe('pinball scene, sequence 3: the effects, the room and the cues', () => {
  it('steam rises while the house holds him; the ball burns from the kick to the border', () => {
    expect(fxAt(at('kick') - 1).steam.level).toBe(1)
    expect(fxAt(at('kick') + FX.steamClear).steam.level).toBe(0)
    for (const n of frames) expect(fxAt(n).fire.on, `frame ${n}`).toBe(n >= at('kick'))
  })
  it('the fire ages on the slowed clock: a tenth as fast in the slowed stretch', () => {
    const d = fxAt(at('click') - 1).fire.seconds - fxAt(at('click') - 2).fire.seconds
    expect(d).toBeCloseTo(0.1 / 60, 9)
  })
  it('the ring flickers under his tip, the light over his glass snaps on with his jab, the flipper\'s ring is solid on the click; all run out before the next sequence', () => {
    // CAUSE BEFORE EFFECT (T66 i, j, T67 b): the flipper is dark until his point is on it; from then the ring flickers under his tip (behind the
    // switch ringBefore) for six frames or more; it is solid and bursting on the click's own frame, not before.
    expect(fxAt(at('kick')).ring.state).toBe('off')
    expect(fxAt(at('land')).ring.state).toBe('off')
    expect(fxAt(tipOnAt() - 1).ring.state).toBe('off')
    for (let n = tipOnAt(); n < at('click'); n++) {
      const r = fxAt(n).ring
      expect(r.state, `frame ${n}`).toBe('flicker')
      expect(r.level).toBeGreaterThanOrEqual(FX.flicker)
      expect(r.level).toBeLessThan(1) // never solid before the click
      if (n > tipOnAt()) expect(r.level).toBeGreaterThan(fxAt(n - 1).ring.level) // it gathers as the click nears
    }
    expect(at('click') - tipOnAt()).toBeGreaterThanOrEqual(6)
    expect(fxAt(at('click')).ring.state).toBe('burst')
    // The firehouse's windows and lamps flash red on the slam's own frame and on each thump (rulings 4, N).
    for (const e of ['slam', 'thump1', 'thump2'] as const) expect(fxAt(at(e)).flash).toBe(1)
    expect(fxAt(at('kick')).flash).toBe(0)
    expect(fxAt(jabAt() - 1).clickRing.on).toBe(false)
    expect(fxAt(jabAt()).clickRing).toMatchObject({ on: true, k: 0 })
    expect(fxAt(at('click')).clickRing.on).toBe(true)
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
  it('the effects layer calls the kit: no fire while the house holds him, one fire after, the scorch trail where he rolled, no steam', () => {
    const drawn = (n: number): DrawList => { const out: DrawList = []; drawEffects({ n, seq: 's03', local: n - first, frames: until - first, u: (n - first) / (until - first), seconds: n / 60 }, out); return out }
    const ids = (n: number): string[] => drawn(n).map((s) => s.id)
    expect(ids(at('kick') - 1).some((i) => /^kitfx\.fire/.test(i))).toBe(false)
    // No steam is drawn in the hold (struck by the director, 5:16 AM MT December 4).
    for (let n = first; n < until; n++) expect(ids(n).some((i) => /^kitfx\.steam/.test(i)), `frame ${n}`).toBe(false)
    expect(ids(at('sling')).filter((i) => /^kitfx\.fire/.test(i)).length).toBe(1)
    // The click is seen whole in one view: the view is at the flipper 12 frames or more before the click and 9 or more after it (T31, point 1).
    expect(at('click') - at('land')).toBeGreaterThanOrEqual(12)
    expect(until - at('click')).toBeGreaterThanOrEqual(9)
    expect(ids(at('land')).includes('kitfx.trail')).toBe(true)
    // The fire is handed the path he came by, newest first: it streams back along his path, never ahead of him.
    const fire = drawn(at('sling') - 1).find((s) => s.id === 'kitfx.fire.0')!
    const b = ballAt(at('sling') - 1), w = ballAt(at('sling') - 3)
    expect(Math.sign(fire.v![8]! - fire.v![5]!) * Math.sign(w.x - b.x)).toBeGreaterThanOrEqual(0)
  })
})
