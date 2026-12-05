import { GRID } from '../../scenes/fight/clock/table'
import { OUTLINE, UNIT } from '../contract'
import { POSES, STAND, toPage, type StandPose } from '../stand/rig'
import { ENTRANCE } from './entrance'
import { CURSOR, HERO, beat, keyAt, plainHero, plainPose, type Hero, type PlainKey } from './plain'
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
  slam: { x: 1000, y: 612, point: 60 }, fell: { x: 1150, y: 745 }, burst: { x: 920, y: 585 }, side: { x: 1318, y: 620 }, knocked: { x: 788, y: 510 }, crater: { x: 731, y: 410 }, muzzle: MUZZLE, mouth: { x: 800, y: 428, h: 116 }, pillar: PILLAR, mark: along(300), pin: { x: along(RUN - PILLAR.half - BROAD).x, y: along(RUN - PILLAR.half - BROAD).y + FRONT }, skid: along(RUN + 176),
  near: NEAR_END, far: FAR_END, corner: { x: 760, y: 760 }, seesaw: { x: FAR_END.x + (NEAR_END.x - FAR_END.x) * (BODY / SLAB), y: FAR_END.y + (NEAR_END.y - FAR_END.y) * (BODY / SLAB) }, swipe: { x: 1025, y: 880, h: 162 }, lands: { x: 330, y: 522, h: F }
} as const
const WHEN = {
  click: beat(9, 2.5), flung: beat(9, 3), down: beat(9, 3.25), under: beat(10, 1), struck: beat(10, 2.5), rises: beat(10, 4.5), stops: beat(11, 1.65),
  one: beat(11, 2), two: beat(11, 3), three: beat(11, 4), stirs: beat(12, 3), lifts: beat(12, 4), beam: beat(13, 1), taken: beat(13, 1.25), slap: beat(13, 1.5), gives: beat(14, 4),
  thump: beat(15, 2.5), dazed: beat(15, 3), goes: beat(15, 4), sags: beat(16, 3), looks: beat(16, 4), tossed: beat(17, 1), away: beat(17, 4.5),
  falls: beat(19, 1), batted: beat(20, 2.5), lands: beat(21, 1)
} as const
const FLUNG = picture(WHEN.flung, SLACK), DOWN = picture(WHEN.down, SLACK), REARS = 0.36
const STRUCK = picture(WHEN.struck, SLACK), ONE = picture(WHEN.one, SLACK), TWO = picture(WHEN.two, SLACK), THREE = picture(WHEN.three, SLACK)
const BEAMED = picture(WHEN.taken, SLACK), SLAPS = picture(WHEN.slap, SLACK), GIVES = picture(WHEN.gives, SLACK), THUMP = picture(WHEN.thump, SLACK), TOSSED = picture(WHEN.tossed, SLACK), BATTED = picture(WHEN.batted, SLACK), LANDS = picture(WHEN.lands, -SLACK)

const IN = ENTRANCE[ENTRANCE.length - 1]!
const OVER = { x: P.button[0] + 70, y: P.button[1] + 30, h: P.button[2] + 62, point: -55, up: 1 } as const
const CRINGE = { ...OVER, h: OVER.h - 16, point: OVER.point + 50 } as const
const COCKS = 6, AWAY = Math.hypot(OVER.x - P.button[0], OVER.y - P.button[1])
const drawn = (by: number): { x: number; y: number } => ({ x: OVER.x + (by * (OVER.x - P.button[0])) / AWAY, y: OVER.y + (by * (OVER.y - P.button[1])) / AWAY })
const REARED = { ...OVER, ...drawn(14), h: OVER.h + 40, point: OVER.point - 30 } as const
const NEARS = { ...OVER, h: OVER.h + 8, point: OVER.point + 20 } as const
const HEAVES = { ...OVER, ...drawn(7), h: mix(NEARS.h, REARED.h, 0.75), point: NEARS.point - 15 } as const
const UPRIGHT = CURSOR + 360
const STANDS = 15
const lowest = (p: StandPose): number => Math.min(...OUTLINE.map(([ox, oy]) => {
  const dx = (ox - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - oy) * UNIT * p.stretch, c = Math.cos(p.lean), n = Math.sin(p.lean)
  return toPage(p, p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c, 0).z
}))
const buried = (p: StandPose): number => Math.max(0, -lowest(p))
const stood = (point: number): number => lowest(plainPose({ b: 0, x: 0, y: 0, h: STANDS, point, up: 1 }))
const planted = (point: number, like: number): number => STANDS - stood(point) + stood(like)
const SLAM = BEATING_PLACE.slam, FELL = BEATING_PLACE.fell
const LAID = { x: SLAM.x, y: SLAM.y, h: F, point: SLAM.point + 360, up: 0 } as const
const prop = (up: number): { h: number; up: number } => ({ h: F + (STANDS - F) * Math.sin((up * Math.PI) / 2), up })
const AIR = Math.round((DOWN - FLUNG) * FRAMES), HOPS = 4, SLIPS = 18, WHIPS = 7
const DRAGS = 0.98, SPINS = 255, SETTLES = 25, TOP = 30, BOWS = 28
const OUTS = [20, 28, 24, 14, 2, 0, 0], LIFTS = [19, 34, 33, 27, 18, 8, 0]
const ARROW = HERO.scale * Math.hypot(STAND.tip[0] - POSES.lying.hip[0], STAND.tip[1] - POSES.lying.hip[1]), TAIL = 14
const PLATE = { x: P.button[0] + 53, y: P.button[1] + 18, h: P.button[2] + 4.7 } as const
const LEANS = -125, HOVERS = 52, NUDGE = 8, DIPS = 0.9, FLIPS = 3
const tipped = (x: number, h: number, point: number): { x: number; y: number; h: number; point: number; up: number } => ({ x: x - ARROW * Math.cos((point * Math.PI) / 180), y: PLATE.y, h: h - ARROW * Math.sin((point * Math.PI) / 180), point, up: 1 })
const POISED = tipped(PLATE.x + NUDGE, PLATE.h + HOVERS, LEANS), PRESS = tipped(PLATE.x, PLATE.h, LEANS), SUNK = { ...PRESS, h: PRESS.h - 2 * DIPS } as const
const STARTS = { ...PRESS, x: mix(PRESS.x, OVER.x, 1 / 3), y: mix(PRESS.y, OVER.y, 0.5), h: PRESS.h + 32, point: LEANS + 20 } as const
const EYES = { ...OVER, x: OVER.x + 5, h: OVER.h + 30, point: -35 } as const
const CLICK = picture(WHEN.click, -SLACK)
const COCKED: PlainKey = keyAt([{ b: beat(9, 2) + COCKS / 2 / FRAMES, ...HEAVES }, { b: beat(9, 2) + COCKS / FRAMES, ...REARED }], picture(beat(9, 2) + (COCKS - 2) / FRAMES, SLACK))
const hangs = (point: number, up: number): number => Math.sin((up * Math.PI) / 2) * Math.max(0, -ARROW * Math.sin((point * Math.PI) / 180), TAIL * Math.sin((point * Math.PI) / 180))
const BITES = CRINGE.point + SPINS
const BIT = { x: FELL.x, y: FELL.y, h: F + hangs(BITES, 1) } as const
const went = (n: number): number => (1 - Math.pow(DRAGS, n)) / (1 - Math.pow(DRAGS, AIR))
const flung: PlainKey[] = Array.from({ length: AIR }, (_, k) => {
  const n = k + 1
  return { b: FLUNG + n / FRAMES, x: mix(CRINGE.x, BIT.x, went(n)) - (OUTS[k] ?? 0), y: mix(CRINGE.y, BIT.y, went(n)), h: mix(CRINGE.h, BIT.h, went(n)) + (LIFTS[k] ?? 0), point: CRINGE.point + (SPINS * n) / AIR, up: 1 }
})
const eased = (n: number, of: number): number => (n >= of ? 1 : (n * of - (n * (n - 1)) / 2) / ((of * (of + 1)) / 2))
const SKID = Math.hypot(LAID.x - FELL.x, LAID.y - FELL.y)
const bowed = (u: number): { x: number; y: number } => {
  const out = BOWS * 4 * u * (1 - u)
  return { x: mix(FELL.x, LAID.x, u) + ((LAID.y - FELL.y) / SKID) * out, y: mix(FELL.y, LAID.y, u) - ((LAID.x - FELL.x) / SKID) * out }
}
const lay = (u: number): number => LAID.point + SETTLES * (1 - u)
const whipped = (n: number): number => (n >= WHIPS ? lay(eased(n, SLIPS)) : mix(BITES, lay(eased(WHIPS, SLIPS)), eased(n, WHIPS)))
const slipped: PlainKey[] = Array.from({ length: SLIPS }, (_, k) => {
  const n = k + 1, t = Math.min(1, n / HOPS), up = (1 - t) * (1 - t), point = whipped(n)
  return { b: DOWN + n / FRAMES, ...bowed(eased(n, SLIPS)), h: F + 4 * TOP * t * (1 - t) + hangs(point, up), point, up }
})
const REST = DOWN + SLIPS / FRAMES
const EASED = picture(beat(10, 4), SLACK), BEARS = 6, BORNE = 0.45, WILTS = 3, RIGHTS = 3, LOLLS = -9
const SHOVES = [[8, 0.075, 24], [7, 0.07, -22], [9, 0.075, 25], [7, 0.07, -22], [8, 0.075, 24], [6, 0.06, -16]] as const, RIDES = 0
const strains: PlainKey[] = SHOVES.flatMap(([out, up, turn], i) => {
  const each = (EASED - STRUCK) / BEARS, from = STRUCK + i * each, way = (LAID.point * Math.PI) / 180
  return [{ b: from + BORNE * each, ...LAID }, { b: from + each, x: LAID.x + out * Math.cos(way), y: LAID.y - out * Math.sin(way), h: F + RIDES, up, point: LAID.point + turn }]
})
const tries = (n: number, up: number, turn: number): PlainKey => ({ b: REST + n / FRAMES, x: LAID.x, y: LAID.y, ...prop(up), point: LAID.point + turn, ease: 'smooth' })
const GAZES = 0.4, SHIES = 12, CLEARS = 4.5, HAULS = 8, WRITHES = 18, CLAWS = 7
const dreads = (n: number, up: number, turn: number, out = 0, lift = 0): PlainKey => ({ b: STRUCK - n / FRAMES, x: LAID.x + out * Math.cos((LAID.point * Math.PI) / 180), y: LAID.y - out * Math.sin((LAID.point * Math.PI) / 180), h: prop(up).h + lift, up, point: LAID.point + turn, ease: 'smooth' })

export const BLOW1: readonly PlainKey[] = [
  { ...IN },
  { b: beat(9, 1.6), x: P.rim[0], y: P.rim[1], h: P.rim[2] + 60, point: 60, up: 1 },
  { b: beat(9, 2), ...NEARS },
  { b: beat(9, 2) + COCKS / 2 / FRAMES, ...HEAVES },
  COCKED,
  { b: picture(COCKED.b + FLIPS / FRAMES, -SLACK), ...POISED, ease: 'smooth' },
  { b: WHEN.click - 0.12, ...POISED },
  { b: CLICK, ...PRESS, ease: 'in' },
  { b: CLICK + 2 / FRAMES, ...SUNK },
  { b: WHEN.click + 0.1, ...SUNK },
  { b: WHEN.click + 0.22, ...STARTS },
  { b: WHEN.click + 0.36, ...EYES, ease: 'smooth' },
  { b: FLUNG - STILL, ...CRINGE, ease: 'out' },
  { b: FLUNG, ...CRINGE },
  ...flung,
  ...slipped,
  tries(3, 0.12, -5),
  tries(6, 0, 0),
  tries(12, 0.18, -8),
  tries(17, 0.04, -3),
  tries(22, 0, 0),
  tries(29, 0.28, -8),
  tries(34, 0.08, -3),
  tries(41, 0.34, -9),
  tries(46, 0.12, -4),
  tries(52, 0.3, -6),
  tries(57, 0.15, -2),
  dreads(14, 0.1, -16, HAULS),
  dreads(11, 0.04, -3),
  dreads(8, GAZES, 0, 0, CLEARS),
  dreads(2, GAZES, 0, 0, CLEARS),
  dreads(1, REARS, -SHIES, 0, CLEARS + 1),
  { b: STRUCK - 0.1 / FRAMES, ...LAID },
  { b: STRUCK, ...LAID },
  ...strains,
  { b: EASED + WILTS / FRAMES, ...LAID, point: LAID.point + SHOVES[BEARS - 1]![2] + LOLLS },
  { b: WHEN.rises - (RIGHTS + 1) / FRAMES, ...LAID, point: LAID.point + SHOVES[BEARS - 1]![2] + LOLLS },
  { b: WHEN.rises - 1 / FRAMES, ...LAID },
  { b: WHEN.rises, ...LAID }
]

const C = [BEATING_PLACE.burst, BEATING_PLACE.knocked, BEATING_PLACE.mark] as const
const HOP = 40, ROCKS = 14, SLIDE = 12, SPUN = 360, SWAYS = 9, UPS = 20, LIFT = 170, FLOPS = 6, BOUNCES = 6, BOUNCE = 10
const SHOVE = 6, PEERS = 40, DUCKS = 0.25, HALF = 0.5, RODE = 3, SHEDS = 0.7, SHORT = 0.54, SOON = 0.293
const UP1 = WHEN.rises + 0.45, CREEPS = 47, HEFTS = 2, TUGS = [[2, 0.45, -9], [3, 0.45, -9], [5, 1, 7]] as const
const back = (by: number): { x: number; y: number } => ({ x: LAID.x - by * Math.cos((LAID.point * Math.PI) / 180), y: LAID.y + by * Math.sin((LAID.point * Math.PI) / 180) })
const FREED = back(CREEPS)
const FREE = picture(WHEN.rises, SLACK)
const tugs: PlainKey[] = TUGS.map(([n, s, turn]) => ({ b: FREE + n / FRAMES, ...back(CREEPS * s), h: F, up: 0, point: LAID.point + turn, ease: 'smooth' }))
const FLEES = [[0.12, 0, 1, 0, 1], [0.27, 0.16, -1, 6, 1], [0.37, 0.12, 1, 0, 1], [0.52, 0.4, -1, 6, 1], [0.62, 0.36, 1, 0, 0.6], [0.72, 0.5, -0.7, 0, 0.8], [0.87, 0.8, 1, 6, 1], [1, 1, 0, 0, 1]] as const
const waddle: PlainKey[] = FLEES.map(([t, s, rock, lift, up]) => ({ b: mix(UP1, WHEN.stops, t), x: mix(FREED.x, C[0].x, s), y: mix(FREED.y, C[0].y, s), h: prop(up).h + lift, point: UPRIGHT + rock * ROCKS, up }))
const STOPS = { x: C[0].x, y: C[0].y, h: STANDS, point: UPRIGHT, up: 1 } as const
const SKY = UPRIGHT + 90 - CURSOR
const SIDE = BEATING_PLACE.side, DRIVE = Math.hypot(C[0].x - SIDE.x, C[0].y - SIDE.y)
const DRIVEN = { x: C[0].x + (SHOVE * (C[0].x - SIDE.x)) / DRIVE, y: C[0].y + (SHOVE * (C[0].y - SIDE.y)) / DRIVE, h: F, point: SKY, up: 0 } as const
const after = (hit: number, n: number, at: { x: number; y: number }, up: number, point: number): PlainKey => ({ b: hit + n / FRAMES, x: at.x, y: at.y, ...prop(up), point, ease: 'smooth' })
const DUCKED = { x: DRIVEN.x, y: DRIVEN.y, ...prop(DUCKS), point: SKY + PEERS } as const
const skid: PlainKey[] = Array.from({ length: SLIDE }, (_, k) => {
  const u = eased(k + 1, SLIDE)
  return { b: TWO + (k + 1) / FRAMES, x: mix(DRIVEN.x, C[1].x, u), y: mix(DRIVEN.y, C[1].y, u), h: F, point: DUCKED.point + SPUN * u, up: 0 }
})
const STOOD = { x: C[1].x, y: C[1].y, h: STANDS, point: UPRIGHT + SPUN, up: 1 } as const
const WAITS = { x: C[1].x, y: C[1].y, ...prop(HALF), point: STOOD.point } as const
const TOTTERS = { x: C[2].x, y: C[2].y, h: STANDS, point: UPRIGHT + SPUN, up: 1 } as const
const SPENT = { ...TOTTERS, h: F, up: 0, point: TOTTERS.point + 360 } as const
const READY = { ...TOTTERS, point: SPENT.point } as const
const AIMED = (Math.atan2(C[2].y - PILLAR.y, PILLAR.x - C[2].x) * 180) / Math.PI
const SHOT = picture(WHEN.beam, -SLACK), TOPPLES = 32, OVERS = 6
const lurch = (by: number): Omit<PlainKey, 'b'> => ({ ...READY, x: READY.x - STANDS * Math.sin((by * Math.PI) / 180), h: planted(READY.point + by, READY.point), point: READY.point + by })
const DOWNED = { ...SPENT, point: AIMED + 360 * Math.round((SPENT.point - AIMED) / 360) } as const
const AIRS = RODE + UPS
const DROP = { x: mix(C[1].x, C[2].x, SHORT), y: mix(C[1].y, C[2].y, SHORT) } as const
const HEADS = (Math.atan2(C[1].y - C[2].y, C[2].x - C[1].x) * 180) / Math.PI
const FALLEN = { ...SPENT, ...DROP, point: HEADS + 360 * Math.round((SPENT.point - HEADS) / 360) } as const
const shed = (n: number): number => (1 - Math.pow(SHEDS, n)) / (1 - Math.pow(SHEDS, AIRS))
const thrown: PlainKey[] = Array.from({ length: AIRS }, (_, k) => {
  const n = k + 1, t = n / AIRS, s = t + SOON * t * Math.pow(1 - t, 4), d = Math.min(1, Math.max(0, (n - (AIRS - FLOPS)) / FLOPS))
  return {
    b: THREE + n / FRAMES, x: mix(C[1].x, DROP.x, shed(n)), y: mix(C[1].y, DROP.y, shed(n)), h: mix(WAITS.h, F, t) + 4 * LIFT * s * (1 - s),
    point: mix(WAITS.point, FALLEN.point, t), up: mix(HALF, 1, Math.min(1, n / 3)) * (1 - d * d * (3 - 2 * d))
  }
})
const bounced: PlainKey[] = Array.from({ length: BOUNCES }, (_, k) => {
  const t = (k + 1) / BOUNCES
  return { b: THREE + (RODE + UPS + k + 1) / FRAMES, ...FALLEN, h: F + 4 * BOUNCE * t * (1 - t) }
})
const LANDED = RODE + UPS + BOUNCES
const VEERS = DOWNED.point - FALLEN.point
const CRAWL = [
  [1, 0, 0, 0], [4, 0.12, 0, 12], [10, 0.12, 0, 12], [13, 0.26, 0, 0], [19, 0.26, 0, 0], [22, 0.4, 0, 14], [28, 0.4, 0, 14], [31, 0.42, 0.5, 2], [34, 0.42, 0.42, 14], [36, 0.48, 0, 20],
  [41, 0.48, 0, 20], [44, 0.6, 0, 8], [48, 0.6, 0, 8], [51, 0.72, 0, 22], [56, 0.72, 0, 22], [59, 0.74, 0.62, 10], [63, 0.74, 0.55, 24], [65, 0.82, 0, 30], [71, 0.82, 0, 30], [74, 0.91, 0, 20],
  [78, 0.91, 0, 20], [81, 1, 0, VEERS]
] as const
const crawled: PlainKey[] = CRAWL.map(([n, s, up, turn]) => ({ b: THREE + (LANDED + n) / FRAMES, x: mix(DROP.x, C[2].x, s), y: mix(DROP.y, C[2].y, s), ...prop(up), point: FALLEN.point + turn }))

export const ROCKETS: readonly PlainKey[] = [
  { b: FREE, ...LAID },
  ...tugs,
  { b: FREE + 8 / FRAMES, ...FREED, h: prop(HALF).h + HEFTS, up: HALF, point: mix(LAID.point + TUGS[2][2], UPRIGHT, HALF) },
  { b: FREE + 10 / FRAMES, ...FREED, h: prop(0.8).h + HEFTS, up: 0.8, point: mix(LAID.point + TUGS[2][2], UPRIGHT, 0.8) },
  { b: UP1, ...FREED, h: STANDS, up: 1, point: UPRIGHT, ease: 'smooth' },
  ...waddle,
  { b: WHEN.stops + 0.17, ...STOPS, point: SKY, ease: 'smooth' },
  { b: ONE - STILL, ...STOPS, point: SKY, h: STANDS + HOP, ease: 'out' },
  { b: ONE, ...STOPS, point: SKY, h: STANDS + HOP },
  { b: ONE + NEXT, ...DRIVEN },
  { b: ONE + 4 / FRAMES, ...DRIVEN },
  after(ONE, 7, { x: DRIVEN.x + (CLAWS * (C[0].x - SIDE.x)) / DRIVE, y: DRIVEN.y + (CLAWS * (C[0].y - SIDE.y)) / DRIVE }, 0, SKY - WRITHES),
  after(ONE, 10, DRIVEN, 0, SKY + WRITHES / 2),
  { b: ONE + 11 / FRAMES, ...DRIVEN },
  after(ONE, 17, DRIVEN, 0.35, SKY + 25),
  after(ONE, 22, DRIVEN, 0.12, SKY + 15),
  after(TWO, -4, DRIVEN, 0.4, DUCKED.point),
  { b: TWO - STILL, ...DUCKED, ease: 'smooth' },
  { b: TWO, ...DUCKED },
  ...skid,
  { b: TWO + (SLIDE + 4) / FRAMES, ...STOOD, h: F, up: 0, point: DUCKED.point + SPUN },
  after(TWO, SLIDE + 10, C[1], 0.3, STOOD.point + SWAYS),
  after(TWO, SLIDE + 14, C[1], 0.1, STOOD.point + SWAYS / 2),
  { b: THREE - STILL, ...WAITS, ease: 'smooth' },
  { b: THREE, ...WAITS },
  ...thrown,
  ...bounced,
  ...crawled,
  { b: WHEN.lifts, ...DOWNED },
  { b: WHEN.lifts + 0.28, ...READY, ease: 'smooth' },
  { b: SHOT - 10 / FRAMES, ...lurch(TOPPLES), ease: 'in' },
  { b: SHOT - 8 / FRAMES, ...lurch(TOPPLES - 3) },
  { b: SHOT - 4 / FRAMES, ...lurch(TOPPLES * 0.55), ease: 'in' },
  { b: SHOT, ...READY },
  { b: picture(WHEN.beam, SLACK), ...READY },
  { b: SHOT + 2 / FRAMES, ...lurch(-OVERS) },
  { b: SHOT + 4 / FRAMES, ...READY },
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
const INCH = 26, PEEK = 0.25, LEANS2 = 32, CUTS = 9, FLOPS2 = 3, KNOCKED = 0.4, SLIDES = 0.6, FACES = 12, RISE = 1300, EIGHTHS = 7, UNSEEN = beat(18, 3)
const AROUND = BASE - CURSOR
const LAIN = { x: K.x, y: K.y, h: F, point: WHEELED + ROLLS, up: 0 } as const
const DARTS = { h: STANDS + Math.max(0, -stood(AROUND + 90 - LEANS2)), point: AROUND + 90 - LEANS2, up: 1 } as const
const GOES = picture(WHEN.goes, SLACK), TIPPED = picture(WHEN.sags, SLACK)
const LEG1 = Math.hypot(CORNER.x - K.x, CORNER.y - K.y), LEG2 = Math.hypot(FAR.x - CORNER.x, FAR.y - CORNER.y)
const CUT = mix(GOES, TIPPED, LEG1 / (LEG1 + LEG2))
const ran = (b: number): { x: number; y: number } => {
  const d = ((b - GOES) / (TIPPED - GOES)) * (LEG1 + LEG2)
  return d <= LEG1 ? { x: mix(K.x, CORNER.x, d / LEG1), y: mix(K.y, CORNER.y, d / LEG1) } : { x: mix(CORNER.x, FAR.x, (d - LEG1) / LEG2), y: mix(CORNER.y, FAR.y, (d - LEG1) / LEG2) }
}
const banks: PlainKey[] = Array.from({ length: 2 * CUTS + 1 }, (_, i) => {
  const n = i - CUTS, b = CUT + n / FRAMES, u = 1 - Math.abs(n) / CUTS
  return { b, ...(n === 0 ? CORNER : ran(b)), ...DARTS, point: DARTS.point + LEANS2 * u * u * (3 - 2 * u) }
})
const TOWARD = (Math.atan2(FAR.y - BEATING_PLACE.near.y, BEATING_PLACE.near.x - FAR.x) * 180) / Math.PI
const FLAT = { h: F, up: 0 } as const
const STEADY = { x: E.x, y: E.y, h: STANDS, point: AROUND + 90 + FACES, up: 1 } as const
const TURNED = [60, 120, 480, 840, 930, 1020, 1110] as const
const toss: PlainKey[] = Array.from({ length: EIGHTHS }, (_, n) => {
  const t = (n + 1) / EIGHTHS
  return { b: mix(TOSSED, WHEN.away, t), x: E.x, y: E.y, h: STEADY.h + RISE * (1 - Math.pow(1 - t, 3)), point: STEADY.point + TURNED[n]!, up: 1 }
})
const LAPSE = (BATTED - WHEN.falls) * FRAMES, AHEAD2 = (WHEN.falls - UNSEEN) * FRAMES

const PUSHES = [[46, 6, 5, 0.25, 6], [28, 5, 3, 0.15, -4], [13, 3, 3, 0.085, 3]] as const
const pushes: PlainKey[] = PUSHES.flatMap(([n, rise, fall, by, turn]) => [
  { b: THUMP - n / FRAMES, ...LAIN },
  { b: THUMP - (n - rise) / FRAMES, ...LAIN, ...prop(by), point: LAIN.point + turn, ease: 'out' },
  { b: THUMP - (n - rise - fall) / FRAMES, ...LAIN, ease: 'in' }
])
const PEEKS = { ...LAIN, h: F + 3, up: PEEK, point: DARTS.point } as const, GLANCE = [3, 6, 30] as const, LINGERS = 4
const PEEKED = picture(WHEN.dazed + 0.3, 0), LOOKS = { ...PEEKS, point: PEEKS.point - GLANCE[2] } as const
const REELS = [[7, 22], [15, -15], [22, 10]] as const
const reels: PlainKey[] = REELS.map(([n, by]) => ({ b: WHEN.looks + n / FRAMES, ...STEADY, x: STEADY.x - STANDS * Math.sin((by * Math.PI) / 180), h: planted(STEADY.point + by, STEADY.point), point: STEADY.point + by, ease: 'smooth' }))

export const SEESAW: readonly PlainKey[] = [
  ...pushes,
  { b: THUMP, ...LAIN },
  { b: THUMP + 4 / FRAMES, ...LAIN, h: F + INCH, point: LAIN.point + 8, up: 0.1, ease: 'out' },
  { b: THUMP + 8 / FRAMES, ...LAIN, ease: 'in' },
  { b: WHEN.dazed, ...LAIN },
  { b: WHEN.dazed + 0.3, ...PEEKS, ease: 'out' },
  { b: PEEKED + (GLANCE[0] - 1 - SLACK) / FRAMES, ...LOOKS },
  { b: PEEKED + (GLANCE[0] + GLANCE[1] - 2 + SLACK) / FRAMES, ...LOOKS },
  { b: PEEKED + (2 * GLANCE[0] + GLANCE[1] - 2 - SLACK) / FRAMES, ...PEEKS },
  { b: PEEKED + (2 * GLANCE[0] + GLANCE[1] - 2 + SLACK) / FRAMES, ...PEEKS },
  { b: WHEN.dazed + 0.85, x: K.x, y: K.y, ...DARTS, ease: 'in' },
  { b: GOES, x: K.x, y: K.y, ...DARTS },
  ...banks,
  { b: TIPPED, ...FAR, ...DARTS },
  { b: TIPPED + FLOPS2 / FRAMES, x: mix(FAR.x, E.x, KNOCKED), y: mix(FAR.y, E.y, KNOCKED), ...FLAT, h: F + 10, point: AROUND + TOWARD - 180 },
  { b: TIPPED + (FLOPS2 + SLACK) / FRAMES, x: mix(FAR.x, E.x, KNOCKED), y: mix(FAR.y, E.y, KNOCKED), ...FLAT, h: F + 10, point: AROUND + TOWARD + 180 },
  { b: TIPPED + SLIDES + LINGERS / FRAMES, x: E.x, y: E.y, ...FLAT, point: AROUND + TOWARD, ease: 'out' },
  { b: WHEN.looks - 0.25, x: E.x, y: E.y, ...FLAT, point: AROUND + TOWARD },
  { b: WHEN.looks, ...STEADY, ease: 'smooth' },
  ...reels,
  { b: TOSSED - STILL, ...STEADY, ease: 'in' },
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

export const BEATING_DROPS = { three: DROP } as const
export const BEATING_AT = { ...WHEN, glass: BATTED + PANE / FRAMES } as const

export const BEATING: readonly PlainKey[] = [...BLOW1, ...ROCKETS, ...BEAM, ...SEESAW, ...KNOCKDOWN]

// What the knocks have left on him: one step more from the picture after the first, the fourth and the fifth contact.
export const wearBeating = (b: number): number => (b >= BEAMED + NEXT ? 3 : b >= THREE + NEXT ? 2 : b >= STRUCK + NEXT ? 1 : 0)

export const heroBeating = (b: number): Hero => {
  const hero = plainHero(BEATING, b), wear = wearBeating(b), lift = buried(hero.state.pose)
  if (wear <= 0 && lift <= 0) return hero
  const pose = { ...hero.state.pose, ground: hero.state.pose.ground + lift }
  return { state: { ...hero.state, pose: wear > 0 ? { ...pose, wear } : pose }, at: [hero.at[0], hero.at[1], hero.at[2] + lift] }
}
