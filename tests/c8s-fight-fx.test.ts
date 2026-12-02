import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type * as THREE from 'three'
import { makeFightFx as makeFightFxByFile } from '../src/boss/fight/fx'
import { setFightClock } from '../src/boss/fight/score'
import { BLASTS, FIGHT, fightCarryAt, fightFxIn } from '../src/boss/fight/choreo'
import { BLOWS } from '../src/cursor/film/blows'

// Sheet A-film2 (the sheet critic, December 2): at each contact the limb that lands stands against something light. A heavy blow of a fist or a shoe
// (force 0.6 or more) is told with a wide flash BEHIND the limb; a light one with a small star at the knuckles or the sole. Never a flash over glove or shoe.
const WIDE_FROM = 0.6
// The cards are asked by the film FILE's frame, and the file keeps the fight to its room (to the frame before ARMS; tests/c8s-fight-room.test.ts). Every frame in
// this file is the fight's OWN: it reaches the cards through a clock, as in the film: eight of the fight's frames to one of the file's, exact in both directions.
beforeAll(() => setFightClock((f) => FIGHT.from + (f - FIGHT.from) * 8))
afterAll(() => setFightClock(null))
const makeFightFx = (): ReturnType<typeof makeFightFxByFile> => {
  const fx = makeFightFxByFile()
  return { ...fx, pose: (own: number | null): void => fx.pose(own === null ? null : FIGHT.from + (own - FIGHT.from) / 8) }
}
const limb = BLOWS.filter((b) => b.kind !== 'blast')
const heavy = limb.filter((b) => b.force >= WIDE_FROM), light = limb.filter((b) => b.force < WIDE_FROM)
type Card = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
const flashes = (fx: ReturnType<typeof makeFightFx>, f: number): Card[] => {
  fx.pose(f)
  return (fx.object.children.filter((c) => c.visible) as Card[]).filter((m) => m.material.uniforms.uKind!.value === 1)
}
const off = (m: Card, b: (typeof BLOWS)[number]): number => Math.hypot(m.position.x - (b.x - 960), m.position.y - (540 - b.y), m.position.z - (b.z + fightCarryAt(b.frame)))

describe('the balls and flashes of the fight as they are drawn', () => {
  it('nothing is up without a film frame, before the fight, after it, or while nothing lands', () => {
    const fx = makeFightFx()
    const quiet = FIGHT.from + 10
    expect(fightFxIn(quiet).hits.length + fightFxIn(quiet).blasts.length).toBe(0)
    for (const f of [null, FIGHT.from - 1, FIGHT.until, quiet]) {
      fx.pose(f)
      expect([f, fx.shown(), fx.object.visible]).toEqual([f, 0, false])
    }
    fx.pose(limb[0]!.frame)
    expect(fx.shown()).toBeGreaterThan(0)
    fx.pose(null)
    expect(fx.shown()).toBe(0)
    fx.dispose()
  })

  // The wiring helper, 11:09Z (tests/b-boss-warm: "played: expected 37 to be +0"): the page's warm-up asks the renderer for one program for every material made
  // with the page. The live page never has a film frame, so it must make no more of these cards than it did before round two was written (28: 12 for the
  // balls, 8 flashes, 8 rings); the sparks, streaks, cores and dust are made by the first film frame that draws one, once, and let go with the rest.
  it('the live page makes the 28 cards of old and no more; the film makes the others once, at the first frame that needs one', () => {
    const fx = makeFightFx()
    const made = (): number => fx.object.children.length
    expect(made()).toBe(28)
    for (const f of [null, FIGHT.from - 1, FIGHT.until, null]) { fx.pose(f); expect(made(), `frame ${f}`).toBe(28) }
    const first = Array.from({ length: FIGHT.until - FIGHT.from }, (_, n) => FIGHT.from + n).find((f) => fightFxIn(f).sparks.length > 0)!
    fx.pose(first)
    const film = made()
    expect(film).toBeGreaterThan(28)
    expect(new Set((fx.object.children as Card[]).map((m) => m.material.uuid)).size).toBe(film)
    for (let f = FIGHT.from; f < FIGHT.until; f += 7) { fx.pose(f); expect(made(), `frame ${f}`).toBe(film) }
    fx.pose(null)
    expect([made(), fx.shown()]).toEqual([film, 0])
    let gone = 0
    for (const m of fx.object.children as Card[]) m.material.addEventListener('dispose', () => { gone++ })
    fx.dispose()
    expect(gone).toBe(film)
  })
  it('a light fist or shoe flashes on the contact frame only: a small star at the knuckles or the sole, no wider than the limb, and leaves no ring', () => {
    const fx = makeFightFx()
    expect(light.length).toBeGreaterThanOrEqual(6)
    for (const b of light) {
      const up = flashes(fx, b.frame).filter((m) => off(m, b) < 30)
      expect(up.length, `flash ${b.frame}`).toBe(1)
      expect(up[0]!.material.uniforms.uSize!.value, `width ${b.frame}`).toBeLessThanOrEqual(b.kind === 'kick' ? 26 : 18)
      expect(fightFxIn(b.frame).hits.filter((h) => h.big).length, `wide ${b.frame}`).toBe(0)
      expect(flashes(fx, b.frame + 1).filter((m) => off(m, b) < 30).length, `after ${b.frame}`).toBe(0)
    }
    fx.dispose()
  })
  it('a held contact throws short streaks off it and a heavy one has a small hot core at the knuckles: 8 to 20 px long at 960, clear of the glove, away from the thing struck, gone within 4 frames', () => {
    // The Builder's ruling on strip 1h (December 2, 1:29 AM MT) and the sheet critic's: round dots lay on the glove like beads.
    const b = BLOWS.find((k) => k.frame === 9039)!
    expect(fightFxIn(b.frame - 1).sparks.filter((k) => k.line)).toEqual([])
    // Born on 9039 and 9040 only, each living 2 frames: none of them is left on 9042, when he has gone (the sheet critic on strip 1i).
    for (let f = b.frame; f < b.frame + 3; f++) {
      const lines = fightFxIn(f).sparks.filter((k) => k.line)
      expect(lines.length, `streaks ${f}`).toBeGreaterThanOrEqual(8)
      for (const k of lines) {
        const long = Math.hypot(...k.line!)
        expect(long, `long ${f}`).toBeGreaterThanOrEqual(2.9)
        expect(long, `long ${f}`).toBeLessThanOrEqual(7.1)
        expect(k.r, `thin ${f}`).toBeLessThanOrEqual(2)
        // Clear of the glove and the arm (trial 1i: begun at the row, they lay on the glove): 17 px or more above or below the middle of the fist (6 px above
        // the wrist), and never further back than 12 px behind the knuckles, which are 17 px or more past the row.
        expect(Math.abs(k.z - (b.z + 6)), `off the glove ${f}`).toBeGreaterThanOrEqual(17)
        expect(k.x, `off the arm ${f}`).toBeGreaterThanOrEqual(b.x + 5)
        // It flies away from the thing struck (the blow goes east here), up or down.
        expect(k.line![0], `away ${f}`).toBeLessThan(0)
        expect(Math.abs(k.line![2]), `up or down ${f}`).toBeGreaterThan(Math.abs(k.line![0]))
      }
    }
    expect(fightFxIn(b.frame + 3).sparks.filter((k) => k.line)).toEqual([])
    // The lower ones fly toward the south (the film's lens) and are told nearer the lens: they come out from under the plate's foot.
    const low = fightFxIn(b.frame + 1).sparks.filter((k) => k.line && k.line[2] < 0)
    expect(low.length).toBeGreaterThanOrEqual(4)
    for (const k of low) { expect(k.line![1]).toBeGreaterThan(0); expect(k.near).toBeGreaterThanOrEqual(30) }
    // The core: a splat flat against the plate on each held frame (never a round spark: the sheet critic on strip 1i, it read as a lamp), 9 px on the contact,
    // half on the next frame and a third on the last, hotter to cooler; it goes on with the fist as he presses in; none before and none after.
    const cores = [0, 1, 2].map((k) => fightFxIn(b.frame + k).sparks.filter((s) => !s.line && !s.dust))
    expect(cores.map((c) => c.length)).toEqual([1, 1, 1])
    expect(cores.map((c) => c[0]!.r)).toEqual([9, 4.5, 3])
    expect(cores.map((c) => c[0]!.heat)).toEqual([0, 1, 2])
    for (const c of cores) { expect(c[0]!.splat![0]).toBeGreaterThan(0.9); expect(Math.hypot(...c[0]!.splat!)).toBeCloseTo(1, 5) }
    expect(cores[0]![0]!.x - b.x).toBeGreaterThanOrEqual(14)
    expect(cores[0]![0]!.x - b.x).toBeLessThanOrEqual(20)
    expect(cores[1]![0]!.x - cores[0]![0]!.x).toBeCloseTo(8, 0)
    expect(cores[2]![0]!.x - cores[1]![0]!.x).toBeCloseTo(5, 0)
    expect(cores[0]![0]!.z - b.z).toBeGreaterThanOrEqual(3)
    expect(cores[0]![0]!.z - b.z).toBeLessThanOrEqual(8)
    expect(fightFxIn(b.frame + 3).sparks.filter((s) => !s.line && !s.dust)).toEqual([])
  })
  it('a heavy fist or shoe has a wide flash for as long as its contact is held, on the thing struck and told BEHIND the limb as the lens sees it (40 px, or the blow\'s own number): the limb is dark and whole before it', () => {
    const fx = makeFightFx()
    expect(heavy.length).toBeGreaterThanOrEqual(8)
    expect(limb.filter((b) => fightFxIn(b.frame).hits.some((h) => h.big)).map((b) => b.frame)).toEqual(heavy.map((b) => b.frame))
    for (const b of heavy) {
      const told = fightFxIn(b.frame).hits.find((h) => h.big)!
      const first = flashes(fx, b.frame).filter((m) => off(m, b) < 30)
      expect(first.length, `flash ${b.frame}`).toBe(1)
      const wide = first[0]!.material.uniforms.uSize!.value as number
      // 200 to 260 px of the page across (the sheet critic on sheet 1g-b: at 111 the star was 50 px at 960; asked 100 or more on the contact, half on the next).
      expect(wide, `width ${b.frame}`).toBeGreaterThanOrEqual(200)
      expect(wide, `width ${b.frame}`).toBeLessThanOrEqual(260)
      expect(first[0]!.material.uniforms.uBack!.value, `behind ${b.frame}`).toBe(told.back ?? 40)
      expect(told.back ?? 40, `behind ${b.frame}`).toBeGreaterThanOrEqual(12)
      expect(told.life, `life ${b.frame}`).toBeGreaterThanOrEqual(1)
      expect(told.life, `life ${b.frame}`).toBeLessThanOrEqual(6)
      // On every held frame the flash is there, smaller each time and never under 40 px of the page across; after the hold, none.
      let was = wide
      for (let k = 1; k < told.life; k++) {
        const next = flashes(fx, b.frame + k).filter((m) => off(m, b) < 30)
        expect(next.length, `held ${b.frame + k}`).toBe(1)
        const w = next[0]!.material.uniforms.uSize!.value as number
        expect(w, `held width ${b.frame + k}`).toBeLessThan(was)
        if (k === 1) expect(w, `half on the second frame ${b.frame + k}`).toBeCloseTo(wide / 2, 5)
        expect(w, `held width ${b.frame + k}`).toBeGreaterThanOrEqual(40)
        was = w
      }
      expect(flashes(fx, b.frame + told.life).filter((m) => off(m, b) < 30).length, `after ${b.frame}`).toBe(0)
    }
    fx.dispose()
  })
  it('a hand blast is drawn in the air from the frame it leaves his palm and bursts on the frame it lands', () => {
    const fx = makeFightFx()
    for (const b of BLASTS) {
      expect(fightFxIn(b.leave).blasts.length, `in the air ${b.leave}`).toBeGreaterThanOrEqual(1)
      expect(fightFxIn(b.land).blasts.some((x) => x.hit), `hit ${b.land}`).toBe(true)
      fx.pose(b.leave)
      expect(fx.shown(), `cards ${b.leave}`).toBeGreaterThanOrEqual(3)
      expect(fightFxIn(b.land).hits.some((h) => !h.limb), `burst ${b.land}`).toBe(true)
    }
    fx.dispose()
  })
})
