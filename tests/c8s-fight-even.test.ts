// The hero under the second clock of the fight scene (src/scenes/fight/kit/fight-hero-even.ts): bars 21 to 28 are the carried keys frame for frame
// up to his leap of 28.4+, the leap and bars 29 to 34 are one track, every blow he lands in bars 29 and 30 is on its point of the machine on
// its beat, and the blows he takes (the rocket on his forearms on 31.4+, the sole on his back on 32.4+, the barrel on his chest on 34.2+) are on
// him on their beats, each with the numbers of the strike test; bar 33 is the pin, the heave and the one blast of his palms; bar 34 ends with
// the loose piece of the cannon in his hands and in flight. The machine here is the file's own stand-in. No typed frame: places are asked by bar and beat.
// With ZZ_OUT set the prints of the seven frames about each contact are written to that file (to be read outside the tree; never kept in it).
import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as cut55 from '../src/scenes/fight/clock'
import { at, today } from '../src/scenes/fight/clock/plan53'
import { EVEN_BLOWS, EVEN_CONTACTS, EVEN_CREST, EVEN_LEAP, EVEN_OWN_BARREL, EVEN_OWN_HULL, EVEN_OWN_SOLE, EVEN_SPAN, EVEN_TAKEN, evenBarrel, evenBarrelOn, evenBarrelStandIn, evenCannon, evenHull, evenSole, evenSoleStandIn, evenStand, evenStandIn, heroEvenAt, heroEvenGlow, heroEvenLimb, heroEvenPoints, heroEvenShots, heroEvenSpot } from '../src/scenes/fight/kit/fight-hero-even'
import { heroAt } from '../src/scenes/fight/kit/fight-hero-keys'
import { LENGTH, SCALE } from '../src/scenes/fight/kit/fight-moves'
import { strikePrint, strikeRows, strikeVerdict, type P3 } from '../src/scenes/fight/kit/fight-strike'

const p3 = (v: readonly number[]): P3 => [v[0]!, v[1]!, v[2]!]
const spot = (n: number): P3 => { const s = heroEvenSpot(n)!; return [s.x, s.y, s.z] }
const prints: string[] = []
// the most he may move in one frame of the leap of 28.4+ (about 460 pixels in fourteen frames)
const LEAP_MOST = 60

describe('the hero under the second clock of the fight scene, bars 21 to 34', () => {
  it('bars 21 to 28 are the carried keys, frame for frame, up to his leap; the leap joins them as one track; outside them he is not answered for', () => {
    expect(EVEN_SPAN).toEqual({ from: at('29.1'), to: at('35.1') })
    expect(EVEN_LEAP).toBe(at('28.4+'))
    for (let n = at('21.1'); n <= EVEN_LEAP; n++) expect(heroEvenAt(n), `frame ${n}`).toEqual(heroAt(today(n)!.frame))
    expect(today(at('21.1'))!.frame).toBe(cut55.at('17.1'))
    // on the first frame of the leap he has left the carried crouch by less than the leap's own pace
    const a = spot(EVEN_LEAP), b = spot(EVEN_LEAP + 1)
    expect(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])).toBeLessThan(40)
    expect(b[0]).toBeGreaterThan(a[0])
    expect(heroEvenAt(at('21.1') - 1)).toBeNull()
    expect(heroEvenAt(at('35.1'))).toBeNull()
    expect(heroEvenAt(at('35.1') - 1)).not.toBeNull()
  })

  it('a plain function of the frame: his size never changes, his length stays inside the approved range, and he moves on every frame as one track', () => {
    let fastest = 0
    for (let n = EVEN_LEAP + 1; n < at('35.1'); n++) {
      const s = heroEvenAt(n)!
      expect(heroEvenAt(n)).toEqual(s)
      expect(s.pose.scale, `frame ${n}`).toBe(SCALE)
      expect(s.pose.stretch).toBeGreaterThanOrEqual(LENGTH.least)
      expect(s.pose.stretch).toBeLessThanOrEqual(LENGTH.most)
      expect(s.limbs).toBe(1)
      expect(s.plain).toBeNull()
      // no frame throws him farther than the leap into the uppercut, but the one frame on which the sole drives him to the floor and the three
      // on which the barrel carries him down onto the crest
      const a = spot(n), b = spot(n - 1), step = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      expect(step, `frame ${n}`).toBeLessThan(n <= at('29.1') ? LEAP_MOST : n === at('32.4+') + 1 || (n > at('34.2+') && n <= at('34.2+') + 3) ? 100 : 40)
      fastest = Math.max(fastest, step)
    }
    expect(fastest).toBeGreaterThan(30)
    // the leap is one line: from its fifth frame to the frame before the fist lands he never slows to under 25 pixels a frame
    for (let n = EVEN_LEAP + 5; n < at('29.1'); n++) { const a = spot(n), b = spot(n - 1); expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `frame ${n}`).toBeGreaterThan(25) }
    const half = heroEvenSpot(at('29.1') - 2.5)!, a = spot(at('29.1') - 3), b = spot(at('29.1') - 2)
    expect(half.x).toBeGreaterThan(Math.min(a[0], b[0]) - 1e-9)
    expect(half.x).toBeLessThan(Math.max(a[0], b[0]) + 1e-9)
  })

  it('the stand-in machine stands where its keeper measured it: leaned on the bar line, a foothold back, knocked by each fist with no foothold moved, level on y 567, the skid of 120', () => {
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
      prints.push(strikePrint(`HIS BLOW of ${b.at}: his ${b.limb === 'shoe' ? 'shoe' : b.limb === 'top' ? 'raised fist' : 'fist'} (the striking point) on a point of the machine (${EVEN_OWN_HULL ? "the machine's own function" : "a STAND-IN set to its keeper's figures"})`, 'plan53', rows, 'its point'))
    }
    expect(EVEN_CONTACTS.map((c) => [c.at, c.frame, c.kind])).toEqual([
      ['29.1', at('29.1'), 'punch'], ['29.3+', at('29.3+'), 'punch'], ['29.4', at('29.4'), 'punch'], ['29.4+', at('29.4+'), 'punch'], ['30.2+', at('30.2+'), 'kick'],
      ['33.4', at('33.4'), 'blast'], ['34.3', at('34.3'), 'block']
    ])
    // after the uppercut he goes on up to his top one frame before 29.2+, well over where he struck, and is lower again when the first fist is drawn
    const topAt = at('29.2+') - 1, hipUp = (n: number): number => { const p = heroEvenAt(n)!.pose; return p.ground + p.hip[1] * SCALE }
    expect(hipUp(topAt)).toBeGreaterThan(hipUp(at('29.1')) + 150)
    expect(hipUp(at('29.3+') - 6)).toBeLessThan(hipUp(topAt) - 40)
    // out of the third fist he is on the floor on 30.1, runs back over 150 pixels, coils on the floor on 30.2 and is in the air to the kick
    const feetUp = (n: number): number => p3(heroEvenPoints(n)!.feet)[2]
    expect(feetUp(at('30.1'))).toBeCloseTo(0, 6)
    expect(spot(at('30.1') + 19)[0]).toBeLessThan(spot(at('30.1'))[0] - 150)
    expect(feetUp(at('30.2'))).toBeCloseTo(0, 6)
    for (let n = at('30.2') + 1; n <= at('30.2+'); n++) expect(feetUp(n), `frame ${n}`).toBeGreaterThan(0)
    // 30.3 he is down on the floor and slides back 40 pixels or more over the next eleven frames, slower on every frame
    expect(heroEvenAt(at('30.3') + 11)!.pose.x).toBeLessThanOrEqual(heroEvenAt(at('30.3'))!.pose.x - 40)
    for (let n = at('30.3') + 2; n <= at('30.3') + 11; n++) expect(spot(n - 1)[0] - spot(n)[0], `frame ${n}`).toBeLessThan(spot(n - 2)[0] - spot(n - 1)[0])
    expect(heroEvenAt(at('30.3'))!.pose.ground).toBe(0)
    expect(p3(heroEvenPoints(at('30.3'))!.feet)[2]).toBeCloseTo(0, 6)
  })

  it('in bars 29 and 30 and in bars 33 and 34 he is never at rest for more than eight frames together: some point of him moves a pixel or more', () => {
    const pts = (n: number): P3[] => { const p = heroEvenPoints(n)!; return [p.middle, p.head, p.feet, p.hands[0], p.hands[1]].map(p3) }
    const moved = (n: number): number => { const a = pts(n), b = pts(n - 1); return Math.max(...a.map((v, i) => Math.hypot(v[0] - b[i]![0], v[1] - b[i]![1], v[2] - b[i]![2]))) }
    const rests: string[] = []
    for (const [from, to] of [[at('29.1'), at('31.1')], [at('33.1'), at('35.1') - 1]] as const) {
      let still = 0, since = 0
      for (let n = from + 1; n <= to; n++) {
        if (moved(n) < 1) { if (!still) since = n; still++ } else { if (still > 8) rests.push(`${since} to ${n - 1}`); still = 0 }
      }
      if (still > 8) rests.push(`${since} to ${to}`)
    }
    expect(rests).toEqual([])
  })

  it('bar 31: he runs up the page through the falling rockets clear of every hole, leaps the one that opens under his way, and stands on the fallen top on 31.3', () => {
    const b = at('31.1'), feet = (n: number): P3 => p3(heroEvenPoints(n)!.feet), far = (p: P3, x: number, y: number): number => Math.hypot(p[0] - x, p[1] - y)
    // a stride on every frame of the run, at a runner's pace, his shoes on the floor
    for (let n = b + 8; n <= b + 42; n++) {
      const a = spot(n), c = spot(n - 1), step = Math.hypot(a[0] - c[0], a[1] - c[1])
      expect(step, `frame ${n}`).toBeGreaterThan(8)
      expect(step, `frame ${n}`).toBeLessThan(14)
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
    // 31.3 he is down on the fallen top of pillar 1, within ten pixels of its place, his shoes on its upper face 56 up, and does not leave it before he springs
    const top = heroEvenAt(at('31.3'))!.pose
    expect(feet(at('31.3'))[2]).toBeCloseTo(56, 6)
    expect(Math.hypot(top.x - 483, top.y - 308)).toBeLessThan(10)
    for (let n = at('31.3'); n <= at('31.4+') - 5; n++) { const p = heroEvenAt(n)!.pose; expect(Math.hypot(p.x - top.x, p.y - top.y), `frame ${n}`).toBeLessThan(6) }
    // he faces the machine again within eight frames of landing: his hands are to the right of his middle
    expect(heroEvenLimb(at('31.3') + 8, 'hands')![0]).toBeGreaterThan(spot(at('31.3') + 8)[0])
  })

  it('the blows he takes in bars 31 and 32 are on him on their beats and throw him: the rocket on his crossed forearms on 31.4+, the sole on his back on 32.4+', () => {
    expect(EVEN_TAKEN.map((t) => [t.at, t.frame, t.by])).toEqual([['31.4+', at('31.4+'), 'rocket'], ['32.1', at('32.1'), 'pillar'], ['32.4+', at('32.4+'), 'sole'], ['34.2+', at('34.2+'), 'barrel']])
    // THE ROCKET: its place is the room's, (483,308), 115 up (he stands on the fallen top, 56 up, and his forearms are that high); the striking point here is a stand-in that comes down the picture from the right on one line
    const c = at('31.4+'), burst: P3 = [483, 308, 115]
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
    expect([s - 1, s, s + 1, at('33.1')].map((n) => tenth(evenSoleStandIn(n)))).toEqual([[478.9, 516.1, 117.8], [470.1, 527.4, 89], [453.7, 548.3, 36], [453.7, 548.3, 36]])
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
    prints.push(strikePrint(`THE SLAM of 32.4+: he is the struck body (his middle); the striking point is the middle of the sole (${EVEN_OWN_SOLE ? "the machine's own function" : "a STAND-IN set to its keeper's figures"})`, 'plan53', slam))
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
  })

  it('bar 33: pinned and shaking to 33.2+, the heave onto a knee, both palms across at the thigh plate on 33.3, the one blast on the plate on 33.4, on his feet for the stamp', () => {
    const h = at('33.2+'), lain = spot(at('33.1'))
    // pinned: he does not move, and the middle between his hands is at the sole's height on every frame, the hands shaking sideways under it
    let shook = 0
    for (let n = at('33.1'); n <= h; n++) {
      expect(spot(n), `frame ${n}`).toEqual(lain)
      expect(Math.abs(heroEvenLimb(n, 'hands')![2] - Math.max(36, evenSole(n)[2])), `frame ${n}`).toBeLessThan(0.5)
      if (Math.abs(heroEvenLimb(n, 'hands')![0] - heroEvenLimb(n - 1, 'hands')![0]) > 0.5) shook++
    }
    expect(shook).toBeGreaterThan(8)
    // the heave: his hands go up with the sole as far as his arms reach (over 85 pixels by the third frame), and the sole leaves them
    expect(heroEvenLimb(h + 1, 'hands')![2]).toBeGreaterThan(heroEvenLimb(h, 'hands')![2] + 20)
    expect(heroEvenLimb(h + 3, 'hands')![2]).toBeGreaterThan(85)
    expect(evenSole(h + 3)[2]).toBeGreaterThan(heroEvenLimb(h + 3, 'hands')![2])
    // on a knee by the ninth frame, on the floor, within 20 pixels of where the sole pinned him, low, and there to the stamp
    const knelt = at('33.2+') + 9, low = evenSole(h)
    expect(p3(heroEvenPoints(knelt)!.feet)[2]).toBeCloseTo(0, 6)
    expect(Math.hypot(spot(knelt)[0] - low[0], spot(knelt)[1] - low[1])).toBeLessThan(20)
    expect(p3(heroEvenPoints(knelt)!.head)[2]).toBeLessThan(95)
    for (let n = knelt; n <= at('33.4') - 6; n++) { const f = heroEvenAt(n)!.pose; expect([f.x, f.y], `frame ${n}`).toEqual([heroEvenAt(knelt)!.pose.x, heroEvenAt(knelt)!.pose.y]) }
    // 33.3: from the seventh frame after the beat both palms are out across, down the page of his middle, toward the plate: 80 pixels or more
    // as they turn, drawn back to no nearer than 55, and out 80 or more again as the ball leaves them
    const plate: P3 = [551.9, 812, 162.2]
    const across = (n: number): number => heroEvenLimb(n, 'hands')![1] - spot(n)[1]
    for (let n = at('33.3') + 7; n <= at('33.4'); n++) expect(across(n), `frame ${n}`).toBeGreaterThan(55)
    expect(across(at('33.3') + 7)).toBeGreaterThan(80)
    expect(across(at('33.4') - 9)).toBeLessThan(across(at('33.3') + 7) - 15)
    expect(across(at('33.4') - 6)).toBeGreaterThan(80)
    expect(heroEvenLimb(at('33.3') + 7, 'hands')![0]).toBeGreaterThan(spot(at('33.3') + 7)[0])
    // the light between them grows from the beat to the frame the ball leaves and is gone three frames after
    const leaves = at('33.4') - 6
    expect(heroEvenGlow(at('33.3'))).toBe(0)
    for (let n = at('33.3') + 1; n <= leaves; n++) expect(heroEvenGlow(n), `frame ${n}`).toBeGreaterThan(heroEvenGlow(n - 1))
    expect(heroEvenGlow(leaves)).toBe(1)
    expect(heroEvenGlow(leaves + 3)).toBe(0)
    // the one blast: it leaves the place between his palms, crosses at 25 to 45 pixels a frame and is on the plate on 33.4; none on any other frame
    expect(heroEvenShots(leaves - 1)).toEqual([])
    expect(heroEvenShots(at('33.4') + 1)).toEqual([])
    const first = heroEvenShots(leaves)[0]!, hands = heroEvenLimb(leaves, 'hands')!
    expect(Math.hypot(first.x - hands[0], first.y - hands[1], first.z - hands[2])).toBeLessThan(1e-6)
    for (let n = leaves + 1; n <= at('33.4'); n++) {
      const a = heroEvenShots(n)[0]!, b = heroEvenShots(n - 1)[0]!, pace = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
      expect(heroEvenShots(n)).toHaveLength(1)
      expect(pace, `frame ${n}`).toBeGreaterThan(25)
      expect(pace, `frame ${n}`).toBeLessThan(45)
    }
    const landed = heroEvenShots(at('33.4'))[0]!
    expect([landed.x, landed.y, landed.z, landed.u]).toEqual([...plate, 1])
    expect(EVEN_CONTACTS.find((c) => c.at === '33.4')).toMatchObject({ kind: 'blast', frame: at('33.4'), x: plate[0], y: plate[1], z: plate[2] })
    // the stand-in hull is driven one foothold back by it, fastest on the frame after, and the stand-in foot stamps on 33.4+
    expect(evenStand(at('33.4'))).toEqual({ x: 660, y: 704 })
    expect(evenStand(at('33.4') + 1).x - 660).toBeCloseTo(20.9, 6)
    expect(evenStand(at('33.4+')).x).toBeCloseTo(700, 6)
    expect(evenSoleStandIn(at('33.4+') - 1)[2]).toBeGreaterThan(0)
    expect(evenSoleStandIn(at('33.4+'))).toEqual([484, 561, 0])
    // 33.4+ he is on his feet (his point over a hundred pixels up), on the floor
    expect(p3(heroEvenPoints(at('33.4+'))!.head)[2]).toBeGreaterThan(100)
    expect(p3(heroEvenPoints(at('33.4+'))!.feet)[2]).toBeCloseTo(0, 6)
  })

  it('bar 34: the leap for the deck, the barrel on his chest in the air on 34.2+, three frames down onto the crest, the heave, the turn with the loose piece and its flight at the right glass', () => {
    const l = at('34.1'), c = at('34.2+'), chest = (n: number): P3 => p3(heroEvenPoints(n)!.chest), feet = (n: number): P3 => p3(heroEvenPoints(n)!.feet)
    // coiled on the floor on the beat; he runs in on the floor and leaves it sixteen frames before the barrel; from there he rises and nears
    // the hull on every frame, fastest off the floor, and on his last frame before the contact he is slower than on his first by a third or more
    const off = c - 16
    expect(feet(l)[2]).toBeCloseTo(0, 6)
    expect(spot(l)[2]).toBeLessThan(45)
    for (let n = l; n <= off; n++) { expect(heroEvenAt(n)!.pose.ground, `frame ${n}`).toBe(0); expect(feet(n)[2], `frame ${n}`).toBeLessThan(10) }
    expect(Math.hypot(spot(off)[0] - spot(l + 9)[0], spot(off)[1] - spot(l + 9)[1])).toBeGreaterThan(100)
    for (let n = off + 1; n <= c; n++) { expect(feet(n)[2], `frame ${n}`).toBeGreaterThan(feet(n - 1)[2]); expect(spot(n)[0], `frame ${n}`).toBeGreaterThan(spot(n - 1)[0]) }
    const step = (n: number): number => { const a = spot(n), b = spot(n - 1); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    expect(step(off + 2)).toBeGreaterThan(28)
    expect(step(c)).toBeLessThan(21)
    expect(step(c)).toBeLessThan(step(off + 2) * 0.67)
    // the stand-in barrel: leaned a little three frames before the contact, falling at one pace from the frame before the contact, stopped dead three frames after it
    expect(evenBarrelStandIn(l - 1)).toBeNull()
    expect(evenBarrelStandIn(at('34.3') + 1)).toBeNull()
    const lifted = (n: number): number => { const b = evenBarrelStandIn(n)!; return (Math.atan2(b.mouth[2] - b.pivot[2], Math.hypot(b.mouth[0] - b.pivot[0], b.mouth[1] - b.pivot[1])) * 180) / Math.PI }
    expect(lifted(c - 3)).toBeCloseTo(82.6, 6)
    const falls = [c - 2, c - 1, c, c + 1, c + 2, c + 3].map((n) => lifted(n - 1) - lifted(n))
    expect(falls[2]).toBeGreaterThan(12)
    for (const f of falls.slice(2)) expect(Math.abs(f - falls[2]!)).toBeLessThan(0.2)
    expect(lifted(c + 3)).toBeGreaterThan(15)
    expect(lifted(c + 3)).toBeLessThan(22)
    for (let n = c + 4; n <= at('34.3'); n++) expect(lifted(n), `frame ${n}`).toBe(lifted(c + 3))
    expect(typeof EVEN_OWN_BARREL).toBe('boolean')
    expect(evenBarrel(c)).not.toBeNull()
    // THE STRIKE: his chest is on the barrel's underside on the frame of contact and on the two after; the numbers of the strike test hold
    const rows = strikeRows({ contact: c, body: (n) => [chest(n)], striker: (n) => p3(evenBarrelOn(n)) }), v = strikeVerdict(rows)
    expect(rows[3]!.gap).toBeLessThan(1e-6)
    expect(v).toMatchObject({ contact: true, hard: true, away: true, holds: true })
    for (const n of [c + 1, c + 2]) { const a = chest(n), b = evenBarrelOn(n); expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `frame ${n}`).toBeLessThan(1e-6) }
    prints.push(strikePrint(`THE BARREL of 34.2+: he is the struck body (his chest); the striking point is the place of the barrel's underside that rides his chest (${EVEN_OWN_BARREL ? "the machine's own function" : "a STAND-IN set to its keeper's figures"})`, 'plan53', rows))
    // three frames after contact both shoes are on the crest: his pose stands on the hull's place of it, his shoes 112 and 169 ahead of the hull's
    // middle, both on the crest's length (100 to 175), and he does not leave it until the loose piece is through the glass
    for (let n = c + 3; n <= at('34.4') + 4; n++) {
      const seat = evenHull(n, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2]), s = heroEvenAt(n)!.pose
      expect([s.x, s.y, s.ground], `frame ${n}`).toEqual([seat[0], seat[1], seat[2]])
    }
    const braced = heroEvenAt(c + 3)!.pose, mid = evenHull(c + 3, 0, 0, 0)
    const ahead = braced.feet.map((f) => mid[0] - (braced.x + f[0] * SCALE)).sort((a, b) => a - b)
    expect(ahead[0]).toBeGreaterThan(100 + 8)
    expect(ahead[1]).toBeLessThan(175 - 4)
    // with the stand-in barrel his chest is then within three pixels of the underside's place (62 over his shoes, over 130 ahead of the hull's middle)
    if (!EVEN_OWN_BARREL) { const a = chest(c + 3), b = evenBarrelOn(c + 3); expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeLessThan(3); expect(mid[0] - a[0]).toBeCloseTo(130, 0) }
    // THE LOOSE PIECE: none up to the frame of the tear; from the frame after it is at his hands, and goes round him once before 34.3+
    const tear = at('34.3'), goes = at('34.3+')
    expect(evenCannon(tear)).toBeNull()
    expect(evenCannon(l)).toBeNull()
    expect(evenCannon(at('35.1'))).toBeNull()
    const seat = evenHull(tear + 1, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2])
    for (let n = tear + 1; n <= goes; n++) {
      const p = evenCannon(n)!
      expect(Math.hypot(p.x - seat[0], p.y - seat[1]), `frame ${n}`).toBeCloseTo(36, 6)
      expect(p.z - seat[2]).toBeCloseTo(91.5, 6)
      expect(p.lit, `frame ${n}`).toBe(n === tear + 1 ? 1 : n === tear + 2 ? 0.5 : 0)
      expect(p.turn).toBeGreaterThanOrEqual(evenCannon(Math.max(tear + 1, n - 1))!.turn)
    }
    expect(evenCannon(tear + 1)!.turn).toBeCloseTo(Math.PI, 6)
    expect(evenCannon(goes)!.turn).toBeCloseTo(3 * Math.PI, 6)
    // his hands are on it while he faces page right at the start and the end of the turn
    for (const n of [tear + 2, goes - 1]) { const p = evenCannon(n)!, g = heroEvenLimb(n, 'hands')!; expect(Math.abs(p.x - g[0]), `frame ${n}`).toBeLessThan(8); expect(Math.abs(p.z - g[2])).toBeLessThan(3) }
    // from 34.3+ it flies on one line to the right at three times the pace it had in the turn, end over end, and is through the right glass
    // (1592,550) after 34.4 and before the third of the four sixteenths
    const pace = (n: number): number => { const a = evenCannon(n)!, b = evenCannon(n - 1)!; return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) }
    const turning = pace(goes - 2)
    for (let n = goes + 1; n < at('35.1'); n++) {
      expect(pace(n) / turning, `frame ${n}`).toBeGreaterThan(2.9)
      expect(pace(n) / turning, `frame ${n}`).toBeLessThan(3.2)
      expect(evenCannon(n)!.x).toBeGreaterThan(evenCannon(n - 1)!.x)
      expect(evenCannon(n)!.tip).toBeGreaterThan(evenCannon(n - 1)!.tip)
    }
    let through = 0
    for (let n = goes; n < at('35.1'); n++) if (evenCannon(n)!.x < 1592) through = n + 1
    expect(through).toBeGreaterThan(at('34.4'))
    expect(through).toBeLessThan(at('34.4') + 14)
    // then he hops back off the crest: in the air over the deck, down on it seventeen frames after 34.4, 74 ahead of the hull's middle and 123 up,
    // and on it to the bar line of 35, still moving on his last frame
    const deck = (n: number): P3 => p3(evenHull(n, 74, 0, 123))
    expect(heroEvenAt(at('34.4') + 11)!.pose.hip[1] * SCALE + heroEvenAt(at('34.4') + 11)!.pose.ground).toBeGreaterThan(deck(at('34.4') + 11)[2] + 80)
    for (let n = at('34.4') + 17; n < at('35.1'); n++) { const s = heroEvenAt(n)!.pose, d = deck(n); expect(Math.hypot(s.x - d[0], s.y - d[1], s.ground - d[2]), `frame ${n}`).toBeLessThan(1e-6) }
    if (!EVEN_OWN_HULL) expect(deck(at('35.1'))).toEqual([626, 704, 123])
    expect(spot(at('35.1') - 1)).not.toEqual(spot(at('35.1') - 2))
    prints.push(`HIS PLACE ON THE LAST FRAME OF BAR 34 (plan53 scene frame ${at('35.1') - 1}): his shoes' place ${feet(at('35.1') - 1).map((x) => x.toFixed(0)).join(' by ')} up, his middle ${spot(at('35.1') - 1).map((x) => x.toFixed(0)).join(' by ')} up; the loose piece is through the glass on frame ${through}`)
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, prints.join('\n\n') + '\n')
  })
})
