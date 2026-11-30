import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { HEALTH } from '../src/boss/plan'
import { BEYOND, boltOf, flashOf, framed, lensOf, stormOf } from '../src/arena/beyond'
import { CUE } from '../src/boss/film/cues'

const view = (time: number, o: { form?: number; health?: number; stage?: 0 | 1 | 2; hitAt?: number | null; flatAt?: number | null; fired?: number | null; breaks?: number[] } = {}): BossView =>
  ({
    time,
    boss: { x: 960, y: 550, form: o.form ?? 1, health: o.health ?? HEALTH, stage: o.stage ?? 0, hitAt: o.hitAt ?? null, big: o.fired == null ? null : { firedAt: o.fired } },
    arrow: { x: 960, y: 900, flat: 0, flatAt: o.flatAt ?? null },
    breaks: (o.breaks ?? []).map((at, id) => ({ id, at, x0: 0, y0: 0, x1: 100, y1: 0, width: 130 })),
    hits: []
  }) as unknown as BossView

describe('the film sky and far ground', () => {
  it('has no lightning before a hit, the first stroke at the hit, and none long after', () => {
    expect(flashOf(view(3)).k).toBe(0)
    expect(flashOf(view(4.99, { breaks: [5] })).k).toBe(0)
    const at = flashOf(view(5, { breaks: [5] }))
    expect(at.k).toBeCloseTo(BEYOND.flash.strokes[0][2])
    expect(at.at).toBe(5)
    expect(flashOf(view(5.12, { breaks: [5] })).k).toBeCloseTo(BEYOND.flash.strokes[1][2], 1)
    expect(flashOf(view(7, { breaks: [5] })).k).toBe(0)
  })

  it('answers the arrow struck flat and the big gun with all three strokes, and the boss struck with one weaker stroke', () => {
    expect(flashOf(view(8, { flatAt: 8 })).k).toBeGreaterThan(0.9)
    expect(flashOf(view(8, { fired: 8 })).k).toBeGreaterThan(0.9)
    expect(flashOf(view(8.13, { fired: 8 })).k).toBeGreaterThan(0.5)
    expect(flashOf(view(8, { hitAt: 8 })).k).toBeCloseTo(0.5)
    expect(flashOf(view(8.13, { hitAt: 8 })).k).toBeLessThan(0.05)
    expect(flashOf(view(8.01, { breaks: [2], hitAt: 8 })).at).toBe(8)
  })

  it('gives the same answer to the same view', () => {
    const v = view(5.03, { breaks: [5, 4.2], hitAt: 4.9 })
    expect(flashOf(v)).toEqual(flashOf(v))
    expect(stormOf(v)).toEqual(stormOf(v))
  })

  it('has no ash and no embers until the boss has formed, then more as the bar empties', () => {
    expect(stormOf(view(1, { form: 0 }))).toEqual({ amount: 0 })
    const full = stormOf(view(9)), half = stormOf(view(9, { health: HEALTH / 2, stage: 1 })), none = stormOf(view(9, { health: 0, stage: 2 }))
    expect(full.amount).toBeGreaterThan(0)
    expect(half.amount).toBeGreaterThan(full.amount)
    expect(none.amount).toBeCloseTo(1)
  })

  it('says where on the page the hit it answers was', () => {
    const f = flashOf(view(5, { breaks: [5] }))
    expect([f.x, f.y]).toEqual([50, 0])
    const g = flashOf(view(8, { hitAt: 8 }))
    expect([g.x, g.y]).toEqual([960, 550])
  })

  it('strikes on the beats of the film only, each one thing that stands, clear of the arrow, of the body of the boss and of the health bar', () => {
    const b = BEYOND.bolt
    const far = view(100, {})
    far.boss.x = far.boss.y = far.arrow.x = far.arrow.y = -5000
    expect(boltOf(null, far).k).toBe(0)
    expect(boltOf(CUE.FORMED - 1, far).k).toBe(0)
    expect(boltOf(CUE.SLAM + 40, far).k).toBe(0)
    b.at.forEach((s, n) => {
      const at = CUE[s.cue] + s.after
      const first = boltOf(at, far)
      const drawn = lensOf(at, far) === null
      expect([first.k, first.n, first.live, first.since]).toEqual([1, n, drawn, 0])
      expect(boltOf(at + b.lives - 1, far).live).toBe(drawn)
      expect(boltOf(at + b.lives, far).live).toBe(false)
      if (s.big) expect(boltOf(at + b.again[0], far).k).toBeCloseTo(b.again[1])
      else expect(boltOf(at + b.again[0], far).k).toBeLessThan(0.2)
      for (const arrow of [{ x: first.x, y: first.y }, { x: 960, y: 900 }, { x: 248, y: 522 }, { x: 1400, y: 500 }]) {
        const v = view(100, {})
        v.arrow.x = arrow.x
        v.arrow.y = arrow.y
        const hit = boltOf(at, v)
        if (hit.k === 0) continue
        expect(Math.hypot(hit.x - arrow.x, hit.y - arrow.y)).toBeGreaterThanOrEqual(b.clear)
        expect(Math.hypot(hit.x - v.boss.x, hit.y - v.boss.y)).toBeGreaterThanOrEqual(b.body)
        expect(hit.y < 220 && hit.x > 480 && hit.x < 1440).toBe(false)
      }
      const moved = view(100, {})
      moved.arrow.x = first.x
      moved.arrow.y = first.y
      expect(boltOf(at, moved).x === first.x && boltOf(at, moved).y === first.y).toBe(false)
    })
    expect(b.at.filter((s) => CUE[s.cue] < CUE.POWERUP).length).toBeLessThan(b.at.filter((s) => CUE[s.cue] >= CUE.POWERUP).length)
    expect(boltOf(CUE.SLAM, far)).toEqual(boltOf(CUE.SLAM, far))
  })

  it('draws a bolt whose trunk is 6 to 10 px wide at its brightest and thins, with two to four branches, that is full for three frames and strikes again weaker two frames later, a hot point, and tendrils that stay clear of the arrow', () => {
    const b = BEYOND.bolt
    expect(b.full).toBe(3)
    expect(b.again[0] - b.full).toBe(2)
    expect(b.again[1]).toBeLessThan(1)
    expect(b.lives).toBeGreaterThan(b.again[0])
    const trunk = 2 * b.core * Math.sqrt(Math.LN2)
    expect(trunk).toBeGreaterThanOrEqual(6)
    expect(trunk).toBeLessThanOrEqual(10)
    expect(b.taper).toBeGreaterThan(0)
    expect(b.taper).toBeLessThan(1)
    expect(b.forks).toBeGreaterThanOrEqual(2)
    expect(b.forks).toBeLessThanOrEqual(4)
    expect(b.wide).toBeGreaterThan(b.core * 4)
    expect(BEYOND.land.flare).toBeLessThanOrEqual(60)
    expect(b.clear - b.floor.long[1] * Math.hypot(1, b.floor.sway)).toBeGreaterThanOrEqual(60)
    expect(b.clear - BEYOND.land.flare / 2).toBeGreaterThanOrEqual(60)
  })

  it('strikes the first thing of its list the guards let through: not within reach of the arrow, not a pillar that has fallen nor a corner gun a break has passed through, and still a thing', () => {
    const b = BEYOND.bolt
    const v = view(100, { breaks: [] })
    v.boss.x = v.boss.y = v.arrow.x = v.arrow.y = -5000
    const first = boltOf(CUE.ARMS, v)
    expect([first.x, first.y, first.z]).toEqual([598, 438, 0])
    v.arrow.x = 598
    v.arrow.y = 438
    const whole = boltOf(CUE.ARMS, v)
    expect(whole.z).toBe(b.gunHigh)
    const broken = { ...v, breaks: [{ id: 1, at: 60, x0: whole.x - 100, y0: whole.y, x1: whole.x + 100, y1: whole.y, width: 60 }] } as unknown as BossView
    const last = boltOf(CUE.ARMS, broken)
    expect([last.k, last.x, last.y, last.z]).toEqual([1, 745, 805, 0])
    v.arrow.x = v.arrow.y = -5000
    const top = boltOf(CUE.ARMS + 78, v)
    expect(top.z).toBe(210)
    const fallen = { ...v, breaks: [{ id: 0, at: 50, x0: top.x - 75, y0: top.y, x1: top.x + 75, y1: top.y, width: 130 }] } as unknown as BossView
    const next = boltOf(CUE.ARMS + 78, fallen)
    expect([next.x, next.y, next.z]).toEqual([598, 438, 0])
    for (const s of b.at) expect(typeof s.to[s.to.length - 1]).toBe('object')
  })

  it('under a low lens of the film draws a bolt only on a thing that stands in the middle two thirds of the picture, under the health bar, and draws none where no thing does', () => {
    const b = BEYOND.bolt, s = b.seen
    expect(s.x[0]).toBeGreaterThanOrEqual(320 / 1920)
    expect(s.x[1]).toBeLessThanOrEqual(1600 / 1920)
    expect(s.y[0] * b.bar.high).toBeGreaterThan(b.bar.y)
    let low = 0, drawn = 0
    for (const strike of b.at) {
      const frame = CUE[strike.cue] + strike.after
      const v = view(100, { breaks: [] })
      const lens = lensOf(frame, v)
      const hit = boltOf(frame, v)
      expect(hit.n).toBeGreaterThanOrEqual(0)
      if (!lens) {
        expect(hit.live).toBe(true)
        continue
      }
      low++
      expect(hit.live).toBe(framed(lens, hit, v, true, hit.n) !== null)
      if (!hit.live) continue
      drawn++
      const p = lens(hit.x, hit.y, hit.z)!
      expect(p[0] * 1920).toBeGreaterThanOrEqual(320)
      expect(p[0] * 1920).toBeLessThanOrEqual(1600)
      expect(p[1] * 1080).toBeGreaterThan(b.bar.y)
      expect(boltOf(frame + b.lives - 1, v).x).toBe(hit.x)
    }
    expect(low).toBeGreaterThan(0)
    expect(drawn).toBeGreaterThan(0)
    const far = view(100, { breaks: [] })
    far.boss.x = far.boss.y = far.arrow.x = far.arrow.y = -5000
    const none = boltOf(CUE.STAGE2, far)
    expect([none.k, none.live]).toEqual([1, lensOf(CUE.STAGE2, far) === null])
  })

  it('draws the far ground as distance: dimmer far out, cooled in stretches, gone into the haze behind the health bar, and no brighter in round one than after it', () => {
    const f = BEYOND.field, s = BEYOND.skirt
    expect(f.glow[1]).toBeLessThan(f.glow[0] / 3)
    expect(f.from).toBeLessThan(f.to)
    expect(f.crust).toBeLessThan(0.5)
    expect(f.hazed).toBeGreaterThan(0.6)
    expect(Math.max(...f.haze)).toBeLessThan(0.2)
    const bar = { x0: 590, x1: 1333, y1: 137 }, wide = 1920, high = 1080
    expect(f.side[1] * wide).toBeLessThanOrEqual(bar.x0)
    expect((1 - f.side[1]) * wide).toBeGreaterThanOrEqual(bar.x1)
    expect((1 - f.top[1]) * high).toBeGreaterThanOrEqual(bar.y1)
    expect(f.sky[1]).toBeLessThan(1)
    expect(s.small).toBeLessThan(1)
    expect(s.turn).toBeGreaterThan(0.9)
    expect(s.cold).toBeLessThan(1)
    expect(Math.max(...s.lit)).toBeLessThan(f.vein[0] * f.glow[0])
  })

  it('is made by the ground only in a frame of the real film, beside the ground and not under it, and reads no clock and no chance of its own', () => {
    const ground = fs.readFileSync('src/arena/index.ts', 'utf8')
    expect(ground).toMatch(/if \(filmFrameNow\(\) !== null && root\.parent\) \{\s*if \(!beyond\) beyond = makeBeyond\(seed\)\s*if \(beyond\.object\.parent !== root\.parent\) root\.parent\.add\(beyond\.object\)/)
    expect(ground.match(/makeBeyond\(/g)).toHaveLength(1)
    expect(ground).not.toMatch(/root\.add\(\(?beyond/)
    const own = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(own).not.toMatch(/Math\.random|Date\.now|performance\.now/)
  })

  it('sinks the plates of the far ground out of sight before the film looks from 36 degrees above', () => {
    const k = BEYOND.skirt
    expect(k.above[0]).toBeLessThan(k.above[1])
    expect(k.above[1]).toBeLessThan((36 * Math.PI) / 180)
    expect(k.sinks).toBeGreaterThan(k.up + k.thick - k.bed)
    const own = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(own).toContain('plates.visible = sunk < 1')
  })
})
