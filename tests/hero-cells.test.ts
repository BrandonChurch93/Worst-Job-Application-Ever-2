import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ENTRANCE, heroEntrance } from '../src/cursor/fight/entrance'
import { PLACES } from '../src/cursor/fight/places'
import { CURSOR, HERO, beat, keyAt, plainPose } from '../src/cursor/fight/plain'
import { ROUND1, heroRound1 } from '../src/cursor/fight/round1'
import { POSES, STAND, tilt, toPage, type StandPose } from '../src/cursor/stand/rig'
import { FINISH, LAST_FEET, LAST_POSE, heroFinish } from '../src/cursor/fight/finish'
import { HUSH, heroHush } from '../src/cursor/fight/hush'
import { laidOut } from '../src/cursor/fight/figure'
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
    expect(at(10, 2)[0] - PLACES.button[0]).toBeGreaterThan(50)
    expect(at(10, 2)[0] - PLACES.button[0]).toBeLessThan(110)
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

  it('stands him where the first fixed frame has him: his feet are on the old film\'s own place on that frame, to the last digit', () => {
    const p = old()
    const mine = heroFinish(beat(56, 1))
    expect(mine.x).toBe(p.x)
    expect(mine.y).toBe(p.y)
    expect([mine.x, mine.y]).toEqual([LAST_FEET[0], LAST_FEET[1]])
  })

  it('he is down in that pose by 55.4+ and does not move over the tail', () => {
    const shown = (q: StandPose): number[] => [q.x, q.y, q.ground, q.rise, q.legs, q.arms, q.lean, q.stretch, q.puff, q.tremble, q.strain, ...q.hip, ...q.hands.flat(), ...q.feet.flat(), ...q.grip, ...q.toes, ...q.knees]
    const last = shown(heroFinish(beat(56, 1)))
    for (const b of [beat(55, 4.5), beat(55, 4.8), beat(55, 4.99)]) shown(heroFinish(b)).forEach((v, n) => expect(v).toBeCloseTo(last[n]!, 9))
    expect(last).toEqual(shown({ ...LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], ground: 0 }))
  })
})

describe('his rise on 51.1: up and back over his stand, laid out along his beam', () => {
  const stand = PLACES.stand
  const bore = [750, 665] as const
  const palms = (p: StandPose): { x: number; y: number; z: number } => toPage(p, (p.hands[0][0] + p.hands[1][0]) / 2, (p.hands[0][1] + p.hands[1][1]) / 2, (p.hands[0][2] + p.hands[1][2]) / 2)
  const hip = (p: StandPose): { x: number; y: number; z: number } => toPage(p, p.hip[0], p.hip[1], 0)
  const posed = (b: number): StandPose => ({ ...heroFinish(b), scale: HERO.scale })

  it('his shoes are on the ground at his stand until 51.1', () => {
    for (const b of [beat(49, 1), beat(50, 3), beat(51, 1)]) {
      const p = posed(b)
      expect(p.ground).toBe(0)
      expect([p.x, p.y]).toEqual([stand[0], stand[1]])
      p.feet.forEach((f) => expect(toPage(p, f[0], f[1], 0).z).toBeCloseTo(0, 6))
    }
  })

  it('on the frame of 51.1 he is one whole him: he moves less than two pixels of the page over that frame, and he is off the ground three frames on', () => {
    const a = posed(beat(51, 1)), b = posed(beat(51, 1) + STEP), c = posed(beat(51, 1) + 3 * STEP)
    expect(Math.hypot(hip(b).x - hip(a).x, hip(b).y - hip(a).y, hip(b).z - hip(a).z)).toBeLessThan(2)
    expect(Math.hypot(palms(b).x - palms(a).x, palms(b).y - palms(a).y, palms(b).z - palms(a).z)).toBeLessThan(2)
    expect(c.ground).toBeGreaterThan(5)
  })

  it('from 51.2 to 54.1 he hangs about one and a half body lengths up and behind his stand, his plane upright', () => {
    for (const b of [beat(51, 2), beat(52, 1), beat(53, 1), beat(54, 1)]) {
      const p = posed(b)
      const h = hip(p)
      expect(tilt(p)).toBeCloseTo(Math.PI / 2, 6)
      expect(h.z).toBeGreaterThan(150)
      expect(h.z).toBeLessThan(200)
      expect(h.x).toBeLessThan(stand[0] - 40)
      expect(h.x).toBeGreaterThan(stand[0] - 130)
      p.feet.forEach((f) => expect(toPage(p, f[0], f[1], 0).z).toBeGreaterThan(120))
    }
  })

  it('he lies out behind his two hands and the line from his feet through his hands slants down toward the bores', () => {
    for (const b of [beat(51, 2), beat(52, 3), beat(54, 1)]) {
      const p = posed(b)
      const at = palms(p)
      const h = hip(p)
      const feet = p.feet.map((f) => toPage(p, f[0], f[1], 0))
      feet.forEach((f) => { expect(f.x).toBeLessThan(h.x); expect(f.z).toBeGreaterThan(h.z) })
      expect(at.x).toBeGreaterThan(h.x + 80)
      expect(at.z).toBeLessThan(h.z - 20)
      expect(at.x).toBeLessThan(bore[0])
      expect(Math.hypot(bore[0] - at.x, bore[1] - at.y, at.z)).toBeGreaterThan(160)
    }
  })

  it('each break of the kill kicks him back about a body length within six frames and he is forward again before the next', () => {
    for (const b of [beat(52, 1), beat(52, 4), beat(53, 1), beat(53, 2), beat(53, 3)]) {
      const before = hip(posed(b)), kicked = hip(posed(b + 6 * STEP)), home = hip(posed(b + (b === beat(53, 3) ? 0.6 : 0.85)))
      expect(before.x - kicked.x).toBeGreaterThan(90)
      expect(Math.abs(home.x - before.x)).toBeLessThan(12)
    }
  })

  it('the step of 48.4 is one planted step of a body length and his shoes stay where it lands to the bar line', () => {
    const back = posed(beat(48, 3.7)), down = posed(beat(48, 4)), held = posed(beat(48, 4.65))
    expect(down.x - back.x).toBeGreaterThan(100)
    expect(held.x).toBe(down.x)
    expect(hip(held).x).toBeGreaterThan(hip(down).x + 8)
  })

  it('on 46.1 his own beam drives his whole body back and he digs in', () => {
    const fired = posed(beat(46, 1)), back = posed(beat(46, 1.2)), dug = posed(beat(46, 2))
    expect(fired.x - back.x).toBeGreaterThan(35)
    expect(dug.x).toBeGreaterThan(back.x + 10)
    expect(dug.lean).toBeLessThan(fired.lean)
  })

  it('the wash of 54.1 rocks him back where he hangs and he comes back to his line', () => {
    const before = posed(beat(54, 1)), rocked = posed(beat(54, 1.4)), after = posed(beat(54, 2.5))
    expect(hip(rocked).x).toBeLessThan(hip(before).x - 15)
    expect(palms(rocked).z).toBeGreaterThan(palms(before).z + 20)
    expect(hip(after).x).toBeCloseTo(hip(before).x, 6)
  })

  it('after the wash he lets go and swings down, and on 55.2 he turns to the cap that lands beside him', () => {
    const braced = posed(beat(54, 2.5)), loose = posed(beat(54, 3.3)), hung = posed(beat(55, 1)), sees = posed(beat(55, 2.3))
    expect(Math.abs(loose.lean - braced.lean)).toBeGreaterThan(0.1)
    expect(Math.abs(hung.lean - braced.lean)).toBeGreaterThan(0.5)
    expect(Math.abs(sees.lean - posed(beat(55, 2)).lean)).toBeGreaterThan(0.4)
  })

  it('on 55.4 he falls across the picture: still up and off to the side on 55.3, on the ground on 55.4, on the place of the first fixed frame', () => {
    const up = posed(beat(55, 3)), down = posed(beat(55, 4))
    expect(up.ground).toBeGreaterThan(100)
    expect(down.ground).toBe(0)
    expect(Math.hypot(up.x - LAST_FEET[0], up.y - LAST_FEET[1])).toBeGreaterThan(60)
    expect([down.x, down.y]).toEqual([LAST_FEET[0], LAST_FEET[1]])
    expect(tilt(down)).toBeCloseTo(tilt({ rise: down.rise }), 9)
  })
})

describe('his length in bars 42 to 55: no key of the fight makes him longer or shorter', () => {
  const src = (...at: string[]): string => readFileSync(join(__dirname, '..', 'src', ...at), 'utf8')
  const mine = [['cursor', 'fight', 'figure.ts'], ['cursor', 'fight', 'hush.ts'], ['cursor', 'fight', 'finish.ts'], ['scenes', 'fight', 's7-bars-042-045', 'hero.ts'], ['scenes', 'fight', 's8-bars-046-055', 'hero.ts']]
  const rig = Object.values(POSES).map((p) => p.stretch)
  const own = (v: number): boolean => v === 1 || rig.includes(v)
  const keys = [...HUSH, ...FINISH]

  it('the fight writes no length of its own: the only length written in his files of the fight is 1, and the one of the pinned last pose', () => {
    const written = mine.flatMap((f) => [...src(...f).matchAll(/stretch: ([^,} ]+)/g)].map((m) => m[1]))
    expect(written.filter((v) => v !== '1')).toEqual([String(LAST_POSE.stretch)])
    expect(src('scenes', 'fight', 's8-bars-046-055', 'hero.ts')).not.toMatch(/stretch|puff/)
    expect(src('scenes', 'fight', 's7-bars-042-045', 'hero.ts')).not.toMatch(/stretch|puff/)
  })

  it('every key is at length 1, at the length of one of his standing figure\'s own poses, between two of those where two are blended, or the last pose', () => {
    const blends = keys.filter((k) => !own(k.pose.stretch) && k.pose !== LAST_POSE)
    for (const k of blends) {
      expect(k.pose.stretch).toBeGreaterThan(POSES.kneesLand.stretch)
      expect(k.pose.stretch).toBeLessThan(POSES.fire.stretch)
    }
    expect(keys.filter((k) => k.pose.stretch > 1).every((k) => k.pose.stretch <= POSES.fire.stretch && k.b < beat(51, 1.75))).toBe(true)
    expect(keys.filter((k) => k.pose === LAST_POSE).map((k) => k.b)).toEqual([beat(55, 4.5), beat(56, 1)])
  })

  it('laid out along his beam he is exactly his own length, at every slant, and so on every frame from 51.2 to 54.2+', () => {
    for (const deg of [-40, -22, -10, 2]) expect(laidOut(deg).stretch).toBe(1)
    for (let b = beat(51, 1.75); b <= beat(54, 2.5); b += 0.02) expect(heroFinish(b).stretch).toBe(1)
  })

  it('played, he is never longer than his own firing pose and never shorter than his own landing pose, and he is his own length on 44.4+', () => {
    for (let b = beat(42, 1); b < beat(56, 1); b += 0.02) {
      const s = (b < beat(46, 1) ? heroHush(b) : heroFinish(b)).stretch
      expect(s).toBeLessThanOrEqual(POSES.fire.stretch + 1e-12)
      expect(s).toBeGreaterThanOrEqual(POSES.kneesLand.stretch - 1e-12)
    }
    expect(heroHush(beat(44, 4.6)).stretch).toBe(1)
  })
})
