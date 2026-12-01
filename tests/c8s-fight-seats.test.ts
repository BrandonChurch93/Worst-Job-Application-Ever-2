import { describe, expect, it } from 'vitest'
import { BLASTS, TOE_STAR, bossAt, fightAsks, fightCarryAt, fightContacts, fightFxAt, fightPlaceAt, fightPoseAt } from '../src/boss/fight/choreo'
import { SEATS } from '../src/boss/fight/seats'
import { PARRIES } from '../src/boss/fight/parries'
import { bossPlaceAt } from '../src/boss/film/act'
import { staggerOf } from '../src/boss/film/blows-answer'
import { barrelPointAt, hullPointAt } from '../src/boss/film/top'
import { CUE } from '../src/boss/film/cues'
import { BLOWS } from '../src/cursor/film/blows'

// The boss's own boxes, px: forward from, to; half width; up from, to (the boss helper's measure of the model at rest).
const BOXES: Record<string, [number, number, number, number, number]> = {
  shield: [150, 197, 70, 91, 141], helm: [57, 151, 47, 134, 237], coil: [-50, 42, 27, 131, 186], breech: [-165, -50, 30, 131, 189], hull: [-113, 113, 49, 91, 131]
}
const NEAR = 14

describe('the fight is seated on the boss', () => {
  it('the copy of the place the fight is staged on is the boss\'s own place on every frame up to the fall', () => {
    for (let f = CUE.ROUND2; f < CUE.FALL; f++) {
      const a = bossAt(f), b = bossPlaceAt(f)
      expect(Math.hypot(a.x - b.x, a.y - b.y), `frame ${f}`).toBeLessThan(0.5)
    }
  })
  it('the lists say the places the poses give: every blow is where the fist, the shoe or the ball is on its frame', () => {
    const cs = fightContacts()
    const blows = cs.filter((c) => c.kind !== 'parry')
    expect(blows.length).toBe(BLOWS.length)
    blows.forEach((c, n) => {
      const b = BLOWS[n]!
      expect([b.frame, b.x, b.y, b.z], `row ${n}`).toEqual([c.frame, Math.round(c.x), Math.round(c.y), Math.round(c.z)])
      expect(Math.hypot(b.from[0] - c.from[0], b.from[1] - c.from[1])).toBeLessThan(0.01)
      expect(b.kind === 'blast').toBe(c.kind === 'blast')
    })
    const parries = cs.filter((c) => c.kind === 'parry')
    expect(parries.map((c) => [c.frame, Math.round(c.x), Math.round(c.y), Math.round(c.z)])).toEqual(PARRIES.map((p) => [p.frame, p.x, p.y, p.z]))
  })
  it('every seat the fight asks for is where the boss\'s own body has that point on that frame, lean and stagger and all', () => {
    const asks = fightAsks()
    expect(asks.length).toBeGreaterThanOrEqual(57)
    expect(Object.keys(SEATS).length).toBe(asks.length)
    // The blasts into the coil and the breech are asked of the barrel, which droops from 9540 on.
    expect(asks.filter((a) => a.barrel).length).toBeGreaterThanOrEqual(5)
    for (const a of asks) {
      const row = SEATS[a.key], p = (a.barrel ? barrelPointAt : hullPointAt)(a.frame, a.fwd, a.left, a.up)
      expect(row, a.key).toBeDefined()
      expect(Math.hypot(row![0] - p[0], row![1] - p[1], row![2] - p[2]), a.key).toBeLessThan(0.6)
    }
  })
  it('every blow from the leap onto its back to the last hand blast lands on its seat (beat 1\'s one punch is on the shield, by the boxes)', () => {
    const off: string[] = []
    let seated = 0
    for (const b of BLOWS) {
      const s = SEATS[`${b.frame} ${b.kind === 'blast' ? 'blast' : 'hit'}`]
      if (!s) {
        const h = -3.13, at = bossAt(b.frame), dx = b.x - at.x, dy = b.y - at.y
        const fwd = dx * Math.cos(h) + dy * Math.sin(h), side = Math.abs(dx * Math.sin(h) - dy * Math.cos(h))
        const on = Object.values(BOXES).some(([f0, f1, half, z0, z1]) => fwd >= f0 - NEAR && fwd <= f1 + NEAR && side <= half + NEAR && b.z >= z0 - NEAR && b.z <= z1 + NEAR)
        if (!on) off.push(`${b.frame}: no seat, forward ${fwd.toFixed(0)}, side ${side.toFixed(0)}, up ${b.z}`)
        continue
      }
      seated++
      // On its back his feet ride the deck, so the fist lands on the helm's back plate at his own shoulder's height; everywhere else he is in the air and the limb is on the seat itself.
      const tall = b.frame < CUE.ROCKETS ? 16 : 2.5
      if (Math.hypot(b.x - s[0], b.y - s[1]) > 2.5 || Math.abs(b.z - s[2]) > tall) off.push(`${b.frame}: ${b.x}, ${b.y}, ${b.z} against seat ${s.join(', ')}`)
    }
    expect(off).toEqual([])
    expect(seated).toBe(44)
  })
  it('a heavy punch or kick is held at the contact for two frames more, and the limb comes into it fast', () => {
    const limbs = (f: number): number[] => { const p = fightPoseAt(f)!; return [p.x, p.y, p.ground, ...p.hip, ...p.hands.flat(), ...p.feet.flat()] }
    const moved = (a: number, b: number): number => { const u = limbs(a), v = limbs(b); return Math.max(...u.map((x, i) => Math.abs(x - v[i]!))) }
    const heavy = BLOWS.filter((b) => b.kind !== 'blast' && b.force >= 0.6)
    expect(heavy.length).toBeGreaterThanOrEqual(10)
    for (const b of heavy) {
      // The last hammer of the flurry (9190) is held on the crown one frame more as the crown sinks: he goes down with it, by what the boss's own answer sinks, and not
      // sideways. On the third frame the blow throws him back off it (three held frames were a still, and the helm's blades nod over him there).
      if (b.frame === 9190) {
        for (const n of [1]) {
          const a = fightPlaceAt(b.frame)!, c = fightPlaceAt(b.frame + n)!
          expect(Math.hypot(c[0] - a[0], c[1] - a[1]), `held ${b.frame}`).toBeLessThan(0.01)
          expect(Math.abs(a[2] - c[2] - staggerOf(b, BLOWS.indexOf(b), n)!.dip), `sinks with the crown ${b.frame + n}`).toBeLessThan(3)
        }
        expect(moved(b.frame - 2, b.frame), `strike ${b.frame}`).toBeGreaterThan(12)
        continue
      }
      // The uppercut of 9200 is not held: the head is knocked off the fist on the next frame (the boss's answer), so the fist drives on up and a little back through where the lamp was,
      // 20 px or more a frame, for two frames (the sheet critic's ruling on sheet C25: three frames of one pose with the boss moving off the fist).
      if (b.frame === 9200) {
        const fist = (f: number): number[] => { const p = fightPoseAt(f)!; return [p.x + p.hands[0]![0], p.ground + p.hands[0]![1]] }
        for (const n of [1, 2]) {
          expect(fist(b.frame + n)[1]! - fist(b.frame + n - 1)[1]!, `the fist goes on up ${b.frame + n}`).toBeGreaterThan(20)
          expect(Math.abs(fist(b.frame + n)[0]! - fist(b.frame)[0]!), `up, not away ${b.frame + n}`).toBeLessThan(15 * n)
        }
        expect(moved(b.frame - 2, b.frame), `strike ${b.frame}`).toBeGreaterThan(12)
        continue
      }
      expect(moved(b.frame, b.frame + 1), `held ${b.frame}`).toBeLessThan(0.01)
      if (b.force >= 0.75) expect(moved(b.frame, b.frame + 2), `held ${b.frame}`).toBeLessThan(0.01)
      expect(moved(b.frame - 2, b.frame), `strike ${b.frame}`).toBeGreaterThan(12)
    }
  })
  it('the blasts fly from the palm to the boss and are marked as hit on the frame they land; the flashes sit on the rows', () => {
    expect(BLASTS.map((b) => b.land)).toEqual(BLOWS.filter((b) => b.kind === 'blast').map((b) => b.frame))
    for (const b of BLASTS) {
      const first = fightFxAt(b.leave).blasts.at(-1)!
      expect(first.hit).toBeUndefined()
      expect(Math.hypot(first.to[0] - fightPoseAt(b.leave)!.x, first.to[1] - fightPoseAt(b.leave)!.y)).toBeLessThan(160)
      const landed = fightFxAt(b.land).blasts.find((x) => x.hit && Math.hypot(x.to[0] - b.to[0], x.to[1] - b.to[1], x.to[2] - b.to[2]) < 0.01)
      expect(landed, `blast ${b.land}`).toBeDefined()
      expect(fightFxAt(b.leave - 1).blasts.some((x) => x.age === -1)).toBe(false)
    }
    for (const b of BLOWS) {
      // A blast's flash is on its row; a fist's small star stands 3 px past the row (the knuckles); a shoe's is on its sole.
      expect(fightFxAt(b.frame).hits.some((h) => h.age === 0 && Math.hypot(h.x - (TOE_STAR[b.frame]?.[0] ?? 0) - b.x, h.y - b.y, h.z - (TOE_STAR[b.frame]?.[1] ?? 0) - b.z - (b.kind === 'blast' ? 0 : fightCarryAt(b.frame))) <= (b.kind === 'blast' ? 0 : 9.01)), `flash ${b.frame}`).toBe(true)
      expect(fightFxAt(b.frame - 1).hits.some((h) => h.x === b.x && h.y === b.y && h.z === b.z && h.age < 1), `early ${b.frame}`).toBe(false)
    }
  })
  it('there is no after-image on any frame of round two, the dash at 9163 to 9165 too', () => {
    for (let f = CUE.ROUND2; f < CUE.ARMS; f++) expect(fightFxAt(f).ghosts.length, `frame ${f}`).toBe(0)
  })
})
