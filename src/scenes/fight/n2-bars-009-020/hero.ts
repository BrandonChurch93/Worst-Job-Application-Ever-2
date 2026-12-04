// THE SECOND PLAN, bars 9 to 20 of the 53, the hero layer. A thin cell of wiring's: it calls acting's function (cursor/fight/beating.ts) and nothing else.
import { heroBeating, wearBeating } from '../../../cursor/fight/beating'
import { beat } from '../../../cursor/fight/plain'
import type { At, Draw, Where } from '../contract'
import { heroShape } from '../kit/hero'

const b = (a: At): number => beat(a.bar, a.beat)

export const draw: Draw = (a, out) => heroShape(heroBeating(b(a)).state.pose, { limbs: 0, wear: wearBeating(b(a)) }, out)

export const spot: Where = (a) => {
  const [x, y, z] = heroBeating(b(a)).at
  return { x, y, z }
}
