// FIGHT SCENE, ROUND TWO, the hero layer. The fight helper's cell. FIRST PASS: BLOCKING.
// What he does on every beat of these bars is written once, for bars 17 to 41 together, in ../kit/fight-hero-keys.ts (so that each border is one frame of
// one track); his body is acting's (../kit/hero.ts). This cell hands the pose of the frame over and says where he is.
import type { At, Draw, Where } from '../contract'
import { drawHero, spotHero } from '../kit/fight-hero-draw'
import { at as clock } from '../clock'
import { HERO_CONTACTS, heroPoints, heroShots } from '../kit/fight-hero-keys'

export const draw: Draw = (at, out) => drawHero(at, out)
export const spot: Where = (at) => spotHero(at)
// For the layer that draws his hand blasts (the finish helper's beams cell reads these two; this cell draws no blast itself):
// `shots`: each blast in flight at this frame: its place on the page, how high, how far it has come (0 to 1), and the frame it lands.
// `blasts`: where and on which frame each blast lands, for the burst after the shot has landed.
export const shots = (at: At) => heroShots(at.n)
export const blasts = HERO_CONTACTS.filter((c) => c.kind === 'blast')
// For the machine's layer: where the cannon's torn end is while he has it (from the catch of 32.2+ to the throw of 32.4a, both with): the middle
// between his two hands, page pixels and pixels over the floor. Null on every other frame: on 32.4a it leaves his hands, toward page-right and up.
export const holds = (at: At): { x: number; y: number; z: number } | null => {
  if (at.n < clock('32.2+') || at.n > clock('32.4a')) return null
  const g = heroPoints(at.n)?.guard
  return g ? { x: g[0], y: g[1], z: g[2] } : null
}
