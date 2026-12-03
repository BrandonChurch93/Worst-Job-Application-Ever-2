import fs from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { config, stepHz } from '../src/config'
import { PANES, PILLARS } from '../src/arena/layout'
import { CursorBody } from '../src/cursor/body'
import { actOf, at, caught, CAP, CENTRE, directed, filmed, firstThrow, FLATTENED, hurlOf, lostPlaces, lyingHigh, lyingSpin, lyingTip, moodAt, PLACES, restAfter, thirdEnds, thirdThrow, woundsOf, type Marks } from '../src/cursor/act/pain'
import { sweepAngleAt } from '../src/boss/film/breaks'
import { arrowAt } from '../src/boss/film/path'
import { craterDeep, craterOpen, craterSink, POWER_AURA, POWER_BURST, POWER_CRATER, POWER_PULSES } from '../src/cursor/act/aura'
import { FILM_CHARGE, floorHigh, powerFoot, powerHigh, RIDE, SCALE } from '../src/boss/finish/acting'
import { slabCarry } from '../src/arena/lava/slabs'
import { setWalkBed, walkSink, WALK_BED } from '../src/boss/finish/bed'
import { POSES, STAND, feetFor, mixPose, type StandPose } from '../src/cursor/stand/rig'
import { ORB } from '../src/cursor/stand/orb'
import { edgeLight, LIMB_LIGHT } from '../src/cursor/stand/edge'
import { CUE as CUES, SAID, SCENE } from '../src/boss/film/cues'
import { lookOf } from '../src/cursor/look'
import { FIGHT, fightContacts, fightPoseAt } from '../src/boss/fight/choreo'
import { filmLens } from '../src/boss/film/shots'
import { CAMERA } from '../src/boss/tune'
import { STREAK, STREAK_SPANS, calmOf, middleOf, smearOf, streakOn, streakPoints } from '../src/cursor/stand/streak'
import { UNIT } from '../src/cursor/contract'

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
    expect(two.hits).toBeCloseTo(2, 6)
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

  it('holds the approved figure\'s charge for the film only: a lunge, the cup off the back edge, one hand over the ball and one under it', () => {
    const acting = fs.readFileSync('src/boss/finish/acting.ts', 'utf8')
    expect(acting).toContain('const filmed = FILM_CHARGE.on > 0 && filmFrameNow() !== null')
    expect(acting).toContain('    cup.hip = [cup.hip[0], cup.hip[1] - 8 * sunk]\n')
    expect(acting).toContain('    cup.feet = [[cup.feet[0][0] - 7 * sunk, 0], [cup.feet[1][0] + 6 * sunk, 0]]\n')
    expect(acting).toContain('if (m.charge !== undefined && t >= m.charge && FILM_CHARGE.on > 0 && filmFrameNow() !== null) {')
    expect(FILM_CHARGE.on).toBe(1)
    expect(FILM_CHARGE.glove).toBe(0.6)
    expect(FILM_CHARGE.slim).toBeLessThan(1)
    expect(acting).toContain('glove: 1 - (1 - F.glove) * cupped, slim: 1 - (1 - F.slim) * cupped, ')
    expect(FILM_CHARGE.feet[1] - FILM_CHARGE.feet[0]).toBeGreaterThan(60)
    expect(FILM_CHARGE.cup[0]).toBeLessThan(FILM_CHARGE.feet[0])
    expect(FILM_CHARGE.apart).toBe(0)
    expect(FILM_CHARGE.bend[0][1]).toBeGreaterThan(0)
    expect(FILM_CHARGE.bend[1][1]).toBeLessThan(0)
    for (const p of Object.values(POSES)) for (const k of ['glove', 'slim', 'behind', 'roots', 'apart', 'orb'] as const) expect(p[k]).toBeUndefined()
    const mixed = mixPose(POSES.charge0, POSES.fire, 0.5)
    expect(mixed.apart).toBeUndefined()
    expect(mixed.orb).toBeUndefined()
    expect(mixPose(POSES.charge0, { ...POSES.charge0, apart: 12 }, 0.5).apart).toBe(6)
    const arms = fs.readFileSync('src/cursor/act/arms.ts', 'utf8')
    expect(arms).toContain("bend: readonly [number, number] | null = null, behind = 0, slim = 1, cup: Arms['cup'] = null, fist = 0): number {")
    expect(arms).toContain('this.cross = across * (1 - grip * (1 - behind))')
    expect(arms).toContain('if (behind > 0) {')
  })

  it('draws the film\'s held ball with the figure and leaves the ball of the site as it was', () => {
    const acting = fs.readFileSync('src/boss/finish/acting.ts', 'utf8')
    expect(acting).toContain('const site = sc * CHARGE.ball * (CHARGE.least + (1 - CHARGE.least) * share) * grown * pulse\n')
    expect(acting).toContain('const size = filmed ? FILM_CHARGE.least + (site - FILM_CHARGE.least) * (fired >= 0 ? smooth(fired / lead) : 0) : site\n')
    expect(acting).toContain('glow: clamp01(((filmed ? FILM_CHARGE.glow[0] : 0.35) + (filmed ? FILM_CHARGE.glow[1] - FILM_CHARGE.glow[0] : 0.65) * share) * grown) * hot }')
    expect(FILM_CHARGE.least).toBeLessThan(1)
    expect(FILM_CHARGE.orb[0]).toBeLessThan(FILM_CHARGE.orb[1])
    expect(ORB.heart[1]).toBeGreaterThan(ORB.heart[0])
    expect(ORB.rays[1]).toBeGreaterThan(ORB.rays[0])
    expect(ORB.gold[0][2]).toBeLessThan(0.5)
    expect(ORB.over).toBeGreaterThan(29)
    const orb = fs.readFileSync('src/cursor/stand/orb.ts', 'utf8')
    expect(orb).toContain('object.visible = orb !== undefined && orb.k > 0.01 && orb.r > 0.05')
    const figure = fs.readFileSync('src/cursor/stand/figure.ts', 'utf8')
    expect(figure).toContain('orb.apply(p.orb, time)')
    expect(fs.readFileSync('src/boss/finish/fx.ts', 'utf8')).not.toContain('b.cage')
  })

  it('lights the gloves and arms from the sky and from the ball in the film only, never the legs or shoes, and not at all with no film frame', () => {
    expect(edgeLight(null)).toBe(0)
    expect(edgeLight(CUES.ROUND2)).toBe(0)
    expect(edgeLight(CUES.ROUND2 - 1)).toBe(0)
    expect(edgeLight(CUES.FIRE)).toBe(0)
    expect(edgeLight(CUES.FIRE + 60)).toBe(0)
    expect(edgeLight(CUES.STAGE2)).toBe(1)
    expect(edgeLight(CUES.ARMS)).toBe(1)
    expect(edgeLight(CUES.ROUND2 + LIMB_LIGHT.sky.eases / 2)).toBeCloseTo(0.5, 6)
    const edge = fs.readFileSync('src/cursor/stand/edge.ts', 'utf8')
    expect(edge).toContain('if ( vLit * ( uLitSky + uLitBallK + uLitPlate.z ) > 0.0 ) {')
    expect(edge).toContain('sky.value = S.k * edgeLight(filmFrameNow()) * Math.min(1, Math.max(0, seen)) * (1 - ballK.value)')
    expect(LIMB_LIGHT.ball.most).toBeLessThan(1)
    expect(edge).toContain('ballK.value = held ? Math.min(1, Math.max(0, held.k)) : 0')
    expect(edge).not.toContain('diffuseColor')
    const figure = fs.readFileSync('src/cursor/stand/figure.ts', 'utf8')
    expect(figure).toContain('for (const m of [hose, shoes]) limbLight.on(m.geometry, 0)')
    expect(figure).toContain('limbLight.apply(p.arms, orb.held(), arms.shut ?? 0, [to[0]!.y, to[1]!.y])')
  })

  it('lets a pose set the way an elbow goes and bows as it always did where none does', () => {
    const arms = fs.readFileSync('src/cursor/act/arms.ts', 'utf8')
    expect(arms).toContain(': (px * axis[0] + py * axis[1]) * this.side * 0.857 + py * 0.514\n')
    expect(arms).toContain('const want = bend ? (')
    expect(arms).toContain('arms.bend?.[i] ?? null, ')
    expect(fs.readFileSync('src/cursor/stand/figure.ts', 'utf8')).toContain('arms.bend = p.bend ?? null')
    for (const p of Object.values(POSES)) expect(p.bend).toBeUndefined()
    expect(mixPose(POSES.ready, POSES.aim, 0.5).bend).toBeUndefined()
    const cocked = { ...POSES.ready, bend: [[0, 0], [-0.6, 0.8]] as const }
    expect(mixPose(POSES.ready, cocked, 0.5).bend).toEqual([[0, 0], [-0.3, 0.4]])
    expect(mixPose(cocked, POSES.ready, 1).bend).toEqual([[0, 0], [0, 0]])
  })
})

describe('the streak of light behind him on a fast move, in the film\'s fight only', () => {
  const was = (f: number): StandPose | null => { const p = fightPoseAt(f); return p ? { ...p, scale: p.scale ?? SCALE, tip: p.tip ?? CAMERA.upright } : null }
  const open = config.film.shutterDegrees / 360
  const kept = new Map<number, number>()
  const smear = (f: number): number => { if (!kept.has(f)) kept.set(f, smearOf(f, was, filmLens, open)); return kept.get(f)! }
  const ruled = (f: number): ReturnType<typeof streakPoints> => streakPoints((ago) => was(f - ago), calmOf(f, smear))
  const drawn = (f: number): ReturnType<typeof streakPoints> => (streakOn(f) ? ruled(f) : null)
  const move = (f: number): number => { const a = was(f), b = was(f - 1); if (!a || !b) return 0; const p = middleOf(a), q = middleOf(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) }
  const run = (f: number): number => { let n = 0; for (let g = f; move(g) > STREAK.floor; g--) n++; for (let g = f + 1; move(g) > STREAK.floor; g++) n++; return n }
  const frames = Array.from({ length: FIGHT.until - FIGHT.from }, (_, i) => FIGHT.from + i)
  const byRule = frames.filter((f) => ruled(f) !== null)
  const on = frames.filter((f) => drawn(f) !== null)

  it('is drawn only on the two leaps against the dark, and on every frame of them that its own rules allow', () => {
    for (const [a, b] of STREAK_SPANS) expect(on.filter((f) => f >= a && f <= b).length, `span ${a}`).toBeGreaterThanOrEqual(STREAK.run)
    for (const f of on) expect(STREAK_SPANS.some(([a, b]) => f >= a && f <= b), `frame ${f}`).toBe(true)
    for (const f of byRule) if (streakOn(f)) expect(on).toContain(f)
  })
  it('follows only a run of four fast frames or more and is gone by the second frame after he stops', () => {
    const made = (n: number) => (f: number): StandPose => ({ ...POSES.ready, scale: SCALE, x: 600 + (STREAK.floor + 10) * Math.min(n, Math.max(0, f)) })
    const of = (n: number, f: number): ReturnType<typeof streakPoints> => streakPoints((ago) => made(n)(f - ago), 1)
    for (let f = -2; f <= STREAK.run + 8; f++) expect(of(STREAK.run - 1, f), `a run too short, frame ${f}`).toBeNull()
    const long = STREAK.run + 2
    for (let f = 1; f <= long; f++) expect(of(long, f), `a run, frame ${f}`).not.toBeNull()
    for (let f = long + STREAK.clean; f <= long + 12; f++) expect(of(long, f), `after the run, frame ${f}`).toBeNull()
    for (const f of byRule) expect([0, 1].some((d) => move(f - d) > STREAK.floor && run(f - d) >= STREAK.run), `frame ${f}`).toBe(true)
  })
  it('is thin and tapers to nothing: at its head a third of his body\'s width at most', () => {
    for (const f of byRule) {
      const pts = ruled(f)!
      expect(2 * pts[0]!.wide, `frame ${f}`).toBeLessThanOrEqual((2 * STAND.pivot[0] * UNIT * SCALE) / 3 + 1e-6)
      expect(pts[pts.length - 1]!.wide).toBe(0)
      expect(pts[pts.length - 1]!.live).toBe(0)
    }
  })
  it('is not drawn where he himself smears over about 100 px of the frame, nor for the life of a streak after such a frame', () => {
    expect(calmOf(100, () => STREAK.smear[1])).toBe(0)
    expect(calmOf(100, (f) => (f === 100 - STREAK.life ? STREAK.smear[1] : 0))).toBe(0)
    expect(calmOf(100, (f) => (f === 100 - STREAK.life - 1 ? STREAK.smear[1] : 0))).toBe(1)
    expect(calmOf(100, () => STREAK.smear[0])).toBe(1)
    const run = (f: number): StandPose => ({ ...POSES.ready, scale: SCALE, x: 600 + (STREAK.floor + 10) * f })
    expect(streakPoints((ago) => run(20 - ago), 1)).not.toBeNull()
    expect(streakPoints((ago) => run(20 - ago), calmOf(100, () => STREAK.smear[1]))).toBeNull()
    for (const f of byRule) for (let j = 0; j <= STREAK.life; j++) expect(smear(f - j), `frame ${f}`).toBeLessThan(STREAK.smear[1])
  })
  it('is not drawn on a frame of a hit nor on the two frames after it', () => {
    for (const c of fightContacts()) for (let d = 0; d <= 2; d++) expect(ruled(c.frame + d), `hit ${c.frame} + ${d}`).toBeNull()
  })
})
