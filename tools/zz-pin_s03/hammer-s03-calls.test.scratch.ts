// SCRATCH, UNREAD (orders 715 and 716, December 4, 2026). It would replace tests/scene-pinball-s03-calls.test.ts (md5 8a31a6374a9f10be67bbb1ca86a1c4d6). It lies outside tests and is run by nothing. Below this line the file is the test as run in scratch (md5 61c7d5bdcda882f58b1cdcfe682739ef on my machine): keyed to names and asking the take first (order 698), it holds on a take that hammers him with the sill's bounces, on one that hammers him without them and on one that holds him; where the take's clock stands on the kick it asks for the stand by name; 23 of 23 on the seventh and sixth lays' takes, on the fifth and third lays' takes, on the first hammer take and on the take before them, with the four trial files beside it.
import { describe, expect, it } from 'vitest'
import { has, span, at as takeAt } from '../src/scenes/pinball/clock'
import { EVENTS, at, named, hammer, sill, standOf, ballAt, rateAt, timeAt } from '../src/scenes/pinball/kit/s03-names'
import { calls, cues } from '../src/scenes/pinball/s03/cues'
import { HERO, actAt, aimAt, glassAt, jabAt, marksAt, seatAt, tipOnAt } from '../src/scenes/pinball/s03/hero'
import { MACHINE, machineAt, roomAt } from '../src/scenes/pinball/s03/table'
import { FX, fxAt, ringOnAt, draw as drawEffects } from '../src/scenes/pinball/s03/effects'
import type { DrawList } from '../src/stage/types'

// Sequence 3 of the pinball scene, FIRED: the calls of its five layers, read against the take (the take the scene's clock reads).
// No frame is typed here either: every frame is an event of the take, or a named length from one.
const first = at('cutIn'), until = at('out')
const frames = Array.from({ length: until - first }, (_, i) => first + i)
// THE HAMMER (T127 m, o, q; order 698): a take that names a third thump hammers him, and a take without it holds him as before. The take is asked
// first (hammer()), and each test below reads the blows by name: no frame of either take is typed.
const blows = hammer() ? (['thump1', 'thump2', 'thump3'] as const) : (['thump1', 'thump2'] as const)

describe('pinball scene, sequence 3: the take has what the sequence reads', () => {
  it('every event of the table of names is in the take, and they fall in order', () => {
    const order = ['cutIn', 'slam', ...blows, 'squeeze', 'kick', 'cut2', 'loans', 'sling', 'wall', 'land', 'click', 'out'] as const
    expect(Object.keys(EVENTS).sort()).toEqual([...new Set([...order, 'thump3', 'bounce1', 'bounce2', 'bounce3', 'bank'])].sort()) // bank.1 is asked with named() before it is read: the take names it from the 720 clock on (T94 c)
    if (named('bank')) expect(at('bank')).toBeGreaterThan(at('click'))
    for (let i = 1; i < order.length; i++) expect(at(order[i]!), `${order[i - 1]} before ${order[i]}`).toBeGreaterThanOrEqual(at(order[i - 1]!))
  })
  it('the cut out of the firehouse falls on the kick\'s own frame, and it is the sequence\'s one cut: one view from the kick through the click (T34)', () => {
    expect(at('cut2')).toBe(at('kick'))
    expect(at('sling')).toBeGreaterThan(at('cut2'))
    expect(Object.keys(EVENTS).filter((e) => e.startsWith('cut'))).toEqual(['cutIn', 'cut2'])
  })
  it('the leaf stops him at the firehouse\'s mouth: he lies still from the slam to the leaf\'s last blow, which brings him forward a little (T41 d, T51); under the hammer he moves on a blow and on nothing else (T127 m)', () => {
    const a = ballAt(at('slam')), b = ballAt(at('squeeze') - 1), c = ballAt(at('kick'))
    const step = (n: number): number => Math.hypot(ballAt(n + 1).x - ballAt(n).x, ballAt(n + 1).y - ballAt(n).y)
    if (!hammer()) expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(1e-3)
    else {
      // Nothing but a blow moves him while the house has him: from the slam to the last blow every step of his is the step out of a blow's own frame,
      // and every blow drives him.
      // On a take with the sill each thump drives him down and each bounce throws him back up: there he lies still only from the slam to the first
      // thump, and every thump and every bounce moves him.
      const struck = sill() ? [...blows, 'bounce1', 'bounce2', 'bounce3' as const].map((e) => at(e as 'thump1')) : blows.map((e) => at(e))
      for (let n = at('slam') + (sill() ? 1 : 0); n < at(sill() ? 'thump1' : 'thump3'); n++) if (!struck.includes(n)) expect(step(n), `frame ${n}`).toBeLessThan(1e-3)
      for (const n of struck) expect(step(n), `the blow on ${n}`).toBeGreaterThan(1e-3)
    }
    expect(Math.hypot(c.x - a.x, c.y - a.y)).toBeLessThan(0.3)
    expect(c.y).toBeGreaterThanOrEqual(a.y)
  })
  it('the sequence starts on the take\'s border; the firehouse holds him no longer than 30 frames; a stand-in ends early, never late (T28, T29 b)', () => {
    expect(span('s03').from).toBe(first)
    expect(until).toBeLessThanOrEqual(span('s03').until)
    expect(at('kick') - at('slam')).toBeLessThanOrEqual(30)
  })
  it('HE KEEPS HIS SPEED: never under 8 of 10 in true balls a second but on the dead flipper that sags under him, where he keeps about 5 (T40, point 2); nowhere does he stand', () => {
    for (const n of frames) if (n >= at('kick')) expect(ballAt(n).speed, `frame ${n}`).toBeGreaterThanOrEqual((n >= at('land') && n < at('click') ? 0.45 : 0.79) * 36)
  })
  it('Student Loans on the kick\'s own moment (T40, point 3): on its frame, or on the first frame after its stand; the take\'s true seconds never run back, and stand only on the kick\'s stand', () => {
    const stand = standOf('kick')
    expect(at('loans')).toBeGreaterThanOrEqual(at('kick'))
    expect(at('loans')).toBeLessThanOrEqual(at('kick') + stand + (stand > 0 ? 1 : 0))
    for (const n of frames.slice(1)) {
      if (n > at('kick') && n <= at('kick') + stand) expect(timeAt(n), `frame ${n}`).toBe(timeAt(n - 1))
      else expect(timeAt(n), `frame ${n}`).toBeGreaterThan(timeAt(n - 1))
    }
  })
  it('NO SLOWED FILM of this sequence\'s own (rulings T88 I, T92): no cell names a slowing, and where the take has none he falls from the wall at the true pace', () => {
    expect(Object.keys(EVENTS).some((e) => e.startsWith('slow'))).toBe(false)
    // The take's own clock (T127 q, T128 l): it may stand on a blow's stand (the kick's, read from the take) and ease to three quarters of the true
    // pace and no slower before a hard touch; everywhere else it is the true pace.
    const stand = standOf('kick')
    if (!has('slowBegin')) for (const n of frames) {
      if (n >= at('kick') && n < at('kick') + stand) expect(rateAt(n), `frame ${n}`).toBe(0)
      else expect(rateAt(n), `frame ${n}`).toBeGreaterThanOrEqual(0.75)
    }
    expect(stand).toBeLessThanOrEqual(4)
  })
})

describe('pinball scene, sequence 3: the hero', () => {
  it('is seen on every frame: running in until the leaf lands (T59 f), held under it through the hold (T28, T33), then thrown', () => {
    for (const n of frames) { expect(actAt(n).act, `frame ${n}`).not.toBe('unseen'); expect(actAt(n).act === 'held', `frame ${n}`).toBe(n >= at('slam') && n < at('kick')); expect(actAt(n).act === 'runIn', `frame ${n}`).toBe(n < at('slam')) }
  })
  it('is thrown flat at each of the three blows and tumbles when the last has rung out, until he lands', () => {
    for (const e of ['kick', 'sling'] as const) expect(actAt(at(e)).act).toBe('flat')
    // The top wall's blow: thrown flat with the kit that plants him first; with the kit that goes straight onto the place the set-up begins on the wall's
    // own frame and the blow still rings in what he comes from (pin_pose_1, 5:58 AM MT December 4).
    expect(actAt(at('wall')).act).toBe(aimAt() === at('wall') ? 'pointClick' : 'flat')
    expect(actAt(at('wall') - 1).act).toBe('tumble')
    // THE CLICK IS SET UP IN THE FALL (T92 c): the wall's blow rings out in him, then his point goes down onto the flipper he is falling to.
    expect(aimAt()).toBeLessThanOrEqual(at('land'))
    expect(aimAt()).toBeGreaterThanOrEqual(at('wall'))
    expect(actAt(aimAt() - 1).act).not.toBe('pointClick')
  })
  it('plants, turns and points from his landing, held still before the click, on the film\'s own frames', () => {
    const acts = frames.filter((n) => n >= aimAt() && n < at('click')).map((n) => actAt(n))
    expect(acts.every((a) => a.act === 'pointClick')).toBe(true)
    const phases = acts.map((a) => (a.act === 'pointClick' ? a.phase : ''))
    // Held still from the pose kit's own mark `on` to his jab: as many frames as the fall leaves room for (the pose kit's own share of the way from his
    // aim to his jab, 20 at the most); the jab lies HERO.jab frames before the click (cause before effect, ruling T67 b).
    const held = jabAt() - tipOnAt()
    expect(phases.filter((p) => p === 'hold').length).toBe(held)
    expect(held).toBeGreaterThanOrEqual(Math.min(12, Math.floor((jabAt() - aimAt()) * 0.45)))
    expect(held).toBeGreaterThanOrEqual(3)
    expect(phases.filter((p) => p === 'dip').length).toBe(HERO.jab)
    expect(phases.join(',')).toMatch(/^(plant,)*(turn,)+(hold,)+(dip,?)+$/)
  })
  it('his seat is the pose kit\'s: dead still in the frames held still but for the place the slowed ball carries him, never a size', () => {
    const eye: [number, number, number] = [900, -3000, 700]
    // His point stays on the one place on the flipper: on its first frame there and the next his tip's way differs only as his own way turns the line to it.
    const m = marksAt()
    const a = seatAt(m.on, eye)!, b = seatAt(m.on + 1, eye)!
    expect(Math.hypot(a.tip[0] - b.tip[0], a.tip[1] - b.tip[1], a.tip[2] - b.tip[2])).toBeLessThan(0.25)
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
    const done = marksAt().done
    if (done < until) { expect(actAt(done).act).toBe('pointFirst'); expect(actAt(until - 1).act).toBe('pointFirst') }
  })
})

describe('pinball scene, sequence 3: the machine', () => {
  it('the firehouse door is shut while it holds him and open again within a few frames of the kick', () => {
    expect(machineAt(at('slam') + 2).firehouse.door).toBe(1)
    expect(machineAt(at('kick') - 1).firehouse.door).toBe(1)
    expect(machineAt(at('kick') + 3).firehouse.door).toBe(0)
  })
  it('the windows flash red on the thumps only; under the hammer fuller with each blow, and out before the next (T127 q)', () => {
    if (hammer()) blows.forEach((e, i) => {
      expect(machineAt(at(e)).firehouse.flash).toBe(MACHINE.hammer[i])
      if (i > 0) { expect(MACHINE.hammer[i]!).toBeGreaterThan(MACHINE.hammer[i - 1]!); expect(machineAt(at(e) - 1).firehouse.flash, `the frame before ${e}`).toBe(0) }
    })
    else for (const e of blows) expect(machineAt(at(e)).firehouse.flash).toBe(1)
    expect(machineAt(at('thump1') - 1).firehouse.flash).toBe(0)
    for (const n of frames) if (n >= at('kick')) expect(machineAt(n).firehouse.flash).toBe(0)
  })
  it('NO FLIPPER FLIPS BEFORE HIS CLICK: the right Street flipper hangs, sags under him and gives no answer until the click (T92 c)', () => {
    for (const n of frames) {
      const m = machineAt(n)
      if (n < at('land')) expect(m.flipper.degrees, `frame ${n}`).toBe(25)
      else if (n < at('click')) expect(m.flipper.degrees, `frame ${n}`).toBeGreaterThanOrEqual(25 - 1e-9)
      if (n < at('click')) expect(m.flipper.wake, `frame ${n}`).toBe(0)
      expect(m.dead).not.toContain(m.flipper.index)
    }
    expect(machineAt(at('click')).flipper.wake).toBe(1)
    expect(Math.min(...frames.filter((n) => n >= at('click')).map((n) => machineAt(n).flipper.degrees))).toBeLessThan(0)
  })
  it('the drain lamps chase from the Student Loans blow to the click', () => {
    expect(machineAt(at('loans') - 1).drainChase.on).toBe(false)
    expect(machineAt(at('loans')).drainChase.on).toBe(true)
    expect(machineAt(at('click')).drainChase.on).toBe(false)
    // Where the take's clock stands on the blow the chase runs from the first frame after the stand.
    expect(machineAt(at('loans') + standOf('loans') + 1).drainChase.lamps).toBeGreaterThan(machineAt(at('loans')).drainChase.lamps)
  })
})

describe('pinball scene, sequence 3: the effects, the room and the cues', () => {
  it('steam rises while the house holds him; the ball burns from the kick to the border', () => {
    expect(fxAt(at('kick') - 1).steam.level).toBe(1)
    expect(fxAt(at('kick') + FX.steamClear).steam.level).toBe(0)
    for (const n of frames) expect(fxAt(n).fire.on, `frame ${n}`).toBe(n >= at('kick'))
  })
  it('the fire ages on the take\'s true seconds', () => {
    const d = fxAt(at('click') - 1).fire.seconds - fxAt(at('click') - 2).fire.seconds
    expect(d).toBeGreaterThan(0)
    expect(d).toBeLessThanOrEqual(1 / 60 + 1e-9)
  })
  it('the ring flickers under his tip, the light over his glass snaps on with his jab, the flipper\'s ring is solid on the click; all run out before the next sequence', () => {
    // THE CLICK IS SET UP IN THE FALL (T92 c, with T66 i, j, T67 b): the ring flickers on the dead flipper from the top wall's own frame (behind the
    // switch ringBefore), gathering, for six frames or more; his point is on it before he jabs; solid and bursting on the click's own frame, not before.
    expect(fxAt(at('kick')).ring.state).toBe('off')
    expect(ringOnAt()).toBe(Math.min(at('wall'), tipOnAt()))
    expect(fxAt(ringOnAt() - 1).ring.state).toBe('off')
    for (let n = ringOnAt(); n < at('click'); n++) {
      const r = fxAt(n).ring
      expect(r.state, `frame ${n}`).toBe('flicker')
      expect(r.level).toBeGreaterThanOrEqual(FX.flicker)
      expect(r.level).toBeLessThan(1) // never solid before the click
      if (n > ringOnAt()) expect(r.level).toBeGreaterThan(fxAt(n - 1).ring.level) // it gathers as the click nears
    }
    expect(at('click') - ringOnAt()).toBeGreaterThanOrEqual(6)
    expect(tipOnAt()).toBeLessThan(jabAt())
    expect(fxAt(at('click')).ring.state).toBe('burst')
    // The firehouse's windows and lamps flash red on the slam's own frame and on each thump (rulings 4, N).
    if (!hammer()) for (const e of ['slam', 'thump1', 'thump2'] as const) expect(fxAt(at(e)).flash).toBe(1)
    else {
      // Under the hammer the red grows from the slam through the three blows, and each blow's red is out on the frame before the next blow (T127 q).
      const red = (['slam', ...blows] as const).map((e) => fxAt(at(e)).flash)
      for (let i = 1; i < red.length; i++) expect(red[i]!, `blow ${i}`).toBeGreaterThan(red[i - 1]!)
      expect(red[0]!).toBeGreaterThan(0)
      expect(red[red.length - 1]).toBe(1)
      for (const e of blows.slice(1)) { expect(fxAt(at(e) - 1).flash, `the frame before ${e}`).toBe(0); expect(fxAt(at(e) - 1).shake, `the frame before ${e}`).toBe(0) }
    }
    expect(fxAt(at('kick')).flash).toBe(0)
    expect(fxAt(jabAt() - 1).clickRing.on).toBe(false)
    expect(fxAt(jabAt()).clickRing).toMatchObject({ on: true, k: 0 })
    expect(fxAt(at('click')).clickRing.on).toBe(true)
    expect(at('click') + FX.clickRing).toBeLessThanOrEqual(until)
    expect(fxAt(until - 1).clickRing.on && at('click') + FX.clickRing < until).toBe(false)
  })
  it('the lens is asked to shake on the thumps only', () => {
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
    expect(Object.entries(EVENTS).every(([e, name]) => has(name) || (e === 'thump3' && !hammer()) || (e.startsWith('bounce') && !sill()))).toBe(true)
  })
  it('the effects layer calls the kit: no fire while the house holds him, one fire after, the scorch trail where he rolled, no steam', () => {
    const drawn = (n: number): DrawList => { const out: DrawList = []; drawEffects({ n, seq: 's03', local: n - first, frames: until - first, u: (n - first) / (until - first), seconds: n / 60 }, out); return out }
    const ids = (n: number): string[] => drawn(n).map((s) => s.id)
    expect(ids(at('kick') - 1).some((i) => /^kitfx\.fire/.test(i))).toBe(false)
    // No steam is drawn in the hold (struck by the director, 5:16 AM MT December 4).
    for (let n = first; n < until; n++) expect(ids(n).some((i) => /^kitfx\.steam/.test(i)), `frame ${n}`).toBe(false)
    expect(ids(at('sling')).filter((i) => /^kitfx\.fire/.test(i)).length).toBe(1)
    // The click is set up in the fall: the dead flipper is marked 12 frames or more before the click, and the sequence runs 9 or more after it.
    expect(at('click') - ringOnAt()).toBeGreaterThanOrEqual(12)
    expect(until - at('click')).toBeGreaterThanOrEqual(9)
    expect(ids(at('land')).includes('kitfx.trail')).toBe(true)
    // The trail ends at his landing and begins again on the click (ruling T101 a): none on the click's own frame, his new way three frames on.
    expect(fxAt(at('land') - 1).scorch).toMatchObject({ from: at('kick'), to: at('land') - 1, left: 1 })
    expect(fxAt(at('click') - 1).scorch.to).toBe(at('land'))
    expect(fxAt(at('click') - 1).scorch.left).toBeLessThan(0.5)
    expect(ids(at('click')).includes('kitfx.trail')).toBe(false)
    expect(fxAt(at('click') + 3).scorch).toMatchObject({ on: true, from: at('click'), to: at('click') + 3, left: 1 })
    expect(ids(at('click') + 3).includes('kitfx.trail')).toBe(true)
    // The fire is handed the path he came by, newest first: it streams back along his path, never ahead of him.
    const fire = drawn(at('sling') - 1).find((s) => s.id === 'kitfx.fire.0')!
    const b = ballAt(at('sling') - 1), w = ballAt(at('sling') - 3)
    expect(Math.sign(fire.v![8]! - fire.v![5]!) * Math.sign(w.x - b.x)).toBeGreaterThanOrEqual(0)
  })
})
