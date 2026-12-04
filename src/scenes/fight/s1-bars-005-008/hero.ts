import { heroEntrance } from '../../../cursor/fight/entrance'
import { beat } from '../../../cursor/fight/plain'
import type { At, Draw, Where } from '../contract'
import { heroShape } from '../kit/hero'

const hero = (a: At) => heroEntrance(beat(a.bar, a.beat))

export const draw: Draw = (a, out) => heroShape(hero(a).state.pose, { limbs: 0, wear: 0 }, out)

export const spot: Where = (a) => {
  const [x, y, z] = hero(a).at
  return { x, y, z }
}
