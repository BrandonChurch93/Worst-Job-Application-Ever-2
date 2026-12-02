import fs from 'node:fs'
import * as THREE from 'three'
import { afterEach, describe, expect, it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { HEALTH } from '../src/boss/plan'
import { BEYOND, bedWhole, boltOf, channelOf, figureAt, flashOf, framed, lensOf, offFigure, platesOut, pulses, sillHeld, stormOf, strikes, type Lens, type Seen, type Spot } from '../src/arena/beyond'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { ROWS } from '../src/boss/film/shots'
import { ROOM_CLEARS, roomDay, roomLight } from '../src/arena/roomlight'
import { CAP, capNow, capSet } from '../src/boss/film/cap'
import { makeBoss } from '../src/boss/look1/index'
import { BTN } from '../src/boss/look1/numbers'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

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
    expect(boltOf(CUE.HIT2 + 40, far).k).toBe(0)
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
      const lone = 'far' in strike ? strike.far : null
      expect(framed(lens, hit, v, true, hit.n, false, [], lone ? lone.lean : 0)).toEqual({ turn: hit.turn, high: hit.high })
      expect((lone ? [lone.ring] : b.rings).some((r) => Math.abs(Math.hypot(hit.x - 960, hit.y - 540) - r) < 1e-6)).toBe(true)
      expect(hit.z).toBe(lone ? lone.under : b.under)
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
    expect(BEYOND.bolt.at.filter((s) => 'tail' in s)).toHaveLength(1)
    expect(BEYOND.bolt.at.filter((s) => 'taper' in s).map((s) => s.cue)).toEqual(['FALL', 'POWERUP'])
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

  it('is hidden by the ground on every frame the arena has not yet come, so a frame before ARRIVAL drawn after a later one keeps none of it', () => {
    const ground = fs.readFileSync('src/arena/index.ts', 'utf8')
    expect(ground).toMatch(/root\.visible = t >= 0\s*if \(!root\.visible\) \{\s*if \(beyond\) beyond\.object\.visible = false\s*return\s*\}/)
  })

  it('draws the far ground under the page too in the film\'s first row only, from the frame after ARRIVAL to that row\'s cut, and never on the site', () => {
    const first = ROWS.find((r) => r.from === CUE.ARRIVAL + 1)!
    expect(first.until).toBeGreaterThan(first.from)
    expect(bedWhole(null)).toBe(false)
    for (let f = SCENE.first; f <= CUE.ARRIVAL; f++) expect(bedWhole(f)).toBe(false)
    for (let f = first.from; f < first.until; f++) expect(bedWhole(f)).toBe(true)
    for (let f = first.until; f <= SCENE.last; f++) expect(bedWhole(f)).toBe(false)
  })

  it('carries the page\'s own ground on past its lower edge in that row only, lapped over the edge and held still against the ground\'s knocks', () => {
    expect(BEYOND.sill.over).toBeGreaterThanOrEqual(2)
    expect(BEYOND.sill.down).toBeGreaterThanOrEqual(400)
    expect(BEYOND.sill.lift).toBeGreaterThan(0)
    expect(BEYOND.sill.lift).toBeLessThan(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const sill = new THREE\.Mesh\(sillGeo, materials\(\)\.ceramic\)/)
    expect(src).toMatch(/sill\.visible = false\n/)
    expect(src.match(/sill\.visible = /g)).toHaveLength(2)
    expect(src).toMatch(/sill\.visible = bedWhole\(frame\)\n/)
    expect(src).not.toMatch(/ceramic\.dispose|sill\.material\.dispose/)
    expect(src).toMatch(/for \(const g of \[[^\]]*splash\.geometry, lit\.geometry[^\]]*\]\) g\.dispose\(\)/)
    const shaken = fs.readFileSync('src/pages/step4/real/index.ts', 'utf8')
    expect(shaken).toMatch(/group\.position\.set\(k\.x, -k\.y, 0\)\n\s*group\.rotation\.z = -k\.roll/)
    for (const k of [{ x: 0, y: 0, roll: 0 }, { x: 14, y: -9, roll: 0.004 }, { x: -22, y: 17, roll: -0.011 }, { x: 3, y: 40, roll: 0.3 }]) {
      const ground = new THREE.Group(), sill = new THREE.Group()
      ground.position.set(k.x, -k.y, 0)
      ground.rotation.z = -k.roll
      const held = sillHeld(k)
      sill.position.set(held.x, held.y, 0)
      sill.rotation.z = held.roll
      ground.add(sill)
      ground.updateMatrixWorld(true)
      for (const at of [[0, 0], [300, -500], [-760, -1210]] as const) {
        const p = new THREE.Vector3(at[0], at[1], BEYOND.sill.lift).applyMatrix4(sill.matrixWorld)
        expect(Math.abs(p.x - at[0])).toBeLessThan(1e-6)
        expect(Math.abs(p.y - at[1])).toBeLessThan(1e-6)
      }
    }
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
    expect(src).toMatch(/smoothstep\(uTurn\.z \* \(uSeenAt > 0\.0 \? \$\{BEYOND\.pool\.soft\.toFixed\(2\)\} : uLip\.x\), uTurn\.z, shaped\)\) \* veil/)
    expect(src).toMatch(/float veil = uSeenAt > 0\.0 \? 1\.0 - /)
    expect(src).toMatch(/texture2D\(uTex, rq \/ \$\{BEYOND\.pool\.glow\[0\]\.toFixed\(1\)\} \+ 0\.57\)\.r\) \* \$\{BEYOND\.pool\.glow\[4\]\.toFixed\(2\)\} : exp\(-lip \* lip\)/)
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
    expect(src).toMatch(/const lands = down && called\.z < 0/)
    expect(src).toMatch(/if \(lands\) flare\.position\.set\(fx, fy, called\.z \* \(1 - bo\.landed\[4\]\)\)/)
    expect(src).toMatch(/flareMat\.depthTest = lands/)
    expect(src).toMatch(/uSoft!\.value = lands \? bo\.landed\[2\] : 0/)
    expect(src).toMatch(/uWide!\.value = lands \? bo\.landed\[0\] : BEYOND\.land\.flare \* \(down \? bo\.foot\[0\] : 1\)/)
  })

  it('a bolt that lands beyond the arena is drawn behind the near smoke from STAGE2 on: it and its foot just under the columns\' draw order, and at their old orders before STAGE2 and for every other bolt', () => {
    const b = BEYOND.bolt
    expect(b.behind).toEqual([11.3, 11.35, 32, 33])
    const fire = fs.readFileSync('src/arena/lava/fire.ts', 'utf8')
    const columns = Number(/columns\.renderOrder = ([\d.]+)/.exec(fire)![1])
    expect(columns).toBe(11.4)
    expect(b.behind[0]).toBeLessThan(b.behind[1])
    expect(b.behind[1]).toBeLessThan(columns)
    expect(columns - b.behind[0]).toBeLessThan(0.2)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const behind = lands && frame !== null && frame >= CUE\.STAGE2/)
    expect(src).toMatch(/bolt\.renderOrder = bolt\.userData\.order = bo\.behind\[behind \? 0 : 2\]/)
    expect(src).toMatch(/flare\.renderOrder = flare\.userData\.order = bo\.behind\[behind \? 1 : 3\]/)
  })

  it('the strike of FALL, which stands far out on the ground left of a near column of smoke, is thick from the cloud to its end and is drawn once: no strike is drawn a second time over the smoke', () => {
    const own = BEYOND.bolt.at.find((s) => s.cue === 'FALL')!
    expect('taper' in own && own.taper).toEqual([2.6, 2.3])
    expect('forks' in own && own.forks).toBe(1.5)
    expect(BEYOND.bolt.at.filter((s) => 'through' in s)).toHaveLength(0)
    expect(BEYOND.bolt.at.filter((s) => 'forks' in s)).toHaveLength(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).not.toMatch(/boltThrough|uThrough/)
    expect(src).toMatch(/vT = aSide\.w \* \(uEnds\.y > uEnds\.x \? smoothstep\(uEnds\.x, uEnds\.y, position\.z\) : 1\.0\)/)
  })

  it('the strike of FALL has a place and lights of its own: a foot 2500 px from the page\'s middle and 270 px under it, the trunk leaning the other way, nothing of its flash in the room\'s light, a small dab at the foot on its first two frames, a soft end and a glow in the smoke on its second flash, and its cold light on the edges of what stands before it on its first three frames, drawn in frames of the film only', () => {
    const b = BEYOND.bolt, own = b.at.find((s) => s.cue === 'FALL')!, n = b.at.indexOf(own)
    if (!('far' in own)) throw new Error('the strike of FALL has no place of its own')
    const lone = own.far, e = lone.edge
    expect(b.at.filter((s) => 'far' in s)).toHaveLength(1)
    expect([lone.ring, lone.under, lone.lean, lone.room]).toEqual([2500, -270, Math.PI, 0])
    expect(lone.ring).toBeGreaterThan(Math.max(...b.rings))
    expect(lone.under).toBeLessThan(b.under)
    const v = view(100, { breaks: [] }), frame = CUE.FALL + own.after, hit = boltOf(frame, v)
    expect(hit.n).toBe(n)
    expect(lensOf(frame, v)).not.toBeNull()
    expect(hit.live).toBe(true)
    expect(hit.z).toBe(lone.under)
    expect(Math.hypot(hit.x - 960, hit.y - 540)).toBeCloseTo(lone.ring, 6)
    expect(boltOf(null, v).n).toBe(-1)
    expect(lone.dab.sizes).toEqual([1, 0.5])
    expect(lone.dab.sizes.length).toBeLessThan(b.full)
    expect(lone.dab.wide * lone.dab.sizes[0] * Math.max(...lone.dab.core) * (540 / b.ref)).toBeLessThanOrEqual(24)
    expect(lone.end[0]).toBeLessThan(lone.end[1])
    expect(lone.patch[0]).toBeLessThan(BEYOND.deck.patch[3])
    expect(lone.patch[1]).toBeLessThan(BEYOND.deck.patch[1])
    expect(e.on).toHaveLength(b.full)
    expect(e.on[0]).toBe(1)
    for (let i = 1; i < e.on.length; i++) expect(e.on[i]!).toBeLessThan(e.on[i - 1]!)
    expect(e.rim[1] * (2160 / b.ref)).toBeLessThanOrEqual(40)
    expect(e.within[1]).toBeLessThan(e.within[0])
    expect(e.pale[0]).toBeLessThan(e.pale[1])
    expect(e.pale[1]).toBeLessThan(1)
    expect(e.low[0]).toBeLessThan(1)
    expect(e.low[1]).toBeLessThan(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/footDab\.visible = smokeGlow\.visible = edge\.visible = false\n    boltMat\.uniforms\.uEnds!\.value\.set\(1, 0\)\n    if \(frame !== null && lone && lands && bolt\.visible && glows > 0\) \{/)
    expect(src).toMatch(/edge\.visible = age < e\.on\.length/)
    expect(src).toMatch(/smokeGlow\.visible = age >= bo\.again\[0\]/)
    expect(src).toMatch(/footDab\.visible = age < dab\.sizes\.length/)
    expect(src).toMatch(/edge\.onBeforeRender = \(renderer, scene, camera\): void => \{\n    if \(peeking\) return\n/)
    expect(src).toMatch(/for \(int i = 1; i <= 40; i\+\+\) \{/)
    expect(src.match(/renderer\.render\(scene, camera\)/g)).toHaveLength(2)
    expect(src).toMatch(/\(beside \? BEYOND\.bolt\.near\.room : BEYOND\.deck\.wide\) : 1\) \* \(lone \? lone\.room : 1\)\)/)
    expect(src).toMatch(/strike\(called\.n, fx, fy, called\.z, called\.turn \+ \(lone \? lone\.lean : 0\), called\.high,/)
    expect(src).toMatch(/uPatchSoft!\.value = !flared && lone \? lone\.patch\[1\] : 0/)
    expect(src).toMatch(/1\.0 - smoothstep\(uPale\.x, uPale\.y, seenHere\)/)
    expect(src).not.toMatch(/globalThis/)
  })

  it('the strike of FALL is kept off the health bar, the boss, the arrow and the fighting figure the way it is drawn, leaning the other way: at the film\'s own view of its first frame the guard passes its leaned way, and on every frame it is drawn in its place is the same', () => {
    const b = BEYOND.bolt, own = b.at.find((s) => s.cue === 'FALL')!, n = b.at.indexOf(own)
    if (!('far' in own)) throw new Error('the strike of FALL has no place of its own')
    const first = CUE.FALL + own.after
    const drawn = Array.from({ length: b.lives }, (_, i) => i).filter((i) => i < b.full || i >= b.again[0])
    expect(drawn.map((i) => first + i)).toEqual([9562, 9563, 9564, 9569, 9570])
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    let v: BossView | null = null
    while (stage.page.id === 'step4' && !v) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (fr !== first) continue
      stage.frameAt(stage.time)
      v = viewNow()
    }
    expect(v).not.toBeNull()
    const hit = boltOf(first, v!), lens = lensOf(first, v!)!
    expect(hit.n).toBe(n)
    const body = v!.boss.form > 0.5 && !((v!.boss.gone ?? 0) >= 1)
    const lived: Seen[] = drawn.map((i) => ({ lens: i === 0 ? lens : lensOf(first + i, v!), parts: figureAt(first + i) })).filter((f): f is Seen => f.lens !== null && f.parts.length > 0)
    expect(lived).toHaveLength(drawn.length)
    expect(framed(lens, hit, v!, body, n, false, lived, own.far.lean)).toEqual({ turn: hit.turn, high: hit.high })
    for (const i of drawn) {
      const later = boltOf(first + i, v!)
      expect([later.n, later.x, later.y, later.z, later.turn, later.high]).toEqual([n, hit.x, hit.y, hit.z, hit.turn, hit.high])
    }
    setFilmFrame(null)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const path = channelOf\(n, fx, fy, at\.z, turn \+ lean, lo\)/)
    expect(src).toMatch(/const run = framed\(lens, at, view, body, n, false, lived, lone \? lone\.lean : 0\)/)
  })

  it('the strike of FALL falls four frames after the cut and dies while it burns: three frames ever dimmer and thinner, its last branch gone on the third, its second flash whole and then at half, its light on the cloud without a hard rim, and no landed flash at its foot', () => {
    const b = BEYOND.bolt, own = b.at.find((s) => s.cue === 'FALL')!, n = b.at.indexOf(own)
    expect(own.after).toBe(4)
    expect(strikes()[n]!.frame).toBe(CUE.FALL + 4)
    const far = view(100, {})
    far.boss.x = far.boss.y = far.arrow.x = far.arrow.y = -5000
    expect(boltOf(CUE.FALL + 3, far).n).not.toBe(n)
    expect(boltOf(CUE.FALL + 4, far).n).toBe(n)
    expect(boltOf(CUE.FALL + 4, far).k).toBe(1)
    if (!('life' in own)) throw new Error('the strike of FALL has no life')
    const life = own.life
    expect(life.glow).toHaveLength(b.full)
    expect(life.wide).toHaveLength(b.full)
    expect(life.again.glow).toEqual([1, 0.5])
    expect(life.again.glow).toHaveLength(b.lives - b.again[0])
    expect(life.again.wide).toHaveLength(b.lives - b.again[0])
    for (const list of [life.glow, life.wide, life.again.glow, life.again.wide] as readonly (readonly number[])[]) {
      expect(list[0]).toBe(1)
      for (let i = 1; i < list.length; i++) expect(list[i]!).toBeLessThan(list[i - 1]!)
    }
    expect(life.lost).toBe(b.full - 1)
    expect(life.cloud[0]).toBeLessThan(life.cloud[1])
    expect(life.ball).toBe(0)
    expect(b.at.filter((s) => 'life' in s)).toHaveLength(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const glows = \(age < bo\.full \? 1 : age >= bo\.again\[0\] && age < bo\.lives \? bo\.again\[1\] : 0\) \* \(\(life \? lifeOf\(life\.glow, life\.again\.glow\) : undefined\) \?\? 1\)/)
    expect(src).toMatch(/smoothstep\(uPatchEdge\.x, uPatchEdge\.y, pr\), 1\.0, uFlared\)/)
    expect(src).toMatch(/uPatchEdge: \{ value: new THREE\.Vector2\(-1, 0\) \}/)
    expect(src).toMatch(/lands \? bo\.landed\[1\] \* glows \* \(life \? life\.ball : 1\) :/)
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

  it('the shaft of light after the blast lifts neither the rim of the Submit button nor the arrow: round the two it is drawn only on what lies under 3 px above the floor, by the depth of the picture, and not at all on the 16 px of floor the button stands in', () => {
    expect(BEYOND.cone.clear).toEqual([3, 24, 150])
    expect(BEYOND.cone.foot).toEqual([16, 3])
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    const stuff = src.slice(src.indexOf('function shaftStuff'), src.indexOf('export function stormOf'))
    expect(stuff).toMatch(/depthWrite: false, depthTest: true,/)
    expect(stuff).toMatch(/float down = \(uClear\.x - uEye\.z\) \//)
    expect(stuff).toMatch(/float away = min\(edge - uClear\.y, length\(floorAt\.xy - uArrow\) - uClear\.z\);/)
    expect(stuff).toMatch(/gl_FragDepth = down > 0\.0 && away < 0\.0 && clip\.w > 0\.0 \? clamp\(clip\.z \/ clip\.w \* 0\.5 \+ 0\.5, 0\.0, 1\.0\) : 0\.0;/)
    expect(stuff).toMatch(/float foot = down > 0\.0 \? 1\.0 - smoothstep\(uFoot\.x, uFoot\.x \+ uFoot\.y, edge\) : 0\.0;/)
    expect(stuff).toMatch(/\* \(1\.0 - foot\);/)
    expect(src).toMatch(/const stands = view\.last \?\? view\.arrow/)
    expect(src).toMatch(/uToClip!\.value\.multiplyMatrices\(camera\.projectionMatrix, camera\.matrixWorldInverse\)\.multiply\(cone\.matrixWorld\)/)
  })
})

const capSdAt = (eye: THREE.Vector3, ray: THREE.Vector3, up: THREE.Vector3, down: number, least: number): number => {
  const den = ray.dot(up)
  const o = capNow.at.clone().addScaledVector(up, -down)
  const t = Math.abs(den) > 1e-4 ? o.clone().sub(eye).dot(up) / den : 0
  if (t <= least) return 1e6
  const hit = eye.clone().addScaledVector(ray, t).sub(o)
  const qx = Math.abs(hit.dot(capNow.long)) - capNow.half.x + capNow.half.z, qy = Math.abs(hit.dot(capNow.wide)) - capNow.half.y + capNow.half.z
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - capNow.half.z
}
const capSd = (eye: THREE.Vector3, w: THREE.Vector3, least: number, deep: number): number => {
  const ray = w.clone().sub(eye), up = capNow.long.clone().cross(capNow.wide)
  const d = capSdAt(eye, ray, up, 0, least)
  return deep > 0 ? Math.min(d, capSdAt(eye, ray, up, deep * 0.5, least), capSdAt(eye, ray, up, deep, least)) : d
}
const step01 = (a: number, b: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
const veilShare = (eye: THREE.Vector3, w: THREE.Vector3): number => {
  const [least, soft, walls] = BEYOND.veil.face
  const face = capNow.on.value > 0 ? 1 - step01(0, soft, capSd(eye, w, 0, capNow.deep.value * walls)) : 0
  return 1 + (least - 1) * face
}
const overCap = (label: string): void => {
  const up = capNow.long.clone().cross(capNow.wide)
  const { x: hx, y: hy, z: r } = capNow.half
  const eyes = [[0, 0, 1900], [700, -500, 900], [-900, 300, 600], [200, 900, 400]].map(([a, b, c]) => capNow.at.clone().addScaledVector(capNow.long, a!).addScaledVector(capNow.wide, b!).addScaledVector(up, c!))
  let inside = 0
  for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) {
    const a = (i / 10) * hx, b = (j / 10) * hy
    const qx = Math.abs(a) - hx + r, qy = Math.abs(b) - hy + r
    if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r > 0) continue
    for (const down of [0, capNow.deep.value / 2, capNow.deep.value]) {
      const on = capNow.at.clone().addScaledVector(capNow.long, a).addScaledVector(capNow.wide, b).addScaledVector(up, -down)
      for (const eye of eyes) {
        expect(veilShare(eye, on), `${label} ${i} ${j} ${down}`).toBe(0)
        expect(veilShare(eye, eye.clone().lerp(on, 1.7)), `${label} ${i} ${j} ${down} further along the sight line`).toBe(0)
        inside++
      }
    }
  }
  expect(inside).toBeGreaterThan(3000)
  for (const [a, b] of [[hx + BEYOND.veil.face[1], 0], [-hx - BEYOND.veil.face[1], 0], [0, hy + BEYOND.veil.face[1]], [0, -hy - BEYOND.veil.face[1]], [hx + 40, hy + 40]] as const) {
    const off = capNow.at.clone().addScaledVector(capNow.long, a).addScaledVector(capNow.wide, b)
    expect(veilShare(off.clone().addScaledVector(up, 1500), off), `${label} outside ${a} ${b}`).toBe(1)
  }
}

describe('the storm\'s veil and the Submit button in the film', () => {
  afterEach(() => { setFilmFrame(null); capSet(null, 1, 1, 1, 1) })

  it('draws none of the veil where the sight line meets the orange cap or its side walls, the whole of it from 2 px outside the cap\'s outline, on a tilted and turned button too, and the whole of it everywhere when the boss has not said where the cap is', () => {
    expect(BEYOND.veil.face).toEqual([0, 2, 1, 12])
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    const stuff = src.slice(src.indexOf('function veilStuff'), src.indexOf('function shaftStuff'))
    expect(stuff).toMatch(/uFace: \{ value: new THREE\.Vector4\(v\.face\[0\], v\.face\[1\], v\.face\[2\], v\.face\[3\]\) \}, uToClip: \{ value: new THREE\.Matrix4\(\) \}, \.\.\.capUniforms\(\)/)
    expect(stuff).toMatch(/vW = \(modelMatrix \* vec4\(position, 1\.0\)\)\.xyz;/)
    expect(stuff).toMatch(/float face = uCapOn > 0\.0 \? 1\.0 - smoothstep\(0\.0, uFace\.y, capSd\(vW, 0\.0, uCapDeep \* uFace\.z\)\) : 0\.0;/)
    expect(stuff).toMatch(/gl_FragColor = vec4\(mix\(vec3\(1\.0\), by, uSeen \* mix\(1\.0, uFace\.x, face\)\), 1\.0\);/)
    const button = new THREE.Object3D()
    for (const [turn, at, size] of [[[0, 0, 0], [0, 0, 0], 1], [[0.6, -0.4, 2.3], [140, -90, 30], 0.8], [[-1.1, 0.5, Math.PI], [-300, 220, 12], 1.3]] as const) {
      button.rotation.set(turn[0], turn[1], turn[2])
      button.position.set(at[0], at[1], at[2])
      button.scale.setScalar(size)
      capSet(button, BTN.w, BTN.h, BTN.r, BTN.tall, true)
      overCap(`turned ${turn.join(' ')}`)
    }
    capSet(null, 1, 1, 1, 1)
    expect(veilShare(new THREE.Vector3(0, 0, 1900), new THREE.Vector3(0, 0, 0))).toBe(1)
  })

  it('whatever stands 12 px or more in front of the cap keeps the whole veil: the part left off the cap is drawn as a second piece that passes only where the picture is nearer the lens than a point 12 px in front of the cap\'s top on the same sight line, and the two pieces together are the veil as it was', () => {
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    const stuff = src.slice(src.indexOf('function veilStuff'), src.indexOf('function shadowStuff'))
    expect(stuff).toMatch(/depthTest: under !== null, depthFunc: under \? THREE\.GreaterDepth : THREE\.LessEqualDepth,/)
    expect(stuff).toMatch(/uniforms: under \? under\.uniforms : \{/)
    expect(stuff).toMatch(/float along = abs\(den\) > 1e-4 \? dot\(uCapAt - cameraPosition, capUp\) \/ den : 0\.0;/)
    expect(stuff).toMatch(/if \(face <= 0\.0 \|\| along <= 0\.0\) discard;/)
    expect(stuff).toMatch(/vec4 clip = uToClip \* vec4\(cameraPosition \+ ray \* along - normalize\(ray\) \* uFace\.w, 1\.0\);/)
    expect(stuff).toMatch(/gl_FragDepth = clamp\(clip\.z \/ clip\.w \* 0\.5 \+ 0\.5, 0\.0, 1\.0\);/)
    expect(stuff).toMatch(/gl_FragColor = vec4\(mix\(vec3\(1\.0\), by, uSeen\) \/ max\(mix\(vec3\(1\.0\), by, uSeen \* mix\(1\.0, uFace\.x, face\)\), vec3\(1e-4\)\), 1\.0\);/)
    expect(src).toMatch(/const veilOverMat = veilStuff\(tex, veilMat\)/)
    expect(src).toMatch(/veilOver\.onBeforeRender = \(_renderer, _scene, camera\): void => \{ veilMat\.uniforms\.uToClip!\.value\.multiplyMatrices\(camera\.projectionMatrix, camera\.matrixWorldInverse\) \}/)
    expect(src).toMatch(/veilOver\.visible = veil\.visible && capNow\.on\.value > 0/)
    expect(BEYOND.veil.face[3]).toBeGreaterThan(8)
    expect(BEYOND.veil.face[3]).toBeLessThan(20)
    const mix = (a: number, b: number, k: number): number => a + (b - a) * k
    for (const by of [0.05, 0.3, 0.8, 1, 1.6]) for (const seen of [0.2, 1]) for (const face of [0, 0.25, 0.5, 1]) {
      const first = mix(1, by, seen * mix(1, BEYOND.veil.face[0], face))
      const second = mix(1, by, seen) / Math.max(first, 1e-4)
      expect(first * second).toBeCloseTo(mix(1, by, seen), 9)
      if (face === 1) expect(first).toBe(1)
    }
  })

  it('keeps the cap free of the veil until 0.4 of the day is back after GONE, then brings 0.55 of its shade back over the cap by 0.75 of the day, which is film frame 10106; from 120 frames after GONE the room has no dusk and the veil is not drawn', () => {
    expect(BEYOND.veil.back).toEqual([0.55, 0.4, 0.75])
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/veilMat\.uniforms\.uFace!\.value\.x = BEYOND\.veil\.face\[0\] \+ \(BEYOND\.veil\.back\[0\] - BEYOND\.veil\.face\[0\]\) \* smooth\(\(roomDayNow\(\) - BEYOND\.veil\.back\[1\]\) \/ \(BEYOND\.veil\.back\[2\] - BEYOND\.veil\.back\[1\]\)\)/)
    expect(src).toMatch(/veil\.visible = seen > 0\.004 && \(dusk > 0\.004 \|\| flash\.k > 0\)/)
    const share = (f: number): number => {
      const t = Math.min(1, Math.max(0, (roomDay(f) - BEYOND.veil.back[1]) / (BEYOND.veil.back[2] - BEYOND.veil.back[1])))
      return BEYOND.veil.face[0] + (BEYOND.veil.back[0] - BEYOND.veil.face[0]) * t * t * (3 - 2 * t)
    }
    for (const f of [CUE.FIRE, CUE.GONE, 10076, 10080]) expect(share(f)).toBe(0)
    expect(share(10106)).toBeCloseTo(0.55, 6)
    for (let f = CUE.GONE; f < CUE.GONE + ROOM_CLEARS; f++) expect(share(f + 1)).toBeGreaterThanOrEqual(share(f))
    for (const f of [CUE.GONE + ROOM_CLEARS, 10250, CUE.PRESS]) expect(roomLight(f)).toBe(0)
  })

  it('at 10000, 10020, 10040 and 10076 of the film the boss says where the cap is and none of the veil is drawn inside its outline; out of the film the cap is not said and the veil is whole', () => {
    const want = [10000, 10020, 10040, 10076]
    expect(want[0]).toBeGreaterThan(CUE.BREAKS)
    expect(want[3]).toBeGreaterThan(CUE.GONE)
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const seen = new Set<number>()
    for (let step = 0; stage.page.id === 'step4' && seen.size < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || seen.has(fr)) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      seen.add(fr)
      expect(capNow.on.value, `frame ${fr}`).toBe(CAP.keep)
      expect(capNow.deep.value, `frame ${fr}`).toBeGreaterThan(0)
      overCap(`frame ${fr}`)
      if (fr === want[want.length - 1]) {
        setFilmFrame(null)
        boss.pose(viewNow()!, 0)
        expect(capNow.on.value).toBe(0)
        expect(veilShare(capNow.at.clone().add(new THREE.Vector3(0, 0, 1500)), capNow.at)).toBe(1)
        setFilmFrame(fr)
      }
    }
    expect(seen.size).toBe(want.length)
  })
})
