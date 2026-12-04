import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ENTRANCE, heroEntrance } from '../src/cursor/fight/entrance'
import { PLACES } from '../src/cursor/fight/places'
import { CURSOR, HERO, beat, keyAt, plainPose } from '../src/cursor/fight/plain'
import { ROUND1, heroRound1 } from '../src/cursor/fight/round1'
import { POSES, STAND, bodyAt, tilt, toPage, type StandPose } from '../src/cursor/stand/rig'
import { FINISH, LAST_FEET, LAST_POSE, heroFinish } from '../src/cursor/fight/finish'
import { HUSH, heroHush } from '../src/cursor/fight/hush'
import { GRID } from '../src/scenes/fight/clock/table'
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

  it('from 55.2.3 to 55.3 he dives to the cap: his plane stays up until 55.2.9, his body lies at a slant, never level and never upright, his hands free of each other, the leading hand ahead of his point and off to its side, the other back over him', () => {
    for (let b = beat(55, 2.3); b <= beat(55, 3); b += STEP / 4) {
      const p = heroFinish(b), down = -(p.lean + Math.PI / 2)
      if (b <= beat(55, 2.9)) expect(tilt(p)).toBeCloseTo(Math.PI / 2, 9)
      expect(down).toBeGreaterThan(0.6)
      expect(down).toBeLessThan(0.95)
      expect(p.jaw ?? 0).toBe(0)
      const along = (h: readonly number[]): number => (h[0]! - p.hip[0]) * Math.cos(down) - (h[1]! - p.hip[1]) * Math.sin(down)
      const aside = (h: readonly number[]): number => (h[0]! - p.hip[0]) * Math.sin(down) + (h[1]! - p.hip[1]) * Math.cos(down)
      expect(along(p.hands[1])).toBeGreaterThan(70)
      expect(aside(p.hands[1])).toBeLessThan(-25)
      expect(along(p.hands[0])).toBeLessThan(30)
      expect(aside(p.hands[0])).toBeGreaterThan(30)
    }
  })

  it('in the dive he is not one stiff shape: any six frames apart a foot has moved, while his body turns under a tenth of a turn', () => {
    for (let b = beat(55, 2.3); b <= beat(55, 3) - 6 * STEP; b += STEP) {
      const p = heroFinish(b), n = heroFinish(b + 6 * STEP)
      expect(Math.max(Math.hypot(n.feet[0][0] - p.feet[0][0], n.feet[0][1] - p.feet[0][1]), Math.hypot(n.feet[1][0] - p.feet[1][0], n.feet[1][1] - p.feet[1][1]))).toBeGreaterThan(1.5)
      expect(Math.abs(n.lean - p.lean)).toBeLessThan(0.2)
    }
  })

  it('in the turn to his knees his legs trail out behind him and his gloves keep apart, each clear of his shoes, until the last frames', () => {
    for (let b = beat(55, 3.1); b <= beat(55, 3.8); b += STEP / 4) {
      const p = heroFinish(b), far = (u: readonly number[], v: readonly number[]): number => Math.hypot(u[0]! - v[0]!, u[1]! - v[1]!)
      for (const f of p.feet) {
        expect(far(f, p.hip)).toBeGreaterThan(36)
        expect(f[0]).toBeLessThan(p.hip[0] - 15)
        for (const h of p.hands) expect(far(f, h)).toBeGreaterThan(25)
      }
      expect(far(p.hands[0], p.hands[1])).toBeGreaterThan(55)
      expect(p.hands[1][0] - p.hands[0][0]).toBeGreaterThan(0)
    }
  })

  it('in the turn his two shoes keep apart from each other until he folds for the ground, and his swing shows in the first fifth of a beat', () => {
    const far = (u: readonly number[], v: readonly number[]): number => Math.hypot(u[0]! - v[0]!, u[1]! - v[1]!)
    for (let b = beat(55, 3.5); b <= beat(55, 3.8); b += STEP / 4) {
      const p = heroFinish(b)
      expect(far(p.feet[0], p.feet[1])).toBeGreaterThan(22)
    }
    const a = heroFinish(beat(55, 2.3)), z = heroFinish(beat(55, 2.5))
    expect(Math.max(far(a.feet[0], z.feet[0]), far(a.feet[1], z.feet[1]))).toBeGreaterThan(6)
    expect(far(a.hands[0], z.hands[0])).toBeGreaterThan(6)
  })

  it('his plane does not jump on 55.1: it stays up until 55.2.9 and is down on the ground by 55.4', () => {
    expect(tilt(heroFinish(beat(55, 1)))).toBeCloseTo(tilt(heroFinish(beat(55, 1) - STEP / 4)), 9)
    for (let b = beat(55, 2.9); b < beat(55, 4); b += STEP / 4) expect(Math.abs(tilt(heroFinish(b + STEP / 4)) - tilt(heroFinish(b)))).toBeLessThan(0.03)
    expect(tilt(heroFinish(beat(55, 4)))).toBeCloseTo(STAND.rise, 9)
  })

  it('from 55.2.3 to 55.4 the middle of his body falls in one quickening curve with no hover: lower on every frame, and each tenth of a beat a longer drop than the one before', () => {
    const high = (b: number): number => bodyAt(posed(b)).z
    let last = high(beat(55, 2.3))
    for (let b = beat(55, 2.3) + STEP; b <= beat(55, 4); b += STEP) { const z = high(b); expect(z).toBeLessThan(last); last = z }
    let fell = 0
    for (let n = 0; n < 17; n++) {
      const d = high(beat(55, 2.3) + n / 10) - high(beat(55, 2.3) + (n + 1) / 10)
      expect(d).toBeGreaterThan(fell)
      fell = d
    }
    for (let b = beat(55, 2.3); b <= beat(55, 4); b += STEP / 4) expect(heroFinish(b).ground).toBeGreaterThanOrEqual(0)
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

describe('his length and swell in the fight stay inside the range of his standing figure\'s own poses', () => {
  const lengths = Object.values(POSES).map((p) => p.stretch)
  const LEAST = Math.min(...lengths), MOST = Math.max(...lengths)
  const SWELL = 0.35
  const quarter = 1 / (GRID.beatSeconds * GRID.fps) / 4

  it('the range is the one his own poses show: length 0.88 to 1.08', () => {
    expect([LEAST, MOST]).toEqual([POSES.kneesLand.stretch, POSES.fireOver.stretch])
    expect([LEAST, MOST]).toEqual([0.88, 1.08])
  })

  it('no key written for the fight is longer or shorter than that, and none swells more than 0.35', () => {
    for (const k of [...HUSH, ...FINISH]) {
      expect(k.pose.stretch).toBeGreaterThanOrEqual(LEAST)
      expect(k.pose.stretch).toBeLessThanOrEqual(MOST)
      expect(k.pose.puff).toBeLessThanOrEqual(SWELL)
    }
    expect(FINISH.filter((k) => k.pose.stretch === MOST).length).toBeGreaterThan(0)
  })

  it('on every quarter frame of bars 5 to 16 the plain arrow is exactly his own length, with no swell', () => {
    for (let b = beat(5, 1); b < beat(17, 1); b += quarter) {
      const p = plainPose(keyAt(b < beat(9, 1) ? ENTRANCE : ROUND1, b))
      expect(p.stretch).toBe(1)
      expect(p.puff).toBe(0)
    }
  })

  it('on every quarter frame of bars 42 to 55 his length is inside the range and his swell is 0.35 or under', () => {
    let longest = 0, shortest = 9
    for (let b = beat(42, 1); b < beat(56, 1); b += quarter) {
      const p = b < beat(46, 1) ? heroHush(b) : heroFinish(b)
      longest = Math.max(longest, p.stretch)
      shortest = Math.min(shortest, p.stretch)
      expect(p.puff).toBeLessThanOrEqual(SWELL)
    }
    expect(longest).toBeLessThanOrEqual(MOST)
    expect(longest).toBe(MOST)
    expect(shortest).toBeGreaterThanOrEqual(LEAST)
  })

  it('the breath of the last frames adds a swell of 0.35 at most and leaves his length inside the range', () => {
    const text = readFileSync(join(__dirname, '..', 'src', 'scenes', 'fight', 's8-bars-046-055', 'hero.ts'), 'utf8')
    const given = /const BREATH = \{[^}]*puff: ([0-9.]+)[^}]*stretch: ([0-9.]+) \}/.exec(text)
    expect(given).not.toBeNull()
    expect(Number(given![1])).toBeLessThanOrEqual(SWELL)
    expect(LAST_POSE.puff + Number(given![1])).toBeLessThanOrEqual(SWELL)
    expect(LAST_POSE.stretch + Number(given![2])).toBeLessThanOrEqual(MOST)
    expect(LAST_POSE.stretch).toBeGreaterThanOrEqual(LEAST)
  })
})
