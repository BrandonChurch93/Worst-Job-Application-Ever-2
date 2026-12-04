import { GRID } from '../../scenes/fight/clock/table'
import { POSES, STAND } from '../stand/rig'
import { ENTRANCE } from './entrance'
import { CURSOR, HERO, beat, plainHero, type Hero, type PlainKey } from './plain'
import { PLACES } from './places'

// His plain-arrow keys for the first twelve bars of the longer fight, counted in that plan's own bars. Keyed: 9.1 to 21.1. A hit is keyed on the whole picture nearest its beat. Every place under BEATING_PLACE and every moment under WHEN is one figure. Nothing draws from this file until a scene asks for it.
const P = PLACES
const F = HERO.flat
const FRAMES = GRID.beatSeconds * GRID.fps
const SLACK = 0.02, STILL = 1.5 / FRAMES, NEXT = 0.9 / FRAMES
const picture = (b: number, slack: number): number => (Math.round(b * FRAMES) + slack) / FRAMES
const mix = (a: number, b: number, t: number): number => a + (b - a) * t

const MUZZLE = { x: 999, y: 496, h: 116 } as const, PILLAR = { x: 577, y: 352, half: 28 } as const
const BROAD = 26, FRONT = 15
const RUN = Math.hypot(PILLAR.x - MUZZLE.x, PILLAR.y - MUZZLE.y)
const along = (d: number): { x: number; y: number } => ({ x: mix(MUZZLE.x, PILLAR.x, d / RUN), y: mix(MUZZLE.y, PILLAR.y, d / RUN) })
const NEAR_END = { x: 857, y: 240 } as const, FAR_END = { x: 1270, y: 690 } as const
const SLAB = Math.hypot(FAR_END.x - NEAR_END.x, FAR_END.y - NEAR_END.y), BODY = HERO.scale * STAND.tip[1]
export const BEATING_PLACE = {
  slam: { x: 988, y: 608, h: 95 }, burst: { x: 920, y: 585 }, muzzle: MUZZLE, mouth: { x: 800, y: 428, h: 116 }, pillar: PILLAR, mark: along(300), pin: { x: along(RUN - PILLAR.half - BROAD).x, y: along(RUN - PILLAR.half - BROAD).y + FRONT }, skid: along(RUN + 176),
  near: NEAR_END, far: FAR_END, corner: { x: 760, y: 760 }, seesaw: { x: FAR_END.x + (NEAR_END.x - FAR_END.x) * (BODY / SLAB), y: FAR_END.y + (NEAR_END.y - FAR_END.y) * (BODY / SLAB) }, swipe: { x: 1025, y: 880, h: 162 }, lands: { x: 330, y: 522, h: F }
} as const
const WHEN = {
  click: beat(9, 2.5), flung: beat(9, 3), under: beat(10, 1), struck: beat(10, 2.5), rises: beat(10, 4.5), stops: beat(11, 1.65),
  one: beat(11, 2), two: beat(11, 3), three: beat(11, 4), stirs: beat(12, 3), lifts: beat(12, 4), beam: beat(13, 1), taken: beat(13, 1.25), slap: beat(13, 1.5), gives: beat(14, 4),
  thump: beat(15, 2.5), dazed: beat(15, 3), goes: beat(15, 4), sags: beat(16, 3), looks: beat(16, 4), tossed: beat(17, 1), away: beat(17, 4.5),
  falls: beat(19, 1), batted: beat(20, 2.5), lands: beat(21, 1)
} as const
const STRUCK = picture(WHEN.struck, SLACK), ONE = picture(WHEN.one, SLACK), TWO = picture(WHEN.two, SLACK), THREE = picture(WHEN.three, SLACK)
const BEAMED = picture(WHEN.taken, SLACK), SLAPS = picture(WHEN.slap, SLACK), GIVES = picture(WHEN.gives, SLACK), THUMP = picture(WHEN.thump, SLACK), TOSSED = picture(WHEN.tossed, SLACK), BATTED = picture(WHEN.batted, SLACK), LANDS = picture(WHEN.lands, -SLACK)

const IN = ENTRANCE[ENTRANCE.length - 1]!
const OVER = { x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 } as const
const TALL = HERO.scale * (STAND.tip[1] - POSES.lying.hip[1]), ASIDE = HERO.scale * (STAND.tip[0] - POSES.lying.hip[0])
const UPRIGHT = CURSOR + 360
const LEANS = 0.5, SLAM = BEATING_PLACE.slam, TOSS = 160, FROM = { x: -110, y: 100 } as const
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

const C = [BEATING_PLACE.burst, BEATING_PLACE.mark] as const
const STANDS = 15, HOP = 40, ROCKS = 14, STEPS = 3, SLIDE = 16, TIPS = 7, STOOD = 20, SPUN = 360, SWAYS = 9, UPS = 20, LIFT = 170, FLOPS = 6, BOUNCES = 6, BOUNCE = 10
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
const SPENT = { ...TOTTERS, h: F, up: 0, point: TOTTERS.point + 360 } as const
const READY = { ...TOTTERS, point: SPENT.point } as const
const lofted: PlainKey[] = Array.from({ length: UPS }, (_, k) => {
  const n = k + 1, t = n / UPS, d = Math.min(1, Math.max(0, (n - (UPS - FLOPS)) / FLOPS))
  return { b: THREE + n / FRAMES, ...TOTTERS, h: mix(STANDS, F, t) + 4 * LIFT * t * (1 - t), point: TOTTERS.point + 360 * t, up: 1 - d * d * (3 - 2 * d) }
})
const bounced: PlainKey[] = Array.from({ length: BOUNCES }, (_, k) => {
  const t = (k + 1) / BOUNCES
  return { b: THREE + (UPS + k + 1) / FRAMES, ...SPENT, h: F + 4 * BOUNCE * t * (1 - t) }
})

export const ROCKETS: readonly PlainKey[] = [
  { b: UP1, ...LAID, h: STANDS, up: 1, ease: 'smooth' },
  ...waddle,
  { b: WHEN.stops + 0.17, ...STOPS, point: SKY, ease: 'smooth' },
  { b: ONE - STILL, ...STOPS, point: SKY, h: STANDS + HOP, ease: 'out' },
  { b: ONE, ...STOPS, point: SKY, h: STANDS + HOP },
  { b: ONE + NEXT, ...STOPS, point: SKY, h: F, up: 0 },
  { b: TWO, ...STOPS, point: SKY, h: F, up: 0 },
  ...skid,
  { b: TWO + (STOOD + 3) / FRAMES, ...TOTTERS, point: TOTTERS.point + SWAYS, ease: 'smooth' },
  { b: TWO + (STOOD + 6) / FRAMES, ...TOTTERS, point: TOTTERS.point - SWAYS / 2, ease: 'smooth' },
  { b: THREE - STILL, ...TOTTERS, ease: 'smooth' },
  { b: THREE, ...TOTTERS },
  ...lofted,
  ...bounced,
  { b: WHEN.stirs, ...SPENT },
  { b: WHEN.stirs + 0.25, ...SPENT, h: F + 1, point: SPENT.point + 7, up: 0.05, ease: 'smooth' },
  { b: WHEN.stirs + 0.5, ...SPENT, point: SPENT.point - 5, up: 0.02, ease: 'smooth' },
  { b: WHEN.stirs + 0.8, ...SPENT, ease: 'smooth' },
  { b: WHEN.lifts, ...SPENT },
  { b: WHEN.lifts + 0.28, ...READY, ease: 'smooth' },
  { b: WHEN.lifts + 0.48, ...READY, point: READY.point + SWAYS, ease: 'smooth' },
  { b: WHEN.lifts + 0.68, ...READY, point: READY.point - SWAYS / 2, ease: 'smooth' },
  { b: WHEN.lifts + 0.86, ...READY, ease: 'smooth' },
  { b: BEAMED, ...READY }
]

const PIN = { ...BEATING_PLACE.pin, h: MUZZLE.h, up: 1 } as const
const KICKS = [[WHEN.slap, 5], [beat(13, 2.5), 8], [beat(13, 4), 12], [beat(14, 1), 16], [beat(14, 2.5), 20], [WHEN.gives, 0]] as const
const FLAPS = 70, SKIDS = 20, DROPS = 8, ROLLS = 300
const wheel = KICKS.map((_, i) => SPENT.point + FLAPS + KICKS.slice(0, i).reduce((sum, k, j) => sum + k[1] * (KICKS[j + 1]![0] - k[0]) * FRAMES, 0))
const WHEELED = wheel[wheel.length - 1]!
const pinned: PlainKey[] = KICKS.map((k, i) => ({ b: i === 0 ? SLAPS : i === KICKS.length - 1 ? GIVES : k[0], ...PIN, point: wheel[i]! }))
const K = BEATING_PLACE.skid
const slips = (n: number): number => (n >= SKIDS ? 1 : (n * SKIDS - (n * (n - 1)) / 2) / ((SKIDS * (SKIDS + 1)) / 2))
const through: PlainKey[] = Array.from({ length: SKIDS }, (_, k) => {
  const n = k + 1, t = Math.min(1, n / DROPS)
  return { b: GIVES + n / FRAMES, x: mix(PIN.x, K.x, slips(n)), y: mix(PIN.y, K.y, slips(n)), h: mix(PIN.h, F, t * t), point: WHEELED + ROLLS * slips(n), up: 1 - t }
})

export const BEAM: readonly PlainKey[] = [...pinned, ...through]

const BASE = UPRIGHT + 360 * Math.ceil((WHEELED + ROLLS - UPRIGHT) / 360)
const LAND = { ...BEATING_PLACE.lands, point: 360 * Math.ceil((BASE + 1700) / 360), up: 0 } as const
const SWIPE = BEATING_PLACE.swipe
const AHEAD = 20, FIRST = 26, EASES = 8, LOFT = 190, FALLS = 5, TURNS = 300
const REACH = Math.hypot(LAND.x - SWIPE.x, LAND.y - SWIPE.y)
const BAT = { x: mix(SWIPE.x, LAND.x, AHEAD / REACH), y: mix(SWIPE.y, LAND.y, AHEAD / REACH), h: SWIPE.h, point: LAND.point - 260 } as const
const ABOVE = { ...BAT, h: BAT.h + FALLS * (BATTED - WHEN.falls) * FRAMES, point: BAT.point - TURNS } as const

const E = BEATING_PLACE.seesaw, FAR = BEATING_PLACE.far, CORNER = BEATING_PLACE.corner
const INCH = 26, PEEK = 0.25, LEANS2 = 32, CUTS = 3, FLOPS2 = 3, KNOCKED = 0.4, SLIDES = 0.6, FACES = 12, RISE = 1300, EIGHTHS = 7, UNSEEN = beat(18, 3)
const AROUND = BASE - CURSOR
const LAIN = { x: K.x, y: K.y, h: F, point: WHEELED + ROLLS, up: 0 } as const
const DARTS = { h: STANDS, point: AROUND + 90 - LEANS2, up: 1 } as const
const GOES = picture(WHEN.goes, SLACK), TIPPED = picture(WHEN.sags, SLACK)
const LEG1 = Math.hypot(CORNER.x - K.x, CORNER.y - K.y), LEG2 = Math.hypot(FAR.x - CORNER.x, FAR.y - CORNER.y)
const CUT = mix(GOES, TIPPED, LEG1 / (LEG1 + LEG2))
const ran = (b: number): { x: number; y: number } => {
  const d = ((b - GOES) / (TIPPED - GOES)) * (LEG1 + LEG2)
  return d <= LEG1 ? { x: mix(K.x, CORNER.x, d / LEG1), y: mix(K.y, CORNER.y, d / LEG1) } : { x: mix(CORNER.x, FAR.x, (d - LEG1) / LEG2), y: mix(CORNER.y, FAR.y, (d - LEG1) / LEG2) }
}
const TOWARD = (Math.atan2(FAR.y - BEATING_PLACE.near.y, BEATING_PLACE.near.x - FAR.x) * 180) / Math.PI
const FLAT = { h: F, up: 0 } as const
const STEADY = { x: E.x, y: E.y, h: STANDS, point: AROUND + 90 + FACES, up: 1 } as const
const TURNED = [60, 120, 480, 840, 930, 1020, 1110] as const
const toss: PlainKey[] = Array.from({ length: EIGHTHS }, (_, n) => {
  const t = (n + 1) / EIGHTHS
  return { b: mix(TOSSED, WHEN.away, t), x: E.x, y: E.y, h: STEADY.h + RISE * (1 - Math.pow(1 - t, 3)), point: STEADY.point + TURNED[n]!, up: 1 }
})
const LAPSE = (BATTED - WHEN.falls) * FRAMES, AHEAD2 = (WHEN.falls - UNSEEN) * FRAMES

export const SEESAW: readonly PlainKey[] = [
  { b: beat(15, 2), ...LAIN },
  { b: THUMP, ...LAIN },
  { b: THUMP + 4 / FRAMES, ...LAIN, h: F + INCH, point: LAIN.point + 8, up: 0.1, ease: 'out' },
  { b: THUMP + 8 / FRAMES, ...LAIN, ease: 'in' },
  { b: WHEN.dazed, ...LAIN },
  { b: WHEN.dazed + 0.3, ...LAIN, h: F + 3, up: PEEK, point: DARTS.point, ease: 'out' },
  { b: WHEN.dazed + 0.6, ...LAIN, h: F + 3, up: PEEK, point: DARTS.point },
  { b: WHEN.dazed + 0.85, x: K.x, y: K.y, ...DARTS, ease: 'in' },
  { b: GOES, x: K.x, y: K.y, ...DARTS },
  { b: CUT - CUTS / FRAMES, ...ran(CUT - CUTS / FRAMES), ...DARTS },
  { b: CUT, ...CORNER, ...DARTS, point: DARTS.point + 2 * LEANS2 },
  { b: CUT + CUTS / FRAMES, ...ran(CUT + CUTS / FRAMES), ...DARTS },
  { b: TIPPED, ...FAR, ...DARTS },
  { b: TIPPED + FLOPS2 / FRAMES, x: mix(FAR.x, E.x, KNOCKED), y: mix(FAR.y, E.y, KNOCKED), ...FLAT, h: F + 10, point: AROUND + TOWARD - 180 },
  { b: TIPPED + SLIDES, x: E.x, y: E.y, ...FLAT, point: AROUND + TOWARD, ease: 'out' },
  { b: WHEN.looks - 0.25, x: E.x, y: E.y, ...FLAT, point: AROUND + TOWARD },
  { b: WHEN.looks, ...STEADY, ease: 'smooth' },
  { b: TOSSED - STILL, ...STEADY },
  { b: TOSSED, ...STEADY },
  ...toss,
  { b: UNSEEN, ...ABOVE, h: ABOVE.h + FALLS * AHEAD2, point: ABOVE.point - (TURNS * AHEAD2) / LAPSE, up: 1, ease: 'smooth' }
]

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

export const BEATING: readonly PlainKey[] = [...BLOW1, ...ROCKETS, ...BEAM, ...SEESAW, ...KNOCKDOWN]

// What the knocks have left on him: one step more from the picture after the first, the fourth and the fifth contact.
export const wearBeating = (b: number): number => (b >= BEAMED + NEXT ? 3 : b >= THREE + NEXT ? 2 : b >= STRUCK + NEXT ? 1 : 0)

export const heroBeating = (b: number): Hero => {
  const hero = plainHero(BEATING, b), wear = wearBeating(b)
  return wear > 0 ? { ...hero, state: { ...hero.state, pose: { ...hero.state.pose, wear } } } : hero
}
