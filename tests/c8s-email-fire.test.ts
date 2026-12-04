import { afterAll, describe, expect, it } from 'vitest'
import { BODY, BURST, burstStep, firePicture } from '../src/pages/step1/real/turret-solo'
import { SCORCH } from '../src/pages/step1/real/turrets'
import { ONE } from '../src/pages/step1/script'
import { SOLO, soloForce, soloOneSample } from '../src/pages/step1/solo'

// The film's trial of step 1 with one Email field, as reworked on December 2 after the critic's word of 5:39 AM MT and the Builder's of 5:52 AM MT:
// the fire of the hit as one body, the bursts as a heart with sparks and light on the caps round it, the dodge on c, one blast in the air on the frames of the hit.
// New expectations only; the kept tests of step 1 are not touched by this file.

afterAll(() => soloForce(null))

describe('the fire on the struck key is one body, not leaves', () => {
  it('each body has three to five tongues out of one root, inside a quarter turn, no two of one length, each broad where it leaves the root', () => {
    expect(BODY.tongues.length).toBe(3)
    for (const T of BODY.tongues) {
      expect(T.length).toBeGreaterThanOrEqual(3)
      expect(T.length).toBeLessThanOrEqual(5)
      const turns = T.map((q) => q.a)
      expect(Math.max(...turns) - Math.min(...turns)).toBeLessThanOrEqual(Math.PI / 2)
      const longs = T.map((q) => q.long).sort((a, b) => a - b)
      for (let i = 1; i < longs.length; i++) expect(longs[i]! - longs[i - 1]!).toBeGreaterThan(0.05)
      expect(longs[longs.length - 1]).toBeGreaterThanOrEqual(0.9)
      // (broad at the root, and standing along it: the root is a low broad bed, no round pad)
      for (const q of T) expect(q.half).toBeGreaterThanOrEqual(0.09)
      for (const q of T) expect(Math.abs(q.off)).toBeLessThan(BODY.round)
      expect(BODY.deep).toBeLessThan(BODY.round / 2)
    }
  })
  it('its root is 30 to 40 px wide at 960 on its longest frame, and its longest tongue under 90 px at 960', () => {
    const B = SOLO.hit.body
    const root = (2 * BODY.round * B.px) / BODY.span / 2
    expect(root).toBeGreaterThanOrEqual(30)
    expect(root).toBeLessThanOrEqual(40)
    expect(B.px / 2).toBeLessThanOrEqual(90)
    // after its longest frame it reaches under 60 px at 960 from the key
    expect((B.px * (B.least + (1 - B.least) * SOLO.hit.life[2]!.reach)) / 2).toBeLessThan(60)
  })
  it('the picture: solid at the root, nothing behind it, thinner toward the tips, and torn in its outer third', () => {
    for (const kind of ['body0', 'body1', 'body2'] as const) {
      const t = firePicture(kind)
      const d = t.image.data as Uint8Array
      const n = t.image.width
      expect(t.image.height).toBe(n)
      const a = (x: number, y: number): number => d[(y * n + x) * 4 + 3]!
      const column = (u: number): number => { let k = 0; for (let y = 0; y < n; y++) if (a(Math.round(u * n), y) > 60) k++; return k }
      expect(a(Math.round(BODY.root * n), n >> 1)).toBe(255)
      // nothing at the picture's edges
      for (let i = 0; i < n; i++) { expect(a(0, i)).toBe(0); expect(a(n - 1, i)).toBe(0); expect(a(i, 0)).toBe(0); expect(a(i, n - 1)).toBe(0) }
      // (its tongues spread, so the fire is widest a little out from the root and thin toward the tips)
      expect(column(BODY.root)).toBeGreaterThan(40)
      expect(column(0.92)).toBeLessThan(column(0.45))
    }
  })
  it('the heart of a burst is round and soft: solid in its middle, nothing in its corners', () => {
    const t = firePicture('heart')
    const d = t.image.data as Uint8Array
    const n = t.image.width
    expect(d[((n >> 1) * n + (n >> 1)) * 4 + 3]).toBeGreaterThan(200)
    expect(d[3]).toBe(0)
    expect(d[(n * n - 1) * 4 + 3]).toBe(0)
    // white and yellow in its middle (its blue is high there), orange toward its edge (its blue is low)
    expect(d[((n >> 1) * n + (n >> 1)) * 4 + 2]).toBeGreaterThan(d[((n >> 1) * n + Math.round(n * 0.82)) * 4 + 2]!)
  })
})

describe('a burst has a body over three frames and lights the caps round it', () => {
  it('its light is there for three film frames, weaker each frame, and is gone on the fourth', () => {
    expect(BURST.steps.length).toBe(3)
    expect(burstStep(0)).toBe(BURST.steps[0])
    expect(burstStep(1 / 60)).toBeLessThan(burstStep(0))
    expect(burstStep(2 / 60)).toBeLessThan(burstStep(1 / 60))
    expect(burstStep(2 / 60)).toBeGreaterThan(0)
    expect(burstStep(3 / 60)).toBe(0)
  })
  it('the light is gone within one and a half keys of the burst, and takes more blue than green: the caps turn warm, none is blown white', () => {
    expect(BURST.wide / 2).toBeLessThanOrEqual(1.5 * 102 + 4)
    expect(BURST.lamp.reach).toBeLessThanOrEqual(1.5 * 102 + 14)
    expect(BURST.cool[2]).toBeGreaterThan(BURST.cool[1])
    expect(BURST.cool[0]).toBe(0)
    expect(Math.max(...BURST.light)).toBeLessThan(0.25)
  })
  it('its heart is no wider than a key and shrinks, its sparks are six to ten', () => {
    expect(SCORCH.heart[0]).toBeLessThanOrEqual(94)
    expect(SCORCH.heart[1]).toBeLessThan(SCORCH.heart[0])
    expect(SCORCH.heart[2]).toBeLessThan(SCORCH.heart[1])
    expect(SCORCH.heavySparks).toBeGreaterThanOrEqual(6)
    expect(SCORCH.heavySparks).toBeLessThanOrEqual(10)
  })
})

describe('the fire as it is written', () => {
  it('on film frames 1670 to 1675 the blast that strikes him is the only one in the air', () => {
    const air = SOLO.shots.filter((q) => q.fire + 1140 <= 1675 && q.lands + 1140 >= 1670)
    expect(air.length).toBe(1)
    expect(air[0]!.hit).toBe(true)
  })
  it('sixteen shots, and each gun has 27 frames or more between two of its shots', () => {
    expect(SOLO.shots.length).toBe(16)
    for (const gun of [0, 1]) {
      const fired = SOLO.shots.filter((q) => q.from === gun).map((q) => q.fire).sort((a, b) => a - b)
      for (let i = 1; i < fired.length; i++) expect(fired[i]! - fired[i - 1]!).toBeGreaterThanOrEqual(27)
    }
  })
  it('the caps round the struck key jolt 2 to 3 px at 960 on the frame of the hit and are at rest inside six frames', () => {
    const R = SOLO.hit.ripple
    expect(R.px[0] / 2).toBeGreaterThanOrEqual(2)
    expect(R.px[0] / 2).toBeLessThanOrEqual(3)
    expect(R.swing[0]).toBe(1)
    expect(R.swing.length).toBeLessThanOrEqual(6)
    expect(Math.abs(R.swing[3] ?? 0) * R.px[0]).toBeLessThan(1)
  })
})

describe('the first drawn dodge, on c', () => {
  it('he is 60 px or more further off c on each of his first two frames, and never more than 90 px in one frame', () => {
    const D = ONE.dodge
    expect(D.px[0]).toBeGreaterThanOrEqual(60)
    expect(D.px[1]! - D.px[0]!).toBeGreaterThanOrEqual(60)
    const there = [0, ...D.px]
    for (let i = 1; i < there.length; i++) expect(there[i]! - there[i - 1]!).toBeLessThanOrEqual(90)
    const home = [D.px[D.px.length - 1]!, ...D.back]
    for (let i = 1; i < home.length; i++) expect(home[i - 1]! - home[i]!).toBeLessThanOrEqual(90)
    expect(D.back[D.back.length - 1]).toBe(0)
  })
  it('he stands on c through film frame 1501, starts at the burst on 1512, and is drawn from one sample while he is carried', () => {
    const D = ONE.dodge
    expect(D.off).toBe(1501)
    expect(D.burst).toBe(1512)
    expect(D.hold).toBeGreaterThan(D.burst)
    soloForce('one')
    for (let f = D.off; f <= D.hold + D.back.length; f++) expect(soloOneSample(f)).toBe(true)
    expect(soloOneSample(1530)).toBe(false)
  })
})
