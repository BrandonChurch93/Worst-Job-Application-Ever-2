// SCRATCH, UNREAD. It would stand as tests/scene-pinball-s03-street.test.ts, a new file: it replaces none, and the test of sequence 3's calls that stands in tests is not touched by it. It is run by nothing where it lies (its name ends in no test ending and its imports are written for the tests folder). Below this line the file is the test as run in scratch (md5 0f43a3ed424fd3e36b8ccef0d4e777af on my machine): sequence 3 of the pinball scene, 25 tests. Four run on every take, so the file is never green with nothing run: which story the take tells (the firehouse's slam inside the sequence, or the Street's blows on him; a take that tells neither fails), he seen on every frame and half frame (a pointer from the scene, on the page, in front of the lens, his flat side to the lens), his look never scaled, squashed or bent, and the sequence's border. The other 21 run only on a take that lays the Street without the firehouse. There it asks that his whole disc is inside the picture on every frame and half frame; that his point turns no more than 40 degrees from one frame to the next but on three frames named as open faults (the last Street blow before the top wall, the top wall, his click), each of which must still be over 40, so that a cured frame fails the test until its name is struck; that nothing stops him but a named contact, that he keeps his speed, that he points, jabs and clicks on the film's frames, that no bat moves before his click, that the firehouse and Student Loans do nothing, that every named contact is lit on its own frame and no frame is lit without one, that his fire, the ring, the scorch trail and the sounds hang on names of the take. It has no switch of its own. It reads the scene's switch file softly: it asks that nine words this sequence reads as on are on and that the word streetStruckRide is on for the bound on his turn, and it asks a flash on the Street's blows and the steel ball's only where the word streetBlowsLit is on. One of its tests, the list of bats that hang dead, fails beside the older table trial in this folder (the list there is typed for one bat) and passes beside the newer one, which reckons that list from the bat the take lands him on.
import { describe, expect, it } from 'vitest'
import { has, span, at as takeAt } from '../src/scenes/pinball/clock'
import * as NAMES from '../src/scenes/pinball/kit/s03-names'
import { EVENTS, at, named, ballAt, rateAt, timeAt, trackAt } from '../src/scenes/pinball/kit/s03-names'
import { calls, cues } from '../src/scenes/pinball/s03/cues'
import { HERO, actAt, aimAt, glassAt, jabAt, marksAt, seatAt, tipOnAt } from '../src/scenes/pinball/s03/hero'
import { machineAt, roomAt } from '../src/scenes/pinball/s03/table'
import { FX, fxAt, ringOnAt, draw as drawEffects } from '../src/scenes/pinball/s03/effects'
import { scene } from '../src/scenes/pinball/index'
import { ROOM } from '../src/scenes/pinball/kit/seat'
import * as SWITCHES from '../src/scenes/pinball/switches'
import { project } from '../src/stage/camera'
import { table } from '../src/table/layout'
import type { CameraPose, DrawList } from '../src/stage/types'

// Sequence 3 of the pinball scene on a take that lays the Street without the firehouse: the calls of its layers, read against the take.
// No frame is typed: every frame is a name of the take, or a named length from one. The names file is read softly, so this file loads beside
// a names file that knows nothing of the Street. FOUR TESTS RUN ON EVERY TAKE, so the file is never green with nothing run: which story the
// take tells (it fails where the take tells neither), he seen on every frame and half frame, his look never sized, the sequence's border.
// The Street's tests run only on a take that lays the Street; on a take that lays the firehouse's slam inside the sequence they stand aside.
type Named = { name: string; n: number }
const soft = NAMES as unknown as { street?: () => boolean; streetBlowsNamed?: () => Named[]; steelBlow?: () => number | null; fireFrom?: () => number }
const onStreet = soft.street?.() === true
const first = at('cutIn'), until = at('out')
const frames = Array.from({ length: until - first }, (_, i) => first + i)
const halves = Array.from({ length: (until - first) * 2 }, (_, i) => first + i / 2)
const blows = (): Named[] => soft.streetBlowsNamed?.() ?? []
const steel = (): number | null => soft.steelBlow?.() ?? null
const fireFrom = (): number => soft.fireFrom?.() ?? at('kick')
const inside = (n: number): boolean => n >= first && n < until
// Every contact of the sequence the take names: the Street's blows on him, the top wall, the steel ball's blow, his click, the slingshot.
const contacts = (): number[] => [...blows().map((b) => b.n), at('wall'), steel() ?? -1, at('click'), at('sling')].filter(inside)
const drawn = (n: number): DrawList => { const out: DrawList = []; drawEffects({ n, seq: 's03', local: n - first, frames: until - first, u: (n - first) / (until - first), seconds: n / 60 }, out); return out }
const ids = (n: number): string[] => drawn(n).map((s) => s.id)
const flare = (n: number): boolean => ids(n).some((i) => /^pinball-fx\.flare/.test(i))
// The film's picture, the size the checks below are reckoned in.
const WIDE = 960, HIGH = 540
// The most his point may turn from one whole frame to the next, in degrees, and a word of the scene's switch file read softly.
const TURN = 40
const word = (w: string): boolean => (SWITCHES as unknown as Record<string, unknown>)[w] === true
type Pointer = { x: number; y: number; z?: number; onPage?: boolean; scale?: number; squash?: number; bend?: number; strain?: number; face?: { x: number; y: number; z: number } }
const shownAt = (n: number): { pointer: Pointer | undefined; pose: CameraPose; middle: [number, number, number] } => {
  const f = scene.frameAt(n), pointer = f.frame.cursors?.[0] as Pointer | undefined
  return { pointer, pose: f.pose as CameraPose, middle: pointer ? [pointer.x - 960, 540 - pointer.y, (pointer.z ?? 0) + ROOM.ball / 2 + 1] : [0, 0, 0] }
}

describe('pinball scene, sequence 3 on every take', () => {
  it('the take tells one of two stories: it lays the firehouse\'s slam inside the sequence, or it names the Street\'s blows on him here; a take that tells neither fails', () => {
    if (onStreet) expect(blows().length).toBeGreaterThan(0)
    else { expect(has(EVENTS.slam)).toBe(true); expect(inside(takeAt(EVENTS.slam))).toBe(true) }
  })
  it('HE IS SEEN ON EVERY PICTURE: the scene hands a pointer on every frame and half frame, on the page, in front of the lens, his flat side to the lens', () => {
    expect(halves.length).toBeGreaterThan(0)
    for (const n of halves) {
      const { pointer, pose, middle } = shownAt(n)
      expect(pointer, `frame ${n}`).toBeDefined()
      expect(pointer!.onPage, `frame ${n}`).not.toBe(false)
      expect(pointer!.face, `frame ${n}`).toBeDefined()
      expect(project(pose, middle, WIDE, HIGH).depth, `frame ${n}`).toBeGreaterThan(0)
      // How far his flat side is turned to the lens: 1 square on, 0 edge on.
      const f = pointer!.face!, e = [pose.eye[0] - middle[0], pose.eye[1] - middle[1], pose.eye[2] - middle[2]] as const
      const turned = Math.abs(f.x * e[0] + f.y * e[1] + f.z * e[2]) / (Math.hypot(...e) || 1) / (Math.hypot(f.x, f.y, f.z) || 1)
      expect(turned, `frame ${n}: his flat side to the lens`).toBeGreaterThanOrEqual(0.5)
    }
  })
  it('his look is never stretched, squashed, bent or scaled', () => {
    for (const n of halves) {
      const { pointer } = shownAt(n)
      expect(pointer!.scale ?? 1, `frame ${n}`).toBe(1)
      expect(pointer!.squash ?? 1, `frame ${n}`).toBe(1)
      expect(pointer!.bend ?? 0, `frame ${n}`).toBe(0)
      expect(pointer!.strain ?? 0, `frame ${n}`).toBe(0)
    }
  })
  it('the sequence starts on the take\'s border; a stand-in ends early, never late', () => {
    expect(span('s03').from).toBe(first)
    expect(until).toBeLessThanOrEqual(span('s03').until)
    expect(until).toBeGreaterThan(first)
  })
})

describe.runIf(onStreet)('pinball scene, sequence 3 on the Street: he is seen', () => {
  // (On a take that lays the firehouse inside the sequence his disc is over the picture's edge on the frames the leaf holds him down, so
  // this bound is asked on the Street only, where nothing holds him.)
  it('HIS WHOLE DISC IS INSIDE THE PICTURE on every frame and half frame', () => {
    for (const n of halves) {
      const { pose, middle } = shownAt(n)
      const p = project(pose, middle, WIDE, HIGH), r = (p.pxPerUnit * ROOM.ball) / 2
      expect(Math.min(p.x - r, WIDE - p.x - r, p.y - r, HIGH - p.y - r), `frame ${n}: his disc against the picture's edge`).toBeGreaterThanOrEqual(0)
    }
  })
  // HIS POINT COMES ROUND, IT DOES NOT SNAP. The turn of his point from one whole frame to the next, as the lens of each frame seats him.
  // Three frames are OPEN FAULTS, named by the take's own names: the last of the Street's blows on him before the top wall, the top wall,
  // and his click. Each of them is asked to be STILL over the bound: when one is cured this test fails until its name is struck from the
  // list, so the list can only shrink. The bound holds only with the ride through the blows on (the word streetStruckRide), which is asked.
  it('HIS POINT TURNS NO MORE THAN 40 DEGREES A FRAME but on three named frames, the open faults: the last Street blow before the top wall, the top wall, his click', () => {
    expect(word('streetStruckRide'), 'streetStruckRide').toBe(true)
    const open = [blows().at(-1)!.n, at('wall'), at('click')]
    expect(new Set(open).size).toBe(3)
    for (const f of open) expect(inside(f) && f > first, `open fault ${f}`).toBe(true)
    const tipAt = (n: number): readonly number[] => seatAt(n, shownAt(n).pose.eye as [number, number, number])!.tip
    const turn = (n: number): number => { const a = tipAt(n - 1), b = tipAt(n); return (Math.acos(Math.max(-1, Math.min(1, a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!))) * 180) / Math.PI }
    for (const n of frames.slice(1)) {
      if (open.includes(n)) expect(turn(n), `frame ${n}: an open fault, struck from the list when cured`).toBeGreaterThan(TURN)
      else expect(turn(n), `frame ${n}`).toBeLessThanOrEqual(TURN)
    }
  })
  it('no act of his is unseen and nothing holds him: he rides until he turns his point to the bat, on the steel ball\'s blow and not before', () => {
    for (const n of halves) { expect(actAt(n).act, `frame ${n}`).not.toBe('unseen'); expect(actAt(n).act, `frame ${n}`).not.toBe('held'); expect(actAt(n).act === 'runIn', `frame ${n}`).toBe(n < aimAt()) }
    expect(steel()).not.toBeNull()
    expect(aimAt()).toBe(steel())
    expect(aimAt()).toBeLessThanOrEqual(at('land'))
    expect(actAt(aimAt() - 1).act).not.toBe('pointClick')
  })
  it('his seat is the pose kit\'s on every frame and half frame: a turn and a place, never a size', () => {
    const eye: [number, number, number] = [900, -3000, 700]
    for (const n of halves) {
      const s = seatAt(n, eye)
      expect(s === null, `frame ${n}`).toBe(false)
      if (s) { expect(Object.keys(s).sort()).toEqual(['face', 'shift', 'tip']); expect(Math.hypot(...s.tip)).toBeCloseTo(1, 6) }
    }
    expect(Number.isFinite(glassAt(at('click')).v[0])).toBe(true)
  })
})

describe.runIf(onStreet)('pinball scene, sequence 3 on the Street: the take has what the sequence reads', () => {
  it('every name of the table of names is in the take; the house\'s names lie outside the sequence; the Street\'s fall in order', () => {
    expect(Object.values(EVENTS).every((name) => has(name))).toBe(true)
    for (const e of ['slam', 'thump1', 'thump2', 'squeeze', 'kick', 'loans'] as const) expect(inside(at(e)), e).toBe(false)
    const order = [first, ...blows().map((b) => b.n), at('wall'), steel()!, at('land'), at('click'), until]
    for (let i = 1; i < order.length; i++) expect(order[i]!, `place ${i} of the order`).toBeGreaterThanOrEqual(order[i - 1]!)
    expect(at('click')).toBeLessThan(until)
    if (named('bank')) expect(at('bank')).toBeGreaterThan(at('click'))
  })
  it('NOTHING STOPS HIM BUT A BLOW: he moves on every frame the take\'s clock runs, and the clock stands only from a named contact\'s own frame, four frames at the most', () => {
    const step = (n: number): number => Math.hypot(ballAt(n + 1).x - ballAt(n).x, ballAt(n + 1).y - ballAt(n).y, ballAt(n + 1).z - ballAt(n).z)
    for (const n of frames.slice(0, -1)) {
      if (rateAt(n) > 0) expect(step(n), `frame ${n}`).toBeGreaterThan(1e-3)
      else expect(contacts().some((f) => n >= f && n < f + 4), `frame ${n}: the clock stands`).toBe(true)
    }
  })
  it('HE KEEPS HIS SPEED: 8 of 10 or more in true balls a second but where the top wall has struck him (6 of 10 until the steel ball strikes him) and on the bat that sags under him (about 5); he loses speed only on a named contact', () => {
    const full = 36
    for (const n of frames) {
      const least = n >= at('land') && n < at('click') ? 0.45 : n >= at('wall') && n < steel()! ? 0.6 : 0.79
      expect(ballAt(n).speed, `frame ${n}`).toBeGreaterThanOrEqual(least * full)
    }
    // A fall of his speed from one frame to the next by more than half a ball a second has a cause the take names on that frame or the one before.
    const causes = [...contacts(), at('land')]
    for (const n of frames.slice(1)) if (ballAt(n - 1).speed - ballAt(n).speed > 0.5) expect(causes.some((f) => f === n || f === n - 1), `frame ${n}`).toBe(true)
  })
  it('the take\'s true seconds never run back and stand only where its clock stands; no cell names a slowing; the clock eases to three quarters of the true pace and no slower', () => {
    expect(Object.keys(EVENTS).some((e) => e.startsWith('slow'))).toBe(false)
    for (const n of frames.slice(1)) {
      if (rateAt(n - 1) === 0) expect(timeAt(n), `frame ${n}`).toBe(timeAt(n - 1))
      else expect(timeAt(n), `frame ${n}`).toBeGreaterThan(timeAt(n - 1))
    }
    if (!has('slowBegin')) for (const n of frames) if (rateAt(n) !== 0) { expect(rateAt(n), `frame ${n}`).toBeGreaterThanOrEqual(0.75); expect(rateAt(n), `frame ${n}`).toBeLessThanOrEqual(1.05) }
  })
})

describe.runIf(onStreet)('pinball scene, sequence 3 on the Street: the point and the click', () => {
  it('turns and points from the steel ball\'s blow, held before the click, on the film\'s own frames', () => {
    const acts = frames.filter((n) => n >= aimAt() && n < at('click')).map((n) => actAt(n))
    expect(acts.every((a) => a.act === 'pointClick')).toBe(true)
    const phases = acts.map((a) => (a.act === 'pointClick' ? a.phase : ''))
    const held = jabAt() - tipOnAt()
    expect(phases.filter((p) => p === 'hold').length).toBe(held)
    expect(held).toBeGreaterThanOrEqual(Math.min(12, Math.floor((jabAt() - aimAt()) * 0.45)))
    expect(held).toBeGreaterThanOrEqual(3)
    expect(phases.filter((p) => p === 'dip').length).toBe(HERO.jab)
    expect(phases.join(',')).toMatch(/^(plant,)*(turn,)+(hold,)+(dip,?)+$/)
  })
  it('jabs two frames before the click and rides point first to the border', () => {
    const c = actAt(jabAt())
    expect(c.act === 'pointClick' && c.phase === 'dip' && c.k === 0).toBe(true)
    expect(jabAt()).toBe(at('click') - HERO.jab)
    const done = marksAt().done
    if (done < until) { expect(actAt(done).act).toBe('pointFirst'); expect(actAt(until - 1).act).toBe('pointFirst') }
  })
})

describe.runIf(onStreet)('pinball scene, sequence 3 on the Street: the machine', () => {
  it('the firehouse does nothing here: its door stands as it stood, no red in its windows, no kick, no steam, no shake asked of the lens', () => {
    for (const n of frames) {
      const m = machineAt(n), f = fxAt(n)
      expect(m.firehouse, `frame ${n}`).toEqual({ door: 0, flash: 0, kick: 0 })
      expect(f.flash, `frame ${n}`).toBe(0)
      expect(f.shake, `frame ${n}`).toBe(0)
      expect(f.steam.level, `frame ${n}`).toBe(0)
      expect(ids(n).some((i) => /^kitfx\.steam/.test(i)), `frame ${n}`).toBe(false)
    }
  })
  it('NO FLIPPER FLIPS BEFORE HIS CLICK: the bat he lands on is a Street bat; it hangs, sags under him and gives no answer until the click; every other bat of the table hangs still through the sequence', () => {
    const bat = machineAt(first).flipper, rest = bat.degrees
    expect(bat.id.startsWith('street.flipper.')).toBe(true)
    for (const n of frames) {
      const m = machineAt(n)
      expect(m.flipper.index).toBe(bat.index)
      if (n < at('land')) expect(m.flipper.degrees, `frame ${n}`).toBe(rest)
      else if (n < at('click')) expect(m.flipper.degrees, `frame ${n}`).toBeGreaterThanOrEqual(rest - 1e-9)
      if (n < at('click')) expect(m.flipper.wake, `frame ${n}`).toBe(0)
      for (const f of table.flippers) if (f.index !== bat.index) expect(Math.abs(trackAt(`flipper.${f.index}`, n) - trackAt(`flipper.${f.index}`, first)), `frame ${n}, ${f.id}`).toBeLessThan(0.01)
    }
    expect(machineAt(at('click')).flipper.wake).toBe(1)
    expect(Math.min(...frames.filter((n) => n >= at('click')).map((n) => machineAt(n).flipper.degrees))).toBeLessThan(0)
  })
  it('the list of bats that hang dead leaves out the bat that answers his click', () => {
    for (const n of frames) expect(machineAt(n).dead, `frame ${n}`).not.toContain(machineAt(n).flipper.index)
  })
  it('Student Loans is not struck here: it does not rock, the drain\'s lamps do not chase, the plate stays dark; the slingshot\'s arm is out from its own frame', () => {
    for (const n of frames) {
      const m = machineAt(n)
      expect(m.loans, `frame ${n}`).toBe(0)
      expect(m.drainChase.on, `frame ${n}`).toBe(false)
      expect(m.plate, `frame ${n}`).toBe(0)
      expect(m.slingHazard > 0, `frame ${n}`).toBe(n >= at('sling'))
    }
  })
  it('the room keeps the Street lit and the dark whole', () => {
    for (const n of frames) expect(roomAt(n)).toMatchObject({ street: 1, dark: 1 })
  })
})

describe.runIf(onStreet)('pinball scene, sequence 3 on the Street: the effects and the cues', () => {
  it('the words this piece reads as on are on in the scene\'s switch file', () => {
    const words = SWITCHES as unknown as Record<string, unknown>
    for (const w of ['driveSeen', 'blowsOnHim', 'kickPointFirst', 'clickGlowOffHim', 'flameFromSteel', 'fireOffHim', 'clickFlashAtBat', 'clickLitAsFour', 'wallBlowOffGlass']) expect(words[w], w).toBe(true)
  })
  it('A FLASH ON EVERY CONTACT AND NONE WITHOUT ONE: each named contact is lit on its own frame and on the half frame after it (the Street\'s blows and the steel ball\'s only with their own word, streetBlowsLit, on); every lit frame lies within six frames of a contact', () => {
    const lit = (SWITCHES as unknown as Record<string, unknown>).streetBlowsLit === true
    const always = [at('wall'), at('click'), at('sling')].filter(inside)
    for (const f of lit ? contacts() : always) { expect(flare(f), `the contact on ${f}`).toBe(true); expect(flare(f + 0.5), `the contact on ${f}, its half frame`).toBe(true) }
    if (!lit) for (const f of contacts()) if (!always.includes(f)) expect(flare(f), `the contact on ${f}, its word off`).toBe(false)
    for (const n of halves) if (flare(n)) expect(contacts().some((f) => Math.floor(n + 1e-6) >= f && Math.floor(n + 1e-6) < f + 6), `frame ${n}`).toBe(true)
  })
  it('he burns from the steel ball\'s blow to the border and not before; the fire ages on the take\'s true seconds', () => {
    expect(fireFrom()).toBe(steel())
    for (const n of frames) expect(fxAt(n).fire.on, `frame ${n}`).toBe(n >= fireFrom())
    const d = fxAt(at('click') - 1).fire.seconds - fxAt(at('click') - 2).fire.seconds
    expect(d).toBeGreaterThan(0)
    expect(d).toBeLessThanOrEqual(1 / 60 + 1e-9)
  })
  it('the ring flickers on the bat from the frame he turns his point to it, the light over his glass snaps on with his jab, the bat\'s ring is solid on the click; all run out before the next sequence', () => {
    expect(ringOnAt()).toBe(Math.min(aimAt(), tipOnAt()))
    for (const n of frames) if (n < ringOnAt()) expect(fxAt(n).ring.state, `frame ${n}`).toBe('off')
    for (let n = ringOnAt(); n < at('click'); n++) {
      const r = fxAt(n).ring
      expect(r.state, `frame ${n}`).toBe('flicker')
      expect(r.level).toBeGreaterThanOrEqual(FX.flicker)
      expect(r.level).toBeLessThan(1) // never solid before the click
      if (n > ringOnAt()) expect(r.level).toBeGreaterThan(fxAt(n - 1).ring.level) // it gathers as the click nears
    }
    expect(at('click') - ringOnAt()).toBeGreaterThanOrEqual(12)
    expect(until - at('click')).toBeGreaterThanOrEqual(9)
    expect(tipOnAt()).toBeLessThan(jabAt())
    expect(fxAt(at('click')).ring.state).toBe('burst')
    expect(fxAt(jabAt() - 1).clickRing.on).toBe(false)
    expect(fxAt(jabAt()).clickRing).toMatchObject({ on: true, k: 0 })
    expect(fxAt(at('click')).clickRing.on).toBe(true)
    expect(at('click') + FX.clickRing).toBeLessThanOrEqual(until)
    expect(fxAt(until - 1).clickRing.on && at('click') + FX.clickRing < until).toBe(false)
  })
  it('the effects layer calls the kit: no fire before the steel ball\'s blow, one fire after, the scorch trail where he rolled', () => {
    expect(ids(fireFrom() - 1).some((i) => /^kitfx\.fire/.test(i))).toBe(false)
    expect(ids(until - 1).filter((i) => /^kitfx\.fire/.test(i)).length).toBe(1)
    expect(ids(at('land')).includes('kitfx.trail')).toBe(true)
    // The trail ends at his landing and begins again on the click: none on the click's own frame, his new way three frames on.
    expect(fxAt(at('land') - 1).scorch).toMatchObject({ from: fireFrom(), to: at('land') - 1, left: 1 })
    expect(fxAt(at('click') - 1).scorch.to).toBe(at('land'))
    expect(fxAt(at('click') - 1).scorch.left).toBeLessThan(0.5)
    expect(ids(at('click')).includes('kitfx.trail')).toBe(false)
    expect(fxAt(at('click') + 3).scorch).toMatchObject({ on: true, from: at('click'), to: at('click') + 3, left: 1 })
    expect(ids(at('click') + 3).includes('kitfx.trail')).toBe(true)
    // The fire is handed the path he came by, newest first: it streams back along his path, never ahead of him.
    const fire = drawn(until - 2).find((s) => s.id === 'kitfx.fire.0')!
    const b = ballAt(until - 2), w = ballAt(until - 4)
    expect(Math.sign(fire.v![8]! - fire.v![5]!) * Math.sign(w.x - b.x)).toBeGreaterThanOrEqual(0)
  })
  it('every cue hangs on a name the take lays before the scene\'s end, and every call so laid is a cue; the click ducks all else; nothing sounds on his landing', () => {
    for (const c of cues) { expect(has(c.at), c.at).toBe(true); expect(takeAt(c.at), c.at).toBeLessThan(takeAt('out')) }
    const laid = calls.filter((c) => has(EVENTS[c.on]) && takeAt(EVENTS[c.on]) < takeAt('out') && !(c.name === 'roll' && has('steelOut.1') && takeAt('steelOut.1') < takeAt('out')))
    expect(cues.map((c) => `${c.name} on ${c.at}`)).toEqual(laid.map((c) => `${c.name} on ${EVENTS[c.on]}`))
    expect(calls.find((c) => c.name === 'click')).toMatchObject({ on: 'click', duck: true })
    expect(cues.some((c) => c.name === 'click')).toBe(true)
    expect(calls.some((c) => c.on === 'land')).toBe(false)
    expect(calls.filter((c) => c.name.includes('bell')).length).toBe(1)
    // The scene's own list is in the take's order, and every cue of this sequence is in it.
    const heard = scene.cues()
    for (let i = 1; i < heard.length; i++) expect(heard[i]!.frame, `${heard[i]!.name}`).toBeGreaterThanOrEqual(heard[i - 1]!.frame)
    for (const c of cues) expect(heard.some((h) => h.name === c.name && h.frame === takeAt(c.at)), c.name).toBe(true)
  })
})
