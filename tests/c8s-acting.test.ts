import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { PANES, PILLARS } from '../src/arena/layout'
import { CursorBody } from '../src/cursor/body'
import { actOf, at, caught, CAP, CENTRE, directed, filmed, firstThrow, FLATTENED, hurlOf, lostPlaces, lyingHigh, lyingSpin, lyingTip, moodAt, PLACES, restAfter, thirdEnds, thirdThrow, woundsOf, type Marks } from '../src/cursor/act/pain'
import { sweepAngleAt } from '../src/boss/film/breaks'
import { arrowAt } from '../src/boss/film/path'
import { craterDeep, craterOpen, craterSink, POWER_AURA, POWER_BURST, POWER_CRATER, POWER_PULSES } from '../src/cursor/act/aura'
import { FILM_CHARGE, floorHigh, powerFoot, powerHigh, RIDE, SCALE } from '../src/boss/finish/acting'
import { slabCarry } from '../src/arena/lava/slabs'
import { setWalkBed, walkSink, WALK_BED } from '../src/boss/finish/bed'
import { STAND, feetFor } from '../src/cursor/stand/rig'
import { CUE as CUES, SAID, SCENE } from '../src/boss/film/cues'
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
  it('the one try fails on "remember": it rears, shakes, falls back with dust and lies still and bowed to the turn', () => {
    const up = actOf(marks(SAID.remember + 16))
    expect(up.rear).toBeGreaterThan(0.8)
    expect(up.peel).toBe(0)
    const held = [16, 19, 22, 25].map((f) => actOf(marks(SAID.remember + f)).rear)
    expect(Math.min(...held)).toBeGreaterThan(0.75)
    expect(Math.max(...held) - Math.min(...held)).toBeGreaterThan(0.02)
    const down = actOf(marks(SAID.remember + 42))
    expect(down.z).toBe(0)
    expect(down.dust).toBeGreaterThan(0)
    expect(down.still).toBe(true)
    expect(down.bend).toBeGreaterThan(0.25)
    expect(down.cx).toBe(up.cx)
    expect(actOf(marks(CUES.CRAWL + 13)).rear).toBe(0)
  })
  it('breathes as it lies: its whole body swells on each breath and is its own size again before the turn', () => {
    const sizes = Array.from({ length: CUES.TURN - CUES.MUSIC }, (_, k) => actOf(marks(CUES.MUSIC + k)).scale)
    expect(Math.max(...sizes)).toBeGreaterThan(1.06)
    expect(Math.max(...sizes)).toBeLessThan(1.1)
    expect(Math.min(...sizes)).toBeLessThan(1.012)
    expect(actOf(marks(CUES.TURN - 1)).scale).toBeCloseTo(1, 6)
    expect(actOf(marks(CUES.TURN + 20)).scale).toBe(1)
  })
  it('never travels up the page: the last hit leaves it where the power-up stands, and it lies there to the turn', () => {
    const { stop } = lostPlaces()
    for (const f of [CUES.HIT2, CUES.CRAWL, SAID.chromeTab, SAID.part0Ends, CUES.HOLD, CUES.MUSIC, CUES.TURN, CUES.TURN + 20]) {
      const o = actOf(marks(f))
      expect([o.cx, o.cy]).toEqual([stop[0], stop[1]])
    }
    for (const f of [SAID.chromeTab, SAID.chromeTab + 50, SAID.part0Ends, CUES.HOLD]) {
      const o = actOf(marks(f))
      expect(o.still).toBe(true)
      expect(o.z).toBe(0)
      expect(o.flat).toBe(1)
    }
    const lying = actOf(marks(CUES.TURN - 1))
    const turned = actOf(marks(CUES.TURN + 13))
    expect(Math.abs(turned.spin - lying.spin)).toBeLessThan(0.5)
    expect(turned.flat).toBe(0)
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
    expect(w(CUES.MUSIC + 30).hits).toBeCloseTo(2, 6)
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
  it('lies where the figure gets up from: the lying tip and the lying spin give back the place it stopped', () => {
    const tip = lyingTip()
    const a = lyingSpin()
    const stop = lostPlaces().stop
    expect(tip[0] + CENTRE[0] * Math.cos(a) - CENTRE[1] * Math.sin(a)).toBeCloseTo(stop[0], 3)
    expect(tip[1] + CENTRE[0] * Math.sin(a) + CENTRE[1] * Math.cos(a)).toBeCloseTo(stop[1], 3)
    expect(lyingHigh()).toBeGreaterThan(0)
  })
  it('names the foot and the height of the power-up\'s column: the feet of the standing figure, three figure heights at the last pulse', () => {
    const feet = feetFor(arrowAt(CUES.POWERUP + 10)!)
    expect(Math.hypot(powerFoot().x - feet.x, powerFoot().y - feet.y)).toBeLessThan(0.1)
    const one = STAND.tip[1] * SCALE * POWER_AURA.card
    expect(powerHigh(CUES.POWERUP - 5)).toBe(0)
    expect(powerHigh(POWER_PULSES[2] + 12)).toBeGreaterThan(2.9 * one)
    expect(powerHigh(POWER_BURST + 2)).toBeCloseTo(2 * POWER_AURA.tall[0] * one, 3)
    expect(powerHigh(CUES.ROUND2 + POWER_AURA.ends)).toBe(0)
  })

  it('hangs the fight\'s drawing in the finish group and feeds it the film frame, null when the figure is not up', () => {
    const text = fs.readFileSync('src/boss/finish/index.ts', 'utf8')
    expect(text).toContain('object.add(stand.object, fx.object, quake.object, fight.object)')
    expect(text).toContain('fight.pose(s.up ? filmFrameNow() : null)')
    expect(text).toContain('fight.dispose()')
  })

  it('opens a crater under the power-up that deepens on the burst and on each pulse, never fills, and is not there outside the film', () => {
    expect(craterDeep(POWER_BURST - 1)).toBe(0)
    let last = 0
    ;[POWER_BURST, ...POWER_PULSES].forEach((p, i) => {
      const before = craterDeep(p - 1)
      const after = craterDeep(p + POWER_CRATER.sinks)
      expect(before).toBeCloseTo(last, 6)
      expect(after).toBeCloseTo(POWER_CRATER.steps[i]!, 6)
      expect(after).toBeGreaterThan(before + 0.2)
      last = after
    })
    for (let f = POWER_BURST; f < CUES.ROUND2 + 60; f++) expect(craterDeep(f + 1)).toBeGreaterThanOrEqual(craterDeep(f))
    expect(craterDeep(CUES.ROUND2)).toBe(1)
    expect(craterDeep(POWER_PULSES[1], true)).toBeGreaterThan(0.9)
    const text = fs.readFileSync('src/boss/finish/index.ts', 'utf8')
    expect(text).toContain('object.add(crater.object)')
    expect(text).toContain('crater.pose(s.up ? filmFrameNow() : null, s.fx.lens?.eye)')
    expect(text).toContain('crater.dispose()')
    const made = fs.readFileSync('src/boss/finish/crater.ts', 'utf8')
    expect(made).toContain('const deep = frame === null ? 0 : craterDeep(frame)')
    expect(made).toContain('object.visible = deep > 0')
  })

  it('leaves a cracked ring after the burst and the first pulse, feet at ankle depth, and breaks it open into the pit on the second pulse', () => {
    expect(craterOpen(POWER_BURST + POWER_CRATER.sinks)).toBe(0)
    expect(craterOpen(POWER_PULSES[0] + POWER_CRATER.sinks)).toBe(0)
    expect(craterOpen(POWER_PULSES[1] - 1)).toBe(0)
    expect(craterOpen(POWER_PULSES[1] + POWER_CRATER.sinks)).toBe(1)
    expect(craterOpen(CUES.ROUND2)).toBe(1)
    expect(craterSink(POWER_PULSES[1] - 1)).toBeGreaterThan(4)
    expect(craterSink(POWER_PULSES[1] - 1)).toBeLessThan(10)
    expect(craterSink(CUES.ROUND2)).toBeCloseTo(POWER_CRATER.sink, 6)
    for (let f = POWER_BURST - 2; f < CUES.ROUND2 + 60; f++) expect(craterSink(f + 1)).toBeGreaterThanOrEqual(craterSink(f))
    expect(fs.readFileSync('src/boss/finish/acting.ts', 'utf8')).toContain('shown.ground = -craterSink(film) * (1 - flown)')
    const made = fs.readFileSync('src/boss/finish/crater.ts', 'utf8')
    expect(made).toContain('const open = frame === null ? 0 : craterOpen(frame)')
    expect(made).toContain('m.uniforms.uOpen!.value = open')
    expect(made).toContain('const shape = toned(chunk(C.seed + 13 * n, 6, 0.85))')
    expect(POWER_CRATER.lit[0][0]).toBeGreaterThan(POWER_CRATER.edge[0][0] * 2)
    expect(Math.max(...POWER_CRATER.under)).toBeLessThan(0.05)
  })

  it('walks down into the bed that is handed in and up out of it, in the film only, and stands on the floor when nothing is handed in', () => {
    const pit = (x: number, _y: number, f: number): { deep: number; from: number } => ({ deep: x > 696 && x < 806 ? 85 * Math.sin(((x - 696) / 110) * Math.PI) : 0, from: f >= CUES.GONE ? CUES.GONE : Infinity })
    expect(walkSink(750, 700, CUES.WALK + 60)).toBe(0)
    setWalkBed(pit)
    try {
      expect(walkSink(750, 700, null)).toBe(0)
      expect(walkSink(600, 700, CUES.WALK + 60)).toBe(0)
      expect(walkSink(900, 700, CUES.WALK + 60)).toBe(0)
      expect(walkSink(750, 700, CUES.FIRE)).toBe(0)
      const mid = walkSink(751, 700, CUES.WALK + 60)
      expect(mid).toBeGreaterThan(70)
      expect(mid).toBeLessThanOrEqual(WALK_BED.most)
      let last = 0
      for (let x = 670; x <= 751; x += 1) {
        const now = walkSink(x, 700, CUES.WALK + 60)
        expect(now).toBeGreaterThanOrEqual(last)
        expect(now - last).toBeLessThan(4)
        last = now
      }
      for (let x = 751; x <= 825; x += 1) {
        const now = walkSink(x, 700, CUES.WALK + 60)
        expect(now).toBeLessThanOrEqual(last + 1e-9)
        last = now
      }
      expect(last).toBe(0)
    } finally {
      setWalkBed(null)
    }
    const text = fs.readFileSync('src/boss/finish/acting.ts', 'utf8')
    expect(text).toContain('pose.ground = 0 - walkSink(w.x, w.y, filmFrameNow(), dir)')
    expect(text).toContain('...at(pose, feet.x, feet.y, pose.ground)')
  })

  it('keeps the flame low in round two: tongues on the lens side at the ankle, a light on the floor and not a disc, gone while he is off the floor', () => {
    const acting = fs.readFileSync('src/boss/finish/acting.ts', 'utf8')
    expect(acting).toContain('...(fought.flame ? { flame: { ...fought.flame, low: 1 } } : {})')
    const flame = fs.readFileSync('src/cursor/stand/flame.ts', 'utf8')
    expect(flame).toContain('h = mix(h, min(h, uShin * (0.7 + 0.6 * fract(aShape.z * 7.3))), near * uLow);')
    expect(flame).toContain('const air = low * Math.min(1, Math.max(0, Math.min(p.feet[0][1], p.feet[1][1]) / FLAME.air))')
    expect(flame).toContain('u.uLow!.value = low')
    expect(flame).toContain('const low = f.low ?? 0')
    expect(flame).toMatch(/shin: \d+, air: \d+,/)
  })

  it('stands on the film floor: the figure and the crater ride the slab under them, a jump is free, and nothing is added with no film frame', () => {
    for (const [x, y] of [[567.3, 741.8], [1374, 424], [powerFoot().x, powerFoot().y]] as [number, number][]) {
      for (const f of [CUES.POWERUP + 33, CUES.ROUND2 + 600, CUES.ARMS + 33, CUES.WALK]) {
        const high = floorHigh(x, y, f)
        expect(Math.abs(high - slabCarry(x, y, f).z)).toBeLessThan(6)
        let px = x, py = y
        for (let n = 0; n < 6; n++) {
          const a = slabCarry(px, py, f)
          px += x - a.x - 960
          py += y - 540 + a.y
        }
        const on = slabCarry(px, py, f)
        expect(Math.hypot(on.x + 960 - x, 540 - on.y - y)).toBeLessThan(0.05)
        expect(Math.abs(high - on.z)).toBeLessThan(0.2)
      }
      expect(floorHigh(x, y, 0)).toBe(0)
    }
    expect(RIDE.from).toBeGreaterThan(0)
    expect(RIDE.free).toBeGreaterThan(RIDE.from)
    const acting = fs.readFileSync('src/boss/finish/acting.ts', 'utf8')
    expect(acting).toContain('export const finishState = (i: FinishInput): FinishState => ridden(stateOf(i))')
    expect(acting).toContain('if (film === null || !s.up) return s')
    expect(acting).toContain('if (film >= CUE.ROUND2 && film < CUE.ARMS && fightPoseAt(film)) return s')
    expect(acting).toContain('const up = floor * (1 - smooth(span(sole, RIDE.from, RIDE.free)))')
    expect(acting).toContain('pose: { ...s.pose, ground: s.pose.ground + up, floor }')
    const crater = fs.readFileSync('src/boss/finish/crater.ts', 'utf8')
    expect(crater).toContain('slabMatrix(slab, frame, object.matrix).multiply(seat)')
    const flame = fs.readFileSync('src/cursor/stand/flame.ts', 'utf8')
    expect(flame).toContain('(0.9 + (p.floor ?? 0) - p.ground) / big')
    const figure = fs.readFileSync('src/cursor/stand/figure.ts', 'utf8')
    expect(figure).toContain('const gild = (k: number, wash = 1, sides = 1, veil = 0): void => {')
    expect(figure).toContain("p.flame?.wash ?? 1, p.flame?.sides ?? 1, p.flame?.veil ?? 0)")
    expect(figure).toContain('v.twin.visible = veil > 0.004')
  })

  it('holds the approved side-on charge for the film only: a wide lunge with the bent leg under the cup, both arms out from the back edge, smaller gloves and a ball one glove wide', () => {
    const F = FILM_CHARGE
    expect(F.on).toBe(1)
    expect(F.glove).toBe(0.7)
    expect(F.feet[1] - F.feet[0]).toBeGreaterThan(70)
    expect(F.feet[0]).toBeGreaterThan(F.cup[0])
    expect(F.cup[0]).toBeLessThan(F.hip[0] - 30)
    expect(F.hip[0]).toBeLessThan(0)
    expect(F.lean[0]).toBeGreaterThan(0.1)
    for (const r of F.roots) expect(r[0]).toBeLessThan(STAND.shoulders[0][0])
    expect(F.roots[1][1] - F.roots[0][1]).toBeGreaterThan(8)
    expect(F.ball[1]).toBeGreaterThan(F.ball[0])
    expect(F.cage).toBeGreaterThan(9)
    const acting = fs.readFileSync('src/boss/finish/acting.ts', 'utf8')
    expect(acting).toContain('const filmed = FILM_CHARGE.on > 0 && filmFrameNow() !== null')
    expect(acting).toContain('cup.hip = [cup.hip[0], cup.hip[1] - 8 * sunk]')
    expect(acting).toContain('cup.feet = [[cup.feet[0][0] - 7 * sunk, 0], [cup.feet[1][0] + 6 * sunk, 0]]')
    expect(acting).toContain('if (filmed) {')
    expect(acting).toContain('hands: [held, held], gape: F.gape, bear: F.bear }')
    expect(acting).toContain('if (m.charge !== undefined && t >= m.charge && FILM_CHARGE.on > 0 && filmFrameNow() !== null) {')
    expect(acting).toContain('pose = { ...pose, glove: 1 - (1 - FILM_CHARGE.glove) * cupped, behind: cupped, roots: FILM_CHARGE.roots }')
    expect(acting.split('...(filmed ? { cage: FILM_CHARGE.cage } : {})').length).toBe(3)
    const figure = fs.readFileSync('src/cursor/stand/figure.ts', 'utf8')
    expect(figure).toContain('const k = p.roots ? Math.min(1, Math.max(0, p.behind ?? 0)) : 0')
    expect(figure).toContain('arms.glove = (1 + (STAND.glove - 1) * Math.min(1, p.legs)) * (p.glove ?? 1)')
    expect(figure).toContain('arms.behind = p.behind ?? 0')
    const arms = fs.readFileSync('src/cursor/act/arms.ts', 'utf8')
    expect(arms).toContain('if (hid > 0) {')
    expect(arms).toContain('this.cross = across * (1 - grip * (1 - behind))')
    expect(arms).toContain('Math.min(1, Math.max(0, arms.behind ?? 0))')
  })

  it('leaves the white middle of the ball as it was wherever no cage is handed over: one line of the ball, and the site never sets it', () => {
    const fx = fs.readFileSync('src/boss/finish/fx.ts', 'utf8')
    const line = fx.split('\n').find((l) => l.includes('u.uCore!.value ='))!
    expect(line.trim()).toBe('u.uCore!.value = Math.min(b.cage ? 1 : 0.07 + 0.55 * g, ((b.cage ?? CAGE) * big * 2) / (u.uSize!.value as number))')
    expect(fx).toContain('const CAGE = 9\n')
    expect(fx.split('b.cage').length - 1).toBe(2)
    const now = new Function('b', 'g', 'big', 'size', 'CAGE', `return ${line.trim().slice('u.uCore!.value = '.length).replace('(u.uSize!.value as number)', 'size')}`) as (b: { cage?: number }, g: number, big: number, size: number, CAGE: number) => number
    for (const g of [0, 0.3, 1]) {
      for (const big of [1, 1.5]) {
        for (const size of [20, 120, 260, 900]) {
          expect(now({}, g, big, size, 9)).toBe(Math.min(0.07 + 0.55 * g, (9 * big * 2) / size))
          expect(now({ cage: 14 }, g, big, size, 9)).toBe(Math.min(1, (14 * big * 2) / size))
        }
      }
    }
  })
})
