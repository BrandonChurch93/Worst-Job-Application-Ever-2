import { describe, expect, it } from 'vitest'
import { ENTRANCE, heroEntrance } from '../src/cursor/fight/entrance'
import { PLACES } from '../src/cursor/fight/places'
import { CURSOR, HERO, beat, keyAt, plainPose } from '../src/cursor/fight/plain'
import { ROUND1, heroRound1 } from '../src/cursor/fight/round1'
import { STAND, tilt, toPage, type StandPose } from '../src/cursor/stand/rig'
import { LAST_FEET, LAST_POSE, heroFinish } from '../src/cursor/fight/finish'
import { FIRE, finishState } from '../src/boss/finish/acting'
import { BUTTON } from '../src/boss/finish/line'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { LEFT } from '../src/boss/look1/pose'
import { LAST, SHOUT } from '../src/boss/tune'

const STEP = 1 / 28.57494

describe('his cells of the fight, the plain arrow of bars 5 to 16', () => {
  it('counts running beats from 5.1, four to a bar', () => {
    expect(beat(5, 1)).toBe(0)
    expect(beat(9, 1)).toBe(16)
    expect(beat(16, 2.5)).toBe(45.5)
  })

  it('keys run forward in time in both cells', () => {
    for (const keys of [ENTRANCE, ROUND1]) for (let i = 1; i < keys.length; i++) expect(keys[i]!.b).toBeGreaterThan(keys[i - 1]!.b)
    expect(ENTRANCE[0]!.b).toBe(beat(5, 1))
    expect(ROUND1[ROUND1.length - 1]!.b).toBe(beat(17, 1))
  })

  it('is a plain function of the beat: the same beat gives the same state, whatever was asked before', () => {
    const a = heroRound1(27.3)
    heroRound1(3)
    heroEntrance(9)
    expect(heroRound1(27.3)).toEqual(a)
  })

  it('is the plain arrow throughout: no legs, no arms, no fist, one size', () => {
    for (let b = 0; b <= 48; b += STEP) {
      const s = (b < 16 ? heroEntrance(b) : heroRound1(b)).state
      expect(s.pose.legs).toBe(0)
      expect(s.pose.arms).toBe(0)
      expect(s.fist).toBe(0)
      expect(s.pose.scale).toBe(HERO.scale)
    }
  })

  it('his middle stands on the page where the key says, flat or upright', () => {
    for (const up of [0, 0.5, 1]) {
      const p = plainPose({ b: 0, x: 400, y: 500, h: 90, point: 30, up })
      expect(tilt(p)).toBeCloseTo((up * Math.PI) / 2, 9)
      const m = toPage(p, p.hip[0], p.hip[1], 0)
      expect(m.x).toBeCloseTo(400, 6)
      expect(m.y).toBeCloseTo(500, 6)
      expect(m.z).toBeCloseTo(90, 6)
    }
    expect(plainPose({ b: 0, x: 0, y: 0, h: 0, point: CURSOR, up: 0 }).lean).toBeCloseTo(0, 9)
    expect(STAND.rise).toBeCloseTo(0.698, 6)
  })

  it('the entrance: his point is at the button on 5.1, he lies shoved to the lower left, and his plane stands a little steeper on each beat of bar 6', () => {
    const k = keyAt(ENTRANCE, beat(5, 1))
    const p = plainPose(k)
    const tip = toPage(p, STAND.tip[0], STAND.tip[1], 0)
    expect(Math.hypot(tip.x - PLACES.socket[0], tip.y - PLACES.socket[1])).toBeLessThan(110)
    const lay = keyAt(ENTRANCE, beat(5, 3))
    expect(lay.x).toBeLessThan(k.x)
    expect(lay.y).toBeGreaterThan(PLACES.socket[1])
    expect(lay.up).toBe(0)
    const ups = [1, 2, 3, 4].map((n) => keyAt(ENTRANCE, beat(6, n + 0.9)).up)
    for (let i = 1; i < 4; i++) expect(ups[i]!).toBeGreaterThan(ups[i - 1]!)
    expect(keyAt(ENTRANCE, beat(8, 1.5))).toMatchObject({ x: lay.x, y: lay.y })
  })

  it('the border on 9.1 is one state: the entrance ends where round one begins, a hand above the floor, moving right', () => {
    expect(heroEntrance(16)).toEqual(heroRound1(16))
    expect(heroEntrance(16).at[2]).toBe(HERO.hand)
    expect(heroEntrance(16).at[0]).toBeGreaterThan(heroEntrance(15.8).at[0])
  })

  it('round one meets the machine where its owner puts it', () => {
    const at = (bar: number, b: number): [number, number, number] => heroRound1(beat(bar, b)).at
    expect(at(9, 3)).toEqual(at(9, 3.9))
    expect(at(9, 4.6)).toEqual([PLACES.gap[0], PLACES.gap[1], 55])
    expect(at(9, 4.6)[2]).toBeLessThan(PLACES.gap[2])
    expect(at(10, 2)[2]).toBeGreaterThan(PLACES.button[2])
    expect(Math.abs(at(10, 2)[0] - PLACES.button[0])).toBeLessThan(40)
    expect(at(10, 2.62)[2]).toBeLessThan(at(10, 2.5)[2])
    expect(at(12, 2)).toEqual(at(12, 2.9))
    expect(at(12, 2)[0]).toBeLessThan(PLACES.eye[0])
    expect(at(12, 2)[2]).toBe(PLACES.eye[2])
    expect(Math.abs(at(15, 3)[0] - PLACES.hull[0])).toBeLessThan(60)
    expect(at(15, 4)[0]).toBeGreaterThanOrEqual(PLACES.hang[0])
    expect(at(15, 4)[0]).toBeLessThanOrEqual(PLACES.hang[1])
    expect(at(14, 4)).toEqual([1555, 540, HERO.flat])
    expect(at(16, 1)).toEqual([PLACES.bat[0], PLACES.bat[1], PLACES.bat[2]])
    expect(at(16, 2.5)[0]).toBe(PLACES.pane[0])
    expect(at(16, 2.5)[1]).toBeGreaterThan(PLACES.pane[1])
    expect(at(16, 2.5)[1]).toBeLessThan(PLACES.pane[2])
  })

  it('he lies flat and still from 16.3 to the bar line, short of the place where he will wake, his point toward the machine', () => {
    const a = keyAt(ROUND1, beat(16, 3))
    const z = keyAt(ROUND1, beat(17, 1))
    expect([a.x, a.y, a.h, a.up]).toEqual([z.x, z.y, z.h, z.up])
    expect(a.up).toBe(0)
    expect(a.x - PLACES.waking[0]).toBeGreaterThan(30)
    expect(a.x - PLACES.waking[0]).toBeLessThan(80)
    expect(((a.point % 360) + 360) % 360).toBe(0)
  })

  it('he stays inside the room and never under the floor', () => {
    for (let b = 0; b <= 48; b += STEP) {
      const [x, y, h] = (b < 16 ? heroEntrance(b) : heroRound1(b)).at
      expect(x).toBeGreaterThan(60)
      expect(x).toBeLessThan(1860)
      expect(y).toBeGreaterThan(330)
      expect(y).toBeLessThan(1050)
      expect(h).toBeGreaterThanOrEqual(HERO.flat)
    }
  })
})

describe('his last pose of the fight, the border on bar line 56', () => {
  const marks = { arms: SHOUT.arms, charge: SHOUT.beats[0], thrust: SHOUT.fire - FIRE.ahead, fire: SHOUT.fire, end: SHOUT.gone }
  const base = { arrow: { x: LAST.stand[0], y: LAST.stand[1] }, target: { x: LEFT.x, y: LEFT.y }, charge: 1, shot: 1, button: { x: LEFT.x, y: LEFT.y, w: BUTTON[0], h: BUTTON[1] } }
  const old = (): StandPose => {
    const time = (CUE.WALK - CUE.ARMS) / SCENE.fps
    setFilmFrame(CUE.WALK)
    const before = finishState({ ...base, time, marks })
    const s = finishState({ ...base, time, marks: { ...marks, walk: time }, walk: { x: before.feet.x, y: before.feet.y, walked: 0, pace: 0 } })
    setFilmFrame(null)
    return s.pose
  }

  it('is the pose the old film gives him on the walk cue, the first fixed frame', () => {
    const p = old()
    const mine = heroFinish(beat(56, 1))
    for (const k of ['rise', 'legs', 'arms', 'lean', 'stretch', 'puff', 'tremble', 'strain'] as const) expect(mine[k]).toBeCloseTo(p[k], 9)
    for (const k of ['hip', 'hands', 'feet', 'grip', 'toes', 'knees'] as const) (mine[k] as number[] | number[][]).flat().forEach((v, n) => expect(v).toBeCloseTo((p[k] as number[] | number[][]).flat()[n]!, 9))
    expect(mine.ground).toBeCloseTo(0, 6)
    expect(p.scale).toBe(HERO.scale)
  })

  it('stands him where the first fixed frame has him: the old film shoves his feet back from under his stand, and its arrow lies 5.6 right and 32.65 down of the stand on that frame', () => {
    const p = old()
    const mine = heroFinish(beat(56, 1))
    expect(mine.x).toBeCloseTo(p.x + 5.6, 1)
    expect(mine.y).toBeCloseTo(p.y + 32.65, 1)
    expect([mine.x, mine.y]).toEqual([LAST_FEET[0], LAST_FEET[1]])
  })

  it('he is down in that pose by 55.4+ and does not move over the tail', () => {
    const shown = (q: StandPose): number[] => [q.x, q.y, q.ground, q.rise, q.legs, q.arms, q.lean, q.stretch, q.puff, q.tremble, q.strain, ...q.hip, ...q.hands.flat(), ...q.feet.flat(), ...q.grip, ...q.toes, ...q.knees]
    const last = shown(heroFinish(beat(56, 1)))
    for (const b of [beat(55, 4.5), beat(55, 4.8), beat(55, 4.99)]) shown(heroFinish(b)).forEach((v, n) => expect(v).toBeCloseTo(last[n]!, 9))
    expect(last).toEqual(shown({ ...LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], ground: 0 }))
  })
})
