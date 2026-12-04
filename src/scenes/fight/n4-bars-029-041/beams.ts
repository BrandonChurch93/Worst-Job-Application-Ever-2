// THE SECOND PLAN, bars 29 to 41 of the 53, the beams layer. A thin cell of wiring's: it calls the finish helper's function (kit/blows29.ts) and nothing else.
// It is handed the second clock, the place of each blow he lands and of each blow he takes as the keeper's keys give it by its name in the music,
// his place from the hero cell beside it and the camera's lens of the frame. Behind the finish helper's own switch in its file, off as committed.
import { plan53 } from '../clock/now'
import type { Draw } from '../contract'
import { lightsOfEven, type Touch } from '../kit/blows29'
import { EVEN_CONTACTS, EVEN_TAKEN } from '../kit/fight-hero-even'
import { lensPlan53 } from '../kit/lens53'
import * as hero from './hero'

const CLOCK = { at: plan53.at, fps: plan53.GRID.fps }
const PLACES: Record<string, Touch> = Object.fromEntries([...EVEN_CONTACTS, ...EVEN_TAKEN].map((c) => [c.at, { x: c.x, y: c.y, z: c.z }]))

export const draw: Draw = (at, out) => {
  for (const s of lightsOfEven(at.n, CLOCK, { at: PLACES, he: hero.spot(at), pose: lensPlan53(at.n) })) out.push(s)
}
