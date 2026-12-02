// Order C8-S9 on Change Note 013: the `down` column of the blows is what the poses give (the boss helper's answers read it: December 2, 16:48Z).
import { describe, expect, it } from 'vitest'
import { FIGHT, fightPlaceAt, fightPoseAt } from '../src/boss/fight/choreo'
import { frameAt } from '../src/boss/fight/score'
import { BLOWS, type Blow } from '../src/cursor/film/blows'

// The limb that lands: the fist or shoe nearest the contact on the frame of the blow, seen from the side (page x and height). Its travel over the last
// frame gives the blow's direction; the share of it that points down is -rise / length (0 level, 1 straight down).
const landing = (b: Blow): { off: number; travel: number; down: number } => {
  const at = (f: number, k: 'hands' | 'feet', i: 0 | 1): [number, number] => {
    const p = fightPoseAt(f)!, s = fightPlaceAt(f)!, v = p[k][i]!
    return [s[0] + FIGHT.scale * (v[0] - p.hip[0]), s[2] + FIGHT.scale * (v[1] - p.hip[1])]
  }
  let best = { off: Infinity, travel: 0, down: 0 }
  for (const k of ['hands', 'feet'] as const) for (const i of [0, 1] as const) {
    const a = at(b.frame, k, i), p = at(b.frame - 1, k, i), off = Math.hypot(a[0] - b.x, a[1] - b.z), travel = Math.hypot(a[0] - p[0], a[1] - p[1])
    if (off < best.off) best = { off, travel, down: travel < 1 ? 0 : -(a[1] - p[1]) / travel }
  }
  return best
}

describe('the `down` column of the blows of round two', () => {
  const rows = BLOWS.filter((b) => b.down !== undefined)

  it('is written on the blows agreed with the boss helper and on no other: the second, third and fourth fist of the flurry (44.2), the hammer (63.4), the heel drop (65.1)', () => {
    const flurry = BLOWS.filter((b) => b.frame > frameAt('44.2') && b.frame < frameAt('44.3')).map((b) => b.frame)
    expect(flurry).toHaveLength(3)
    expect(rows.map((b) => b.frame)).toEqual([...flurry, frameAt('63.4'), frameAt('65.1')])
  })

  it('is a share between 0 and 1, on a fist or a shoe and never on a blast', () => {
    for (const b of rows) {
      expect(b.kind, `frame ${b.frame}`).not.toBe('blast')
      expect(b.down!, `frame ${b.frame}`).toBeGreaterThan(0)
      expect(b.down!, `frame ${b.frame}`).toBeLessThanOrEqual(1)
    }
  })

  it('is the share of the landing limb\'s own travel that points down on the frame of the blow, to 0.06 (the limb is the one at the contact: within 30 px of it)', () => {
    for (const b of rows) {
      const l = landing(b)
      expect(l.off, `frame ${b.frame}: the nearest fist or shoe is ${l.off.toFixed(0)} px from the contact`).toBeLessThan(30)
      expect(l.travel, `frame ${b.frame}: the limb does not move`).toBeGreaterThanOrEqual(1)
      expect(Math.abs(l.down - b.down!), `frame ${b.frame}: written ${b.down}, the pose gives ${l.down.toFixed(2)}`).toBeLessThanOrEqual(0.06)
    }
  })

  it('the first fist of the flurry (44.2) and the drop kick (48.3) come in level or rising and carry none', () => {
    for (const f of [frameAt('44.2'), frameAt('48.3')]) {
      const b = BLOWS.find((x) => x.frame === f)!
      expect(b.down, `frame ${f}`).toBeUndefined()
      expect(landing(b).down, `frame ${f}`).toBeLessThan(0.1)
    }
  })
})
