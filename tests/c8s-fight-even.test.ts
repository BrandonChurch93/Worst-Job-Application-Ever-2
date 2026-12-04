// The hero under the second clock of the fight scene (src/scenes/fight/kit/fight-hero-even.ts): bars 21 to 28 are the carried keys frame for frame
// up to his leap of 28.4+, the leap and bars 29 to 32 are one track, every blow he lands in bars 29 and 30 is on its point of the machine on
// its beat, and the two blows he takes in bars 31 and 32 (the rocket on his forearms, the sole on his back) are on him on their beats, each with
// the numbers of the strike test. The machine here is the file's own stand-in. No typed frame: places are asked by bar and beat.
// With ZZ_OUT set the prints of the seven frames about each contact are written to that file (for a mail; never kept in the tree).
import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as cut55 from '../src/scenes/fight/clock'
import { at, today } from '../src/scenes/fight/clock/plan53'
import { EVEN_BLOWS, EVEN_CONTACTS, EVEN_LEAP, EVEN_OWN_HULL, EVEN_OWN_SOLE, EVEN_SPAN, EVEN_TAKEN, evenHull, evenSole, evenSoleStandIn, evenStand, evenStandIn, heroEvenAt, heroEvenLimb, heroEvenPoints, heroEvenSpot } from '../src/scenes/fight/kit/fight-hero-even'
import { heroAt } from '../src/scenes/fight/kit/fight-hero-keys'
import { LENGTH, SCALE } from '../src/scenes/fight/kit/fight-moves'
import { strikePrint, strikeRows, strikeVerdict, type P3 } from '../src/scenes/fight/kit/fight-strike'

const p3 = (v: readonly number[]): P3 => [v[0]!, v[1]!, v[2]!]
const spot = (n: number): P3 => { const s = heroEvenSpot(n)!; return [s.x, s.y, s.z] }
const prints: string[] = []
// the most he may move in one frame of the leap of 28.4+ (about 460 pixels in fourteen frames)
const LEAP_MOST = 60

describe('the hero under the second clock of the fight scene, bars 21 to 32', () => {
  it('bars 21 to 28 are the carried keys, frame for frame, up to his leap; the leap joins them as one track; outside them he is not answered for', () => {
    expect(EVEN_SPAN).toEqual({ from: at('29.1'), to: at('33.1') })
    expect(EVEN_LEAP).toBe(at('28.4+'))
    for (let n = at('21.1'); n <= EVEN_LEAP; n++) expect(heroEvenAt(n), `frame ${n}`).toEqual(heroAt(today(n)!.frame))
    expect(today(at('21.1'))!.frame).toBe(cut55.at('17.1'))
    // on the first frame of the leap he has left the carried crouch by less than the leap's own pace
    const a = spot(EVEN_LEAP), b = spot(EVEN_LEAP + 1)
    expect(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])).toBeLessThan(40)
    expect(b[0]).toBeGreaterThan(a[0])
    expect(heroEvenAt(at('21.1') - 1)).toBeNull()
    expect(heroEvenAt(at('33.1'))).toBeNull()
    expect(heroEvenAt(at('33.1') - 1)).not.toBeNull()
  })

  it('a plain function of the frame: his size never changes, his length stays inside the approved range, and he moves on every frame as one track', () => {
    let fastest = 0
    for (let n = EVEN_LEAP + 1; n < at('33.1'); n++) {
      const s = heroEvenAt(n)!
      expect(heroEvenAt(n)).toEqual(s)
      expect(s.pose.scale, `frame ${n}`).toBe(SCALE)
      expect(s.pose.stretch).toBeGreaterThanOrEqual(LENGTH.least)
      expect(s.pose.stretch).toBeLessThanOrEqual(LENGTH.most)
      expect(s.limbs).toBe(1)
      expect(s.plain).toBeNull()
      // no frame throws him farther than the leap into the uppercut, but the one frame on which the sole drives him to the floor
      const a = spot(n), b = spot(n - 1), step = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      expect(step, `frame ${n}`).toBeLessThan(n <= at('29.1') ? LEAP_MOST : n === at('32.4+') + 1 ? 100 : 40)
      fastest = Math.max(fastest, step)
    }
    expect(fastest).toBeGreaterThan(30)
    // the leap is one line: from its fifth frame to the frame before the fist lands he never slows to under 25 pixels a frame
    for (let n = EVEN_LEAP + 5; n < at('29.1'); n++) { const a = spot(n), b = spot(n - 1); expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `frame ${n}`).toBeGreaterThan(25) }
    const half = heroEvenSpot(at('29.1') - 2.5)!, a = spot(at('29.1') - 3), b = spot(at('29.1') - 2)
    expect(half.x).toBeGreaterThan(Math.min(a[0], b[0]) - 1e-9)
    expect(half.x).toBeLessThan(Math.max(a[0], b[0]) + 1e-9)
  })

  it('the stand-in machine stands where its owner measured it: leaned on the bar line, a foothold back, knocked by each fist with no foothold moved, level on y 567, the skid of 120', () => {
    const chin = (n: number): P3 => p3(evenStandIn(n, 125, 0, 150)), eye = (n: number): P3 => p3(evenStandIn(n, 154, 0, 230))
    expect(chin(at('29.1'))).toEqual([734, 538, 179])
    expect(eye(at('29.1'))).toEqual([742, 540, 264])
    expect(chin(at('29.1') - 3)).toEqual(chin(at('29.1')))
    expect(chin(at('29.1') + 1)[0]).toBeCloseTo(754.9, 6)
    expect(evenStand(at('29.1') + 8)).toEqual({ x: 740, y: 535 })
    // it reels forward under 2.5 pixels a frame between the blows and the feet do not move from the foothold to the bar line
    for (let n = at('29.1') + 9; n <= at('30.1'); n++) {
      expect(evenStand(n)).toEqual({ x: 740, y: 535 })
      const step = chin(n)[0] - chin(n - 1)[0]
      expect(step, `frame ${n}`).toBeGreaterThan(-2.5)
    }
    const knocked = (name: string): number => chin(at(name) + 3)[0] - chin(at(name))[0]
    expect([knocked('29.3+'), knocked('29.4'), knocked('29.4+')].map((v) => Math.round(v))).toEqual([30, 24, 17])
    // level by 30.2, a side step of 32 down the page; the kick drives it 120 and it is dead on the tenth frame
    expect(eye(at('30.2'))).toEqual([586, 567, 230])
    expect(eye(at('30.2+'))).toEqual([586, 567, 230])
    expect(evenStand(at('30.2+') + 1).x).toBeCloseTo(772.5, 6)
    expect(evenStand(at('30.2+') + 9)).toEqual({ x: 860, y: 567 })
    expect(evenStand(at('31.1') - 1)).toEqual({ x: 860, y: 567 })
  })

  it('every blow he lands is on its beat and ON its point of the machine on that frame, out of a wind-up that is not yet there the frame before', () => {
    expect(EVEN_BLOWS.map((b) => b.at)).toEqual(['29.1', '29.3+', '29.4', '29.4+', '30.2+'])
    for (const b of EVEN_BLOWS) {
      const c = at(b.at), point = (n: number): P3 => p3(evenHull(n, b.point[0], b.point[1], b.point[2])), limb = (n: number): P3 => p3(heroEvenLimb(n, b.limb)!)
      // the struck body here is the machine's point (its stand-in); the striking point is his limb
      const rows = strikeRows({ contact: c, body: (n) => [point(n)], striker: limb }), v = strikeVerdict(rows)
      expect(rows[3]!.gap, b.at).toBeLessThan(1e-6)
      expect(rows[2]!.gap!, b.at).toBeGreaterThan(30)
      expect(rows[1]!.gap!, b.at).toBeGreaterThan(rows[2]!.gap!)
      // the point is still or creeping before, gone after at three times that or more, and goes the way his limb came in
      expect(v, b.at).toMatchObject({ contact: true, hard: true, away: true, holds: true })
      prints.push(strikePrint(`HIS BLOW of ${b.at}: his ${b.limb === 'shoe' ? 'shoe' : b.limb === 'top' ? 'raised fist' : 'fist'} (the striking point) on a point of the machine (${EVEN_OWN_HULL ? "the machine's own function" : "a STAND-IN set to its owner's figures"})`, 'plan53', rows, 'its point'))
    }
    expect(EVEN_CONTACTS.map((c) => [c.at, c.frame, c.kind])).toEqual([
      ['29.1', at('29.1'), 'punch'], ['29.3+', at('29.3+'), 'punch'], ['29.4', at('29.4'), 'punch'], ['29.4+', at('29.4+'), 'punch'], ['30.2+', at('30.2+'), 'kick']
    ])
    // after the uppercut his raised fist never passes the chin it struck
    for (let n = at('29.1'); n <= at('29.2'); n++) expect(heroEvenLimb(n, 'top')![0], `frame ${n}`).toBeLessThanOrEqual(evenHull(n, 125, 0, 150)[0] + 1e-9)
    // he hangs before the helm through beats 2 and 3 and is on his feet on the floor from 30.3
    for (let n = at('29.2'); n < at('29.3+') - 6; n++) expect(spot(n), `frame ${n}`).toEqual(spot(at('29.2')))
    expect(heroEvenAt(at('30.3'))!.pose.ground).toBe(0)
    expect(p3(heroEvenPoints(at('30.3'))!.feet)[2]).toBeCloseTo(0, 6)
  })

  it('bar 31: he runs up the page through the falling rockets clear of every hole, leaps the one that opens under his way, and stands on the fallen top on 31.3', () => {
    const b = at('31.1'), feet = (n: number): P3 => p3(heroEvenPoints(n)!.feet), far = (p: P3, x: number, y: number): number => Math.hypot(p[0] - x, p[1] - y)
    // a stride on every frame of the run, at a runner's pace, his shoes on the floor
    for (let n = b + 8; n <= b + 42; n++) {
      const a = spot(n), c = spot(n - 1), step = Math.hypot(a[0] - c[0], a[1] - c[1])
      expect(step, `frame ${n}`).toBeGreaterThan(8)
      expect(step, `frame ${n}`).toBeLessThan(13)
      expect(heroEvenAt(n)!.pose.ground).toBe(0)
    }
    // the rocket of (408,674) lands fifteen frames after the beat, well behind him and down the page of him
    expect(feet(b + 15)[1]).toBeLessThan(674 - 200)
    // (521,211) opens twenty frames after the beat ahead of him: from then on he is never nearer its middle than 60 pixels
    for (let n = b + 20; n <= at('31.3'); n++) expect(far(feet(n), 521, 211), `frame ${n}`).toBeGreaterThan(60)
    // (593,228) opens forty-five frames after the beat: he is off the floor from that frame until he is 60 pixels clear of its middle, and passes over it
    let nearest = Infinity
    for (let n = b + 45; n < at('31.3'); n++) {
      const d = far(feet(n), 593, 228)
      nearest = Math.min(nearest, d)
      if (d < 60) expect(feet(n)[2], `frame ${n}`).toBeGreaterThan(20)
    }
    expect(nearest).toBeLessThan(20)
    // 31.3 he is down on the fallen top of pillar 1, within ten pixels of its place, and does not leave it before he springs
    const top = heroEvenAt(at('31.3'))!.pose
    expect(Math.hypot(top.x - 483, top.y - 308)).toBeLessThan(10)
    for (let n = at('31.3'); n <= at('31.4+') - 5; n++) { const p = heroEvenAt(n)!.pose; expect([p.x, p.y], `frame ${n}`).toEqual([top.x, top.y]) }
    // he faces the machine again within eight frames of landing: his hands are to the right of his middle
    expect(heroEvenLimb(at('31.3') + 8, 'hands')![0]).toBeGreaterThan(spot(at('31.3') + 8)[0])
  })

  it('the two blows he takes are on him on their beats and throw him: the rocket on his crossed forearms on 31.4+, the sole on his back on 32.4+', () => {
    expect(EVEN_TAKEN.map((t) => [t.at, t.frame, t.by])).toEqual([['31.4+', at('31.4+'), 'rocket'], ['32.1', at('32.1'), 'pillar'], ['32.4+', at('32.4+'), 'sole']])
    // THE ROCKET: its place is the room's, (483,308) 60 up; the striking point here is a stand-in that comes down the picture from the right on one line
    const c = at('31.4+'), burst: P3 = [483, 308, 60]
    const rocket = (n: number): P3 | null => (n > c ? null : [burst[0] + (c - n) * 18, burst[1] - (c - n) * 6, burst[2] + (c - n) * 23])
    const arms = (n: number): P3[] => [p3(heroEvenLimb(n, 'hands')!), p3(heroEvenPoints(n)!.chest)]
    const rows = strikeRows({ contact: c, body: arms, middle: spot, striker: rocket }), v = strikeVerdict(rows)
    expect(Math.hypot(arms(c)[0]![0] - burst[0], arms(c)[0]![1] - burst[1], arms(c)[0]![2] - burst[2])).toBeLessThan(1e-6)
    expect(v).toMatchObject({ contact: true, hard: true, away: true, holds: true })
    // on the frame after he is gone backward, to the left, at twenty pixels a frame or more, and holds that pace to the pillar
    for (let n = c + 1; n <= at('32.1'); n++) { const a = spot(n), d = spot(n - 1); expect(d[0] - a[0], `frame ${n}`).toBeGreaterThan(19); expect(d[0] - a[0]).toBeLessThan(24) }
    prints.push(strikePrint('THE ROCKET of 31.4+ on his crossed forearms: he is the struck body (his middle); the striking point is a STAND-IN for the rocket, set on the room\'s place of the burst', 'plan53', rows))
    // 32.1 his middle goes through pillar 0 at its waist; he is down in the dust beyond it, to its left, and lies still before he gets up
    expect(spot(at('32.1')).map((x) => Math.round(x))).toEqual([185, 372, 64])
    expect(spot(at('32.1') + 18)[0]).toBeLessThan(185 - 60)
    expect(spot(at('32.1') + 18)[2]).toBeLessThan(20)
    expect(spot(at('32.2') - 9)).toEqual(spot(at('32.1') + 18))
    // a knee on 32.2 (he is low), standing on 32.2+ (his point is over a hundred pixels up), on the floor both times
    expect(spot(at('32.2'))[2]).toBeLessThan(45)
    expect(p3(heroEvenPoints(at('32.2+'))!.head)[2]).toBeGreaterThan(100)
    expect(p3(heroEvenPoints(at('32.2+'))!.feet)[2]).toBeCloseTo(0, 6)

    // THE SLAM: the sole is the machine's (here its stand-in, set to its measures); his middle is on the sole's middle on the frame of contact
    const s = at('32.4+')
    expect(typeof EVEN_OWN_SOLE).toBe('boolean')
    const tenth = (v: readonly number[]): number[] => v.map((x) => Math.round(x * 10) / 10)
    expect([s - 1, s, s + 1, at('33.1')].map((n) => tenth(evenSoleStandIn(n)))).toEqual([[478.9, 516.1, 117.8], [470.1, 527.4, 89], [454, 548, 36], [454, 548, 36]])
    // 32.3 the wind-up: he is in a crouch on the floor from the beat to 32.4, low, and never still for twelve frames together
    let still = 0
    for (let n = at('32.3'); n <= at('32.4'); n++) {
      expect(p3(heroEvenPoints(n)!.feet)[2], `frame ${n}`).toBeCloseTo(0, 6)
      expect(spot(n)[2], `frame ${n}`).toBeLessThan(50)
      const a = spot(n), d = spot(n - 1)
      still = Math.hypot(a[0] - d[0], a[1] - d[1], a[2] - d[2]) < 0.05 ? still + 1 : 0
      expect(still, `frame ${n}`).toBeLessThan(12)
    }
    // 32.4 the dart: off the floor on the frame after the beat, one line to the right and down the page at one pace, 22 to 27 pixels a frame
    // along the floor, low: from its fourth frame his middle is 80 to 92 up
    expect(p3(heroEvenPoints(at('32.4') + 1)!.feet)[2]).toBeGreaterThan(0)
    for (let n = at('32.4') + 1; n <= s; n++) {
      const a = spot(n), d = spot(n - 1), pace = Math.hypot(a[0] - d[0], a[1] - d[1])
      expect(a[0], `frame ${n}`).toBeGreaterThan(d[0])
      expect(a[1], `frame ${n}`).toBeGreaterThan(d[1])
      expect(pace, `frame ${n}`).toBeGreaterThan(22)
      expect(pace, `frame ${n}`).toBeLessThan(27)
      if (n >= at('32.4') + 4) { expect(a[2], `frame ${n}`).toBeGreaterThan(80); expect(a[2]).toBeLessThan(92) }
    }
    const slam = strikeRows({ contact: s, body: (n) => [spot(n)], striker: (n) => p3(evenSole(n)) }), w = strikeVerdict(slam)
    expect(slam[3]!.gap).toBeLessThan(1e-6)
    expect(w).toMatchObject({ contact: true, hard: true, away: true, holds: true })
    prints.push(strikePrint(`THE SLAM of 32.4+: he is the struck body (his middle); the striking point is the middle of the sole (${EVEN_OWN_SOLE ? "the machine's own function" : "a STAND-IN set to its owner's figures"})`, 'plan53', slam))
    // on the frame after he is flat on the floor under the landed sole: his two hands on the sole's middle on the page, his middle inside the sole's
    // width, on the floor; and he does not move from there to the bar line of 33
    const down = evenSole(s + 1), hands = heroEvenLimb(s + 1, 'hands')!
    expect(Math.hypot(hands[0] - down[0], hands[1] - down[1])).toBeLessThan(1e-6)
    // the sole rests ON his hands: on every frame of the pin the middle between them is at the sole's height, to the half pixel
    for (let n = s + 1; n < at('33.1'); n++) expect(Math.abs(heroEvenLimb(n, 'hands')![2] - Math.max(36, evenSole(n)[2])), `frame ${n}`).toBeLessThan(0.5)
    expect(Math.abs(spot(s + 1)[0] - down[0])).toBeLessThan(27)
    expect(spot(s + 1)[2]).toBeLessThan(25)
    expect(heroEvenAt(s + 1)!.pose.ground).toBe(0)
    for (let n = s + 2; n < at('33.1'); n++) expect(spot(n), `frame ${n}`).toEqual(spot(s + 1))
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, prints.join('\n\n') + '\n')
  })
})
