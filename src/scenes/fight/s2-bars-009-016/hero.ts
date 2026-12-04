import { beat } from '../../../cursor/fight/plain'
import { heroRound1 } from '../../../cursor/fight/round1'
import type { At, Draw, Where } from '../contract'
import { heroShape } from '../kit/hero'

const WEAR = [beat(14, 2.5), beat(15, 2.5), beat(16, 1)] as const
const hero = (a: At) => heroRound1(beat(a.bar, a.beat))
const wear = (a: At): number => WEAR.filter((b) => beat(a.bar, a.beat) >= b).length

export const draw: Draw = (a, out) => heroShape(hero(a).state.pose, { limbs: 0, wear: wear(a) }, out)

export const spot: Where = (a) => {
  const [x, y, z] = hero(a).at
  return { x, y, z }
}
