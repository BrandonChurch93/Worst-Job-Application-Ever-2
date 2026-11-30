import type * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { ARMOUR, makeArmour } from '../src/boss/look1/armour'
import { railCut, railKey } from '../src/boss/look1/draw'
import { buildModel } from '../src/boss/look1/model'
import { SOLID } from '../src/boss/tune'

describe('the health bar and the blades of the boss in the film', () => {
  const armour = makeArmour(buildModel())
  const cut = railCut(SOLID.frame, ARMOUR.rail[0], ARMOUR.rail[1])

  it('every blade, with its hot edge and its tip, is drawn with the cut under the rail of the bar', () => {
    expect(armour.blades.length).toBeGreaterThan(30)
    for (const blade of armour.blades) for (const mat of [blade.material].flat() as THREE.Material[]) expect(mat.customProgramCacheKey()).toContain(railKey)
  })

  it('the cut spans the whole width of the bar, has ended 12 px under its lower rail, and no pixel of the box of the bar lies under it', () => {
    expect(cut[0]).toBeLessThanOrEqual(SOLID.frame[0]!)
    expect(cut[2]).toBeGreaterThanOrEqual(SOLID.frame[2]!)
    expect(cut[1]).toBeGreaterThanOrEqual(SOLID.frame[3]! + 12)
    expect(cut[3] - cut[1]).toBe(16)
    for (let y = SOLID.frame[1]!; y <= SOLID.frame[3]!; y++) expect(y).toBeLessThan(cut[1]!)
  })
})
