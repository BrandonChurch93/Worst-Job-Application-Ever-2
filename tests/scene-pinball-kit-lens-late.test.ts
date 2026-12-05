// The lens of sequences 4 and 5 (kit/lens/late.ts): what the rulings ask of the win's one view, counted on every frame of it on the take sequence 5
// is drawn with (T28, T62, T66, T73, T76), and the shots by the take's names.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// THE TAKE EACH COUNT IS MADE ON. The counts of the scene's own take read the scene's files as they stand. A count that was written on an older lay of
// the take is made on that lay's own file, kept beside the tests (tests/takes), on every run and whatever the scene's take is now: the file is laid
// in the place of the scene's take.json for the modules that read it, and the clock, the path and the lens are read anew over it. No count is left
// out for the take's sake; a count asks the kept take for the names it reads before it reads them, and fails where one is missing.
const SCENE_TAKE = '../src/scenes/pinball/take.json'
const GROUND_TAKE = 'take.4291d163.json'
const RIDE_TAKE = 'take-eleventh-pipe.e34e0f1f.json'
type Clock = typeof import('../src/scenes/pinball/clock')
type Base = typeof import('../src/scenes/pinball/kit/lens/late-base')
type TakeKit = typeof import('../src/scenes/pinball/kit/lens/take')
type MathKit = typeof import('../src/scenes/pinball/kit/lens/math')
type Late = typeof import('../src/scenes/pinball/kit/lens/late')
type Span = typeof import('../src/scenes/pinball/kit/s05-standin-take')
type Steel = typeof import('../src/scenes/pinball/kit/standin-s04-take')
type Layout = typeof import('../src/table/layout')
type Kit = { clock: Clock; base: Base; takeKit: TakeKit; math: MathKit; late: Late; span?: Span; steel?: Steel; layout: Layout }
let { has } = {} as Clock
let { lateViewAt: baseViewAt } = {} as Base
let { NAMES, take } = {} as TakeKit
let { seen } = {} as MathKit
let { LAYS, pipeCut, HQ, TOWER, TOP_ROOM, THUD, PLACES, endStands, roomStands, DARK, DOORS_TOP, DOORWAY, LATE_NAMES, LATE_SHOTS, MOUTH, PIPE, SHOULDER, darkEye, darkFlipper, darkFrames, holdEye, lateViewAt, shoulder, streetFlipper, lateLensAt, lateLensOf, lateShotAt, pipeHome, roofAt, tubeRide, winRide } = {} as Late
let { spanTake } = {} as Span
let { steelAt } = {} as Steel
let { railOf, table } = {} as Layout
// one reading of the modules for each take asked for ('' is the scene's own), read once and kept
const kits = new Map<string, Promise<Kit>>()
const read = (file: string): Promise<Kit> => {
  let kit = kits.get(file)
  if (!kit) {
    kit = (async () => {
      vi.resetModules()
      if (file) {
        const kept = JSON.parse(readFileSync(path.join(process.cwd(), 'tests', 'takes', file), 'utf8')) as Record<string, unknown>
        vi.doMock(SCENE_TAKE, () => ({ ...kept, default: kept }))
      } else vi.doUnmock(SCENE_TAKE)
      return {
        clock: await import('../src/scenes/pinball/clock'),
        base: await import('../src/scenes/pinball/kit/lens/late-base'),
        takeKit: await import('../src/scenes/pinball/kit/lens/take'),
        math: await import('../src/scenes/pinball/kit/lens/math'),
        late: await import('../src/scenes/pinball/kit/lens/late'),
        layout: await import('../src/table/layout'),
        // (the stand-in takes of sequences 4 and 5 are read by the ground's counts alone; the ride's counts read neither, and over its kept take they are not read)
        ...(file === RIDE_TAKE ? {} : { span: await import('../src/scenes/pinball/kit/s05-standin-take'), steel: await import('../src/scenes/pinball/kit/standin-s04-take') }),
      }
    })()
    kits.set(file, kit)
  }
  return kit
}

// THE WIN is counted on the take sequence 5 is drawn with: pin_s05's span take (his ball's z is his middle; the lens kit's is the floor under him).
const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } }
// the win's view begins on the sequence's own first frame, the name every take carries
let a = 0
let end = 0
const him = (n: number): [number, number, number] => {
  const p = win.ballAt(n)
  return [p.x, p.y, p.z + 0.5]
}

// The words of LAYS are set anew before every count: the ground alone (T131 cj), which is the lens the counts below were written on.
const words = (...on: string[]): void => { for (const k of Object.keys(LAYS)) (LAYS as Record<string, boolean>)[k] = on.includes(k) }
// the names the counts below read are those of the take last laid: the scene's own before every count, a kept one inside the counts made on it
const lay = async (file: string): Promise<void> => {
  const kit = await read(file)
  ;({ has } = kit.clock)
  ;({ lateViewAt: baseViewAt } = kit.base)
  ;({ NAMES, take } = kit.takeKit)
  ;({ seen } = kit.math)
  ;({ LAYS, pipeCut, HQ, TOWER, TOP_ROOM, THUD, PLACES, endStands, roomStands, DARK, DOORS_TOP, DOORWAY, LATE_NAMES, LATE_SHOTS, MOUTH, PIPE, SHOULDER, darkEye, darkFlipper, darkFrames, holdEye, lateViewAt, shoulder, streetFlipper, lateLensAt, lateLensOf, lateShotAt, pipeHome, roofAt, tubeRide, winRide } = kit.late)
  ;({ railOf, table } = kit.layout)
  if (kit.span && kit.steel) {
    ;({ spanTake } = kit.span)
    ;({ steelAt } = kit.steel)
    a = win.frameOf('s05')
    end = win.frameOf(NAMES.tube)
  }
  words('ground')
}
beforeEach(() => lay(''))
// THE GROUND'S OWN COUNTS are made on the kept take the ground was built on (it has no second kick back). A LATER LAY of the take (the steel ball
// strikes twice, the bout at HQ's door) has views the ground was not made for: there the words that ride lay those views anew, and the lens that
// rides is counted at the foot of this file on the kept take of that lay, each count asking it for the names it reads.
type Count = () => void | Promise<void>
const onGround = (title: string, count: Count): void => {
  it(title, async () => {
    await lay(GROUND_TAKE)
    expect(has('kickBack.2'), 'the ground\'s kept take has one kick back').toBe(false)
    await count()
  })
}
const onRide = (...names: string[]) => (title: string, count: Count): void => {
  it(title, async () => {
    await lay(RIDE_TAKE)
    for (const name of ['kickBack.2', ...names]) expect(has(name), `the ride's kept take names ${name}`).toBe(true)
    await count()
  })
}
const RIDES = ['ground', 'arcTravels', 'catchRuns', 'slingOut', 'throwLow', 'pipeCrosses', 'sweepFromKick', 'boutHeld', 'saveWide', 'pipeLate', 'clicksHeld', 'steelNear', 'returnGoes', 'pipeByTurn']
const turnOf = (v: { eye: number[]; at: number[] }, w: { eye: number[]; at: number[] }): number => {
  const d = (u: { eye: number[]; at: number[] }) => { const q = [u.at[0]! - u.eye[0]!, u.at[1]! - u.eye[1]!, u.at[2]! - u.eye[2]!], l = Math.hypot(q[0]!, q[1]!, q[2]!); return q.map((x) => x / l) }
  const p = d(v), q = d(w)
  return (Math.acos(Math.min(1, p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!)) * 180) / Math.PI
}

describe('the lens of sequences 4 and 5', () => {
  it('the shots follow one another by the take\'s names from shot4.4 to out, with no hole', () => {
    for (let i = 1; i < LATE_SHOTS.length; i++) expect(LATE_SHOTS[i]!.from).toBe(LATE_SHOTS[i - 1]!.to)
    const from = take.frameOf(NAMES.dark)
    const to = take.frameOf(NAMES.out)
    expect(lateLensAt(from - 1)).toBeNull()
    expect(lateLensAt(to)).toBeNull()
    for (let n = from; n < to; n++) expect(lateShotAt(take, n), `n ${n}`).not.toBeNull()
  })
  onGround('the steel blow and his fall to the flipper are ONE view with no cut: he whole in it on every frame from shot4.4 to the cut, the steel ball about his size, the flipper in the picture; the lens stands at the blow\'s place to the end of the blow\'s rest and at the hold\'s for the still picture, and goes from the one to the other by one move (T103 c, g; T68 e; T113 f)', () => {
    const { cut, blow, free, still, click, end } = darkFrames(take)
    expect(end).toBeGreaterThan(cut)
    expect(still).toBeGreaterThan(free)
    expect(click).toBeGreaterThan(still)
    const pivot = streetFlipper()
    const turned = (v: { eye: number[]; at: number[] }, w: { eye: number[]; at: number[] }): number => {
      const d = (u: { eye: number[]; at: number[] }) => { const q = [u.at[0]! - u.eye[0]!, u.at[1]! - u.eye[1]!, u.at[2]! - u.eye[2]!], l = Math.hypot(q[0]!, q[1]!, q[2]!); return q.map((x) => x / l) }
      const p = d(v), q = d(w)
      return (Math.acos(Math.min(1, p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!)) * 180) / Math.PI
    }
    for (let n = cut; n < end; n += 0.5) {
      const v = darkFlipper(take, n), b = take.ballAt(n)
      // the two places: to the table's left of the flipper's pivot for the blow, to its right for the hold, at one height
      if (n <= free) expect(v.eye, `n ${n}`).toEqual(darkEye())
      if (n >= still) expect(v.eye, `n ${n}`).toEqual(holdEye())
      expect(v.eye[2], `n ${n}`).toBeCloseTo(darkEye()[2], 9)
      const he = seen(v, [b.x, b.y, b.z + 0.5])
      expect(he.ball, `n ${n}`).toBeGreaterThanOrEqual(1 / 8)
      expect(he.ball, `n ${n}`).toBeLessThanOrEqual(DARK.most + 0.01)
      expect(he.x - (he.ball / 2) * (9 / 16), `n ${n}`).toBeGreaterThan(0.03)
      expect(he.x + (he.ball / 2) * (9 / 16), `n ${n}`).toBeLessThan(0.97)
      expect(he.y - he.ball / 2, `n ${n}`).toBeGreaterThan(0.03)
      expect(he.y + he.ball / 2, `n ${n}`).toBeLessThan(0.97)
      // on the blow's own frames (three before steelHit to two after) HE is the nearer or the equal of the two balls: nothing is scaled, the lens
      // stands so (T103 g); the steel ball's place is the take's own
      const steel = n >= blow - 3 && n <= blow + 2 ? steelAt(1, n) : null
      if (steel) expect(seen(v, [steel.x, steel.y, steel.z + 0.5]).ball, `n ${n}`).toBeLessThanOrEqual(he.ball)
      // the steel ball comes from the firehouse, on the table's left: to the blow a ball one ball to his left is about as far from the lens as he
      // (within a tenth), so the two balls meet at about one size
      if (n <= blow) {
        const d = (p: number[]) => Math.hypot(p[0]! - v.eye[0], p[1]! - v.eye[1], p[2]! - v.eye[2])
        expect(Math.abs(d([b.x - 1, b.y, b.z + 0.5]) / d([b.x, b.y, b.z + 0.5]) - 1), `n ${n}`).toBeLessThan(0.1)
      }
      // the flipper's pivot in the picture (its foot on the floor; the drawn flipper stands some 50 pixels higher: SEEN on drawn frames)
      const f = seen(v, [pivot[0], pivot[1], pivot[2] + 0.3])
      expect(f.x, `n ${n}`).toBeGreaterThan(0.05)
      expect(f.x, `n ${n}`).toBeLessThan(0.95)
      expect(f.y, `n ${n}`).toBeLessThan(0.97)
      // ONE MOVE AND NO CUT: no frame carries the lens over half a ball or turns it over 6 degrees
      if (n + 1 < end) {
        const w = darkFlipper(take, n + 1)
        expect(Math.hypot(w.eye[0] - v.eye[0], w.eye[1] - v.eye[1], w.eye[2] - v.eye[2]), `n ${n}`).toBeLessThan(0.5)
        expect(turned(v, w), `n ${n}`).toBeLessThan(6)
      }
    }
    // THE STILL PICTURE (T31 b): from `before` frames before the click to the cut nothing of the lens changes
    const held = darkFlipper(take, still)
    for (let n = still; n < end; n += 0.5) {
      const v = darkFlipper(take, n)
      expect(v.eye, `n ${n}`).toEqual(held.eye)
      expect(v.at, `n ${n}`).toEqual(held.at)
      expect(v.fov, `n ${n}`).toBe(held.fov)
    }
  })
  onGround('while the steel ball comes the lens does not carry it: the place of the blow keeps its place in the picture from shot4.4 to kickBack, and he crosses the picture to it; from kickBack to six frames after steelHit THE LENS STANDS STILL (T103 j ii, T111 b, T117 D 3)', () => {
    const { cut, kick, blow, free } = darkFrames(take)
    expect(blow).toBeGreaterThan(cut + 4)
    expect(kick).toBeGreaterThan(cut)
    expect(free).toBe(blow + DARK.rest)
    const b = take.ballAt(blow), place: [number, number, number] = [b.x, b.y, b.z + 0.5]
    let far = 0
    for (let n = cut; n < kick; n += 0.5) {
      const p = seen(darkFlipper(take, n), place), q = seen(darkFlipper(take, n + 0.5), place)
      // a thing that stands on the table goes under a hundredth of the picture's width a frame: what moves is the balls, not the picture
      expect(Math.abs(q.x - p.x) * 2, `n ${n}`).toBeLessThan(0.01)
      expect(Math.abs(q.y - p.y) * 2, `n ${n}`).toBeLessThan(0.01)
      // and to kickBack the lens is not at rest
      expect(Math.abs(q.x - p.x) + Math.abs(q.y - p.y), `n ${n}`).toBeGreaterThan(0)
      const h = take.ballAt(n)
      far = Math.max(far, Math.abs(seen(darkFlipper(take, n), [h.x, h.y, h.z + 0.5]).x - p.x))
    }
    // he comes to the place from over a tenth of the picture's width off
    expect(far).toBeGreaterThan(0.1)
    // the blow is seen against a picture that does not move: place, look and glass are one from kickBack to the end of the blow's rest
    const held = darkFlipper(take, kick)
    for (let n = kick; n <= free; n += 0.5) {
      const v = darkFlipper(take, n)
      expect(v.eye, `n ${n}`).toEqual(held.eye)
      expect(v.at, `n ${n}`).toEqual(held.at)
      expect(v.fov, `n ${n}`).toBe(held.fov)
    }
  })
  onGround('the click that wins is held in one view across the border of sequence 5: for four frames after click3 the lens creeps and does not swing, HQ\'s door stands in the picture on the click, and he is a fifth of the height or more from the click to rampThrow (T103 j vii, T114 d, T119)', () => {
    const click = take.frameOf(NAMES.click3)
    let ramp = click
    try { ramp = take.frameOf(LATE_NAMES.ramp) } catch { /* a take without the name: the hold alone is counted */ }
    const top = seen(lateViewAt(take, click)!, DOORS_TOP)
    expect(top.y).toBeGreaterThan(0)
    expect(top.y).toBeLessThan(0.2)
    for (let n = click; n < click + SHOULDER.hold; n++) {
      const v = lateViewAt(take, n)!, w = lateViewAt(take, n + 1)!
      expect(Math.hypot(w.eye[0] - v.eye[0], w.eye[1] - v.eye[1], w.eye[2] - v.eye[2]), `n ${n}`).toBeLessThan(0.15)
      const d = (u: { eye: number[]; at: number[] }) => { const q = [u.at[0]! - u.eye[0]!, u.at[1]! - u.eye[1]!, u.at[2]! - u.eye[2]!], l = Math.hypot(q[0]!, q[1]!, q[2]!); return q.map((x) => x / l) }
      const p = d(v), q = d(w)
      expect((Math.acos(Math.min(1, p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!)) * 180) / Math.PI, `n ${n}`).toBeLessThan(1.2)
    }
    for (let n = click; n <= ramp; n++) {
      const b = take.ballAt(n), he = seen(lateViewAt(take, n)!, [b.x, b.y, b.z + 0.5])
      expect(he.ball, `n ${n}`).toBeGreaterThanOrEqual(SHOULDER.least - 0.002)
      expect(he.y + he.ball / 2, `n ${n}`).toBeLessThan(0.97)
      expect(he.y - he.ball / 2, `n ${n}`).toBeGreaterThan(0.03)
    }
  })
  onGround('HE CLIMBS IN THE PICTURE up HQ\'s front: low in it three frames before the first window, in its upper third on the frame before the roof, never sinking on the way, in the picture\'s middle across, the lens on his line (T117 B 1, B 8)', () => {
    let first = NaN, second = NaN, roof = NaN
    try { first = take.frameOf('window.1'); second = take.frameOf('window.2'); roof = take.frameOf(LATE_NAMES.roof) } catch { /* a take without the windows' names: nothing to count */ }
    if (!Number.isFinite(first) || !Number.isFinite(second) || !Number.isFinite(roof)) return
    const at = (n: number) => { const b = take.ballAt(n); return { b, he: seen(lateViewAt(take, n)!, [b.x, b.y, b.z + 0.5]), v: lateViewAt(take, n)! } }
    expect(at(first - 3).he.y).toBeGreaterThan(0.6)
    expect(at(roof - 1).he.y).toBeLessThan(1 / 3)
    for (let n = first; n < roof; n++) {
      const p = at(n), q = at(n + 1)
      if (n + 1 < roof) expect(q.he.y, `n ${n}`).toBeLessThan(p.he.y + 0.01)
      expect(Math.abs(p.he.x - 0.5), `n ${n}`).toBeLessThan(0.01)
      expect(p.he.ball, `n ${n}`).toBeGreaterThan(0.2)
      expect(p.he.ball, `n ${n}`).toBeLessThan(0.34)
      // the lens stands on his line up the house (within six tenths of a ball across) from the frame after the second window: no upright of his
      // column, two thirds of a ball either side of him, comes across his glass
      if (n > second) expect(Math.abs(p.v.eye[0] - p.b.x), `n ${n}`).toBeLessThan(0.6)
    }
  })
  onGround('before click 3 he and HQ\'s door are in ONE picture: the door over his crown, whole and clear of the top edge on every frame, he whole and an eighth of the height or more, the lens never at rest (T88 A, T63 d, T28)', () => {
    const cut = take.frameOf(NAMES.shoulder), click = take.frameOf(NAMES.click3)
    expect(click).toBeGreaterThan(cut)
    let wind = click
    try { wind = Math.min(click, Math.max(cut, take.frameOf('windUp'))) } catch { /* a take without the name: no coming in */ }
    for (let n = cut; n <= click; n++) {
      const v = shoulder(take, n), b = take.ballAt(n)
      const he = seen(v, [b.x, b.y, b.z + 0.5]), top = seen(v, DOORS_TOP), mid = seen(v, DOORWAY)
      // to the wind-up the door's top stands at its place under the top edge; from the wind-up the lens comes in on him (T103 d) and the door may
      // rise to the top edge and over it, on the last four frames only
      if (n <= wind) expect(top.y, `n ${n}`).toBeCloseTo(SHOULDER.top, 3)
      else { expect(top.y, `n ${n}`).toBeLessThan(SHOULDER.top + 1e-3); if (n < click - 4) expect(top.y, `n ${n}`).toBeGreaterThan(0) }
      // T114 r: in the hold he is 0.26 to 0.3 of the height on every frame (a hair over on the click, where he has rolled to the tip), and not lower
      // in the frame than leaves the flipper under him whole
      expect(he.ball, `n ${n}`).toBeGreaterThan(0.258)
      expect(he.ball, `n ${n}`).toBeLessThan(0.305)
      if (n === click) expect(he.y, `n ${n}`).toBeLessThan(SHOULDER.low + 0.005)
      // T114 r 2: THE FLIPPER THAT HOLDS HIM IS WHOLE IN THE PICTURE on every frame to the click: its round end at the pivot (0.4 of a ball) stands
      // inside the right edge and over the bottom edge, its tip inside the left
      {
        const pv = streetFlipper()
        let right = -9, low = -9
        for (let k = 0; k < 24; k++) {
          const q = seen(v, [pv[0] + 0.4 * Math.cos((k * Math.PI) / 12), pv[1] + 0.4 * Math.sin((k * Math.PI) / 12), pv[2] + 0.12])
          right = Math.max(right, q.x); low = Math.max(low, q.y)
        }
        expect(right, `n ${n}`).toBeLessThan(0.96)
        expect(low, `n ${n}`).toBeLessThan(0.97)
        expect(he.x - (he.ball * 9) / 16, `n ${n}`).toBeGreaterThan(0.1)
      }
      // the lens clear of the cap of the pipe's mouth, on the table's middle line at its foot
      expect(v.eye[0], `n ${n}`).toBeGreaterThanOrEqual(10 + SHOULDER.clear - 1e-9)
      expect(mid.y, `n ${n}`).toBeLessThan(he.y - he.ball)
      // the door over his crown: never more than a ball's width from him across (a quarter more while the nearer lens, slid clear of the cap, comes in)
      expect(Math.abs(he.x - mid.x) * (16 / 9), `n ${n}`).toBeLessThan(he.ball * (n <= wind ? 1 : 1.25))
      expect(he.ball, `n ${n}`).toBeGreaterThanOrEqual(1 / 8)
      expect(he.y + he.ball / 2, `n ${n}`).toBeLessThan(0.97)
      if (n > cut) {
        const q = shoulder(take, n - 1).eye
        expect(Math.hypot(v.eye[0] - q[0], v.eye[1] - q[1], v.eye[2] - q[2]), `n ${n}`).toBeGreaterThan(0.005)
      }
    }
  })
  it('THE WIN is ONE view with no cut from s05 to the cut into the pipe (T76 d, first choice)', () => {
    for (let n = a; n < end; n++) expect(lateShotAt(win, n)!.view, `n ${n}`).toBe('16 the-win')
    expect(lateShotAt(win, end)!.view).toBe('20 tube-ride')
  })
  onGround('on every frame of it he is whole in the frame and an eighth of its height or more; never much over a third to the landing, and about a half as he comes at the lens into the drain (T28, T108 e)', () => {
    const land = win.frameOf('winLand'), drain = win.frameOf('drainIn')
    for (let n = a; n < end; n++) {
      const s = seen(winRide(win, n), him(n))
      const r = s.ball / 2
      expect(s.ahead, `n ${n}`).toBe(true)
      expect(s.ball, `n ${n}`).toBeGreaterThanOrEqual(0.125)
      // after drainIn he sinks into the mouth under the picture's foot: the lens does not fall with him
      if (n > drain) continue
      expect(s.ball, `n ${n}`).toBeLessThanOrEqual(n < land ? 0.36 : 0.52)
      expect(s.x - (r * 9) / 16 > 0.02 && s.x + (r * 9) / 16 < 0.98 && s.y - r > 0.02 && s.y + r < 0.98, `n ${n}`).toBe(true)
    }
  })
  it('the Office drain\'s ramp stands whole in the picture on rampThrow and the three frames after (T62 C2, T73 a)', () => {
    const ramp = win.frameOf('rampThrow')
    for (let n = ramp; n <= ramp + 3; n++) for (const q of railOf('chute.office').points) {
      const s = seen(winRide(win, n), [q[0]!, q[1]!, q[2]!])
      // the drawn ramp's foot lies lower in the picture than its rail's first point (SEEN on drawn frames: about 0.06 of the height; the critic read
      // the foot under the bottom edge on the second and third frame after the throw with the rail's point at 0.92 and 0.97): a tenth is kept
      expect(s.ahead && s.x > 0.02 && s.x < 0.98 && s.y > 0.02 && s.y < 0.9, `n ${n}`).toBe(true)
    }
  })
  it('he RISES in the frame by a quarter of its height from the throw to arcTop and falls again; HQ\'s doorway stands in the picture from arcTop (T76 c, T62 C2)', () => {
    const ramp = win.frameOf('rampThrow'), top = win.frameOf('arcTop'), strike = win.frameOf('hqStrike')
    const y = (n: number): number => seen(winRide(win, n), him(n)).y
    expect(y(ramp) - y(top)).toBeGreaterThanOrEqual(0.25)
    expect(y(strike) - y(top)).toBeGreaterThan(0.15)
    for (let n = top; n <= strike; n++) {
      const d = seen(winRide(win, n), DOORWAY)
      expect(d.ahead && d.x > 0.05 && d.x < 0.95 && d.y > 0.05 && d.y < 0.95, `n ${n}`).toBe(true)
    }
  })
  onGround('on the blow he is a quarter of the height or more, and the door\'s gold post never lies over his glass (T66 e, T73 c)', () => {
    const strike = win.frameOf('hqStrike'), first = win.frameOf('windowFirst')
    expect(seen(winRide(win, strike), him(strike)).ball).toBeGreaterThanOrEqual(0.25)
    for (let n = strike - 4; n < first; n++) {
      const v = winRide(win, n)
      const s = seen(v, him(n))
      const h = him(n)
      // the post is over him only if it is nearer the lens than he and inside his circle
      const nearer = Math.hypot(9.5 - v.eye[0], 21.35 - v.eye[1]) < Math.hypot(h[0] - v.eye[0], h[1] - v.eye[1])
      const p = seen(v, [9.5, 21.35, h[2]])
      if (nearer) expect(Math.abs(p.x - s.x) * (16 / 9), `n ${n}`).toBeGreaterThan(s.ball / 2)
    }
  })
  onGround('the lens never rests and does not brake on the blow: from the throw to the first window no step of it is under two thirds of the one before (T63 d, h, T66 e)', () => {
    const step = (n: number): number => { const p = winRide(win, n).eye, q = winRide(win, n - 1).eye; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) }
    for (let n = a + 1; n < end; n++) expect(step(n), `n ${n}`).toBeGreaterThan(0.05)
    const strike = win.frameOf('hqStrike')
    for (let n = strike - 6; n <= strike + 4; n++) expect(step(n) / step(n - 1), `n ${n}`).toBeGreaterThan(0.66)
    for (let n = strike - 6; n <= strike + 4; n++) expect(step(n) / step(n - 1), `n ${n}`).toBeLessThan(1.5)
  })
  onGround('the lens rises up HQ\'s front at his pace and is at the roof with him on windowsRoof (T66 b)', () => {
    const first = win.frameOf('windowFirst'), roof = roofAt(win)
    const lens = winRide(win, roof).eye[2] - winRide(win, first + 4).eye[2]
    const he = him(roof)[2] - him(first + 4)[2]
    expect(he).toBeGreaterThan(1)
    expect(Math.abs(lens - he)).toBeLessThan(0.8)
    expect(Math.abs(winRide(win, roof).eye[2] - him(roof)[2])).toBeLessThan(1)
  })
  onGround('on the way down the lens looks back up the table from the drain\'s mouth: on his line, low, beyond the tier\'s foot; he comes at it and GROWS on every film picture from winLand to drainIn, HQ\'s front over his crown (T108 e, i)', () => {
    const land = win.frameOf('winLand'), drain = win.frameOf('drainIn')
    expect(drain).toBeGreaterThan(land + 4)
    for (let n = land; n <= drain; n++) {
      const v = winRide(win, n), he = him(n), s = seen(v, he)
      // on his own line (the table's middle), 1.6 balls over the carpet at most (T121 L: T108 e's terms for the lens's height and for his size are withdrawn for these frames),
      // down the table from him and beyond the Corporate tier's foot
      expect(v.eye[0], `n ${n}`).toBeCloseTo(he[0], 6)
      expect(v.eye[2] - (him(land)[2] - 0.5), `n ${n}`).toBeCloseTo(MOUTH.over, 6)
      expect(MOUTH.over).toBeLessThanOrEqual(1.6)
      expect(v.eye[1], `n ${n}`).toBeGreaterThan(he[1] + 1)
      // the lens is never at rest: it gives way before him
      const was = winRide(win, n - 1).eye
      expect(Math.hypot(v.eye[0] - was[0], v.eye[1] - was[1], v.eye[2] - was[2]), `n ${n}`).toBeGreaterThan(0.05)
      // a film picture is every second frame: on each he is larger than on the one before
      if (n + 2 <= drain) expect(seen(winRide(win, n + 2), him(n + 2)).ball, `n ${n}`).toBeGreaterThan(s.ball * 1.05)
      // his win behind him: HQ's front stands over his crown; its top (the doorway's wall, four balls up) is in the picture to three frames before the
      // drain and never over 0.03 of the height past the top edge after (T121 L, the cost of the lens at 1.6)
      const top = seen(v, [DOORWAY[0], DOORWAY[1], him(land)[2] - 0.5 + 4])
      expect(top.ahead && top.y > (n <= drain - 3 ? 0.01 : -0.03) && top.y < s.y - s.ball / 2, `n ${n}`).toBe(true)
    }
    expect(seen(winRide(win, drain), him(drain)).ball).toBeGreaterThan(0.3)
  })
  onGround('the lens comes to the mouth BY A MOVE and no cut: from the roof to the frames after the landing no frame carries it over a ball and a quarter or turns it over 6 degrees (T109 P5), and he is a fifth of the height and over at the top and on the roof, never falling by a quarter from one film picture to the next (T121 B 2)', () => {
    const land = win.frameOf('winLand') + MOUTH.past, from = roofAt(win) + MOUTH.after
    for (let n = roofAt(win) - 4; n <= land; n++) {
      const s = seen(winRide(win, n), him(n)).ball
      if (n <= roofAt(win)) expect(s, `n ${n}`).toBeGreaterThan(0.213)
      expect(seen(winRide(win, n + 2), him(n + 2)).ball, `n ${n}`).toBeGreaterThan(s * 0.76)
    }
    const look = (n: number): [number, number, number] => { const v = winRide(win, n); const d = [v.at[0] - v.eye[0], v.at[1] - v.eye[1], v.at[2] - v.eye[2]]; const l = Math.hypot(d[0]!, d[1]!, d[2]!); return [d[0]! / l, d[1]! / l, d[2]! / l] }
    for (let n = from; n <= land + 1; n += 0.5) {
      const p = winRide(win, n - 0.5).eye, q = winRide(win, n + 0.5).eye
      expect(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), `n ${n}`).toBeLessThan(1.25)
      const u = look(n - 0.5), w = look(n + 0.5)
      expect((Math.acos(Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2])) * 180) / Math.PI, `n ${n}`).toBeLessThan(6)
    }
  })
  it('keeps no memory, and follows the path it is handed', () => {
    const n = (a + end) >> 1
    expect(winRide(win, n)).toEqual(winRide(win, n))
    const other = { frameOf: win.frameOf, ballAt: (m: number) => { const p = win.ballAt(m); return { ...p, x: p.x + 1, z: p.z + 2 } } }
    expect(lateLensOf(other)(n)!.eye[0] - lateLensOf(win)(n)!.eye[0]).not.toBe(0)
    // and it stands on a take that carries none of the new names (the lens kit's standing take)
    for (let m = take.frameOf('s05'); m < take.frameOf(NAMES.tube); m += 5) expect(lateLensAt(m), `n ${m}`).not.toBeNull()
  })
  it('in the pipe the lens is Thursday\'s own, carried level over the page: he is held at Thursday\'s place of the picture on every frame (T62, T80 d)', () => {
    const from = win.frameOf(NAMES.tube)
    const to = win.frameOf(NAMES.out)
    for (let n = from; n < to; n += 0.5) {
      const v = tubeRide(win, n)
      const s = seen(v, him(Math.min(n, to - 1)))
      // across: on Thursday's place, or (on the last straight, where the rail runs left of it) up to 5 pixels left of it, the page then standing where Thursday has it
      expect(s.x * 960, `n ${n}`).toBeLessThan(472.5)
      expect(s.x * 960, `n ${n}`).toBeGreaterThan(467)
      expect(v.eye[0], `n ${n}`).toBeGreaterThanOrEqual(PIPE.eye[0])
      // on Thursday's place to the frames of the coming to rest; over those (the `rest` frames before the take's last two) he slides to where the last
      // frame has him, never over 1.6 pixels (of 960) from one frame to the next (the director, 9:08 AM MT Dec 4: it stepped 3.4 on one frame)
      if (n <= to - 2 - PIPE.rest) expect(s.x * 960, `n ${n}`).toBeCloseTo(472, 0)
      if (n >= from + 1) expect(Math.abs(s.x - seen(tubeRide(win, n - 1), him(Math.min(n - 1, to - 1))).x) * 960, `n ${n}`).toBeLessThan(1.6)
      expect(s.y * 540, `n ${n}`).toBeCloseTo(312, 0)
      expect(s.ball, `n ${n}`).toBeGreaterThanOrEqual(0.125)
      // Thursday's lens and no other: its glass, its height over the page, its line; only moved level
      expect(v.fov).toBe(PIPE.fov)
      const d = [0, 1, 2].map((i) => v.eye[i]! - PIPE.eye[i]!)
      expect(d[2]).toBeCloseTo(0, 9)
      for (const i of [0, 1, 2]) expect(v.at[i]! - PIPE.at[i]!, `n ${n}`).toBeCloseTo(d[i]!, 9)
      // square to the page: a place up the page of him is straight above him on the screen
      const h = him(Math.min(n, to - 1)), up = seen(v, [h[0], h[1] - 1, h[2]])
      expect(Math.abs(up.x - s.x) * 960, `n ${n}`).toBeLessThan(1)
      expect(up.y).toBeLessThan(s.y)
    }
    // what is left at the join is the way down the page from his last place to the place Thursday's page has him, and nothing else (across, the lens is Thursday's own on the last straight)
    const last = tubeRide(win, to - 1), h = him(to - 1), home = pipeHome(h[2])
    expect(last.eye[0] - PIPE.eye[0]).toBeCloseTo(Math.max(0, h[0] - home[0]), 9)
    expect(last.eye[1] - PIPE.eye[1]).toBeCloseTo(h[1] - home[1], 9)
  })
  it('with every word of LAYS false the lens is the base\'s on every frame from shot4.4 to out, whatever the take; and no other word is read without the ground (T131 bo, T131 cj)', () => {
    const from = take.frameOf(NAMES.dark), to = take.frameOf(NAMES.out)
    for (const on of [[], RIDES.slice(1), Object.keys(LAYS).filter((k) => k !== 'ground')]) {
      words(...on)
      for (let n = from - 1; n <= to; n++) expect(lateViewAt(take, n), `n ${n}`).toEqual(baseViewAt(take, n))
    }
  })
  onRide()('ON A LATER LAY, with the words that ride: a view on every frame; he whole in the picture and an eighth of its height or more on every frame to the take\'s name for the pipe (T28); ONE cut only, into the pipe, and before it no frame carries the lens over a ball and a half or turns it 5 degrees', () => {
    words(...RIDES)
    const from = take.frameOf(NAMES.dark), tube = take.frameOf(NAMES.tube), cut = pipeCut(take), to = take.frameOf(NAMES.out)
    expect(cut).toBeGreaterThanOrEqual(tube)
    expect(cut).toBeLessThan(to)
    for (let n = from; n < to; n++) {
      const v = lateViewAt(take, n)
      expect(v, `n ${n}`).not.toBeNull()
      if (n >= cut) continue
      if (n < tube) {
        const b = take.ballAt(n), he = seen(v!, [b.x, b.y, b.z + 0.5])
        expect(he.ball, `n ${n}`).toBeGreaterThanOrEqual(1 / 8)
        expect(he.ball, `n ${n}`).toBeLessThan(0.45)
        expect(he.x - (he.ball / 2) * (9 / 16), `n ${n}`).toBeGreaterThanOrEqual(0)
        expect(he.x + (he.ball / 2) * (9 / 16), `n ${n}`).toBeLessThanOrEqual(1)
        expect(he.y - he.ball / 2, `n ${n}`).toBeGreaterThanOrEqual(0)
        expect(he.y + he.ball / 2, `n ${n}`).toBeLessThanOrEqual(1)
      }
      if (n > from) {
        const w = lateViewAt(take, n - 1)!
        expect(Math.hypot(v!.eye[0] - w.eye[0], v!.eye[1] - w.eye[1], v!.eye[2] - w.eye[2]), `n ${n}`).toBeLessThan(1.5)
        expect(turnOf(w, v!), `n ${n}`).toBeLessThan(5)
      }
    }
  })
  onRide()('ON A LATER LAY the steel ball\'s return is one move with him: from kickBack to flipperOn he is a fifth of the height or more and the lens turns 4 degrees a frame at most (T82, T128 a, T131 k); with returnHigh on as well', () => {
    for (const more of [[], ['returnHigh']]) {
      words(...RIDES, ...more)
      const from = take.frameOf('kickBack'), to = take.frameOf('flipperOn')
      expect(to).toBeGreaterThan(from)
      for (let n = from; n <= to; n++) {
        const v = lateViewAt(take, n)!, b = take.ballAt(n)
        expect(seen(v, [b.x, b.y, b.z + 0.5]).ball, `n ${n}`).toBeGreaterThanOrEqual(0.2)
        if (n > from) expect(turnOf(lateViewAt(take, n - 1)!, v), `n ${n}`).toBeLessThanOrEqual(4)
      }
    }
  })
  onRide()('ON A LATER LAY, with throwEven on as well, the throw turns the lens 4 degrees a frame at most and he is a fifth of the height or more from s05 to hqStrike (T82)', () => {
    words(...RIDES, 'throwEven')
    const from = take.frameOf('s05'), to = has('hqStrike') ? take.frameOf('hqStrike') : from
    for (let n = from + 1; n <= to; n++) {
      const v = lateViewAt(take, n)!, b = take.ballAt(n)
      expect(turnOf(lateViewAt(take, n - 1)!, v), `n ${n}`).toBeLessThanOrEqual(4)
      expect(seen(v, [b.x, b.y, b.z + 0.5]).ball, `n ${n}`).toBeGreaterThanOrEqual(0.2)
    }
  })
  onRide('pipeIn')('ON A LATER LAY, with pipeSoon on as well, the cut into the pipe is the first even frame at or after two frames past pipeIn (T131 cx 1)', () => {
    words(...RIDES, 'pipeSoon')
    const cut = pipeCut(take), into = take.frameOf('pipeIn')
    expect(cut % 2).toBe(0)
    expect(cut).toBeGreaterThanOrEqual(into + 2)
    expect(cut).toBeLessThan(into + 4)
    expect(lateShotAt(take, cut)!.lens).toBe(tubeRide)
    expect(lateShotAt(take, cut - 1)!.lens).not.toBe(tubeRide)
  })
  onRide('flipperThud', 'globeKnock')('ON A LAY WITH THE END, with endHeld on as well: no frame before the last throw is changed; from flipperThud to drainIn the picture STANDS, the dead flipper\'s pivot, the right globe lamp\'s foot and the drain\'s mouth in it; he is whole and a fifth of the height or more on every frame from the last throw to the pipe, and no frame turns the lens 4 degrees (T131 af, T131 br)', () => {
    let last = take.frameOf('doorHurl.1')
    for (let k = 2; has(`doorHurl.${k}`); k++) last = take.frameOf(`doorHurl.${k}`)
    const thud = take.frameOf('flipperThud'), drain = take.frameOf('drainIn'), tube = take.frameOf(NAMES.tube), from = take.frameOf(NAMES.dark)
    words(...RIDES)
    const without: unknown[] = []
    for (let n = from; n <= last; n++) without.push(lateViewAt(take, n))
    words(...RIDES, 'endHeld')
    for (let n = from; n <= last; n++) expect(lateViewAt(take, n), `n ${n}`).toEqual(without[n - from])
    const held = lateViewAt(take, thud)!
    const flip = table.flippers.find((f) => f.id === 'corporate.flipper.right')!, lamp = table.posts.find((q) => q.id === 'corporate.globe.right')!, gate = table.holds.find((h) => h.id === 'corporate.gate')!
    const floor = take.ballAt(thud).z
    for (const p of [[flip.pivot[0], flip.pivot[1], floor + 0.3], [lamp.c[0], lamp.c[1], floor], [gate.c[0], gate.c[1], floor]] as [number, number, number][]) {
      const q = seen(held, p)
      expect(q.x, `${p}`).toBeGreaterThan(0.02)
      expect(q.x, `${p}`).toBeLessThan(0.98)
      expect(q.y, `${p}`).toBeGreaterThan(0.02)
      expect(q.y, `${p}`).toBeLessThan(0.98)
    }
    for (let n = last + 1; n < tube; n++) {
      const v = lateViewAt(take, n)!, b = take.ballAt(n), he = seen(v, [b.x, b.y, b.z + 0.5])
      if (n >= thud && n <= drain) {
        expect(v.eye, `n ${n}`).toEqual(held.eye)
        // (at drainIn his fall has just begun and the look goes with it: the aim is held to a thousandth of a ball there)
        for (let i = 0; i < 3; i++) expect(Math.abs(v.at[i] - held.at[i]), `n ${n}`).toBeLessThan(1e-3)
        expect(v.fov, `n ${n}`).toBe(held.fov)
      }
      expect(he.ball, `n ${n}`).toBeGreaterThanOrEqual(0.2)
      expect(he.x - (he.ball / 2) * (9 / 16), `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(he.x + (he.ball / 2) * (9 / 16), `n ${n}`).toBeLessThanOrEqual(1)
      expect(he.y - he.ball / 2, `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(he.y + he.ball / 2, `n ${n}`).toBeLessThanOrEqual(1)
      expect(turnOf(lateViewAt(take, n - 1)!, v), `n ${n}`).toBeLessThan(4)
    }
  })

  onRide('windowFirst', 'windowsRoof')('ON A LAY WITH THE WINDOWS, with towerHeld on as well (T131 dc): no frame before the rise is changed; from windowFirst to windowsRoof the top of HQ is in the picture; the lens and the glass are as without the word, so his size is; he is whole, and the rise and the fall turn under 4 degrees a frame', () => {
    const first = take.frameOf('windowFirst'), roof = take.frameOf('windowsRoof'), tube = take.frameOf(NAMES.tube), from = take.frameOf(NAMES.dark)
    const span = [first - TOWER.lead, Math.min(roof + TOWER.fall, tube - 1)]
    words(...RIDES)
    const without: ReturnType<typeof lateViewAt>[] = []
    for (let n = from; n <= span[1]; n++) without.push(lateViewAt(take, n))
    words(...RIDES, 'towerHeld')
    for (let n = from; n <= span[0]; n++) expect(lateViewAt(take, n), `n ${n}`).toEqual(without[n - from])
    for (let n = span[0] + 1; n <= span[1]; n++) {
      const v = lateViewAt(take, n)!, w = without[n - from]!, b = take.ballAt(n), he = seen(v, [b.x, b.y, b.z + 0.5])
      expect(v.eye, `n ${n}`).toEqual(w.eye)
      expect(v.fov, `n ${n}`).toBe(w.fov)
      if (n >= first && n <= roof) {
        const top = seen(v, [HQ.mid[0], HQ.mid[1], HQ.mid[2] + HQ.tall / 2])
        expect(top.y, `n ${n}`).toBeGreaterThan(0)
        expect(top.x, `n ${n}`).toBeGreaterThan(0)
        expect(top.x, `n ${n}`).toBeLessThan(1)
      }
      expect(he.x - (he.ball / 2) * (9 / 16), `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(he.x + (he.ball / 2) * (9 / 16), `n ${n}`).toBeLessThanOrEqual(1)
      expect(he.y - he.ball / 2, `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(he.y + he.ball / 2, `n ${n}`).toBeLessThanOrEqual(1)
      if (n < roof) expect(turnOf(lateViewAt(take, n - 1)!, v), `n ${n}`).toBeLessThan(4)
    }
    words(...RIDES, 'towerHeld', 'endHeld')
    if (has('flipperThud') && has('globeKnock')) for (let n = span[0] + 1; n <= span[1]; n++) expect(turnOf(lateViewAt(take, n - 1)!, lateViewAt(take, n)!), `n ${n}`).toBeLessThan(4)
  })

  onRide('topStrike', 'flipperOn')('ON A LATER LAY, with topRoom on as well (T128 l): no frame outside the raise is changed; on topStrike he stands lower in the picture than without the word, by as much as the word names or more; lens and glass are as without it; from kickBack to flipperOn he is a fifth of the height or more, whole in the picture, and the lens turns 4 degrees a frame at most (T82)', () => {
    const top = take.frameOf('topStrike'), on = take.frameOf('flipperOn'), from = take.frameOf(NAMES.dark), back = take.frameOf('kickBack')
    words(...RIDES)
    const without: ReturnType<typeof lateViewAt>[] = []
    for (let n = from; n <= on + 4; n++) without.push(lateViewAt(take, n))
    words(...RIDES, 'topRoom')
    for (let n = from; n <= on + 4; n++) {
      const v = lateViewAt(take, n)!, w = without[n - from]!
      if (n <= top - TOP_ROOM.lead || n >= on) { expect(v, `n ${n}`).toEqual(w); continue }
      expect(v.eye, `n ${n}`).toEqual(w.eye)
      expect(v.fov, `n ${n}`).toBe(w.fov)
    }
    const b = take.ballAt(top), he = seen(lateViewAt(take, top)!, [b.x, b.y, b.z + 0.5]), was = seen(without[top - from]!, [b.x, b.y, b.z + 0.5])
    expect(he.y).toBeGreaterThanOrEqual(Math.min(TOP_ROOM.high, Math.max(was.y, TOP_ROOM.high)) - 0.02)
    expect(he.y).toBeGreaterThanOrEqual(was.y)
    for (let n = back; n <= on; n++) {
      const v = lateViewAt(take, n)!, q = take.ballAt(n), h = seen(v, [q.x, q.y, q.z + 0.5])
      expect(h.ball, `n ${n}`).toBeGreaterThanOrEqual(0.2)
      expect(h.x - (h.ball / 2) * (9 / 16), `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(h.x + (h.ball / 2) * (9 / 16), `n ${n}`).toBeLessThanOrEqual(1)
      expect(h.y - h.ball / 2, `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(h.y + h.ball / 2, `n ${n}`).toBeLessThanOrEqual(1)
      if (n > back) expect(turnOf(lateViewAt(take, n - 1)!, v), `n ${n}`).toBeLessThanOrEqual(4)
    }
  })

  onRide('flipperThud', 'globeKnock', 'windowsRoof')('ON A LAY WITH THE END AND THE WINDOWS, with endHeld, towerHeld and thudStill on (T131 fi): no frame is changed before the last throw or, where that is sooner, before the look begins to come down from the tower; from the frame before flipperThud to drainIn nothing of the lens moves; he is whole in the picture on every frame after the last throw; alone, without endHeld, the word changes nothing', () => {
    let last = take.frameOf('doorHurl.1')
    for (let k = 2; has(`doorHurl.${k}`); k++) last = take.frameOf(`doorHurl.${k}`)
    const thud = take.frameOf('flipperThud'), drain = take.frameOf('drainIn'), tube = take.frameOf(NAMES.tube), from = take.frameOf(NAMES.dark)
    words(...RIDES, 'towerHeld')
    const alone: unknown[] = []
    for (let n = from; n < tube; n++) alone.push(lateViewAt(take, n))
    words(...RIDES, 'towerHeld', 'thudStill')
    for (let n = from; n < tube; n++) expect(lateViewAt(take, n), `n ${n}`).toEqual(alone[n - from])
    const same = Math.min(last, Math.min(take.frameOf('windowsRoof') + TOWER.fall, thud - THUD.down) - TOWER.fall)
    words(...RIDES, 'endHeld', 'towerHeld')
    const without: unknown[] = []
    for (let n = from; n <= same; n++) without.push(lateViewAt(take, n))
    words(...RIDES, 'endHeld', 'towerHeld', 'thudStill')
    for (let n = from; n <= same; n++) expect(lateViewAt(take, n), `n ${n}`).toEqual(without[n - from])
    const held = lateViewAt(take, thud)!
    for (let n = last + 1; n < tube; n++) {
      const v = lateViewAt(take, n)!, b = take.ballAt(n), he = seen(v, [b.x, b.y, b.z + 0.5])
      if (n >= thud - THUD.still && n <= drain) {
        expect(v.eye, `n ${n}`).toEqual(held.eye)
        for (let i = 0; i < 3; i++) expect(Math.abs(v.at[i] - held.at[i]), `n ${n}`).toBeLessThan(1e-3)
        expect(v.fov, `n ${n}`).toBe(held.fov)
      }
      expect(he.ball, `n ${n}`).toBeGreaterThanOrEqual(1 / 8)
      expect(he.x - (he.ball / 2) * (9 / 16), `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(he.x + (he.ball / 2) * (9 / 16), `n ${n}`).toBeLessThanOrEqual(1)
      expect(he.y - he.ball / 2, `n ${n}`).toBeGreaterThanOrEqual(0)
      expect(he.y + he.ball / 2, `n ${n}`).toBeLessThanOrEqual(1)
      // (the price of the word, known: the look comes down from the tower sooner and quicker; it stays under the bound of the lens that rides)
      expect(turnOf(lateViewAt(take, n - 1)!, v), `n ${n}`).toBeLessThan(5)
    }
  })

  it('THE DOOR\'S STANDING PICTURES (T131 fa), reckoned from the table alone: the end holds the golden doors to their top, the door, both flippers\' tips and the mouth, the pivots on the picture\'s side edges to a hundredth of its width; each room holds the door with his glass at its reach and its own flipper; lower, the end\'s place holds the same', () => {
    const inside = (v: ReturnType<typeof endStands>, p: [number, number, number], what: string): void => {
      const q = seen(v, p)
      expect(q.x, what).toBeGreaterThanOrEqual(0)
      expect(q.x, what).toBeLessThanOrEqual(1)
      expect(q.y, what).toBeGreaterThanOrEqual(0)
      expect(q.y, what).toBeLessThanOrEqual(1)
    }
    const door = table.holds.find((h) => h.id === 'corporate.revolving')!, gap = table.openings.find((q) => q.id === 'corporate.exit')!, tips = table.openings.find((q) => q.id === 'corporate.flipper.gap')!
    // (the carpet: the golden doors' middle is half their height over it)
    const floor = 2 * DOORWAY[2] - DOORS_TOP[2]
    for (const v of [endStands(), endStands(PLACES.end.low)]) {
      inside(v, DOORS_TOP, 'the golden doors\' top')
      inside(v, [door.c[0], door.c[1], floor + PLACES.tall], 'the door\'s top')
      // (he a fifth at the golden doors and the flippers whole from pivot to pivot do not both go into one picture from here: the pivots lie on the edges)
      for (const f of table.flippers) if (f.id.startsWith('corporate.')) {
        const q = seen(v, [f.pivot[0], f.pivot[1], floor])
        expect(q.x, f.id).toBeGreaterThan(-0.01)
        expect(q.x, f.id).toBeLessThan(1.01)
        expect(q.y, f.id).toBeLessThan(1)
      }
      inside(v, [tips.a[0], tips.a[1], floor], 'the left flipper\'s tip')
      inside(v, [tips.b[0], tips.b[1], floor], 'the right flipper\'s tip')
      inside(v, [gap.a[0], gap.a[1], floor], 'the mouth')
      inside(v, [gap.b[0], gap.b[1], floor], 'the mouth')
      // he is `size` of the height at the golden doors, the farthest he comes from this lens
      expect(seen(v, [DOORWAY[0], DOORWAY[1] + PLACES.kick, floor + 0.5]).ball).toBeCloseTo(PLACES.size, 3)
    }
    for (const side of [1, -1] as const) {
      const v = roomStands(side), flip = table.flippers.find((f) => f.id === `corporate.flipper.${side > 0 ? 'right' : 'left'}`)!
      for (const dx of [-1, 1]) inside(v, [door.c[0] + dx * (door.r + 0.5), door.c[1], floor], 'the door with his glass')
      inside(v, [door.c[0], door.c[1], floor + PLACES.tall], 'the door\'s top')
      inside(v, [flip.pivot[0], flip.pivot[1], floor], flip.id)
    }
  })
})
