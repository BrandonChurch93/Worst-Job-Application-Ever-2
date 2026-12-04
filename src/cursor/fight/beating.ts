import { GRID } from '../../scenes/fight/clock/table'
import { POSES, STAND } from '../stand/rig'
import { ENTRANCE } from './entrance'
import { CURSOR, HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// His plain-arrow keys for the first twelve bars of the longer fight, counted in that plan's own bars. Two stretches so far: 9.1 to 11.1 and 18.1 to 21.1. A hit is keyed on the whole picture nearest its beat, so he rests in that picture and is away in the next. Nothing draws from this file until a scene asks for it.
const P = PLACES
const F = HERO.flat
const FRAMES = GRID.beatSeconds * GRID.fps
const SLACK = 0.02, STILL = 1.5 / FRAMES
const picture = (b: number, slack: number): number => (Math.round(b * FRAMES) + slack) / FRAMES
const mix = (a: number, b: number, t: number): number => a + (b - a) * t

export const BEATING_PLACE = { slam: { x: 1000, y: 612, h: 95 }, swipe: { x: 1025, y: 880, h: 162 }, lands: { x: 330, y: 522, h: F } } as const
const WHEN = {
  click: beat(9, 3), flung: beat(9, 4), held: beat(9, 4.7), struck: beat(10, 2.5), flat: beat(11, 1),
  high: beat(18, 1), sinks: beat(18, 3), batted: beat(20, 2.5), lands: beat(21, 1)
} as const
const STRUCK = picture(WHEN.struck, SLACK), DOWN = STRUCK + 0.9 / FRAMES
const BATTED = picture(WHEN.batted, SLACK), LANDS = picture(WHEN.lands, -SLACK)

const IN = ENTRANCE[ENTRANCE.length - 1]!
const OVER = { x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 } as const
const TALL = HERO.scale * (STAND.tip[1] - POSES.lying.hip[1]), ASIDE = HERO.scale * (STAND.tip[0] - POSES.lying.hip[0])
const LEANS = 0.5, SLAM = BEATING_PLACE.slam
const UNDER = {
  x: SLAM.x - ASIDE, y: SLAM.y + TALL * Math.cos((LEANS * Math.PI) / 2), h: SLAM.h - TALL * Math.sin((LEANS * Math.PI) / 2), point: CURSOR + 360, up: LEANS
} as const

export const BLOW1: readonly PlainKey[] = [
  { ...IN },
  { b: beat(9, 1.6), x: P.rim[0], y: P.rim[1], h: P.rim[2] + 60, point: 60, up: 1 },
  { b: beat(9, 2), ...OVER, ease: 'out' },
  { b: WHEN.click - 0.12, ...OVER },
  { b: WHEN.click, ...OVER, x: OVER.x + 6, h: OVER.h - 12 },
  { b: WHEN.click + 0.18, ...OVER },
  { b: WHEN.flung, ...OVER },
  { b: WHEN.flung + 0.3, x: OVER.x - 60, y: OVER.y + 50, h: OVER.h + 105, point: 150, up: 1, ease: 'out' },
  { b: WHEN.held - 0.15, x: UNDER.x + 55, y: UNDER.y + 6, h: UNDER.h + 6, point: UNDER.point - 30, up: 0.55, ease: 'in' },
  { b: WHEN.held, ...UNDER, ease: 'out' },
  { b: WHEN.held + 0.8, ...UNDER, x: UNDER.x - 2, h: UNDER.h - 4, ease: 'smooth' },
  { b: STRUCK - STILL, ...UNDER, ease: 'smooth' },
  { b: STRUCK, ...UNDER },
  { b: DOWN, ...UNDER, h: F, up: 0 },
  { b: WHEN.flat, ...UNDER, h: F, up: 0 }
]

const LAND = { ...BEATING_PLACE.lands, point: 2880, up: 0 } as const
const SWIPE = BEATING_PLACE.swipe
const AHEAD = 20, FIRST = 26, EASES = 8, LOFT = 190, SLOWS = 0.25, SHORT = 4.5, SINK = 16
const REACH = Math.hypot(LAND.x - SWIPE.x, LAND.y - SWIPE.y)
const BAT = { x: mix(SWIPE.x, LAND.x, AHEAD / REACH), y: mix(SWIPE.y, LAND.y, AHEAD / REACH), h: SWIPE.h, point: LAND.point - 260 } as const
const CREST = { x: BAT.x + 40, y: BAT.y - 10, h: BAT.h + 400, point: BAT.point - 160 } as const
const HIGH = { x: CREST.x + 20, y: CREST.y - 1, h: CREST.h - 10, point: CREST.point - 20 } as const
const sinking: PlainKey[] = Array.from({ length: SINK }, (_, n) => {
  const t = (n + 1) / SINK, drift = t * t * (3 - 2 * t)
  return { b: mix(WHEN.sinks, BATTED - SLOWS, t), x: mix(CREST.x, BAT.x, drift), y: mix(CREST.y, BAT.y, drift), h: mix(CREST.h, BAT.h + SHORT, t), point: mix(CREST.point, BAT.point, t), up: 1 }
})

const LONG = (LANDS - BATTED) * FRAMES, WAY = REACH - AHEAD
const EXTRA = (LONG * FIRST - WAY) / (LONG * (1 - 1 / (2 * EASES)) - EASES / 2), PACE = FIRST - EXTRA * (1 - 1 / (2 * EASES))
const gone = (n: number): number => (n < EASES ? PACE * n + EXTRA * (n - (n * n) / (2 * EASES)) : PACE * n + (EXTRA * EASES) / 2)
const flown = (n: number): PlainKey => {
  if (n >= LONG) return { b: LANDS, ...LAND }
  const t = n / LONG, u = gone(n) / WAY
  return { b: BATTED + n / FRAMES, x: mix(BAT.x, LAND.x, u), y: mix(BAT.y, LAND.y, u), h: mix(BAT.h, LAND.h, t) + LOFT * 4 * t * (1 - t), point: mix(BAT.point, LAND.point, t), up: mix(1, LAND.up, t) }
}
const flying: PlainKey[] = [...Array.from({ length: Math.ceil(LONG) - 1 }, (_, n) => flown(n + 1)), flown(LONG)]
const PANE = EASES + (WAY * ((BAT.x - P.pane[0]) / (BAT.x - LAND.x)) - gone(EASES)) / PACE

export const KNOCKDOWN: readonly PlainKey[] = [
  { b: WHEN.high, ...HIGH, up: 1 },
  { b: WHEN.sinks, ...CREST, up: 1, ease: 'smooth' },
  ...sinking,
  { b: BATTED - STILL, ...BAT, up: 1, ease: 'out' },
  { b: BATTED, ...BAT, up: 1 },
  ...flying
]

export const BEATING_AT = { ...WHEN, glass: BATTED + PANE / FRAMES } as const

export const BEATING: readonly PlainKey[] = [...BLOW1, ...KNOCKDOWN]

export const heroBeating = (b: number): Hero => plainHero(BEATING, b)
