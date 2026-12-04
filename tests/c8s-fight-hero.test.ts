import { describe, expect, it } from 'vitest'
import { CUES, at } from '../src/scenes/fight/clock'
import { HERO_CONTACTS, HERO_SPAN, heroAt, heroPoints, heroShots, heroSpot } from '../src/scenes/fight/kit/fight-hero-keys'
import { BODY, machineHull, machineStand } from '../src/scenes/fight/kit/fight-machine-standin'
import { toPage } from '../src/cursor/stand/rig'
import { LENGTH, MOVES } from '../src/scenes/fight/kit/fight-moves'

// The hero of bars 17 to 41, first pass (blocking): what must hold whatever the poses become.
const flat = (v: unknown): number[] => (typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : [])

describe('the hero of bars 17 to 41', () => {
  it('is there on every frame from 17.1 up to 42.1 and nowhere else, and every number of his pose is a number', () => {
    expect(HERO_SPAN.from).toBe(at('17.1'))
    expect(HERO_SPAN.to).toBe(at('42.1'))
    expect(heroAt(at('17.1') - 1)).toBeNull()
    expect(heroAt(at('42.1'))).toBeNull()
    for (let n = at('17.1'); n < at('42.1'); n++) {
      const s = heroAt(n)
      expect(s, `frame ${n}`).not.toBeNull()
      for (const v of flat(s!.pose)) expect(Number.isFinite(v), `frame ${n}`).toBe(true)
    }
  })
  it('is a plain function of the frame: asked twice, in any order, with fractions, the same', () => {
    const a = [3000.5, 1400, 4060.25, 2286, 3000.5, 1400].map((n) => JSON.stringify(heroAt(n)))
    expect(a[0]).toBe(a[4])
    expect(a[1]).toBe(a[5])
    expect(JSON.stringify(heroShots(at('29.1') - 2))).toBe(JSON.stringify(heroShots(at('29.1') - 2)))
  })
  it('is the plain arrow to 22.3, has arms from 22.4 and legs from 23.1 and keeps them; his size is the cursor\'s own lying and 1.5 of it from 23.2 on', () => {
    for (let n = at('17.1'); n < at('22.3') - 3; n++) expect(heroAt(n)!.limbs, `frame ${n}`).toBe(0)
    for (let n = at('23.2'); n < at('42.1'); n++) {
      const s = heroAt(n)!
      expect(s.pose.arms, `frame ${n}`).toBe(1)
      expect(s.pose.legs, `frame ${n}`).toBe(1)
      expect(s.pose.scale, `frame ${n}`).toBeCloseTo(1.5, 9)
    }
    expect(heroAt(at('17.1'))!.pose.scale).toBe(1)
  })
  it('stays left of the middle of the machine, inside the page, and never under the floor', () => {
    for (let n = at('17.1'); n < at('42.1'); n++) {
      const p = heroPoints(n)!, m = machineStand(n)
      // On the glass in bars 32 and 33 he stands behind the word's end, toward the pivot (79 pixels short of it): 150, where it was 120.
      expect(p.middle[0], `frame ${n}`).toBeLessThan(m.x + 150)
      expect(p.middle[0], `frame ${n}`).toBeGreaterThan(60)
      expect(p.feet[2], `frame ${n}`).toBeGreaterThan(-1)
      expect(p.middle[2], `frame ${n}`).toBeLessThan(640)
    }
  })
  it('never moves further in one frame than a thrown body may (70 pixels), so no key is laid on the wrong place', () => {
    let worst = 0, where = 0
    for (let n = at('17.1') + 1; n < at('42.1'); n++) {
      const a = heroSpot(n - 1)!, b = heroSpot(n)!, d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)
      if (d > worst) { worst = d; where = n }
    }
    expect(worst, `frame ${where}`).toBeLessThan(70)
  })
  it('has a contact on a place of the cue sheet for each blow, and two pairs of hand blasts that land on their beats', () => {
    const names = new Set(CUES.map((c) => c.at))
    for (const c of HERO_CONTACTS) expect(names.has(c.at), c.at).toBe(true)
    for (const name of ['29.1', '29.1+', '38.1', '38.2']) {
      const s = heroShots(at(name))
      expect(s.some((b) => b.lands === at(name) && b.u === 1), name).toBe(true)
    }
    expect(heroShots(at('30.1'))).toEqual([])
  })
  it('is handed over on 17.1 as acting hands him: the plain arrow, his middle at (330,522), 3 pixels up, his point toward the machine; and wakes on (275,517)', () => {
    const a = heroAt(at('17.1'))!.plain!
    expect(a.x).toBeCloseTo(330, 6)
    expect(a.y).toBeCloseTo(522, 6)
    expect(a.high).toBe(3)
    expect(a.point).toBeCloseTo(0, 6)
    const b = heroAt(at('21.1'))!.plain!
    expect(b.x).toBeCloseTo(275, 6)
    expect(b.y).toBeCloseTo(517, 6)
    expect(heroAt(at('23.2'))!.plain).toBeNull()
    expect(heroAt(at('24.3'))!.pose.x).toBe(275)
    expect(heroAt(at('24.3'))!.pose.y).toBe(517)
  })
  it('wears the third step in every frame and carries the crater from 23.3+', () => {
    expect(heroAt(at('20.1'))!.wear).toBe(3)
    expect(heroAt(at('23.3+') - 1)!.crater).toBe(false)
    expect(heroAt(at('23.3+'))!.crater).toBe(true)
    expect(heroAt(at('37.4') - 1)!.lowArm).toBe(false)
    expect(heroAt(at('41.1'))!.spent).toBe(true)
  })

  it('is flung from the swat of 27.3 to the glass of 27.3+ at one even speed, back first, and no part of him goes under the floor on the way down', () => {
    const a = at('27.3'), b = at('27.3+')
    const step = (n: number): number => heroPoints(n + 1)!.middle[0] - heroPoints(n)!.middle[0]
    // Every frame of the flight he goes left, and no frame's step is under half or over twice the mean step: he neither stands in the air nor jumps.
    const mean = (heroPoints(b)!.middle[0] - heroPoints(a)!.middle[0]) / (b - a)
    expect(mean).toBeLessThan(-6)
    for (let n = a; n < b; n++) { expect(step(n) / mean, `frame ${n}`).toBeGreaterThan(0.5); expect(step(n) / mean, `frame ${n}`).toBeLessThan(2) }
    // His middle is on the pane's line on the beat, and he does not spin on the way: his point trails toward the machine.
    expect(Math.abs(heroPoints(b)!.middle[0] - 372)).toBeLessThan(1)
    for (let n = a; n <= b; n++) expect(heroPoints(n)!.head[0], `frame ${n}`).toBeGreaterThan(heroPoints(n)!.middle[0])
    for (let n = a; n <= at('28.1'); n++) {
      const p = heroPoints(n)!
      for (const v of [p.head, p.middle, p.feet, p.hands[0], p.hands[1]]) expect(v[2], `frame ${n}`).toBeGreaterThanOrEqual(-1)
    }
  })

  it('heaves the cannon with his whole body: his hands go from under his chest to over his head by 32.3, higher on each rib, and are empty on 32.4a', () => {
    const hands = (n: number): number => heroPoints(n)!.guard[2] - heroPoints(n)!.feet[2]
    const head = (n: number): number => heroPoints(n)!.head[2] - heroPoints(n)!.feet[2]
    const low = at('32.3') - 7
    expect(hands(low)).toBeLessThan(head(low) - 30)
    expect(hands(at('32.3'))).toBeGreaterThan(head(at('32.3')) + 10)
    expect(hands(at('32.3')) - hands(low)).toBeGreaterThan(70)
    // The body swings back over his heels with it: his point travels more than 80 pixels along the hull.
    expect(heroPoints(low)!.head[0] - heroPoints(at('32.3'))!.head[0]).toBeGreaterThan(80)
    const ribs = ['32.3', '32.4', '32.4e', '32.4+'].map((b) => hands(at(b)))
    for (let i = 1; i < ribs.length; i++) expect(ribs[i]!).toBeGreaterThan(ribs[i - 1]!)
    expect(heroAt(at('32.4+'))!.pose.grip).toEqual([1, 1])
    expect(heroAt(at('32.4a'))!.pose.grip).toEqual([0, 0])
    // The throw goes the other way: toward the tail, his hands ahead of his feet again.
    expect(heroPoints(at('32.4a'))!.guard[0]).toBeGreaterThan(heroPoints(at('32.4+'))!.guard[0] + 80)
  })

  it('is never still for more than half a beat from 17.1 to 18.3: he pulls, tries to rise and slips, and is back within a hand of where he lay', () => {
    const a = at('17.1'), b = at('18.3'), half = at('17.1+') - a
    const said = (n: number): string => { const p = heroAt(n)!.plain!; return [p.x, p.y, p.high, p.point, p.up].map((v) => v.toFixed(2)).join(',') }
    let run = 0
    for (let n = a + 1; n <= b; n++) { run = said(n) === said(n - 1) ? run + 1 : 0; expect(run, `frame ${n}`).toBeLessThanOrEqual(half) }
    // The cues stand: he is the plain arrow, on acting's place on 17.1, thrown a hand up by the shock, and the steps of 18.3 and 18.4 bring him to his waking place.
    expect(heroAt(a)!.plain).toMatchObject({ x: 330, y: 522, high: 3, up: 0 })
    expect(heroAt(a + 6)!.plain!.high).toBeGreaterThan(20)
    expect(Math.abs(heroAt(b)!.plain!.x - 330)).toBeLessThan(27.5)
    expect(heroAt(at('19.1'))!.plain).toMatchObject({ x: 275, y: 517, high: 3, up: 0 })
    // Two tries to rise, the second higher; the shock of 17.1 throws him up tumbling and his third pull (18.2) rears his point up, lower than the
    // second try; his plane is flat on every beat these do not fill, and he has no limb.
    const top = (beat: string): number => Math.max(...Array.from({ length: half * 2 }, (_, i) => heroAt(at(beat) + i)!.plain!.up))
    expect(top('17.3')).toBeGreaterThan(0.2)
    expect(top('18.1')).toBeGreaterThan(top('17.3'))
    expect(top('17.1')).toBeGreaterThan(0.3)
    expect(top('18.2')).toBeGreaterThan(0.2)
    expect(top('18.2')).toBeLessThan(top('18.1'))
    for (const beat of ['17.2', '17.4', '18.3', '18.4']) expect(top(beat), beat).toBe(0)
    for (const beat of ['17.1+', '17.2', '17.3', '17.4', '18.1', '18.2', '18.3']) expect(heroAt(at(beat))!.plain!.up, beat).toBe(0)
    for (let n = a; n <= b; n++) expect(heroAt(n)!.limbs).toBe(0)
  })

  it('is never still for more than half a beat from 18.3 to the frame his arm comes out, crawls from under the rising leg and is back on his waking place for each blow', () => {
    const a = at('18.3'), b = at('22.3') - 4, half = at('17.1+') - at('17.1')
    const said = (n: number): string => { const p = heroAt(n)!.plain!; return [p.x, p.y, p.high, p.point, p.up].map((v) => v.toFixed(2)).join(',') }
    let run = 0
    for (let n = a + 1; n <= b; n++) { run = said(n) === said(n - 1) ? run + 1 : 0; expect(run, `frame ${n}`).toBeLessThanOrEqual(half) }
    // He is the plain arrow, flat on the floor, the whole way: no limb, no tip up.
    for (let n = a; n <= b; n++) { expect(heroAt(n)!.limbs, `frame ${n}`).toBe(0); expect(heroAt(n)!.plain!.up, `frame ${n}`).toBe(0) }
    // The cues stand: on his waking place when the leg comes down (21.1), when the gold shows (21.3) and when his arm comes out; knocked a hand up by 21.1.
    for (const n of [at('19.1'), at('20.1'), at('21.1'), at('21.3'), b]) expect(heroAt(n)!.plain, `frame ${n}`).toMatchObject({ x: 275, y: 517, high: 3 })
    expect(heroAt(at('22.1'))!.plain).toMatchObject({ x: 275, y: 517 })
    expect(heroAt(at('21.1') + 4)!.plain!.high).toBeGreaterThan(14)
    // Between the notches of bar 20 and on 21.2 he gets more than 6 pixels away from that place, and never more than half a hand.
    const far = (from: number, to: number): number => Math.max(...Array.from({ length: to - from }, (_, i) => { const p = heroAt(from + i)!.plain!; return Math.hypot(p.x - 275, p.y - 517) }))
    for (const [x, y] of [['20.1', '20.2'], ['20.2', '20.3'], ['20.3', '20.4'], ['21.2', '21.3']] as const) expect(far(at(x), at(y)), x).toBeGreaterThan(6)
    expect(far(at('19.1'), b)).toBeLessThan(13.75)
    // The one arm that grips the point on 22.3 trembles: no pose is held over half a beat up to the second arm, and both arms are out by 22.4.
    let held = 0
    for (let n = at('22.3') + 1; n <= at('22.4') - 4; n++) { held = JSON.stringify(heroAt(n)!.pose) === JSON.stringify(heroAt(n - 1)!.pose) ? held + 1 : 0; expect(held, `frame ${n}`).toBeLessThanOrEqual(half) }
    expect(heroAt(at('22.3') + 10)!.pose.arms).toBe(1)
    expect(heroAt(at('22.3') + 10)!.pose.legs).toBe(0)
    // His shaking of bar 22 grows: he is higher off the floor late in 22.2 than on 22.1+.
    expect(heroAt(at('22.2') + 20)!.plain!.high).toBeGreaterThan(heroAt(at('22.1+'))!.plain!.high + 3)
  })

  it('keeps both shoes off the button\'s cap from the catch of 32.2+ to the end of bar 33: each foot 90 pixels and more behind the glass\'s middle', () => {
    // MEASURED on a still of 34.4: the word reaches 37 pixels to either side of the glass's middle and the cap 68. A shoe is 17 to either side of the
    // foot's middle (11.5 of the rig's units at his size 1.5): a foot's middle 90 behind the glass's middle keeps the shoe's end 5 behind the cap's end.
    for (let n = at('32.2+'); n < at('34.1') - 8; n++) {
      const p = heroAt(n)!.pose, glass = machineHull(n, BODY.button[0], BODY.button[1], BODY.button[2])
      for (const f of p.feet) expect(toPage(p, f[0], f[1], 0).x - glass[0], `frame ${n}`).toBeGreaterThanOrEqual(90)
    }
  })
  it('stands at rest on the glass in bar 33 with the legs of the rig\'s own ready: a knee bowed to each side, the feet apart; his front shoe\'s toe is turned from the cap', () => {
    for (let n = at('33.1'); n <= at('33.4'); n++) {
      const p = heroAt(n)!.pose
      expect(p.knees[0] * p.knees[1], `frame ${n}`).toBeLessThan(0)
      // The trial for the pass after pass 8 (TOE_AWAY in the keys): the shoe is long before its foot, and before its foot lay the cap.
      expect(p.toes[0], `frame ${n}`).toBe(1)
      expect(p.toes[1], `frame ${n}`).toBe(1)
      expect(p.hip[1], `frame ${n}`).toBeGreaterThanOrEqual(30)
      expect(toPage(p, p.feet[1][0], 0, 0).x - toPage(p, p.feet[0][0], 0, 0).x, `frame ${n}`).toBeGreaterThanOrEqual(45)
    }
  })
  it('stands spent in bar 41 with the same legs as on the glass: a knee bowed to each side, a shoe turned to each side, from the stand after the skid to the backhand', () => {
    for (let n = at('41.1') + 12; n <= at('41.4') - 3; n++) {
      const p = heroAt(n)!.pose
      expect(p.knees[0] * p.knees[1], `frame ${n}`).toBeLessThan(0)
      expect(p.toes[0] * p.toes[1], `frame ${n}`).toBeLessThan(0)
      expect(p.hip[1], `frame ${n}`).toBeCloseTo(30, 6)
      expect(toPage(p, p.feet[1][0], 0, 0).x - toPage(p, p.feet[0][0], 0, 0).x, `frame ${n}`).toBeGreaterThanOrEqual(45)
    }
  })
  it('lies in a pose of its own on each of the four pictures of bar 17 the critic read as one: turned 25 degrees and more apart, pair by pair', () => {
    // Thrown up by the shock (17.1 and 6 frames), the hop after it (17.1+ and 6), dragged long in the first pull (17.2 and 12), fallen across after the first try (17.3 and 23).
    const four = [at('17.1') + 6, at('17.1+') + 6, at('17.2') + 12, at('17.3') + 23].map((n) => heroAt(n)!)
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) expect(Math.abs(four[i]!.plain!.point - four[j]!.plain!.point), `${i} against ${j}`).toBeGreaterThanOrEqual(25)
    // Thrown he is tipped up and at his longest; the hop is short; dragged he is long and flat; fallen he is flat.
    expect(four[0]!.plain!.up).toBeGreaterThan(0.3)
    expect(four[0]!.pose.stretch).toBeCloseTo(LENGTH.most, 6)
    expect(four[1]!.pose.stretch).toBeLessThan(0.95)
    expect(four[2]!.pose.stretch).toBeCloseTo(LENGTH.most, 6)
    expect(four[2]!.plain!.up).toBe(0)
    expect(four[3]!.plain!.up).toBe(0)
  })
  it('never lies twice in one pose in bars 17 and 18: each pull swings his point by its own angle and each rest is askew in its own way', () => {
    const point = (beat: string, k: number): number => heroAt(at(beat) + k)!.plain!.point
    const apart = (v: number[], by: number): void => { for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) expect(Math.abs(v[i]! - v[j]!), `${i} against ${j}`).toBeGreaterThan(by) }
    // The swing of each pull (5 frames after its beat), where it bites (9 after) and how he lies after it (2 frames before the next beat), in degrees.
    apart(['17.2', '17.4', '18.2'].map((b) => point(b, 5)), 8)
    apart(['17.2', '17.4', '18.2'].map((b) => point(b, 9)), 6)
    apart(['17.3', '17.4', '18.1', '18.2', '18.3'].map((b) => point(b, -2)), 2)
    // The shock of 17.1 twists him: thrown up he is turned against the way he lands half a beat later.
    expect(Math.abs(point('17.1', 6) - point('17.1+', 5))).toBeGreaterThan(5)
    // And the three crawls of bar 20 and the pull of 21.2: each its own swing.
    apart([['20.1', 14], ['20.2', 14], ['20.3', 14], ['21.2', 4]].map(([b, k]) => point(b as string, k as number)), 2)
  })

  it('is never stretched or squashed beyond what the approved figure shows: his length is 0.88 to 1.08 on every quarter frame, his chest 0.35 at most', () => {
    // Order 679 as the lead read it (8:01 AM MT Dec 4): the measure is the approved figure's own range, not 1.00.
    expect(LENGTH).toMatchObject({ least: 0.88, most: 1.08, chest: 0.35 })
    for (const [name, m] of Object.entries(MOVES)) {
      expect(m.stretch, name).toBeGreaterThanOrEqual(0.88)
      expect(m.stretch, name).toBeLessThanOrEqual(1.08)
      expect(m.puff, name).toBeLessThanOrEqual(0.35)
    }
    let read = 0, least = 1, most = 1
    for (let n = at('17.1'); n < at('42.1'); n += 0.25) {
      const p = heroAt(n)!.pose
      expect(p.stretch, `frame ${n}`).toBeGreaterThanOrEqual(0.88)
      expect(p.stretch, `frame ${n}`).toBeLessThanOrEqual(1.08)
      expect(p.puff, `frame ${n}`).toBeLessThanOrEqual(0.35)
      least = Math.min(least, p.stretch)
      most = Math.max(most, p.stretch)
      read++
    }
    expect(read).toBeGreaterThan(11000)
    // The give before a blow is kept, at the cap: one frame before the uppercut of 25.1 and before the blow of 40.3 he is at 1.08, no more.
    expect(most).toBe(1.08)
    expect(heroAt(at('25.1') - 1)!.pose.stretch).toBe(1.08)
    expect(heroAt(at('40.3') - 1)!.pose.stretch).toBe(1.08)
    expect(least).toBeGreaterThanOrEqual(0.88)
  })
})
