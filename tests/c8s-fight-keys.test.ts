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
    const reach = (f: number): number => Math.max(...fightPoseAt(f)!.hands.map((h) => h[0]))
    // Wind-up: for the frames before the fist leaves, no hand is further ahead of him than a guard, the right is behind him, and he leans back 15 degrees or more.
    for (const f of [hit - 6, hit - 5, hit - 4, hit - 3]) expect(reach(f), `frame ${f}`).toBeLessThanOrEqual(26)
    expect(Math.min(...fightPoseAt(hit - 3)!.hands.map((h) => h[0]))).toBeLessThanOrEqual(-34)
    expect(fightPoseAt(hit - 3)!.lean).toBeGreaterThanOrEqual((15 * Math.PI) / 180)
    expect(fightPoseAt(hit - 3)!.bend).toBeDefined()
    // No two frames of the wind-up alike: the right fist goes further back on each.
    const back = (f: number): number => Math.min(...fightPoseAt(f)!.hands.map((h) => h[0]))
    for (const f of [hit - 6, hit - 5, hit - 4]) expect(back(f + 1), `frame ${f + 1}`).toBeLessThan(back(f) - 2)
    // The drive: his whole body comes in 30 px or more over the last three frames.
    expect(Math.hypot(fightPlaceAt(hit)![0] - fightPlaceAt(hit - 3)![0], fightPlaceAt(hit)![1] - fightPlaceAt(hit - 3)![1])).toBeGreaterThanOrEqual(30)
    // Contact: the arm is out, and it is the same pose and the same place on the next two frames.
    expect(reach(hit)).toBeGreaterThanOrEqual(70)
    for (const f of [hit + 1, hit + 2]) { expect(fightPoseAt(f)!.hands).toEqual(fightPoseAt(hit)!.hands); expect(fightPlaceAt(f)![0]).toBe(fightPlaceAt(hit)![0]) }
    // The block costs him: two frames after the hold he is 6 to 10 px back off the guard, the arm still out.
    const off = fightPlaceAt(hit)![0] - fightPlaceAt(hit + 4)![0]
    expect(off).toBeGreaterThanOrEqual(6)
    expect(off).toBeLessThanOrEqual(10)
    expect(reach(hit + 4)).toBeGreaterThanOrEqual(55)
  })

  it('the knee (44.1): the contact is held two frames and he goes on through it', () => {
    const hit = frameAt('44.1')
    expect(fightContacts().find((c) => c.frame === hit)!.kind).toBe('kick')
    expect(fightPoseAt(hit + 1)!.feet).toEqual(fightPoseAt(hit)!.feet)
    expect(fightPlaceAt(hit + 6)![0]).toBeGreaterThan(fightPlaceAt(hit)![0] + 10)
  })

  it('the skid (to 45.1): he leans back 20 degrees or more, both shoes plough 200 px or more of the page, and sparks and dust trail them', () => {
    const end = frameAt('45.1')
    const skid = fightSkids().find((k) => k.to === end)!
    expect(skid).toBeDefined()
    for (const shoe of skid.shoes) expect(Math.hypot(shoe[1][0] - shoe[0][0], shoe[1][1] - shoe[0][1])).toBeGreaterThanOrEqual(200)
    for (let f = skid.from + 3; f <= end; f++) expect(Math.abs(fightPoseAt(f)!.lean), `frame ${f}`).toBeGreaterThanOrEqual(20 * Math.PI / 180)
    const fx = fightFxAt(end)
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
    expect(fightFxAt(skid.from - 1).sparks).toEqual([])
    expect(fightFxAt(end + 30).sparks).toEqual([])
  })

  it('the open hand (45.2+): one arm at its length toward the boss, the hand open, the other by his side', () => {
    const p = fightPoseAt(frameAt('45.2') + 16)!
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
    const before = { blows: fightContacts().map((c) => c.frame), events: fightEvents().map((e) => `${e.name}@${e.frame}`), counts: fightEventCounts(), pose: fightPoseAt(frameAt('69.4'))!, end: fightPlaceAt(FIGHT.until - 1)! }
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
    expect(fightPoseAt(frameAt('69.4'))).toEqual(before.pose)
    // He is drawn on every frame of the longer Breath, breathes where he stood, and still ends on his mark.
    for (let f = SCORE.base + 3200; f < FIGHT.until; f++) expect(fightPoseAt(f), `frame ${f}`).not.toBeNull()
    expect(fightPoseAt(FIGHT.until)).toBeNull()
    const a = fightPlaceAt(SCORE.base + 3200)!, b = fightPlaceAt(SCORE.base + 3200 + Math.round(6 * beat))!
    expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeLessThan(2)
    expect(fightPlaceAt(FIGHT.until - 1)).toEqual(before.end)

    // A number that is no number, or below nothing, is no silence.
    setBreathSilence(Number.NaN); expect(fightFrames()).toBe(SCORE.frames)
    setBreathSilence(-3); expect(FIGHT.until).toBe(SCORE.base + SCORE.frames)
    expect(fightContacts().map((c) => c.frame)).toEqual(before.blows)
  })

  it('two counts of frames: with no clock the film file\'s frame is the fight\'s; with one, every `At` asks its `In` through it, and each event is still given once', () => {
    const mid = frameAt('55.2')
    expect(fightClock(mid)).toBe(mid)
    expect(fightPoseAt(mid)).toEqual(fightPoseIn(mid))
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
    expect(fightPoseAt(9667)).toEqual(fightPoseIn(9667))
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
})
