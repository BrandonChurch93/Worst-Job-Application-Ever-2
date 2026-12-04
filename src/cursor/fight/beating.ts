import { ENTRANCE } from './entrance'
import { HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// His plain-arrow keys for the first twelve bars of the longer fight, counted in that plan's own bars. Two stretches so far: 9.1 to 11.1 and 18.1 to 21.1. `glass` is when his middle is on the left pane; `lands` is where the next stretch takes him up. Nothing draws from this file until a scene asks for it.
const P = PLACES
const F = HERO.flat
const IN = ENTRANCE[ENTRANCE.length - 1]!
const OVER = { x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 } as const
const TOP = { x: 1010, y: 610, h: 390 } as const
const MET = { x: 1000, y: 612, h: 380, point: 450 } as const
const SLAB = { x: 760, y: 720, point: MET.point + 770 } as const

const SWIPE = { x: P.bat[0], y: P.bat[1], h: P.bat[2] } as const
const LAND = { x: 330, y: 522, h: F, point: 2880, up: 0 } as const
const WHEN = {
  click: beat(9, 3), flung: beat(9, 4), held: beat(9, 4.7), struck: beat(10, 2.5), down: beat(10, 3), flat: beat(11, 1),
  high: beat(18, 1), sinks: beat(18, 3), batted: beat(20, 2.5), lands: beat(21, 1)
} as const
const PANE = (SWIPE.x - P.pane[0]) / (SWIPE.x - LAND.x)

export const BEATING_AT = { ...WHEN, glass: WHEN.batted + (WHEN.lands - WHEN.batted) * PANE } as const
const T = BEATING_AT

export const BLOW1: readonly PlainKey[] = [
  { ...IN },
  { b: beat(9, 1.6), x: P.rim[0], y: P.rim[1], h: P.rim[2] + 60, point: 60, up: 1 },
  { b: beat(9, 2), ...OVER, ease: 'out' },
  { b: T.click - 0.12, ...OVER },
  { b: T.click, ...OVER, x: OVER.x + 6, h: OVER.h - 12 },
  { b: T.click + 0.18, ...OVER },
  { b: T.flung, ...OVER },
  { b: T.held, ...TOP, point: 360, up: 1, ease: 'out' },
  { b: T.held + 0.8, x: TOP.x - 6, y: TOP.y + 1, h: TOP.h + 8, point: 420, up: 1, ease: 'smooth' },
  { b: T.struck - 0.3, x: MET.x + 1, y: MET.y, h: MET.h + 8, point: 446, up: 1, ease: 'smooth' },
  { b: T.struck, ...MET, up: 1 },
  { b: T.down, ...SLAB, h: F, up: 0 },
  { b: T.flat, ...SLAB, h: F, up: 0 }
]

const BAT = { ...SWIPE, point: LAND.point - 260 } as const
const CREST = { x: SWIPE.x + 310, y: SWIPE.y - 24, h: SWIPE.h + 400, point: BAT.point - 160 } as const
const HIGH = { x: CREST.x + 20, y: CREST.y - 1, h: CREST.h - 10, point: CREST.point - 20 } as const
const SINK = 16, FLY = 25, LOFT = 158, SLOWS = 0.25, SHORT = 4.5
const mix = (a: number, b: number, t: number): number => a + (b - a) * t
const sinking: PlainKey[] = Array.from({ length: SINK }, (_, n) => {
  const t = (n + 1) / SINK, drift = t * t * (3 - 2 * t)
  return { b: mix(T.sinks, T.batted - SLOWS, t), x: mix(CREST.x, BAT.x, drift), y: mix(CREST.y, BAT.y, drift), h: mix(CREST.h, BAT.h + SHORT, t), point: mix(CREST.point, BAT.point, t), up: 1 }
})
const settled: PlainKey = { b: T.batted, ...BAT, up: 1, ease: 'out' }
const flown = (t: number, b: number): PlainKey => ({
  b, x: mix(BAT.x, LAND.x, t), y: mix(BAT.y, LAND.y, t),
  h: mix(BAT.h, LAND.h, t) + LOFT * 4 * t * (1 - t), point: mix(BAT.point, LAND.point, t), up: mix(1, LAND.up, t)
})
const flying: PlainKey[] = [
  ...Array.from({ length: FLY }, (_, n) => flown((n + 1) / FLY, n + 1 === FLY ? T.lands : mix(T.batted, T.lands, (n + 1) / FLY))),
  flown(PANE, T.glass)
].sort((a, b) => a.b - b.b)

export const KNOCKDOWN: readonly PlainKey[] = [
  { b: T.high, ...HIGH, up: 1 },
  { b: T.sinks, ...CREST, up: 1, ease: 'smooth' },
  ...sinking,
  settled,
  ...flying
]

export const BEATING: readonly PlainKey[] = [...BLOW1, ...KNOCKDOWN]

export const heroBeating = (b: number): Hero => plainHero(BEATING, b)
