import { CURSOR, HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// Running bars 5 to 8. EN-01: his point touches the button and the tear-out shoves him to the lower left. EN-02: his point follows the button up, steeper on each beat. EN-03: not seen. EN-04: still on the roar, his point turns to the deck, and on 8.4 he goes.
const S = PLACES.socket
const LAY = [S[0] - 78, S[1] + 34] as const
const F = HERO.flat

export const ENTRANCE: readonly PlainKey[] = [
  { b: beat(5, 1), x: S[0] + 18, y: S[1] + 62, h: F, point: CURSOR, up: 0 },
  { b: beat(5, 1.5), x: LAY[0], y: LAY[1], h: F, point: 62, up: 0, ease: 'out' },
  { b: beat(6, 1), x: LAY[0], y: LAY[1], h: F, point: 62, up: 0 },
  { b: beat(6, 1.4), x: LAY[0], y: LAY[1], h: F, point: 64, up: 0.16, ease: 'out' },
  { b: beat(6, 2), x: LAY[0], y: LAY[1], h: F, point: 64, up: 0.16 },
  { b: beat(6, 2.4), x: LAY[0], y: LAY[1], h: F, point: 67, up: 0.32, ease: 'out' },
  { b: beat(6, 3), x: LAY[0], y: LAY[1], h: F, point: 67, up: 0.32 },
  { b: beat(6, 3.4), x: LAY[0], y: LAY[1], h: F, point: 70, up: 0.48, ease: 'out' },
  { b: beat(6, 4), x: LAY[0], y: LAY[1], h: F, point: 70, up: 0.48 },
  { b: beat(6, 4.4), x: LAY[0], y: LAY[1], h: F, point: 74, up: 0.64, ease: 'out' },
  { b: beat(8, 2), x: LAY[0], y: LAY[1], h: F, point: 74, up: 0.64 },
  { b: beat(8, 4), x: LAY[0], y: LAY[1], h: HERO.hand, point: 22, up: 1, ease: 'smooth' },
  { b: beat(9, 1), x: LAY[0] + 150, y: LAY[1] - 40, h: HERO.hand, point: 12, up: 1, ease: 'in' }
]

export const heroEntrance = (b: number): Hero => plainHero(ENTRANCE, b)
