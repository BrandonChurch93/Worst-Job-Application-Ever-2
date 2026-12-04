import { GRID } from '../../scenes/fight/clock/table'
import { POSES, STAND } from '../stand/rig'
import { ENTRANCE } from './entrance'
import { CURSOR, HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// His plain-arrow keys for the first twelve bars of the longer fight, counted in that plan's own bars. Keyed so far: 9.1 to 13.1 and 19.1 to 21.1. A hit is keyed on the whole picture nearest its beat. Every place under BEATING_PLACE and every moment under WHEN is one figure. Nothing draws from this file until a scene asks for it.
const P = PLACES
const F = HERO.flat
const FRAMES = GRID.beatSeconds * GRID.fps
const SLACK = 0.02, STILL = 1.5 / FRAMES, NEXT = 0.9 / FRAMES
const picture = (b: number, slack: number): number => (Math.round(b * FRAMES) + slack) / FRAMES
const mix = (a: number, b: number, t: number): number => a + (b - a) * t

export const BEATING_PLACE = {
  slam: { x: 1000, y: 612, h: 95 }, craters: [{ x: 880, y: 650 }, { x: 765, y: 620 }], swipe: { x: 1025, y: 880, h: 162 }, lands: { x: 330, y: 522, h: F }
} as const
const WHEN = {
  click: beat(9, 2.5), flung: beat(9, 3), under: beat(10, 1), struck: beat(10, 2.5), rises: beat(11, 1), stops: beat(11, 2.3),
  one: beat(11, 3), two: beat(11, 3.5), three: beat(11, 4), stirs: beat(12, 3), lifts: beat(12, 4), beam: beat(13, 1),
  falls: beat(19, 1), batted: beat(20, 2.5), lands: beat(21, 1)
} as const
const STRUCK = picture(WHEN.struck, SLACK), ONE = picture(WHEN.one, SLACK), TWO = picture(WHEN.two, SLACK), THREE = picture(WHEN.three, SLACK)
const BEAMED = picture(WHEN.beam, SLACK), BATTED = picture(WHEN.batted, SLACK), LANDS = picture(WHEN.lands, -SLACK)

const IN = ENTRANCE[ENTRANCE.length - 1]!
const OVER = { x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 } as const
const TALL = HERO.scale * (STAND.tip[1] - POSES.lying.hip[1]), ASIDE = HERO.scale * (STAND.tip[0] - POSES.lying.hip[0])
const UPRIGHT = CURSOR + 360
const LEANS = 0.5, SLAM = BEATING_PLACE.slam, TOSS = 160, FROM = { x: 55, y: 96 } as const
const UNDER = {
  x: SLAM.x - ASIDE, y: SLAM.y + TALL * Math.cos((LEANS * Math.PI) / 2), h: SLAM.h - TALL * Math.sin((LEANS * Math.PI) / 2), point: UPRIGHT, up: LEANS
} as const
const NEAR = { x: UNDER.x + FROM.x, y: UNDER.y + FROM.y } as const
const LAID = { x: UNDER.x, y: UNDER.y, h: F, point: UPRIGHT, up: 0 } as const

export const BLOW1: readonly PlainKey[] = [
  { ...IN },
  { b: beat(9, 1.6), x: P.rim[0], y: P.rim[1], h: P.rim[2] + 60, point: 60, up: 1 },
  { b: beat(9, 2), ...OVER, ease: 'out' },
  { b: WHEN.click - 0.12, ...OVER },
  { b: WHEN.click, ...OVER, x: OVER.x + 6, h: OVER.h - 12 },
  { b: WHEN.click + 0.18, ...OVER },
  { b: WHEN.flung, ...OVER },
  { b: WHEN.flung + 0.35, x: mix(OVER.x, NEAR.x, 0.7), y: mix(OVER.y, NEAR.y, 0.7), h: OVER.h + TOSS, point: 150, up: 1, ease: 'out' },
  { b: WHEN.under - 0.25, ...NEAR, h: UNDER.h, point: UNDER.point + 150, up: 0.2, ease: 'in' },
  { b: WHEN.under, x: UNDER.x, y: UNDER.y, h: UNDER.h, point: UNDER.point + 60, up: 0.3 },
  { b: WHEN.under + 0.6, ...UNDER, ease: 'smooth' },
  { b: STRUCK - STILL, ...UNDER },
  { b: STRUCK, ...UNDER },
  { b: STRUCK + NEXT, ...LAID },
  { b: WHEN.rises, ...LAID }
]

const C = BEATING_PLACE.craters
const STANDS = 15, HOP = 40, ROCKS = 14, STEPS = 4, LOOKS = 32, SLIDE = 9, TIPS = 6, STOOD = 11, SPUN = 360
const UP1 = WHEN.rises + 0.45
const waddle: PlainKey[] = Array.from({ length: STEPS }, (_, n) => {
  const t = (n + 1) / STEPS
  return { b: mix(UP1, WHEN.stops, t), x: mix(UNDER.x, C[0].x, t), y: mix(UNDER.y, C[0].y, t), h: STANDS, point: UPRIGHT + (n === STEPS - 1 ? 0 : n % 2 ? -ROCKS : ROCKS), up: 1, ease: 'smooth' }
})
const STOPS = { x: C[0].x, y: C[0].y, h: STANDS, point: UPRIGHT, up: 1 } as const
const SKY = UPRIGHT + 90 - CURSOR
const slid = (n: number): number => (n >= SLIDE ? 1 : (n * SLIDE - (n * (n - 1)) / 2) / ((SLIDE * (SLIDE + 1)) / 2))
const tipped = (n: number): number => {
  const t = Math.min(1, Math.max(0, (n - (STOOD - TIPS)) / TIPS))
  return t * t * (3 - 2 * t)
}
const skid: PlainKey[] = Array.from({ length: STOOD }, (_, k) => {
  const n = k + 1
  return { b: TWO + n / FRAMES, x: mix(C[0].x, C[1].x, slid(n)), y: mix(C[0].y, C[1].y, slid(n)), h: mix(F, STANDS, tipped(n)), point: SKY + SPUN * slid(n) + (UPRIGHT - SKY) * tipped(n), up: tipped(n) }
})
const TOTTERS = { x: C[1].x, y: C[1].y, h: STANDS, point: UPRIGHT + SPUN, up: 1 } as const
const SPENT = { ...TOTTERS, h: F, up: 0 } as const

export const ROCKETS: readonly PlainKey[] = [
  { b: UP1, ...LAID, h: STANDS, up: 1, ease: 'smooth' },
  ...waddle,
  { b: WHEN.stops + 0.2, ...STOPS, point: UPRIGHT + LOOKS, ease: 'smooth' },
  { b: WHEN.stops + 0.38, ...STOPS, point: UPRIGHT - LOOKS, ease: 'smooth' },
  { b: WHEN.stops + 0.52, ...STOPS, point: SKY, ease: 'smooth' },
  { b: ONE - STILL, ...STOPS, point: SKY, h: STANDS + HOP, ease: 'out' },
  { b: ONE, ...STOPS, point: SKY, h: STANDS + HOP },
  { b: ONE + NEXT, ...STOPS, point: SKY, h: F, up: 0 },
  { b: TWO, ...STOPS, point: SKY, h: F, up: 0 },
  ...skid,
  { b: THREE - STILL, ...TOTTERS },
  { b: THREE, ...TOTTERS },
  { b: THREE + NEXT, ...SPENT },
  { b: WHEN.stirs, ...SPENT },
  { b: WHEN.stirs + 0.25, ...SPENT, h: F + 1, point: SPENT.point + 7, up: 0.05, ease: 'smooth' },
  { b: WHEN.stirs + 0.5, ...SPENT, point: SPENT.point - 5, up: 0.02, ease: 'smooth' },
  { b: WHEN.stirs + 0.8, ...SPENT, ease: 'smooth' },
  { b: WHEN.lifts, ...SPENT },
  { b: WHEN.lifts + 0.5, ...SPENT, h: F + 3, up: 0.2, ease: 'out' },
  { b: WHEN.beam, ...SPENT, h: F + 3, up: 0.2 }
]

const LAND = { ...BEATING_PLACE.lands, point: 2880, up: 0 } as const
const SWIPE = BEATING_PLACE.swipe
const AHEAD = 20, FIRST = 26, EASES = 8, LOFT = 190, FALLS = 5, TURNS = 300
const REACH = Math.hypot(LAND.x - SWIPE.x, LAND.y - SWIPE.y)
const BAT = { x: mix(SWIPE.x, LAND.x, AHEAD / REACH), y: mix(SWIPE.y, LAND.y, AHEAD / REACH), h: SWIPE.h, point: LAND.point - 260 } as const
const ABOVE = { ...BAT, h: BAT.h + FALLS * (BATTED - WHEN.falls) * FRAMES, point: BAT.point - TURNS } as const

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
  { b: WHEN.falls, ...ABOVE, up: 1 },
  { b: BATTED, ...BAT, up: 1 },
  ...flying
]

export const BEATING_AT = { ...WHEN, glass: BATTED + PANE / FRAMES } as const

export const BEATING: readonly PlainKey[] = [...BLOW1, ...ROCKETS, ...KNOCKDOWN]

// What the knocks have left on him: one step more from the picture after the first, the fourth and the fifth contact.
export const wearBeating = (b: number): number => (b >= BEAMED + NEXT ? 3 : b >= THREE + NEXT ? 2 : b >= STRUCK + NEXT ? 1 : 0)

export const heroBeating = (b: number): Hero => {
  const hero = plainHero(BEATING, b), wear = wearBeating(b)
  return wear > 0 ? { ...hero, state: { ...hero.state, pose: { ...hero.state.pose, wear } } } : hero
}
