import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { PANES, PILLARS } from '../src/arena/layout'
import { CursorBody } from '../src/cursor/body'
import { actOf, at, caught, CAP, CENTRE, directed, filmed, firstThrow, FLATTENED, hurlOf, lostPlaces, moodAt, PLACES, restAfter, thirdEnds, thirdThrow, woundsOf, type Marks } from '../src/cursor/act/pain'
import { sweepAngleAt } from '../src/boss/film/breaks'
import { CUE as CUES, SCENE } from '../src/boss/film/cues'
import { lookOf } from '../src/cursor/look'

const A: [number, number] = [600, 520]
const frame = (f: number): number => (f - SCENE.first) / 60
const marks = (f: number): Marks => ({ t: frame(f) })
const emit = (): void => {}

describe('the arrow in the film\'s fight: three hits, each a function of the second of the scene', () => {
  it('the first throw is about 400 px, rises over 100 px, turns twice and goes through the pane', () => {
    const w = firstThrow()
    const pane = PANES.find((p) => p.id === PLACES.pane)!
    expect(Math.hypot(w.to[0] - w.from[0], w.to[1] - w.from[1])).toBeGreaterThan(270)
    expect(w.to[0]).toBeGreaterThan(240)
    expect(lostPlaces().flat[0]).toBeGreaterThanOrEqual(220)
    expect(hurlOf(w.fly / 2, w).z).toBeGreaterThan(100)
    expect(hurlOf(w.fly, w).spin).toBeGreaterThan(3.99 * Math.PI)
    const beam = sweepAngleAt(CUES.HIT1 - w.cross * 60)
    expect(Math.sin(Math.atan2(w.from[1] - PLACES.boss[1], w.from[0] - PLACES.boss[0]) - beam)).toBeCloseTo(0, 6)
    expect(caught() + w.cross).toBeCloseTo(at('HIT1'), 9)
    const o = hurlOf(w.cross, w)
    expect(o.cx).toBeCloseTo(pane.x, 3)
    expect(o.cy).toBeGreaterThan(pane.y0)
    expect(o.cy).toBeLessThan(pane.y1)
    expect(o.z).toBeGreaterThan(40)
    expect((w.from[0] - pane.x) * (w.to[0] - pane.x)).toBeLessThan(0)
  })
  it('starts where the arrow is, lands with weight, hops, skids and comes to rest', () => {
    const w = firstThrow()
    expect([hurlOf(0, w).cx, hurlOf(0, w).cy]).toEqual([w.from[0], w.from[1]])
    expect(hurlOf(w.fly + 0.01, w).squash).toBeLessThan(0.9)
    expect(hurlOf(w.fly + w.hop / 2, w).z).toBeGreaterThan(15)
    const end = hurlOf(restAfter(w), w)
    expect([end.cx, end.cy]).toEqual([w.to[0], w.to[1]])
    expect(end.z).toBe(0)
    expect(hurlOf(restAfter(w) + 0.3, w)).toEqual({ ...end, dust: -1 })
  })
  it('the slam lays it flat at HIT2 and it lies dead still until the crawl\'s cue', () => {
    const a = actOf(marks(CUES.HIT2 + 5))
    const b = actOf(marks(CUES.CRAWL - 1))
    expect(a.flat).toBe(1)
    expect(a.z).toBe(0)
    expect(a.still && b.still).toBe(true)
    expect([b.cx, b.cy, b.spin, b.squash, b.scale]).toEqual([a.cx, a.cy, a.spin, a.squash, a.scale])
    expect(woundsOf(frame(CUES.HIT2 + 20), a).tremble).toBe(0)
  })
  it('the first try fails: it lifts, falls back with dust and lies still again before it gets up', () => {
    const up = actOf(marks(CUES.CRAWL + 13))
    expect(up.rear).toBeGreaterThan(0.8)
    expect(up.peel).toBe(0)
    const held = [14, 17, 20, 23].map((f) => actOf(marks(CUES.CRAWL + f)).rear)
    expect(Math.min(...held)).toBeGreaterThan(0.75)
    expect(Math.max(...held) - Math.min(...held)).toBeGreaterThan(0.02)
    const down = actOf(marks(CUES.CRAWL + 36))
    expect(down.z).toBe(0)
    expect(down.dust).toBeGreaterThan(0)
    expect(down.still).toBe(true)
    expect(down.cx).toBe(up.cx)
  })
  it('crawls toward the top edge in lurches, stops at the hold and turns to the boss at the turn', () => {
    const { flat, stop } = lostPlaces()
    expect(flat[1] - stop[1]).toBeGreaterThan(100)
    const mid = actOf(marks(CUES.HOLD - 20))
    expect(mid.cy).toBeLessThan(flat[1] - 20)
    expect(mid.cy).toBeGreaterThan(stop[1])
    const held = actOf(marks(CUES.HOLD + 100))
    expect([held.cx, held.cy]).toEqual([stop[0], stop[1]])
    expect(held.still).toBe(true)
    const turned = actOf(marks(CUES.TURN + 26))
    expect(Math.abs(turned.spin - held.spin)).toBeGreaterThan(1)
    expect(actOf(marks(CUES.TURN + 73)).own).toBe(0)
  })
  it('the third throw ends against the pillar, above the floor, and drops to its foot; then it gets up shaking', () => {
    const w = thirdThrow()
    const foot = PILLARS.find((p) => p.id === PLACES.pillar)!
    expect(Math.hypot(w.to[0] - w.from[0], w.to[1] - w.from[1])).toBeCloseTo(196, 6)
    expect(Math.hypot(w.from[0] - PLACES.boss[0], w.from[1] - PLACES.boss[1])).toBeGreaterThan(200)
    expect(actOf(marks(CUES.HIT3 - 1)).own).toBe(1)
    expect(actOf(marks(CUES.HIT3 - 31)).own).toBe(0)
    const hit = hurlOf(w.fly, w)
    expect(Math.hypot(hit.cx - foot.x, hit.cy - foot.y)).toBeLessThan(60)
    expect(hit.z).toBeGreaterThan(80)
    expect(hurlOf(restAfter(w), w).z).toBe(0)
    const f = CUES.HIT3 + Math.round((restAfter(w) + 0.38 + 0.5) * 60)
    expect(woundsOf(frame(f), actOf(marks(f))).tremble).toBeGreaterThan(0.5)
    expect(actOf({ ...marks(CUES.HIT3), t: thirdEnds() }).own).toBe(0)
  })
  it('the wounds add up over the three hits, stay to the finish, and never melt or pale past the cap', () => {
    const w = (f: number) => woundsOf(frame(f), actOf(marks(f)))
    const one = w(CUES.HIT1 + 30)
    const two = w(CUES.HIT2 + 30)
    const three = w(CUES.HIT3 + 120)
    expect(one.char).toBeGreaterThan(0.25)
    expect(one.smoke).toBeGreaterThan(0.4)
    expect(two.crack).toBe(1)
    expect(two.char).toBeGreaterThan(one.char)
    expect(three.chip).toBe(1)
    expect(three.char).toBeGreaterThan(two.char)
    expect(w(CUES.DOWN).crack).toBe(1)
    expect(w(CUES.ARMS).crack).toBe(0)
    expect(one.hits).toBeCloseTo(1, 6)
    expect(two.hits).toBe(0)
    expect(w(CUES.HOLD + 30).hits).toBeCloseTo(2, 6)
    expect(three.hits).toBeCloseTo(3, 6)
    for (let f = CUES.ROUND1; f < CUES.ARMS; f += 3) {
      const n = w(f)
      expect(n.melt).toBeLessThanOrEqual(n.flat > 0 ? Math.max(CAP.melt, FLATTENED.melt * n.flat) : CAP.melt)
      expect(n.pale).toBeLessThanOrEqual(CAP.pale)
    }
  })
  it('carries gold from the power-up to the fall; before it only the ember that catches on MUSIC and stays small until it', () => {
    const w = (f: number) => woundsOf(frame(f), actOf(marks(f)))
    expect(w(CUES.MUSIC).gold).toBe(0)
    expect(w(CUES.POWERUP - 1).gold).toBeLessThan(0.41)
    expect(w(CUES.POWERUP - 1).gold).toBeGreaterThan(0.3)
    expect(w(CUES.HIT2 + 9).heat).toBeGreaterThan(0.2)
    expect(w(CUES.HIT2 + 40).heat).toBe(0)
    expect(w(CUES.HOLD).heat).toBe(0)
    expect(w(CUES.MUSIC - 6).heat).toBe(0)
    expect(w(CUES.MUSIC + 20).heat).toBeGreaterThan(0.1)
    expect(w(CUES.POWERUP - 1).heat).toBeGreaterThan(0.2)
    expect(w(CUES.POWERUP - 1).heat).toBeLessThan(0.3)
    expect(w(CUES.POWERUP + 1).heat).toBeGreaterThan(0.6)
    expect(w(CUES.ROUND2).gold).toBe(1)
    expect(w(CUES.VOLLEY).gold).toBeGreaterThan(0.7)
    expect(w(CUES.DOWN).gold).toBe(0)
  })
  it('crawls in five pulls that reach and bunch, slips back on the third, and sags where it stops', () => {
    const up = at('CRAWL') + 0.33 + 0.14 + 0.9 + 0.4
    const end = at('HOLD') + 0.2
    const o = (share: number) => actOf({ t: up + (end - up) * share })
    const { flat, stop } = lostPlaces()
    const gone = (share: number): number => Math.hypot(o(share).cx - flat[0], o(share).cy - flat[1]) / Math.hypot(stop[0] - flat[0], stop[1] - flat[1])
    expect(o(0.08).squash).toBeGreaterThan(1.1)
    expect(o(0.15).squash).toBeLessThan(0.87)
    expect(gone(0.55)).toBeGreaterThan(gone(0.6) + 0.05)
    expect(gone(1)).toBeCloseTo(1, 6)
    expect(actOf({ t: end + 0.4 }).squash).toBeLessThan(0.85)
  })
  it('has a mood for every second of the fight and none outside it', () => {
    expect(moodAt(at('ROUND1') - 0.1)).toBe(null)
    expect(moodAt(at('HIT1') + 1)).toBe('exhausted')
    expect(moodAt(at('ROUND2') + 0.1)).toBe('confident')
    expect(moodAt(at('DOWN'))).toBe(null)
  })
  it('a body that was never directed has no pain and the look it had', () => {
    const c = new CursorBody()
    c.reset(440, 660)
    for (let i = 0; i < 30; i++) c.step({ x: 440, y: 660 }, emit, false)
    const p = c.pose()
    expect('pain' in p).toBe(false)
    expect(lookOf(p, 1)).toEqual(lookOf({ ...p }, 1))
  })
  it('a directed body is thrown from where it stands and is its own again after the turn', () => {
    const c = new CursorBody()
    c.reset(A[0], A[1])
    let far = 0
    for (let i = Math.round((at('HIT1') - 0.5) * stepHz); i < Math.round((at('TURN') + 1.3) * stepHz); i++) {
      c.direct(i / stepHz)
      c.step({ x: A[0], y: A[1] }, emit, false)
      const p = filmed(c.pose(), directed(i / stepHz), [0, 0])
      far = Math.max(far, Math.hypot(p.x - A[0], p.y - A[1]))
    }
    const last = filmed(c.pose(), directed(at('TURN') + 1.3), [0, 0])
    expect(far).toBeGreaterThan(380)
    expect(Math.hypot(last.x - A[0], last.y - A[1])).toBeLessThan(1)
    expect(last.pain!.crack).toBe(1)
  })
  it('outside a film frame a directed body is drawn as it always was: no hurt, no gold, no throw', () => {
    const c = new CursorBody()
    c.reset(A[0], A[1])
    c.direct(at('HIT2') + 0.5)
    c.step({ x: A[0], y: A[1] }, emit, false)
    expect(c.pose().pain).toBeUndefined()
    expect(Math.hypot(c.pose().x - A[0], c.pose().y - A[1])).toBeLessThan(1)
  })
})
