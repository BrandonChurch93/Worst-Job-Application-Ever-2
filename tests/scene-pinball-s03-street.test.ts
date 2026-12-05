import { describe, expect, it } from 'vitest'
import { has, span, at as takeAt } from '../src/scenes/pinball/clock'
import * as NAMES from '../src/scenes/pinball/kit/s03-names'
import { EVENTS, at, named, ballAt, rateAt, timeAt, trackAt } from '../src/scenes/pinball/kit/s03-names'
import { calls, cues } from '../src/scenes/pinball/s03/cues'
import { HERO, actAt, aimAt, glassAt, jabAt, marksAt, seatAt, tipOnAt } from '../src/scenes/pinball/s03/hero'
import { machineAt, roomAt } from '../src/scenes/pinball/s03/table'
import { FX, fxAt, ringOnAt, draw as drawEffects } from '../src/scenes/pinball/s03/effects'
import { scene } from '../src/scenes/pinball/index'
import * as LENS from '../src/scenes/pinball/kit/lens/index'
import * as VIEWS from '../src/scenes/pinball/kit/lens/views'
import { ROOM } from '../src/scenes/pinball/kit/seat'
import * as SWITCHES from '../src/scenes/pinball/switches'
import { project } from '../src/stage/camera'
import { table } from '../src/table/layout'
import type { CameraPose, DrawList } from '../src/stage/types'

// Sequence 3 of the pinball scene on a take that lays the Street without the firehouse: the calls of its layers, read against the take.
// No frame is typed: every frame is a name of the take, or a named length from one. The names file is read softly, so this file loads beside
// a names file that knows nothing of the Street. FOUR TESTS RUN ON EVERY TAKE, so the file is never green with nothing run: which story the
// take tells (it fails where the take tells neither), he seen on every frame and half frame, his look never sized, the sequence's border.
// EACH TAKE THEN RUNS THE LINES OF THE STORY IT TELLS. On a take that lays the Street the Street's tests run. On a take that lays the
// firehouse's slam inside the sequence the 23 lines of the test of this sequence's calls run, at the foot of this file, as they stand in
// that test: the code of every line is equal to it, only the letters and numbers in brackets are left out of the titles and the comments.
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
// The most his tip may move from one frame held still to the next: the chord between the two tips, each of length 1, as one fixed eye seats him.
const STILL = 0.25
// THE OPEN FAULTS OF HIS SPEED AND OF THE TAKE'S CLOCK ON THE STREET, each list at its length: a list here can only shrink.
// SLOW: the frames he runs under 8 of 10, from the top wall's frame to the frame before the steel ball's blow.
// STOOD: the frames whose true seconds do not grow, the two frames after each of the two blows that stop the clock.
// OFF_PACE: the frames the clock does not run at the true pace: the four it stands on and the frames the take eases into four named contacts.
const OPEN = { slow: 18, stood: 4, offPace: 21 }
// The frames the take eases so that a contact falls on a frame the film shows, each run by the contact it leads into: how many frames
// it is, and how many frames at the true pace lie between it and the contact. No frame is typed: each is a length from a name.
const EASED: readonly { into: 'signPost' | 'signKick' | 'land' | 'steel'; frames: number; run: number }[] = [
  { into: 'signPost', frames: 2, run: 1 }, { into: 'signKick', frames: 10, run: 1 }, { into: 'land', frames: 1, run: 1 }, { into: 'steel', frames: 4, run: 0 }
]
// THE CALLS WITHOUT A CUE ON THE STREET, each by its sound and the name it hangs on. The firehouse's and Student Loans' names lie outside the
// sequence on such a take, so nothing of them sounds here. His fire's two sounds and his roll hang on the firehouse's kick as well: on the
// Street he burns from the steel ball's blow, and no sound of this list is called for that. Each call named here is asked to be STILL
// without a cue, and every call not named here to have exactly one: a call that gains a cue fails the test until its line is struck.
const NO_CUE: readonly string[] = [
  'firehouse-slam on slam', 'firehouse-bell on slam', 'spring-wind on slam', 'house-thump on thump1', 'house-thump on thump2',
  'firehouse-bang on kick', 'fire-whoomph on kick', 'fire-roar on kick', 'roll on kick', 'loans-blow on loans'
]
// The lens's own files, read softly: its take, the view it gives a frame (a view begins on a named border and ends on the next), and every
// cut inside the Street's view.
const lens = LENS as unknown as { take?: unknown; shotAt?: (take: unknown, n: number) => { view: string } | null }
const streetCuts = (): number[] => (VIEWS as unknown as { streetCuts?: (take: unknown) => number[] }).streetCuts?.(lens.take) ?? []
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
  // DEAD STILL IN THE FRAMES HELD STILL. From the pose kit's mark `on` to his jab his point stays on the one place on the bat: from one
  // held frame to the next his tip may move only as his own way turns the line to that place, under STILL. ONE STEP IS AN OPEN FAULT,
  // named by the mark: the step out of `on` itself. It is asked to be STILL over the bound, so when it is cured this test fails until
  // its name is struck, and the list can only shrink.
  it('DEAD STILL IN THE FRAMES HELD STILL: his tip moves under a quarter from one held frame to the next but on one named step, the open fault: out of the mark where his point comes on', () => {
    const eye: [number, number, number] = [900, -3000, 700]
    const held = frames.filter((n) => { const a = actAt(n); return a.act === 'pointClick' && a.phase === 'hold' })
    expect(held.length).toBeGreaterThanOrEqual(3)
    expect(held[0]).toBe(marksAt().on)
    expect(held.at(-1)).toBe(jabAt() - 1)
    const open = [marksAt().on]
    const step = (n: number): number => { const a = seatAt(n, eye)!.tip, b = seatAt(n + 1, eye)!.tip; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    for (const n of held.slice(0, -1)) {
      if (open.includes(n)) expect(step(n), `frame ${n}: an open fault, struck from the list when cured`).toBeGreaterThanOrEqual(STILL)
      else expect(step(n), `frame ${n}`).toBeLessThan(STILL)
    }
  })
})

describe.runIf(onStreet)('pinball scene, sequence 3 on the Street: the take has what the sequence reads', () => {
  // A cut is seen as a leap of the lens: its eye more than a ball's width from where it stood one frame before.
  it('THE CUTS INSIDE THE PIECE ARE THE LENS\'S OWN NAMED ONES AND NO OTHER: the lens leaps only where one of its views gives way to the next or on a cut it names inside the Street\'s view; each on a frame the film shows, none on a named contact\'s frame', () => {
    expect(typeof lens.shotAt).toBe('function')
    const viewOf = (n: number): string => lens.shotAt!(lens.take, n)?.view ?? ''
    for (const n of frames) expect(viewOf(n), `frame ${n}: the lens has a view`).not.toBe('')
    const named = [...frames.slice(1).filter((n) => viewOf(n) !== viewOf(n - 1)), ...streetCuts().filter((n) => n > first && n < until)]
    const eyeAt = (n: number): readonly number[] => shownAt(n).pose.eye
    const leaps = frames.slice(1).filter((n) => { const a = eyeAt(n - 1), b = eyeAt(n); return Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!) > ROOM.ball })
    expect(leaps).toEqual([...new Set(named)].sort((a, b) => a - b))
    for (const n of leaps) { expect(n % 2, `cut on ${n}: the film shows the even frames`).toBe(0); expect(contacts(), `cut on ${n}`).not.toContain(n) }
  })
  // The names this sequence may ask of the take are these and no other: a name added to the table or taken from it fails here until this
  // list is changed with it.
  it('THE TABLE OF NAMES HOLDS EXACTLY ITS NAMES, eighteen, and no other', () => {
    const names = ['cutIn', 'slam', 'thump1', 'thump2', 'thump3', 'bounce1', 'bounce2', 'bounce3', 'squeeze', 'kick', 'cut2', 'loans', 'sling', 'wall', 'land', 'click', 'bank', 'out']
    expect(Object.keys(EVENTS).sort()).toEqual([...names].sort())
  })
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
  // HIS SPEED. The bound is 8 of 10 of his full speed, and about 5 on the bat that sags under him. THE OPEN FAULTS are the frames from the
  // top wall's frame to the frame before the steel ball's blow: the wall takes his speed and he has it back only from that blow. Each of
  // them is asked to be STILL under the bound, and to keep 6 of 10 or more; the list is asked to be no longer than it is.
  it('HE KEEPS HIS SPEED: never under 8 of 10 in true balls a second but on the bat that sags under him, where he keeps about 5, and on 18 named frames, the open faults: from the top wall\'s frame to the frame before the steel ball\'s blow, where he keeps 6 of 10 or more; he loses speed only on a named contact', () => {
    const full = 36
    const open = frames.filter((n) => n >= at('wall') && n < steel()!)
    expect(open.length).toBeLessThanOrEqual(OPEN.slow)
    for (const n of frames) {
      if (open.includes(n)) {
        expect(ballAt(n).speed, `frame ${n}: an open fault, struck from the list when cured`).toBeLessThan(0.79 * full)
        expect(ballAt(n).speed, `frame ${n}`).toBeGreaterThanOrEqual(0.6 * full)
      } else expect(ballAt(n).speed, `frame ${n}`).toBeGreaterThanOrEqual((n >= at('land') && n < at('click') ? 0.45 : 0.79) * full)
    }
    // A fall of his speed from one frame to the next by more than half a ball a second has a cause the take names on that frame or the one before.
    const causes = [...contacts(), at('land')]
    for (const n of frames.slice(1)) if (ballAt(n - 1).speed - ballAt(n).speed > 0.5) expect(causes.some((f) => f === n || f === n - 1), `frame ${n}`).toBe(true)
  })
  // THE TAKE'S CLOCK. The bounds are: the true seconds only grow, and he runs at the true pace. THE OPEN FAULTS, by the take's names: the
  // clock stands on the first Street blow's frame and on the steel ball's blow's, and on the frame after each, so the seconds do not grow
  // on the two frames after each of those blows; and the take eases the frames that run up to four named contacts. Each open frame is
  // asked to be STILL a fault, and each list to be no longer than it is.
  it('THE TAKE\'S TRUE SECONDS ONLY GROW but on four named frames, the open faults: the two frames after the first Street blow and after the steel ball\'s blow; no cell names a slowing; HE RUNS AT THE TRUE PACE but on 21 named frames, the open faults: the four the clock stands on and the frames the take eases into the sign post, the sign\'s kick, his landing and the steel ball\'s blow; no pace under three quarters', () => {
    expect(Object.keys(EVENTS).some((e) => e.startsWith('slow'))).toBe(false)
    const stops = [blows()[0]!.n, steel()!]
    const stood = stops.flatMap((f) => [f + 1, f + 2])
    expect(new Set(stood).size).toBe(stood.length)
    expect(stood.length).toBeLessThanOrEqual(OPEN.stood)
    for (const n of frames.slice(1)) {
      if (stood.includes(n)) expect(timeAt(n), `frame ${n}: an open fault, struck from the list when cured`).toBe(timeAt(n - 1))
      else expect(timeAt(n), `frame ${n}`).toBeGreaterThan(timeAt(n - 1))
      expect(rateAt(n - 1) === 0, `frame ${n}: the seconds stand only where the clock stands`).toBe(stood.includes(n))
    }
    const contact = { signPost: has('signPost') ? takeAt('signPost') : -1, signKick: has('signKick') ? takeAt('signKick') : -1, land: at('land'), steel: steel()! }
    for (const e of EASED) expect(inside(contact[e.into]), `${e.into}: a contact of the sequence`).toBe(true)
    const eased = EASED.flatMap((e) => Array.from({ length: e.frames }, (_, i) => contact[e.into] - e.run - e.frames + i))
    const offPace = [...stops.flatMap((f) => [f, f + 1]), ...eased]
    expect(new Set(offPace).size).toBe(offPace.length)
    expect(offPace.length).toBeLessThanOrEqual(OPEN.offPace)
    if (!has('slowBegin')) for (const n of frames) {
      if (offPace.includes(n)) expect(rateAt(n), `frame ${n}: an open fault, struck from the list when cured`).not.toBe(1)
      else expect(rateAt(n), `frame ${n}`).toBe(1)
      if (rateAt(n) !== 0) { expect(rateAt(n), `frame ${n}`).toBeGreaterThanOrEqual(0.75); expect(rateAt(n), `frame ${n}`).toBeLessThanOrEqual(1.05) }
    }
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
  it('ONE CUE FOR EACH CALL but the calls named as without one on the Street: each of those is still without one, and the list can only shrink', () => {
    const key = (c: { name: string; on: string }): string => `${c.name} on ${c.on}`
    for (const k of NO_CUE) expect(calls.some((c) => key(c) === k), `${k}: no such call`).toBe(true)
    expect(new Set(NO_CUE).size).toBe(NO_CUE.length)
    for (const c of calls) expect(cues.filter((q) => q.name === c.name && q.at === EVENTS[c.on]).length, key(c)).toBe(NO_CUE.includes(key(c)) ? 0 : 1)
    expect(cues.length).toBe(calls.length - NO_CUE.length)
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

// THE FIREHOUSE'S TAKE RUNS ITS WHOLE STORY: the 23 lines of the test of this sequence's calls, as they stand in that test. They run where
// the take lays the firehouse's slam inside the sequence and stand aside on a take that lays the Street. The code of each line is equal to
// that test's; the letters and numbers in brackets are left out of the titles and of the comments.
describe.runIf(!onStreet)('pinball scene, sequence 3 on a take that lays the firehouse inside it: the lines of the test of its calls', () => {
  // Sequence 3 of the pinball scene, FIRED: the calls of its five layers, read against the take (the take the scene's clock reads).
  // No frame is typed here either: every frame is an event of the take, or a named length from one.
  const first = at('cutIn'), until = at('out')
  const frames = Array.from({ length: until - first }, (_, i) => first + i)

  describe('pinball scene, sequence 3: the take has what the sequence reads', () => {
    it('every event of the table of names is in the take, and they fall in order', () => {
      const order = ['cutIn', 'slam', 'thump1', 'thump2', 'squeeze', 'kick', 'cut2', 'loans', 'sling', 'wall', 'land', 'click', 'out'] as const
      expect(Object.keys(EVENTS).sort()).toEqual([...order, 'bank'].sort()) // bank.1 is asked with named() before it is read: the take names it from the 720 clock on
      if (named('bank')) expect(at('bank')).toBeGreaterThan(at('click'))
      for (let i = 1; i < order.length; i++) expect(at(order[i]!), `${order[i - 1]} before ${order[i]}`).toBeGreaterThanOrEqual(at(order[i - 1]!))
    })
    it('the cut out of the firehouse falls on the kick\'s own frame, and it is the sequence\'s one cut: one view from the kick through the click', () => {
      expect(at('cut2')).toBe(at('kick'))
      expect(at('sling')).toBeGreaterThan(at('cut2'))
      expect(Object.keys(EVENTS).filter((e) => e.startsWith('cut'))).toEqual(['cutIn', 'cut2'])
    })
    it('the leaf stops him at the firehouse\'s mouth: he lies still from the slam to the leaf\'s last blow, which brings him forward a little', () => {
      const a = ballAt(at('slam')), b = ballAt(at('squeeze') - 1), c = ballAt(at('kick'))
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(1e-3)
      expect(Math.hypot(c.x - a.x, c.y - a.y)).toBeLessThan(0.3)
      expect(c.y).toBeGreaterThanOrEqual(a.y)
    })
    it('the sequence starts on the take\'s border; the firehouse holds him no longer than 30 frames; a stand-in ends early, never late', () => {
      expect(span('s03').from).toBe(first)
      expect(until).toBeLessThanOrEqual(span('s03').until)
      expect(at('kick') - at('slam')).toBeLessThanOrEqual(30)
    })
    it('HE KEEPS HIS SPEED: never under 8 of 10 in true balls a second but on the dead flipper that sags under him, where he keeps about 5; nowhere does he stand', () => {
      for (const n of frames) if (n >= at('kick')) expect(ballAt(n).speed, `frame ${n}`).toBeGreaterThanOrEqual((n >= at('land') && n < at('click') ? 0.45 : 0.79) * 36)
    })
    it('Student Loans on the kick\'s own frame; the take\'s true seconds only grow', () => {
      expect(at('loans')).toBe(at('kick'))
      for (const n of frames.slice(1)) expect(timeAt(n)).toBeGreaterThan(timeAt(n - 1))
    })
    it('NO SLOWED FILM of this sequence\'s own: no cell names a slowing, and where the take has none he falls from the wall at the true pace', () => {
      expect(Object.keys(EVENTS).some((e) => e.startsWith('slow'))).toBe(false)
      if (!has('slowBegin')) for (const n of frames) expect(rateAt(n), `frame ${n}`).toBe(1)
    })
  })

  describe('pinball scene, sequence 3: the hero', () => {
    it('is seen on every frame: running in until the leaf lands, held under it through the hold, then thrown', () => {
      for (const n of frames) { expect(actAt(n).act, `frame ${n}`).not.toBe('unseen'); expect(actAt(n).act === 'held', `frame ${n}`).toBe(n >= at('slam') && n < at('kick')); expect(actAt(n).act === 'runIn', `frame ${n}`).toBe(n < at('slam')) }
    })
    it('is thrown flat at each of the three blows and tumbles when the last has rung out, until he lands', () => {
      for (const e of ['kick', 'sling'] as const) expect(actAt(at(e)).act).toBe('flat')
      // The top wall's blow: thrown flat with the kit that plants him first; with the kit that goes straight onto the place the set-up begins on the wall's
      // own frame and the blow still rings in what he comes from.
      expect(actAt(at('wall')).act).toBe(aimAt() === at('wall') ? 'pointClick' : 'flat')
      expect(actAt(at('wall') - 1).act).toBe('tumble')
      // THE CLICK IS SET UP IN THE FALL: the wall's blow rings out in him, then his point goes down onto the flipper he is falling to.
      expect(aimAt()).toBeLessThanOrEqual(at('land'))
      expect(aimAt()).toBeGreaterThanOrEqual(at('wall'))
      expect(actAt(aimAt() - 1).act).not.toBe('pointClick')
    })
    it('plants, turns and points from his landing, held still before the click, on the film\'s own frames', () => {
      const acts = frames.filter((n) => n >= aimAt() && n < at('click')).map((n) => actAt(n))
      expect(acts.every((a) => a.act === 'pointClick')).toBe(true)
      const phases = acts.map((a) => (a.act === 'pointClick' ? a.phase : ''))
      // Held still from the pose kit's own mark `on` to his jab: as many frames as the fall leaves room for (the pose kit's own share of the way from his
      // aim to his jab, 20 at the most); the jab lies HERO.jab frames before the click (cause before effect).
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
    it('the windows flash red on the two thumps only', () => {
      expect(machineAt(at('thump1')).firehouse.flash).toBe(1)
      expect(machineAt(at('thump2')).firehouse.flash).toBe(1)
      expect(machineAt(at('thump1') - 1).firehouse.flash).toBe(0)
      for (const n of frames) if (n >= at('kick')) expect(machineAt(n).firehouse.flash).toBe(0)
    })
    it('NO FLIPPER FLIPS BEFORE HIS CLICK: the right Street flipper hangs, sags under him and gives no answer until the click', () => {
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
      expect(machineAt(at('loans') + 1).drainChase.lamps).toBeGreaterThan(machineAt(at('loans')).drainChase.lamps)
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
      // THE CLICK IS SET UP IN THE FALL: the ring flickers on the dead flipper from the top wall's own frame (behind the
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
      // The firehouse's windows and lamps flash red on the slam's own frame and on each thump.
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
      // No steam is drawn in the hold.
      for (let n = first; n < until; n++) expect(ids(n).some((i) => /^kitfx\.steam/.test(i)), `frame ${n}`).toBe(false)
      expect(ids(at('sling')).filter((i) => /^kitfx\.fire/.test(i)).length).toBe(1)
      // The click is set up in the fall: the dead flipper is marked 12 frames or more before the click, and the sequence runs 9 or more after it.
      expect(at('click') - ringOnAt()).toBeGreaterThanOrEqual(12)
      expect(until - at('click')).toBeGreaterThanOrEqual(9)
      expect(ids(at('land')).includes('kitfx.trail')).toBe(true)
      // The trail ends at his landing and begins again on the click: none on the click's own frame, his new way three frames on.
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
})
