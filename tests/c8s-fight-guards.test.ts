// The guards of the four test files of the old choreography (c8s-fight-seats, -bolt, -end, -leg), carried over to the fight on the track
// (the Builder's word of December 1, 10:30 PM MT). Each test says which old guard it carries and where it is less than the old one.
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { BLASTS, FIGHT, bossAt, fightCarryAt, fightContacts, fightFxAt, fightLiftAt, fightPlaceAt, fightPoseAt, fightSpanIn } from '../src/boss/fight/choreo'
import { CUES, SCORE, cueFrames, frameAt } from '../src/boss/fight/score'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { hullPointAt } from '../src/boss/film/top'
import { BUTTON } from '../src/boss/finish/line'
import { BLOWS } from '../src/cursor/film/blows'

type V = [number, number, number]
// The boss's own boxes, px: forward from, to; half width; up from, to (the boss helper's measure of the model at rest; the same table the old seats test held).
const BOXES: Record<string, [number, number, number, number, number]> = {
  shield: [150, 197, 70, 91, 141], helm: [57, 151, 47, 134, 237], coil: [-50, 42, 27, 131, 186], breech: [-165, -50, 30, 131, 189], hull: [-113, 113, 49, 91, 131]
}
// How far a point given in the body's own px (forward, left, up) is from the nearest box: 0 inside one.
const gap = (q: V): number => Math.min(...Object.values(BOXES).map(([f0, f1, half, z0, z1]) => Math.hypot(Math.max(f0 - q[0], 0, q[0] - f1), Math.max(Math.abs(q[1]) - half, 0), Math.max(z0 - q[2], 0, q[2] - z1))))
// The planned body: at rest on the cue sheet's place, its nose toward him (west when he is west of it).
const cueBefore = (f: number): number => { let i = 0; CUES.forEach((c, n) => { if (SCORE.base + cueFrames(c) <= f) i = n }); return i }
const planned = (f: number, p: V): V => { const c = CUES[cueBefore(f)]!, h = c.arrow[0] <= c.boss[0] ? Math.PI : 0, at = bossAt(f), dx = p[0] - at.x, dy = p[1] - at.y; return [dx * Math.cos(h) + dy * Math.sin(h), dx * Math.sin(h) - dy * Math.cos(h), p[2]] }
// The body as the boss draws it on a frame (lean, stagger, guard and all): the point in its own px, by its three axes.
const det = (a: V, b: V, c: V): number => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])
const drawn = (f: number, p: V): V => {
  const o = hullPointAt(f, 0, 0, 0), ax = ([[100, 0, 0], [0, 100, 0], [0, 0, 100]] as const).map(([a, b, c]) => { const q = hullPointAt(f, a, b, c); return [q[0] - o[0], q[1] - o[1], q[2] - o[2]] as V })
  const d: V = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], col = (a: V, b: V, c: V): number => det([a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]]), m = col(ax[0]!, ax[1]!, ax[2]!)
  return [col(d, ax[1]!, ax[2]!) / m * 100, col(ax[0]!, d, ax[2]!) / m * 100, col(ax[0]!, ax[1]!, d) / m * 100]
}
// The boss helper's answers to the calls of the cue sheet are in the tree (they come with the join; on the fight's own branch the boss is still the boss of the old round two).
const ANSWERS = existsSync(fileURLToPath(new URL('../src/boss/film/answers.ts', import.meta.url)))

const feet = (f: number): V[] => { const p = fightPoseAt(f)!, k = p.scale ?? 1, up = fightLiftAt(f); return p.feet.map((t, i) => [p.x + t[0] * k, p.y, t[1] * k + p.ground - up[i]!] as V) }
const stood = (f: number): [number, number] => { const p = fightPoseAt(f)!; return [p.x, p.y] }
const limbs = (f: number): number[] => { const p = fightPoseAt(f)!; return [p.x, p.y, p.ground, ...p.hip, ...p.hands.flat(), ...p.feet.flat()] }
const moved = (a: number, b: number): number => { const u = limbs(a), v = limbs(b); return Math.max(...u.map((x, i) => Math.abs(x - v[i]!))) }

describe('the guards of c8s-fight-seats, on the fight of the track', () => {
  // Old guard 2 (the lists say the places the poses give), as strict: the row is the rounded place, the direction to 0.01, the kind.
  it('every row of the blows is the rounded place of the fist, the shoe or the ball on its frame, with the direction the poses give', () => {
    const made = fightContacts().filter((c) => c.kind !== 'parry')
    expect(BLOWS.length).toBe(made.length)
    made.forEach((c, n) => {
      const b = BLOWS[n]!
      expect([b.frame, b.x, b.y, b.z], `row ${n}`).toEqual([c.frame, Math.round(c.x), Math.round(c.y), Math.round(c.z)])
      expect(Math.hypot(b.from[0] - c.from[0], b.from[1] - c.from[1]), `row ${n}`).toBeLessThan(0.01)
      expect(b.kind).toBe(c.kind)
    })
  })

  // Old guards 1, 3 and 4 (the copy of the boss's place, every seat, every blow on its seat) were measures of the BOSS AS DRAWN. The fight on the track is written
  // first and the boss is drawn to it, so on the fight's own branch there is no drawn boss to measure. Two tests carry them:
  // this one, on the fight's side alone, against the body at rest on the cue sheet's place (looser than the old: 26 px for 14, and a plan for a drawing);
  it('every blow of a fist, a shoe or a ball is at the planned body: within 26 px of one of the boss\'s boxes at rest on the cue sheet\'s place, but for the seven named', () => {
    // Named, with why: the body is not at rest there, or the blow is on a part that has no box.
    const NAMED: Record<number, string> = {
      9097: 'the knee folds a foreleg (legs have no box); the boss helper\'s measured point',
      9125: 'the lying helm, the boss helper\'s measured point', 9132: 'the lying helm, measured', 9139: 'the lying helm, measured',
      9354: 'the jab is stopped by a raised foreleg (legs have no box)',
      10411: 'the charge: the helm is down and the body at speed, he takes it low on both hands',
      11554: 'the boss is on its chin, hind end up: he strikes the hind end'
    }
    const off: string[] = []
    for (const b of BLOWS) { const g = gap(planned(b.frame, [b.x, b.y, b.z])); if (g > 26 && !NAMED[b.frame]) off.push(`${b.frame} ${b.kind}: ${g.toFixed(0)} px from the planned body`) }
    expect(off).toEqual([])
    expect(Object.keys(NAMED).length).toBe(7)
    for (const f of Object.keys(NAMED)) expect(BLOWS.some((b) => b.frame === Number(f)), `named ${f}`).toBe(true)
  })
  // and this one, as strict as the old (14 px, the body as drawn on that frame), which runs where the boss helper's answers are in the tree. `OWED` is the
  // list of blows the boss has not been drawn to yet; it may only get shorter, and a blow that is not on it must be on the drawn body.
  it.skipIf(!ANSWERS)('in the join: every blow that is not owed lands within 14 px of the boss\'s boxes as the boss is drawn on that frame', () => {
    const OWED = new Set([...['44.1', '44.2', '44.2e', '44.2+', '44.2a', '44.3', '46.1', '46.2', '46.3', '47.1', '47.2+', '47.4', '48.1', '48.3', '52.3', '55.3', '63.4', '65.1', '65.3'].map((bar) => frameAt(bar)), ...BLOWS.filter((b) => b.kind === 'blast').map((b) => b.frame)])
    const off: string[] = []
    for (const b of BLOWS) { if (OWED.has(b.frame)) continue; const g = gap(drawn(b.frame, [b.x, b.y, b.z])); if (g > 14) off.push(`${b.frame} ${b.kind}: ${g.toFixed(0)} px off the drawn body`) }
    expect(off).toEqual([])
    // What is not owed today: the straight right alone of the first phrase (the boss helper, December 2, 09:40Z: the sheet critic took at draft only the
    // plate's rock on 43.3, so the flurry of four and the spin kick are owed again; a bar comes off the list as its answer is taken).
    expect(BLOWS.length - OWED.size).toBeGreaterThanOrEqual(1)
  })

  // Old guard 5 (the held contact), as strict: the whole figure, to 0.01 px. One named: he trembles under the charge he holds (10411), by 0.05 at most.
  it('a heavy punch or kick is held at the contact: nothing of him moves on the next frame, nor on the one after if its force is 0.75 or more (two named: he presses in behind the fist of 43.3 and behind the knee of 44.1); and the limb came in fast', () => {
    const heavy = BLOWS.filter((b) => b.kind !== 'blast' && b.force >= 0.6)
    expect(heavy.length).toBeGreaterThanOrEqual(10)
    for (const b of heavy) {
      const still = b.frame === frameAt('55.3') ? 0.05 : 0.01
      // One more named, the straight right of 43.3 (the sheet critic on sheet 1g, December 2: "9039 and 9040 are one picture", asked unlike): the fist that
      // landed keeps its place on him to 0.01 px while he presses in behind it and goes on with the boss's plate as it gives, 16 px a frame at most.
      if (b.frame === frameAt('43.3')) {
        // (The Builder, 3:08 AM MT: he stays on the plate while it tips away: five frames after the contact; the critic on strip 1k: the plate goes 30 px or
        // more at 960 and he goes with it. 24 px a frame at most.)
        for (const k of [1, 2, 3, 4, 5]) {
          const p = fightPoseAt(b.frame)!, q = fightPoseAt(b.frame + k)!
          expect(Math.max(...p.hands[1].map((v, i) => Math.abs(v - q.hands[1][i]!))), `fist held ${b.frame + k}`).toBeLessThan(0.01)
          expect(moved(b.frame + k - 1, b.frame + k), `unlike ${b.frame + k}`).toBeGreaterThanOrEqual(5)
          expect(moved(b.frame + k - 1, b.frame + k), `pressed ${b.frame + k}`).toBeLessThanOrEqual(24)
          expect(q.x, `on with the plate ${b.frame + k}`).toBeGreaterThan(fightPoseAt(b.frame + k - 1)!.x)
        }
        expect(moved(b.frame - 2, b.frame), `strike ${b.frame}`).toBeGreaterThan(12)
        continue
      }
      // And the knee of 44.1 (my own reading of strip 2b, December 2: 9097, 9098 and 9099 were one picture): the shoe of the leg that landed keeps its
      // place on him while his weight comes down behind the knee and he rides the joint as it gives.
      if (b.frame === frameAt('44.1')) {
        for (const k of [1, 2]) {
          const p = fightPoseAt(b.frame)!, q = fightPoseAt(b.frame + k)!
          expect(q.feet[1], `shoe held ${b.frame + k}`).toEqual(p.feet[1])
          expect(moved(b.frame + k - 1, b.frame + k), `unlike ${b.frame + k}`).toBeGreaterThanOrEqual(4)
          expect(moved(b.frame + k - 1, b.frame + k), `pressed ${b.frame + k}`).toBeLessThanOrEqual(16)
          expect(q.x, `on with the joint ${b.frame + k}`).toBeGreaterThan(fightPoseAt(b.frame + k - 1)!.x)
        }
        expect(moved(b.frame - 2, b.frame), `strike ${b.frame}`).toBeGreaterThan(12)
        continue
      }
      expect(moved(b.frame, b.frame + 1), `held ${b.frame}`).toBeLessThan(still)
      if (b.force >= 0.75) expect(moved(b.frame, b.frame + 2), `held ${b.frame}`).toBeLessThan(still)
      expect(moved(b.frame - 2, b.frame), `strike ${b.frame}`).toBeGreaterThan(12)
    }
  })

  // Old guard 6 (the blasts and the flashes). The flash of a fist or a shoe is now told BEHIND the limb (tests/c8s-fight-fx), so it is within 12 px of the row and not on it.
  it('the blasts fly from his palm to the boss and are marked as hit on the frame they land; every blow has its flash on its frame and none before', () => {
    expect(BLASTS.map((b) => b.land)).toEqual(BLOWS.filter((b) => b.kind === 'blast').map((b) => b.frame))
    for (const b of BLASTS) {
      const first = fightFxAt(b.leave).blasts.at(-1)!, he = fightPoseAt(b.leave)!
      expect(first.hit).toBeUndefined()
      expect(Math.hypot(first.to[0] - he.x, first.to[1] - he.y), `leaves ${b.leave}`).toBeLessThan(160)
      expect(fightFxAt(b.land).blasts.find((x) => x.hit && Math.hypot(x.to[0] - b.to[0], x.to[1] - b.to[1], x.to[2] - b.to[2]) < 0.01), `blast ${b.land}`).toBeDefined()
      expect(fightFxAt(b.leave - 1).blasts.some((x) => x.age === -1)).toBe(false)
    }
    for (const b of BLOWS) {
      const z = b.z + (b.kind === 'blast' ? 0 : fightCarryAt(b.frame))
      const near = (h: { x: number; y: number; z: number }): boolean => Math.abs(h.x - b.x) <= 12 && Math.abs(h.y - b.y) <= 1 && Math.abs(h.z - z) <= 12
      expect(fightFxAt(b.frame).hits.some((h) => h.age === 0 && near(h)), `flash ${b.frame}`).toBe(true)
      expect(fightFxAt(b.frame - 1).hits.some((h) => h.age < 1 && near(h)), `early ${b.frame}`).toBe(false)
    }
  })

  // Old guard 7 asked for after-images in the dash. They are FORBIDDEN now (the critic's list; the Builder's ruling of December 1): the guard is turned round.
  it('no after-image is drawn on any frame of the fight', () => {
    let n = 0
    for (let f = FIGHT.from; f < FIGHT.until; f++) n += fightFxAt(f).ghosts.length
    expect(n).toBe(0)
  })
})

describe('the guards of c8s-fight-bolt, on the second beam (63.1)', () => {
  const under = frameAt('63.1')
  // The boss helper's numbers for beam 2 (STATED, December 1): its line 135 px up where he is, its glow down to 93.
  const GLOW = 93
  it('he runs upright into its way and is down before it burns: 100 px tall or more eight frames before, flat from three frames before', () => {
    expect(fightSpanIn(under - 8)!.high).toBeGreaterThan(100)
    expect(fightSpanIn(under - 3)!.high).toBeLessThanOrEqual(70)
  })
  it('while it is over him nothing of him is above 70 px, and the lower edge of its glow is 25 px or more over his highest point', () => {
    for (let f = under - 3; f <= under + 10; f++) {
      expect(fightSpanIn(f)!.high, `frame ${f}`).toBeLessThanOrEqual(70)
      expect(GLOW - fightSpanIn(f)!.high, `frame ${f}`).toBeGreaterThanOrEqual(25)
    }
  })
  it('he comes up as its tail passes him, over four frames or more: no frame of the rise lifts his top by more than 25 px', () => {
    for (let f = under + 10; f < under + 16; f++) expect(Math.abs(fightSpanIn(f + 1)!.high - fightSpanIn(f)!.high), `frame ${f}`).toBeLessThanOrEqual(25)
    expect(fightSpanIn(under + 13)!.high).toBeGreaterThan(85)
    expect(fightSpanIn(under + 14)!.high).toBeGreaterThan(100)
  })
})

describe('the guards of c8s-fight-end, on the end of the fight on the track', () => {
  const FALL = frameAt('69.3'), LEAP = frameAt('70.3'), LAND = frameAt('71.1'), STANCE = frameAt('79.1')
  // Old guard 2 (still to ARMS, place and each foot). By the Builder's ruling "(Z)" he moves once more, at 79.1 (off both feet into the wide stance): named.
  // Two steps are named as well (December 2, 06:30Z), see below. Two short shifts of his weight are named too, each under 2 px a frame (the old file's own bound for a step): the 16 frames in which the landing settles, and the 22 in which he gathers before the drop.
  it('once he has landed his feet do not move, but for two shifts of his weight under 2 px a frame and the drop into the stance of 79.1; from the stance to ARMS neither foot moves at all', () => {
    const step = (f: number): number => { const a = feet(f), b = feet(f + 1); return Math.max(...a.map((t, i) => Math.hypot(t[0] - b[i]![0], t[1] - b[i]![1], t[2] - b[i]![2]))) }
    for (let f = LAND; f < LAND + 16; f++) expect(step(f), `settling ${f}`).toBeLessThan(2)
    // By the Builder's word of December 2 ("the picture answers the hits" of the track under film bars 70 and 71) he sets each shoe down on a hit: 71.2 the
    // rear shoe, 71.2+ the fore shoe. Named: in the nine frames before its hit that ONE shoe moves, off the floor for the whole of its way and under 6 px a
    // frame; the other shoe does not move at all, and outside those frames neither does.
    const moved = (f: number, i: number): number => { const a = feet(f)[i]!, b = feet(f + 1)[i]!; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    const STEPS = [[frameAt('71.2'), 0], [frameAt('71.2+'), 1]] as const
    for (let f = LAND + 16; f < STANCE - 30; f++) for (const i of [0, 1]) {
      const s = STEPS.find(([hit, n]) => n === i && f >= hit - 9 && f < hit)
      if (!s) { expect(moved(f, i), `foot ${i} at ${f}`).toBeLessThan(0.01); continue }
      expect(moved(f, i), `the step of foot ${i} at ${f}`).toBeLessThan(6)
      if (f > s[0] - 9) expect(feet(f)[i]![2], `foot ${i} slides at ${f}`).toBeGreaterThan(0.2)
    }
    for (let f = STANCE - 30; f < STANCE - 8; f++) expect(step(f), `gathering ${f}`).toBeLessThan(2)
    for (let f = STANCE + 2; f < FIGHT.until - 1; f++) expect(step(f), `foot ${f}`).toBeLessThan(0.01)
    for (let f = LAND + 12; f < FIGHT.until - 1; f++) { const a = stood(f), b = stood(f + 1); expect(Math.hypot(a[0] - b[0], a[1] - b[1]), `place ${f}`).toBeLessThan(0.01) }
  })
  // Old guard 3 (a drawn move, not a glide). Stricter: there is no skid at all now.
  it('he gets to the mark by a drawn move, not a glide: from the boss\'s fall to ARMS his feet travel only while he is in the air, and the one leap is off the floor 24 frames or more', () => {
    for (let f = FALL; f < FIGHT.until - 1; f++) {
      const a = stood(f), b = stood(f + 1)
      const down = feet(f).every((t) => t[2] < 3) && feet(f + 1).every((t) => t[2] < 3)
      if (down) expect(Math.hypot(a[0] - b[0], a[1] - b[1]), `he slides at ${f}`).toBeLessThanOrEqual(2)
    }
    let air = 0
    for (let f = LEAP; f <= LAND; f++) if (feet(f).every((t) => t[2] > 12)) air++
    expect(air).toBeGreaterThanOrEqual(24)
  })
  // Old guard 4. The lines of the fallen boss's legs, blades and hull (40 px) cannot be carried on this branch: the boss is not drawn falling on the track's
  // frames yet. What is held is his distance from the place the cue sheet gives the fallen boss, by the old number, and the craters.
  it('his way clears the fallen boss: the Submit button\'s box on it by its half diagonal and 117 px more, from the place the cue sheet gives the boss; and he comes down on no crater', () => {
    for (let f = FALL; f < FIGHT.until; f++) {
      const p = stood(f), at = bossAt(f)
      expect(Math.hypot(p[0] - at.x, p[1] - at.y), `button ${f}`).toBeGreaterThan(Math.hypot(BUTTON[0], BUTTON[1]) / 2 + 17 + 100)
      if (feet(f).every((t) => t[2] < 3)) for (const k of FILM_BREAKS) if (k.thing === 'crater' && k.frame <= f) expect(Math.hypot(k.x - p[0], k.y - p[1]), `crater ${k.arena} at ${f}`).toBeGreaterThan(k.r + 5)
    }
  })
  // Old guard 5, as strict while the stump is whole. From its first crack (55.4) he is pressed back on it and gives a hand at each crack: 30 px then, to the frame it goes.
  it('no foot is planted within 40 px of the stump of pillar.4 at (1384, 352) while it is whole, nor within 30 px while it cracks', () => {
    const near: string[] = []
    const cracks = frameAt('55.4'), goes = frameAt('56.1')
    for (let f = FIGHT.from; f < goes - 1; f++) for (const t of feet(f)) {
      const d = Math.hypot(t[0] - 1384, t[1] - 352)
      if (t[2] < 30 && d < (f < cracks ? 40 : 30)) near.push(`${f}: ${d.toFixed(0)} px, ${t[2].toFixed(0)} up`)
    }
    expect(near).toEqual([])
  })
})

describe('the guards of c8s-fight-leg, on the strikes he escapes', () => {
  // The old file held the spring off the leg that spears the floor: his step on the leg's hip as the boss drew it, and the point landing where he had been
  // two to four frames before. That move is not in the fight on the track (43.4 is a jump over the spear), and no strike of the boss is drawn on the track's
  // frames yet, so the boss's half (where the point lands) cannot be carried here. His half is: he is not there.
  it('on the cue of each strike he escapes he has left the place: 60 px or more off the floor, or 60 px or more from where he was eight frames before; the rockets he outruns', () => {
    const dodged = CUES.filter((c) => c.strike && c.taken === 'DODGE')
    expect(dodged.length).toBeGreaterThanOrEqual(5)
    for (const c of dodged) {
      const f = SCORE.base + cueFrames(c)
      if (c.strike === 'rockets') {
        // A volley of a bar: they come down behind him as he runs. 200 px or more in the two beats after they leave.
        const a = fightPlaceAt(f)!, b = fightPlaceAt(f + 57)!
        expect(Math.hypot(a[0] - b[0], a[1] - b[1]), `${c.at} rockets`).toBeGreaterThanOrEqual(200)
        continue
      }
      const a = fightPlaceAt(f - 8)!, b = fightPlaceAt(f)!
      const gone = fightSpanIn(f)!.low >= 60 || Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) >= 60
      expect(gone, `${c.at} ${c.strike}`).toBe(true)
    }
  })
})
