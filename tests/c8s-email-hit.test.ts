import { afterAll, describe, expect, it } from 'vitest'
import { capHeat, firePicture, type FireKind } from '../src/pages/step1/real/turret-solo'
import { SOLO, soloForce, soloOneSample } from '../src/pages/step1/solo'

// The film's trial of step 1 with one Email field: the hit on the T key on film frame 1672 as it is drawn (December 2), and the dash after it.
// New expectations only; the kept tests of step 1 are not touched by this file.

afterAll(() => soloForce(null))

const alpha = (kind: FireKind): { wide: number; tall: number; a: Uint8Array } => {
  const t = firePicture(kind)
  const d = t.image.data as Uint8Array
  const a = new Uint8Array(d.length / 4)
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]!
  return { wide: t.image.width, tall: t.image.height, a }
}

describe('the fire of the hit is soft, of one stuff with the blast', () => {
  it('has no drawn outline: its edge thins to nothing, and where it is thin it is orange, never dark', () => {
    const t = firePicture('flame')
    const d = t.image.data as Uint8Array
    let thin = 0
    let dark = 0
    let full = 0
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3]!
      if (a >= 250) full++
      if (a > 12 && a < 128) {
        thin++
        // (a dark line would be a thin part with little red in it)
        if (d[i]! < 190) dark++
      }
    }
    expect(full).toBeGreaterThan(400)
    expect(thin).toBeGreaterThan(full * 0.1)
    expect(dark).toBe(0)
  })
  it('has a pale heart near its root and none at its point', () => {
    const { wide, tall } = alpha('flame')
    const d = firePicture('flame').image.data as Uint8Array
    const pale = (x0: number, x1: number): number => { let n = 0; for (let y = 0; y < tall; y++) for (let x = x0; x < x1; x++) { const i = (y * wide + x) * 4; if (d[i + 3]! > 200 && d[i + 1]! > 200) n++ } return n }
    expect(pale(0, wide >> 2)).toBeGreaterThan(40)
    expect(pale(wide - (wide >> 2), wide)).toBe(0)
  })
  it('a flame is fat near its root and runs out to a point: nothing of it at the far end of the picture', () => {
    const { wide, tall, a } = alpha('flame')
    const column = (x: number): number => { let n = 0; for (let y = 0; y < tall; y++) if (a[y * wide + x]! > 127) n++; return n }
    expect(column(Math.round(wide * 0.15))).toBeGreaterThan(column(Math.round(wide * 0.7)))
    expect(column(wide - 1)).toBe(0)
  })
  it('is torn: its two halves are not alike', () => {
    const { wide, tall, a } = alpha('flame')
    let differ = 0
    for (let y = 0; y < tall >> 1; y++) for (let x = 0; x < wide; x++) if (Math.abs(a[y * wide + x]! - a[(tall - 1 - y) * wide + x]!) > 60) differ++
    expect(differ).toBeGreaterThan(300)
  })
  it('each picture is made once', () => {
    expect(firePicture('flame')).toBe(firePicture('flame'))
    expect(firePicture('ember')).not.toBe(firePicture('flame'))
  })
})

describe('the fire is a splash against him: it bursts, is longest a frame later on the struck key, and shrinks back to it', () => {
  it('a short burst on the frame of the hit, the longest on the next, then half, a third, licks, and only embers', () => {
    const L = SOLO.hit.life
    expect(L.length).toBeGreaterThanOrEqual(6)
    expect(L[1]!.reach).toBe(1)
    expect(L[0]!.reach).toBeLessThan(0.7)
    expect(L[2]!.reach).toBeLessThanOrEqual(0.5)
    expect(L[3]!.reach).toBeLessThanOrEqual(0.34)
    for (let i = 2; i < L.length; i++) {
      expect(L[i]!.reach).toBeLessThan(L[i - 1]!.reach)
      expect(L[i]!.strong).toBeLessThan(L[i - 1]!.strong)
      expect(L[i]!.drift).toBeGreaterThan(L[i - 1]!.drift)
      expect(L[i]!.core).toBe(0)
    }
    expect(L[L.length - 1]!.reach).toBe(0)
  })
  it('on the frame of the hit nothing is rooted on his far side: only the two wings and what is thrown back toward the gun, 30 to 50 px at 960', () => {
    const H = SOLO.hit
    const first = H.flames.slice(0, H.wings)
    for (const q of first) expect(Math.abs(q.a)).toBeGreaterThan(1.1)
    // the two wings, one above and one below
    expect(first[0]!.a * first[1]!.a).toBeLessThan(0)
    for (const q of first.slice(0, 2)) {
      const at960 = (q.px * H.life[0]!.reach) / 2
      expect(at960).toBeGreaterThanOrEqual(30)
      expect(at960).toBeLessThanOrEqual(55)
    }
  })
  it('no flame is longer than 90 px at 960, and after its longest frame none reaches 60 px at 960 from the key', () => {
    const H = SOLO.hit
    for (const q of H.flames) {
      expect((q.px * 1.1) / 2).toBeLessThanOrEqual(90)
      expect((q.px * H.life[2]!.reach * 1.1) / 2).toBeLessThan(60)
    }
  })
  it('the struck key smokes only when he lies', () => {
    // thrown on 1672, at rest by 1698 at the latest (the Builder's word of 2:12 AM): 26 frames
    expect(SOLO.hit.smoke.after * 60).toBeGreaterThanOrEqual(26)
  })
  it('a landing in the dash leaves no curl of smoke: the dash sets off on film frame 1734, frame 594 of step 1', () => {
    expect(SOLO.dry + 1140).toBe(1734)
  })
})

describe('the heat of the struck key has the shape of its cap', () => {
  it('is brightest near the middle, still there toward an edge and toward a corner, and nothing in the corners: no round disc, no flat tile', () => {
    const t = capHeat()
    const size = t.image.width
    const g = (x: number, y: number): number => (t.image.data as Uint8Array)[(y * size + x) * 4]!
    const mid = size >> 1
    // (its brightest is off the middle, where the cap's letter is: the letter is seen dark as the cap cools)
    let most = 0
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) most = Math.max(most, g(x, y))
    expect(most).toBeGreaterThan(200)
    expect(g(mid, mid)).toBeGreaterThan(100)
    expect(g(mid, mid)).toBeLessThan(most)
    expect(g(0, 0)).toBe(0)
    expect(g(size - 1, size - 1)).toBe(0)
    // On a disc the point 3/4 of the way out along the diagonal would be as dark as the point 3/4 * sqrt(2) out along an axis (outside the picture): here it is still lit
    expect(g(Math.round(mid + mid * 0.6), Math.round(mid + mid * 0.6))).toBeGreaterThan(12)
    expect(g(Math.round(mid - mid * 0.6), mid)).toBeGreaterThan(40)
    // uneven: the edge is much darker than the middle
    expect(g(Math.round(mid + mid * 0.7), mid)).toBeLessThan(g(mid, mid) * 0.6)
  })
})

describe('the numbers of the hit and of the dash', () => {
  it('the sparks of the hit are short lived and unequal: 2 to 5 film frames, 4 to 30 px, so none is left after frame 1679', () => {
    const k = SOLO.hit.spark
    expect(k.life).toEqual([2, 5])
    expect(k.long).toEqual([4, 30])
    // born on 1672 or 1673, alive at most 5 frames after its birth
    expect(1673 + k.life[1]).toBeLessThanOrEqual(1679)
    expect(k.near).toBeGreaterThan(0.5)
  })
  it('the fire lies over the caps, under him', () => {
    expect(SOLO.hit.over).toBeGreaterThan(0)
  })
  it('the red lights rest beside him, each on its own gun\'s side, and not on him', () => {
    const r = SOLO.sight.rest
    expect(r[0]).toBeLessThan(-20)
    expect(r[1]).toBeGreaterThan(20)
  })
  it('one sample a frame is asked for from the bracing before the hit, through the throw, the lying and the dash, and never when the trial is off', () => {
    soloForce('one')
    expect(soloOneSample(1669)).toBe(false)
    expect(soloOneSample(1670)).toBe(true)
    expect(soloOneSample(1672)).toBe(true)
    expect(soloOneSample(1700)).toBe(true)
    expect(soloOneSample(1734)).toBe(true)
    expect(soloOneSample(1874)).toBe(true)
    expect(soloOneSample(1875)).toBe(false)
    soloForce('was')
    for (const f of [1672, 1728, 1800, 1874]) expect(soloOneSample(f)).toBe(false)
    soloForce(null)
  })
})
