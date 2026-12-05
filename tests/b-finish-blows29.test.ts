import { describe, expect, it } from 'vitest'
import { BLOW_ID, CHIPS, PART, SEEN_SMALL, STRIKE } from '../src/scenes/fight/kit/beams'
import { BLAST, EVEN, EVEN_ID, EYE, GROW, KNOCK, ROWS, SHOES, lightsOfEven, type Clock, type Who } from '../src/scenes/fight/kit/blows29'

// A clock that counts as the 53-bar clock counts (a bar of 114.3 frames from bar 5, a beat of a quarter of it, '+' half a beat on); the
// cell that calls the function hands in the true one.
const at = (place: string): number => {
  const half = place.endsWith('+'), [bar, beat] = (half ? place.slice(0, -1) : place).split('.').map(Number)
  return Math.round((bar! - 5) * 114.3 + (beat! - 1 + (half ? 0.5 : 0)) * 28.575)
}
const clock: Clock = { at, fps: 60 }
// Where the numbers lie in the shape's list (the kit's own layout).
const MID = 18, WHITE_AT = 30, SPARK = 36, SPARKS = 48, LENGTH = 78
const all = (n: number, who: Who = {}): { id: string; part: string; v: number[] }[] => lightsOfEven(n, clock, who, true) as { id: string; part: string; v: number[] }[]
const FISTS = { '29.3+': { x: 770, y: 540, z: 250 }, '29.4': { x: 772, y: 536, z: 256 }, '29.4+': { x: 768, y: 542, z: 248 } }

describe('the light of the blows of bars 29 to 34 (the finish helper)', () => {
  it('is off as it stands and gives nothing on any frame', () => {
    expect(EVEN.on).toBe(false)
    for (let n = 0; n <= 5600; n++) expect(lightsOfEven(n, clock, { at: FISTS, palms: { x: 600, y: 700, z: 60 }, plate: { x: 620, y: 700, z: 60 }, shoes: { x: 500, y: 600, z: 0 } })).toEqual([])
  })
  it('counts as the clock counts, and names ten contacts, four of them on him', () => {
    expect([at('13.1'), at('17.1'), at('46.1'), at('49.2')]).toEqual([914, 1372, 4686, 5058])
    expect(ROWS.map((r) => r.on)).toEqual(['29.1', '29.3+', '29.4', '29.4+', '30.2+', '31.4+', '32.1', '32.4+', '34.2+', '34.3'])
    expect(ROWS.filter((r) => r.him).map((r) => r.on)).toEqual(['31.4+', '32.1', '32.4+', '34.2+'])
  })
  it('with nothing handed in draws only the contacts whose rows are measured, and no other frame of bars 29 to 34', () => {
    const lit = new Set<number>()
    for (let n = at('29.1') - 30; n < at('35.1') + 30; n++) if (all(n).length) lit.add(n)
    const due = new Set<number>()
    for (const on of ['29.1', '31.4+', '32.4+']) for (let t = 0; t < (ROWS.find((r) => r.on === on)!.frames ?? STRIKE.sparks.frames) + (on === '32.4+' ? 1 : 0); t++) due.add(at(on) + t)
    expect([...lit].sort((a, b) => a - b)).toEqual([...due].sort((a, b) => a - b))
  })
  it('lights a contact on its frame and the next, at its place, with sparks for their life, as a shape of its own name drawn by the beams part', () => {
    const a = at('29.1')
    expect(all(a - 1)).toEqual([])
    const first = all(a)[0]!
    expect(first.id).toBe(BLOW_ID + 0)
    expect(first.id).not.toBe(PART)
    expect(first.part).toBe(PART)
    expect(first.v.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 734, 538, 179])
    // The limb is seen: on the frame of contact the white is half its size, on the next it is whole (and weaker, as the kit has it).
    expect(first.v[WHITE_AT + 4]).toBe(STRIKE.flash.seen[0] / 2)
    expect(SEEN_SMALL).toEqual([24, 48])
    expect(all(a + 1)[0]!.v[WHITE_AT]).toBe(1)
    expect(all(a + 1)[0]!.v[WHITE_AT + 4]).toBe(STRIKE.flash.seen[0])
    expect(all(a + 1)[0]!.v[WHITE_AT + 5]!).toBeLessThan(first.v[WHITE_AT + 5]!)
    for (const row of ROWS) { const got = all(at(row.on), { at: { [row.on]: { x: 600, y: 600, z: 100 } } }).find((s) => s.v[WHITE_AT + 1] === 600)!; expect(got.v[WHITE_AT + 4]).toBeCloseTo((row.flash ?? SEEN_SMALL)[0], 9); expect((row.flash ?? SEEN_SMALL)[0]).toBeLessThan(STRIKE.flash.seen[0]) }
    expect(all(a + 2)[0]!.v[WHITE_AT]).toBe(0)
    for (let t = 0; t < STRIKE.sparks.frames; t++) expect(all(a + t)[0]!.v.slice(SPARKS, SPARKS + 4)).toEqual([1, 734, 538, 179])
    expect(all(a + STRIKE.sparks.frames)).toEqual([])
    // The uppercut comes from below, which on the page is from down it: its way is straight up the page.
    expect(first.v[SPARKS + 6]).toBeCloseTo(-Math.PI / 2, 6)
  })
  it('keeps the lamp where the machine is struck and carries none where he is', () => {
    // The kit's list is one longer, with a 1 there, where the white has no lamp.
    expect(all(at('29.1'))[0]!.v.length).toBe(LENGTH)
    for (const on of ['31.4+', '32.4+']) { const v = all(at(on))[0]!.v; expect(v.length).toBe(LENGTH + 1); expect(v[LENGTH]).toBe(1) }
    const chest = all(at('34.2+'), { at: { '34.2+': { x: 520, y: 690, z: 70 } } })[0]!.v
    expect(chest[LENGTH]).toBe(1)
    expect(all(at('34.3'), { at: { '34.3': { x: 640, y: 700, z: 110 } } }).find((s) => s.id === BLOW_ID + 0)!.v.length).toBe(LENGTH)
  })
  it('takes each place from the owners when it is handed in, and the way the blow comes from', () => {
    const v = all(at('31.4+'), { at: { '31.4+': { x: 400, y: 500, z: 77, from: { x: 300, y: 500 } } } })[0]!.v
    expect(v.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 400, 500, 77])
    expect(v[SPARKS + 6]).toBeCloseTo(0, 6)
    // The row's own place when none is handed in: the sole comes from straight above, which on the page is from up it.
    const row = all(at('32.4+'))[0]!.v
    expect(row.slice(WHITE_AT, WHITE_AT + 4)).toEqual([1, 470, 527, 89])
    expect(row[SPARKS + 6]).toBeCloseTo(Math.PI / 2, 6)
  })
  it('lights the rockets that move him at the frame and place handed in, on him without a lamp, and no rocket that is not handed in', () => {
    const a = at('31.2') + 3, b = at('31.3') - 2
    const who: Who = { knocks: [{ frame: a, x: 610, y: 400, z: 0 }, { frame: b, x: 560, y: 352, z: 0, from: { x: 700, y: 352 } }], he: { x: 560, y: 400 } }
    for (let n = at('31.1'); n < a; n++) expect(all(n, who)).toEqual([])
    const first = all(a, who)
    expect(first.length).toBe(1)
    expect(first[0]!.v.slice(WHITE_AT, WHITE_AT + 5)).toEqual([1, 610, 400, 0, SEEN_SMALL[0]])
    expect(first[0]!.v[LENGTH]).toBe(1)
    expect(all(a + 1, who)[0]!.v[WHITE_AT + 4]).toBe(SEEN_SMALL[1])
    expect(all(a + 2, who)[0]!.v[WHITE_AT]).toBe(0)
    // It travels from its burst toward him (here to the left), so its sparks leave up and down the page.
    expect(Math.abs(Math.cos(first[0]!.v[SPARKS + 6]!))).toBeCloseTo(1, 6)
    // What it throws up is chips of the floor in the floor's grey, down within 8 frames.
    expect(first[0]!.v.slice(LENGTH + 4)).toEqual([...CHIPS.grey])
    expect(KNOCK.frames).toBeLessThanOrEqual(8)
    expect(all(a + KNOCK.frames - 1, who).length).toBe(1)
    expect(all(a + KNOCK.frames, who)).toEqual([])
    const second = all(b, who)
    expect(second.length).toBe(1)
    expect(second[0]!.v.slice(WHITE_AT + 1, WHITE_AT + 4)).toEqual([560, 352, 0])
    // Nothing handed in: nothing in the volley's frames; with neither his middle nor a from, the volley's own way.
    for (let n = at('31.1'); n < at('31.4'); n++) expect(all(n)).toEqual([])
    expect(all(a, { knocks: [{ frame: a, x: 610, y: 400, z: 0 }] }).length).toBe(1)
    expect(Math.hypot(KNOCK.way[0], KNOCK.way[1])).toBeCloseTo(1, 2)
  })
  it('lights the pillar where he meets it on 32.1; the sole has one frame of white at the contact in the air, then its light lies on the floor', () => {
    const p = at('32.1'), s = at('32.4+')
    expect(all(p)).toEqual(all(p, {}))
    const who = (y: number, z: number): Who => ({ at: { '32.1': { x: 300, y: 180, z: 120 }, '32.4+': { x: 470, y, z } } })
    const hit = all(p, who(527, 89)).find((x) => x.v[WHITE_AT + 1] === 300)!
    expect(hit.v.slice(WHITE_AT, WHITE_AT + 5)).toEqual([1, 300, 180, 120, SEEN_SMALL[0]])
    expect(hit.v[LENGTH]).toBe(1)
    const row = ROWS.find((r) => r.on === '32.4+')!, floor = row.floor!, rim = row.rim!
    expect(floor).toBeLessThanOrEqual(4)
    expect(row.frames).toBeLessThanOrEqual(8)
    // The frame of contact: the white at the handed place and height, and on no later frame is any white above the floor.
    expect(all(s, who(527, 89))[0]!.v.slice(WHITE_AT, WHITE_AT + 5)).toEqual([1, 470, 527, 89, SEEN_SMALL[0]])
    for (let t = 1; t <= row.frames!; t++) {
      const lit = all(s + t, who(531, 40))
      expect(lit.length).toBe(1)
      const v = lit[0]!.v
      if (v[WHITE_AT]) expect(v[WHITE_AT + 3]).toBe(floor)
      expect(v.slice(SPARKS, SPARKS + 4)).toEqual([1, 470, 531, floor])
    }
    // The floor's light: its white small on its first frame and whole on the next, where the contact is on the page on each frame.
    expect(all(s + 1, who(531, 40))[0]!.v.slice(WHITE_AT, WHITE_AT + 5)).toEqual([1, 470, 531, floor, SEEN_SMALL[0]])
    expect(all(s + 2, who(533, 36))[0]!.v.slice(WHITE_AT, WHITE_AT + 5)).toEqual([1, 470, 533, floor, SEEN_SMALL[1]])
    expect(all(s + 3, who(533, 36))[0]!.v[WHITE_AT]).toBe(0)
    expect(all(s + row.frames! + 1, who(533, 36)).length).toBe(0)
    // With nothing handed in the row's own place is used the same way.
    expect(all(s + 1)[0]!.v.slice(WHITE_AT + 1, WHITE_AT + 4)).toEqual([470, 527, floor])
    // With the camera handed in, the floor's light lies at the point of the sole's print nearest the lens, not under its middle: the
    // print reaches the row's `rim` each way, and a lens down the page and to its left sees the lower left corner first. The white
    // of the contact's own frame stays at the handed place.
    const low: Who = { at: { '32.4+': { x: 463, y: 523, z: 89.8 } }, pose: { eye: [408 - 960, 540 - 1054, 104], target: [300 - 960, 540 - 440, 60], fov: 30 } }
    expect(all(s, low)[0]!.v.slice(WHITE_AT + 1, WHITE_AT + 4)).toEqual([463, 523, 89.8])
    expect(all(s + 1, low)[0]!.v.slice(WHITE_AT + 1, WHITE_AT + 4)).toEqual([463 - rim[0], 523 + rim[1], floor])
    expect(all(s + 1, low)[0]!.v.slice(SPARKS + 1, SPARKS + 4)).toEqual([463 - rim[0], 523 + rim[1], floor])
    // A lens straight over the print's own width sees the near edge at its own place across.
    const over: Who = { at: low.at, pose: { eye: [470 - 960, 540 - 1054, 104], target: [470 - 960, 0, 60], fov: 30 } }
    expect(all(s + 1, over)[0]!.v.slice(WHITE_AT + 1, WHITE_AT + 3)).toEqual([470, 523 + rim[1]])
    // No other row moves with the camera or lies on the floor.
    expect(ROWS.filter((r) => r.rim || r.floor !== undefined).map((r) => r.on)).toEqual(['32.4+'])
    // The sparks of the rocket on his arms are out within 8 frames; no other row but the three fists and the floor's light is cut short.
    const r = at('31.4+')
    expect(all(r + 7).length).toBe(1)
    expect(all(r + 8)).toEqual([])
    expect(ROWS.filter((x) => x.frames !== undefined).map((x) => [x.on, x.frames])).toEqual([['29.3+', 12], ['29.4', 12], ['29.4+', 12], ['31.4+', 8], ['32.4+', 8]])
  })
  it('shows the three fists of bar 29 each on its own kick, with a gap before the next touch', () => {
    const who = { at: FISTS }
    for (const on of ['29.3+', '29.4', '29.4+'] as const) {
      const a = at(on), p = FISTS[on]
      for (let t = 0; t < 12; t++) { const s = all(a + t, who); expect(s.length).toBe(1); expect(s[0]!.v.slice(SPARKS, SPARKS + 4)).toEqual([1, p.x, p.y, p.z]) }
      expect(all(a, who)[0]!.v[WHITE_AT]).toBe(1)
      expect(all(a + 1, who)[0]!.v[WHITE_AT]).toBe(1)
      expect(all(a + 2, who)[0]!.v[WHITE_AT]).toBe(0)
      // The gap: nothing at all between the end of its sparks and the next fist.
      expect(all(a + 12, who)).toEqual([])
      expect(all(a + 13, who)).toEqual([])
    }
    expect(at('29.4') - at('29.3+')).toBeGreaterThanOrEqual(14)
    expect(at('29.4+') - at('29.4')).toBeGreaterThanOrEqual(14)
  })
  it('makes the white of each of the three fists wider than the one before, on both of its frames, and lays no white before a contact', () => {
    const who = { at: FISTS }, R = WHITE_AT + 4
    const wide = (['29.3+', '29.4', '29.4+'] as const).map((on) => [all(at(on), who)[0]!.v[R]!, all(at(on) + 1, who)[0]!.v[R]!])
    expect(wide[0]).toEqual([SEEN_SMALL[0], SEEN_SMALL[1]])
    for (let i = 1; i < 3; i++) for (const t of [0, 1]) expect(wide[i]![t]! / wide[i - 1]![t]!).toBeCloseTo(GROW, 6)
    expect(GROW).toBeGreaterThanOrEqual(4 / 3)
    expect(wide[2]![1]!).toBeLessThanOrEqual(STRIKE.flash.most)
    // Under a lens that sees the place 2.4 times larger the three still grow on the page: none but the first lies at the least size.
    const deep = 1080 / (2 * 2.4 * Math.tan((40 * Math.PI) / 360))
    const near: Who = { at: FISTS, pose: { eye: [770 - 960, -deep, 250], target: [770 - 960, 0, 250], fov: 40 } }
    const seen = (['29.3+', '29.4', '29.4+'] as const).map((on) => (lightsOfEven(at(on), clock, near, true) as { v: number[] }[])[0]!.v[R]!)
    expect(seen[0]!).toBeGreaterThanOrEqual(STRIKE.flash.least)
    expect(seen[1]!).toBeGreaterThan(seen[0]!)
    expect(seen[2]!).toBeGreaterThan(seen[1]!)
    // No white on any frame before a contact, whole or part of a frame, down to the blow before it: every row that has a place.
    const places: Who = { at: { ...FISTS, '30.2+': { x: 586, y: 567, z: 230 }, '32.1': { x: 185, y: 372, z: 64 }, '34.2+': { x: 667, y: 704, z: 456 }, '34.3': { x: 880, y: 704, z: 190 } } }
    for (const row of ROWS) {
      const a = at(row.on)
      expect(all(a, places).some((s) => s.v[WHITE_AT] === 1)).toBe(true)
      for (let n = a - 8; n < a; n += 0.25) for (const s of all(n, places)) expect(s.v[WHITE_AT]).toBe(0)
    }
  })
  it('grows the light between his hands from 33.3, sends ONE ball across from his palms to the plate, and lays his hand blast\'s own landing there on 33.4', () => {
    const who = { palms: { x: 444, y: 561, z: 62 }, plate: { x: 548, y: 754, z: 120 }, he: { x: 444, y: 561 } }
    const palms = (n: number): number[] | undefined => all(n, who).find((s) => s.id === EVEN_ID.palms)?.v
    const blast = (n: number): number[] | undefined => all(n, who).find((s) => s.id === EVEN_ID.blast)?.v
    const a = at(BLAST.from), b = at(BLAST.on), go = b - BLAST.fly
    expect(BLAST.fly).toBeGreaterThanOrEqual(3)
    expect(palms(a - 1)).toBeUndefined()
    expect(palms(a)!.slice(SPARK, SPARK + 6)).toEqual([1, 444, 561, 62, BLAST.r[0], BLAST.k[0]])
    for (let n = a; n < go - 1; n++) expect(palms(n + 1)![SPARK + 4]!).toBeGreaterThan(palms(n)![SPARK + 4]!)
    expect(palms(go - 1)![SPARK + 4]!).toBeGreaterThan(BLAST.r[1] - 3)
    // The light between his hands is spent as the ball leaves: gone within a few frames of that, and before the landing.
    expect(palms(go)![SPARK + 4]!).toBeLessThan(palms(go - 1)![SPARK + 4]!)
    for (let n = go; n < go + BLAST.gone - 1; n++) expect(palms(n + 1)![SPARK + 4]!).toBeLessThan(palms(n)![SPARK + 4]!)
    expect(palms(go + BLAST.gone)).toBeUndefined()
    // THE BALL: nothing before it leaves; on the frame it leaves it is AT his palms; then seen on every frame of its way, each step the
    // same, straight to the plate, never slowing; no white while it flies.
    expect(blast(go - 1)).toBeUndefined()
    expect(blast(go)!.slice(MID, MID + 4)).toEqual([1, 444, 561, 62])
    const far = Math.hypot(548 - 444, 754 - 561, 120 - 62)
    for (let n = go; n < b; n++) {
      const v = blast(n)!
      expect(v[MID]).toBe(1)
      expect(v[WHITE_AT]).toBe(0)
      expect(Math.hypot(v[MID + 1]! - 444, v[MID + 2]! - 561, v[MID + 3]! - 62)).toBeCloseTo((far * (n - go)) / BLAST.fly, 6)
    }
    // ON the beat it has landed: no ball, the white of a blow at the plate, whole, on that frame; no sparks of this light; and nothing
    // more on the plate from the frame after (its bursting is the machine's own fire).
    expect(blast(b)![MID]).toBe(0)
    expect(blast(b)!.slice(WHITE_AT, WHITE_AT + 6)).toEqual([1, 548, 754, 120, STRIKE.flash.seen[0], STRIKE.flash.alpha[0]])
    expect(blast(b)![SPARKS]).toBe(0)
    expect(BLAST.white).toBe(1)
    for (let n = b + 1; n < b + 60; n++) expect(blast(n)).toBeUndefined()
    // Where his body's owner lays the ball and says how strong the light between his hands is, those are drawn and mine are not.
    const laid = (n: number, shot: { x: number; y: number; z: number; u: number } | null, glow: number): { id: string; part: string; v: number[] }[] => all(n, { ...who, shot, glow })
    const early = laid(go - 3, { x: 470, y: 600, z: 70, u: 0.2 }, 0.5)
    expect(early.find((s) => s.id === EVEN_ID.blast)!.v.slice(MID, MID + 4)).toEqual([1, 470, 600, 70])
    expect(early.find((s) => s.id === EVEN_ID.palms)!.v[SPARK + 4]).toBeCloseTo((BLAST.r[0] + BLAST.r[1]) / 2, 6)
    expect(laid(go + 1, null, 0)).toEqual([])
    expect(laid(go + 1, { x: 548, y: 754, z: 120, u: 1 }, 0)).toEqual([])
    expect(laid(b, null, 0).map((s) => s.id)).toEqual([EVEN_ID.blast])
    expect(laid(b, null, 0)[0]!.v[WHITE_AT]).toBe(1)
    // No palms handed in while it flies: no ball is guessed; the landing still stands on its beat.
    const bare = (n: number): number[] | undefined => all(n, { plate: who.plate }).find((s) => s.id === EVEN_ID.blast)?.v
    for (let n = go; n < b; n++) expect(bare(n)).toBeUndefined()
    expect(bare(b)![WHITE_AT]).toBe(1)
    // Its white keeps its lamp as it stands; with the lamp put out the list is one longer, with a 1 there, and nothing else differs.
    expect(BLAST.lamp).toBe(true)
    expect(blast(b)!.length).toBe(LENGTH)
    const dark = (lightsOfEven(b, clock, who, true, false) as { id: string; v: number[] }[]).find((s) => s.id === EVEN_ID.blast)!.v
    expect(dark).toEqual([...blast(b)!, 1])
    // Without the places, neither.
    for (let n = a; n < b + 30; n++) expect(all(n)).toEqual([])
  })
  it('streams sparks under his shoes from 34.2+, thinning to nothing, and only where the shoes are on the floor', () => {
    const who = { shoes: { x: 500, y: 690, z: 0 } }
    const shoes = (n: number, w: Who = who): number[] | undefined => all(n, w).find((s) => s.id === EVEN_ID.shoes)?.v
    const a = at(SHOES.on)
    expect(shoes(a - 1)).toBeUndefined()
    for (let t = 0; t < SHOES.frames; t++) { const v = shoes(a + t)!; expect(v.slice(SPARKS, SPARKS + 4)).toEqual([1, 500, 690, SHOES.z]); expect(v[WHITE_AT]).toBe(0) }
    expect(shoes(a)![SPARKS + 5]).toBe(1)
    expect(shoes(a + SHOES.frames - 1)![SPARKS + 5]!).toBeLessThan(0.1)
    // Thrown toward what shoves him: with nothing said, the machine's side, the right.
    expect(shoes(a)![SPARKS + 6]).toBeCloseTo(0, 6)
    expect(shoes(a + SHOES.frames)).toBeUndefined()
    expect(shoes(a + 3, { shoes: { x: 500, y: 690, z: 30 } })).toBeUndefined()
  })
  it('throws sparks from its eye on each frame it gutters, at the eye of that frame, sparks alone, and none where no frame is handed in', () => {
    const a = at('30.2+') + 15
    const gutters = [{ frame: a, x: 905, y: 540, z: 230 }, { frame: a + 4, x: 909, y: 541, z: 228 }, { frame: a + 8, x: 911, y: 540, z: 231 }]
    const eyes = (n: number, who: Who = { gutters }): { id: string; v: number[] }[] => all(n, who).filter((s) => s.id.startsWith(EVEN_ID.eye))
    expect(eyes(a - 1)).toEqual([])
    const first = eyes(a)
    expect(first.map((s) => s.id)).toEqual([EVEN_ID.eye + 0])
    expect(first[0]!.v.slice(SPARKS, SPARKS + 4)).toEqual([1, 905, 540, 230])
    expect(first[0]!.v[SPARKS + 4]).toBe(0)
    expect(first[0]!.v[SPARKS + 5]).toBeCloseTo(EYE.k, 6)
    // No white, no lamp: sparks alone, the list as long as the kit's own.
    expect(first[0]!.v[WHITE_AT]).toBe(0)
    expect(first[0]!.v.length).toBe(LENGTH)
    // Toward the page's left where his middle is not handed in; toward him where it is.
    expect(Math.cos(first[0]!.v[SPARKS + 6]!)).toBeCloseTo(-1, 6)
    expect(Math.sin(eyes(a, { gutters, he: { x: 905, y: 340 } })[0]!.v[SPARKS + 6]!)).toBeCloseTo(-1, 6)
    // Each burst is its own, at its own frame's eye; each thins and is gone.
    expect(eyes(a + 4).map((s) => s.id)).toEqual([EVEN_ID.eye + 0, EVEN_ID.eye + 1])
    expect(eyes(a + 8).map((s) => [s.v[SPARKS + 1], s.v[SPARKS + 2]])).toEqual([[905, 540], [909, 541], [911, 540]])
    expect(eyes(a + EYE.frames - 1)[0]!.v[SPARKS + 5]!).toBeLessThan(EYE.k * 0.2)
    expect(eyes(a + EYE.frames).map((s) => s.id)).toEqual([EVEN_ID.eye + 1, EVEN_ID.eye + 2])
    expect(eyes(a + 8 + EYE.frames)).toEqual([])
    for (let n = at('30.2+'); n < at('31.1'); n++) expect(eyes(n, {})).toEqual([])
  })
  it('is a plain function of the frame: asked twice, in any order, it says the same; every shape of a frame has its own name; every number is finite', () => {
    const who = { at: { ...FISTS, '30.2+': { x: 700, y: 567, z: 230 }, '34.2+': { x: 520, y: 690, z: 70 }, '34.3': { x: 640, y: 700, z: 110 } }, palms: { x: 590, y: 700, z: 62 }, plate: { x: 612, y: 702, z: 60 }, shoes: { x: 500, y: 690, z: 0 }, pose: { eye: [0, -300, 900], target: [0, 0, 0], fov: 30 } }
    const frames: number[] = []
    for (let n = at('29.1') - 2; n < at('35.1'); n++) frames.push(n)
    const once = frames.map((n) => all(n, who))
    const back = [...frames].reverse().map((n) => all(n, who)).reverse()
    expect(back).toEqual(once)
    let most = 0
    for (const shapes of once) {
      most = Math.max(most, shapes.length)
      expect(new Set(shapes.map((s) => s.id)).size).toBe(shapes.length)
      for (const s of shapes) { expect(s.part).toBe(PART); expect(s.id).not.toBe(PART); for (const x of s.v) expect(Number.isFinite(x)).toBe(true) }
    }
    expect(most).toBeLessThanOrEqual(5)
    console.info(`WORKED OUT (plan53, the test's clock): contacts on ${ROWS.map((r) => `${r.on} = ${at(r.on)}`).join(', ')}; the light between his hands from ${at(BLAST.from)} to ${at(BLAST.on)}; most shapes on one frame ${most}`)
  })
})
