import { ENTRANCE } from './entrance'
import { HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// Running bars 9 to 16, the plain arrow against the whole machine. Every place of the machine is read from PLACES.
const P = PLACES
const F = HERO.flat
const IN = ENTRANCE[ENTRANCE.length - 1]!
const REST = [P.waking[0] + 55, P.waking[1] + 5] as const
const L = P.shoe[1][0] + 30
const N = P.shoe[2][1] - 37
const CATCH = [1525, 699] as const
const STOP = [1555, 540] as const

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
  { b: beat(10, 1.6), x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1, ease: 'out' },
  { b: beat(10, 2.5), x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 },
  { b: beat(10, 2.62), x: P.button[0] + 76, y: P.button[1] + 30, h: P.button[2] + 50, point: -55, up: 1 },
  { b: beat(10, 2.8), x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 },
  { b: beat(10, 3), x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 },
  { b: beat(10, 3.7), x: 1010, y: 610, h: 390, point: 360, up: 1, ease: 'out' },
  { b: beat(10, 4), x: 1000, y: 612, h: 380, point: 450, up: 1 },
  // R1-03: flat on the slab on 11.1, the look round the ring on 11.3, out to the right on 11.4.
  { b: beat(11, 1), x: 760, y: 720, h: F, point: 500, up: 0, ease: 'in' },
  { b: beat(11, 3), x: 760, y: 720, h: F, point: 500, up: 0 },
  { b: beat(11, 3.9), x: 760, y: 720, h: F, point: 860, up: 0, ease: 'smooth' },
  { b: beat(11, 4), x: 760, y: 720, h: F, point: 860, up: 0 },
  // R1-04: low and straight at the helm, a dead stop before the eye on 12.2, straight up on 12.3.
  { b: beat(12, 1), x: 850, y: 655, h: HERO.hand, point: 740, up: 1, ease: 'in' },
  { b: beat(12, 2), x: P.eye[0] - 78, y: P.eye[1] + 4, h: P.eye[2], point: 720, up: 1 },
  { b: beat(12, 3), x: P.eye[0] - 78, y: P.eye[1] + 4, h: P.eye[2], point: 720, up: 1 },
  { b: beat(12, 3.4), x: P.eye[0] - 82, y: P.eye[1] + 4, h: 430, point: 810, up: 1, ease: 'out' },
  // R1-05: the hang before the helm, the bolt to the far left, one lap of the horseshoe two body lengths and more ahead of the beam's foot until it catches him: down the left side inside the pane, across the near side in front of the machine just before 14.1, up the right side. Caught on 14.2+, one skip on 14.3, flat and still on 14.4.
  { b: beat(13, 1), x: P.eye[0] - 46, y: P.eye[1] + 4, h: 330, point: 740, up: 1, ease: 'smooth' },
  { b: beat(13, 2), x: P.eye[0] - 46, y: P.eye[1] + 4, h: 330, point: 740, up: 1 },
  { b: beat(13, 2.5), x: 480, y: 345, h: 130, point: 900, up: 1, ease: 'in' },
  { b: beat(13, 2.6), x: 425, y: 395, h: 120, point: 960, up: 1 },
  { b: beat(13, 3.4), x: L + 63, y: 745, h: 115, point: 1000, up: 1 },
  { b: beat(13, 4.5), x: 940, y: N, h: 110, point: 1080, up: 1 },
  { b: beat(14, 1.6), x: 1440, y: 862, h: 105, point: 1150, up: 1 },
  { b: beat(14, 2.5), x: CATCH[0], y: CATCH[1] - 100, h: 100, point: 1170, up: 1 },
  { b: beat(14, 3), x: 1545, y: 565, h: 8, point: 1850, up: 0.5 },
  { b: beat(14, 3.5), x: 1552, y: 548, h: 50, point: 2210, up: 0.3, ease: 'out' },
  { b: beat(14, 4), x: STOP[0], y: STOP[1], h: F, point: 2250, up: 0, ease: 'in' },
  // R1-06: the slam on 15.1 and his dart up along the right pane, thrown up and back by the slab on 15.2+.
  { b: beat(15, 1), x: STOP[0], y: STOP[1], h: F, point: 2250, up: 0 },
  { b: beat(15, 1.7), x: STOP[0] - 5, y: 420, h: 170, point: 2250, up: 1, ease: 'out' },
  { b: beat(15, 2.5), x: STOP[0] - 10, y: 400, h: 150, point: 2250, up: 1 },
  // R1-07: the top of his arc over the machine's back on 15.3, drifting left, high at the left on 15.4, the bat on 16.1, through the left pane on 16.2+, to rest two hand's breadths short of where he will wake.
  { b: beat(15, 3), x: P.hull[0] + 30, y: P.hull[1] + 5, h: 640, point: 2440, up: 1, ease: 'out' },
  { b: beat(15, 4), x: 836, y: 596, h: 600, point: 2530, up: 1 },
  { b: beat(16, 1), x: P.bat[0], y: P.bat[1], h: P.bat[2], point: 2620, up: 1, ease: 'in' },
  { b: beat(16, 2.5), x: P.pane[0], y: 545, h: 45, point: 3200, up: 0.4 },
  { b: beat(16, 3), x: REST[0], y: REST[1], h: F, point: 3240, up: 0, ease: 'out' },
  // R1-08: he lies where he fell and only stirs: a roll of his point, one try to lift it on 16.4, down again on the bar line exactly as he landed.
  { b: beat(16, 3.5), x: REST[0] + 2, y: REST[1], h: F, point: 3234, up: 0.05 },
  { b: beat(16, 4), x: REST[0] - 2, y: REST[1] + 1, h: F + 3, point: 3246, up: 0.14 },
  { b: beat(16, 4.5), x: REST[0], y: REST[1], h: F + 1, point: 3238, up: 0.04 },
  { b: beat(17, 1), x: REST[0], y: REST[1], h: F, point: 3240, up: 0 }
]

export const heroRound1 = (b: number): Hero => plainHero(ROUND1, b)
