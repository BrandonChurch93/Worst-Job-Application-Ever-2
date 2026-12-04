// FIGHT SCENE, THE FRENZY, the hero layer. The fight helper's cell. FIRST PASS: BLOCKING.
// What he does on every beat of these bars is written once, for bars 17 to 41 together, in ../kit/fight-hero-keys.ts (so that each border is one frame of
// one track); his body is acting's (../kit/hero.ts). This cell hands the pose of the frame over and says where he is.
import type { At, Draw, Where } from '../contract'
import { drawHero, spotHero } from '../kit/fight-hero-draw'
import { HERO_CONTACTS, heroShots } from '../kit/fight-hero-keys'

export const draw: Draw = (at, out) => drawHero(at, out)
export const spot: Where = (at) => spotHero(at)
// For the layer that draws his hand blasts (the finish helper's beams cell reads these two; this cell draws no blast itself):
// `shots`: each blast in flight at this frame: its place on the page, how high, how far it has come (0 to 1), and the frame it lands.
// `blasts`: where and on which frame each blast lands, for the burst after the shot has landed.
export const shots = (at: At) => heroShots(at.n)
export const blasts = HERO_CONTACTS.filter((c) => c.kind === 'blast')
