// The hero under the second clock of the fight scene (src/scenes/fight/kit/fight-hero-even.ts): bars 21 to 28 are the carried keys frame for frame,
// the bar line of 29 is one frame of one track, every blow he lands in bars 29 to 32 is on its point of the machine on its beat, and where he is
// struck the numbers of the strike test hold. The machine here is the file's own stand-in. No typed frame: places are asked by bar and beat.
// With ZZ_OUT set the prints of the seven frames about each contact are written to that file (for a mail; never kept in the tree).
import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as cut55 from '../src/scenes/fight/clock'
import { at, today } from '../src/scenes/fight/clock/plan53'
import { EVEN_BLOWS, EVEN_CONTACTS, EVEN_SPAN, evenHull, heroEvenAt, heroEvenLimb, heroEvenPoints, heroEvenSpot } from '../src/scenes/fight/kit/fight-hero-even'
import { heroAt } from '../src/scenes/fight/kit/fight-hero-keys'
import { LENGTH, SCALE } from '../src/scenes/fight/kit/fight-moves'
import { strikePrint, strikeRows, strikeVerdict, type P3 } from '../src/scenes/fight/kit/fight-strike'

const p3 = (v: readonly number[]): P3 => [v[0]!, v[1]!, v[2]!]
const spot = (n: number): P3 => { const s = heroEvenSpot(n)!; return [s.x, s.y, s.z] }
// The line of his body on a frame: feet, middle, head, and from one hand to the other.
const line = (n: number): P3[] => { const p = heroEvenPoints(n)!; return [p3(p.middle), p3(p.feet), p3(p.middle), p3(p.head), p3(p.middle), p3(p.hands[0]), p3(p.hands[1])] }
const prints: string[] = []

describe('the hero under the second clock of the fight scene, bars 21 to 32', () => {
  it('bars 21 to 28 are the carried keys, frame for frame; the bar line of 29 is one frame of one track; outside them he is not answered for', () => {
    expect(EVEN_SPAN).toEqual({ from: at('29.1'), to: at('33.1') })
    for (let n = at('21.1'); n < at('29.1'); n++) expect(heroEvenAt(n), `frame ${n}`).toEqual(heroAt(today(n)!.frame))
    expect(today(at('21.1'))!.frame).toBe(cut55.at('17.1'))
    expect(heroEvenAt(at('29.1'))).toEqual(heroAt(cut55.at('25.1')))
    expect(heroEvenAt(at('29.1') - 0.5)).toEqual(heroAt(cut55.at('25.1') - 0.5))
    expect(heroEvenAt(at('21.1') - 1)).toBeNull()
    expect(heroEvenAt(at('33.1'))).toBeNull()
    expect(heroEvenAt(at('33.1') - 1)).not.toBeNull()
  })

  it('a plain function of the frame: his size never changes, his length stays inside the approved range, and he moves on every frame as one track', () => {
    for (let n = at('29.1'); n < at('33.1'); n++) {
      const s = heroEvenAt(n)!
      expect(heroEvenAt(n)).toEqual(s)
      expect(s.pose.scale, `frame ${n}`).toBe(SCALE)
      expect(s.pose.stretch).toBeGreaterThanOrEqual(LENGTH.least)
      expect(s.pose.stretch).toBeLessThanOrEqual(LENGTH.most)
      expect(s.limbs).toBe(1)
      expect(s.plain).toBeNull()
      // no frame throws him farther than the fastest thing in these bars (the last frame of the carried dash into the uppercut)
      const a = spot(n), b = spot(n - 1)
      expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `frame ${n}`).toBeLessThan(n === at('29.1') ? 60 : 40)
    }
    const half = heroEvenSpot(at('31.3') + 2.5)!, a = spot(at('31.3') + 2), b = spot(at('31.3') + 3)
    expect(half.x).toBeGreaterThan(Math.min(a[0], b[0]) - 1e-9)
    expect(half.x).toBeLessThan(Math.max(a[0], b[0]) + 1e-9)
  })

  it('every blow he lands is on its beat and ON its point of the machine on that frame, out of a wind-up that is not yet there the frame before', () => {
    expect(EVEN_BLOWS.map((b) => b.at)).toEqual(['29.1', '29.3+', '30.2+', '30.3', '30.3+', '30.4'])
    for (const b of EVEN_BLOWS) {
      const c = at(b.at), point = (n: number): P3 => p3(evenHull(n, b.point[0], b.point[1], b.point[2])), limb = (n: number): P3 => p3(heroEvenLimb(n, b.limb)!)
      // the struck body here is the machine's point (its stand-in); the striking point is his limb
      const rows = strikeRows({ contact: c, body: (n) => [point(n)], striker: limb }), v = strikeVerdict(rows)
      expect(rows[3]!.gap, b.at).toBeLessThan(1e-6)
      expect(rows[2]!.gap!, b.at).toBeGreaterThan(30)
      expect(rows[1]!.gap!, b.at).toBeGreaterThan(rows[2]!.gap!)
      // on the stand-in the point is still before, gone after, and goes the way his limb came in
      expect(v, b.at).toMatchObject({ contact: true, hard: true, away: true, holds: true })
      prints.push(strikePrint(`HIS BLOW of ${b.at}: his ${b.limb === 'shoe' ? 'shoe' : b.limb === 'top' ? 'raised fist' : 'fist'} (the striking point) on a point of the machine (a STAND-IN for the machine)`, 'plan53', rows, 'its point'))
    }
    expect(EVEN_CONTACTS.map((c) => [c.at, c.frame, c.kind])).toEqual([
      ['29.1', at('29.1'), 'punch'], ['29.3+', at('29.3+'), 'kick'], ['30.2+', at('30.2+'), 'punch'], ['30.3', at('30.3'), 'punch'], ['30.3+', at('30.3+'), 'punch'], ['30.4', at('30.4'), 'punch'],
      ['31.3', at('31.3'), 'taken'], ['31.4+', at('31.4+'), 'land'], ['32.3', at('32.3'), 'taken'], ['32.4', at('32.4'), 'punch']
    ])
  })

  it('where he is struck (the swipe of 31.3, the slam of 32.3) the numbers hold: touched on the frame, from still to gone, away from the striker', () => {
    // STAND-INS for the striking points, which are the machine's owner's to give: the foreleg's edge comes at him from the machine's side and from
    // above and is on his body on the beat; the foot's underside comes straight down onto his raised hands and shoe.
    const swipe = at('31.3'), slam = at('32.3')
    const body31 = spot(swipe), hands32 = p3(heroEvenPoints(slam)!.guard)
    const foreleg = (n: number): P3 => { const k = Math.min(0, n - swipe); return [body31[0] + 10 - 46 * k, body31[1] - 8, body31[2] + 6 - 14 * k] }
    const foot = (n: number): P3 => { const k = Math.min(0, n - slam); return [hands32[0], hands32[1], hands32[2] - 90 * k - (n > slam ? Math.min(2, n - slam) * 6 : 0)] }
    const a = strikeRows({ contact: swipe, body: line, middle: spot, striker: foreleg, reach: 16 }), b = strikeRows({ contact: slam, body: line, middle: spot, striker: foot, reach: 4 })
    for (const [name, rows] of [['31.3', a], ['32.3', b]] as const) {
      const v = strikeVerdict(rows)
      expect(v, name).toMatchObject({ contact: true, hard: true, away: true, holds: true })
      expect(rows[2]!.speed, name).toBe(0)
      expect(rows[4]!.speed, name).toBeGreaterThan(5)
    }
    // off the swipe he goes at one even speed toward the gun, down the page and to its left, and is on the floor by the gun on 31.4+
    expect(a[4]!.speed).toBeGreaterThan(14)
    expect(spot(swipe + 3)[0]).toBeLessThan(body31[0])
    expect(spot(swipe + 3)[1]).toBeGreaterThan(body31[1])
    expect(spot(at('31.4+'))[0]).toBeLessThan(200)
    prints.push(strikePrint('THE SWIPE of 31.3 on him (the striking point is a STAND-IN for the foreleg)', 'plan53', a))
    prints.push(strikePrint('THE SLAM of 32.3 on him (the striking point is a STAND-IN for the foot)', 'plan53', b))
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, prints.join('\n\n') + '\n')
  })
})
