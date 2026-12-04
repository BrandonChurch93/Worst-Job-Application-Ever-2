// The lens of sequences 4 and 5 (kit/lens/late.ts): what the rulings ask of the flight's one view, counted on every frame of it on the take as it
// stands (T22, T28, T29 point 3), and the shots by the take's names.
import { describe, expect, it } from 'vitest'
import { NAMES, take } from '../src/scenes/pinball/kit/lens/take'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { DOOR, DOORWAY, LATE_SHOTS, PIPE, carpetGold, doorCut, flight, jackpotWide, lateLensAt, lateLensOf, lateShotAt, payOut, roofAt, tubeRide } from '../src/scenes/pinball/kit/lens/late'

const a = take.frameOf(NAMES.flight)
const b = doorCut(take)
const him = (n: number): [number, number, number] => {
  const p = take.ballAt(n)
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
  it('the flight is one view from shot5.2 to the one cut into the door view, on the even frame 8 before the blow on the door or the next (T49 a, T54 a)', () => {
    expect(b % 2).toBe(0)
    expect(take.frameOf(NAMES.hqStrike) - b).toBeGreaterThanOrEqual(7)
    expect(take.frameOf(NAMES.hqStrike) - b).toBeLessThanOrEqual(8)
    for (let n = b; n < take.frameOf(NAMES.jackpot); n++) expect(lateShotAt(take, n)!.view).toBe('18 carpet-gold')
    for (let n = a; n < b; n++) expect(lateShotAt(take, n)!.view).toBe('16 flight')
  })
  it('on every frame of the flight he is in frame clear of the edge and of the outer tenth, an eighth to a third of the height, the door ahead of him', () => {
    for (let n = a; n < b; n++) {
      const v = flight(take, n)
      const s = seen(v, him(n))
      const d = seen(v, DOOR)
      const r = s.ball / 2
      expect(s.ahead && d.ahead, `n ${n}`).toBe(true)
      expect(s.ball, `n ${n}`).toBeGreaterThanOrEqual(0.125)
      expect(s.ball, `n ${n}`).toBeLessThanOrEqual(0.34)
      expect(s.x - (r * 9) / 16, `n ${n}`).toBeGreaterThan(0.03)
      expect(s.x + (r * 9) / 16, `n ${n}`).toBeLessThan(0.975)
      expect(s.y - r, `n ${n}`).toBeGreaterThan(0.03)
      expect(s.y + r, `n ${n}`).toBeLessThan(0.97)
      expect(s.x, `n ${n}`).toBeLessThanOrEqual(0.9)
      expect(s.x, `n ${n}`).toBeGreaterThanOrEqual(0.1)
      // the door is ahead of him on the screen: to his left
      expect(d.x, `n ${n}`).toBeLessThan(s.x)
    }
  })
  it('he crosses one way over at least half the width, and his arc is seen: he climbs the screen and comes down it', () => {
    const first = seen(flight(take, a), him(a))
    const last = seen(flight(take, b - 1), him(b - 1))
    expect(first.x - last.x).toBeGreaterThanOrEqual(0.4499)
    let top = 1
    let when = a
    for (let n = a; n < b; n++) {
      const q = seen(flight(take, n), him(n))
      if (q.y < top) { top = q.y; when = n }
      if (n >= a + 3) expect(q.x, `n ${n}`).toBeLessThan(seen(flight(take, n - 3), him(n - 3)).x)
    }
    expect(when).toBeGreaterThan(a + 4)
    expect(when).toBeLessThan(b - 3)
    expect(first.y - top).toBeGreaterThan(0.15)
    expect(last.y - top).toBeGreaterThan(0.05)
  })
  it('the door view holds him clear of the frame on every frame to the blow, and the doorway lies at one place on both sides of the cut into the standing view (T44)', () => {
    const strike = take.frameOf(NAMES.hqStrike)
    const gold = take.frameOf(NAMES.jackpot)
    for (let n = b; n <= strike; n++) {
      const s = seen(carpetGold(take, n), him(n))
      const r = s.ball / 2
      expect(s.ball, `n ${n}`).toBeGreaterThanOrEqual(0.125)
      expect(s.y - r, `n ${n}`).toBeGreaterThan(0.1)
      expect(s.y + r, `n ${n}`).toBeLessThan(0.97)
      expect(s.x > 0.1 && s.x < 0.9, `n ${n}`).toBe(true)
    }
    const before = seen(carpetGold(take, gold - 1), DOORWAY)
    const after = seen(jackpotWide(take, gold), DOORWAY)
    expect(Math.abs(before.x - after.x)).toBeLessThan(0.1)
    expect(Math.abs(before.y - after.y)).toBeLessThan(0.1)
    // the doorway's height and its side of the revolving door are the standing view's on the door view's last frame (T53 c)
    const tall = (v: ReturnType<typeof jackpotWide>): number => seen(v, [DOORWAY[0], DOORWAY[1], DOORWAY[2] - 0.75]).y - seen(v, [DOORWAY[0], DOORWAY[1], DOORWAY[2] + 0.75]).y
    expect(Math.abs(tall(carpetGold(take, gold - 1)) - tall(jackpotWide(take, gold)))).toBeLessThan(0.03)
    expect(Math.sign(seen(carpetGold(take, gold - 1), DOOR).x - before.x)).toBe(Math.sign(seen(jackpotWide(take, gold), DOOR).x - after.x))
    // on the cut's own frame HQ's doorway is in the picture, both its posts (T53 f, point 4)
    for (const x of [DOORWAY[0] - 0.95, DOORWAY[0] + 0.95]) {
      const p = seen(carpetGold(take, b), [x, DOORWAY[1], DOORWAY[2]])
      expect(p.x > 0.02 && p.x < 0.98 && p.y > 0.02 && p.y < 0.98).toBe(true)
    }
    // the standing view stands
    expect(jackpotWide(take, gold)).toEqual(jackpotWide(take, gold + 20))
  })
  it('from the roof to the cut into the pipe ONE view follows him down the table: it opens as the standing view, he grows and is whole in frame on every frame (T47, T52 a)', () => {
    const roof = roofAt(take)
    const end = take.frameOf(NAMES.tube)
    expect(payOut(take, roof).eye).toEqual(jackpotWide(take, roof).eye)
    for (let n = roof; n < end; n++) {
      expect(lateShotAt(take, n)!.view).toBe('19b pay-out')
      const s = seen(payOut(take, n), him(n))
      const r = s.ball / 2
      expect(s.ahead, `n ${n}`).toBe(true)
      expect(s.ball, `n ${n}`).toBeGreaterThanOrEqual(0.125)
      expect(s.ball, `n ${n}`).toBeLessThanOrEqual(0.36)
      expect(s.x - r * (9 / 16) > 0 && s.x + r * (9 / 16) < 1 && s.y - r > 0 && s.y + r < 1, `n ${n}`).toBe(true)
    }
    if (end - roof > 14) expect(seen(payOut(take, roof + 12), him(roof + 12)).ball).toBeGreaterThan(seen(payOut(take, roof), him(roof)).ball)
  })
  it('keeps no memory, and follows the path it is handed', () => {
    const n = (a + b) >> 1
    expect(flight(take, n)).toEqual(flight(take, n))
    const other = { frameOf: take.frameOf, ballAt: (m: number) => { const p = take.ballAt(m); return { ...p, x: p.x + 1, z: p.z + 2 } } }
    const v = lateLensOf(other)(n)!
    const w = lateLensAt(n)!
    expect(v.eye[0] - w.eye[0]).not.toBe(0)
  })
  it('in the pipe he is held at one place, his way down the screen, and the last frame stands square to the page', () => {
    const from = take.frameOf(NAMES.tube)
    const to = take.frameOf(NAMES.out)
    for (let n = from; n < to; n++) {
      const v = tubeRide(take, n)
      const s = seen(v, him(n))
      expect(Math.abs(s.x * 960 - 472), `n ${n}`).toBeLessThanOrEqual(PIPE.drift * 960 * PIPE.last + 0.5)
      expect(s.y * 540, `n ${n}`).toBeCloseTo(312, 0)
      expect(s.ball, `n ${n}`).toBeCloseTo(PIPE.size, 2)
      // where he will be is below where he is, on the screen: the walls stream up
      if (n + 2 < to) expect(seen(v, him(n + 2)).y, `n ${n}`).toBeGreaterThan(s.y)
    }
    // on the last frame a point up the page of him is straight above him on the screen
    const v = tubeRide(take, to - 1)
    const h = him(to - 1)
    const s = seen(v, h)
    const up = seen(v, [h[0], h[1] - 1, h[2]])
    expect(Math.abs(up.x - s.x) * 960).toBeLessThan(2)
    expect(up.y).toBeLessThan(s.y)
    // he is one frame's drift right of today's place, as today's last frame before the played one has him
    expect(s.x * 960).toBeCloseTo(482, 0)
  })
})
