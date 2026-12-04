// The lens of sequences 4 and 5 (kit/lens/late.ts): what the rulings ask of the win's one view, counted on every frame of it on the take sequence 5
// is drawn with (T28, T62, T66, T73, T76), and the shots by the take's names.
import { describe, expect, it } from 'vitest'
import { NAMES, take } from '../src/scenes/pinball/kit/lens/take'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { DARK, DOORS_TOP, DOORWAY, LATE_SHOTS, PIPE, SHOULDER, darkEye, darkFlipper, shoulder, streetFlipper, lateLensAt, lateLensOf, lateShotAt, pipeHome, roofAt, tubeRide, winRide } from '../src/scenes/pinball/kit/lens/late'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { railOf } from '../src/table/layout'

// THE WIN is counted on the take sequence 5 is drawn with: pin_s05's span take (his ball's z is his middle; the lens kit's is the floor under him).
const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } }
// the win's view begins on the sequence's own first frame, the name every take carries
const a = win.frameOf('s05')
const end = win.frameOf(NAMES.tube)
const him = (n: number): [number, number, number] => {
  const p = win.ballAt(n)
  return [p.x, p.y, p.z + 0.5]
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
  it('the steel blow is in ONE picture of a standing lens: he whole in it on every frame from shot4.4 to the cut, the nearer to the lens of the two balls, the flipper under the picture whole (T103 c, g; T68 e)', () => {
    const from = take.frameOf(NAMES.dark), to = take.frameOf(NAMES.shoulder)
    expect(to).toBeGreaterThan(from)
    const eye = darkEye(), pivot = streetFlipper()
    for (let n = from; n < to; n += 0.5) {
      const v = darkFlipper(take, n), b = take.ballAt(n)
      // the lens stands: it turns and closes its glass, it does not travel
      expect(v.eye).toEqual(eye)
      const he = seen(v, [b.x, b.y, b.z + 0.5])
      expect(he.ball, `n ${n}`).toBeGreaterThanOrEqual(1 / 8)
      expect(he.ball, `n ${n}`).toBeLessThanOrEqual(DARK.most + 0.01)
      expect(he.x - (he.ball / 2) * (9 / 16), `n ${n}`).toBeGreaterThan(0.03)
      expect(he.x + (he.ball / 2) * (9 / 16), `n ${n}`).toBeLessThan(0.97)
      expect(he.y - he.ball / 2, `n ${n}`).toBeGreaterThan(0.03)
      expect(he.y + he.ball / 2, `n ${n}`).toBeLessThan(0.97)
      // the steel ball comes from the firehouse, on the table's left: a ball one ball to his left is further from the lens than he, so never larger
      const d = (p: number[]) => Math.hypot(p[0]! - eye[0], p[1]! - eye[1], p[2]! - eye[2])
      expect(d([b.x - 1, b.y, b.z + 0.5]), `n ${n}`).toBeGreaterThan(d([b.x, b.y, b.z + 0.5]))
      // the flipper's pivot in the picture (its foot on the floor; the drawn flipper stands some 50 pixels higher: SEEN on drawn frames)
      const f = seen(v, [pivot[0], pivot[1], pivot[2] + 0.3])
      expect(f.x, `n ${n}`).toBeGreaterThan(0.05)
      expect(f.x, `n ${n}`).toBeLessThan(0.95)
      expect(f.y, `n ${n}`).toBeLessThan(0.97)
    }
  })
  it('before click 3 he and HQ\'s door are in ONE picture: the door over his crown, whole and clear of the top edge on every frame, he whole and an eighth of the height or more, the lens never at rest (T88 A, T63 d, T28)', () => {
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
      // on the click he is a quarter of the height, and not lower in the frame than leaves the flipper under him whole
      if (n === click) { expect(he.ball, `n ${n}`).toBeGreaterThan(0.24); expect(he.ball, `n ${n}`).toBeLessThan(0.26); expect(he.y, `n ${n}`).toBeLessThan(SHOULDER.low + 0.005) }
      // on the click he and the door stand as far either side of the picture's middle; never more than a ball's width apart across
      if (n === click) expect(Math.abs(mid.x + he.x - 1), `n ${n}`).toBeLessThan(0.01)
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
  it('on every frame of it he is whole in the frame, an eighth of its height or more and never much over a third (T28)', () => {
    for (let n = a; n < end; n++) {
      const s = seen(winRide(win, n), him(n))
      const r = s.ball / 2
      expect(s.ahead, `n ${n}`).toBe(true)
      expect(s.ball, `n ${n}`).toBeGreaterThanOrEqual(0.125)
      expect(s.ball, `n ${n}`).toBeLessThanOrEqual(0.36)
      expect(s.x - (r * 9) / 16 > 0.02 && s.x + (r * 9) / 16 < 0.98 && s.y - r > 0.02 && s.y + r < 0.98, `n ${n}`).toBe(true)
    }
  })
  it('the Office drain\'s ramp stands whole in the picture on rampThrow and the three frames after (T62 C2, T73 a)', () => {
    const ramp = win.frameOf('rampThrow')
    for (let n = ramp; n <= ramp + 3; n++) for (const q of railOf('chute.office').points) {
      const s = seen(winRide(win, n), [q[0]!, q[1]!, q[2]!])
      expect(s.ahead && s.x > 0.02 && s.x < 0.98 && s.y > 0.02 && s.y < 0.98, `n ${n}`).toBe(true)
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
  it('on the blow he is a quarter of the height or more, and the door\'s gold post never lies over his glass (T66 e, T73 c)', () => {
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
  it('the lens never rests and does not brake on the blow: from the throw to the first window no step of it is under two thirds of the one before (T63 d, h, T66 e)', () => {
    const step = (n: number): number => { const p = winRide(win, n).eye, q = winRide(win, n - 1).eye; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) }
    for (let n = a + 1; n < end; n++) expect(step(n), `n ${n}`).toBeGreaterThan(0.05)
    const strike = win.frameOf('hqStrike')
    for (let n = strike - 6; n <= strike + 4; n++) expect(step(n) / step(n - 1), `n ${n}`).toBeGreaterThan(0.66)
    for (let n = strike - 6; n <= strike + 4; n++) expect(step(n) / step(n - 1), `n ${n}`).toBeLessThan(1.5)
  })
  it('the lens rises up HQ\'s front at his pace and is at the roof with him on windowsRoof (T66 b)', () => {
    const first = win.frameOf('windowFirst'), roof = roofAt(win)
    const lens = winRide(win, roof).eye[2] - winRide(win, first + 4).eye[2]
    const he = him(roof)[2] - him(first + 4)[2]
    expect(he).toBeGreaterThan(1)
    expect(Math.abs(lens - he)).toBeLessThan(0.8)
    expect(Math.abs(winRide(win, roof).eye[2] - him(roof)[2])).toBeLessThan(1)
  })
  it('on the way out the drain\'s gate is in the picture under him from three frames after he lands (T66 k)', () => {
    const land = win.frameOf('winLand')
    for (let n = land + 3; n < end; n++) {
      const g = seen(winRide(win, n), [10, 26.3, -1])
      expect(g.ahead && g.x > 0.05 && g.x < 0.95 && g.y > 0.05 && g.y < 0.95, `n ${n}`).toBe(true)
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
      if (v.eye[0] > PIPE.eye[0]) expect(s.x * 960, `n ${n}`).toBeCloseTo(472, 0)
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
})
