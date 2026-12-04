import { ENTRANCE } from './entrance'
import { HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// Running bars 9 to 16, the plain arrow against the whole machine. Every place of the machine is read from PLACES.
const P = PLACES
const F = HERO.flat
const IN = ENTRANCE[ENTRANCE.length - 1]!
const REST = [P.waking[0] + 55, P.waking[1] + 5] as const

export const ROUND1: readonly PlainKey[] = [
  // R1-01: in fast in sharp zigzags, a corner on 9.1+ and on 9.2+, a dead stop on 9.3, on 9.4 in between the forelegs.
  { ...IN },
  { b: beat(9, 1.5), x: 840, y: 800, h: 190, point: 100, up: 1 },
  { b: beat(9, 2.5), x: 905, y: 660, h: 70, point: -30, up: 1 },
  { b: beat(9, 3), x: 925, y: 600, h: 120, point: 30, up: 1 },
  { b: beat(9, 4), x: 925, y: 600, h: 120, point: 30, up: 1 },
  { b: beat(9, 4.6), x: P.gap[0], y: P.gap[1], h: 55, point: 0, up: 1, ease: 'in' },
  // R1-02: up over the near rim on 10.1, the hover over the button, the click on 10.2+, flung up and left by the glass on 10.3, batted down and out on 10.4.
  { b: beat(10, 1), x: P.rim[0], y: P.rim[1], h: P.rim[2] + 60, point: 60, up: 1 },
  { b: beat(10, 1.6), x: P.button[0] - 20, y: P.button[1] + 10, h: P.button[2] + 62, point: -55, up: 1, ease: 'out' },
  { b: beat(10, 2.5), x: P.button[0] - 20, y: P.button[1] + 10, h: P.button[2] + 62, point: -55, up: 1 },
  { b: beat(10, 2.62), x: P.button[0] - 14, y: P.button[1] + 10, h: P.button[2] + 50, point: -55, up: 1 },
  { b: beat(10, 2.8), x: P.button[0] - 20, y: P.button[1] + 10, h: P.button[2] + 62, point: -55, up: 1 },
  { b: beat(10, 3), x: P.button[0] - 20, y: P.button[1] + 10, h: P.button[2] + 62, point: -55, up: 1 },
  { b: beat(10, 3.7), x: 1010, y: 610, h: 390, point: 360, up: 1, ease: 'out' },
  { b: beat(10, 4), x: 1000, y: 612, h: 380, point: 450, up: 1 },
  // R1-03: flat on the slab on 11.1, the look round the ring on 11.3, out to the right on 11.4.
  { b: beat(11, 1), x: 760, y: 720, h: F, point: 500, up: 0, ease: 'in' },
  { b: beat(11, 3), x: 760, y: 720, h: F, point: 500, up: 0 },
  { b: beat(11, 3.9), x: 760, y: 720, h: F, point: 860, up: 0, ease: 'smooth' },
  { b: beat(11, 4), x: 760, y: 720, h: F, point: 860, up: 0 },
  // R1-04: low and straight at the helm, a dead stop before the eye on 12.2, straight up on 12.3.
  { b: beat(12, 1), x: 850, y: 655, h: HERO.hand, point: 740, up: 1, ease: 'in' },
  { b: beat(12, 2), x: P.eye[0] - 34, y: P.eye[1] + 4, h: P.eye[2], point: 720, up: 1 },
  { b: beat(12, 3), x: P.eye[0] - 34, y: P.eye[1] + 4, h: P.eye[2], point: 720, up: 1 },
  { b: beat(12, 3.4), x: P.eye[0] - 40, y: P.eye[1] + 4, h: 430, point: 810, up: 1, ease: 'out' },
  // R1-05: the hang before the helm, the bolt to the far rim and along it to the left, round the far left corner on 14.1, down the left side, the beam at his tail on 14.2+, the spin, one skip on 14.3, the slide to a stop on 14.4.
  { b: beat(13, 1), x: P.eye[0] - 46, y: P.eye[1] + 4, h: 330, point: 740, up: 1, ease: 'smooth' },
  { b: beat(13, 2), x: P.eye[0] - 46, y: P.eye[1] + 4, h: 330, point: 740, up: 1 },
  { b: beat(13, 2.5), x: 880, y: P.rims.far + 30, h: 130, point: 880, up: 1, ease: 'in' },
  { b: beat(14, 1), x: P.rims.left + 30, y: P.rims.far + 40, h: 120, point: 900, up: 1 },
  { b: beat(14, 1.3), x: P.rims.left, y: P.rims.far + 130, h: 115, point: 980, up: 1 },
  { b: beat(14, 2.5), x: P.rims.left + 25, y: 730, h: 100, point: 990, up: 1 },
  { b: beat(14, 3), x: 270, y: 820, h: 8, point: 1710, up: 0.5 },
  { b: beat(14, 3.5), x: 380, y: 880, h: 70, point: 2070, up: 0.3, ease: 'out' },
  { b: beat(14, 4), x: 470, y: 920, h: F, point: 2160, up: 0, ease: 'in' },
  { b: beat(14, 4.8), x: 530, y: 940, h: F, point: 2175, up: 0, ease: 'out' },
  // R1-06: up and away to the upper left on 15.1, thrown up by the slab on 15.2+.
  { b: beat(15, 1), x: 530, y: 940, h: F, point: 2175, up: 0 },
  { b: beat(15, 1.7), x: 400, y: 790, h: 170, point: 2290, up: 1, ease: 'out' },
  { b: beat(15, 2.5), x: 390, y: 780, h: 150, point: 2290, up: 1 },
  // R1-07: the limp hang on 15.3, the bat on 16.1, through the left pane on 16.2+, to rest two hand's breadths short of where he will wake.
  { b: beat(15, 3), x: 830, y: 600, h: 640, point: 2440, up: 1, ease: 'out' },
  { b: beat(15, 4), x: 836, y: 596, h: 600, point: 2530, up: 1 },
  { b: beat(16, 1), x: P.bat[0], y: P.bat[1], h: P.bat[2], point: 2620, up: 1, ease: 'in' },
  { b: beat(16, 2.5), x: P.pane[0], y: 545, h: 45, point: 3200, up: 0.4 },
  { b: beat(16, 3), x: REST[0], y: REST[1], h: F, point: 3240, up: 0, ease: 'out' },
  // R1-08: he does not move.
  { b: beat(17, 1), x: REST[0], y: REST[1], h: F, point: 3240, up: 0 }
]

export const heroRound1 = (b: number): Hero => plainHero(ROUND1, b)
