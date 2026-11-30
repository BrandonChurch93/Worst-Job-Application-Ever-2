import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { FIGHT, fightRig, fightRow, fightShot, poseOf } from '../src/boss/finish/camera'

const FPS = config.film.fps
const arrow = [-500, -150, 0] as [number, number, number]
const boss = [0, -8, 0] as [number, number, number]

describe('the film\'s shots of the fight', () => {
  it('each row lasts 12 frames or more, begins and ends on a whole frame of the clock, and stands 12 frames or more from the next', () => {
    expect(FIGHT.rows.length).toBeGreaterThan(0)
    FIGHT.rows.forEach((r, i) => {
      expect(Math.round((r.until - r.from) * FPS)).toBeGreaterThanOrEqual(12)
      for (const t of [r.from, r.until]) expect(Math.abs(t * FPS - Math.round(t * FPS))).toBeLessThan(0.02)
      const next = FIGHT.rows[i + 1]
      if (next) expect(Math.round((next.from - r.until) * FPS) === 0 || Math.round((next.from - r.until) * FPS) >= 12).toBe(true)
    })
  })

  it('outside its rows there is no shot, so the page is seen straight down; inside one every step of a frame gets the same row', () => {
    const r = FIGHT.rows[0]!
    expect(fightShot(r.from - 0.5 / FPS, arrow, boss)).toBeNull()
    expect(fightShot(r.until + 0.5 / FPS, arrow, boss)).toBeNull()
    expect(fightRow(r.from + 0.5 / FPS)).toBe(r)
    expect(fightRow(r.until - 0.5 / FPS)).toBe(r)
    expect(fightShot(r.from + 0.5 / FPS, arrow, boss)!.low).toBeGreaterThan(0.9)
  })

  it('the low lens stands behind the arrow at its own height and looks up at the boss; the high one stands behind and over the boss and looks down at the arrow; the wide one is tilted 35 degrees over the arena', () => {
    const up = poseOf(fightRig('up', arrow, boss))
    expect(up.eye[2]).toBeCloseTo(FIGHT.up.high, 4)
    expect(up.target[2]).toBeGreaterThan(up.eye[2])
    expect(Math.hypot(up.eye[0] - boss[0], up.eye[1] - boss[1])).toBeGreaterThan(Math.hypot(arrow[0] - boss[0], arrow[1] - boss[1]))
    expect((up.eye[0] - boss[0]) * (arrow[1] - boss[1]) - (up.eye[1] - boss[1]) * (arrow[0] - boss[0])).toBeCloseTo(0, 3)
    const over = poseOf(fightRig('over', arrow, boss))
    expect(over.eye[2]).toBeGreaterThan(200)
    expect(Math.hypot(over.eye[0] - arrow[0], over.eye[1] - arrow[1])).toBeGreaterThan(Math.hypot(arrow[0] - boss[0], arrow[1] - boss[1]))
    expect([over.target[0], over.target[1]]).toEqual([arrow[0], arrow[1]])
    const tilt = fightRig('tilt', arrow, boss)
    expect(tilt.el).toBe(35)
    expect(tilt).toEqual(fightRig('tilt', boss, arrow))
  })
})
