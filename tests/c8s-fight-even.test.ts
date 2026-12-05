// The hero under the second clock of the fight scene (src/scenes/fight/kit/fight-hero-even.ts): bars 21 to 28 are the carried keys frame for frame
// up to his leap of 28.4+, the leap and bars 29 to 34 are one track, every blow he lands in bars 29 and 30 is on its point of the machine on
// its beat, and the blows he takes (the rocket on his forearms on 31.4+, the sole on his back on 32.4+, the barrel on his chest on 34.2+) are on
// him on their beats, each with the numbers of the strike test; bar 33 is the pin, the heave and the one blast of his palms; bar 34 ends with
// the loose piece of the cannon in his hands and in flight. The machine here is the file's own stand-in. No typed frame: places are asked by bar and beat.
// With ZZ_OUT set the prints of the seven frames about each contact are written to that file (to be read outside the tree; never kept in it).
import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import * as cut55 from '../src/scenes/fight/clock'
import { at, today } from '../src/scenes/fight/clock/plan53'
import { EVEN_ARC, EVEN_FISTS, EVEN_OVER_TOP, type EvenTrials, EVEN_BLOWS, EVEN_BROW, EVEN_CONTACTS, EVEN_CREST, EVEN_GLASS, EVEN_HOLDS, EVEN_LEAP, EVEN_OWN_BARREL, EVEN_OWN_HULL, EVEN_OWN_SOLE, EVEN_SPAN, EVEN_TAKEN, evenBarrel, evenBarrelOn, evenBarrelStandIn, evenCannon, evenFalls, evenLidOn, evenFallsStandIn, EVEN_OWN_TABLE, evenHull, evenSole, evenSoleStandIn, heroEvenRim, evenTopFace, evenHelmOn, EVEN_OWN_HELM, EVEN_ARM_MOST, EVEN_OPEN_MOST, evenStand, evenStandIn, heroEvenAt, heroEvenGlow, heroEvenLimb, heroEvenPoints, heroEvenShots, heroEvenSpot } from '../src/scenes/fight/kit/fight-hero-even'
import { heroAt } from '../src/scenes/fight/kit/fight-hero-keys'
import { LENGTH, SCALE, onPage } from '../src/scenes/fight/kit/fight-moves'
import { POSES, STAND, jawOf, reachOf, shoulderOf, type StandPose } from '../src/cursor/stand/rig'
import { ARM, HAND, makeArms } from '../src/cursor/act/arms'
import { strikePrint, strikeRows, strikeVerdict, type P3 } from '../src/scenes/fight/kit/fight-strike'

const p3 = (v: readonly number[]): P3 => [v[0]!, v[1]!, v[2]!]
const spot = (n: number): P3 => { const s = heroEvenSpot(n)!; return [s.x, s.y, s.z] }
const prints: string[] = []
// the most he may move in one frame of the leap of 28.4+ (about 460 pixels in fourteen frames)
const LEAP_MOST = 60

// His two arms as the kit's own arm shapes draw them from a pose, fed as the standing figure feeds them (the shoulders taken in his plane, the
// film's fist on): for each arm the length of the hose along its middle line from the shoulder to the wrist, and the greatest span of the hand.
const drawnArms = (() => {
  const rings = ARM.along + 2, round = ARM.round + 1
  return (p: StandPose): { hose: number; hand: number; kind: 'fist' | 'open' | 'joined' }[] => {
    const arms = makeArms!(), q = p as StandPose & { each?: [number, number] }
    const from = ([0, 1] as const).map((i) => new THREE.Vector3(...shoulderOf(p, i))) as [THREE.Vector3, THREE.Vector3]
    const to = ([0, 1] as const).map((i) => new THREE.Vector3(...p.hands[i])) as [THREE.Vector3, THREE.Vector3]
    const jaw = jawOf(p)
    arms.turned = [null, null]
    if (jaw) for (const i of [0, 1] as const) { to[i].set(...jaw.wrists[i]); arms.turned[i] = { along: jaw.along[i], back: jaw.back[i], share: jaw.share, claw: jaw.claw, hold: jaw.hold } }
    for (const i of [0, 1] as const) to[i].lerpVectors(from[i], to[i], Math.min(1.12, p.arms * Math.max(0.03, q.each?.[i] ?? 1)))
    const ax = from[1].x - from[0].x, ay = from[1].y - from[0].y, al = Math.hypot(ax, ay) || 1
    Object.assign(arms, { axis: [ax / al, ay / al], inward: [null, null], grown: p.arms, each: q.each ?? null, bulk: 1 + (STAND.bulk - 1) * Math.min(1, p.legs), glove: (1 + (STAND.glove - 1) * Math.min(1, p.legs)) * (p.glove ?? 1), behind: p.behind ?? 0, slim: p.slim ?? 1, cup: p.cup ?? null, bend: p.bend ?? null, clench: Math.min(1, p.legs), fist: 1, taut: p.taut ?? 0, over: 0 })
    arms.apply(from, to, { grip: [p.grip[0], p.grip[1]], strain: p.strain } as Parameters<typeof arms.apply>[2])
    const [tube, palms, joints] = arms.root.children as [THREE.Mesh, THREE.InstancedMesh, THREE.InstancedMesh], pos = tube.geometry.getAttribute('position').array
    const out = ([0, 1] as const).map((i) => {
      const mids: THREE.Vector3[] = []
      for (let r = 0; r <= ARM.along; r++) { const c = new THREE.Vector3(); for (let j = 0; j < round; j++) { const a = (i * rings * round + r * round + j) * 3; c.add(new THREE.Vector3(pos[a], pos[a + 1], pos[a + 2])) } mids.push(c.multiplyScalar(1 / round)) }
      let hose = 0
      for (let r = 1; r < mids.length; r++) hose += mids[r]!.distanceTo(mids[r - 1]!)
      const cloud: THREE.Vector3[] = [], m = new THREE.Matrix4()
      const take = (g: THREE.BufferGeometry): void => { const a = g.getAttribute('position'); for (let k = 0; k < a.count; k += 2) cloud.push(new THREE.Vector3().fromBufferAttribute(a, k).applyMatrix4(m)) }
      palms.getMatrixAt(i, m); take(palms.geometry)
      for (let k = 0; k < HAND.joints; k++) { joints.getMatrixAt(i * HAND.joints + k, m); if (new THREE.Vector3().setFromMatrixScale(m).length() > 1e-3) take(joints.geometry) }
      let span = 0
      for (let a = 0; a < cloud.length; a++) for (let b = a + 1; b < cloud.length; b++) span = Math.max(span, cloud[a]!.distanceToSquared(cloud[b]!))
      return { hose, hand: Math.sqrt(span), kind: (jaw ? 'joined' : p.grip[i]! < 0.5 ? 'open' : 'fist') as 'fist' | 'open' | 'joined' }
    })
    arms.dispose()
    return out
  }
})()

describe('the hero under the second clock of the fight scene, bars 21 to 34', () => {
  it('bars 21 to 28 are the carried keys, frame for frame, up to his leap; the leap joins them as one track; outside them he is not answered for', () => {
    expect(EVEN_SPAN).toEqual({ from: at('29.1'), to: at('35.1') })
    expect(EVEN_LEAP).toBe(at('28.4+'))
    for (let n = at('21.1'); n <= EVEN_LEAP; n++) expect(heroEvenAt(n), `frame ${n}`).toEqual(heroAt(today(n)!.frame))
    expect(today(at('21.1'))!.frame).toBe(cut55.at('17.1'))
    // on the first frame of the leap he has left the carried crouch by less than the leap's own pace
    const a = spot(EVEN_LEAP), b = spot(EVEN_LEAP + 1)
    expect(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])).toBeLessThan(40)
    expect(b[0]).toBeGreaterThan(a[0])
    expect(heroEvenAt(at('21.1') - 1)).toBeNull()
    expect(heroEvenAt(at('35.1'))).toBeNull()
    expect(heroEvenAt(at('35.1') - 1)).not.toBeNull()
  })

  it('a plain function of the frame: his size never changes, his length stays inside the approved range, and he moves on every frame as one track', () => {
    let fastest = 0
    for (let n = EVEN_LEAP + 1; n < at('35.1'); n++) {
      const s = heroEvenAt(n)!
      expect(heroEvenAt(n)).toEqual(s)
      expect(s.pose.scale, `frame ${n}`).toBe(SCALE)
      expect(s.pose.stretch).toBeGreaterThanOrEqual(LENGTH.least)
      expect(s.pose.stretch).toBeLessThanOrEqual(LENGTH.most)
      expect(s.limbs).toBe(1)
      expect(s.plain).toBeNull()
      // no frame throws him farther than the leap into the uppercut, but these: the frames on which the third and the twelfth rocket throw him,
      // his first three frames off the floor into the dart, the two on which the sole drives him down, and the three on which the barrel carries him
      // down onto the crest
      const a = spot(n), b = spot(n - 1), step = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      const thrown = [at('31.1+'), at('31.3'), at('32.4') + 1, at('32.4') + 2, at('32.4') + 3, at('32.4+'), at('32.4+') + 1].includes(n) || (n > at('34.2+') && n <= at('34.2+') + 3)
      expect(step, `frame ${n}`).toBeLessThan(n <= at('29.1') ? LEAP_MOST : thrown ? 100 : 45)
      fastest = Math.max(fastest, step)
    }
    expect(fastest).toBeGreaterThan(30)
    // the leap is one line: from its fifth frame to the frame before the fist lands he never slows to under 25 pixels a frame
    for (let n = EVEN_LEAP + 5; n < at('29.1'); n++) { const a = spot(n), b = spot(n - 1); expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `frame ${n}`).toBeGreaterThan(25) }
    const half = heroEvenSpot(at('29.1') - 2.5)!, a = spot(at('29.1') - 3), b = spot(at('29.1') - 2)
    expect(half.x).toBeGreaterThan(Math.min(a[0], b[0]) - 1e-9)
    expect(half.x).toBeLessThan(Math.max(a[0], b[0]) + 1e-9)
  })

  it('the stand-in machine stands where its keeper measured it: leaned on the bar line, a foothold back, knocked by each fist with no foothold moved, level on y 567, the skid of 120', () => {
    const chin = (n: number): P3 => p3(evenStandIn(n, 125, 0, 150)), eye = (n: number): P3 => p3(evenStandIn(n, 154, 0, 230))
    expect(chin(at('29.1'))).toEqual([734, 538, 179])
    expect(eye(at('29.1'))).toEqual([742, 540, 264])
    expect(chin(at('29.1') - 3)).toEqual(chin(at('29.1')))
    expect(chin(at('29.1') + 1)[0]).toBeCloseTo(754.9, 6)
    expect(evenStand(at('29.1') + 8)).toEqual({ x: 740, y: 535 })
    // it reels forward under 2.5 pixels a frame between the blows and the feet do not move from the foothold to the bar line; twice while he
    // holds on to it, on 29.2 and 29.2+, it heaves: leaned further back for three frames, the second time more, and settled seven frames after
    const heaves = [at('29.2'), at('29.2+')], heaving = (n: number): boolean => heaves.some((h) => n >= h && n <= h + 7)
    for (let n = at('29.1') + 9; n <= at('30.1'); n++) {
      expect(evenStand(n)).toEqual({ x: 740, y: 535 })
      const step = chin(n)[0] - chin(n - 1)[0]
      if (!heaving(n)) expect(step, `frame ${n}`).toBeGreaterThan(-2.5)
    }
    const thrown = heaves.map((h) => chin(h + 2)[0] - chin(h - 1)[0])
    expect(thrown[0]!).toBeGreaterThan(25)
    expect(thrown[1]!).toBeGreaterThan(thrown[0]! * 1.25)
    for (const h of heaves) for (const j of [0, 1, 2]) expect(chin(h + j)[0], `frame ${h + j}`).toBeGreaterThan(chin(h + j - 1)[0])
    const knocked = (name: string): number => chin(at(name) + 3)[0] - chin(at(name))[0]
    expect([knocked('29.3+'), knocked('29.4'), knocked('29.4+')].map((v) => Math.round(v))).toEqual([30, 24, 17])
    // level by 30.2, a side step of 32 down the page; the kick drives it 120 and it is dead on the tenth frame
    expect(eye(at('30.2'))).toEqual([586, 567, 230])
    expect(eye(at('30.2+'))).toEqual([586, 567, 230])
    expect(evenStand(at('30.2+') + 1).x).toBeCloseTo(772.5, 6)
    expect(evenStand(at('30.2+') + 9)).toEqual({ x: 860, y: 567 })
    expect(evenStand(at('31.1') - 1)).toEqual({ x: 860, y: 567 })
  })

  it.skipIf(!EVEN_OWN_HELM)('the three fists of 29.3+, 29.4 and 29.4+ land on the helm\'s skin: on each beat the fist\'s point is no more than two under it and the middle of neither hand is under it, where the machine\'s kit reads its helm', () => {
    const seen: string[] = []
    for (const name of ['29.3+', '29.4', '29.4+']) {
      const c = at(name), fist = heroEvenLimb(c, 'fist')!, deep = evenHelmOn(c, fist[0], fist[1], fist[2])
      expect(deep, name).not.toBeNull()
      expect(deep!, name).toBeGreaterThanOrEqual(0)
      expect(deep!, name).toBeLessThanOrEqual(2)
      for (const h of heroEvenPoints(c)!.hands) expect(evenHelmOn(c, h[0], h[1], h[2]), name).toBeNull()
      seen.push(`${name} (plan53 ${c}) ${deep!.toFixed(1)}`)
    }
    prints.push(`HIS THREE FISTS AGAINST THE HELM: the fist's point under the skin on the beat ${seen.join(', ')}; the middle of neither hand under it\n`)
  })

  it('every blow he lands is on its beat and ON its point of the machine on that frame, out of a wind-up that is not yet there the frame before', () => {
    expect(EVEN_BLOWS.map((b) => b.at)).toEqual(['29.1', '29.3+', '29.4', '29.4+', '30.2+'])
    for (const b of EVEN_BLOWS) {
      const c = at(b.at), point = (n: number): P3 => p3(evenHull(n, b.point[0], b.point[1], b.point[2])), limb = (n: number): P3 => p3(heroEvenLimb(n, b.limb)!)
      // the struck body here is the machine's point (its stand-in); the striking point is his limb
      const rows = strikeRows({ contact: c, body: (n) => [point(n)], striker: limb }), v = strikeVerdict(rows)
      expect(rows[3]!.gap, b.at).toBeLessThan(1e-6)
      expect(rows[2]!.gap!, b.at).toBeGreaterThan(30)
      expect(rows[1]!.gap!, b.at).toBeGreaterThan(rows[2]!.gap!)
      // the point is still or creeping before, gone after at three times that or more, and goes the way his limb came in
      expect(v, b.at).toMatchObject({ contact: true, hard: true, away: true, holds: true })
      prints.push(strikePrint(`HIS BLOW of ${b.at}: his ${b.limb === 'shoe' ? 'shoe' : b.limb === 'top' ? 'raised fist' : 'fist'} (the striking point) on a point of the machine (${EVEN_OWN_HULL ? "the machine's own function" : "a STAND-IN set to its keeper's figures"})`, 'plan53', rows, 'its point'))
    }
    expect(EVEN_CONTACTS.map((c) => [c.at, c.frame, c.kind])).toEqual([
      ['29.1', at('29.1'), 'punch'], ['29.3+', at('29.3+'), 'punch'], ['29.4', at('29.4'), 'punch'], ['29.4+', at('29.4+'), 'punch'], ['30.2+', at('30.2+'), 'kick'],
      ['33.4', at('33.4'), 'blast'], ['34.3', at('34.3'), 'block']
    ])
    // out of the third fist he is on the floor on 30.1, runs back over 150 pixels, coils on the floor on 30.2 and is in the air to the kick
    const feetUp = (n: number): number => p3(heroEvenPoints(n)!.feet)[2]
    expect(feetUp(at('30.1'))).toBeCloseTo(0, 6)
    expect(spot(at('30.1') + 19)[0]).toBeLessThan(spot(at('30.1'))[0] - 150)
    expect(feetUp(at('30.2'))).toBeCloseTo(0, 6)
    for (let n = at('30.2') + 1; n <= at('30.2+'); n++) expect(feetUp(n), `frame ${n}`).toBeGreaterThan(0)
    // 30.3 he is down on the floor and slides back 40 pixels or more over the next five frames, slower on every frame
    expect(heroEvenAt(at('30.3') + 5)!.pose.x).toBeLessThanOrEqual(heroEvenAt(at('30.3'))!.pose.x - 40)
    for (let n = at('30.3') + 2; n <= at('30.3') + 5; n++) expect(spot(n - 1)[0] - spot(n)[0], `frame ${n}`).toBeLessThan(spot(n - 2)[0] - spot(n - 1)[0])
    expect(heroEvenAt(at('30.3'))!.pose.ground).toBe(0)
    expect(p3(heroEvenPoints(at('30.3'))!.feet)[2]).toBeCloseTo(0, 6)
  })

  it('after the uppercut both his hands are on the hold of the brow, frame for frame, while the hull throws him out from it twice, further the second time; he lets go in the second throw and flies to the first wind-up, slower on every frame', () => {
    const lean = (n: number): number => heroEvenAt(n)!.pose.lean, mid = (n: number): P3 => p3(heroEvenPoints(n)!.middle), b1 = at('29.2'), b2 = at('29.2+'), winds = at('29.3+') - 6
    const step = (n: number): number => { const a = mid(n), b = mid(n - 1); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    expect(EVEN_HOLDS.from).toBe(at('29.1') + 12)
    expect(EVEN_HOLDS.to).toBe(b2 + 5)
    for (let n = EVEN_HOLDS.from; n <= EVEN_HOLDS.to; n++) {
      const h = p3(heroEvenLimb(n, 'hands')!), b = p3(evenHull(n, EVEN_BROW[0], EVEN_BROW[1], EVEN_BROW[2]))
      expect(Math.hypot(h[0] - b[0], h[1] - b[1], h[2] - b[2]), `frame ${n}`).toBeLessThan(1e-6)
    }
    // the more negative the lean, the further his shoes are swung out from under his hands: out and back on the first heave, further out on the second
    expect(lean(b1 + 6)).toBeLessThan(lean(b1 + 1) - 0.8)
    expect(lean(b1 + 11)).toBeGreaterThan(lean(b1 + 6) + 0.8)
    expect(lean(EVEN_HOLDS.to)).toBeLessThan(lean(b1 + 6) - 0.2)
    // as he lets go his shoes are over his hands; he is clear of the hold on the next frame and never slower than four pixels a frame before the wind-up
    expect(p3(heroEvenPoints(EVEN_HOLDS.to)!.feet)[2]).toBeGreaterThan(p3(heroEvenLimb(EVEN_HOLDS.to, 'hands')!)[2])
    for (let n = EVEN_HOLDS.to + 2; n <= winds; n++) { expect(step(n), `frame ${n}`).toBeLessThan(step(n - 1) + 0.01); expect(step(n), `frame ${n}`).toBeGreaterThan(4) }
    expect(step(EVEN_HOLDS.to + 1)).toBeGreaterThan(15)
    prints.push(['HIS HOLD ON THE BROW (plan53; his lean in radians, the more negative the further out; then the step of his middle on each frame of the flight after he lets go, pixels)',
      `  on the hold ${EVEN_HOLDS.from} to ${EVEN_HOLDS.to}; lean ${[EVEN_HOLDS.from, EVEN_HOLDS.from + 5, EVEN_HOLDS.from + 11, b1 + 1, b1 + 6, b1 + 11, b2 + 1, EVEN_HOLDS.to].map((n) => `${n} ${lean(n).toFixed(2)}`).join(', ')}`,
      `  ${Array.from({ length: winds - EVEN_HOLDS.to }, (_, j) => `${EVEN_HOLDS.to + 1 + j} ${step(EVEN_HOLDS.to + 1 + j).toFixed(1)}`).join(', ')}`, ''].join('\n'))
  })

  it('the three fists grow: each time he comes in from further back and faster than the time before, by a third or more', () => {
    const mid = (n: number): P3 => p3(heroEvenPoints(n)!.middle), far = (a: P3, b: P3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
    const lunges = (['29.3+', '29.4', '29.4+'] as const).map((name) => {
      const c = at(name)
      return { name, long: far(mid(c), mid(c - 6)), peak: Math.max(...[0, 1, 2, 3, 4, 5].map((j) => far(mid(c - j), mid(c - j - 1)))) }
    })
    for (const [i, l] of lunges.entries()) {
      if (i === 0) continue
      expect(l.long, l.name).toBeGreaterThanOrEqual((lunges[i - 1]!.long * 4) / 3)
      expect(l.peak, l.name).toBeGreaterThanOrEqual((lunges[i - 1]!.peak * 4) / 3)
    }
    prints.push(['HIS THREE LUNGES (plan53; his middle from six frames before the contact to the contact, and its longest step in those frames, pixels)', ...lunges.map((l) => `  ${l.name} (${at(l.name)}): long ${l.long.toFixed(1)}, longest step ${l.peak.toFixed(1)}`), ''].join('\n'))
  })

  it('the arc\'s switch touches its own frames alone: off, asked by name or not asked, he is the same on every frame; on, he is the same up to the frame he lets go of the brow and from the first fist\'s beat on, and another on every frame between', () => {
    const on = { arc: true } as const, lets = EVEN_HOLDS.to, lands = at('29.3+')
    expect(EVEN_ARC).toEqual({ from: lets, to: lands })
    for (let n = at('21.1'); n < at('35.1'); n++) expect(heroEvenAt(n, false, false, false, false, { arc: false }), `frame ${n}`).toEqual(heroEvenAt(n))
    for (let n = at('21.1'); n < at('35.1'); n++) if (n <= lets || n >= lands) expect(heroEvenAt(n, false, false, false, false, on), `frame ${n}`).toEqual(heroEvenAt(n))
    for (let n = lets + 1; n < lands; n++) expect(heroEvenAt(n, false, false, false, false, on), `frame ${n}`).not.toEqual(heroEvenAt(n))
    // on, the pull of the hose and its capped form are read on the arc's frames as on any other: his place is the same with them
    for (let n = lets + 1; n < lands; n++) for (const [pulled, capped] of [[true, false], [false, true]] as const) { const a = heroEvenAt(n, false, false, pulled, capped, on)!.pose, b = heroEvenAt(n, false, false, false, false, on)!.pose; expect([a.x, a.y, a.ground, a.hip, a.lean], `frame ${n}`).toEqual([b.x, b.y, b.ground, b.hip, b.lean]) }
  })

  it.skipIf(!EVEN_OWN_HULL)('with the arc\'s switch on he lets go of the brow and goes over one top to the first fist: shorter on every frame while he rises, longer and falling further on every frame from the top, never hanging, where the machine\'s kit reads its hull', () => {
    const on = { arc: true } as const, lets = EVEN_HOLDS.to, lands = at('29.3+')
    const mid = (n: number): P3 => p3(heroEvenPoints(n, false, on)!.middle), high = (n: number): number => mid(n)[2]
    const step = (n: number): number => { const a = mid(n), b = mid(n - 1); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    // one top, on the seventh frame after he lets go, 60 or more over where he let go
    let top = lets
    for (let n = lets + 1; n <= lands; n++) if (high(n) > high(top)) top = n
    expect(top).toBe(lets + 7)
    expect(high(top)).toBeGreaterThan(high(lets) + 60)
    // while he rises every frame is higher than the one before and its step shorter; his first step is as long as his last on the hold
    for (let n = lets + 1; n <= top; n++) { expect(high(n), `frame ${n}`).toBeGreaterThan(high(n - 1)); if (n > lets + 1) expect(step(n), `frame ${n}`).toBeLessThan(step(n - 1)) }
    expect(Math.abs(step(lets + 1) - step(lets))).toBeLessThan(0.01)
    // from the top every frame is lower than the one before, its step longer and its fall greater, to the frame the fist lands
    for (let n = top + 1; n <= lands; n++) {
      expect(high(n), `frame ${n}`).toBeLessThan(high(n - 1))
      expect(step(n), `frame ${n}`).toBeGreaterThan(step(n - 1))
      if (n > top + 1) expect(high(n - 1) - high(n), `frame ${n}`).toBeGreaterThan(high(n - 2) - high(n - 1))
    }
    // never hanging: no step under eleven pixels, and no three frames together with his height inside two pixels
    for (let n = lets + 1; n <= lands; n++) expect(step(n), `frame ${n}`).toBeGreaterThan(11)
    for (let n = lets + 2; n <= lands; n++) { const h = [high(n - 2), high(n - 1), high(n)]; expect(Math.max(...h) - Math.min(...h), `frame ${n}`).toBeGreaterThan(2) }
    // the fist is not there before its beat: over 30 from its point the frame before, further the frame before that, and on it on the beat
    const face = (n: number): P3 => { const b = EVEN_BLOWS.find((v) => v.at === '29.3+')!; return p3(evenHull(n, b.point[0], b.point[1], b.point[2])) }
    const gap = (n: number): number => { const f = p3(heroEvenLimb(n, 'fist', false, on)!), c = face(n); return Math.hypot(f[0] - c[0], f[1] - c[1], f[2] - c[2]) }
    expect(gap(lands)).toBeLessThan(1e-6)
    expect(gap(lands - 1)).toBeGreaterThan(30)
    expect(gap(lands - 2)).toBeGreaterThan(gap(lands - 1))
    // his size and length as on every other frame, and one track
    for (let n = lets + 1; n <= lands; n++) {
      const q = heroEvenAt(n, false, false, false, false, on)!
      expect(q.pose.scale, `frame ${n}`).toBe(SCALE)
      expect(q.pose.stretch, `frame ${n}`).toBeGreaterThanOrEqual(LENGTH.least)
      expect(q.pose.stretch, `frame ${n}`).toBeLessThanOrEqual(LENGTH.most)
      expect(step(n), `frame ${n}`).toBeLessThan(45)
    }
    // no point of his outline, his hands or his shoes is under the helm's skin on the way, where the machine's kit reads its helm
    let deepest = -Infinity
    if (EVEN_OWN_HELM) for (let n = lets + 1; n < lands; n++) {
      const q = heroEvenAt(n, false, false, false, false, on)!.pose
      for (const v of [...heroEvenRim(n, 30, false, on)!, ...heroEvenPoints(n, false, on)!.hands, ...q.feet.map((f) => onPage(q, f[0], f[1], 0))]) { const deep = evenHelmOn(n, v[0], v[1], v[2]); if (deep !== null) { deepest = Math.max(deepest, deep); expect(deep, `frame ${n}`).toBeLessThanOrEqual(0) } }
    }
    prints.push(['THE ARC, its switch on (plan53; his middle\'s height and whole step on each frame from the let-go to the first fist, pixels)',
      `  the top on ${top}, ${high(top).toFixed(1)} up (${(high(top) - high(lets)).toFixed(1)} over the let-go); the deepest any point of him lies under the helm's skin ${deepest === -Infinity ? 'none read' : deepest.toFixed(1)}; his fist from its point two frames and one frame before the beat ${gap(lands - 2).toFixed(1)}, ${gap(lands - 1).toFixed(1)}`,
      `  ${Array.from({ length: lands - lets + 1 }, (_, j) => `${lets + j} ${high(lets + j).toFixed(1)} ${step(lets + j).toFixed(2)}`).join(', ')}`, ''].join('\n'))
  })

  it('the fists\' switch touches its own frames alone: off, asked by name or not asked, he is the same on every frame; on, with the arc or without it, the eleven frames before the second fist and the eleven before the third are another and every other frame the same; then each of those two fists comes from a third further back than the one before and a pixel more, each step in longer than the one before', () => {
    expect(EVEN_FISTS).toEqual({ from: at('29.3+'), to: at('29.4+') })
    for (let n = at('21.1'); n < at('35.1'); n++) expect(heroEvenAt(n, false, false, false, false, { fists: false }), `frame ${n}`).toEqual(heroEvenAt(n))
    const ways = [at('29.4'), at('29.4+')].flatMap((c) => Array.from({ length: 11 }, (_, j) => c - 11 + j)), lines: string[] = []
    for (const [name, off, on] of [['the fists alone', {}, { fists: true }], ['the arc and the fists', { arc: true }, { arc: true, fists: true }]] as const) {
      const other: number[] = []
      for (let n = at('21.1'); n < at('35.1'); n++) if (JSON.stringify(heroEvenAt(n, false, false, false, false, on)) !== JSON.stringify(heroEvenAt(n, false, false, false, false, off))) other.push(n)
      expect(other, name).toEqual(ways)
      // the pull of the hose and its capped form are read on these frames as on any other: his place is the same with them
      for (const n of ways) for (const [pulled, capped] of [[true, false], [false, true]] as const) { const a = heroEvenAt(n, false, false, pulled, capped, on)!.pose, b = heroEvenAt(n, false, false, false, false, on)!.pose; expect([a.x, a.y, a.ground, a.hip, a.lean], `frame ${n}`).toEqual([b.x, b.y, b.ground, b.hip, b.lean]) }
      const mid = (n: number): P3 => p3(heroEvenPoints(n, false, on)!.middle), far = (a: P3, b: P3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      const place = (n: number): P3 => { const s = heroEvenSpot(n, false, false, on)!; return [s.x, s.y, s.z] }
      const lunges = (['29.3+', '29.4', '29.4+'] as const).map((beat) => { const c = at(beat), steps = [5, 4, 3, 2, 1, 0].map((j) => far(mid(c - j), mid(c - j - 1))); return { beat, c, long: far(mid(c), mid(c - 6)), steps, peak: Math.max(...steps) } })
      for (const [i, l] of lunges.entries()) {
        if (i === 0) continue
        // with the arc on the draw-backs are fitted to the first fist as the machine's own helm gives it: with the stand-in helm that fist is longer
        // and quicker, and the second fist's two lines are not read
        if (on.arc !== true || EVEN_OWN_HULL || i > 1) {
          expect(l.long, `${name} ${l.beat}`).toBeGreaterThanOrEqual((lunges[i - 1]!.long * 4) / 3 + 1)
          expect(l.peak, `${name} ${l.beat}`).toBeGreaterThanOrEqual((lunges[i - 1]!.peak * 4) / 3)
        }
        for (let j = 1; j < 6; j++) expect(l.steps[j]!, `${name} ${l.beat} step ${j}`).toBeGreaterThan(l.steps[j - 1]!)
        // the contact before is held two frames, and he is on his way back on the frame after
        for (const n of [lunges[i - 1]!.c + 1, lunges[i - 1]!.c + 2]) expect(far(mid(n), mid(n - 1)), `${name} frame ${n}`).toBeLessThan(0.5)
        expect(far(mid(lunges[i - 1]!.c + 3), mid(lunges[i - 1]!.c + 2)), name).toBeGreaterThan(15)
      }
      // one track: no step of his spot as long as 43; his length is the kit's
      let longest = 0
      for (let n = EVEN_FISTS.from + 1; n <= EVEN_FISTS.to; n++) { longest = Math.max(longest, far(place(n), place(n - 1))); const q = heroEvenAt(n, false, false, false, false, on)!.pose; expect(q.stretch, `frame ${n}`).toBeGreaterThanOrEqual(0.88); expect(q.stretch, `frame ${n}`).toBeLessThanOrEqual(1.08) }
      expect(longest, name).toBeLessThan(43)
      if (on.arc === true && !EVEN_OWN_HULL) lines.push(`  NOT READ with the stand-in helm: the second fist a third longer and quicker than the arc's first (long ${lunges[1]!.long.toFixed(1)} against ${((lunges[0]!.long * 4) / 3 + 1).toFixed(1)} asked, longest step ${lunges[1]!.peak.toFixed(1)} against ${((lunges[0]!.peak * 4) / 3).toFixed(1)})`)
      lines.push(`  ${name}: ${lunges.map((l) => `${l.beat} (${l.c}) long ${l.long.toFixed(1)}, steps in ${l.steps.map((v) => v.toFixed(1)).join(' ')}`).join('; ')}; the longest step of his spot ${longest.toFixed(1)}`)
    }
    prints.push(['THE FISTS FROM FURTHER BACK, their switch on (plan53; his middle from six frames before each contact to the contact and its six steps in, pixels)', ...lines, ''].join('\n'))
  })

  it('he jumps back off the helm from the third fist: gone on the frame after the contact, that frame his longest, in the air nine frames, then a slide on his shoes', () => {
    const c = at('29.4+'), down = at('30.1'), mid = (n: number): P3 => p3(heroEvenPoints(n)!.middle), feetUp = (n: number): number => p3(heroEvenPoints(n)!.feet)[2]
    const step = (n: number): number => { const a = mid(n), b = mid(n - 1); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    expect(step(c + 1)).toBeGreaterThan(40)
    for (let n = c + 1; n <= down; n++) {
      // every frame of it he goes back from the helm; no frame is longer than the first, and none grows on the one before by more than a pixel and a half
      expect(mid(n)[0], `frame ${n}`).toBeLessThan(mid(n - 1)[0])
      if (n > c + 1) { expect(step(n), `frame ${n}`).toBeLessThan(step(c + 1)); expect(step(n), `frame ${n}`).toBeLessThan(step(n - 1) + 1.5) }
      if (n < c + 9) expect(feetUp(n), `frame ${n}`).toBeGreaterThan(0)
      else expect(feetUp(n), `frame ${n}`).toBeCloseTo(0, 6)
    }
    expect(mid(c)[0] - mid(down)[0]).toBeGreaterThan(150)
    prints.push(['HIS JUMP BACK OFF THE THIRD FIST (plan53; the step of his middle on each frame, pixels)', `  ${Array.from({ length: down - c }, (_, j) => `${c + 1 + j} ${step(c + 1 + j).toFixed(1)}`).join(', ')}`, ''].join('\n'))
  })

  it('after the kick he is on guard again eight frames after he lands and keeps his place, never still, to the frame the first rocket has left its mouth; then he backs away', () => {
    const lands = at('30.3'), up = lands + 8, first = at('30.4+'), x = (n: number): number => heroEvenAt(n)!.pose.x, hipUp = (n: number): number => p3(heroEvenPoints(n)!.middle)[2]
    expect(hipUp(up)).toBeGreaterThan(hipUp(lands) + 12)
    for (let n = up; n <= first + 1; n++) { expect(Math.abs(x(n) - x(up)), `frame ${n}`).toBeLessThan(16); expect(hipUp(n), `frame ${n}`).toBeGreaterThan(hipUp(lands) + 5) }
    for (let n = first + 2; n <= first + 12; n++) expect(x(n), `frame ${n}`).toBeLessThanOrEqual(x(n - 1))
    expect(x(first + 12)).toBeLessThan(x(first + 1) - 12)
  })

  it('from the frame he is up after the kick to the frame his run begins he gives ground by steps: a shoe on the floor keeps its place, a shoe that moves is lifted, and neither goes forward', () => {
    const up = at('30.3') + 8, runs = at('30.3') + 55
    const shoes = (n: number): { x: number; up: number }[] => { const s = heroEvenAt(n)!.pose; return s.feet.map((f) => ({ x: s.x + f[0] * SCALE, up: f[1] })) }
    const went = [0, 0], lifts = [0, 0]
    for (let n = up + 1; n <= runs; n++) {
      const a = shoes(n - 1), b = shoes(n)
      // one shoe at least is down and where it was
      expect(b.some((f, i) => f.up === 0 && a[i]!.up === 0 && Math.abs(f.x - a[i]!.x) < 0.01), `frame ${n}`).toBe(true)
      b.forEach((f, i) => {
        expect(f.x, `frame ${n}, shoe ${i}`).toBeLessThan(a[i]!.x + 0.01)
        // a shoe that goes back is off the floor on this frame or was on the one before
        if (a[i]!.x - f.x > 0.01) { expect(f.up + a[i]!.up, `frame ${n}, shoe ${i}`).toBeGreaterThan(0); went[i] += a[i]!.x - f.x }
        if (f.up > 0 && a[i]!.up === 0) lifts[i]++
      })
    }
    // five steps: three by the rear shoe, two by the front; each shoe goes back thirty pixels in all
    expect(lifts).toEqual([3, 2])
    expect(went[0]).toBeCloseTo(30, 6)
    expect(went[1]).toBeCloseTo(30, 6)
    expect(shoes(runs).map((f) => f.up)).toEqual([0, 0])
  })

  it('he is never at rest for more than eight frames together from 29.1 to 35.1: some point of him moves four pixels or more', () => {
    const pts = (n: number): P3[] => { const p = heroEvenPoints(n)!; return [p.middle, p.head, p.feet, p.hands[0], p.hands[1]].map(p3) }
    const moved = (n: number): number => { const a = pts(n), b = pts(n - 1); return Math.max(...a.map((v, i) => Math.hypot(v[0] - b[i]![0], v[1] - b[i]![1], v[2] - b[i]![2]))) }
    const rests: string[] = [], lines: string[] = []
    for (const [from, to] of [['29.1', '31.1'], ['31.1', '33.1'], ['33.1', '35.1']] as const) {
      let still = 0, since = 0, most = 0, where = ''
      const ends = (last: number): void => { if (still > most) { most = still; where = `${since} to ${last}` } if (still > 8) rests.push(`${since} to ${last}`); still = 0 }
      for (let n = at(from) + 1; n < at(to); n++) { if (moved(n) < 4) { if (!still) since = n; still++ } else ends(n - 1) }
      ends(at(to) - 1)
      lines.push(`  ${from} to ${to} (plan53 ${at(from)} to ${at(to) - 1}): longest ${most} frames${most ? `, ${where}` : ''}`)
    }
    prints.push(['HIS LONGEST REST by stretch (at rest on a frame: no one of his middle, his point, his shoes and his two hands moves four pixels or more from the frame before)', ...lines, ''].join('\n'))
    expect(rests).toEqual([])
  })

  it('from the heave of 33.2+ to the bar line of 35 he is never at rest for more than eight frames together, at four pixels a frame', () => {
    const pts = (n: number): P3[] => { const p = heroEvenPoints(n)!; return [p.middle, p.head, p.feet, p.hands[0], p.hands[1]].map(p3) }
    const moved = (n: number): number => { const a = pts(n), b = pts(n - 1); return Math.max(...a.map((v, i) => Math.hypot(v[0] - b[i]![0], v[1] - b[i]![1], v[2] - b[i]![2]))) }
    const rests: string[] = []
    let still = 0, since = 0
    for (let n = at('33.2+') + 1; n <= at('35.1'); n++) {
      if (n < at('35.1') && moved(n) < 4) { if (!still) since = n; still++ } else { if (still > 8) rests.push(`${since} to ${n - 1}`); still = 0 }
    }
    expect(rests).toEqual([])
  })

  it('bar 31: twelve fall in their order; the third throws him, over once in the air, and he is up and runs on; he goes round the fallen top on the floor; the twelfth throws him high, over twice, onto it', () => {
    const falls = evenFalls()
    expect(typeof EVEN_OWN_TABLE).toBe('boolean')
    const twelve = [[2972, 1465, 563], [2982, 1782, 740], [2986, 408, 674], [2992, 82, 987], [2997, 77, 203], [3002, 1831, 82], [3007, 1838, 237], [3012, 1318, 197], [3017, 1269, 716], [3022, 1121, 474], [3027, 593, 228], [3029, 521, 211]]
    expect(falls.map((f) => [f.lands, f.x, f.y])).toEqual(twelve)
    expect(evenFallsStandIn().map((f) => [f.lands, f.x, f.y])).toEqual(twelve)
    expect([at('31.1'), at('31.1+'), at('31.3')]).toEqual([2972, 2986, 3029])
    const feet = (n: number): P3 => { const q = heroEvenAt(n)!.pose; return [q.x, q.y, p3(heroEvenPoints(n)!.feet)[2]] }, far = (n: number, f: { x: number; y: number }): number => Math.hypot(feet(n)[0] - f.x, feet(n)[1] - f.y)
    const step = (n: number): number => { const a = spot(n), c = spot(n - 1); return Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) }
    const seven = (title: string, f: { lands: number; x: number; y: number }): string => {
      const rows = [-3, -2, -1, 0, 1, 2, 3].map((j) => { const n = f.lands + j, m = spot(n); return `  plan53 ${n}${j === 0 ? ' LANDS' : ''}: his middle (${m.map((v) => v.toFixed(1)).join(', ')}), ${step(n).toFixed(1)} a frame, his shoes ${far(n, f).toFixed(1)} from its place` })
      return [title, ...rows, `  on its own frame ${(step(f.lands) / step(f.lands - 1)).toFixed(2)} times his pace of the frame before`, ''].join('\n')
    }
    // THE THIRD: he is running a body's length from where it lands; on its own frame he is thrown off his feet, away from it
    const k = falls[2]!
    expect(far(k.lands - 1, k)).toBeLessThan(25)
    expect(Math.abs(far(k.lands, k) - 60)).toBeLessThan(2)
    expect(step(k.lands)).toBeGreaterThan(3 * step(k.lands - 1))
    expect(feet(k.lands)[2]).toBeGreaterThan(10)
    const off = (n: number, f: { x: number; y: number }): number => Math.hypot(spot(n)[0] - f.x, spot(n)[1] - f.y)
    for (let n = k.lands; n <= k.lands + 4; n++) expect(off(n, k), `frame ${n}`).toBeGreaterThan(off(n - 1, k))
    // he is in the air for seven frames more, going over backward: nothing of him is near the floor, and his trunk has turned by four radians or more
    const low = (n: number): number => { const p = heroEvenPoints(n)!; return Math.min(p.middle[2], p.head[2], p.feet[2], p.hands[0][2], p.hands[1][2]) }, leans = (n: number): number => heroEvenAt(n)!.pose.lean
    for (let n = k.lands; n <= k.lands + 7; n++) expect(low(n), `frame ${n}`).toBeGreaterThan(20)
    expect(leans(k.lands + 7) - leans(k.lands)).toBeGreaterThan(4)
    // he comes down on the floor on the eighth frame after, low, and slides on along it, away from the burst, for three frames more
    expect(Math.abs(low(k.lands + 8))).toBeLessThan(1)
    expect(spot(k.lands + 8)[2]).toBeLessThan(40)
    for (let n = k.lands + 9; n <= k.lands + 11; n++) { expect(Math.abs(low(n)), `frame ${n}`).toBeLessThan(1); expect(step(n), `frame ${n}`).toBeGreaterThan(4); expect(off(n, k), `frame ${n}`).toBeGreaterThan(off(n - 1, k)) }
    // fourteen frames after it he is up, his shoes on the floor
    expect(p3(heroEvenPoints(k.lands + 14)!.head)[2]).toBeGreaterThan(80)
    expect(feet(k.lands + 14)[2]).toBeCloseTo(0, 6)
    prints.push(seven('THE THIRD OF THE TWELVE lands beside him on 31.1+ (no touch: it bursts on the floor; he is the body thrown)', k))
    // the run between, from two frames after he is up to the frame before the twelfth: a stride on every frame, on the floor all the way (no leap), his
    // point 90 up or more; up the page on every frame to three before the eleventh lands; he turns his line by fifteen degrees or more
    const e = falls[10]!, t = falls[11]!
    for (let n = k.lands + 16; n <= t.lands - 1; n++) {
      const a = feet(n), c = feet(n - 1), pace = Math.hypot(a[0] - c[0], a[1] - c[1])
      expect(pace, `frame ${n}`).toBeGreaterThan(8)
      expect(pace, `frame ${n}`).toBeLessThan(20)
      if (n <= e.lands - 3) expect(a[1], `frame ${n}`).toBeLessThan(c[1])
      expect(heroEvenAt(n)!.pose.ground).toBe(0)
      expect(feet(n)[2], `frame ${n}`).toBeLessThan(15)
      expect(p3(heroEvenPoints(n)!.head)[2], `frame ${n}`).toBeGreaterThan(90)
    }
    const heads = (a: number, b: number): number => { const p = feet(a), q = feet(b); return Math.atan2(q[0] - p[0], p[1] - q[1]) }
    expect(Math.abs(heads(t.lands - 9, t.lands - 5) - heads(t.lands - 16, t.lands - 11)) * 180 / Math.PI).toBeGreaterThan(15)
    // on the frame each of the sixth to the tenth lands he is bent into a stride, and two frames on he has reared back from it
    for (const f of falls.slice(5, 10)) { expect(leans(f.lands), `frame ${f.lands}`).toBeLessThan(-0.45); expect(leans(f.lands + 2), `frame ${f.lands + 2}`).toBeGreaterThan(-0.2) }
    // THE ELEVENTH comes down before him on his line, 60 or more ahead of his shoes and within 10 of them across; on the frame after he has
    // reared from it, both hands over 80 up
    expect(e.x - feet(e.lands)[0]).toBeGreaterThan(60)
    expect(Math.abs(e.y - feet(e.lands)[1])).toBeLessThan(10)
    { const p = heroEvenPoints(e.lands + 1)!; expect(leans(e.lands + 1)).toBeGreaterThan(0); expect(Math.min(p.hands[0][2], p.hands[1][2])).toBeGreaterThan(80) }
    // THE TWELFTH: it lands beside him; on its own frame he is 40 from it, off his feet, thrown away from it
    expect(far(t.lands - 1, t)).toBeLessThan(22)
    expect(Math.abs(far(t.lands, t) - 40)).toBeLessThan(3)
    expect(step(t.lands)).toBeGreaterThan(3 * step(t.lands - 1))
    expect(feet(t.lands)[2]).toBeGreaterThan(40)
    for (let n = t.lands; n <= t.lands + 6; n++) { expect(off(n, t), `frame ${n}`).toBeGreaterThan(off(n - 1, t)); expect(feet(n)[2], `frame ${n}`).toBeGreaterThan(56) }
    prints.push(seven('THE TWELFTH lands beside him on 31.3 (no touch: it bursts on the floor; he is the body thrown)', t))
    // he is in the air fifteen frames, over backward by three half turns or more, no point of him as low as the fallen top's upper face from the seventh
    for (let n = t.lands + 7; n <= t.lands + 15; n++) expect(low(n), `frame ${n}`).toBeGreaterThan(56)
    expect(leans(t.lands + 15) - leans(t.lands)).toBeGreaterThan(3 * Math.PI)
    // sixteen frames on he is down on the fallen top, each shoe on its upper face where that shoe is; he slides across it for four frames, and
    // neither shoe leaves the face before he springs. The face is written here on its own: a ridge 65.2 up runs from (435.9,300.6) along
    // (0.905,0.425) for 86; the broad side falls 0.468 a pixel for 50.6 toward the top of the page, the steep side 2.13 a pixel for 23.8 down it
    const face = (x: number, y: number): number | null => {
      const dx = x - 435.9, dy = y - 300.6, along = 0.905 * dx + 0.425 * dy, across = 0.425 * dx - 0.905 * dy
      if (along < 0 || along > 86 || across > 50.6 || across < -23.8) return null
      return across >= 0 ? 65.2 - 0.468 * across : 65.2 + 2.13 * across
    }
    for (let x = 400; x <= 540; x += 7) for (let y = 250; y <= 360; y += 5) { const f = face(x, y), own = evenTopFace(x, y); if (f === null) expect(own).toBeNull(); else expect(own).toBeCloseTo(f, 9) }
    const shoes = (n: number): P3[] => { const q = heroEvenAt(n)!.pose; return q.feet.map((f) => p3(onPage(q, f[0], f[1], 0))) }
    const over = (v: P3): number => { const f = face(v[0], v[1]); return f === null ? Infinity : v[2] - f }
    const lands = t.lands + 16
    for (const s of shoes(lands)) expect(over(s)).toBeCloseTo(0, 6)
    for (let n = lands; n <= lands + 4; n++) expect(Math.hypot(feet(n)[0] - 483, feet(n)[1] - 308), `frame ${n}`).toBeLessThan(15)
    for (let n = lands + 1; n <= lands + 4; n++) expect(feet(n)[1], `frame ${n}`).toBeGreaterThan(feet(n - 1)[1])
    for (let n = lands; n <= at('31.4+') - 3; n++) for (const s of shoes(n)) expect(over(s), `frame ${n}`).toBeCloseTo(0, 6)
    // from the frame he is down on it to the frame after the rocket, no point of his outline, his hands or his shoes is in that face
    for (let n = lands; n <= at('31.4+') + 1; n++) for (const v of [...heroEvenRim(n, 7)!.map(p3), ...heroEvenPoints(n)!.hands.map(p3), ...shoes(n)]) expect(over(v), `frame ${n}`).toBeGreaterThan(-0.05)
    // on the run, from the frame he is up to the frame before the twelfth, no point of him is in that face: his outline with thirty points more on
    // each side, both arms and both legs along their lines, his hands, his shoes and the toe of each
    const all = (n: number): P3[] => {
      const q = heroEvenAt(n)!.pose, on = (v: readonly number[]): P3 => p3(onPage(q, v[0]!, v[1]!, v[2] ?? 0)), along = (a: P3, b: P3): P3[] => Array.from({ length: 13 }, (_, j): P3 => [a[0] + ((b[0] - a[0]) * j) / 12, a[1] + ((b[1] - a[1]) * j) / 12, a[2] + ((b[2] - a[2]) * j) / 12])
      return [...heroEvenRim(n, 30)!.map(p3), ...([0, 1] as const).flatMap((i) => along(on(shoulderOf(q, i)), on(q.hands[i]))), ...q.feet.flatMap((f) => [...along(on(q.hip), on(f)), [on(f)[0] + 14, on(f)[1], on(f)[2]] as P3])]
    }
    for (let n = k.lands + 14; n <= t.lands - 1; n++) for (const v of all(n)) expect(over(v), `frame ${n}`).toBeGreaterThan(0)
    // he faces the machine again by 31.4: his hands are to the right of his middle
    expect(heroEvenLimb(at('31.4'), 'hands')![0]).toBeGreaterThan(spot(at('31.4'))[0])
    // nothing of him is under the floor anywhere in bars 31 and 32
    for (let n = at('31.1'); n < at('33.1'); n++) { const p = heroEvenPoints(n)!; expect(Math.min(p.middle[2], p.head[2], p.feet[2]), `frame ${n}`).toBeGreaterThan(-1) }
  })

  it('the leap\'s switch touches its own frames alone: off, asked by name or not asked, he is the same on every frame; on, with a look back of three frames, of nine or none, he is the same up to the frame he is up after the third and from the frame before the twelfth, and another on every frame between; a look back turns him on its own frames alone and moves no place of his', () => {
    const { from, to } = EVEN_OVER_TOP, st = (n: number, tried: EvenTrials) => heroEvenAt(n, false, false, false, false, tried)
    expect([from, to]).toEqual([evenFalls()[2]!.lands + 14, evenFalls()[11]!.lands - 1])
    for (let n = at('21.1'); n < at('35.1'); n++) for (const off of [{ leap: false }, { looks: 9 }, { leap: false, looks: 3 }] as const) expect(st(n, off), `frame ${n}`).toEqual(heroEvenAt(n))
    for (const looks of [0, 3, 9] as const) {
      const on = { leap: true, looks } as const
      for (let n = at('21.1'); n < at('35.1'); n++) if (n <= from || n >= to) expect(st(n, on), `frame ${n}`).toEqual(heroEvenAt(n)); else expect(st(n, on), `frame ${n}`).not.toEqual(heroEvenAt(n))
      // the pull of the hose and its capped form are read on the leap's frames as on any other: his place is the same with them
      for (let n = from + 1; n < to; n++) for (const [pulled, capped] of [[true, false], [false, true]] as const) { const a = heroEvenAt(n, false, false, pulled, capped, on)!.pose, b = st(n, on)!.pose; expect([a.x, a.y, a.ground, a.hip, a.lean], `frame ${n}`).toEqual([b.x, b.y, b.ground, b.hip, b.lean]) }
    }
    // the look back left out is the look of three
    for (let n = from; n <= to; n++) expect(st(n, { leap: true }), `frame ${n}`).toEqual(st(n, { leap: true, looks: 3 }))
    // each look back alone: he faces back on its own frames and on no other (the three frames after the run's second stride; from the frame after
    // its first to the frame before its third); his shoes' place is the same on every frame (to a millionth of a pixel), and he is the same up
    // to the frame before it and from the run's third stride on
    const back = (n: number, tried: EvenTrials): boolean => st(n, tried)!.pose.toes[0]! < 0
    for (const [looks, first, last] of [[3, from + 8, from + 10], [9, from + 3, from + 11]] as const) {
      const on = { leap: true, looks } as const, none = { leap: true, looks: 0 } as const
      for (let n = from; n <= to; n++) {
        expect(back(n, on), `frame ${n}`).toBe(n >= first && n <= last)
        expect(back(n, none), `frame ${n}`).toBe(false)
        expect(st(n, on)!.pose.x, `frame ${n}`).toBeCloseTo(st(n, none)!.pose.x, 6)
        expect(st(n, on)!.pose.y, `frame ${n}`).toBeCloseTo(st(n, none)!.pose.y, 6)
        if (n < first || n >= from + 12) expect(st(n, on), `frame ${n}`).toEqual(st(n, none))
      }
    }
  })

  it('with the leap\'s switch on he leaps the fallen top on his run of bar 31: off the floor for five frames and no other, over its ridge at the middle, every point of him over 10 clear of its face, his shoes 15 or more off its edge where they leave the floor and where they come down; the pace, his point, the eleventh, the twelfth and one track as on the run round it', () => {
    const falls = evenFalls(), k = falls[2]!, e = falls[10]!, t = falls[11]!, { from, to } = EVEN_OVER_TOP, off = from + 17, down = off + 6
    // the face written here on its own, as in the test of the run round it, and how far across it a place lies from its ridge
    const across = (x: number, y: number): number => 0.425 * (x - 435.9) - 0.905 * (y - 300.6)
    const face = (x: number, y: number): number | null => {
      const along = 0.905 * (x - 435.9) + 0.425 * (y - 300.6), a = across(x, y)
      if (along < 0 || along > 86 || a > 50.6 || a < -23.8) return null
      return a >= 0 ? 65.2 - 0.468 * a : 65.2 + 2.13 * a
    }
    const lines: string[] = []
    for (const looks of [3, 0, 9] as const) {
      const on = { leap: true, looks } as const, st = (n: number): StandPose => heroEvenAt(n, false, false, false, false, on)!.pose
      const feet = (n: number): P3 => { const q = st(n); return [q.x, q.y, p3(heroEvenPoints(n, false, on)!.feet)[2]] }
      const shoes = (n: number): P3[] => { const q = st(n); return q.feet.map((f) => p3(onPage(q, f[0], f[1], 0))) }
      const mid = (n: number): P3 => p3(heroEvenPoints(n, false, on)!.middle), step = (n: number): number => { const a = mid(n), c = mid(n - 1); return Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) }
      // every point of him the run round it is read by: his outline with thirty points more on each side, both arms and both legs along their lines, his hands, his shoes and the toe of each
      const all = (n: number): P3[] => {
        const q = st(n), at2 = (v: readonly number[]): P3 => p3(onPage(q, v[0]!, v[1]!, v[2] ?? 0)), along = (a: P3, b: P3): P3[] => Array.from({ length: 13 }, (_, j): P3 => [a[0] + ((b[0] - a[0]) * j) / 12, a[1] + ((b[1] - a[1]) * j) / 12, a[2] + ((b[2] - a[2]) * j) / 12])
        return [...heroEvenRim(n, 30, false, on)!.map(p3), ...([0, 1] as const).flatMap((i) => along(at2(shoulderOf(q, i)), at2(q.hands[i]))), ...q.feet.flatMap((f) => [...along(at2(q.hip), at2(f)), [at2(f)[0] + 14, at2(f)[1], at2(f)[2]] as P3])]
      }
      const least = (n: number): number => Math.min(...all(n).map((v) => { const f = face(v[0], v[1]); return f === null ? Infinity : v[2] - f }))
      // from two frames after he is up to the frame before the twelfth: the pace, his point and the way up the page as on the run round it
      for (let n = from + 2; n <= to; n++) {
        const a = feet(n), c = feet(n - 1), pace = Math.hypot(a[0] - c[0], a[1] - c[1])
        expect(pace, `frame ${n}`).toBeGreaterThan(8)
        expect(pace, `frame ${n}`).toBeLessThan(20)
        if (n <= e.lands - 3) expect(a[1], `frame ${n}`).toBeLessThan(c[1])
        expect(p3(heroEvenPoints(n, false, on)!.head)[2], `frame ${n}`).toBeGreaterThan(90)
        // off the floor on the five frames of the leap, both shoes over 40 up, and on no other frame of the run
        if (n > off && n < down) for (const s of shoes(n)) expect(s[2], `frame ${n}`).toBeGreaterThan(40)
        else expect(feet(n)[2], `frame ${n}`).toBeLessThan(15)
      }
      // he is higher on each frame to the middle of the leap and lower on each frame from it; at the middle both shoes are over 76 up and he is over the ridge, within 5 of (483,308)
      for (let n = off + 1; n <= down; n++) { if (n <= off + 3) expect(feet(n)[2], `frame ${n}`).toBeGreaterThan(feet(n - 1)[2]); else expect(feet(n)[2], `frame ${n}`).toBeLessThan(feet(n - 1)[2]) }
      for (const s of shoes(off + 3)) expect(s[2]).toBeGreaterThan(76)
      expect(Math.hypot(feet(off + 3)[0] - 483, feet(off + 3)[1] - 308)).toBeLessThan(5)
      // where his shoes leave the floor they are 15 or more off the steep side's edge, and where they come down, both flat on the floor, 15 or more off the broad side's
      expect(across(feet(off)[0], feet(off)[1])).toBeLessThan(-23.8 - 15)
      expect(across(feet(down)[0], feet(down)[1])).toBeGreaterThan(50.6 + 15)
      for (const s of shoes(down)) expect(s[2]).toBeCloseTo(0, 6)
      // no point of him is nearer the top's face than 10 on any frame from the frame he is up to the frame before the twelfth, and on the frame he comes down none is over the place it lies on
      for (let n = from; n <= to; n++) expect(least(n), `frame ${n}`).toBeGreaterThan(10)
      expect(least(down)).toBe(Infinity)
      // the eleventh comes down before him, 60 or more ahead of his shoes and within 10 of them across; the twelfth lands beside him
      expect(e.x - feet(e.lands)[0]).toBeGreaterThan(60)
      expect(Math.abs(e.y - feet(e.lands)[1])).toBeLessThan(10)
      expect(Math.hypot(feet(t.lands - 1)[0] - t.x, feet(t.lands - 1)[1] - t.y)).toBeLessThan(22)
      // his size and length as on every other frame, and one track
      let longest = 0
      for (let n = from + 1; n <= to; n++) {
        const q = st(n)
        expect(q.scale, `frame ${n}`).toBe(SCALE)
        expect(q.stretch, `frame ${n}`).toBeGreaterThanOrEqual(LENGTH.least)
        expect(q.stretch, `frame ${n}`).toBeLessThanOrEqual(LENGTH.most)
        expect(step(n), `frame ${n}`).toBeLessThan(45)
        longest = Math.max(longest, step(n))
      }
      const heads = (a: number, b: number): number => { const p = feet(a), q = feet(b); return Math.atan2(q[0] - p[0], p[1] - q[1]) }
      const paces = Array.from({ length: to - from - 1 }, (_, j) => { const a = feet(from + 2 + j), c = feet(from + 1 + j); return Math.hypot(a[0] - c[0], a[1] - c[1]) })
      lines.push(`  a look back of ${looks}: pace ${Math.min(...paces).toFixed(1)} to ${Math.max(...paces).toFixed(1)}; the longest step of his middle ${longest.toFixed(1)}; the least any point of him is over the top's face on ${Array.from({ length: 7 }, (_, j) => `${off + j} ${least(off + j) === Infinity ? 'not over it' : least(off + j).toFixed(1)}`).join(', ')}; his shoes up on ${Array.from({ length: 7 }, (_, j) => `${off + j} ${feet(off + j)[2].toFixed(1)}`).join(', ')}; his shoes leave the floor ${(-23.8 - across(feet(off)[0], feet(off)[1])).toFixed(1)} off the steep edge and come down ${(across(feet(down)[0], feet(down)[1]) - 50.6).toFixed(1)} off the broad edge; the eleventh ${(e.x - feet(e.lands)[0]).toFixed(1)} ahead, ${Math.abs(e.y - feet(e.lands)[1]).toFixed(1)} across; the twelfth ${Math.hypot(feet(t.lands - 1)[0] - t.x, feet(t.lands - 1)[1] - t.y).toFixed(1)} the frame before; his line turns ${(Math.abs(heads(t.lands - 9, t.lands - 5) - heads(t.lands - 16, t.lands - 11)) * 180 / Math.PI).toFixed(1)} degrees between the frames the run round it is asked 15 on`)
    }
    expect(k.lands + 14).toBe(from)
    prints.push([`THE LEAP over the fallen top, its switch on (plan53; he is up on ${from}, takes off on ${off}, is down on ${down}; the twelfth lands on ${t.lands})`, ...lines, ''].join('\n'))
  })

  it('no point of his outline, his hands or his shoes is under the floor from the frame after the uppercut to the bar line of 35', () => {
    for (let n = at('29.1') + 1; n < at('35.1'); n++) {
      const q = heroEvenAt(n)!.pose, all = [...heroEvenRim(n, 7)!.map(p3), ...heroEvenPoints(n)!.hands.map(p3), ...q.feet.map((f) => p3(onPage(q, f[0], f[1], 0)))]
      expect(Math.min(...all.map((v) => v[2])), `frame ${n}`).toBeGreaterThan(-0.05)
    }
  })

  it('swung on the brow in bar 29, no point of his outline is more than five under the helm\'s skin, where the machine\'s kit reads its helm', () => {
    expect(typeof EVEN_OWN_HELM).toBe('boolean')
    if (!EVEN_OWN_HELM) return
    let deepest = -Infinity
    for (let n = at('29.1') + 3; n <= at('29.3+') - 6; n++) for (const v of heroEvenRim(n, 7)!) { const deep = evenHelmOn(n, v[0], v[1], v[2]); if (deep !== null) { deepest = Math.max(deepest, deep); expect(deep, `frame ${n}`).toBeLessThanOrEqual(5) } }
    prints.push(`HIS OUTLINE AGAINST THE HELM (plan53 ${at('29.1') + 3} to ${at('29.3+') - 6}): the deepest any point of it lies under the skin ${deepest === -Infinity ? 'none read' : deepest.toFixed(1)}\n`)
  })

  it('the uppercut of 29.1 lands on the helm\'s skin: from his leap to the frame he leaves it no point of his outline is more than five under it, and a hand of his is at it on the beat, where the machine\'s kit reads its helm', () => {
    if (!EVEN_OWN_HELM) return
    const c = at('29.1'), under = (n: number, v: readonly number[]): number => evenHelmOn(n, v[0]!, v[1]!, v[2]!) ?? -1
    let deepest = -1
    for (let n = EVEN_LEAP + 1; n <= c + 2; n++) for (const v of heroEvenRim(n, 7)!) { const deep = under(n, v); deepest = Math.max(deepest, deep); expect(deep, `frame ${n}`).toBeLessThanOrEqual(5) }
    const hands = heroEvenPoints(c)!.hands.map((h) => under(c, h))
    // a hand is in the skin on the beat, not short of it and not through it; neither was in it the frame before
    expect(Math.max(...hands)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...hands)).toBeLessThanOrEqual(5)
    expect(Math.max(...heroEvenPoints(c - 1)!.hands.map((h) => under(c - 1, h)))).toBe(-1)
    prints.push(`THE UPPERCUT AGAINST THE HELM (plan53 ${EVEN_LEAP + 1} to ${c + 2}): the deepest any point of his outline lies under the skin ${deepest < 0 ? 'none' : deepest.toFixed(1)}; his hands on the beat ${hands.map((d) => d.toFixed(1)).join(' and ')}\n`)
  })

  it('no arm of his is longer than the longest arm on the stand kit\'s own pose sheet, on any frame of bars 21 to 34', () => {
    const most = Math.max(...Object.values(POSES).flatMap((p) => reachOf(p)))
    expect(EVEN_ARM_MOST).toBe(most)
    let longest = 0, on = 0
    for (let n = at('21.1'); n < at('35.1'); n++) { const r = Math.max(...reachOf(heroEvenAt(n)!.pose)); if (r > longest) { longest = r; on = n } expect(r, `frame ${n}`).toBeLessThanOrEqual(most + 1e-9) }
    prints.push(`HIS ARMS (plan53 ${at('21.1')} to ${at('35.1') - 1}): the longest, shoulder to wrist, ${longest.toFixed(2)} on ${on}; the stand kit's pose sheet has ${most.toFixed(2)} at most\n`)
  })

  it('as the kit\'s arm shapes draw them: no hose of his is longer than the longest hose on the stand kit\'s pose sheet, and no hose with its fist, or with its joined hands, is longer than the kit\'s longest with that hand, on any frame of bars 21 to 34', () => {
    const kit = { hose: 0, fist: 0, open: 0, joined: 0 }
    let least = Infinity // the shortest hose on the kit's pose sheet
    for (const p of Object.values(POSES)) if (p.arms >= 1) for (const a of drawnArms(p)) { kit.hose = Math.max(kit.hose, a.hose); kit[a.kind] = Math.max(kit[a.kind], a.hose + a.hand); least = Math.min(least, a.hose) }
    // the kit's own: its longest hose is the raised fist's, and with a fist that arm is its longest; its longest with joined hands is the fire's
    expect(kit.hose).toBeGreaterThan(70)
    expect(kit.hose).toBeLessThan(78)
    expect(kit.fist).toBeGreaterThan(kit.hose + 15)
    expect(kit.joined).toBeGreaterThan(kit.fist)
    // (an arm that ends in an open hand that holds nothing with the other: his hands are drawn in to the kit's reach up to the bar line of 33 either way.
    // With the trial's switch off the hose hangs as the kit hangs it, and such an arm is counted against the kit's longest and printed; with it on the
    // slack is pulled out and the arm is held to the kit's longest up to that bar line. From there on, where his open hands are at work, it is counted.
    // The second trial's switch, the capped pull, on: the pull is no more than the first trial's and no less than none, and it draws no hose that
    // ends in an open hand shorter than the kit's shortest, nor one that is shorter than that with no pull shorter still; such an arm is counted
    // against the kit's longest and printed, as with both off, and there are no more frames with so short a hose than with both off.)
    expect(EVEN_OPEN_MOST).toBe(Math.max(...reachOf(POSES.spent)))
    expect(EVEN_OPEN_MOST).toBeLessThan(EVEN_ARM_MOST)
    const shorts: number[] = [], spent: number[] = []
    for (const [pulled, capped] of [[false, false], [true, false], [false, true]] as const) {
      const most = { hose: [0, 0], fist: [0, 0], open: [0, 0], joined: [0, 0] }, over: number[] = [], free = [0, 0], began = Date.now(), still: number[] = []
      let short = 0, changed = 0
      for (let n = at('21.1'); n < at('35.1'); n++) {
        const pose = heroEvenAt(n, false, false, pulled, capped)!.pose
        // off and on he is the same in all but how tight the hose is drawn
        if (pulled) expect({ ...pose, taut: 0 }, `frame ${n}`).toEqual({ ...heroEvenAt(n)!.pose, taut: 0 })
        if (capped) {
          const off = heroEvenAt(n)!.pose, full = heroEvenAt(n, false, false, true)!.pose
          expect({ ...pose, taut: 0 }, `frame ${n}`).toEqual({ ...off, taut: 0 })
          expect(pose.taut ?? 0, `frame ${n}`).toBeGreaterThanOrEqual(off.taut ?? 0)
          expect(pose.taut ?? 0, `frame ${n}`).toBeLessThanOrEqual(full.taut ?? 0)
          if ((pose.taut ?? 0) !== (off.taut ?? 0)) {
            changed++
            const slack = drawnArms(off), drawn = drawnArms(pose)
            drawn.forEach((a, i) => { if (a.kind === 'open') expect(a.hose, `frame ${n}`).toBeGreaterThanOrEqual(Math.min(least, slack[i]!.hose) - 1e-6) })
            if (drawn.some((a) => a.kind === 'open' && a.hose + a.hand > kit.open + 1e-6)) still.push(n)
          }
        }
        let low = false
        if (n > EVEN_LEAP && n < at('33.1') && !jawOf(pose)) reachOf(pose).forEach((r, i) => { if (pose.grip[i]! < 0.5) expect(r, `frame ${n}`).toBeLessThanOrEqual(EVEN_OPEN_MOST + 1e-9) })
        for (const a of drawnArms(pose)) {
          if (a.kind === 'open' && a.hose < least - 1e-6) low = true
          if (a.hose > most.hose[0]!) most.hose = [a.hose, n]
          if (a.hose + a.hand > most[a.kind][0]!) most[a.kind] = [a.hose + a.hand, n]
          expect(a.hose, `frame ${n}`).toBeLessThanOrEqual(kit.hose + 1e-6)
          if (a.kind !== 'open' || (pulled && n < at('33.1'))) expect(a.hose + a.hand, `frame ${n}`).toBeLessThanOrEqual(kit[a.kind] + 1e-6)
          else if (a.hose + a.hand > kit.open + 1e-6) { if (over[over.length - 1] !== n) over.push(n); if (n < at('33.1') && a.hose + a.hand > free[0]!) { free[0] = a.hose + a.hand; free[1] = n } }
        }
        if (low && n > EVEN_LEAP && n < at('33.1')) short++
      }
      const early = over.filter((n) => n < at('33.1')).length
      // off: no more such frames before the bar line of 33 than were measured, and none longer; the first pull on: none; the capped pull on: no
      // more than were measured with it on, and none longer
      expect(early).toBeLessThanOrEqual(pulled ? 0 : capped ? 11 : 59)
      expect(free[0]!).toBeLessThanOrEqual(pulled ? 0 : capped ? 93.7 : 94.1)
      shorts.push(short)
      spent.push((Date.now() - began) / 1000)
      prints.push(`HIS ARMS AS DRAWN, ${capped ? 'the capped pull ON' : `the hose's switch ${pulled ? 'ON' : 'OFF'}`} (plan53 ${at('21.1')} to ${at('35.1') - 1}): the longest hose ${most.hose[0]!.toFixed(1)} on ${most.hose[1]}, the kit's ${kit.hose.toFixed(1)}; hose and fist ${most.fist[0]!.toFixed(1)} on ${most.fist[1]}, the kit's ${kit.fist.toFixed(1)}; hose and joined hands ${most.joined[0]!.toFixed(1)} on ${most.joined[1]}, the kit's ${kit.joined.toFixed(1)}; hose and open hand ${most.open[0]!.toFixed(1)} on ${most.open[1]}, the kit's ${kit.open.toFixed(1)}, longer than the kit's on ${over.length} frames, ${early} of them before ${at('33.1')}${early ? ` (the longest of those ${free[0]!.toFixed(1)} on ${free[1]})` : ''}; a hose that ends in an open hand shorter than the kit's shortest ${least.toFixed(2)} on ${short} frames before ${at('33.1')}${capped ? `; the capped pull changes ${changed} frames, and on ${still.length} of them an open-hand arm is still longer than the kit's (${still.join(' ')})` : ''}; read in ${spent[spent.length - 1]!.toFixed(1)} s\n`)
    }
    // capped: no more frames with a hose shorter than the kit's shortest than with both switches off
    expect(shorts[2]!).toBeLessThanOrEqual(shorts[0]!)
  })

  it('the blows he takes in bars 31 and 32: the rocket on his crossed forearms, pillar 0 that all but stops him, the roll round it, the sole that drives him down onto his knees', () => {
    expect(EVEN_TAKEN.map((t) => [t.at, t.frame, t.by])).toEqual([['31.4+', at('31.4+'), 'rocket'], ['32.1', at('32.1'), 'pillar'], ['32.4+', at('32.4+'), 'sole'], ['34.2+', at('34.2+'), 'barrel']])
    // THE ROCKET: its place is the room's, (483,308), 115 up; the striking point here is a stand-in that comes down the picture from the right on one line
    const c = at('31.4+'), burst: P3 = [483, 308, 115]
    const rocket = (n: number): P3 | null => (n > c ? null : [burst[0] + (c - n) * 18, burst[1] - (c - n) * 6, burst[2] + (c - n) * 23])
    const arms = (n: number): P3[] => [p3(heroEvenLimb(n, 'hands')!), p3(heroEvenPoints(n)!.chest)]
    const rows = strikeRows({ contact: c, body: arms, middle: spot, striker: rocket }), v = strikeVerdict(rows)
    expect(Math.hypot(arms(c)[0]![0] - burst[0], arms(c)[0]![1] - burst[1], arms(c)[0]![2] - burst[2])).toBeLessThan(1e-6)
    expect(v).toMatchObject({ contact: true, hard: true, away: true, holds: true })
    // his forearms come up over the eight frames before: both hands are before his point, toward the rocket, from two frames before it to its
    // own frame, and against his middle each has moved fifteen pixels or more since nine frames before
    const point = (n: number): P3 => p3(heroEvenPoints(n)!.head), hands = (n: number): P3[] => heroEvenPoints(n)!.hands.map(p3)
    for (const n of [c - 2, c - 1, c]) for (const h of hands(n)) expect(h[0], `frame ${n}`).toBeGreaterThan(point(n)[0])
    const held = (n: number): P3[] => hands(n).map((h) => [h[0] - spot(n)[0], h[1] - spot(n)[1], h[2] - spot(n)[2]])
    held(c - 2).forEach((h, i) => { const g = held(c - 9)[i]!; expect(Math.hypot(h[0] - g[0], h[1] - g[1], h[2] - g[2])).toBeGreaterThan(15) })
    // the two forearms cross: one hand is over the other
    expect(Math.abs(hands(c)[0]![2] - hands(c)[1]![2])).toBeGreaterThan(6)
    // on the frame after he is gone backward, to the left, at thirty pixels a frame or more; every frame after is slower than the one before, to the pillar
    const pace = (n: number): number => { const a = spot(n), d = spot(n - 1); return Math.hypot(a[0] - d[0], a[1] - d[1], a[2] - d[2]) }
    expect(pace(c + 1)).toBeGreaterThan(30)
    for (let n = c + 2; n <= at('32.1'); n++) { expect(pace(n), `frame ${n}`).toBeLessThan(pace(n - 1)); expect(spot(n)[0]).toBeLessThan(spot(n - 1)[0]) }
    prints.push(strikePrint('THE ROCKET of 31.4+ on his crossed forearms: he is the struck body (his middle); the striking point is a STAND-IN for the rocket, set on the room\'s place of the burst', 'plan53', rows))
    // 32.1 he meets pillar 0 back first. Of his body's rim, his named points, his hands and his shoes the one furthest on is a point of the rim,
    // on the face he comes at, x 213 between y 344 and y 400, and he has all but stopped: eight pixels or less on that frame. In the air, from
    // the second frame after the burst to the frame before the pillar, he keeps fifteen pixels a frame or more, his hands and his shoes behind
    // his middle. On no frame from the burst to the bar line of 33 is any of those points inside the pillar's square on the page, at any
    // height: he slides down the face he met and goes round the pillar; and from the frame after he meets it to where he lies no frame is
    // quicker than his last in the air. The blow's place is that point's.
    const w = at('32.1'), rim = (n: number): P3[] => heroEvenRim(n, 7)!.map(p3), body = (n: number): P3[] => { const p = heroEvenPoints(n)!; return [...[p.middle, p.chest, p.head, p.feet, p.hands[0], p.hands[1]].map(p3), ...rim(n)] }
    const within = (v: P3): boolean => v[0] > 157 && v[0] < 213 && v[1] > 344 && v[1] < 400
    const leads = body(w).reduce((a, b) => (b[0] < a[0] ? b : a))
    expect(Math.abs(leads[0] - 213)).toBeLessThan(1e-6)
    expect(leads[1]).toBeGreaterThan(344)
    expect(leads[1]).toBeLessThan(400)
    const shod = (n: number): P3[] => { const q = heroEvenAt(n)!.pose; return q.feet.map((f) => p3(onPage(q, f[0], f[1], 0))) }
    for (let n = c; n < at('33.1'); n++) expect([...body(n), ...shod(n)].some(within), `frame ${n}`).toBe(false)
    { const blow = EVEN_TAKEN[1]!; expect(Math.hypot(blow.x - leads[0], blow.y - leads[1], blow.z - leads[2])).toBeLessThan(1e-6) }
    expect(rim(w).some((v) => Math.hypot(v[0] - leads[0], v[1] - leads[1], v[2] - leads[2]) < 1e-9)).toBe(true)
    expect(pace(w)).toBeLessThanOrEqual(8)
    for (let n = c + 2; n < w; n++) { const p = heroEvenPoints(n)!; expect(pace(n), `frame ${n}`).toBeGreaterThanOrEqual(15); for (const v of [p.feet, p.hands[0], p.hands[1]]) expect(v[0], `frame ${n}`).toBeGreaterThan(p.middle[0]) }
    for (let n = w + 1; n <= w + 28; n++) expect(pace(n), `frame ${n}`).toBeLessThanOrEqual(pace(w - 1))
    prints.push(['PILLAR 0 on 32.1: his pace by frame, plan53', ...[-3, -2, -1, 0, 1, 2, 3].map((j) => `  ${w + j}${j === 0 ? ' MEETS IT' : ''}: his middle (${spot(w + j).map((x) => x.toFixed(1)).join(', ')}), ${pace(w + j).toFixed(1)} a frame`), ''].join('\n'))
    // he comes off its face turning over: his trunk turns on every frame to the twenty-seventh after, he goes left and down the page, and some point of him is on the floor by the ninth
    const lean = (n: number): number => heroEvenAt(n)!.pose.lean
    for (let n = w + 1; n <= w + 27; n++) expect(Math.abs(lean(n) - lean(n - 1)), `frame ${n}`).toBeGreaterThan(0.05)
    for (const n of [w + 9, w + 18, w + 28]) { expect(spot(n)[0], `frame ${n}`).toBeLessThan(spot(n - 9)[0]); expect(spot(n)[1]).toBeGreaterThan(spot(n - 9)[1]) }
    { const p = heroEvenPoints(w + 9)!; expect(Math.min(p.middle[2], p.head[2], p.feet[2], p.hands[0][2], p.hands[1][2])).toBeLessThan(8) }
    // twenty-five frames after he is still rolling, over a hundred pixels down the page of where the pillar's top comes down, (97,323)
    expect(Math.hypot(spot(w + 25)[0] - 97, spot(w + 25)[1] - 323)).toBeGreaterThan(100)
    expect(pace(w + 25)).toBeGreaterThan(4)
    // he lies on his back from the twenty-eighth, low, and is up within eight frames; a knee, then standing on 32.2+, on the floor
    expect(spot(w + 28)[2]).toBeLessThan(20)
    expect(spot(w + 36)[2]).toBeGreaterThan(spot(w + 28)[2] + 8)
    expect(p3(heroEvenPoints(at('32.2+'))!.head)[2]).toBeGreaterThan(100)
    expect(p3(heroEvenPoints(at('32.2+'))!.feet)[2]).toBeCloseTo(0, 6)

    // THE SLAM: the sole is the machine's (here its stand-in, set to its measures)
    const s = at('32.4+')
    expect(typeof EVEN_OWN_SOLE).toBe('boolean')
    const tenth = (v2: readonly number[]): number[] => v2.map((x) => Math.round(x * 10) / 10)
    expect([s - 1, s, s + 1, at('33.1')].map((n) => tenth(evenSoleStandIn(n)))).toEqual([[478.9, 516.1, 117.8], [470.1, 527.4, 89], [453.7, 548.3, 36], [453.7, 548.3, 36]])
    // 32.3 the wind-up: he is in a crouch on the floor from the beat to 32.4, low; from the beat to the slam his shoes stay between y 400 and y 610 and nothing of him is over 200 up
    for (let n = at('32.3'); n <= at('32.4'); n++) {
      expect(p3(heroEvenPoints(n)!.feet)[2], `frame ${n}`).toBeCloseTo(0, 6)
      expect(spot(n)[2], `frame ${n}`).toBeLessThan(50)
    }
    for (let n = at('32.3'); n <= s; n++) {
      const q = heroEvenAt(n)!.pose, p = heroEvenPoints(n)!
      expect(q.y, `frame ${n}`).toBeGreaterThan(400)
      expect(q.y, `frame ${n}`).toBeLessThan(610)
      expect(q.x, `frame ${n}`).toBeGreaterThan(50)
      expect(Math.max(p.head[2], p.hands[0][2], p.hands[1][2]), `frame ${n}`).toBeLessThan(200)
    }
    // 32.4 the dart: off the floor on the frame after the beat, one line to the right and down the page, his first frame the longest and every one after shorter
    expect(p3(heroEvenPoints(at('32.4') + 1)!.feet)[2]).toBeGreaterThan(0)
    const along = (n: number): number => { const a = spot(n), d = spot(n - 1); return Math.hypot(a[0] - d[0], a[1] - d[1]) }
    for (let n = at('32.4') + 1; n < s; n++) {
      const a = spot(n), d = spot(n - 1)
      expect(a[0], `frame ${n}`).toBeGreaterThan(d[0])
      expect(a[1], `frame ${n}`).toBeGreaterThan(d[1])
      if (n > at('32.4') + 1) expect(along(n), `frame ${n}`).toBeLessThan(along(n - 1))
    }
    // on the frame of contact both his hands are flat under the sole's middle, at its height; his shoes are on the floor; his point has come down 40 or more in that one frame
    const under = (n: number): P3[] => [p3(heroEvenLimb(n, 'hands')!)]
    const slam = strikeRows({ contact: s, body: under, middle: spot, striker: (n) => p3(evenSole(n)) }), w2 = strikeVerdict(slam)
    expect(slam[3]!.gap).toBeLessThan(1e-6)
    expect(Math.abs(hands(s)[0]![2] - hands(s)[1]![2])).toBeLessThan(1e-6)
    expect(w2).toMatchObject({ contact: true, hard: true, away: true, holds: true })
    // he gives on the frame of contact itself: three times his pace of the frame before or more, downward
    expect(pace(s)).toBeGreaterThan(3 * pace(s - 1))
    expect(spot(s - 1)[2] - spot(s)[2]).toBeGreaterThan(40)
    expect(p3(heroEvenPoints(s)!.feet)[2]).toBeCloseTo(0, 6)
    expect(point(s - 1)[2] - point(s)[2]).toBeGreaterThanOrEqual(40)
    expect(point(s)[2]).toBeLessThan(evenSole(s)[2])
    prints.push(strikePrint(`THE SLAM of 32.4+: he is the struck body (his middle); the body's point of touch is the middle between his two hands; the striking point is the middle of the sole (${EVEN_OWN_SOLE ? "the machine's own function" : "a STAND-IN set to its keeper's figures"})`, 'plan53', slam))
    prints.push(`  his point comes down ${(point(s - 1)[2] - point(s)[2]).toFixed(1)} on plan53 ${s}\n`)
    // on the frame after he is flat on the floor under the landed sole: his two hands on the sole's middle on the page, his middle inside the sole's
    // width, on the floor; and he does not move from there to the bar line of 33
    const down = evenSole(s + 1), flat = heroEvenLimb(s + 1, 'hands')!
    expect(Math.hypot(flat[0] - down[0], flat[1] - down[1])).toBeLessThan(1e-6)
    // the sole rests ON his hands: on every frame of the pin the middle between them is at the sole's height, to the half pixel
    for (let n = s + 1; n < at('33.1'); n++) expect(Math.abs(heroEvenLimb(n, 'hands')![2] - evenSole(n)[2]), `frame ${n}`).toBeLessThan(0.5)
    // nothing of him is in the foot: on no frame from the dart to the bar line of 33 is a point of his rim, a hand or his shoes inside the sole's
    // box on the page (27 either side one way, 25 the other) and over its underside; and from the slam's frame on none of his rim is under the floor
    for (let n = at('32.4') + 1; n < at('33.1'); n++) {
      const p = heroEvenPoints(n)!, sole = evenSole(n)
      for (const v of [...heroEvenRim(n, 7)!, p.hands[0], p.hands[1], p.feet]) {
        if (Math.abs(v[0] - sole[0]) < 27 && Math.abs(v[1] - sole[1]) < 25) expect(v[2], `frame ${n}`).toBeLessThan(sole[2] + 0.5)
        if (n >= s) expect(v[2], `frame ${n}`).toBeGreaterThan(-0.5)
      }
    }
    expect(Math.abs(spot(s + 1)[0] - down[0])).toBeLessThan(27)
    expect(spot(s + 1)[2]).toBeLessThan(25)
    expect(heroEvenAt(s + 1)!.pose.ground).toBe(0)
    for (let n = s + 2; n < at('33.1'); n++) expect(spot(n), `frame ${n}`).toEqual(spot(s + 1))
  })

  it('bar 33: pinned and shaking to 33.2+, the heave onto a knee, both palms across at the thigh plate on 33.3, the one blast on the plate on 33.4, on his feet for the stamp', () => {
    const h = at('33.2+'), lain = spot(at('33.1'))
    // pinned: he does not move, and the middle between his hands is at the sole's height on every frame, the hands shaking sideways under it
    let shook = 0
    for (let n = at('33.1'); n <= h; n++) {
      expect(spot(n), `frame ${n}`).toEqual(lain)
      expect(Math.abs(heroEvenLimb(n, 'hands')![2] - evenSole(n)[2]), `frame ${n}`).toBeLessThan(0.5)
      const p = heroEvenPoints(n)!, sole = evenSole(n)
      for (const v of [...heroEvenRim(n, 7)!, p.hands[0], p.hands[1], p.feet]) {
        if (Math.abs(v[0] - sole[0]) < 27 && Math.abs(v[1] - sole[1]) < 25) expect(v[2], `frame ${n}`).toBeLessThan(sole[2] + 0.5)
        expect(v[2], `frame ${n}`).toBeGreaterThan(-0.5)
      }
      if (Math.abs(heroEvenLimb(n, 'hands')![0] - heroEvenLimb(n - 1, 'hands')![0]) > 0.5) shook++
    }
    expect(shook).toBeGreaterThan(8)
    // the heave: his hands go up with the sole as far as his arms reach (over 85 pixels by the third frame), and the sole leaves them
    expect(heroEvenLimb(h + 1, 'hands')![2]).toBeGreaterThan(heroEvenLimb(h, 'hands')![2] + 20)
    expect(heroEvenLimb(h + 3, 'hands')![2]).toBeGreaterThan(85)
    expect(evenSole(h + 3)[2]).toBeGreaterThan(heroEvenLimb(h + 3, 'hands')![2])
    // while the sole is still within his arms' reach his hands are on it, across the floor as well as in height: on the frame after the beat at least
    let shoved = 0
    for (let n = h + 1; n <= h + 3 && evenSole(n)[2] <= 93.5; n++, shoved++) {
      const sole = evenSole(n), hands = heroEvenLimb(n, 'hands')!
      expect(Math.hypot(sole[0] - hands[0], sole[1] - hands[1]), `frame ${n}`).toBeLessThan(2)
      expect(Math.abs(sole[2] - hands[2]), `frame ${n}`).toBeLessThan(0.5)
    }
    expect(shoved).toBeGreaterThan(0)
    // and on the frames after, let go, they still point after it: nearer to it across the floor than where they held it
    expect(Math.hypot(evenSole(h + 3)[0] - heroEvenLimb(h + 3, 'hands')![0], evenSole(h + 3)[1] - heroEvenLimb(h + 3, 'hands')![1])).toBeLessThan(Math.hypot(evenSole(h + 3)[0] - evenSole(h)[0], evenSole(h + 3)[1] - evenSole(h)[1]) - 20)
    // on a knee by the ninth frame, on the floor, within 20 pixels of where the sole pinned him, low, and there to the stamp
    const knelt = at('33.2+') + 9, low = evenSole(h)
    expect(p3(heroEvenPoints(knelt)!.feet)[2]).toBeCloseTo(0, 6)
    expect(Math.hypot(spot(knelt)[0] - low[0], spot(knelt)[1] - low[1])).toBeLessThan(20)
    expect(p3(heroEvenPoints(knelt)!.head)[2]).toBeLessThan(95)
    for (let n = knelt; n <= at('33.4') - 6; n++) { const f = heroEvenAt(n)!.pose; expect([f.x, f.y], `frame ${n}`).toEqual([heroEvenAt(knelt)!.pose.x, heroEvenAt(knelt)!.pose.y]) }
    // 33.3: from the seventh frame after the beat both palms are out across, down the page of his middle, toward the plate: at the kit's full
    // reach for an open hand as they turn, drawn back to his chest, 37 pixels or nearer, a travel of 22 or more, and out at the kit's full reach
    // again as the ball leaves them
    const plate: P3 = [551.9, 812, 162.2]
    const across = (n: number): number => heroEvenLimb(n, 'hands')![1] - spot(n)[1]
    const turn = at('33.3') + 7, drawn = at('33.4') - 9, gone = at('33.4') - 6
    for (const n of [turn, gone]) for (const r of reachOf(heroEvenAt(n)!.pose)) { expect(r, `frame ${n}`).toBeGreaterThan(EVEN_OPEN_MOST - 0.05); expect(r, `frame ${n}`).toBeLessThanOrEqual(EVEN_OPEN_MOST + 1e-9) }
    expect(across(drawn)).toBeLessThanOrEqual(37)
    expect(across(turn) - across(drawn)).toBeGreaterThanOrEqual(22)
    expect(across(gone) - across(drawn)).toBeGreaterThanOrEqual(22)
    expect(across(drawn)).toBeLessThan(across(turn) - 15)
    // they are never nearer than at the draw-back's end, and from the turn to the frame the ball leaves each frame of the draw-back is nearer than the one before
    for (let n = turn; n <= at('33.4'); n++) expect(across(n), `frame ${n}`).toBeGreaterThan(33)
    for (let n = turn + 1; n <= drawn; n++) expect(across(n), `frame ${n}`).toBeLessThan(across(n - 1))
    // his palms hold nothing but the light: from the beat of 33.3 to the fourth frame after 33.4 neither open hand is further from its shoulder
    // than the kit's reach, and from the fifth frame after that beat no hose is drawn shorter than the kit's shortest
    const shortest = Math.min(...Object.values(POSES).filter((p) => p.arms >= 1).flatMap((p) => drawnArms(p).map((a) => a.hose)))
    for (let n = at('33.3'); n <= at('33.4') + 4; n++) {
      const pose = heroEvenAt(n)!.pose
      reachOf(pose).forEach((r, i) => { if (pose.grip[i]! < 0.5) expect(r, `frame ${n}`).toBeLessThanOrEqual(EVEN_OPEN_MOST + 1e-9) })
      if (n >= at('33.3') + 5) for (const a of drawnArms(pose)) expect(a.hose, `frame ${n}`).toBeGreaterThanOrEqual(shortest - 1e-6)
      // and the hose is half pulled or more on those frames, to the first frame of his hands closing, where it is pulled six tenths
      if (n >= at('33.3') + 5) expect(pose.taut ?? 0, `frame ${n}`).toBeGreaterThanOrEqual(0.5)
    }
    expect(heroEvenAt(at('33.4') + 4)!.pose.taut).toBeCloseTo(0.6, 9)
    expect(heroEvenLimb(at('33.3') + 7, 'hands')![0]).toBeGreaterThan(spot(at('33.3') + 7)[0])
    // the light between them grows from the beat to the frame the ball leaves and is gone three frames after
    const leaves = at('33.4') - 6
    expect(heroEvenGlow(at('33.3'))).toBe(0)
    for (let n = at('33.3') + 1; n <= leaves; n++) expect(heroEvenGlow(n), `frame ${n}`).toBeGreaterThan(heroEvenGlow(n - 1))
    expect(heroEvenGlow(leaves)).toBe(1)
    expect(heroEvenGlow(leaves + 3)).toBe(0)
    // the one blast: it leaves the place between his palms, crosses at 25 to 45 pixels a frame and is on the plate on 33.4; none on any other frame
    expect(heroEvenShots(leaves - 1)).toEqual([])
    expect(heroEvenShots(at('33.4') + 1)).toEqual([])
    const first = heroEvenShots(leaves)[0]!, hands = heroEvenLimb(leaves, 'hands')!
    expect(Math.hypot(first.x - hands[0], first.y - hands[1], first.z - hands[2])).toBeLessThan(1e-6)
    for (let n = leaves + 1; n <= at('33.4'); n++) {
      const a = heroEvenShots(n)[0]!, b = heroEvenShots(n - 1)[0]!, pace = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
      expect(heroEvenShots(n)).toHaveLength(1)
      expect(pace, `frame ${n}`).toBeGreaterThan(25)
      expect(pace, `frame ${n}`).toBeLessThan(45)
    }
    const landed = heroEvenShots(at('33.4'))[0]!
    expect([landed.x, landed.y, landed.z, landed.u]).toEqual([...plate, 1])
    expect(EVEN_CONTACTS.find((c) => c.at === '33.4')).toMatchObject({ kind: 'blast', frame: at('33.4'), x: plate[0], y: plate[1], z: plate[2] })
    // the stand-in hull is driven one foothold back by it, fastest on the frame after, and the stand-in foot stamps on 33.4+
    expect(evenStand(at('33.4'))).toEqual({ x: 660, y: 704 })
    expect(evenStand(at('33.4') + 1).x - 660).toBeCloseTo(20.9, 6)
    expect(evenStand(at('33.4+')).x).toBeCloseTo(700, 6)
    expect(evenSoleStandIn(at('33.4+') - 1)[2]).toBeGreaterThan(0)
    expect(evenSoleStandIn(at('33.4+'))).toEqual([484, 561, 0])
    // while he draws his palms back he rocks over his knees: from the eighth frame after 33.3 to the frame before the ball leaves, some point of
    // him moves four pixels or more on every frame
    for (let n = at('33.3') + 8; n < leaves; n++) {
      const a = heroEvenPoints(n)!, b = heroEvenPoints(n - 1)!, now = [a.middle, a.head, a.feet, a.hands[0], a.hands[1]].map(p3), was = [b.middle, b.head, b.feet, b.hands[0], b.hands[1]].map(p3)
      expect(Math.max(...now.map((v, i) => Math.hypot(v[0] - was[i]![0], v[1] - was[i]![1], v[2] - was[i]![2]))), `frame ${n}`).toBeGreaterThanOrEqual(4)
    }
    // the foot comes down where he knelt and he is out from under it: on the frame before the stamp and on the stamp no point of him is over the
    // sole's place (27 either way along the page, 25 across, and 8 to spare) unless it is lower than the sole
    for (const n of [at('33.4+') - 1, at('33.4+')]) {
      const sole = evenSole(n), q = heroEvenPoints(n)!
      for (const v of [q.middle, q.head, q.feet, q.hands[0], q.hands[1]].map(p3)) expect(Math.abs(v[0] - sole[0]) > 35 || Math.abs(v[1] - sole[1]) > 33 || v[2] < sole[2] - 5, `frame ${n}`).toBe(true)
    }
    // he is clear and all but still on the two frames before the stamp; on its own frame he is thrown at three times his pace of the frame
    // before or more, away from where the foot comes down, and he reels on shorter on every frame for three frames
    {
      const st = at('33.4+'), pace = (n: number): number => Math.hypot(spot(n)[0] - spot(n - 1)[0], spot(n)[1] - spot(n - 1)[1], spot(n)[2] - spot(n - 1)[2]), foot = evenSole(st)
      for (const n of [st - 2, st - 1]) expect(pace(n), `frame ${n}`).toBeLessThan(4)
      expect(pace(st)).toBeGreaterThan(3 * pace(st - 1))
      expect(pace(st)).toBeGreaterThan(25)
      const was = spot(st - 1), now = spot(st), off = [was[0] - foot[0], was[1] - foot[1]], went = [now[0] - was[0], now[1] - was[1]]
      expect((off[0]! * went[0]! + off[1]! * went[1]!) / (Math.hypot(off[0]!, off[1]!) * Math.hypot(went[0]!, went[1]!))).toBeGreaterThan(0.7)
      for (let n = st + 1; n <= st + 3; n++) expect(pace(n), `frame ${n}`).toBeLessThan(pace(n - 1))
      prints.push(`THE STAMP of 33.4+ (plan53 ${st}; no touch: the foot lands on the floor, he is the body thrown): the pace of his middle ${[-3, -2, -1, 0, 1, 2, 3].map((j) => `${st + j} ${pace(st + j).toFixed(1)}`).join(', ')}; on its own frame ${(pace(st) / pace(st - 1)).toFixed(1)} times the frame before\n`)
    }
    // 33.4+ he is on his feet (his point over a hundred pixels up), on the floor
    expect(p3(heroEvenPoints(at('33.4+'))!.head)[2]).toBeGreaterThan(100)
    expect(p3(heroEvenPoints(at('33.4+'))!.feet)[2]).toBeCloseTo(0, 6)
  })

  it('with the trial\'s switch on, the stamp of 33.4+ throws him over the crater of the third rocket: both shoes are off the floor from the frame after it to the frame before he lands, high over the hole and its rim, and he lands beyond it and is in his crouch on 34.1', () => {
    const st = at('33.4+'), l = at('34.1'), lands = st + 11
    const hole = [...evenFalls()].sort((a, b) => Math.hypot(a.x - 408, a.y - 674) - Math.hypot(b.x - 408, b.y - 674))[0]!
    expect(Math.hypot(hole.x - 408, hole.y - 674)).toBeLessThan(1)
    const shoes = (n: number): { far: number; up: number }[] => { const s = heroEvenAt(n, false, true)!.pose; return s.feet.map((f) => ({ far: Math.hypot(s.x + f[0] * SCALE - hole.x, s.y - hole.y), up: s.ground + f[1] * SCALE })) }
    // in the air: neither shoe on the floor, and a shoe within 85 of the hole's middle (the hole and the plates lifted round it) is over 22 up
    for (let n = st + 1; n < lands; n++) for (const f of shoes(n)) { expect(f.up, `frame ${n}`).toBeGreaterThan(15); if (f.far < 85) expect(f.up, `frame ${n}`).toBeGreaterThan(22) }
    // he rises to the sixth frame and falls from it
    const high = (n: number): number => p3(heroEvenPoints(n, true)!.middle)[2]
    for (let n = st + 1; n <= st + 5; n++) expect(high(n), `frame ${n}`).toBeGreaterThan(high(n - 1))
    for (let n = st + 7; n <= lands; n++) expect(high(n), `frame ${n}`).toBeLessThan(high(n - 1))
    // down beyond it: from the frame he lands to the beat both shoes are on the floor, 95 or more from the hole's middle, and he is where the crouch of 34.1 has him
    for (let n = lands; n <= l; n++) for (const f of shoes(n)) { expect(f.up, `frame ${n}`).toBe(0); expect(f.far, `frame ${n}`).toBeGreaterThan(95) }
    const coils = evenHull(st, 265, 96, 0)
    expect(Math.hypot(heroEvenAt(l, false, true)!.pose.x - coils[0], heroEvenAt(l, false, true)!.pose.y - coils[1])).toBeLessThan(1e-6)
    // the switch touches nothing else: on and off he is the same on every frame up to the stamp's and from the beat on
    for (let n = at('21.1'); n < at('35.1'); n++) if (n <= st || n >= l) expect(heroEvenAt(n, false, true), `frame ${n}`).toEqual(heroEvenAt(n))
    // off, he is not thrown: from the stamp to the beat his feet's place stays on the floor, and on every frame one of his shoes is lower than a thrown shoe ever is
    for (let n = st; n <= l; n++) { const s = heroEvenAt(n)!.pose; expect(s.ground, `frame ${n}`).toBe(0); expect(Math.min(...s.feet.map((f) => f[1] * SCALE)), `frame ${n}`).toBeLessThan(15) }
  })

  it('bar 34: the leap for the deck, the barrel on his chest in the air on 34.2+, three frames down onto the crest, the heave, the turn with the loose piece and its flight at the right glass', () => {
    const l = at('34.1'), c = at('34.2+'), chest = (n: number): P3 => p3(heroEvenPoints(n)!.chest), feet = (n: number): P3 => p3(heroEvenPoints(n)!.feet)
    // coiled on the floor on the beat; he runs on the floor and leaves it sixteen frames before the barrel; from there he rises on every frame
    // and is nearer across the floor to the place of the contact on every frame, fastest off the floor, and on his last frame before the
    // contact he is slower than on his first by a third or more
    const off = c - 16
    expect(feet(l)[2]).toBeCloseTo(0, 6)
    expect(spot(l)[2]).toBeLessThan(45)
    for (let n = l; n <= off; n++) { expect(heroEvenAt(n)!.pose.ground, `frame ${n}`).toBe(0); expect(feet(n)[2], `frame ${n}`).toBeLessThan(10) }
    expect(Math.hypot(spot(off)[0] - spot(l + 9)[0], spot(off)[1] - spot(l + 9)[1])).toBeGreaterThan(100)
    const short = (n: number): number => Math.hypot(spot(n)[0] - spot(c)[0], spot(n)[1] - spot(c)[1])
    for (let n = off + 1; n <= c; n++) { expect(feet(n)[2], `frame ${n}`).toBeGreaterThan(feet(n - 1)[2]); expect(short(n), `frame ${n}`).toBeLessThan(short(n - 1)) }
    // he leaves the floor outside the hull, 20 ahead of its middle and 220 to its left, and on every frame of his rise on which he is within 110
    // of its long line (over the flank and the rail) no point of him is lower than 170
    const stood = evenHull(at('33.4+'), 20, 220, 0), keel = (n: number): P3 => p3(evenHull(n, 0, 0, 0))
    expect(Math.hypot(heroEvenAt(off)!.pose.x - stood[0], heroEvenAt(off)!.pose.y - stood[1])).toBeLessThan(1e-6)
    expect(Math.abs(feet(off)[1] - keel(off)[1])).toBeGreaterThan(200)
    for (let n = off + 1; n <= c; n++) {
      const q = heroEvenPoints(n)!, all = [q.middle, q.head, q.feet, q.hands[0], q.hands[1], q.chest].map(p3)
      if (Math.abs(feet(n)[1] - keel(n)[1]) < 110) expect(Math.min(...all.map((v) => v[2])), `frame ${n}`).toBeGreaterThan(170)
    }
    const step = (n: number): number => { const a = spot(n), b = spot(n - 1); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    expect(step(off + 2)).toBeGreaterThan(28)
    expect(step(c)).toBeLessThan(21)
    expect(step(c)).toBeLessThan(step(off + 2) * 0.67)
    // the stand-in barrel: leaned a little three frames before the contact, falling at one pace from the frame before the contact, stopped dead three frames after it
    expect(evenBarrelStandIn(l - 1)).toBeNull()
    expect(evenBarrelStandIn(at('34.3') + 1)).toBeNull()
    // (its lift is taken over the hull's own deck, so that a hull that stands a hair off the level does not change it)
    const lifted = (n: number): number => {
      const b = evenBarrelStandIn(n)!, o = evenHull(n, 0, 0, 0), u = evenHull(n, 0, 0, 1), up = [u[0] - o[0], u[1] - o[1], u[2] - o[2]], d = [b.mouth[0] - b.pivot[0], b.mouth[1] - b.pivot[1], b.mouth[2] - b.pivot[2]]
      const rise = (d[0]! * up[0]! + d[1]! * up[1]! + d[2]! * up[2]!) / Math.hypot(up[0]!, up[1]!, up[2]!), flat = Math.sqrt(Math.max(0, d[0]! ** 2 + d[1]! ** 2 + d[2]! ** 2 - rise * rise))
      return (Math.atan2(rise, flat) * 180) / Math.PI
    }
    expect(lifted(c - 3)).toBeCloseTo(82.6, 6)
    const falls = [c - 2, c - 1, c, c + 1, c + 2, c + 3].map((n) => lifted(n - 1) - lifted(n))
    expect(falls[2]).toBeGreaterThan(12)
    for (const f of falls.slice(2)) expect(Math.abs(f - falls[2]!)).toBeLessThan(0.2)
    expect(lifted(c + 3)).toBeGreaterThan(15)
    expect(lifted(c + 3)).toBeLessThan(22)
    // stopped, it stays at that lift to 34.3; the hull under it may rock once in the twelve frames after the stop, by under two and a half degrees
    for (let n = c + 4; n <= at('34.3'); n++) expect(Math.abs(lifted(n) - lifted(c + 3)), `frame ${n}`).toBeLessThan(n <= c + 15 ? 2.5 : 0.3)
    // measured against the hull's own long line it does not move at all after the stop, whatever the hull does under it
    const over = (n: number): number => {
      const b = evenBarrelStandIn(n)!, o = evenHull(n, 0, 0, 0), x = evenHull(n, 100, 0, 0), u = [b.mouth[0] - b.pivot[0], b.mouth[1] - b.pivot[1], b.mouth[2] - b.pivot[2]], w = [x[0] - o[0], x[1] - o[1], x[2] - o[2]]
      return (Math.acos((u[0]! * w[0]! + u[1]! * w[1]! + u[2]! * w[2]!) / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI
    }
    for (let n = c + 4; n <= at('34.3'); n++) expect(Math.abs(over(n) - over(c + 3)), `frame ${n}`).toBeLessThan(0.05)
    expect(typeof EVEN_OWN_BARREL).toBe('boolean')
    expect(evenBarrel(c)).not.toBeNull()
    // THE STRIKE: his chest is on the barrel's underside on the frame of contact and on the two after; the numbers of the strike test hold
    const rows = strikeRows({ contact: c, body: (n) => [chest(n)], striker: (n) => p3(evenBarrelOn(n)) }), v = strikeVerdict(rows)
    expect(rows[3]!.gap).toBeLessThan(1e-6)
    expect(v).toMatchObject({ contact: true, hard: true, away: true, holds: true })
    for (const n of [c + 1, c + 2]) { const a = chest(n), b = evenBarrelOn(n); expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `frame ${n}`).toBeLessThan(1e-6) }
    prints.push(strikePrint(`THE BARREL of 34.2+: he is the struck body (his chest); the striking point is the place of the barrel's underside that rides his chest (${EVEN_OWN_BARREL ? "the machine's own function" : "a STAND-IN set to its keeper's figures"})`, 'plan53', rows))
    // three frames after contact both shoes are on the crest: his pose stands on the hull's place of it, his shoes 112 and 169 ahead of the hull's
    // middle, both on the crest's length (100 to 175), and he does not leave it until the loose piece is through the glass
    for (let n = c + 3; n <= at('34.4') + 4; n++) {
      const seat = evenHull(n, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2]), s = heroEvenAt(n)!.pose
      expect([s.x, s.y, s.ground], `frame ${n}`).toEqual([seat[0], seat[1], seat[2]])
    }
    const braced = heroEvenAt(c + 3)!.pose, mid = evenHull(c + 3, 0, 0, 0)
    const ahead = braced.feet.map((f) => mid[0] - (braced.x + f[0] * SCALE)).sort((a, b) => a - b)
    expect(ahead[0]).toBeGreaterThan(100 + 8)
    expect(ahead[1]).toBeLessThan(175 - 4)
    // with the stand-in barrel his chest is then within three pixels of the underside's place (62 over his shoes, over 130 ahead of the hull's middle)
    if (!EVEN_OWN_BARREL) { const a = chest(c + 3), b = evenBarrelOn(c + 3); expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeLessThan(3); expect(mid[0] - a[0]).toBeCloseTo(130, 0) }
    // THE LOOSE PIECE: none up to the frame of the tear; from the frame after it is at his hands, and goes round him once before 34.3+
    const tear = at('34.3'), goes = at('34.3+')
    expect(evenCannon(tear)).toBeNull()
    expect(evenCannon(l)).toBeNull()
    expect(evenCannon(at('35.1'))).toBeNull()
    const seat = evenHull(tear + 1, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2])
    for (let n = tear + 1; n <= goes; n++) {
      const p = evenCannon(n)!
      expect(Math.hypot(p.x - seat[0], p.y - seat[1]), `frame ${n}`).toBeCloseTo(36, 6)
      expect(p.z - seat[2]).toBeCloseTo(91.5, 6)
      expect(p.lit, `frame ${n}`).toBe(n === tear + 1 ? 1 : n === tear + 2 ? 0.5 : 0)
      expect(p.turn).toBeGreaterThanOrEqual(evenCannon(Math.max(tear + 1, n - 1))!.turn)
    }
    expect(evenCannon(tear + 1)!.turn).toBeCloseTo(Math.PI, 6)
    expect(evenCannon(goes)!.turn).toBeCloseTo(3 * Math.PI, 6)
    // his hands are on it while he faces page right at the start and the end of the turn
    for (const n of [tear + 2, goes - 1]) { const p = evenCannon(n)!, g = heroEvenLimb(n, 'hands')!; expect(Math.abs(p.x - g[0]), `frame ${n}`).toBeLessThan(8); expect(Math.abs(p.z - g[2])).toBeLessThan(3) }
    // from 34.3+ it flies on one line to the right at three times the pace it had in the turn, end over end, and its middle is at the right glass
    // (1592,550) on the frame after 34.4, the first on which the room shows the pane broken, under the pane's top, and on no frame before
    const pace = (n: number): number => { const a = evenCannon(n)!, b = evenCannon(n - 1)!; return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) }
    const turning = pace(goes - 2)
    for (let n = goes + 1; n < at('35.1'); n++) {
      expect(pace(n) / turning, `frame ${n}`).toBeGreaterThan(2.9)
      expect(pace(n) / turning, `frame ${n}`).toBeLessThan(3.2)
      expect(evenCannon(n)!.x).toBeGreaterThan(evenCannon(n - 1)!.x)
      expect(evenCannon(n)!.tip).toBeGreaterThan(evenCannon(n - 1)!.tip)
    }
    let through = 0
    for (let n = goes; n < at('35.1'); n++) if (evenCannon(n)!.x < 1592) through = n + 1
    const breaks = at('34.4') + 1, on = evenCannon(breaks)!
    expect(EVEN_GLASS).toEqual({ page: [1592, 550], up: on.z, frame: breaks })
    expect(on.z).toBeLessThan(151)
    expect(on.z).toBeGreaterThan(40)
    expect(Math.hypot(on.x - 1592, on.y - 550)).toBeLessThan(1e-6)
    expect(evenCannon(breaks - 1)!.x).toBeLessThan(1592 - 50)
    expect(evenCannon(breaks + 1)!.x).toBeGreaterThan(1592 + 50)
    expect(through).toBeGreaterThanOrEqual(breaks)
    expect(through).toBeLessThanOrEqual(breaks + 1)
    // then he hops back off the crest: in the air over the deck, down on it seventeen frames after 34.4, 88 ahead of the hull's middle and 126 up (the top of the clear lid over the deck's plate),
    // and on it to the bar line of 35, still moving on his last frame
    const deck = (n: number): P3 => p3(evenHull(n, 88, 0, 126))
    expect(heroEvenAt(at('34.4') + 11)!.pose.hip[1] * SCALE + heroEvenAt(at('34.4') + 11)!.pose.ground).toBeGreaterThan(deck(at('34.4') + 11)[2] + 80)
    for (let n = at('34.4') + 17; n < at('35.1'); n++) { const s = heroEvenAt(n)!.pose, d = deck(n); expect(Math.hypot(s.x - d[0], s.y - d[1], s.ground - d[2]), `frame ${n}`).toBeLessThan(1e-6) }
    if (!EVEN_OWN_HULL) expect(deck(at('35.1'))).toEqual([612, 704, 126])
    // on the deck he keeps to the strip between the letters on the plate (they end 50 ahead of the hull's middle) and the helm's rear wall (100
    // ahead). By the hull's own measures, on every frame from the landing to the bar line: each shoe's toe is 55 or more ahead and its heel under
    // 99 (the shoe by the rig's own length); each hand is 62 or more ahead and under 88; his middle, his chest and his head are under 99 ahead.
    // And coming down, from the top of the hop on, no heel is 99 ahead or more
    const fore = (n: number, x: number): number => 88 + deck(n)[0] - x
    const toe = (STAND.shoe[0] * 1.18 + 2) * SCALE, heel = (STAND.shoe[0] * 0.72 - 2) * SCALE
    const shoes = (n: number): [number, number][] => { const s = heroEvenAt(n)!.pose; return [0, 1].map((i) => { const x = s.x + s.feet[i]![0] * SCALE, d = s.toes[i]! >= 0 ? 1 : -1; return [fore(n, x + d * toe), fore(n, x - d * heel)] as [number, number] }) }
    for (let n = at('34.4') + 11; n < at('34.4') + 17; n++) for (const [, back] of shoes(n)) expect(back, `frame ${n}`).toBeLessThan(99)
    for (let n = at('34.4') + 17; n < at('35.1'); n++) {
      const q = heroEvenPoints(n)!
      for (const [front, back] of shoes(n)) { expect(front, `frame ${n}`).toBeGreaterThanOrEqual(55); expect(back, `frame ${n}`).toBeLessThan(99) }
      for (const h of q.hands) { expect(fore(n, p3(h)[0]), `frame ${n}`).toBeGreaterThanOrEqual(62); expect(fore(n, p3(h)[0]), `frame ${n}`).toBeLessThan(88) }
      for (const v of [q.middle, q.chest, q.head]) expect(fore(n, p3(v)[0]), `frame ${n}`).toBeLessThan(99)
    }
    // where the machine's own kit gives the lid, on every frame from the landing on: his seat is on the lid's top to within 1, and under the toe
    // and the heel of each shoe there is lid, and no letter of the plate
    for (let n = at('34.4') + 17; n < at('35.1'); n++) {
      const s = heroEvenAt(n)!.pose, lid = evenLidOn(n, s.x, s.y)
      if (lid === null) { expect(EVEN_OWN_HULL && evenLidOn(n, s.x + 20, s.y) !== null, `frame ${n}`).toBe(false); continue }
      expect(Math.abs(s.ground - lid.high), `frame ${n}`).toBeLessThan(1)
      // (his soles lie along the lid's slope: the tip of each toe and the end of each heel is within 1.5 of the lid's top under it)
      for (let i = 0; i < 2; i++) {
        const x = s.x + s.feet[i]![0] * SCALE, d = s.toes[i]! >= 0 ? 1 : -1, tilt = Math.sin(s.pitch[i]!)
        for (const [e, high] of [[x + d * toe, s.ground - tilt * toe], [x - d * heel, s.ground + tilt * heel]] as const) {
          const under = evenLidOn(n, e, s.y)
          expect(under, `frame ${n}`).not.toBeNull(); expect(under!.word, `frame ${n}`).toBe(false); expect(Math.abs(high - under!.high), `frame ${n}`).toBeLessThan(1.5)
        }
      }
    }
    expect(spot(at('35.1') - 1)).not.toEqual(spot(at('35.1') - 2))
    prints.push(`HIS PLACE ON THE LAST FRAME OF BAR 34 (plan53 scene frame ${at('35.1') - 1}): his shoes' place ${feet(at('35.1') - 1).map((x) => x.toFixed(0)).join(' by ')} up, his middle ${spot(at('35.1') - 1).map((x) => x.toFixed(0)).join(' by ')} up; the loose piece is through the glass on frame ${through}`)
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, prints.join('\n\n') + '\n')
  })
})
