// FIGHT SCENE, THE WALK UP AND THE WAKING, the hero layer. The fight helper's cell. FIRST PASS: BLOCKING.
// What he does on every beat of these bars is written once, for bars 17 to 41 together, in ../kit/fight-hero-keys.ts (so that each border is one frame of
// one track); his body is acting's (../kit/hero.ts). This cell hands the pose of the frame over and says where he is.
import type { Draw, Where } from '../contract'
import { drawHero, spotHero } from '../kit/fight-hero-draw'

export const draw: Draw = (at, out) => drawHero(at, out)
export const spot: Where = (at) => spotHero(at)
