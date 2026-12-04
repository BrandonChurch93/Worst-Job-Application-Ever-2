// The lens of sequences 4 and 5 (kit/lens/late.ts): what the rulings ask of the win's one view, counted on every frame of it on the take sequence 5
// is drawn with (T28, T62, T66, T73, T76), and the shots by the take's names.
import { describe, expect, it } from 'vitest'
import { NAMES, take } from '../src/scenes/pinball/kit/lens/take'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { DOORWAY, LATE_SHOTS, PIPE, lateLensAt, lateLensOf, lateShotAt, roofAt, tubeRide, winRide } from '../src/scenes/pinball/kit/lens/late'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { railOf } from '../src/table/layout'

// THE WIN is counted on the take sequence 5 is drawn with: pin_s05's span take (his ball's z is his middle; the lens kit's is the floor under him).
const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } }
const a = win.frameOf(NAMES.flight)
const end = win.frameOf(NAMES.tube)
const him = (n: number): [number, number, number] => {
  const p = win.ballAt(n)
  return [p.x, p.y, p.z + 0.5]
}

describe('the lens of sequences 4 and 5', () => {
  it('the shots follow one another by the take\'s names from shot4.1 to out, with no hole', () => {
    for (let i = 1; i < LATE_SHOTS.length; i++) expect(LATE_SHOTS[i]!.from).toBe(LATE_SHOTS[i - 1]!.to)
    const from = take.frameOf(NAMES.wire)
    const to = take.frameOf(NAMES.out)
    expect(lateLensAt(from - 1)).toBeNull()
    expect(lateLensAt(to)).toBeNull()
    for (let n = from; n < to; n++) expect(lateShotAt(take, n), `n ${n}`).not.toBeNull()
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
    expect(he).toBeGreaterThan(2)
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
    for (let m = take.frameOf(NAMES.flight); m < take.frameOf(NAMES.tube); m += 5) expect(lateLensAt(m), `n ${m}`).not.toBeNull()
  })
  it('in the pipe he is held at one place, his way down the screen, and the last frame stands square to the page', () => {
    const from = win.frameOf(NAMES.tube)
    const to = win.frameOf(NAMES.out)
    for (let n = from; n < to; n++) {
      const v = tubeRide(win, n)
      const s = seen(v, him(n))
      expect(Math.abs(s.x * 960 - 472), `n ${n}`).toBeLessThanOrEqual(PIPE.drift * 960 * PIPE.last + 0.5)
      expect(s.y * 540, `n ${n}`).toBeCloseTo(312, 0)
      expect(s.ball, `n ${n}`).toBeCloseTo(PIPE.size, 2)
      // where he will be is below where he is, on the screen: the walls stream up
      if (n + 2 < to) expect(seen(v, him(n + 2)).y, `n ${n}`).toBeGreaterThan(s.y)
    }
    // on the last frame a point up the page of him is straight above him on the screen
    const v = tubeRide(win, to - 1)
    const h = him(to - 1)
    const s = seen(v, h)
    const up = seen(v, [h[0], h[1] - 1, h[2]])
    expect(Math.abs(up.x - s.x) * 960).toBeLessThan(2)
    expect(up.y).toBeLessThan(s.y)
    // he is one frame's drift right of today's place, as today's last frame before the played one has him
    expect(s.x * 960).toBeCloseTo(482, 0)
  })
})
