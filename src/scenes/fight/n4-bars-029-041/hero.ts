// THE SECOND PLAN, bars 29 to 41 of the 53, the hero layer. A thin cell of wiring's: it calls the keeper's two functions (kit/fight-hero-even.ts) and nothing else.
// The keeper's function answers for the bars it has keyed and gives null after them; nothing is drawn there until the next owner's function is called here.
import type { Draw, Where } from '../contract'
import { drawHeroEven, spotHeroEven } from '../kit/fight-hero-even'

export const draw: Draw = (at, out) => drawHeroEven({ n: at.n }, out)
export const spot: Where = (at) => spotHeroEven({ n: at.n })
