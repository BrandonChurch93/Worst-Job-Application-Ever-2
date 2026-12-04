// THE SECOND PLAN, bars 29 to 41 of the 53, the beams layer. A thin cell of wiring's: up to the end of bar 34 it calls the finish helper's function
// of the even fight (kit/blows29.ts), from bar 35 the finish helper's function of the later bars (kit/lights35.ts), and nothing else.
// It hands over the second clock, the place of each blow he lands and of each blow he takes as the keeper's keys give it by its name in the music,
// his place from the hero cell beside it, the place between his hands where the body's kit or the rig gives one, the keeper's ball and glow of bar 33,
// the frames the machine's eye gutters after his kick with the eye's place on each (the second machine helper's function, kit/machine-even.ts),
// and the camera's lens of the frame.
// Each of the two functions stands behind the finish helper's own switch in its file, off as committed.
import { beat } from '../../../cursor/fight/plain'
import { SECOND_AT, heroSecond, secondGlow } from '../../../cursor/fight/second'
import { palmsAt } from '../../../cursor/stand/rig'
import { plan53 } from '../clock/now'
import type { At, Draw } from '../contract'
import { lightsOfEven, type Touch } from '../kit/blows29'
import { EVEN_CONTACTS, EVEN_TAKEN, heroEvenAt, heroEvenGlow, heroEvenShots } from '../kit/fight-hero-even'
import { heroPalms } from '../kit/hero'
import { lensPlan53 } from '../kit/lens53'
import { lightsOfLate } from '../kit/lights35'
import { evenGutters } from '../kit/machine-even'
import * as hero from './hero'

const CLOCK = { at: plan53.at, fps: plan53.GRID.fps }
const PLACES: Record<string, Touch> = Object.fromEntries([...EVEN_CONTACTS, ...EVEN_TAKEN].map((c) => [c.at, { x: c.x, y: c.y, z: c.z }]))
const LATE = plan53.at('35.1'), GATHERS = plan53.at('33.3'), FIRED = plan53.at('33.4')
const b = (a: At): number => beat(a.bar, a.beat)
// The list is made on the first asking, so nothing of it runs while the 55-bar cut plays.
let gutters: ReturnType<typeof evenGutters> | null = null
const guttering = (): ReturnType<typeof evenGutters> => (gutters ??= evenGutters({ at: plan53.at, today: plan53.today }))
// The place between his hands in bar 33, from the keeper's pose of the frame, only while the light gathers there and the ball flies.
const gathered = (n: number): { x: number; y: number; z: number } | null => {
  const s = n >= GATHERS && n <= FIRED ? heroEvenAt(n) : null
  return s ? heroPalms(s.pose, { limbs: 1, fist: 1, wear: s.wear, leftArmLow: s.lowArm, spent: s.spent }) : null
}

export const draw: Draw = (at, out) => {
  const pose = lensPlan53(at.n)
  if (at.n < LATE) {
    const who = { at: PLACES, he: hero.spot(at), palms: gathered(at.n), glow: heroEvenGlow(at.n), shot: heroEvenShots(at.n)[0] ?? null, plate: PLACES['33.4'] ?? null, gutters: guttering(), pose }
    for (const s of lightsOfEven(at.n, CLOCK, who)) out.push(s)
    return
  }
  // Bars 35 to 41: his middle, the deck under his feet, the place between his cupped hands and how strongly they glow, and the place on the helm
  // his blast goes into, which is the place of his palms on the blast's own beat. What no owner's function gives yet is left out, and draws nothing.
  const p = heroSecond(b(at)), palms = palmsAt(p), plate = palmsAt(heroSecond(SECOND_AT.blast))
  const who = {
    he: hero.spot(at),
    deck: { x: p.x, y: p.y, z: p.ground },
    palms: palms ? { x: palms.x, y: palms.y, z: palms.z } : null,
    glow: secondGlow(b(at)),
    plate: plate ? { x: plate.x, y: plate.y, z: plate.z } : null,
    pose
  }
  for (const s of lightsOfLate(at.n, CLOCK, who)) out.push(s)
}
