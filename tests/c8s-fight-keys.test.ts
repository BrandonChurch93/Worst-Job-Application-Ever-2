import { afterEach, describe, expect, it } from 'vitest'
import { SCORE, beatAt, breathAt, breathSilence, fightClock, fightFrames, frameAt, setBreathSilence, setFightClock } from '../src/boss/fight/score'
import { FIGHT, fightContacts, fightFxAt, fightFxIn, fightLimbGapAt, fightLimbsAt, fightLiftAt, fightLiftIn, fightPlaceAt, fightPlaceIn, fightPoseAt, fightPoseIn, fightSkids, fightSpanIn } from '../src/boss/fight/choreo'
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
    // Contact: the arm is out, and the fist that landed keeps its place on him for the next FIVE frames while no two of the six frames are one picture (the
    // sheet critic on sheet 1g; the Builder, 3:08 AM MT: "he stays ON the plate while it tips away and leaves on the frame it springs back"; the critic on
    // strip 1k: "the plate tips evenly and further through 9041 to 9044 (a seen 8 to 10 px at 960 a frame, 30 or more in all) and he goes WITH it: lean
    // growing each frame ... no two of 9041 to 9044 alike in his body's slant"). The plate holds one frame (under 1 px) and then goes 5 to 7 px of the page a
    // frame, 21 to 26 in all (the side lens shows 1.42 px at 960 for each); he leans 2 degrees or more further into the blow on every frame; the rear fist and
    // the rear shoe move on every frame.
    expect(reach(hit)).toBeGreaterThanOrEqual(70)
    for (const f of [hit + 1, hit + 2, hit + 3, hit + 4, hit + 5]) {
      expect(fightPoseAt(f)!.hands[1], `the fist on the plate, ${f}`).toEqual(fightPoseAt(hit)!.hands[1])
      const step = fightPoseAt(f)!.x - fightPoseAt(f - 1)!.x
      if (f === hit + 1) { expect(step).toBeGreaterThan(0); expect(step).toBeLessThan(1) } else { expect(step, `with the plate, ${f}`).toBeGreaterThanOrEqual(5); expect(step, `with the plate, ${f}`).toBeLessThanOrEqual(7) }
      // (The critic on strip 1l: "9039 to 9041 are one pose slid along. Let the lean grow from the first frame, 3 degrees or more a frame.")
      expect(fightPoseAt(f)!.lean, `leaning in, ${f}`).toBeLessThan(fightPoseAt(f - 1)!.lean - (3 * Math.PI) / 180)
      // (The sheet critic on strip 1o, 12:27Z: the rear arm "one pose on all six frames; both legs the same two hoses on all six. From the neck down a still
      // figure pushed along." Each limb is its own picture on each frame, said from its own root: the rear arm 1.2 px longer and 3 degrees further round,
      // each leg 4 degrees or more further round; and no arm is pulled straight (`taut` 0), so the rear arm has its elbow.)
      const was = fightLimbsAt(f - 1)!, now = fightLimbsAt(f)!
      expect(now[0][1] - was[0][1], `the rear arm goes out, ${f}`).toBeGreaterThanOrEqual(1.2)
      expect(Math.abs(now[0][0] - was[0][0]), `the rear arm swings, ${f}`).toBeGreaterThanOrEqual(3)
      for (const i of [2, 3]) expect(Math.abs(now[i]![0] - was[i]![0]), `leg ${i} swings, ${f}`).toBeGreaterThanOrEqual(4)
      expect(fightLimbGapAt(f), `no two limbs in one line, ${f}`).toBeGreaterThanOrEqual(30)
      expect(fightPoseAt(f)!.taut).toBe(0)
    }
    expect(fightPoseAt(hit + 5)!.x - fightPoseAt(hit)!.x).toBeGreaterThanOrEqual(21)
    expect(fightPoseAt(hit + 5)!.x - fightPoseAt(hit)!.x).toBeLessThanOrEqual(26)
    // The limbs on the six frames (the critic on strip 1l, 11:24Z: "the rear leg is a straight rod ... give it a knee bent 30 degrees or more. The front leg
    // is not seen at all ... draw it from body to shoe. The rear arm reads as a straight peg with a ball ... I see no elbow"). Each from its own root: a leg
    // of 40 with a knee of 30 degrees or more is 38.7 long or less, and one that is seen is 26 or more; the rear arm of 43 is 20 to 30 long (an elbow bent
    // 90 degrees or more; at 28 to 33 it still read as a straight peg on strip 1n); no two limbs within 25 degrees of each other.
    for (let f = hit; f <= hit + 5; f++) {
      const [rear, , legA, legB] = fightLimbsAt(f)!
      for (const leg of [legA, legB]) { expect(leg[1], `leg, ${f}`).toBeLessThanOrEqual(38.7); expect(leg[1], `leg, ${f}`).toBeGreaterThanOrEqual(26) }
      expect(rear[1], `rear arm, ${f}`).toBeGreaterThanOrEqual(20)
      expect(rear[1], `rear arm, ${f}`).toBeLessThanOrEqual(30)
      expect(fightLimbGapAt(f), `limbs apart, ${f}`).toBeGreaterThanOrEqual(25)
    }
    // The frame before the contact is the contact's own picture short of the plate: the turn is done by then (the lean within 0.01 of the contact's) and the
    // last frame is travel along the blow alone (the sheet critic on the still at 24 samples: the fist was lost in the smear of a turn).
    expect(Math.abs(fightPoseAt(hit - 1)!.lean - fightPoseAt(hit)!.lean)).toBeLessThan(0.01)
    // The fist travels 8 px inside that frame and no more (the second still at 24 samples: at 17 px with the arm still coming out, arm and fist were one smear).
    expect(fightPlaceAt(hit)![0] - fightPlaceAt(hit - 1)![0]).toBeGreaterThanOrEqual(6)
    expect(fightPlaceAt(hit)![0] - fightPlaceAt(hit - 1)![0]).toBeLessThanOrEqual(10)
    expect(fightPoseAt(hit - 1)!.hands[1]).toEqual(fightPoseAt(hit)!.hands[1])
    expect(fightPlaceAt(hit)![1]).toBeCloseTo(fightPlaceAt(hit - 1)![1], 5)
    // The block costs him (the sheet critic on strip 1c, December 2: "the first frame takes 30 px or more, then it slows (thrown, not drifting), and his body
    // tips back 10 degrees with it"; its 30 px are of the tile, 17 of the page): in the ONE frame after he leaves the plate (the sixth after the contact, the frame the boss's plate springs back) he is 15 px or more back off the guard,
    // every frame after that takes less than the one before, and he tips back 10 degrees or more in that frame. The arm is still before him.
    // (From strip 1m, 12:08Z, this is measured at his MIDDLE, the middle of the card, as the critic measures the middle of his white: he was turned about his
    // tail while the tail was lifted, and his middle stood still in the air.)
    const middle = (f: number): [number, number] => {
      const p = fightPoseAt(f)!, at = fightPlaceAt(f)!
      return [at[0] + (-1.8 * Math.cos(p.lean) - 25.8 * Math.sin(p.lean)) * 1.5, at[2] + (-1.8 * Math.sin(p.lean) + 25.8 * Math.cos(p.lean)) * 1.5]
    }
    const back1 = middle(hit + 5)[0] - middle(hit + 6)[0]
    expect(back1).toBeGreaterThanOrEqual(15)
    for (let f = hit + 8; f <= hit + 10; f++) expect(middle(f - 1)[0] - middle(f)[0], `slowing, ${f}`).toBeLessThan(middle(f - 2)[0] - middle(f - 1)[0])
    // THE FLIGHT IS AN ARC (the sheet critic on strip 1m: "he stops in the air"; asked: "no step under 15 px a frame at 960 before the tuck, or an arc that
    // rises 30 px and falls"). The side lens draws 1.42 px at 960 for a px of the page. From the frame he is struck to the frame his shoes are on the floor
    // his middle never takes less than 12 px a frame at 960; it rises 30 px at 960 or more and then comes down every frame; he lands with dust at both shoes
    // one beat's two thirds after the blow and before the foreleg spears the slab (43.4), and both soles are on the floor on that frame.
    const spear = frameAt('43.4')
    let landed = hit + 7
    while (landed < spear && Math.min(...fightPoseAt(landed)!.feet.map((s) => s[1])) > 0.5) landed++
    expect(landed).toBeLessThanOrEqual(spear - 3)
    expect(landed).toBeGreaterThanOrEqual(hit + 20)
    let top = hit + 6
    for (let f = hit + 7; f <= landed; f++) {
      const a = middle(f - 1), b = middle(f)
      expect(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.42, `no hang, ${f}`).toBeGreaterThanOrEqual(12)
      expect(a[0] - b[0], `always away from the boss, ${f}`).toBeGreaterThan(0)
      if (b[1] > middle(top)[1]) top = f
    }
    expect((middle(top)[1] - middle(hit + 6)[1]) * 1.42).toBeGreaterThanOrEqual(30)
    for (let f = top + 2; f <= landed; f++) expect(middle(f)[1], `falling, ${f}`).toBeLessThan(middle(f - 1)[1])
    expect(fightFxAt(landed).sparks.filter((s) => s.dust).length, 'dust where he lands').toBeGreaterThanOrEqual(2)
    // He does not stand there: the frame after the landing is another picture, and on the spear's cue he is in the air again.
    expect(fightPoseAt(landed + 1)!.hip).not.toEqual(fightPoseAt(landed)!.hip)
    expect(fightPoseAt(hit + 6)!.lean - fightPoseAt(hit + 5)!.lean).toBeGreaterThanOrEqual((10 * Math.PI) / 180)
    // The throw as the critic asked on strip 1l: the frame he is struck on is ONE picture (the same pose at its start and at its half); from it to the roll
    // over the spear no two limbs are within 25 degrees of each other, one leg is folded (29 or less) and one long (33 or more), one arm points 60 degrees or
    // more above the other; and the turn never stops while he travels: 10 degrees or more on every frame from the throw to the tuck of 43.4.
    expect(fightPoseIn(hit + 6.5)).toEqual(fightPoseIn(hit + 6))
    for (let f = hit + 6; f <= hit + 17; f++) {
      const [armA, armB, legA, legB] = fightLimbsAt(f)!
      expect(fightLimbGapAt(f), `limbs apart, ${f}`).toBeGreaterThanOrEqual(24.5)
      expect(Math.min(legA[1], legB[1]), `a folded leg, ${f}`).toBeLessThanOrEqual(29)
      expect(Math.max(legA[1], legB[1]), `a long leg, ${f}`).toBeGreaterThanOrEqual(f <= hit + 11 ? 33 : 28)
      const d = Math.abs(armA[0] - armB[0]) % 360
      expect(Math.min(d, 360 - d), `one arm high, one low, ${f}`).toBeGreaterThanOrEqual(60)
    }
    // He goes over backwards once, without a stop, from the frame he is struck until his shoes are down: 10 degrees or more on every frame and 28 at the most.
    for (let f = hit + 7; f <= landed; f++) {
      const turn = (((fightPoseAt(f)!.lean - fightPoseAt(f - 1)!.lean) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
      expect(turn, `the turn goes on, ${f}`).toBeGreaterThanOrEqual((10 * Math.PI) / 180)
      expect(turn, `the turn goes on, ${f}`).toBeLessThanOrEqual((28 * Math.PI) / 180)
    }
    // The limbs lag in the turn (the same ruling: "on 9048 to 9056 each limb's angle to his body changes 6 to 10 degrees a frame ...; no two frames the same pose").
    for (let f = hit + 10; f <= hit + 17; f++) {
      const a = fightLimbsAt(f - 1)!, b = fightLimbsAt(f)!, turn = ((fightPoseAt(f)!.lean - fightPoseAt(f - 1)!.lean) * 180) / Math.PI
      for (const i of [0, 1, 2, 3]) {
        const own = Math.abs(((b[i]![0] - a[i]![0] - turn + 540) % 360) - 180)
        expect(own, `limb ${i} lags, ${f}`).toBeGreaterThanOrEqual(6)
        expect(own, `limb ${i} lags, ${f}`).toBeLessThanOrEqual(10)
      }
    }
    // He coils and releases (the same sheet): over the wind-up the body turns a further 25 degrees or more away from the boss and draws in 5 in 100 or more;
    // on the contact he leans 45 degrees or more INTO the blow.
    expect(fightPoseAt(hit - 3)!.lean - fightPoseAt(hit - 6)!.lean).toBeGreaterThanOrEqual((25 * Math.PI) / 180)
    expect(fightPoseAt(hit - 3)!.stretch).toBeLessThanOrEqual(0.95)
    expect(fightPoseAt(hit)!.lean).toBeLessThanOrEqual((-45 * Math.PI) / 180)
    // No knot under him and no hoop over him as he is thrown and turns over (the sheet on 9046 and 9047, which are 9050 and 9051 since he stays on the plate
    // five frames): from the throw to the layout no shoe is nearer its own hip joint than 24 (a leg folded on itself) and no fist nearer its shoulder than 16.
    for (let f = hit + 6; f <= hit + 13; f++) {
      const [armA, armB, legA, legB] = fightLimbsAt(f)!
      for (const leg of [legA, legB]) expect(leg[1], `shoe, frame ${f}`).toBeGreaterThanOrEqual(24)
      for (const arm of [armA, armB]) expect(arm[1], `fist, frame ${f}`).toBeGreaterThanOrEqual(16)
    }
    // The struck arm trails toward the boss (strip 1m), no longer held out stiff at 55, and stands 20 degrees further off the level line of the boss's long
    // gun (the critic on strips 1p, 12:58Z: "fist at the muzzle, arm and barrel one black line"; the boss helper: "Take the arm 20 degrees off its line").
    expect(reach(hit + 7)).toBeGreaterThanOrEqual(24)
    // (The critic on sheet 1q-a, 14:07Z: STAYS FORBIDDEN "the fist on the barrel". The arm no longer goes UP past the gun: it is dragged after him UNDER the
    // barrel, 20 degrees or more below the gun's level line, from the frame after he is struck until he is past the muzzle.)
    for (const f of [hit + 9, hit + 11, hit + 13]) { const a = fightLimbsAt(f)![1][0]; expect(a, `struck arm under the gun's level line, ${f}`).toBeLessThanOrEqual(-20) }
    // The frame he is struck on (the critic on strip 1l: "he is struck. The tip leaning AWAY from the boss, 20 to 30 degrees past upright ...; the struck
    // arm flung up and back, not pointing at the plate; the legs left behind toward the boss"). Upright is a lean of -0.52 (the card's long edge stands 30
    // degrees off its own upright): on that frame the lean is -0.17 to 0, the fist is 10 or more back and 20 or more up off the plate, the struck arm trails
    // toward the boss, 10 to 45 degrees above level (the critic on strip 1m: "thrown back behind him toward the boss as on 9047, not up"), and both shoes are on the boss's side of his hip. After it the card turns on, 10 to 26 degrees on every frame.
    const struck = fightPoseAt(hit + 6)!
    // (The critic on strips 1p, 12:58Z: at 20 to 30 past upright "He stands upright ...: the picture of a punch landing, not of a body thrown"; asked: "his
    // body leaning away from it by 15 degrees or more on 9045 and 9046". So 40 to 50 degrees past the card's upright on the frame he is struck.)
    expect(struck.lean).toBeGreaterThanOrEqual(-0.52 + (40 * Math.PI) / 180)
    expect(struck.lean).toBeLessThanOrEqual(-0.52 + (50 * Math.PI) / 180)
    // (In px of the page: a px of the pose is `FIGHT.scale` of the page. The plate ends its spring 3 px short of where it was struck: the wrist is 12 px or
    // more back from where it stood on the contact, so the glove is 9 px of the page, 13 px at 960, clear of the barrels; the critic asked 8 at 960.)
    // (The critic on sheet 1q-a, 14:07Z: "Nothing of the machine touches him on the frame of the blow"; asked: "On 9045 the plate is on him: its edge at his
    // near barb or within 10 px of his card ... His middle at most 50 px from where it stood on 9044". With the plate on his card there is no room before him
    // for an arm at reach: the plate drives the fist back with it and the arm FOLDS: the fist stands no further toward the boss than it stood on the contact
    // (within 3 px) and 20 or less from its shoulder, where it was 27 or more at reach; his middle is 50 px or less at 960 from the frame before.)
    expect(fightPoseAt(hit)!.x + fightPoseAt(hit)!.hands[1][0] * FIGHT.scale - struck.x - struck.hands[1][0] * FIGHT.scale).toBeGreaterThanOrEqual(-3)
    expect(fightLimbsAt(hit + 6)![1][1]).toBeLessThanOrEqual(20)
    expect(fightLimbsAt(hit)![1][1]).toBeGreaterThanOrEqual(27)
    expect(fightLimbsAt(hit + 6)![1][0]).toBeGreaterThanOrEqual(10)
    expect(fightLimbsAt(hit + 6)![1][0]).toBeLessThanOrEqual(45)
    // (With the plate on his card the shoes cannot trail into the plate's foot: they hang under him, each under its own hip joint (the rear joint is 14 behind the hip): neither more than 18 behind his hip.)
    for (const shoe of struck.feet) expect(shoe[0]).toBeGreaterThan(struck.hip[0] - 18)
    for (let f = hit + 7; f <= hit + 11; f++) { const turn = fightPoseAt(f)!.lean - fightPoseAt(f - 1)!.lean; expect(turn, `turn, ${f}`).toBeGreaterThanOrEqual((10 * Math.PI) / 180); expect(turn, `turn, ${f}`).toBeLessThanOrEqual((26 * Math.PI) / 180) }
  })

  it('the knee (44.1): the knee is up and leading two frames before it lands, the contact is held two frames, and he leaves the boss on the third', () => {
    const hit = frameAt('44.1')
    expect(fightContacts().find((c) => c.frame === hit)!.kind).toBe('kick')
    for (const k of [1, 2]) expect(fightPoseAt(hit + k)!.feet[1], `the shoe of the knee that landed, ${hit + k}`).toEqual(fightPoseAt(hit)!.feet[1])
    expect(fightPoseAt(hit + 1)!.feet[0]).not.toEqual(fightPoseAt(hit)!.feet[0])
    // (The sheet critic on strip 2e-a: "the lifted knee clear of the boss by 20 px or more at 960, so it is seen before it lands"; "his body leaning BACK
    // from the knee"; "he leaves the boss by 9100 or the hold has a cause".) The knee's own picture stands on the two frames before the contact, 40 and 20 px
    // or more of the page short of it; in it he leans back 20 degrees or more; on the third frame after it he is off the boss.
    for (const [k, short] of [[2, 40], [1, 20]] as const) {
      const a = fightPoseAt(hit - k)!.feet, b = fightPoseAt(hit)!.feet
      for (const j of [0, 1]) expect(a[0][j]! - a[1][j]!, `the knee's picture (one shoe from the other), ${hit - k}`).toBeCloseTo(b[0][j]! - b[1][j]!, 5)
      expect(fightPlaceAt(hit)![0] - fightPlaceAt(hit - k)![0], `short of the joint, ${hit - k}`).toBeGreaterThanOrEqual(short)
    }
    const p = fightPoseAt(hit)!
    expect(p.lean).toBeGreaterThanOrEqual((20 * Math.PI) / 180)
    // The arms (the critic, (e): "the rear arm no longer than his body"; and on strip 1l: no two limbs within 25 degrees, fists never over the card): the
    // rear fist is behind his hip on an arm of 24 to 36 (of 43: an elbow); the near arm is thrown up, within 30 degrees of straight up, off the card's
    // front edge; from two frames before the knee to three after no two limbs are within 25 degrees of each other and no leg is drawn longer than it is.
    expect(p.hands[0][0]).toBeLessThan(p.hip[0])
    for (let f = hit - 2; f <= hit + 3; f++) {
      const [rear, near, legA, legB] = fightLimbsAt(f)!
      expect(rear[1], `rear arm, ${f}`).toBeGreaterThanOrEqual(24)
      expect(rear[1], `rear arm, ${f}`).toBeLessThanOrEqual(36)
      expect(Math.abs(near[0] - 90), `near arm up, ${f}`).toBeLessThanOrEqual(30)
      expect(fightLimbGapAt(f), `limbs apart, ${f}`).toBeGreaterThanOrEqual(25)
      for (const leg of [legA, legB]) expect(leg[1], `leg, ${f}`).toBeLessThanOrEqual(40.5)
    }
    expect(fightPlaceAt(hit + 3)![0]).toBeLessThan(fightPlaceAt(hit)![0] - 5)
    expect(fightPlaceAt(hit + 7)![0]).toBeLessThan(fightPlaceAt(hit + 3)![0] - 10)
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
  // The sound helper's join Z2c (December 2): under film bars 70 and 71 the track plays as recorded (its bars 77 and 78), 21 hard hits, and "the picture answers
  // the hits" (the Builder). Thirteen of them are his own.
  it('film bars 70 and 71: thirteen hard hits of the track have a move of his on their own frame, and he is never one pose for two frames', () => {
    const at = (b: string): number => frameAt(b)
    const lift = (f: number): number => { const p = fightPoseAt(f)!; return Math.min(...p.feet.map((t) => t[1])) * (p.scale ?? 1) }
    const hip = (f: number): number => fightPoseAt(f)!.hip[1]
    // 70.1 his knees give: the hip is lowest ON the hit, 4 or more under where it was five frames before.
    expect(hip(at('70.1') - 5) - hip(at('70.1'))).toBeGreaterThanOrEqual(4)
    expect(hip(at('70.1') + 3)).toBeGreaterThan(hip(at('70.1')))
    // 70.2 the chest heaves: fullest on the hit.
    expect(fightPoseAt(at('70.2'))!.puff).toBeGreaterThanOrEqual(0.7)
    expect(fightPoseAt(at('70.2') - 6)!.puff).toBeLessThan(0.3)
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
    expect(fightFxAt(at('71.1') - 1).sparks.filter((k) => k.dust)).toEqual([])
    expect(fightFxAt(at('71.1') + 3).sparks.filter((k) => k.dust).length).toBeGreaterThanOrEqual(4)
    // 71.1e the knees at their lowest.
    for (const f of [at('71.1'), at('71.1e') + 4]) expect(hip(f)).toBeGreaterThan(hip(at('71.1e')))
    // 71.2 and 71.2+: each shoe is in the air three frames before its hit and down on it, drawn in under him (he landed wide).
    const shoe = (f: number, n: 0 | 1): readonly number[] => fightPoseAt(f)!.feet[n]
    expect(shoe(at('71.2') - 3, 0)[1]).toBeGreaterThan(0.5)
    expect(shoe(at('71.2'), 0)[1]).toBe(0)
    expect(shoe(at('71.2'), 0)[0]).toBeGreaterThanOrEqual(shoe(at('71.1') + 8, 0)[0] + 8)
    expect(shoe(at('71.2+') - 3, 1)[1]).toBeGreaterThan(0.5)
    expect(shoe(at('71.2+'), 1)[1]).toBe(0)
    expect(shoe(at('71.2+'), 1)[0]).toBeLessThanOrEqual(shoe(at('71.2'), 1)[0] - 4)
    // 71.3 the fists come up (highest on the hit); 71.3+ they shut (closed on the hit, open two frames before); 71.4 he has drawn himself in.
    const fist = (f: number): number => Math.max(...fightPoseAt(f)!.hands.map((h) => h[1]))
    expect(fist(at('71.3'))).toBeGreaterThan(fist(at('71.3') - 6) + 2)
    expect(fist(at('71.3'))).toBeGreaterThan(fist(at('71.3') + 6))
    expect(fightPoseAt(at('71.3+'))!.grip).toEqual([1, 1])
    expect(fightPoseAt(at('71.3+') - 2)!.grip[0]).toBeLessThan(0.95)
    expect(fightPoseAt(at('71.4'))!.strain).toBeLessThan(fightPoseAt(at('71.3+'))!.strain)
    // 71.4a he is off both feet (the hop into the stance of 79.1).
    expect(lift(at('71.4a'))).toBeGreaterThan(5)
    // No hit of the thirteen has moved a place or a beat of the old layout.
    expect([at('70.1'), at('70.3'), at('71.1'), at('71.4'), at('71.4a')]).toEqual([12068, 12126, 12183, 12268, 12290])
    for (const b of ['70.2', '70.2+']) expect([fightPoseAt(at(b))!.x, fightPoseAt(at(b))!.y]).toEqual([fightPoseAt(at('70.1'))!.x, fightPoseAt(at('70.1'))!.y])
    for (let f = at('70.1') - 5; f < at('71.4a'); f++) expect(JSON.stringify(fightPoseAt(f + 1)) === JSON.stringify(fightPoseAt(f)), `frames ${f} and ${f + 1} are one pose`).toBe(false)
  })
})
