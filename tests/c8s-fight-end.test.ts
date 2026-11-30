import { describe, expect, it } from 'vitest'
import { LANDED, MARK, fightLiftAt, fightPlaceAt, fightPoseAt } from '../src/boss/fight/choreo'
import { CUE } from '../src/boss/film/cues'
import { bladesAt, hullPointAt, legsAt } from '../src/boss/film/top'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { bossPlaceAt } from '../src/boss/film/act'
import { BUTTON } from '../src/boss/finish/line'
import { LAST } from '../src/boss/tune'
import { feetFor } from '../src/cursor/stand/rig'

type P = readonly number[]
// The middle of his feet on the page, and each foot: page x, page y, px over the floor as it lies under that foot (the film's slabs heave: tests/c8s-fight-floor).
// The arena lays the slab of the finish's place flat from 9640 on; on this branch alone it may still be lifted, and he stands on it either way.
const stood = (f: number): [number, number] => { const p = fightPoseAt(f)!; return [p.x, p.y] }
const feet = (f: number): [number, number, number][] => { const p = fightPoseAt(f)!, k = p.scale ?? 1; const up = fightLiftAt(f); return p.feet.map((t, i) => [p.x + t[0] * k, p.y, t[1] * k + p.ground - up[i]!]) }
const toLine = (p: P, a: P, b: P): number => {
  const dx = b[0]! - a[0]!, dy = b[1]! - a[1]!, t = Math.max(0, Math.min(1, ((p[0]! - a[0]!) * dx + (p[1]! - a[1]!) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p[0]! - a[0]! - t * dx, p[1]! - a[1]! - t * dy)
}
// The boss in plan on a frame: its legs, its blades and the outline of its hull and barrel.
const bossLines = (f: number): [P, P][] => {
  const out: [P, P][] = []
  for (const l of legsAt(f)) { out.push([l.hip, l.knee], [l.knee, l.spike], [l.spike, l.foot]); if (l.point) out.push([l.foot, l.point]) }
  for (const b of bladesAt(f)) out.push([b.root, b.tip])
  const hull = ([[-165, -49], [275, -49], [275, 49], [-165, 49]] as const).map(([fwd, left]) => hullPointAt(f, fwd, left, 121))
  hull.forEach((p, i) => out.push([p, hull[(i + 1) % 4]!]))
  return out
}
const END = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })

describe('round two ends where the finish is built from', () => {
  it('on the frame before ARMS his feet are on the finish\'s own place, (567, 742), and the fight\'s mark is that place', () => {
    expect(Math.hypot(END.x - 567, END.y - 742)).toBeLessThan(1)
    expect([MARK.x, MARK.y]).toEqual([END.x, END.y])
    const [x, y] = stood(CUE.ARMS - 1)
    expect(Math.hypot(x - 567, y - 742)).toBeLessThan(2)
    expect(Math.hypot(x - END.x, y - END.y)).toBeLessThan(0.01)
    for (const t of feet(CUE.ARMS - 1)) expect(Math.abs(t[2])).toBeLessThan(0.01)
  })
  it('he has landed by 9650 and is still to ARMS: no step over 2 px from one frame to the next, of his place, of his middle or of either foot', () => {
    expect(LANDED).toBeLessThanOrEqual(9650)
    for (let f = LANDED; f < CUE.ARMS - 1; f++) {
      const a = stood(f), b = stood(f + 1)
      expect(Math.hypot(a[0] - b[0], a[1] - b[1]), `feet ${f}`).toBeLessThan(0.01)
      feet(f).forEach((t, i) => { const u = feet(f + 1)[i]!; expect(Math.hypot(t[0] - u[0], t[1] - u[1], t[2] - u[2]), `foot ${f}`).toBeLessThan(0.01) })
    }
    for (let f = 9650; f < CUE.ARMS - 1; f++) {
      const a = fightPlaceAt(f)!, b = fightPlaceAt(f + 1)!
      expect(Math.hypot(a[0] - b[0], a[1] - b[1]), `place ${f}`).toBeLessThan(2)
      expect(Math.abs(a[2] - b[2]), `rise ${f}`).toBeLessThan(4)
    }
  })
  it('he gets there by a drawn move, not a glide: when his feet travel he is in the air, but for one skid of 20 to 40 px after the landing', () => {
    let skid = 0, from = 0, to = 0
    for (let f = CUE.FALL; f < CUE.ARMS - 1; f++) {
      const a = stood(f), b = stood(f + 1), step = Math.hypot(a[0] - b[0], a[1] - b[1])
      const down = feet(f).every((t) => t[2] < 3) && feet(f + 1).every((t) => t[2] < 3)
      if (step > 2 && down && f >= 9600) { skid += step; from ||= f; to = f + 1 }
      if (step > 2 && f >= 9574 && f < 9597) throw new Error(`he slides at ${f} while he stands and watches`)
    }
    expect(skid).toBeGreaterThanOrEqual(20)
    expect(skid).toBeLessThanOrEqual(40)
    expect(from).toBeGreaterThanOrEqual(9630)
    expect(to).toBeLessThanOrEqual(LANDED)
    // The two leaps have a wind-up on the floor and are off it for 10 frames or more.
    const up = (f: number): boolean => feet(f).every((t) => t[2] > 12)
    let air = 0
    for (let f = 9599; f <= 9635; f++) if (up(f)) air++
    expect(air).toBeGreaterThanOrEqual(24)
    expect(up(9618)).toBe(false)
  })
  it('his way clears the boss as it falls and lies by 40 px or more in plan, the Submit button\'s box on it by far more than 17 px, and he comes down on no crater', () => {
    let least = Infinity
    for (let f = CUE.FALL; f < CUE.ARMS; f++) {
      const p = stood(f)
      for (const [a, b] of bossLines(f)) least = Math.min(least, toLine(p, a, b))
      // The Submit button lies on the fallen boss, about its middle: the finish's margin box of it is BUTTON (226 by 61 px), turned any way. He stays outside it by 17 px and far more.
      const at = bossPlaceAt(f)
      expect(Math.hypot(p[0] - at.x, p[1] - at.y), `button ${f}`).toBeGreaterThan(Math.hypot(BUTTON[0], BUTTON[1]) / 2 + 17 + 100)
      if (feet(f).every((t) => t[2] < 3)) for (const k of FILM_BREAKS) if (k.thing === 'crater' && k.frame <= f) expect(Math.hypot(k.x - p[0], k.y - p[1]), `crater ${k.arena} at ${f}`).toBeGreaterThan(k.r + 5)
    }
    expect(least).toBeGreaterThan(40)
  })
  it('no foot is planted within 40 px of the stump of pillar.4 at (1384, 352) in the whole round', () => {
    const near: string[] = []
    for (let f = CUE.ROUND2; f < CUE.ARMS; f++) for (const t of feet(f)) if (t[2] < 30 && Math.hypot(t[0] - 1384, t[1] - 352) < 40) near.push(`${f}: ${Math.hypot(t[0] - 1384, t[1] - 352).toFixed(0)} px, ${t[2].toFixed(0)} up`)
    expect(near).toEqual([])
  })
})
