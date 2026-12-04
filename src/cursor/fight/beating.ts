import { ENTRANCE } from './entrance'
import { HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// The plain arrow in the first twelve bars of the longer fight, counted in that plan's own bars. Two stretches so far: 9.1 to 11.1 and 18.1 to 21.1. Nothing draws from this file until a scene asks for it.
const P = PLACES
const F = HERO.flat
const IN = ENTRANCE[ENTRANCE.length - 1]!
const OVER = { x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 } as const
const TOP = { x: 1010, y: 610, h: 390 } as const
const MET = { x: 1000, y: 612, h: 380, point: 450 } as const
const SLAB = { x: 760, y: 720, point: MET.point + 770 } as const

export const BEATING_AT = {
  click: beat(9, 3), flung: beat(9, 3.5), held: beat(9, 4.2), struck: beat(10, 2), down: beat(10, 2.5), flat: beat(11, 1),
  high: beat(18, 1), sinks: beat(18, 3), batted: beat(20, 2.5), glass: beat(21, 1)
} as const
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
  { b: beat(10, 1), x: TOP.x - 6, y: TOP.y + 1, h: TOP.h + 8, point: 420, up: 1, ease: 'smooth' },
  { b: beat(10, 1.7), x: MET.x + 1, y: MET.y, h: MET.h + 8, point: 446, up: 1, ease: 'smooth' },
  { b: T.struck, ...MET, up: 1 },
  { b: T.down, ...SLAB, h: F, up: 0 },
  { b: T.flat, ...SLAB, h: F, up: 0 }
]

const HIGH = { x: P.hull[0] + 30, y: P.hull[1] + 5, h: 640, point: 2440 } as const
const CREST = { x: HIGH.x - 20, y: HIGH.y + 1, h: HIGH.h + 10, point: HIGH.point + 20 } as const
const BAT = { x: P.bat[0], y: P.bat[1], h: P.bat[2], point: CREST.point + 160 } as const
const PANE = { x: P.pane[0], y: 545, h: 45, point: BAT.point + 220, up: 0.4 } as const
const SINK = 16, FLY = 10, ARC = 30
const mix = (a: number, b: number, t: number): number => a + (b - a) * t
const sinking: PlainKey[] = Array.from({ length: SINK }, (_, n) => {
  const t = (n + 1) / SINK, drift = t * t * (3 - 2 * t)
  return { b: mix(T.sinks, T.batted, t), x: mix(CREST.x, BAT.x, drift), y: mix(CREST.y, BAT.y, drift), h: mix(CREST.h, BAT.h, t * t), point: mix(CREST.point, BAT.point, t), up: 1 }
})
const flying: PlainKey[] = Array.from({ length: FLY }, (_, n) => {
  const t = (n + 1) / FLY
  return { b: mix(T.batted, T.glass, t), x: mix(BAT.x, PANE.x, t), y: mix(BAT.y, PANE.y, t), h: mix(BAT.h, PANE.h, t) + ARC * 4 * t * (1 - t), point: mix(BAT.point, PANE.point, t), up: mix(1, PANE.up, t) }
})

export const KNOCKDOWN: readonly PlainKey[] = [
  { b: T.high, ...HIGH, up: 1 },
  { b: T.sinks, ...CREST, up: 1, ease: 'smooth' },
  ...sinking,
  ...flying
]

export const BEATING: readonly PlainKey[] = [...BLOW1, ...KNOCKDOWN]

export const heroBeating = (b: number): Hero => plainHero(BEATING, b)
