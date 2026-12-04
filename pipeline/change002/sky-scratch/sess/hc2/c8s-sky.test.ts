import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { HEALTH } from '../src/boss/plan'
import { BEYOND, boltOf, channelOf, figureAt, flashOf, framed, lensOf, offFigure, platesOut, pulses, stormOf, strikes, type Lens, type Seen, type Spot } from '../src/arena/beyond'
import { CUE } from '../src/boss/film/cues'
import { ROWS } from '../src/boss/film/shots'

const view = (time: number, o: { form?: number; health?: number; stage?: 0 | 1 | 2; hitAt?: number | null; flatAt?: number | null; fired?: number | null; breaks?: number[] } = {}): BossView =>
  ({
    time,
    boss: { x: 960, y: 550, form: o.form ?? 1, health: o.health ?? HEALTH, stage: o.stage ?? 0, hitAt: o.hitAt ?? null, big: o.fired == null ? null : { firedAt: o.fired } },
    arrow: { x: 960, y: 900, flat: 0, flatAt: o.flatAt ?? null },
    breaks: (o.breaks ?? []).map((at, id) => ({ id, at, x0: 0, y0: 0, x1: 100, y1: 0, width: 130 })),
    hits: []
  }) as unknown as BossView

// Where the arrow and the boss stand on the page through the film's power-up, read from the film at frame 8811.
const STOOD = { arrow: { x: 310, y: 421 }, boss: { x: 960, y: 548 } }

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
      expect(boltOf(at + b.again[0], far).k).toBeCloseTo(b.again[1])
      for (const arrow of [{ x: first.x, y: first.y }, { x: 960, y: 900 }, { x: 248, y: 522 }, { x: 1400, y: 500 }]) {
        const v = view(100, {})
        v.arrow.x = arrow.x
        v.arrow.y = arrow.y
        const hit = boltOf(at, v)
        if (hit.k === 0) continue
        expect(Math.hypot(hit.x - arrow.x, hit.y - arrow.y)).toBeGreaterThanOrEqual(b.clear)
        expect(Math.hypot(hit.x - v.boss.x, hit.y - v.boss.y)).toBeGreaterThanOrEqual(b.body)
        if (hit.high > 0) expect(Math.hypot(hit.x - 960, hit.y - 540)).toBeGreaterThan(Math.hypot(960, 540))
        else expect(hit.y < 220 && hit.x > 480 && hit.x < 1440).toBe(false)
      }
      const moved = view(100, {})
      moved.arrow.x = first.x
      moved.arrow.y = first.y
      expect(boltOf(at, moved).x === first.x && boltOf(at, moved).y === first.y).toBe(false)
    })
    expect(b.at.filter((s) => CUE[s.cue] < CUE.POWERUP).length).toBeLessThan(b.at.filter((s) => CUE[s.cue] >= CUE.POWERUP).length)
    expect(boltOf(CUE.SLAM, far)).toEqual(boltOf(CUE.SLAM, far))
  })

  it('draws a far bolt as lightning: 8 to 14 straight pieces of unequal length that all run downward, with sharp turns of which none is over 60 degrees and uneven light, small kinks between the turns, one fork a third of the height long and one to three short ones, all thinner than the trunk and ending in the air, a hard white core 3 to 5 px wide that marks itself sharp for the lens, with a narrow blue-violet glow, 3 frames, dark for 4, then 2 weaker frames on the same way, the same on any order of drawing, and from above tendrils that stay clear of the arrow', () => {
    const b = BEYOND.bolt
    expect(b.full).toBeGreaterThanOrEqual(2)
    expect(b.full).toBeLessThanOrEqual(3)
    expect(b.again[0] - b.full).toBeGreaterThanOrEqual(3)
    expect(b.again[0] - b.full).toBeLessThanOrEqual(5)
    expect(b.lives - b.again[0]).toBeGreaterThanOrEqual(1)
    expect(b.lives - b.again[0]).toBeLessThanOrEqual(2)
    expect(b.again[1]).toBeLessThan(1)
    const core = 2 * b.core
    expect(core).toBeGreaterThanOrEqual(3)
    expect(core).toBeLessThanOrEqual(5)
    expect(b.sharp[0]).toBeLessThan(1)
    expect(b.forkThin[0]).toBeLessThan(0.75)
    expect(b.forkThin[1]).toBeLessThan(b.forkThin[0])
    expect(b.wide).toBeLessThanOrEqual(16)
    expect(b.halo[2]).toBeGreaterThan(b.halo[0] * 2)
    expect(b.halo[0]).toBeGreaterThan(b.halo[1])
    for (let key = 0; key < 16; key++) {
      const path = channelOf(key, 1800, 400, b.under, 0.7, 900)
      expect(channelOf(key, 1800, 400, b.under, 0.7, 900)).toEqual(path)
      const pieces = path.main.length - 1
      expect(pieces).toBeGreaterThanOrEqual(8)
      expect(pieces).toBeLessThanOrEqual(14)
      expect(path.main[pieces]).toEqual([1800, 400, b.under])
      const long = path.main.slice(1).map((q, i) => Math.hypot(q[0]! - path.main[i]![0]!, q[1]! - path.main[i]![1]!, q[2]! - path.main[i]![2]!))
      expect(Math.max(...long) / Math.min(...long)).toBeGreaterThan(1.5)
      let sharp = 0
      for (let i = 1; i < pieces; i++) {
        const u = [0, 1, 2].map((a) => path.main[i]![a]! - path.main[i - 1]![a]!), w = [0, 1, 2].map((a) => path.main[i + 1]![a]! - path.main[i]![a]!)
        if (Math.acos((u[0]! * w[0]! + u[1]! * w[1]! + u[2]! * w[2]!) / (Math.hypot(...u) * Math.hypot(...w))) > 0.5) sharp++
      }
      expect(sharp).toBeGreaterThanOrEqual(3)
      const turned = (line: number[][]): number => {
        let most = 0
        for (let i = 1; i < line.length - 1; i++) {
          const u = [0, 1, 2].map((a) => line[i]![a]! - line[i - 1]![a]!), w = [0, 1, 2].map((a) => line[i + 1]![a]! - line[i]![a]!)
          most = Math.max(most, Math.acos(Math.min(1, (u[0]! * w[0]! + u[1]! * w[1]! + u[2]! * w[2]!) / (Math.hypot(...u) * Math.hypot(...w)))))
        }
        return most
      }
      expect(turned(path.main)).toBeLessThan(Math.PI / 3)
      expect(turned(path.fine)).toBeLessThan(Math.PI / 3)
      for (const fork of path.forks) {
        expect(turned(fork)).toBeLessThan(Math.PI / 3)
        expect(fork[fork.length - 1]![2]!).toBeGreaterThan(b.under + (900 - b.under) * 0.1)
      }
      for (let i = 1; i < path.fine.length; i++) expect(path.fine[i]![2]!).toBeLessThan(path.fine[i - 1]![2]!)
      expect(Math.max(...path.bright) - Math.min(...path.bright)).toBeGreaterThan(0.15)
      expect(path.forks.length).toBeGreaterThanOrEqual(2)
      expect(path.forks.length).toBeLessThanOrEqual(4)
      const reach = path.forks.map((fork) => Math.hypot(fork[fork.length - 1]![0]! - fork[0]![0]!, fork[fork.length - 1]![1]! - fork[0]![1]!, fork[fork.length - 1]![2]! - fork[0]![2]!) / (900 - b.under))
      expect(reach[0]).toBeGreaterThanOrEqual(1 / 3)
      for (const far of reach.slice(1)) expect(far).toBeLessThan(0.25)
      expect(path.fine[0]).toEqual(path.main[0])
      expect(path.fine[path.fine.length - 1]).toEqual(path.main[pieces])
      expect(path.fine.length).toBeGreaterThan(path.main.length * 1.5)
      expect(path.fine.length - 1 + path.forks.reduce((sum, fork) => sum + fork.length - 1, 0)).toBeLessThanOrEqual(b.most)
      const steps = path.fine.slice(1).map((q, i) => Math.hypot(q[0]! - path.fine[i]![0]!, q[1]! - path.fine[i]![1]!, q[2]! - path.fine[i]![2]!) / (900 - b.under))
      expect(steps.reduce((sum, v) => sum + v, 0) / steps.length).toBeLessThan(0.09)
    }
    expect(b.foot[0]).toBeLessThan(0.5)
    expect(BEYOND.land.flare).toBeLessThanOrEqual(60)
    expect(b.clear - b.floor.long[1] * Math.hypot(1, b.floor.sway)).toBeGreaterThanOrEqual(60)
    expect(b.clear - BEYOND.land.flare / 2).toBeGreaterThanOrEqual(60)
  })

  it('winds the deck up from ARMS to FIRE: it turns by more than a third of a turn round the point above the arrow, opens there on a ring that grows, is lit blue-white from below, takes less of the sky away than before, and at FIRE the flare lights its under-side for 3 frames', () => {
    const w = BEYOND.wind
    expect(w.turn).toBeGreaterThan((Math.PI * 2) / 3)
    expect(w.open[1]).toBeGreaterThan(w.open[0] * 2)
    expect(w.lit[2]).toBeGreaterThan(w.lit[0])
    expect(Math.min(...w.lit)).toBeGreaterThan(0.5)
    expect(w.flare[2]).toBe(3)
    expect(w.flare[1]).toBeGreaterThan(BEYOND.deck.patch[1])
    expect(BEYOND.deck.charge).toBeLessThanOrEqual(0.3)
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

  it('under a low lens of the film draws a bolt only as far lightning whose foot stands behind the arena, below its floor, inside the picture and under the health bar, clear of the boss and the arrow, and keeps the flash alone where no such foot is seen', () => {
    const b = BEYOND.bolt, s = b.seen
    expect(s.x[0]).toBeGreaterThanOrEqual(0.1)
    expect(s.x[1]).toBeLessThanOrEqual(0.9)
    expect(s.out[0]).toBeLessThanOrEqual(s.x[0])
    expect(s.out[1]).toBeGreaterThanOrEqual(s.x[1])
    expect(Math.min(...b.rings)).toBeGreaterThan(Math.hypot(960, 540) + 200)
    expect(b.under).toBeLessThan(0)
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
      expect(hit.live).toBe(hit.high > 0)
      if (!hit.live) continue
      drawn++
      expect(framed(lens, hit, v, true, hit.n)).toEqual({ turn: hit.turn, high: hit.high })
      expect(b.rings.some((r) => Math.abs(Math.hypot(hit.x - 960, hit.y - 540) - r) < 1e-6)).toBe(true)
      expect(hit.z).toBe(b.under)
      const p = lens(hit.x, hit.y, hit.z)!
      expect(p[0]).toBeGreaterThanOrEqual(s.x[0])
      expect(p[0]).toBeLessThanOrEqual(s.x[1])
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

  it('answers the power-up: three strikes beside the arrow at its pulses, each foot on the floor 150 to 300 px from him and off the boss, the opening over him growing and its gold stronger at a pulse; no disc of light on the floor', () => {
    const b = BEYOND.bolt, po = BEYOND.pool, at = pulses()
    expect(at).toHaveLength(3)
    expect(po.pulses).toHaveLength(3)
    for (const [i, frame] of at.entries()) {
      expect(frame).toBeGreaterThan(CUE.POWERUP + po.come)
      expect(frame).toBeLessThan(CUE.ROUND2 - b.lives)
      if (i > 0) expect(frame - at[i - 1]!).toBeGreaterThan(b.lives)
    }
    expect(strikes().filter((s) => s.near).map((s) => s.frame)).toEqual(at)
    expect(strikes().filter((s) => !s.near)).toHaveLength(b.at.length)
    expect(b.near.him[0]).toBeGreaterThanOrEqual(100)
    expect(Math.max(...b.near.ring)).toBeLessThanOrEqual(300)
    expect(Math.min(...b.near.ring)).toBeGreaterThanOrEqual(150)
    let drawn = 0
    for (const frame of at) {
      const v = view(100, { breaks: [] })
      Object.assign(v.arrow, STOOD.arrow)
      Object.assign(v.boss, STOOD.boss)
      const lens = lensOf(frame, v)
      expect(lens).not.toBeNull()
      const hit = boltOf(frame, v)
      expect(strikes()[hit.n]!.near).toBe(true)
      expect(hit.live).toBe(true)
      expect(hit.z).toBe(0)
      drawn++
      const far = Math.hypot(hit.x - v.arrow.x, hit.y - v.arrow.y)
      expect(far).toBeGreaterThanOrEqual(150)
      expect(far).toBeLessThanOrEqual(300)
      expect(Math.hypot(hit.x - v.boss.x, hit.y - v.boss.y)).toBeGreaterThanOrEqual(b.body)
      expect(framed(lens!, hit, v, true, hit.n, true)).toEqual({ turn: hit.turn, high: hit.high })
      expect(boltOf(frame + b.lives - 1, v).x).toBe(hit.x)
    }
    expect(drawn).toBe(3)
    expect(po.open[1]).toBeGreaterThan(po.open[0])
    expect(po.pulse[0]).toBeGreaterThan(0)
    expect(b.near.room).toBeGreaterThan(BEYOND.deck.wide)
    expect('low' in po).toBe(false)
    expect(fs.readFileSync('src/arena/beyond.ts', 'utf8')).not.toMatch(/floorGold/)
  })

  it('a strike beside the arrow lights the room in full for 2 frames, then fades to nothing over 4, with no second flicker while its bolt still stands, and lights the floor round its foot more than the rest of the room', () => {
    const b = BEYOND.bolt
    expect(b.near.lit).toEqual([2, 4])
    expect(b.near.room).toBeLessThan(0.7)
    expect(b.near.splash[0]).toBeGreaterThan(Math.max(...b.near.ring))
    expect(b.near.splash[1]).toBeGreaterThan(0)
    for (const frame of pulses()) {
      const v = view(100, { breaks: [] })
      Object.assign(v.arrow, STOOD.arrow)
      Object.assign(v.boss, STOOD.boss)
      const ks = Array.from({ length: b.lives }, (_, i) => boltOf(frame + i, v))
      expect(ks.every((h) => strikes()[h.n]!.near && h.live)).toBe(true)
      expect(ks.slice(0, 2).map((h) => h.k)).toEqual([1, 1])
      for (let i = 2; i <= 5; i++) expect(ks[i]!.k).toBeLessThan(ks[i - 1]!.k)
      expect(ks.slice(5).every((h) => h.k === 0)).toBe(true)
    }
  })

  it('the tear along the beam is a long narrow rent laid where a lens beside the beam sees it, with a ragged lip and a light from the beam\'s far end', () => {
    const bl = BEYOND.blow
    expect(bl.wide).toBeLessThanOrEqual(600)
    expect(bl.wide * bl.tear[0]).toBeGreaterThanOrEqual(10000)
    expect(bl.seen).toBeGreaterThan(bl.wide * 3)
    expect(bl.rag[0]).toBeLessThan(1700)
    expect(bl.far[2]).toBeGreaterThan(0)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/max\(\$\{BEYOND\.blow\.seen\.toFixed\(1\)\} - abs\(beside\), 0\.0\) \* uBlow\.z/)
  })

  it('the pulses throw a warm light on the room from the arrow\'s side, stronger at a pulse than between; the bolt at POWERUP is thinner toward its tip and its long fork drawn half as long', () => {
    const po = BEYOND.pool
    expect(po.lamp.strong[0]).toBeGreaterThan(0)
    expect(po.lamp.strong[1]).toBeGreaterThanOrEqual(1)
    const n = BEYOND.bolt.at.findIndex((s) => s.cue === 'POWERUP')
    const own = BEYOND.bolt.at[n]!
    expect('taper' in own && own.taper).toEqual([1.5, 0.5])
    expect('tail' in own && own.tail).toBe(0.5)
    expect(BEYOND.bolt.at.filter((s) => 'taper' in s || 'tail' in s)).toHaveLength(1)
    expect(fs.readFileSync('src/arena/beyond.ts', 'utf8')).toMatch(/fork === path\.forks\[0\] \? Math\.ceil\(\(fork\.length - 1\) \* tail\)/)
  })

  it('answers the finishing blast: the blown ring is drawn out along the beam into a tear that stays open after GONE, the cloud banked along it is lit blue-white and no ember is drawn 6 px wide or wider', () => {
    const bl = BEYOND.blow
    expect(bl.tear[0]).toBeGreaterThanOrEqual(3)
    expect(bl.tear[1]).toBeGreaterThan(0)
    expect('closes' in bl).toBe(false)
    expect(bl.rim[2]).toBeGreaterThan(bl.rim[0])
    expect(BEYOND.ember.most * 1080).toBeLessThan(6)
    const code = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(code).toMatch(/const blown = line && since >= 0 \? 1 : 0/)
    expect(code).toMatch(/float tb = length\(vec2\(dot\(rel, uTearDir\) \/ uTear\.x/)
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

  it('leaves the plates of the far ground out of every row of the film that starts from 36 degrees above or more, keeps them in every row that starts at 18 degrees or less, and changes them on a cut only', () => {
    expect(BEYOND.skirt.above).toBeLessThan(36)
    expect(BEYOND.skirt.above).toBeGreaterThan(18)
    expect(platesOut(null)).toBe(false)
    let out = 0, kept = 0
    for (const row of ROWS) {
      if (!row.a || row.until <= row.from) continue
      const least = row.a.el
      const first = platesOut(row.from)
      for (let f = row.from; f < row.until; f++) expect(platesOut(f)).toBe(first)
      if (least >= 36) expect(first).toBe(true)
      if (least <= 18) expect(first).toBe(false)
      if (first) out++
      else kept++
    }
    expect(out).toBeGreaterThan(0)
    expect(kept).toBeGreaterThan(0)
  })
  it('the strike at ROUND2 is answered where its foot goes down: a hard flash for 2 frames, a flat white core with a ring and a ragged fan of thin rays, hidden by what stands in front of it', () => {
    const own = BEYOND.bolt.at.find((s) => s.cue === 'ROUND2')!
    const back = 'answer' in own ? own.answer : null
    expect(back).not.toBeNull()
    expect(back![2]).toBe(2)
    expect(back![0]).toBeGreaterThan(BEYOND.land.flare * BEYOND.bolt.foot[0] * 10)
    expect(back![1]).toBeGreaterThan(0)
    expect(back![1]).toBeLessThan(1)
    expect(BEYOND.bolt.at.filter((s) => 'answer' in s)).toHaveLength(1)
    const [flat, core, ring, rays, thin, out, off] = BEYOND.bolt.struck
    expect(out).toBeGreaterThan(0.2)
    expect(out).toBeLessThan(0.6)
    expect(off).toBeGreaterThan(0.1)
    expect(off).toBeLessThan(0.5)
    expect(flat).toBeGreaterThanOrEqual(3)
    expect(core).toBeLessThan(ring)
    expect(ring).toBeLessThan(0.5)
    expect(rays).toBeGreaterThanOrEqual(7)
    expect(thin).toBeLessThan(0.2)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).not.toMatch(/answerMat = flareStuff\(\)/)
  })
  it('the beam\'s far end lights the deck from behind: thick cloud darker before it, the side of each cloud that faces it lit, on from FIRE within a few frames and out after GONE; narrow round the far end\'s way, and the body of a thick cloud and the low scud keep none of the side light', () => {
    const bl = BEYOND.blow
    expect(bl.far[3]).toBeGreaterThan(0)
    expect(bl.far[3]).toBeLessThan(1)
    expect(bl.far[4]).toBeGreaterThan(0)
    expect(bl.far[6]).toBeGreaterThan(0)
    expect(bl.lit[0]).toBeLessThanOrEqual(6)
    expect(bl.lit[1]).toBeGreaterThan(0)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/uFarK!\.value = blown \* smooth\(since \/ bl\.lit\[0\]\) \* \(1 - smooth\(\(f - CUE\.GONE\) \/ bl\.lit\[1\]\)\)/)
    expect(src).toMatch(/float faces = uFarK \* smoothstep/)
    expect(bl.far.length).toBe(10)
    expect(bl.far[0]).toBeGreaterThanOrEqual(6)
    expect(bl.far[8]).toBeGreaterThan(bl.far[7])
    expect(bl.far[7]).toBeGreaterThanOrEqual(0)
    expect(bl.far[9]).toBeLessThanOrEqual(0.2)
    expect(src).toMatch(/\* c \* mix\(4\.0 \* \(1\.0 - c\), 1\.0, \$\{BEYOND\.blow\.far\[9\]\.toFixed\(2\)\}\) \* \(1\.0 - c2\) \* \(1\.0 - inside\)/)
  })

  it('the power-up opening under a low lens is a break in the cloud and no ring: torn at two sizes, a soft edge over more than half the radius, cloud left across it, the gold in patches and at less than half the lip\'s strength', () => {
    const po = BEYOND.pool, src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(po.rag).toHaveLength(4)
    expect(po.rag[0]).toBeGreaterThan(po.rag[2] * 2)
    expect(po.rag[1] + po.rag[3]).toBeGreaterThanOrEqual(1)
    expect(po.soft).toBeLessThanOrEqual(0.5)
    expect(po.soft).toBeLessThan(po.lip[0])
    expect(po.veil[1]).toBeGreaterThan(po.veil[0])
    expect(po.veil[2]).toBeGreaterThanOrEqual(0.5)
    expect(po.veil[2]).toBeLessThan(1)
    expect(po.glow[2]).toBeGreaterThan(po.glow[1])
    expect(po.glow[3]).toBeLessThan(1)
    expect(po.glow).toHaveLength(5)
    expect(po.glow[4]).toBeLessThanOrEqual(0.5)
    expect(src).toMatch(/smoothstep\(wide \* \(uSeenAt > 0\.0 \? hard : uLip\.x\), wide, shaped\)\) \* veil/)
    expect(src).toMatch(/float hard = mix\(\$\{BEYOND\.pool\.soft\.toFixed\(2\)\}, \$\{BEYOND\.pool\.rim\[7\]\.toFixed\(2\)\}, side\)/)
    expect(src).toMatch(/float veil = uSeenAt > 0\.0 \? 1\.0 - /)
    expect(src).toMatch(/texture2D\(uTex, rq \/ \$\{BEYOND\.pool\.glow\[0\]\.toFixed\(1\)\} \+ 0\.57\)\.r\) \* \$\{BEYOND\.pool\.glow\[4\]\.toFixed\(2\)\} \* mix\(\$\{BEYOND\.pool\.rim\[2\]\.toFixed\(2\)\}, 1\.0, side\) : exp\(-lip \* lip\)/)
  })

  it('the power-up opening under a low lens has depth and no ring: a core of more than twice the radius with no cloud across its middle and less sky light through it, a far wall with an edge on one side only, streaks drawn in over less than half a turn, a place off the line of the arrow by a bounded angle; from above none of it', () => {
    const po = BEYOND.pool, src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(po.core).toHaveLength(3)
    expect(po.core[0]).toBeGreaterThanOrEqual(2)
    expect(po.core[0]).toBeLessThanOrEqual(3)
    expect(po.core[1]).toBeGreaterThan(0.3)
    expect(po.core[1]).toBeLessThan(0.8)
    expect(po.core[2]).toBeLessThan(1)
    expect(po.rim).toHaveLength(8)
    expect(po.rim[0]).toBeGreaterThanOrEqual(0)
    expect(po.rim[1]).toBeGreaterThan(po.rim[0])
    expect(po.rim[2]).toBeLessThanOrEqual(0.25)
    expect(po.rim[3]).toBeGreaterThan(0.05)
    expect(po.rim[3]).toBeLessThan(0.3)
    expect(po.rim[7]).toBeGreaterThan(po.soft)
    expect(po.rim[7]).toBeLessThan(1)
    expect(po.pull).toHaveLength(3)
    expect(po.pull[0]).toBeGreaterThan(0)
    expect(po.pull[0]).toBeLessThan(1)
    expect(po.turn * po.pull[2]).toBeLessThan(Math.PI)
    expect(po.aside).toBeGreaterThan(0)
    expect(po.aside).toBeLessThanOrEqual(0.6)
    expect(src).toContain('float wide = uTurn.z * (uSeenAt > 0.0 ? ${BEYOND.pool.core[0].toFixed(2)} : 1.0);')
    expect(src).toContain('float through = uSeenAt > 0.0 ? 1.0 - smoothstep(wide * hard, wide, topAt) : 1.0;')
    expect(src).toContain('float ta = uTurn.x * (uSeenAt > 0.0 ? ${BEYOND.pool.pull[2].toFixed(2)} : 1.0) * exp(')
    expect(src).toMatch(/float pull = uSeenAt > 0\.0 \? pow\([^;]+ : 1\.0;/)
    expect(src).toMatch(/float side = uSeenAt > 0\.0 \? smoothstep\([^;]+ : 0\.0;/)
    expect(src).toContain('* smoothstep(${BEYOND.pool.core[1].toFixed(2)}, 1.0, shaped / wide) : 1.0;')
    expect(src).toContain('uBlowSky * ${BEYOND.pool.core[2].toFixed(2)} : uGap * 2.0')
    expect(src).toContain('skyMat.uniforms.uAside!.value = skyMat.uniforms.uSeenAt!.value > 0 ? Math.max(-BEYOND.pool.aside, Math.min(BEYOND.pool.aside, ')
    expect(src).toMatch(/uniforms\.uAside!\.value = [^\n]+ : 0\n/)
  })

  it('keeps the bolt off the fighting figure of round two: his parts and not one outline round them, 60 px kept on the bolt above the floor at every frame it is drawn in, and a struck thing no nearer him than the arrow', () => {
    const b = BEYOND.bolt
    expect(b.seen.figure).toEqual([60, 12, 30])
    const flat = Object.assign((x: number, _y: number, z: number): [number, number] | null => [x / (b.seen.wide * b.ref), 1 - z / b.ref], { eye: [0, 0, 0] as const, focus: 1 }) as Lens
    const box = (x: number, y: number, z: number, r: number): Spot[] => [[x - r, y, z - r], [x + r, y, z - r], [x + r, y, z + r], [x - r, y, z + r]]
    const off = offFigure(flat, [box(150, 0, 150, 50), box(150, 0, 450, 50)])
    const share = (x: number, z: number): [number, number] => [x / (b.seen.wide * b.ref), 1 - z / b.ref]
    expect(off(...share(150, 150))).toBe(0)
    expect(off(...share(260, 150))).toBeCloseTo(60)
    expect(off(...share(150, 300))).toBeCloseTo(100)
    expect(offFigure(flat, [])(0.5, 0.5)).toBe(Infinity)

    const far = view(100, {})
    far.boss.x = far.boss.y = far.arrow.x = far.arrow.y = -5000
    const at = strikes().map((k) => k.frame).find((f) => lensOf(f, far) !== null && boltOf(f, far).live && boltOf(f, far).z === b.under)!
    expect(at).toBeGreaterThan(CUE.FORMED)
    const lens = lensOf(at, far)!, first = boltOf(at, far)
    expect(framed(lens, first, far, true, first.n)).toEqual({ turn: first.turn, high: first.high })
    const path = channelOf(first.n, first.x - 960, 540 - first.y, first.z, first.turn, first.high)
    const up = path.main.find((q) => q[2]! > 200)!
    const on: Seen[] = [{ lens, parts: [box(up[0]! + 960, 540 - up[1]!, up[2]!, 30)] }]
    expect(framed(lens, first, far, true, first.n, false, on)).toBeNull()
    const beside: Seen[] = [{ lens, parts: [box(first.x, first.y, first.z, 10)] }]
    expect(framed(lens, first, far, true, first.n, false, beside)).toBeNull()
    const away: Seen[] = [{ lens, parts: [box(up[0]! + 960 + 400, 540 - up[1]!, up[2]!, 30)] }]
    const gap = offFigure(lens, away[0]!.parts)
    const least = Math.min(...path.main.filter((q) => q[2]! >= 0).map((q) => { const p = lens(q[0]! + 960, 540 - q[1]!, q[2]!); return p ? gap(p[0], p[1]) : Infinity }))
    expect(least).toBeGreaterThan(b.seen.figure[0])
    expect(framed(lens, first, far, true, first.n, false, away)).toEqual({ turn: first.turn, high: first.high })

    const parts = figureAt(CUE.SPEAR + 1)
    expect([0, 5]).toContain(parts.length)
    for (const part of parts) expect(part.length).toBeGreaterThanOrEqual(5)
    expect(figureAt(CUE.FORMED)).toEqual([])
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const clear = \(x: number, y: number, z: number\): boolean => z < 0 \|\|/)
    expect(src).toMatch(/figure\.some\(\(f\) => Math\.hypot\(at\.x - f\[0\], at\.y - f\[1\]\) < b\.clear\)/)
  })

  it('no far bolt ends in the air: under a low lens it goes down in a soft flash that stands on the bolt between its foot and the floor\'s height, hidden by what stands in front of it, and the foot of a bolt seen from above is as it was', () => {
    const b = BEYOND.bolt
    expect(b.landed).toHaveLength(5)
    expect(b.landed[4]).toBeGreaterThan(0)
    expect(b.landed[4]).toBeLessThan(1)
    expect(b.landed[0]).toBeGreaterThan(BEYOND.land.flare * b.foot[0] * 4)
    expect(b.landed[1]).toBeGreaterThan(0)
    expect(b.landed[1]).toBeLessThanOrEqual(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const lands = down && called\.z === bo\.under/)
    expect(src).toMatch(/if \(lands\) flare\.position\.set\(fx, fy, called\.z \* \(1 - bo\.landed\[4\]\)\)/)
    expect(src).toMatch(/flareMat\.depthTest = lands/)
    expect(src).toMatch(/uSoft!\.value = lands \? bo\.landed\[2\] : 0/)
    expect(src).toMatch(/uWide!\.value = lands \? bo\.landed\[0\] : BEYOND\.land\.flare \* \(down \? bo\.foot\[0\] : 1\)/)
  })

  it('the shaft of light after the blast leaves the top face of the Submit button alone: none of it is drawn over the face, the whole of it from 8 page px inside the face\'s edge outward, the face found by the sight line through each px and the button\'s own place, size, turn and height', () => {
    expect(BEYOND.cone.face).toEqual([0, 8])
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/float reach = \(uCapTop - uEye\.z\) \//)
    expect(src).toMatch(/float face = reach > 0\.0 \? 1\.0 - smoothstep\(-uFace\.y, 0\.0, off\) : 0\.0;/)
    expect(src).toMatch(/gl_FragColor = vec4\(uColour \* uK \* a \* mix\(1\.0, uFace\.x, face\), 1\.0\)/)
    expect(src).toMatch(/const cap = buttonAt\(view\)/)
    expect(src).toMatch(/uFace!\.value\.set\(BEYOND\.cone\.face\[0\], BEYOND\.cone\.face\[1\]\)/)
  })
})
