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

describe('the fire of the hit is painted in three coats that lie inside one another', () => {
  it('the pale middle lies wholly inside the orange, and the orange wholly inside the dark rim', () => {
    const edge = alpha('edge')
    const flesh = alpha('flesh')
    const core = alpha('core')
    let coreOut = 0
    let fleshOut = 0
    for (let i = 0; i < edge.a.length; i++) {
      if (core.a[i]! > 8 && flesh.a[i]! < 250) coreOut++
      if (flesh.a[i]! > 8 && edge.a[i]! < 250) fleshOut++
    }
    expect(coreOut).toBe(0)
    expect(fleshOut).toBe(0)
  })
  it('the rim shows round the orange: it covers more of the picture than the orange, and the orange more than the middle', () => {
    const count = (kind: FireKind): number => alpha(kind).a.reduce((n, v) => n + (v > 127 ? 1 : 0), 0)
    expect(count('edge')).toBeGreaterThan(count('flesh') * 1.15)
    expect(count('flesh')).toBeGreaterThan(count('core') * 2)
    expect(count('core')).toBeGreaterThan(0)
  })
  it('a tongue is fat near its root and runs out to a point: next to nothing of it at the far end of the picture', () => {
    const { wide, tall, a } = alpha('edge')
    const column = (x: number): number => { let n = 0; for (let y = 0; y < tall; y++) if (a[y * wide + x]! > 127) n++; return n }
    expect(column(Math.round(wide * 0.15))).toBeGreaterThan(column(Math.round(wide * 0.7)))
    expect(column(wide - 1)).toBeLessThanOrEqual(2)
  })
  it('each picture is made once', () => {
    expect(firePicture('edge')).toBe(firePicture('edge'))
    expect(firePicture('drop')).not.toBe(firePicture('core'))
  })
})

describe('the heat of the struck key has the shape of its cap', () => {
  it('is brightest in the middle, still there at the middle of an edge, and nothing in the corners: no round disc', () => {
    const t = capHeat()
    const size = t.image.width
    const g = (x: number, y: number): number => (t.image.data as Uint8Array)[(y * size + x) * 4]!
    const mid = size >> 1
    expect(g(mid, mid)).toBeGreaterThan(240)
    expect(g(0, 0)).toBe(0)
    expect(g(size - 1, size - 1)).toBe(0)
    // On a disc the point 3/4 of the way out along the diagonal would be as dark as the point 3/4 * sqrt(2) out along an axis (outside the picture): here it is still lit
    expect(g(Math.round(mid + mid * 0.66), Math.round(mid + mid * 0.66))).toBeGreaterThan(60)
    expect(g(Math.round(mid + mid * 0.7), mid)).toBeGreaterThan(60)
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
  it('the fire is thrown on past him: its body reaches further than it starts behind the contact, and lies over the caps', () => {
    const b = SOLO.hit.body
    expect(b.reach[0]).toBeGreaterThan(b.back * 4)
    expect(SOLO.hit.over).toBeGreaterThan(0)
    expect(SOLO.hit.tongues).toBeGreaterThanOrEqual(5)
  })
  it('the red lights rest beside him, each on its own gun\'s side, and not on him', () => {
    const r = SOLO.sight.rest
    expect(r[0]).toBeLessThan(-20)
    expect(r[1]).toBeGreaterThan(20)
  })
  it('one sample a frame is asked for in the dash and on the frames of the hit, and never when the trial is off', () => {
    soloForce('one')
    expect(soloOneSample(1672)).toBe(true)
    expect(soloOneSample(1677)).toBe(true)
    expect(soloOneSample(1678)).toBe(false)
    expect(soloOneSample(1727)).toBe(false)
    expect(soloOneSample(1728)).toBe(true)
    expect(soloOneSample(1874)).toBe(true)
    expect(soloOneSample(1875)).toBe(false)
    soloForce('was')
    for (const f of [1672, 1728, 1800, 1874]) expect(soloOneSample(f)).toBe(false)
    soloForce(null)
  })
})
