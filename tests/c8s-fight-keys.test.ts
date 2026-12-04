import { afterEach, describe, expect, it } from 'vitest'
import { SCORE, beatAt, breathAt, breathSilence, fightClock, fightFrames, frameAt, setBreathSilence, setFightClock } from '../src/boss/fight/score'
import { FIGHT, fightContacts, fightFxAt, fightFxIn, fightLiftAt, fightLiftIn, fightLimbGapIn, fightLimbsIn, fightPlaceAt, fightPlaceIn, fightPoseAt, fightPoseIn, fightSkids, fightSpanIn } from '../src/boss/fight/choreo'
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
    // Contact: the arm is out, and the fist that landed keeps its place on him for the next FIVE frames while no two of the six frames are one picture (the
    // sheet critic on sheet 1g; the Builder, 3:08 AM MT: "he stays ON the plate while it tips away and leaves on the frame it springs back"; the critic on
    // strip 1k: "the plate tips evenly and further through 9041 to 9044 (a seen 8 to 10 px at 960 a frame, 30 or more in all) and he goes WITH it: lean
    // growing each frame ... no two of 9041 to 9044 alike in his body's slant"). The plate holds one frame (under 1 px) and then goes 5 to 7 px of the page a
    // frame, 21 to 26 in all (the side lens shows 1.42 px at 960 for each); he leans 2 degrees or more further into the blow on every frame; the rear fist and
    // the rear shoe move on every frame.
    expect(reach(hit)).toBeGreaterThanOrEqual(70)
    for (const f of [hit + 1, hit + 2, hit + 3, hit + 4, hit + 5]) {
      expect(fightPoseIn(f)!.hands[1], `the fist on the plate, ${f}`).toEqual(fightPoseIn(hit)!.hands[1])
      const step = fightPoseIn(f)!.x - fightPoseIn(f - 1)!.x
      if (f === hit + 1) { expect(step).toBeGreaterThan(0); expect(step).toBeLessThan(1) } else { expect(step, `with the plate, ${f}`).toBeGreaterThanOrEqual(5); expect(step, `with the plate, ${f}`).toBeLessThanOrEqual(7) }
      // (The critic on strip 1l: "9039 to 9041 are one pose slid along. Let the lean grow from the first frame, 3 degrees or more a frame.")
      expect(fightPoseIn(f)!.lean, `leaning in, ${f}`).toBeLessThan(fightPoseIn(f - 1)!.lean - (3 * Math.PI) / 180)
      // (The sheet critic on strip 1o, 12:27Z: the rear arm "one pose on all six frames; both legs the same two hoses on all six. From the neck down a still
      // figure pushed along." Each limb is its own picture on each frame, said from its own root: the rear arm 1.2 px longer and 3 degrees further round,
      // each leg 4 degrees or more further round; and no arm is pulled straight (`taut` 0), so the rear arm has its elbow.)
      const was = fightLimbsIn(f - 1)!, now = fightLimbsIn(f)!
      expect(now[0][1] - was[0][1], `the rear arm goes out, ${f}`).toBeGreaterThanOrEqual(1.2)
      expect(Math.abs(now[0][0] - was[0][0]), `the rear arm swings, ${f}`).toBeGreaterThanOrEqual(3)
      for (const i of [2, 3]) expect(Math.abs(now[i]![0] - was[i]![0]), `leg ${i} swings, ${f}`).toBeGreaterThanOrEqual(4)
      expect(fightLimbGapIn(f), `no two limbs in one line, ${f}`).toBeGreaterThanOrEqual(30)
      expect(fightPoseIn(f)!.taut).toBe(0)
    }
    expect(fightPoseIn(hit + 5)!.x - fightPoseIn(hit)!.x).toBeGreaterThanOrEqual(21)
    expect(fightPoseIn(hit + 5)!.x - fightPoseIn(hit)!.x).toBeLessThanOrEqual(26)
    // The limbs on the six frames (the critic on strip 1l, 11:24Z: "the rear leg is a straight rod ... give it a knee bent 30 degrees or more. The front leg
    // is not seen at all ... draw it from body to shoe. The rear arm reads as a straight peg with a ball ... I see no elbow"). Each from its own root: a leg
    // of 40 with a knee of 30 degrees or more is 38.7 long or less, and one that is seen is 26 or more; the rear arm of 43 is 20 to 30 long (an elbow bent
    // 90 degrees or more; at 28 to 33 it still read as a straight peg on strip 1n); no two limbs within 25 degrees of each other.
    for (let f = hit; f <= hit + 5; f++) {
      const [rear, , legA, legB] = fightLimbsIn(f)!
      for (const leg of [legA, legB]) { expect(leg[1], `leg, ${f}`).toBeLessThanOrEqual(38.7); expect(leg[1], `leg, ${f}`).toBeGreaterThanOrEqual(26) }
      expect(rear[1], `rear arm, ${f}`).toBeGreaterThanOrEqual(20)
      expect(rear[1], `rear arm, ${f}`).toBeLessThanOrEqual(30)
      expect(fightLimbGapIn(f), `limbs apart, ${f}`).toBeGreaterThanOrEqual(25)
    }
    // The fore shoe set down heel first (the critic on sheet 1r-c2, 21:49Z: toe up "TAKEN AT DRAFT"; asked: "the toe's turn no more than 0.3 radians a
    // frame from 9041 to 9044"): the fore toe points down on the blow, is up on the fourth and fifth frame after it, and never turns over 0.3 in a frame.
    const toe = (f: number): number => fightPoseIn(f)!.pitch![1]
    expect(toe(hit + 1), 'the fore toe down, the frame after the blow').toBeGreaterThan(0)
    for (const f of [hit + 4, hit + 5]) expect(toe(f), `the fore toe up, ${f}`).toBeLessThan(0)
    for (let f = hit + 1; f <= hit + 5; f++) expect(Math.abs(toe(f) - toe(f - 1)), `the fore toe's turn, ${f - 1} to ${f}`).toBeLessThanOrEqual(0.3)
    // The frame before the contact is the contact's own picture short of the plate: the turn is done by then (the lean within 0.01 of the contact's) and the
    // last frame is travel along the blow alone (the sheet critic on the still at 24 samples: the fist was lost in the smear of a turn).
    expect(Math.abs(fightPoseIn(hit - 1)!.lean - fightPoseIn(hit)!.lean)).toBeLessThan(0.01)
    // The fist travels 8 px inside that frame and no more (the second still at 24 samples: at 17 px with the arm still coming out, arm and fist were one smear).
    expect(fightPlaceIn(hit)![0] - fightPlaceIn(hit - 1)![0]).toBeGreaterThanOrEqual(6)
    expect(fightPlaceIn(hit)![0] - fightPlaceIn(hit - 1)![0]).toBeLessThanOrEqual(10)
    expect(fightPoseIn(hit - 1)!.hands[1]).toEqual(fightPoseIn(hit)!.hands[1])
    expect(fightPlaceIn(hit)![1]).toBeCloseTo(fightPlaceIn(hit - 1)![1], 5)
    // THE THROW, as it stands after trial 4 (the sheet critic on sheets 1q-a, 14:07Z, and 1r-a, 14:51Z, 16:54Z and 18:05Z of December 2; the older claims of
    // this test, with what they asked and why they went, are listed by date at the foot of FIGHT-CUES.md). All of it is measured at his MIDDLE, the middle
    // of the card, as the critic measures the middle of his white (strip 1m, 12:08Z); px at 960 are px of the page times 1.42, as the side lens draws them.
    const middle = (f: number): [number, number] => {
      const p = fightPoseIn(f)!, at = fightPlaceIn(f)!, tall = 25.8 * (p.stretch ?? 1)
      return [at[0] + (-1.8 * Math.cos(p.lean) - tall * Math.sin(p.lean)) * 1.5, at[2] + (-1.8 * Math.sin(p.lean) + tall * Math.cos(p.lean)) * 1.5]
    }
    const step = (f: number): number => Math.hypot(middle(f)[0] - middle(f - 1)[0], middle(f)[1] - middle(f - 1)[1]) * 1.42
    const turn = (f: number): number => (((((fightPoseIn(f)!.lean - fightPoseIn(f - 1)!.lean) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) * 180) / Math.PI
    // A point of him on the page: [x, height over the floor line].
    const page = (f: number, v: readonly number[]): [number, number] => { const p = fightPoseIn(f)!, at = fightPlaceIn(f)!; return [at[0] + (v[0]! - p.hip[0]) * FIGHT.scale, at[2] + (v[1]! - p.hip[1]) * FIGHT.scale] }
    const thrown = hit + 6
    // 9045, the frame the plate springs back and he is struck (1q-a: "On 9045 the plate is on him ... His middle at most 50 px from where it stood on 9044";
    // 1r-a, 14:51Z: "The turn: at most 35 degrees on 9045, the most on 9046 with the throw (up to 45), then less each frame; no frame over 45"): his middle is
    // 50 px at 960 or less from the frame before and no further west; he turns 30 to 35 degrees; it is ONE picture (the same pose at its start and its half).
    expect(step(thrown)).toBeLessThanOrEqual(50)
    expect(middle(thrown)[0]).toBeGreaterThanOrEqual(middle(thrown - 1)[0] - 1)
    expect(turn(thrown)).toBeGreaterThanOrEqual(30)
    expect(turn(thrown)).toBeLessThanOrEqual(35)
    expect(fightPoseIn(thrown + 0.5)).toEqual(fightPoseIn(thrown))
    // 9046 on (strip 1c: "the first frame takes 30 px or more, then it slows (thrown, not drifting), and his body tips back 10 degrees with it"; 1q-a: "The
    // throw's fastest frame is 9046 (70 to 90 px), then less on each frame"; the Builder: no throw over 90 px in a frame): 70 to 90 px at 960 on the frame
    // after he is struck, less on each of the next eight frames, and always away from the boss.
    expect(step(thrown + 1)).toBeGreaterThanOrEqual(70)
    expect(step(thrown + 1)).toBeLessThanOrEqual(90)
    for (let f = thrown + 2; f <= thrown + 9; f++) expect(step(f), `slowing, ${f}`).toBeLessThan(step(f - 1))
    // THE FLIGHT IS AN ARC (the sheet critic on strip 1m: "he stops in the air"; asked: "no step under 15 px a frame at 960 before the tuck, or an arc that
    // rises 30 px and falls"). From the frame he is struck to the frame his shoes are on the floor his middle never takes less than 12 px a frame at 960;
    // it rises 30 px at 960 or more over where it stood when he was struck and then comes down every frame; he lands with dust at both shoes twenty frames
    // or more after the blow and before the foreleg spears the slab (43.4). (The fore shoe is still by the floor on 9045 and 9046: the landing is looked
    // for from the first frame both soles are in the air.)
    const spear = frameAt('43.4')
    let landed = thrown + 2
    expect(Math.min(...fightPoseIn(landed)!.feet.map((s) => s[1])), 'both soles in the air').toBeGreaterThan(5)
    while (landed < spear && Math.min(...fightPoseIn(landed)!.feet.map((s) => s[1])) > 0.5) landed++
    expect(landed).toBeLessThanOrEqual(spear - 3)
    expect(landed).toBeGreaterThanOrEqual(hit + 20)
    let top = thrown
    for (let f = thrown + 1; f <= landed; f++) {
      const a = middle(f - 1), b = middle(f)
      expect(step(f), `no hang, ${f}`).toBeGreaterThanOrEqual(12)
      expect(a[0] - b[0], `always away from the boss, ${f}`).toBeGreaterThan(0)
      if (b[1] > middle(top)[1]) top = f
    }
    expect((middle(top)[1] - middle(thrown)[1]) * 1.42).toBeGreaterThanOrEqual(30)
    for (let f = top + 2; f <= landed; f++) expect(middle(f)[1], `falling, ${f}`).toBeLessThan(middle(f - 1)[1])
    expect(fightFxIn(landed).sparks.filter((s) => s.dust).length, 'dust where he lands').toBeGreaterThanOrEqual(2)
    // He does not stand there: the frame after the landing is another picture, and on the spear's cue he is in the air again.
    expect(fightPoseIn(landed + 1)!.hip).not.toEqual(fightPoseIn(landed)!.hip)
    // He goes over backwards once, without a stop, from the frame he is struck until his shoes are down (1r-a, 14:51Z, as above): the most on 9046, 45
    // degrees at the most, no more on any frame than on the frame before it, and 10 degrees or more on every frame.
    expect(turn(thrown + 1)).toBeLessThanOrEqual(45)
    expect(turn(thrown + 1)).toBeGreaterThan(turn(thrown))
    for (let f = thrown + 2; f <= landed; f++) {
      expect(turn(f), `the turn goes on, ${f}`).toBeGreaterThanOrEqual(10)
      expect(turn(f), `the turn slows, ${f}`).toBeLessThanOrEqual(turn(f - 1))
    }
    // The limbs (the critic on strip 1l: no two limbs within 25 degrees of each other, from the frame he is struck to the roll over the spear; and on 9046
    // to 9050: "one arm high, one low; one leg folded ..., one long"): each from its own root; a folded leg is 29 or less, a long one 33 or more (28 once
    // they lag), one arm points 60 degrees or more above the other.
    for (let f = thrown; f <= hit + 17; f++) {
      const [armA, armB, legA, legB] = fightLimbsIn(f)!
      expect(fightLimbGapIn(f), `limbs apart, ${f}`).toBeGreaterThanOrEqual(24.5)
      if (f === thrown) continue
      expect(Math.min(legA[1], legB[1]), `a folded leg, ${f}`).toBeLessThanOrEqual(29)
      expect(Math.max(legA[1], legB[1]), `a long leg, ${f}`).toBeGreaterThanOrEqual(f <= hit + 11 ? 33 : 28)
      const d = Math.abs(armA[0] - armB[0]) % 360
      expect(Math.min(d, 360 - d), `one arm high, one low, ${f}`).toBeGreaterThanOrEqual(60)
    }
    // The limbs lag in the turn (the same ruling: "on 9048 to 9056 each limb's angle to his body changes 6 to 10 degrees a frame ...; no two frames the same pose").
    for (let f = hit + 10; f <= hit + 17; f++) {
      const a = fightLimbsIn(f - 1)!, b = fightLimbsIn(f)!, by = ((fightPoseIn(f)!.lean - fightPoseIn(f - 1)!.lean) * 180) / Math.PI
      for (const i of [0, 1, 2, 3]) {
        const own = Math.abs(((b[i]![0] - a[i]![0] - by + 540) % 360) - 180)
        expect(own, `limb ${i} lags, ${f}`).toBeGreaterThanOrEqual(6)
        expect(own, `limb ${i} lags, ${f}`).toBeLessThanOrEqual(10)
      }
    }
    // He coils and releases (the sheet critic on strip 1c): over the wind-up the body turns a further 25 degrees or more away from the boss and draws in 5
    // in 100 or more; on the contact he leans 45 degrees or more INTO the blow.
    expect(fightPoseIn(hit - 3)!.lean - fightPoseIn(hit - 6)!.lean).toBeGreaterThanOrEqual((25 * Math.PI) / 180)
    expect(fightPoseIn(hit - 3)!.stretch).toBeLessThanOrEqual(0.95)
    expect(fightPoseIn(hit)!.lean).toBeLessThanOrEqual((-45 * Math.PI) / 180)
    // No knot under him and no hoop over him as he is thrown and turns over (the sheet on 9046 and 9047 of the old count): from the throw to the layout no shoe is nearer its own hip joint than 24 (a
    // leg folded on itself) and no fist nearer its shoulder than 16.
    for (let f = thrown; f <= hit + 13; f++) {
      const [armA, armB, legA, legB] = fightLimbsIn(f)!
      for (const leg of [legA, legB]) expect(leg[1], `shoe, frame ${f}`).toBeGreaterThanOrEqual(24)
      for (const arm of [armA, armB]) expect(arm[1], `fist, frame ${f}`).toBeGreaterThanOrEqual(16)
    }
    // THE FRAME HE IS STRUCK ON, 9045 (1r-a, 14:51Z: "the folded fist stands clenched at the plate's edge at the height it had on 9044. It reads as his fist
    // still on the plate"; asked: "not up past his tip ... and not held at the plate. The fist knocked off the plate ... lower than on 9044 ... clear of the
    // plate's edge, the elbow leading, the forearm across his own lower barb"). The struck arm is knocked back across him: at reach on the contact (27 or
    // more from its shoulder), the fist no further toward the boss than it stood on the contact; on 9045 it points down and behind him, the fist 36 px of
    // the page or more back from where it stood on the plate the frame before and 30 px or more lower.
    expect(fightLimbsIn(hit)![1][1]).toBeGreaterThanOrEqual(27)
    const fist = (f: number): [number, number] => page(f, fightPoseIn(f)!.hands[1])
    expect(fist(hit)[0] - fist(thrown)[0]).toBeGreaterThanOrEqual(-3)
    expect(fist(thrown - 1)[0] - fist(thrown)[0]).toBeGreaterThanOrEqual(36)
    expect(fist(thrown - 1)[1] - fist(thrown)[1]).toBeGreaterThanOrEqual(30)
    expect(fightLimbsIn(thrown)![1][0]).toBeLessThanOrEqual(-120)
    expect(fightLimbsIn(thrown)![1][0]).toBeGreaterThanOrEqual(-180)
    // (1r-a, 16:54Z, taken at draft at 18:05Z: "the rear arm flung, not cocked: the rear fist at least 20 px under the height of his tip at 960, the elbow
    // open past 120 degrees".) An arm of 43 in two halves with its elbow open 120 degrees is 37.3 long; his tip is the card's point, 4.7 before and 16.5
    // over the pivot of the card's 3 px a unit.
    const tip = (f: number): [number, number] => { const p = fightPoseIn(f)!; return page(f, [p.hip[0] - 14.1 * Math.cos(p.lean) - 49.5 * Math.sin(p.lean), p.hip[1] - 14.1 * Math.sin(p.lean) + 49.5 * Math.cos(p.lean)]) }
    expect(fightLimbsIn(thrown)![0][1]).toBeGreaterThanOrEqual(37.3)
    expect((tip(thrown)[1] - page(thrown, fightPoseIn(thrown)!.hands[0])[1]) * 1.42).toBeGreaterThanOrEqual(20)
    // (The same sheet: "The rear arm, the rear leg and the planted fore shoe stay about where 9044 had them: one picture going on, not a second one", my
    // words to the critic, taken.) The fore shoe is planted: within 4 px of the page of where the frame before had it.
    const shoe = (f: number): [number, number] => page(f, fightPoseIn(f)!.feet[1])
    expect(Math.hypot(shoe(thrown)[0] - shoe(thrown - 1)[0], shoe(thrown)[1] - shoe(thrown - 1)[1])).toBeLessThanOrEqual(4)
    // From 9046 the struck arm is dragged after him (1r-a: "From 9046 dragged after him as now"; strip 1m: it trails toward the boss): on 9046 and 9047 the
    // fist is 30 px of the page or more on the boss's side of his middle and under it, and on 9046 no higher than on 9045.
    for (const f of [thrown + 1, thrown + 2]) { expect(fist(f)[0] - middle(f)[0], `trails toward the boss, ${f}`).toBeGreaterThanOrEqual(30); expect(fist(f)[1], `under his middle, ${f}`).toBeLessThan(middle(f)[1]) }
    expect(fist(thrown + 1)[1]).toBeLessThanOrEqual(fist(thrown)[1])
    // THE GUN (the critic on strips 1p, 12:58Z: "fist at the muzzle, arm and barrel one black line"; on sheet 1q-a, 14:07Z: STAYS FORBIDDEN "the fist on
    // the barrel"). MEASURED on the draw of 14:03Z: the barrel's underside is 183 px up and its muzzle ends at page x 677. The arm is dragged after him
    // UNDER the barrel: 20 degrees or more below the gun's level line on the three frames after he is struck, and on every frame of the flight the fist
    // (12.5 px of the page across its half) is 10 px of the page or more clear of the barrel (all that is east of the muzzle's end and over its underside).
    for (const f of [thrown + 1, thrown + 2, thrown + 3]) expect(fightLimbsIn(f)![1][0], `struck arm under the gun's level line, ${f}`).toBeLessThanOrEqual(-20)
    for (let f = thrown + 1; f <= landed; f++) expect(Math.hypot(Math.max(0, 677 - fist(f)[0]), Math.max(0, 183 - fist(f)[1])) - 12.5, `the fist clear of the barrel, ${f}`).toBeGreaterThanOrEqual(10)
  })

  it('the throw (43.3, the seventh frame after the blow to two frames before he lands): inside one frame he does not turn or move a limb, his place runs on at one speed, and the landing is held whole', () => {
    // (The sheet critic on the clip of 9040 to 9066 at review, December 3 00:31Z: way (c), the pose held and his place running half as far inside the
    // frame, with the landing held whole, "TAKEN AT REVIEW AS A STEP"; "one body on every frame", "no flicker between".)
    const hit = frameAt('43.3')
    const held = (f: number, d: number): void => {
      const a = fightPoseIn(f)!, m = fightPoseIn(f + d)!
      expect(m.lean, `no turn inside the frame, ${f} + ${d}`).toBe(a.lean)
      // His height over the floor is carried by the hip, the hands and the feet alike: a limb is held when it keeps its place from the hip.
      const from = (p: typeof a): number[] => [...p.hands, ...p.feet].flatMap((v) => [v[0] - p.hip[0], v[1] - p.hip[1]])
      from(m).forEach((v, i) => expect(v, `the arms and the legs held from the hip, ${f} + ${d}`).toBeCloseTo(from(a)[i]!, 9))
      expect([m.hands[0][2], m.hands[1][2]], `the fists' depth held, ${f} + ${d}`).toEqual([a.hands[0][2], a.hands[1][2]])
      expect(m.pitch, `the shoes held, ${f} + ${d}`).toEqual(a.pitch)
    }
    // The last frame of the flight (the blow's frame plus 23, 9062) is as it was drawn on that clip: inside it he opens toward the landing.
    for (let f = hit + 7; f <= hit + 22; f++) {
      for (const d of [0.25, 0.49]) held(f, d)
      const p = fightPlaceIn(f)!, q = fightPlaceIn(f + 0.25)!, r = fightPlaceIn(f + 0.49)!
      const run = Math.hypot(r[0] - p[0], r[2] - p[2])
      expect(run, `his place runs on inside the frame, ${f}`).toBeGreaterThan(0.5)
      expect(run, `and by less than half of the longest step of the flight (46 px), ${f}`).toBeLessThan(23)
      for (const k of [0, 2]) expect(q[k]! - p[k]!, `at one speed, ${f}`).toBeCloseTo((r[k]! - p[k]!) * 0.25 / 0.49, 6)
      const turn = Math.abs(fightPoseIn(f + 1)!.lean - fightPoseIn(f)!.lean)
      expect(turn, `and he does turn from frame to frame, ${f}`).toBeGreaterThan(0.1)
    }
    for (const f of [hit + 24, hit + 25]) for (const d of [0.25, 0.49]) {
      held(f, d)
      expect(fightPlaceIn(f + d), `the landing is held whole, ${f} + ${d}`).toEqual(fightPlaceIn(f))
    }
  })

  it('the knee (44.1): the knee is up and leading two frames before it lands, the contact is held two frames, and he leaves the boss on the third', () => {
    const hit = frameAt('44.1')
    expect(fightContacts().find((c) => c.frame === hit)!.kind).toBe('kick')
    for (const k of [1, 2]) expect(fightPoseIn(hit + k)!.feet[1], `the shoe of the knee that landed, ${hit + k}`).toEqual(fightPoseIn(hit)!.feet[1])
    expect(fightPoseIn(hit + 1)!.feet[0]).not.toEqual(fightPoseIn(hit)!.feet[0])
    // (The sheet critic on strip 2e-a: "the lifted knee clear of the boss by 20 px or more at 960, so it is seen before it lands"; "his body leaning BACK
    // from the knee"; "he leaves the boss by 9100 or the hold has a cause".) The knee's own picture stands on the two frames before the contact, 40 and 20 px
    // or more of the page short of it; in it he leans back 20 degrees or more; on the third frame after it he is off the boss.
    for (const [k, short] of [[2, 40], [1, 20]] as const) {
      const a = fightPoseIn(hit - k)!.feet, b = fightPoseIn(hit)!.feet
      for (const j of [0, 1]) expect(a[0][j]! - a[1][j]!, `the knee's picture (one shoe from the other), ${hit - k}`).toBeCloseTo(b[0][j]! - b[1][j]!, 5)
      expect(fightPlaceIn(hit)![0] - fightPlaceIn(hit - k)![0], `short of the joint, ${hit - k}`).toBeGreaterThanOrEqual(short)
    }
    const p = fightPoseIn(hit)!
    expect(p.lean).toBeGreaterThanOrEqual((20 * Math.PI) / 180)
    // The arms (the critic, (e): "the rear arm no longer than his body"; and on strip 1l: no two limbs within 25 degrees, fists never over the card): the
    // rear fist is behind his hip on an arm of 24 to 36 (of 43: an elbow); the near arm is thrown up, within 30 degrees of straight up, off the card's
    // front edge; from two frames before the knee to three after no two limbs are within 25 degrees of each other and no leg is drawn longer than it is.
    expect(p.hands[0][0]).toBeLessThan(p.hip[0])
    for (let f = hit - 2; f <= hit + 3; f++) {
      const [rear, near, legA, legB] = fightLimbsIn(f)!
      expect(rear[1], `rear arm, ${f}`).toBeGreaterThanOrEqual(24)
      expect(rear[1], `rear arm, ${f}`).toBeLessThanOrEqual(36)
      expect(Math.abs(near[0] - 90), `near arm up, ${f}`).toBeLessThanOrEqual(30)
      expect(fightLimbGapIn(f), `limbs apart, ${f}`).toBeGreaterThanOrEqual(25)
      for (const leg of [legA, legB]) expect(leg[1], `leg, ${f}`).toBeLessThanOrEqual(40.5)
    }
    expect(fightPlaceIn(hit + 3)![0]).toBeLessThan(fightPlaceIn(hit)![0] - 5)
    expect(fightPlaceIn(hit + 7)![0]).toBeLessThan(fightPlaceIn(hit + 3)![0] - 10)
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

// The sheet critic on the clip, 5:31 PM MT (b) and (c), (b) as re-set at 6:41 PM MT; sheet 1r-b8 taken at draft as a step, 7:07 PM MT.
describe('round two: the rise after the throw', () => {
  it('he is lowest on the frame after he lands and climbs on every frame after it, no step of his middle smaller than the one before by more than 3 px of the page nor over 1.7 times it; the fore fist bears on the floor beside his card on the two frames after the landing', () => {
    const landed = frameAt('43.3') + 24
    expect(landed).toBe(9063)
    const up = (f: number): number => fightPlaceIn(f)![2]
    const step = (f: number): number => Math.hypot(fightPlaceIn(f)![0] - fightPlaceIn(f - 1)![0], up(f) - up(f - 1))
    expect(up(landed + 1)).toBeLessThan(up(landed))
    for (let f = landed + 2; f <= landed + 5; f++) {
      expect(up(f), `frame ${f} climbs`).toBeGreaterThan(up(f - 1) + 8)
      expect(step(f), `the step of ${f} against the one before`).toBeGreaterThanOrEqual(step(f - 1) - 3)
      expect(step(f), `the step of ${f} against the one before`).toBeLessThanOrEqual(step(f - 1) * 1.7)
    }
    // The fore fist: on the floor (4 units or less above it), no farther east of his own place than 33 units (it was 43, at the arm's reach), shut on the second.
    for (const f of [landed + 1, landed + 2]) {
      const fore = fightPoseIn(f)!.hands[1]!
      expect(fore[1]).toBeLessThanOrEqual(4)
      expect(fore[0]).toBeLessThanOrEqual(33)
    }
    expect(fightPoseIn(landed + 2)!.grip[1]).toBe(1)
    expect(Math.max(...fightPoseIn(landed + 3)!.hands.map((h) => h[1]))).toBeGreaterThan(40)
    // Nothing of the landing or of the leap has moved: the frame he lands on and the first of the leap are as they were.
    // His height is pinned above the ground under him, not above the page's flat floor: the slabs lie at other heights on other trees (wiring MEASURED 44 for
    // 42 on a4eee659, 9:34 PM MT; his height less the ground is 40.5 on both).
    expect(fightPlaceIn(landed)!.slice(0, 2).map((v) => Math.round(v))).toEqual([463, 590])
    expect(fightPlaceIn(landed)![2] - fightPoseIn(landed)!.ground).toBeCloseTo(40.5, 1)
    expect(fightPlaceIn(landed + 4)!.map((v) => Math.round(v))).toEqual([476, 597, 81])
    const limbs = (f: number): number[] => fightLimbsIn(f)!.map((l) => l[1])
    for (let f = landed + 1; f <= landed + 3; f++) limbs(f).forEach((l, n) => expect(l, `limb ${n} on ${f}`).toBeLessThanOrEqual((n < 2 ? 43 : 40) + 0.5))
  })
})
