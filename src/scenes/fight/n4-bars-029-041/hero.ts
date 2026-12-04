// THE SECOND PLAN, bars 29 to 41 of the 53, the hero layer. A thin cell of wiring's: up to the end of bar 34 it calls the keeper's two functions
// (kit/fight-hero-even.ts), from bar 35 acting's function of those bars (cursor/fight/second.ts) through the body's kit, and nothing else.
// From bar 35 his look is the keeper's state of the last frame before it, handed on unchanged, with acting's fist; the crater under his waking
// place is asked for as the keeper's function asks for it. His place from bar 35 is his middle by the rig, not the ground under him.
import { beat } from '../../../cursor/fight/plain'
import { heroSecond, secondFist } from '../../../cursor/fight/second'
import { bodyAt } from '../../../cursor/stand/rig'
import { plan53 } from '../clock/now'
import type { At, Draw, Where } from '../contract'
import { drawHeroEven, heroEvenAt, spotHeroEven } from '../kit/fight-hero-even'
import { heroCrater, heroShape } from '../kit/hero'

const LATE = plan53.at('35.1'), CRATER = plan53.at('27.3+')
const b = (a: At): number => beat(a.bar, a.beat)
const kept = (): { limbs: number; wear: number; leftArmLow: boolean; spent: boolean } => {
  const s = heroEvenAt(LATE - 1)
  return { limbs: 1, wear: s?.wear ?? 0, leftArmLow: s?.lowArm ?? false, spent: s?.spent ?? false }
}

export const draw: Draw = (at, out) => {
  if (at.n < LATE) { drawHeroEven({ n: at.n }, out); return }
  heroCrater(at.n - CRATER, out)
  heroShape(heroSecond(b(at)), { ...kept(), fist: secondFist(b(at)) }, out)
}
export const spot: Where = (at) => (at.n < LATE ? spotHeroEven({ n: at.n }) : bodyAt(heroSecond(b(at))))
