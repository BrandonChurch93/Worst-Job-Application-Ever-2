// The hero under the second clock of the fight scene (src/scenes/fight/kit/fight-hero-even.ts): bars 21 to 28 are the carried keys frame for frame
// up to his leap of 28.4+, the leap and bars 29 and 30 are one track, and every blow he lands in bars 29 and 30 is on its point of the machine on
// its beat, with the numbers of the strike test. The machine here is the file's own stand-in. No typed frame: places are asked by bar and beat.
// With ZZ_OUT set the prints of the seven frames about each contact are written to that file (for a mail; never kept in the tree).
import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as cut55 from '../src/scenes/fight/clock'
import { at, today } from '../src/scenes/fight/clock/plan53'
import { EVEN_BLOWS, EVEN_CONTACTS, EVEN_LEAP, EVEN_OWN_HULL, EVEN_SPAN, evenHull, evenStand, evenStandIn, heroEvenAt, heroEvenLimb, heroEvenPoints, heroEvenSpot } from '../src/scenes/fight/kit/fight-hero-even'
import { heroAt } from '../src/scenes/fight/kit/fight-hero-keys'
import { LENGTH, SCALE } from '../src/scenes/fight/kit/fight-moves'
import { strikePrint, strikeRows, strikeVerdict, type P3 } from '../src/scenes/fight/kit/fight-strike'

const p3 = (v: readonly number[]): P3 => [v[0]!, v[1]!, v[2]!]
const spot = (n: number): P3 => { const s = heroEvenSpot(n)!; return [s.x, s.y, s.z] }
const prints: string[] = []
// the most he may move in one frame of the leap of 28.4+ (about 460 pixels in fourteen frames)
const LEAP_MOST = 60

describe('the hero under the second clock of the fight scene, bars 21 to 30', () => {
  it('bars 21 to 28 are the carried keys, frame for frame, up to his leap; the leap joins them as one track; outside them he is not answered for', () => {
    expect(EVEN_SPAN).toEqual({ from: at('29.1'), to: at('31.1') })
    expect(EVEN_LEAP).toBe(at('28.4+'))
    for (let n = at('21.1'); n <= EVEN_LEAP; n++) expect(heroEvenAt(n), `frame ${n}`).toEqual(heroAt(today(n)!.frame))
    expect(today(at('21.1'))!.frame).toBe(cut55.at('17.1'))
    // on the first frame of the leap he has left the carried crouch by less than the leap's own pace
    const a = spot(EVEN_LEAP), b = spot(EVEN_LEAP + 1)
    expect(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])).toBeLessThan(40)
    expect(b[0]).toBeGreaterThan(a[0])
    expect(heroEvenAt(at('21.1') - 1)).toBeNull()
    expect(heroEvenAt(at('31.1'))).toBeNull()
    expect(heroEvenAt(at('31.1') - 1)).not.toBeNull()
  })

  it('a plain function of the frame: his size never changes, his length stays inside the approved range, and he moves on every frame as one track', () => {
    let fastest = 0
    for (let n = EVEN_LEAP + 1; n < at('31.1'); n++) {
      const s = heroEvenAt(n)!
      expect(heroEvenAt(n)).toEqual(s)
      expect(s.pose.scale, `frame ${n}`).toBe(SCALE)
      expect(s.pose.stretch).toBeGreaterThanOrEqual(LENGTH.least)
      expect(s.pose.stretch).toBeLessThanOrEqual(LENGTH.most)
      expect(s.limbs).toBe(1)
      expect(s.plain).toBeNull()
      // no frame throws him farther than the leap into the uppercut, the fastest thing in these bars
      const a = spot(n), b = spot(n - 1), step = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      expect(step, `frame ${n}`).toBeLessThan(n <= at('29.1') ? LEAP_MOST : 40)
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
    expect(chin(at('29.1') + 1)[0]).toBeCloseTo(747.2, 6)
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
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, prints.join('\n\n') + '\n')
  })
})
