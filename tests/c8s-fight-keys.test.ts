import { afterEach, describe, expect, it } from 'vitest'
import { SCORE, beatAt, breathAt, breathSilence, fightClock, fightFrames, frameAt, setBreathSilence, setFightClock } from '../src/boss/fight/score'
import { FIGHT, fightContacts, fightFxAt, fightFxIn, fightLiftAt, fightLiftIn, fightPlaceAt, fightPlaceIn, fightPoseAt, fightPoseIn, fightSkids, fightSpanIn } from '../src/boss/fight/choreo'
import { fightEventCounts, fightEvents, fightEventsIn } from '../src/boss/fight/events'

// The keys the critic asked for on the first sheet of the fight in the film's light, and the one number of the Breath.
describe('round two: the keys of the first exchange, the skid, the open hand, and the Breath as one number', () => {
  afterEach(() => { setBreathSilence(0); setFightClock(null) })

  it('the straight right (43.3): a wind-up with both hands in and the body leaning back, a drive of 30 px or more that stops dead, the contact held, and a recoil off the guard', () => {
    const hit = frameAt('43.3')
    const blow = fightContacts().find((c) => c.frame === hit)!
    expect(blow.kind).toBe('punch')
    const reach = (f: number): number => Math.max(...fightPoseIn(f)!.hands.map((h) => h[0]))
    // Wind-up: for the frames before the fist leaves, no hand is further ahead of him than a guard, the right is behind him, and he leans back 15 degrees or more.
    for (const f of [hit - 6, hit - 5, hit - 4, hit - 3]) expect(reach(f), `frame ${f}`).toBeLessThanOrEqual(26)
    expect(Math.min(...fightPoseIn(hit - 3)!.hands.map((h) => h[0]))).toBeLessThanOrEqual(-34)
    expect(fightPoseIn(hit - 3)!.lean).toBeGreaterThanOrEqual((15 * Math.PI) / 180)
    expect(fightPoseIn(hit - 3)!.bend).toBeDefined()
    // No two frames of the wind-up alike: the right fist goes further back on each.
    const back = (f: number): number => Math.min(...fightPoseIn(f)!.hands.map((h) => h[0]))
    for (const f of [hit - 6, hit - 5, hit - 4]) expect(back(f + 1), `frame ${f + 1}`).toBeLessThan(back(f) - 2)
    // The drive: his whole body comes in 30 px or more over the last three frames.
    expect(Math.hypot(fightPlaceIn(hit)![0] - fightPlaceIn(hit - 3)![0], fightPlaceIn(hit)![1] - fightPlaceIn(hit - 3)![1])).toBeGreaterThanOrEqual(30)
    // Contact: the arm is out, and the fist that landed keeps its place on him for the next two frames while no two of the three frames are one picture (the
    // sheet critic on sheet 1g): he goes on with the boss's plate as it gives (5 px or more a frame, 15 in all at most), the body presses in behind the fist
    // and then comes off it (the hip and the lean go one way and then the other), and the rear fist moves.
    expect(reach(hit)).toBeGreaterThanOrEqual(70)
    for (const f of [hit + 1, hit + 2]) {
      expect(fightPoseIn(f)!.hands[1]).toEqual(fightPoseIn(hit)!.hands[1])
      expect(fightPoseIn(f)!.x - fightPoseIn(f - 1)!.x).toBeGreaterThanOrEqual(5)
      expect(Math.hypot(...fightPoseIn(f)!.hands[0].map((v, k) => v - fightPoseIn(f - 1)!.hands[0][k]!))).toBeGreaterThanOrEqual(5)
    }
    expect(fightPoseIn(hit + 2)!.x - fightPoseIn(hit)!.x).toBeLessThanOrEqual(15)
    expect(fightPoseIn(hit + 1)!.hip[0]).toBeGreaterThan(fightPoseIn(hit)!.hip[0])
    expect(fightPoseIn(hit + 2)!.hip[0]).toBeLessThan(fightPoseIn(hit)!.hip[0])
    expect(fightPoseIn(hit + 1)!.lean).toBeLessThan(fightPoseIn(hit)!.lean - 0.05)
    expect(fightPoseIn(hit + 2)!.lean).toBeGreaterThan(fightPoseIn(hit)!.lean + 0.03)
    // The frame before the contact is the contact's own picture short of the plate: the turn is done by then (the lean within 0.01 of the contact's) and the
    // last frame is travel along the blow alone (the sheet critic on the still at 24 samples: the fist was lost in the smear of a turn).
    expect(Math.abs(fightPoseIn(hit - 1)!.lean - fightPoseIn(hit)!.lean)).toBeLessThan(0.01)
    // The fist travels 8 px inside that frame and no more (the second still at 24 samples: at 17 px with the arm still coming out, arm and fist were one smear).
    expect(fightPlaceIn(hit)![0] - fightPlaceIn(hit - 1)![0]).toBeGreaterThanOrEqual(6)
    expect(fightPlaceIn(hit)![0] - fightPlaceIn(hit - 1)![0]).toBeLessThanOrEqual(10)
    expect(fightPoseIn(hit - 1)!.hands[1]).toEqual(fightPoseIn(hit)!.hands[1])
    expect(fightPlaceIn(hit)![1]).toBeCloseTo(fightPlaceIn(hit - 1)![1], 5)
    // The block costs him (the sheet critic on strip 1c, December 2: "the first frame takes 30 px or more, then it slows (thrown, not drifting), and his body
    // tips back 10 degrees with it"; its 30 px are of the tile, 17 of the page): in the ONE frame after the hold he is 15 px or more back off the guard,
    // every frame after that takes less than the one before, and he tips back 10 degrees or more in that frame. The arm is still before him.
    const back1 = fightPlaceIn(hit + 2)![0] - fightPlaceIn(hit + 3)![0]
    expect(back1).toBeGreaterThanOrEqual(15)
    expect(fightPlaceIn(hit + 3)![0] - fightPlaceIn(hit + 4)![0]).toBeLessThan(back1 / 2)
    expect(fightPoseIn(hit + 3)!.lean - fightPoseIn(hit + 2)!.lean).toBeGreaterThanOrEqual((10 * Math.PI) / 180)
    // He coils and releases (the same sheet): over the wind-up the body turns a further 25 degrees or more away from the boss and draws in 5 in 100 or more;
    // on the contact he leans 45 degrees or more INTO the blow.
    expect(fightPoseIn(hit - 3)!.lean - fightPoseIn(hit - 6)!.lean).toBeGreaterThanOrEqual((25 * Math.PI) / 180)
    expect(fightPoseIn(hit - 3)!.stretch).toBeLessThanOrEqual(0.95)
    expect(fightPoseIn(hit)!.lean).toBeLessThanOrEqual((-45 * Math.PI) / 180)
    // No knot under him and no hoop over him as he is thrown and turns over (the sheet on 9046 and 9047): from the throw to the layout no shoe is nearer the
    // hip than 24 (a leg folded on itself), and no fist is nearer the hip than 16.
    for (let f = hit + 3; f <= hit + 10; f++) {
      const p = fightPoseIn(f)!
      for (const s of p.feet) expect(Math.hypot(s[0] - p.hip[0], s[1] - p.hip[1]), `shoe, frame ${f}`).toBeGreaterThanOrEqual(24)
      for (const h of p.hands) expect(Math.hypot(h[0] - p.hip[0], h[1] - p.hip[1]), `fist, frame ${f}`).toBeGreaterThanOrEqual(16)
    }
    expect(reach(hit + 4)).toBeGreaterThanOrEqual(55)
  })

  it('the knee (44.1): the contact is held two frames and he goes on through it', () => {
    const hit = frameAt('44.1')
    expect(fightContacts().find((c) => c.frame === hit)!.kind).toBe('kick')
    for (const k of [1, 2]) expect(fightPoseIn(hit + k)!.feet[1], `the shoe of the knee that landed, ${hit + k}`).toEqual(fightPoseIn(hit)!.feet[1])
    expect(fightPoseIn(hit + 1)!.feet[0]).not.toEqual(fightPoseIn(hit)!.feet[0])
    expect(fightPlaceIn(hit + 6)![0]).toBeGreaterThan(fightPlaceIn(hit)![0] + 6)
  })

  it('the skid (to 45.1): he leans back 20 degrees or more, both shoes plough 200 px or more of the page, and sparks and dust trail them', () => {
    const end = frameAt('45.1')
    const skid = fightSkids().find((k) => k.to === end)!
    expect(skid).toBeDefined()
    for (const shoe of skid.shoes) expect(Math.hypot(shoe[1][0] - shoe[0][0], shoe[1][1] - shoe[0][1])).toBeGreaterThanOrEqual(200)
    for (let f = skid.from + 3; f <= end; f++) expect(Math.abs(fightPoseIn(f)!.lean), `frame ${f}`).toBeGreaterThanOrEqual(20 * Math.PI / 180)
    const fx = fightFxIn(end)
    const dust = fx.sparks.filter((s) => s.dust), lit = fx.sparks.filter((s) => !s.dust)
    expect(dust.length).toBeGreaterThanOrEqual(16)
    expect(lit.length).toBeGreaterThanOrEqual(8)
    // The trail is 100 px long or more at the film's 960 (200 px of the page), and none of it stands higher than his ankle.
    const xs = fx.sparks.map((s) => s.x)
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThanOrEqual(200)
    // (Over the slab its shoe stood on: the floor heaves, so the bar is the ankle over the highest slab of the skid.)
    let slab = 0
    for (let f = skid.from; f <= end; f++) slab = Math.max(slab, ...fightLiftIn(f))
    for (const s of fx.sparks) expect(s.z + (s.dust ? 0 : s.r)).toBeLessThanOrEqual(slab + 24)
    // No spark outside a skid: before it, and once the last one has died.
    expect(fightFxIn(skid.from - 1).sparks).toEqual([])
    expect(fightFxIn(end + 30).sparks).toEqual([])
  })

  it('the open hand (45.2+): one arm at its length toward the boss, the hand open, the other by his side', () => {
    const p = fightPoseIn(frameAt('45.2') + 16)!
    const [near, far] = [...p.hands].sort((a, b) => a[0] - b[0])
    expect(far![0]).toBeGreaterThanOrEqual(48)
    expect(near![0]).toBeLessThanOrEqual(0)
    // `grip` is how closed a hand is: the one that is out is wide open (0), the one by his side is a fist (1).
    const out = p.hands.indexOf(far!)
    expect(p.grip[out]).toBe(0)
    expect(p.grip[1 - out]).toBe(1)
  })

  it('the Breath is one number: silent beats before bar 70 move bars 70 and 71 and the end, and nothing of bars 42 to 69', () => {
    expect(breathSilence()).toBe(0)
    expect(fightFrames()).toBe(SCORE.frames)
    expect(FIGHT.until).toBe(SCORE.base + SCORE.frames)
    const before = { blows: fightContacts().map((c) => c.frame), events: fightEvents().map((e) => `${e.name}@${e.frame}`), counts: fightEventCounts(), pose: fightPoseIn(frameAt('69.4'))!, end: fightPlaceIn(FIGHT.until - 1)! }
    const beat = SCORE.beatSeconds * SCORE.fps

    setBreathSilence(6.5)
    expect(breathSilence()).toBe(6.5)
    expect(fightFrames()).toBe(Math.round((130 + 6.5) * beat))
    expect(FIGHT.until).toBe(SCORE.base + fightFrames())
    // The band stops where it did; bar 70 begins 6.5 beats later.
    expect(breathAt()).toBe(3200)
    expect(beatAt('69.4')).toBe(Math.round(111 * beat))
    expect(beatAt('70.1')).toBe(Math.round(118.5 * beat))
    expect(beatAt('79.1')).toBe(Math.round(126.5 * beat))
    expect(beatAt('81.3')).toBe(fightFrames())
    // Every blow and every event is on the frame it was on; the Breath's event stays on the end of bar 69.
    expect(fightContacts().map((c) => c.frame)).toEqual(before.blows)
    // The three events of the ten beats after the join come after the Breath: they are 6.5 beats later, and nothing else has moved.
    const late = new Set(['fight-stance', 'fight-breath-in', 'fight-spark'])
    expect(fightEvents().filter((e) => !late.has(e.name)).map((e) => `${e.name}@${e.frame}`)).toEqual(before.events.filter((e) => !late.has(e.split('@')[0]!)))
    expect(fightEvents().filter((e) => late.has(e.name)).map((e) => `${e.name}@${e.frame}`)).toEqual(['79.1', '80.1', '81.2'].map((at, n) => `${[...late][n]}@${frameAt(at)}`))
    expect(frameAt('79.1')).toBe(12297 + Math.round(126.5 * beat) - 3429)
    expect(fightEventCounts()).toEqual(before.counts)
    expect(fightPoseIn(frameAt('69.4'))).toEqual(before.pose)
    // He is drawn on every frame of the longer Breath, breathes where he stood, and still ends on his mark.
    for (let f = SCORE.base + 3200; f < FIGHT.until; f++) expect(fightPoseIn(f), `frame ${f}`).not.toBeNull()
    expect(fightPoseIn(FIGHT.until)).toBeNull()
    const a = fightPlaceIn(SCORE.base + 3200)!, b = fightPlaceIn(SCORE.base + 3200 + Math.round(6 * beat))!
    expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeLessThan(2)
    expect(fightPlaceIn(FIGHT.until - 1)).toEqual(before.end)

    // A number that is no number, or below nothing, is no silence.
    setBreathSilence(Number.NaN); expect(fightFrames()).toBe(SCORE.frames)
    setBreathSilence(-3); expect(FIGHT.until).toBe(SCORE.base + SCORE.frames)
    expect(fightContacts().map((c) => c.frame)).toEqual(before.blows)
  })

  it('two counts of frames: with no clock the film file\'s frame is the fight\'s as far as the fight\'s room in the file goes (to the frame before ARMS) and nothing after; with one, every `At` asks its `In` through it, and each event is still given once', () => {
    const mid = frameAt('45.2')
    expect(mid).toBeLessThan(9667)
    expect(fightClock(mid)).toBe(mid)
    expect(fightClock(frameAt('55.2'))).toBe(frameAt('55.2'))
    expect(fightPoseAt(mid)).toEqual(fightPoseIn(mid))
    expect(fightPoseAt(9666)).toEqual(fightPoseIn(9666))
    // Past the room the file's frame is not the fight's (tests/c8s-fight-room.test.ts holds the whole of it): the long score has a pose there, the file none.
    expect(fightPoseIn(9667)).not.toBeNull()
    expect(fightPoseAt(9667)).toBeNull()
    expect(fightPoseAt(frameAt('55.2'))).toBeNull()
    // A file that keeps 799 frames for the fight: its frame f is the fight's frame base + (f - base) * 3429 / 799.
    const toFight = (f: number): number => SCORE.base + (f - SCORE.base) * SCORE.frames / 799
    setFightClock(toFight)
    for (const f of [8868, 8900, 9100.5, 9400, 9666]) {
      expect(fightPoseAt(f), `frame ${f}`).toEqual(fightPoseIn(toFight(f)))
      expect(fightPlaceAt(f)).toEqual(fightPlaceIn(toFight(f)))
      expect(fightLiftAt(f)).toEqual(fightLiftIn(toFight(f)))
      expect(fightFxAt(f)).toEqual(fightFxIn(toFight(f)))
    }
    expect(fightPoseAt(9667)).toBeNull()
    // Stepping through the file's 799 frames gives every event once, in order, with its frame in the fight's own count.
    const got = []
    for (let f = 8868; f <= 9667; f++) got.push(...fightEventsIn(f - 1, f))
    expect(got).toEqual([...fightEvents()])
    setFightClock(null)
    expect(fightPoseAt(9667)).toBeNull()
  })

  it('the three beams (62.4, 63.1, 63.2+): he is clear over the first, flat under the second, clear over the third, for two frames each side of the beat', () => {
    // The boss helper's heights: beam 1 at 100 px up or lower where he is, beam 2 at 110 or higher, beam 3 at 90 or lower.
    for (let f = frameAt('62.4') - 2; f <= frameAt('62.4') + 2; f++) expect(fightSpanIn(f)!.low, `beam 1, frame ${f}`).toBeGreaterThanOrEqual(120)
    for (let f = frameAt('63.1') - 2; f <= frameAt('63.1') + 8; f++) expect(fightSpanIn(f)!.high, `beam 2, frame ${f}`).toBeLessThanOrEqual(80)
    for (let f = frameAt('63.2+') - 2; f <= frameAt('63.2+') + 2; f++) expect(fightSpanIn(f)!.low, `beam 3, frame ${f}`).toBeGreaterThanOrEqual(105)
    // Standing, he is his own height.
    const stand = fightSpanIn(frameAt('42.2'))!
    expect(stand.low).toBeLessThan(6)
    expect(stand.high).toBeGreaterThan(110)
  })

  it('the run back east under the rockets (50.4 to 52.1) passes pillar 1 on its south side, where every south eye sees him', () => {
    let seen = 0
    for (let f = frameAt('50.3'); f <= frameAt('52.1'); f++) {
      const p = fightPoseIn(f)!
      if (p.x < 520 || p.x > 640) continue
      seen++
      expect(p.y, `frame ${f}`).toBeGreaterThanOrEqual(410)
    }
    expect(seen).toBeGreaterThan(10)
  })
  // The sound helper's join Z2c (December 2): under film bars 70 and 71 the track plays as recorded (its bars 77 and 78), 21 hard hits, and "the picture answers
  // the hits" (the Builder). Thirteen of them are his own.
  it('film bars 70 and 71: thirteen hard hits of the track have a move of his on their own frame, and he is never one pose for two frames', () => {
    const at = (b: string): number => frameAt(b)
    const lift = (f: number): number => { const p = fightPoseIn(f)!; return Math.min(...p.feet.map((t) => t[1])) * (p.scale ?? 1) }
    const hip = (f: number): number => fightPoseIn(f)!.hip[1]
    // 70.1 his knees give: the hip is lowest ON the hit, 4 or more under where it was five frames before.
    expect(hip(at('70.1') - 5) - hip(at('70.1'))).toBeGreaterThanOrEqual(4)
    expect(hip(at('70.1') + 3)).toBeGreaterThan(hip(at('70.1')))
    // 70.2 the chest heaves: fullest on the hit.
    expect(fightPoseIn(at('70.2'))!.puff).toBeGreaterThanOrEqual(0.7)
    expect(fightPoseIn(at('70.2') - 6)!.puff).toBeLessThan(0.3)
    // 70.2+ he drops into the crouch: down on the hit, 8 or more under the frame four before.
    expect(hip(at('70.2+') - 4) - hip(at('70.2+'))).toBeGreaterThanOrEqual(8)
    // 70.3 he is off: on the floor three frames before, in the air three frames after. 70.4 the top of the leap. 71.1 he lands.
    expect(lift(at('70.3') - 3)).toBe(0)
    expect(lift(at('70.3') + 3)).toBeGreaterThan(20)
    let top = at('70.3')
    for (let f = at('70.3'); f <= at('71.1'); f++) if (lift(f) > lift(top)) top = f
    expect(Math.abs(top - at('70.4'))).toBeLessThanOrEqual(1)
    expect(lift(at('71.1') - 1)).toBeGreaterThan(0)
    expect(lift(at('71.1'))).toBe(0)
    // Dust at both shoes from the landing, and none the frame before.
    expect(fightFxIn(at('71.1') - 1).sparks.filter((k) => k.dust)).toEqual([])
    expect(fightFxIn(at('71.1') + 3).sparks.filter((k) => k.dust).length).toBeGreaterThanOrEqual(4)
    // 71.1e the knees at their lowest.
    for (const f of [at('71.1'), at('71.1e') + 4]) expect(hip(f)).toBeGreaterThan(hip(at('71.1e')))
    // 71.2 and 71.2+: each shoe is in the air three frames before its hit and down on it, drawn in under him (he landed wide).
    const shoe = (f: number, n: 0 | 1): readonly number[] => fightPoseIn(f)!.feet[n]
    expect(shoe(at('71.2') - 3, 0)[1]).toBeGreaterThan(0.5)
    expect(shoe(at('71.2'), 0)[1]).toBe(0)
    expect(shoe(at('71.2'), 0)[0]).toBeGreaterThanOrEqual(shoe(at('71.1') + 8, 0)[0] + 8)
    expect(shoe(at('71.2+') - 3, 1)[1]).toBeGreaterThan(0.5)
    expect(shoe(at('71.2+'), 1)[1]).toBe(0)
    expect(shoe(at('71.2+'), 1)[0]).toBeLessThanOrEqual(shoe(at('71.2'), 1)[0] - 4)
    // 71.3 the fists come up (highest on the hit); 71.3+ they shut (closed on the hit, open two frames before); 71.4 he has drawn himself in.
    const fist = (f: number): number => Math.max(...fightPoseIn(f)!.hands.map((h) => h[1]))
    expect(fist(at('71.3'))).toBeGreaterThan(fist(at('71.3') - 6) + 2)
    expect(fist(at('71.3'))).toBeGreaterThan(fist(at('71.3') + 6))
    expect(fightPoseIn(at('71.3+'))!.grip).toEqual([1, 1])
    expect(fightPoseIn(at('71.3+') - 2)!.grip[0]).toBeLessThan(0.95)
    expect(fightPoseIn(at('71.4'))!.strain).toBeLessThan(fightPoseIn(at('71.3+'))!.strain)
    // 71.4a he is off both feet (the hop into the stance of 79.1).
    expect(lift(at('71.4a'))).toBeGreaterThan(5)
    // No hit of the thirteen has moved a place or a beat of the old layout.
    expect([at('70.1'), at('70.3'), at('71.1'), at('71.4'), at('71.4a')]).toEqual([12068, 12126, 12183, 12268, 12290])
    for (const b of ['70.2', '70.2+']) expect([fightPoseIn(at(b))!.x, fightPoseIn(at(b))!.y]).toEqual([fightPoseIn(at('70.1'))!.x, fightPoseIn(at('70.1'))!.y])
    for (let f = at('70.1') - 5; f < at('71.4a'); f++) expect(JSON.stringify(fightPoseIn(f + 1)) === JSON.stringify(fightPoseIn(f)), `frames ${f} and ${f + 1} are one pose`).toBe(false)
  })
})
