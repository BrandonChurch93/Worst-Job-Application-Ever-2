import { describe, expect, it } from 'vitest'
import { PART, SEEN_SMALL, STRIKE } from '../src/scenes/fight/kit/beams'
import { BLAST, BOLT, FOOT, DECK, GLOW, HEAVY, LATE, LATE_ID, SIDE, STREAK, lightsOfLate, type Clock, type Who } from '../src/scenes/fight/kit/lights35'

// A clock that counts as the 53-bar clock counts (a bar of 114.3 frames from bar 5, a beat of a quarter of it, '+' half a beat on); the
// cell that calls the function hands in the true one.
const at = (place: string): number => {
  const half = place.endsWith('+'), [bar, beat] = (half ? place.slice(0, -1) : place).split('.').map(Number)
  return Math.round((bar! - 5) * 114.3 + (beat! - 1 + (half ? 0.5 : 0)) * 28.575)
}
const clock: Clock = { at, fps: 60 }
// Where the numbers lie in the shape's list (the kit's own layout).
const ITS = 9, MID = 18, WHITE_AT = 30, SPARKS = 48, HID = 55, LAMPS = 62, SHEATH_ITS = 73, LENGTH = 78
type Got = { id: string; part: string; v: number[] }
const all = (n: number, who: Who = {}): Got[] => lightsOfLate(n, clock, who, true) as Got[]
const one = (n: number, who: Who, id: string): number[] | undefined => all(n, who).find((s) => s.id === id)?.v
const MOUTH = { x: 1160, y: 590, z: 91 }

describe('the light of bars 35 to 41 (the finish helper)', () => {
  it('is off as it stands and gives nothing on any frame, whatever is handed in', () => {
    expect(LATE.on).toBe(false)
    const who: Who = { heavy: [{ x: 900, y: 600, z: 200, u: 0.5, heading: Math.PI }], landed: [{ frame: at('36.4'), x: 700, y: 650, z: 0 }], bolt: { ...MOUTH, toX: 800, toY: 700, toZ: 60 }, sides: [{ x: 1160, y: 562, z: 91, toX: 1195, toY: 540, toZ: 0 }], deck: { x: 656, y: 704, z: 123 }, plate: { x: 1217, y: 773, z: 120 }, beam: { x: 900, y: 800 } }
    for (let n = 0; n <= 5600; n++) expect(lightsOfLate(n, clock, who)).toEqual([])
  })
  it('switched on with nothing handed in draws nothing on any frame of bars 35 to 41: no place is guessed', () => {
    expect([at('13.1'), at('17.1'), at('46.1'), at('49.2')]).toEqual([914, 1372, 4686, 5058])
    for (let n = at('35.1') - 20; n < at('42.1') + 20; n++) expect(all(n)).toEqual([])
  })
  it('draws each heavy shot in flight as a short streak of the band along its own line of flight, round head in front, lamp out, six at most', () => {
    const heavy = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ x: 900 - 40 * i, y: 600 + 10 * i, z: 150 + i, u: i === 2 ? 1 : 0.3, heading: Math.PI, climb: i === 3 ? -0.75 : 0 }))
    const got = all(at('36.3') + 5, { heavy })
    expect(got.map((s) => s.id)).toEqual([0, 1, 3, 4, 5].map((i) => LATE_ID.shot + i))
    expect(got.length).toBeLessThanOrEqual(HEAVY.most)
    for (const s of got) { expect(s.part).toBe(PART); expect(s.v[LAMPS]).toBe(0); expect(s.v[WHITE_AT]).toBe(0); expect(s.v[ITS]).toBe(1); expect(s.v[SHEATH_ITS]).toBe(1); expect(s.v[SHEATH_ITS + 4]).toBe(HEAVY.core); expect(s.v.length).toBe(LENGTH) }
    // Flying level toward the low end of x: the tail lies `long` behind the front on the page, the front and the head at the shot's place.
    const level = got[1]!.v
    expect(level[ITS + 1]).toBeCloseTo(860 + HEAVY.long, 6)
    expect(level[ITS + 2]).toBeCloseTo(610, 6)
    expect(level[ITS + 3]).toBeCloseTo(151, 6)
    expect(level.slice(ITS + 4, ITS + 6)).toEqual([860, 610])
    expect(level[ITS + 8]).toBe(151)
    expect(level.slice(MID, MID + 6)).toEqual([1, 860, 610, 151, HEAVY.head, 1])
    // Falling: the tail stands higher than the front, and the streak is as long in the room as the level one.
    const falling = got[2]!.v
    expect(falling[ITS + 3]!).toBeGreaterThan(falling[ITS + 8]!)
    expect(Math.hypot(falling[ITS + 1]! - falling[ITS + 4]!, falling[ITS + 2]! - falling[ITS + 5]!, falling[ITS + 3]! - falling[ITS + 8]!)).toBeCloseTo(HEAVY.long, 6)
    // Just out of the mouth the streak is short, so no tail stands behind the mouth; it is whole after the first of the flight.
    const long = (u: number): number => { const v = one(at('36.3'), { heavy: [{ x: 1100, y: 600, z: 91, u, heading: Math.PI }] }, LATE_ID.shot + 0)!; return v[ITS + 1]! - v[ITS + 4]! }
    expect(long(0)).toBeCloseTo(HEAVY.long * HEAVY.least, 6)
    expect(long(HEAVY.grow)).toBeCloseTo(HEAVY.long, 6)
    expect(long(0.9)).toBeCloseTo(HEAVY.long, 6)
    // No heading handed in: the line of flight is not guessed, nothing is drawn.
    expect(all(at('36.3') + 5, { heavy: [{ x: 900, y: 600, z: 150, u: 0.3 }] })).toEqual([])
    // The colour of its light is a figure, off: handed in, the list carries it; the side shots and the bolt are as they were.
    const dressed = lightsOfLate(at('36.3') + 5, clock, { heavy }, true, null, true, { heavy: [1, 0.6, 0.3] }) as Got[]
    expect(dressed[0]!.v.slice(LENGTH + 1, LENGTH + 4)).toEqual([1, 0.6, 0.3])
    expect(HEAVY.tint).toBeNull()
    // The head is one figure each: at nought the band is bare (no ball in the list), and the figure is put back.
    const heads = [HEAVY.head, BOLT.head]
    HEAVY.head = 0; BOLT.head = 0
    const bare = all(at('36.3') + 5, { heavy, bolt: { ...MOUTH, toX: 800, toY: 700, toZ: 60 } })
    HEAVY.head = heads[0]!; BOLT.head = heads[1]!
    expect(bare.length).toBe(6)
    for (const s of bare) { expect(s.v[MID]).toBe(0); expect(s.v[ITS]).toBe(1) }
    expect(all(at('36.3') + 5, { heavy })[0]!.v[MID]).toBe(1)
    expect(SIDE.tint).toBeNull()
  })
  it('draws a shot whose climb is without end on a line straight up or straight down, every number finite; a climb that is no number is not drawn', () => {
    const n = at('36.3') + 5, shot = { x: 900, y: 600, z: 300, u: 0.5, heading: 1 }
    const up = one(n, { heavy: [{ ...shot, climb: Infinity }] }, LATE_ID.shot + 0)!, down = one(n, { heavy: [{ ...shot, climb: -Infinity }] }, LATE_ID.shot + 0)!
    for (const v of [up, down]) { expect(v.every((x) => Number.isFinite(x))).toBe(true); expect(v.slice(ITS + 1, ITS + 3)).toEqual([900, 600]); expect(v.slice(ITS + 4, ITS + 6)).toEqual([900, 600]); expect(v[ITS + 8]).toBe(300) }
    // Rising, the tail stands under the front; falling, over it; the band as long as any other.
    expect(up[ITS + 3]).toBeCloseTo(300 - HEAVY.long, 6)
    expect(down[ITS + 3]).toBeCloseTo(300 + HEAVY.long, 6)
    expect(all(n, { heavy: [{ ...shot, climb: NaN }] })).toEqual([])
    // A steep climb that has an end is drawn as it always was.
    const steep = one(n, { heavy: [{ ...shot, climb: 93.2 }] }, LATE_ID.shot + 0)!
    expect(steep.every((x) => Number.isFinite(x))).toBe(true)
    expect(Math.hypot(steep[ITS + 1]! - steep[ITS + 4]!, steep[ITS + 2]! - steep[ITS + 5]!, steep[ITS + 3]! - steep[ITS + 8]!)).toBeCloseTo(HEAVY.long, 6)
  })
  it('keeps the band by speed off as it stands: off, a speed handed in changes nothing; on, the band is two and a half frames of travel long and never longer than before', () => {
    expect(STREAK.on).toBe(false)
    expect(STREAK.frames).toBe(2.5)
    const n = at('36.3') + 5
    const fly = (speed: number | undefined, u = 0.5, climb = -0.557): Who => ({ heavy: [{ x: 900, y: 600, z: 200, u, heading: 0.4, climb, ...(speed === undefined ? {} : { speed }) }] })
    const by = (who: Who): number[] => (lightsOfLate(n, clock, who, true, BOLT.tint, BLAST.lamp, undefined, true) as Got[])[0]!.v
    const long = (v: number[]): number => Math.hypot(v[ITS + 1]! - v[ITS + 4]!, v[ITS + 2]! - v[ITS + 5]!, v[ITS + 3]! - v[ITS + 8]!)
    // OFF: whatever the speed, the list is the list of a shot with no speed, number for number.
    for (const speed of [0, 0.2, 4.6, 6.9, 18.5, 25.6, 45, 400, NaN, Infinity]) for (const u of [0, 0.05, 0.12, 0.5, 0.99]) expect(all(n, fly(speed, u))).toEqual(all(n, fly(undefined, u)))
    // ON: two and a half frames of travel, up to the band's own length; the front, the head and all else as before.
    expect(long(by(fly(4.6)))).toBeCloseTo(11.5, 6)
    expect(long(by(fly(18.5)))).toBeCloseTo(46.25, 6)
    expect(long(by(fly(25.6)))).toBeCloseTo(HEAVY.long, 6)
    expect(long(by(fly(45)))).toBeCloseTo(HEAVY.long, 6)
    for (const speed of [0.5, 4.6, 18.5, 45, 400]) for (const u of [0, 0.05, 0.12, 0.5, 0.99]) {
      const on = by(fly(speed, u)), off = all(n, fly(speed, u))[0]!.v
      expect(long(on)).toBeLessThanOrEqual(long(off) + 1e-9)
      expect(on.slice(ITS + 4)).toEqual(off.slice(ITS + 4))
      expect(on.slice(0, ITS + 1)).toEqual(off.slice(0, ITS + 1))
      // The tail lies on the same line behind the front.
      const k = long(on) / long(off)
      for (const [a, b] of [[ITS + 1, ITS + 4], [ITS + 2, ITS + 5], [ITS + 3, ITS + 8]] as const) expect(on[a]! - on[b]!).toBeCloseTo((off[a]! - off[b]!) * k, 6)
    }
    // Just out of the mouth the band is no longer than it is there today, however fast the shot.
    expect(long(by(fly(45, 0)))).toBeCloseTo(HEAVY.long * HEAVY.least, 6)
    // No speed handed in, or one that is no number: the band's own length.
    for (const speed of [undefined, NaN, Infinity]) expect(by(fly(speed))).toEqual(all(n, fly(undefined))[0]!.v)
    // Under one pixel of band the head flies alone; with no head either, nothing is drawn.
    const still = by(fly(0.2))
    expect(still[ITS]).toBe(0)
    expect(still[SHEATH_ITS]).toBe(0)
    expect(still.slice(MID, MID + 6)).toEqual([1, 900, 600, 200, HEAVY.head, 1])
    expect(still.every((x) => Number.isFinite(x))).toBe(true)
    const head = HEAVY.head
    HEAVY.head = 0
    const none = lightsOfLate(n, clock, fly(0.2), true, BOLT.tint, BLAST.lamp, undefined, true)
    HEAVY.head = head
    expect(none).toEqual([])
  })
  it('lays his hand blast\'s own landing where a heavy shot lands, sparks thrown back the way it came, and with no lamp where it lands on him', () => {
    const a = at('36.4')
    const who: Who = { landed: [{ frame: a, x: 700, y: 650, z: 0, from: { x: 1100, y: 650 } }, null, { frame: a + 3, x: 640, y: 600, z: 40, him: true }] }
    expect(all(a - 1, who)).toEqual([])
    const first = one(a, who, LATE_ID.land + 0)!
    expect(first.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 700, 650, 0])
    expect(first.length).toBe(LENGTH)
    expect(first[SPARKS]).toBe(1)
    expect(first[SPARKS + 6]).toBeCloseTo(0, 6)
    expect(one(a + 4, who, LATE_ID.land + 0)![WHITE_AT + 4]!).toBeGreaterThan(first[WHITE_AT + 4]!)
    expect(one(a + 2, who, LATE_ID.land + 2)).toBeUndefined()
    const onHim = one(a + 3, who, LATE_ID.land + 2)!
    expect(onHim.length).toBe(LENGTH + 1)
    expect(onHim[LENGTH]).toBe(1)
    // Both alight together, each under its own name; both gone in the end.
    expect(all(a + 5, who).map((s) => s.id)).toEqual([LATE_ID.land + 0, LATE_ID.land + 2])
    expect(all(a + 60, who)).toEqual([])
  })
  it('dresses the bolt as the band with a round head, flaring on the landing, with the light of a blow at his back and no lamp anywhere', () => {
    const a = at(BOLT.on)
    const fly = (k: number): Who => ({ bolt: { ...MOUTH, toX: mix(MOUTH.x, 800, k), toY: mix(MOUTH.y, 700, k), toZ: mix(MOUTH.z, 60, k) } })
    const before = one(a - 3, fly(0.4), LATE_ID.bolt)!
    expect(before.slice(ITS, ITS + 6)).toEqual([1, 1160, 590, 91, mix(1160, 800, 0.4), mix(590, 700, 0.4)])
    expect(before[SHEATH_ITS]).toBe(1)
    expect(before[SHEATH_ITS + 4]).toBe(BOLT.core)
    expect(before[LAMPS]).toBe(0)
    // The head: the kit's ball at the bar's front.
    expect(before.slice(MID, MID + 5)).toEqual([1, mix(1160, 800, 0.4), mix(590, 700, 0.4), mix(91, 60, 0.4), BOLT.head])
    // The beams' own colour as it stands: the list carries no colour.
    expect(before.length).toBe(LENGTH)
    // Before the landing no flash; on it and the next frame the white at his back, with no lamp; sparks after.
    expect(all(a - 1, fly(0.9)).map((s) => s.id)).toEqual([LATE_ID.bolt])
    const hit = one(a, fly(1), LATE_ID.struck + 0)!
    expect(hit.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 800, 700, 60])
    expect(hit[LENGTH]).toBe(1)
    expect(one(a + 1, fly(1), LATE_ID.struck + 0)![WHITE_AT]).toBe(1)
    // Small on the frame of contact, whole on the next: what strikes him is seen.
    expect(hit[WHITE_AT + 4]).toBe(SEEN_SMALL[0])
    expect(one(a + 1, fly(1), LATE_ID.struck + 0)![WHITE_AT + 4]).toBe(SEEN_SMALL[1])
    expect(one(a + 2, fly(1), LATE_ID.struck + 0)![WHITE_AT]).toBe(0)
    expect(one(a + STRIKE.sparks.frames - 1, fly(1), LATE_ID.struck + 0)![SPARKS]).toBe(1)
    expect(one(a + STRIKE.sparks.frames, fly(1), LATE_ID.struck + 0)).toBeUndefined()
    // His back, where the cell says it is.
    expect(one(a, { ...fly(1), back: { x: 790, y: 705, z: 55 } }, LATE_ID.struck + 0)!.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 790, 705, 55])
    // The flare: thicker two frames after the landing than before it, and back again later.
    const core = (n: number): number => one(n, fly(1), LATE_ID.bolt)![SHEATH_ITS + 4]!
    expect(core(a + 2)).toBeCloseTo(BOLT.core * (1 + BOLT.wide), 6)
    expect(core(a + 30)).toBe(BOLT.core)
    // No bolt handed in: nothing, not even on the landing.
    expect(all(a, { back: { x: 790, y: 705, z: 55 } })).toEqual([])
    // A colour, where one is given, rides past the list's end as the kit has it.
    const tinted = (lightsOfLate(a - 3, clock, fly(0.4), true, [1, 0.42, 0.1]) as Got[])[0]!.v
    expect(tinted.slice(LENGTH + 1)).toEqual([1, 0.42, 0.1])
  })
  it('draws the two side shots from 38.4 as thin bands to the floor with sparks where they strike, thrown back toward the mouth', () => {
    const a = at(SIDE.on)
    const sides = [{ x: 1160, y: 562, z: 91, toX: 1195, toY: 540, toZ: 0 }, { x: 1160, y: 618, z: 91, toX: 1181, toY: 640, toZ: 0 }, { x: 1, y: 1, z: 1, toX: 2, toY: 2, toZ: 0 }]
    expect(all(a - 1, { sides })).toEqual([])
    const got = all(a + 4, { sides })
    expect(got.map((s) => s.id)).toEqual([LATE_ID.side + 0, LATE_ID.side + 1])
    const up = got[0]!.v
    expect(up.slice(ITS, ITS + 6)).toEqual([1, 1160, 562, 91, 1195, 540])
    expect(up[SHEATH_ITS + 4]).toBe(SIDE.core)
    expect(up.slice(SPARKS, SPARKS + 4)).toEqual([1, 1195, 540, 0])
    expect(up[SPARKS + 6]).toBeCloseTo(Math.atan2(562 - 540, 1160 - 1195), 6)
    expect(up[WHITE_AT]).toBe(0)
    expect(all(a + 4, { sides: [null, sides[1]] }).map((s) => s.id)).toEqual([LATE_ID.side + 1])
  })
  it('lays no light on the deck under his feet on 36.1, whatever is handed in as the deck', () => {
    expect(DECK.lit).toBe(false)
    const a = at(DECK.on), who = { deck: { x: 656, y: 704, z: 123 } }
    for (let n = a - 30; n < a + 60; n++) expect(all(n, who)).toEqual([])
    for (let n = at('35.1') - 20; n < at('42.1') + 20; n++) expect(one(n, { ...who, pose: { eye: [0, -300, 900], target: [0, 0, 0], fov: 30 } }, LATE_ID.deck)).toBeUndefined()
  })
  it('lays his blast of 40.4 on the plate as his hand blast\'s own landing; its lamp is one figure', () => {
    const a = at(BLAST.on), who = { plate: { x: 1217, y: 773, z: 120 }, he: { x: 1150, y: 800 } }
    expect(all(a - 1, who)).toEqual([])
    const v = one(a, who, LATE_ID.blast)!
    expect(v.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 1217, 773, 120])
    expect(v.length).toBe(LENGTH)
    expect(BLAST.lamp).toBe(true)
    expect((lightsOfLate(a, clock, who, true, null, false) as Got[])[0]!.v).toEqual([...v, 1])
    // The clock's stop: asked the same frame again, it says the same.
    expect(one(a, who, LATE_ID.blast)).toEqual(v)
    expect(all(a + 40, who)).toEqual([])
  })
  it('lights pillar 3\'s foot from ten frames before it gives: first on the beam\'s side, then on its middle, growing; gone as it gives', () => {
    const gives = at(FOOT.from) + FOOT.after, who = { beam: { x: 963, y: 925 } }
    expect(all(gives - FOOT.before - 1, who)).toEqual([])
    const first = one(gives - FOOT.before, who, LATE_ID.foot)!
    // The beam comes from the right: the light begins 20 to the right of the foot's middle, low over the floor, hidden by what stands before it.
    expect(first.slice(WHITE_AT, WHITE_AT + 6)).toEqual([1, 563 + FOOT.off, 925, FOOT.z, FOOT.r[0], FOOT.alpha[0]])
    expect(first[HID]).toBe(1)
    expect(first.length).toBe(LENGTH)
    for (let n = gives - FOOT.before; n < gives - 1; n++) {
      const a = one(n, who, LATE_ID.foot)!, b = one(n + 1, who, LATE_ID.foot)!
      expect(b[WHITE_AT + 4]!).toBeGreaterThan(a[WHITE_AT + 4]!)
      expect(b[WHITE_AT + 1]!).toBeLessThan(a[WHITE_AT + 1]!)
    }
    expect(one(gives, who, LATE_ID.foot)![WHITE_AT + 1]).toBe(563)
    expect(one(gives, who, LATE_ID.foot)![WHITE_AT + 4]!).toBeLessThan(FOOT.r[1])
    expect(all(gives + FOOT.gone, who)).toEqual([])
    // The owner's own frame and place, where they are handed in.
    const own = { beam: { x: 963, y: 925 }, foot: { x: 570, y: 930, z: 2 }, gives: gives + 7 }
    expect(all(gives - FOOT.before + 6, own)).toEqual([])
    expect(one(gives + 7, own, LATE_ID.foot)!.slice(WHITE_AT + 1, WHITE_AT + 4)).toEqual([570, 930, 2 + FOOT.z])
    // No beam said: no light of a beam.
    for (let n = gives - 20; n < gives + 10; n++) expect(all(n)).toEqual([])
  })
  it('lights his straight left of 37.3 and the swipe of 41.4 where their places are handed in, small on the frame of contact, and nowhere else', () => {
    const a = at('37.3'), b = at('41.4')
    const who: Who = { at: { '37.3': { x: 646, y: 722, z: 230 }, '41.4': { x: 1115, y: 895, z: 172, from: { x: 1880, y: 1273 } } } }
    expect(all(a - 1, who)).toEqual([])
    const fist = one(a, who, LATE_ID.blow + 0)!
    expect(fist.slice(WHITE_AT, WHITE_AT + 5)).toEqual([1, 646, 722, 230, SEEN_SMALL[0]])
    expect(one(a + 1, who, LATE_ID.blow + 0)![WHITE_AT + 4]).toBe(SEEN_SMALL[1])
    expect(one(a + 2, who, LATE_ID.blow + 0)![WHITE_AT]).toBe(0)
    // On the machine: the lamp stands (the list carries no flag); his fist travels along the page's width, to the right.
    expect(fist.length).toBe(LENGTH)
    expect(fist[SPARKS + 6]).toBeCloseTo(0, 6)
    expect(all(a + STRIKE.sparks.frames, who)).toEqual([])
    // On him: no lamp; the sparks fly on the way the foot travels, up the page and to the left.
    const swipe = one(b, who, LATE_ID.blow + 0)!
    expect(swipe.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 1115, 895, 172])
    expect(swipe[LENGTH]).toBe(1)
    expect(Math.cos(swipe[SPARKS + 6]!)).toBeLessThan(0)
    expect(Math.sin(swipe[SPARKS + 6]!)).toBeLessThan(0)
    // No place handed in: nothing.
    expect(all(a)).toEqual([])
    expect(all(b)).toEqual([])
  })
  it('draws the light between his cupped hands as strong as it is handed in, and nothing where the strength is nought or no place is given', () => {
    const palms = { x: 1217.7, y: 773.1, z: 199.9 }, n = at('40.3')
    const SPARK = 36
    expect(all(n, { palms })).toEqual([])
    expect(all(n, { palms, glow: 0 })).toEqual([])
    expect(all(n, { glow: 1 })).toEqual([])
    const faint = one(n, { palms, glow: 0.01 }, LATE_ID.glow)!, whole = one(n, { palms, glow: 1 }, LATE_ID.glow)!
    expect(whole.slice(SPARK, SPARK + 6)).toEqual([1, 1217.7, 773.1, 199.9, GLOW.r[1], GLOW.k[1]])
    expect(faint[SPARK + 4]!).toBeLessThan(GLOW.r[0] + 1)
    expect(one(n, { palms, glow: 0.5 }, LATE_ID.glow)![SPARK + 4]).toBeCloseTo((GLOW.r[0] + GLOW.r[1]) / 2, 6)
    expect(one(n, { palms, glow: 7 }, LATE_ID.glow)).toEqual(whole)
    expect(whole[WHITE_AT]).toBe(0)
  })
  it('is a plain function of the frame: asked twice, in any order, it says the same; every shape of a frame has its own name; every number is finite', () => {
    const who = (n: number): Who => ({
      heavy: [0, 1, 2, 3, 4, 5].map((i) => ({ x: 1100 - 5 * (n % 60), y: 600 + 8 * i, z: 100 + i, u: Math.min(1, Math.max(0, (n - at('36.3') - 6 * i) / 20)), heading: Math.PI, climb: -0.2 })),
      landed: [0, 1, 2, 3, 4, 5].map((i) => ({ frame: at('36.3') + 20 + 6 * i, x: 700 + 9 * i, y: 640, z: 0, him: i === 3 })),
      bolt: n >= at('39.2') && n < at('39.3+') ? { ...MOUTH, toX: 800, toY: 700, toZ: 60 } : null,
      sides: n >= at('38.4') && n < at('39.2') ? [{ x: 1160, y: 562, z: 91, toX: 1195 + n % 50, toY: 540, toZ: 0 }, { x: 1160, y: 618, z: 91, toX: 1181 + n % 50, toY: 640, toZ: 0 }] : [],
      deck: { x: 656, y: 704, z: 123 }, plate: { x: 1217, y: 773, z: 120 }, beam: { x: 963, y: 925 }, pose: { eye: [0, -300, 900], target: [0, 0, 0], fov: 30 }
    })
    const frames: number[] = []
    for (let n = at('35.1') - 2; n < at('42.1'); n++) frames.push(n)
    const once = frames.map((n) => all(n, who(n)))
    const back = [...frames].reverse().map((n) => all(n, who(n))).reverse()
    expect(back).toEqual(once)
    let most = 0
    for (const shapes of once) {
      most = Math.max(most, shapes.length)
      expect(new Set(shapes.map((s) => s.id)).size).toBe(shapes.length)
      for (const s of shapes) { expect(s.part).toBe(PART); expect(s.id).not.toBe(PART); expect(s.id).not.toBe(LATE_ID.deck); for (const x of s.v) expect(Number.isFinite(x)).toBe(true) }
    }
    console.info(`WORKED OUT (plan53, the test's clock): the volley from ${at('36.3')}, the foot lit from ${at(FOOT.from) + FOOT.after - FOOT.before} and the pillar gives ${at(FOOT.from) + FOOT.after}, the side shots from ${at(SIDE.on)}, the bolt lands ${at(BOLT.on)}, the blast ${at(BLAST.on)}; most shapes on one frame ${most}`)
  })
})
function mix(a: number, b: number, k: number): number { return a + (b - a) * k }
