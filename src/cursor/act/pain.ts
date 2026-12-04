import { PANES, PILLARS } from '../../arena/layout'
import { slabCarry } from '../../arena/lava/slabs'
import { roomDimNow } from '../../arena/roomlight'
import { sweepAngleAt, THROWN } from '../../boss/film/breaks'
import { CUE, SAID, SCENE, filmFrameNow, type CueName } from '../../boss/film/cues'
import { config } from '../../config'
import type { Acting, CursorPose } from '../body'
import type { BodyLook, LookMaker } from '../contract'
import { FEEL, FEEL_KEYS, type Feel } from './feel'

type V2 = [number, number]

export type Cue = CueName
export const at = (cue: Cue): number => (CUE[cue] - SCENE.first) / SCENE.fps

// What the three hits are thrown through and into, by the arena's own ids.
export const PLACES = { pane: THROWN.pane, pillar: THROWN.pillar, boss: [960, 548] as V2, floor: [70, 350, 1850, 1030] as const } as const

export interface Throw { from: V2; to: V2; fly: number; high: number; turns: number; hop: number; skid: number; lie: number; flown?: number; wall?: boolean }
export interface Flown { cx: number; cy: number; z: number; spin: number; squash: number; dust: number }
export interface Pain { crack: number; hits: number; char: number; heat: number; chip: number; flat: number; peel: number; rear: number; tremble: number; melt: number; pale: number; smoke: number; dust: number; gold: number; streak: V2 | null; t: number; sigh?: number }
export interface Marks { t: number }

export const CENTRE: V2 = [18, 32]
// The approved arrow keeps its outline: what the fight may ask of melt and pale at the most. Any melt at all runs the enamel over the dark edge and rounds the body to a lump, so the fight asks for none.
export const CAP = { melt: 0, pale: 0.25 } as const
// While it lies flat it is the approved Flattened figure: `melt` of the melted shape, none of its cracks hidden (`clean`), `rim` how much of the black edge is kept as a thin line, `low` how much thickness is taken away, and it breathes: `sigh` how far the face swells, from `after` s after the slam, easing in over `eases` s.
export const FLATTENED = { melt: 0.32, clean: 0, rim: 1, low: 0, sigh: 1, after: 0.9, eases: 0.5 } as const
// The film's one switch for the wear of the standing figure in the finish, from ARMS to PRESS.
export const FILM_WEAR = { finish: true }
const SHARE = { fly: 0.6, hop: 0.17, back: 14, drop: 0.14, held: 0.62 } as const

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v))
const ramp = (u: number, a: number, b: number): number => clamp((u - a) / (b - a), 0, 1)
const smooth = (t: number): number => t * t * (3 - 2 * t)
const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const arc = (u: number): number => 4 * u * (1 - u)
const pulse = (u: number, a: number, wide: number): number => arc(ramp(u, a - wide * 0.3, a + wide * 0.7))
const TAU = 2 * Math.PI
const ahead = (from: number, to: number, least: number): number => to + TAU * Math.ceil((from + least - to) / TAU)

// The throw as a function of the seconds since the hit: a flight with spin, a landing with weight, one hop and a skid; or, with `wall`, a flight that ends against an upright face and a drop to its foot.
export function hurlOf(u: number, w: Throw): Flown {
  const dx = w.to[0] - w.from[0]
  const dy = w.to[1] - w.from[1]
  const far = Math.hypot(dx, dy) || 1
  const rate = (w.turns * TAU) / w.fly
  if (w.wall) {
    const k = ramp(u, 0, w.fly)
    const back = SHARE.back * smooth(ramp(u, w.fly, w.fly + SHARE.drop))
    const along = k - back / far
    const top = w.high * arc(SHARE.held)
    const z = u < w.fly ? w.high * arc(k * SHARE.held) : top * (1 - ramp(u, w.fly, w.fly + SHARE.drop) ** 2)
    const hit = rate * w.fly
    const spin = u < w.fly ? rate * u : mix(hit, ahead(hit, w.lie, 0.3), smooth(ramp(u, w.fly, w.fly + SHARE.drop + 0.1)))
    const squash = 1 + 0.08 * arc(k) * (u < w.fly ? 1 : 0) - 0.45 * pulse(u, w.fly, 0.09) - 0.2 * pulse(u, w.fly + SHARE.drop, 0.08)
    const landed = w.fly + SHARE.drop
    return { cx: w.from[0] + dx * along, cy: w.from[1] + dy * along, z, spin, squash, dust: u >= landed && u < landed + 0.5 ? (u - landed) / 0.5 : -1 }
  }
  const a = w.fly
  const b = a + w.hop
  const c = b + w.skid
  const k = ramp(u, b, c)
  const flown = w.flown ?? SHARE.fly
  const hopped = ((1 - flown) * SHARE.hop) / (1 - SHARE.fly)
  const along = u < a ? flown * (u / a) : u < b ? flown + hopped * ((u - a) / w.hop) : flown + hopped + (1 - flown - hopped) * (1 - (1 - k) ** 2)
  const z = u < a ? w.high * arc(u / a) + config.scale.heights.cursorHover * (1 - u / a) : u < b ? w.high * 0.16 * arc((u - a) / w.hop) : 0
  const spun = rate * a + rate * 0.5 * w.hop
  const spin = u < a ? rate * u : u < b ? rate * a + rate * 0.5 * (u - a) : mix(spun, ahead(spun, w.lie, 0.6), 1 - (1 - k) ** 2)
  const squash = 1 + 0.08 * arc(ramp(u, 0, a)) * (u < a ? 1 : 0) - 0.34 * pulse(u, a, 0.08) - 0.18 * pulse(u, b, 0.07)
  return { cx: w.from[0] + dx * Math.max(0, along), cy: w.from[1] + dy * Math.max(0, along), z, spin, squash, dust: u >= a && u < a + 0.6 ? (u - a) / 0.6 : -1 }
}
export const restAfter = (w: Throw): number => (w.wall ? w.fly + SHARE.drop + 0.1 : w.fly + w.hop + w.skid)

const paneOf = (): { x: number; y0: number; y1: number } => PANES.find((p) => p.id === PLACES.pane)!
const pillarOf = (): { x: number; y: number } => PILLARS.find((p) => p.id === PLACES.pillar)!

// The first hit: the swept beam catches the arrow on its own line, `lead` s before the cue, and throws it away from the boss; at the cue it goes through the pane. For `run` s before the catch it is brought to that line from wherever the script has it.
export const FIRST = { far: 284, flight: 240, fly: 0.3, high: 150, turns: 2, hop: 0.12, skid: 0.26, lie: 2.3, lead: 0.2, run: 0.5 } as const
export const caught = (): number => at('HIT1') - FIRST.lead
export function firstThrow(): Throw & { cross: number; y: number } {
  const pane = paneOf()
  const angle = sweepAngleAt(CUE.HIT1 - FIRST.lead * SCENE.fps)
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  const gap = (FIRST.flight / FIRST.fly) * FIRST.lead
  const r = (pane.x - PLACES.boss[0]) / dx - gap
  const from: V2 = [PLACES.boss[0] + r * dx, PLACES.boss[1] + r * dy]
  return { from, to: [from[0] + FIRST.far * dx, from[1] + FIRST.far * dy], fly: FIRST.fly, high: FIRST.high, turns: FIRST.turns, hop: FIRST.hop, skid: FIRST.skid, lie: FIRST.lie, flown: FIRST.flight / FIRST.far, cross: FIRST.lead, y: from[1] + gap * dy }
}

// The third hit: a near miss on the boss's side of it throws it against the pillar. It stands `far` px short of the pillar's foot on the line from the boss; for `run` s before the cue it is brought there from wherever the script has it.
export const THIRD = { far: 196, run: 0.5, fly: 0.3, high: 130, turns: 1.5, lie: 2.5, off: 54, still: 0.38, up: 0.5, home: 0.42 } as const
export function thirdThrow(): Throw {
  const foot = pillarOf()
  const d = Math.hypot(PLACES.boss[0] - foot.x, PLACES.boss[1] - foot.y) || 1
  const ux = (PLACES.boss[0] - foot.x) / d
  const uy = (PLACES.boss[1] - foot.y) / d
  return { from: [foot.x + ux * (THIRD.off + THIRD.far), foot.y + uy * (THIRD.off + THIRD.far)], to: [foot.x + ux * THIRD.off, foot.y + uy * THIRD.off], fly: THIRD.fly, high: THIRD.high, turns: THIRD.turns, hop: 0, skid: 0, lie: THIRD.lie, wall: true }
}

// The first round, lost: seconds and px of what follows the first hit. `hangs`: how much of the toss's way it keeps for its first and last frames, so that it hangs whole at the top (1 is an even way). `chest`: how much of its size the whole body swells on a breath as it lies. `stop`: where it lies, clear of the foot of pillar.0. `stood`: the place its way home is reckoned from, as it was, so the power-up stands where it stood.
export const LOST = {
  toss: 0.12, tossHigh: 90, tossFar: 28, hangs: 2, stop: [195, 495] as const, stood: [256, 384] as const, flat: 1.35,
  tryUp: 0.25, tryHold: 0.22, tryDown: 0.15, tryHigh: 0.16, still: 0.85, up: 0.2, bowed: 0.3, shakes: 0.09, askew: -0.7,
  twitch: 0.5, late: 0.2, low: 0.35, bend: 0.6, spent: 0.06, turn: [0.4, 0.6] as const, home: [0.4, 1] as const, breath: [1.3, 0.6, 0.14, 0.3] as const, chest: 0.08, start: [0.1, 0.5, 0.72] as const
} as const
const HEAD = Math.atan2(-0.912, -0.409)
const facing = (dx: number, dy: number): number => Math.atan2(dy, dx) - HEAD

export interface Acted { own: number; cx: number; cy: number; z: number; spin: number; squash: number; scale: number; bend: number; flat: number; peel: number; rear: number; dust: number; still: boolean }

// Where the first round leaves the arrow: flat, after the slam's ring has tossed it; and where its crawl stops.
export function lostPlaces(): { first: Throw & { cross: number; y: number }; flat: V2; stop: V2; home: V2 } {
  const first = firstThrow()
  const away = Math.hypot(first.to[0] - PLACES.boss[0], first.to[1] - PLACES.boss[1]) || 1
  const flat: V2 = [clamp(first.to[0] + ((first.to[0] - PLACES.boss[0]) / away) * LOST.tossFar, PLACES.floor[0] + 20, PLACES.floor[2] - 20), clamp(first.to[1] + ((first.to[1] - PLACES.boss[1]) / away) * LOST.tossFar, PLACES.floor[1] + 60, PLACES.floor[3] - 30)]
  const stop: V2 = [LOST.stop[0], LOST.stop[1]]
  const face = facing(PLACES.boss[0] - LOST.stood[0], PLACES.boss[1] - LOST.stood[1])
  return { first, flat, stop, home: [LOST.stood[0] - (CENTRE[0] * Math.cos(face) - CENTRE[1] * Math.sin(face)), LOST.stood[1] - (CENTRE[0] * Math.sin(face) + CENTRE[1] * Math.cos(face))] }
}

const NONE: Acted = { own: 0, cx: 0, cy: 0, z: 0, spin: 0, squash: 1, scale: 1, bend: 0, flat: 0, peel: 0, rear: 0, dust: -1, still: false }

function lostOf(t: number): Acted {
  const L = LOST
  const { first, stop } = lostPlaces()
  const hit = caught()
  if (t < hit) return { ...NONE, own: smooth(ramp(t, hit - FIRST.run, hit - 0.1)), cx: first.from[0], cy: first.from[1], z: config.scale.heights.cursorHover }
  const toss = at('HIT2') - L.toss
  const turn = at('TURN')
  if (t < toss) {
    const o = hurlOf(t - hit, first)
    return { ...NONE, own: 1, cx: o.cx, cy: o.cy, z: o.z, spin: o.spin, squash: o.squash, dust: o.dust, still: t - hit > restAfter(first) }
  }
  const lie1 = hurlOf(9, first).spin
  const boss = facing(PLACES.boss[0] - stop[0], PLACES.boss[1] - stop[1])
  const lie2 = TAU * Math.round((lie1 + Math.PI) / TAU) + L.askew
  if (t < at('HIT2')) {
    const k = (t - toss) / L.toss
    const h = 0.5 + 0.5 * Math.sign(2 * k - 1) * Math.pow(Math.abs(2 * k - 1), L.hangs)
    return { ...NONE, own: 1, cx: mix(first.to[0], stop[0], h), cy: mix(first.to[1], stop[1], h), z: L.tossHigh * arc(k), spin: mix(lie1, lie2, k), squash: 1 + 0.1 * arc(k) }
  }
  const try0 = (SAID.remember - SCENE.first) / SCENE.fps
  const try1 = try0 + L.tryUp
  const held = try1 + L.tryHold
  const try2 = held + L.tryDown
  const up0 = turn + L.turn[0]
  const up1 = up0 + L.up
  const landed = ramp(t, at('HIT2'), at('HIT2') + 0.04)
  const first1 = t < try1 ? smooth(ramp(t, try0, try1)) : t < held ? 1 : 1 - ramp(t, held, try2) ** 2
  const rise = smooth(ramp(t, up0, up1))
  const lift = t < up0 ? first1 * L.tryHigh : rise
  const round = boss + TAU * Math.round((lie2 - boss) / TAU)
  const turned = smooth(ramp(t, turn + L.turn[0], turn + L.turn[1]))
  const wind = -0.22 * pulse(t, turn + L.turn[0], 0.14)
  const twitch = pulse(t, at('HIT2') + L.twitch, 0.14)
  const way = mix(lie2 - 0.12 * first1 * (t < up0 ? 1 : 0) + 0.1 * twitch * Math.sin(t * 70), lie2, rise)
  const bowed = L.bowed * smooth(ramp(t, try0, try1)) * (1 - turned)
  const shake = t >= try0 && t < up1 + 0.2 ? Math.sin(t * 61) * L.shakes * Math.max(first1 * (t < up0 ? 1 : 0), arc(ramp(t, up0, up1 + 0.2))) : 0
  const stretch = t > up1 ? -L.spent : 0
  const lives = smooth(ramp(t, try2, try2 + L.breath[3])) * (1 - smooth(ramp(t, turn - L.breath[3], turn)))
  const breath = lives * (0.5 - 0.5 * Math.cos((TAU * (t - try2)) / L.breath[0]) + 0.12 * Math.sin(t * 9.1))
  const heard = ramp(t, at('MUSIC'), at('MUSIC') + L.start[0]) * (1 - smooth(ramp(t, at('MUSIC') + L.start[0], at('MUSIC') + L.start[1])))
  const flatness = landed * (1 - smooth(ramp(t, try0, try1)))
  const dust = t < at('HIT2') + 0.55 ? (t - at('HIT2')) / 0.55 : t >= try2 && t < try2 + 0.5 ? (t - try2) / 0.5 : -1
  return {
    own: 1 - smooth(ramp(t, turn + L.home[0], turn + L.home[1])),
    cx: stop[0], cy: stop[1],
    z: config.scale.heights.cursorHover * mix(mix(lift * 2, L.low, rise), 1, turned),
    spin: mix(way, round, turned) + wind + shake,
    squash: 1 - 0.3 * pulse(t, at('HIT2'), 0.08) + 0.06 * twitch + stretch * (1 - turned) - 0.12 * pulse(t, turn + L.turn[0] - 0.04, 0.12) - 0.1 * pulse(t, try2, 0.08),
    scale: mix(1, L.flat, flatness) * (1 + L.chest * Math.max(0, breath) * (1 - ramp(t, turn - L.breath[3], turn - 0.05))), bend: Math.max(bowed + L.breath[2] * breath, L.bend * rise * (1 - turned)), flat: flatness, peel: t < up0 ? 0 : arc(rise) * 0.8, rear: t < up0 ? Math.max(first1 * (0.9 + 0.1 * Math.sin(t * 80) * ramp(t, try1 - 0.05, try1)), L.breath[1] * breath + L.start[2] * heard) : 0, dust,
    still: ((t >= at('HIT2') + 0.06 && t < try0) || (t >= try2 + 0.04 && t < up0)) && twitch <= 0
  }
}

function thirdOf(t: number): Acted {
  const T = THIRD
  const w = thirdThrow()
  const u = t - at('HIT3')
  if (u < 0) return { ...NONE, own: smooth(ramp(u, -T.run, -0.1)), cx: w.from[0], cy: w.from[1], z: config.scale.heights.cursorHover }
  const o = hurlOf(u, w)
  const up0 = restAfter(w) + T.still
  const up1 = up0 + T.up
  const rise = smooth(ramp(u, up0, up1))
  const shake = Math.sin(u * 61) * 0.08 * arc(ramp(u, up0, up1 + 0.25))
  const low = u < w.fly ? o.z : Math.max(o.z, config.scale.heights.cursorHover * rise)
  return { ...NONE, own: 1 - smooth(ramp(u, up1, up1 + T.home)), cx: o.cx, cy: o.cy, z: low, spin: mix(o.spin, ahead(o.spin, 0, 0) - TAU, rise) + shake, squash: o.squash - 0.06 * (1 - rise) * ramp(u, restAfter(w), restAfter(w) + 0.1), dust: o.dust, bend: 0.4 * arc(rise), still: u > restAfter(w) && u < up0 }
}
export const thirdEnds = (): number => at('HIT3') + THIRD.fly + SHARE.drop + 0.1 + THIRD.still + THIRD.up + THIRD.home

// How the beaten arrow lies as the turn comes: its spin, between minus and plus half a turn. The film's figure gets up from it.
export function lyingSpin(): number {
  const a = lostOf(at('TURN') - 1 / SCENE.fps).spin
  return Math.atan2(Math.sin(a), Math.cos(a))
}

// Where its tip is as it lies there, page px, and how high the floor carries it: for the figure that gets up from there.
export function lyingTip(): V2 {
  const o = lostOf(at('TURN') - 1 / SCENE.fps)
  const c = Math.cos(o.spin)
  const s = Math.sin(o.spin)
  return [o.cx - (CENTRE[0] * c - CENTRE[1] * s) * o.scale, o.cy - (CENTRE[0] * s + CENTRE[1] * c) * o.scale]
}
export const lyingHigh = (): number => 2
// Where the thrown and lying arrow is drawn through the lost round, by film frame: the middle of its body in page px and its px above the floor; null before the catch and from the turn on. The film's path reads it, so that no place of it is typed twice.
export function lostPlaceAt(frame: number): { x: number; y: number; z: number } | null {
  const t = (frame - SCENE.first) / SCENE.fps
  if (t < caught() || t >= at('TURN')) return null
  const o = lostOf(t)
  return { x: o.cx, y: o.cy, z: o.z }
}

export function actOf(m: Marks): Acted {
  const t = m.t
  if (t >= caught() - FIRST.run && t < at('TURN') + LOST.home[1]) return lostOf(t)
  if (t >= at('HIT3') - THIRD.run && t < thirdEnds()) return thirdOf(t)
  return NONE
}

// What the hits leave on it, added up over the three, and the gold it carries after the power-up.
// The ember at its burnt tip, a small red glow in the middle of the black soot: for half a second after each hit, then none; it catches again small on MUSIC and grows into the gold of the power-up.
export const EMBER = { coal: 0.5, caught: 0.16, seed: 0.26, full: 0.7, gold: 0.4, cools: 0.35, after: 0.5 } as const
export const STAY = { char: [0.3, 0.44, 0.6] as const, smoke: [0.5, 0.45, 0.7] as const, tremble: 0.22, gold: 0.75 } as const
export function woundsOf(t: number, act: Acted): Pain {
  const h1 = t - caught()
  const h2 = t - at('HIT2')
  const h3 = t - at('HIT3')
  const out = t < at('ARMS') ? 1 : 0
  const on = (h: number): number => ramp(h, 0, 0.04)
  const lying = act.own > 0 && act.z < 1 ? 1 : 0
  const fresh = Math.max(h1 >= 0 ? 1 - ramp(h1, 0.1, 1.6) : 0, h3 >= 0 ? 1 - ramp(h3, 0.1, 1.6) : 0)
  const lit = ramp(t, at('MUSIC'), at('POWERUP'))
  const gold = t < at('POWERUP') ? EMBER.gold * lit * lit : mix(1, STAY.gold, ramp(t, at('ROUND2'), at('ROUND2') + 2)) * (1 - smooth(ramp(t, at('FALL'), at('DOWN'))))
  const ember = h2 < 0 ? 0 : t >= at('POWERUP') ? EMBER.full * (1 - ramp(t, at('POWERUP'), at('POWERUP') + EMBER.cools)) : t < at('MUSIC') ? EMBER.coal * ramp(h2, 0, 0.06) * (1 - ramp(h2, 0.2, EMBER.after)) : mix(EMBER.caught, EMBER.seed, lit) * ramp(t, at('MUSIC'), at('MUSIC') + 0.25)
  return {
    crack: Math.max(0.45 * on(h1), on(h2)) * out,
    hits: (on(h1) + on(h2) + on(h3)) * (1 - FLATTENED.clean * act.flat) * out,
    char: (h3 >= 0 ? mix(STAY.char[1], STAY.char[2], on(h3)) : h2 >= 0 ? mix(STAY.char[0], STAY.char[1], on(h2)) : STAY.char[0] * on(h1)) * out,
    heat: Math.max(h1 >= 0 ? 0.5 * (1 - ramp(h1, 0.1, EMBER.after)) : 0, h3 >= 0 ? 0.5 * (1 - ramp(h3, 0.1, EMBER.after)) : 0, ember) * out,
    chip: on(h3 - THIRD.fly) * out,
    flat: act.flat, peel: act.peel, rear: act.rear,
    tremble: (act.still ? 0 : h3 >= 0 ? Math.max(STAY.tremble, 0.7 * (1 - ramp(h3, 1.5, 2.8))) : h2 >= 0 && t < at('HOLD') ? 0.45 : 0) * out,
    melt: Math.max(CAP.melt * lying, FLATTENED.melt * act.flat) * out,
    pale: (h1 >= 0 && t < at('POWERUP') ? CAP.pale * ramp(h1, 0, 0.5) : h3 >= 0 ? CAP.pale * 0.6 : 0) * out,
    smoke: (h1 < 0 ? 0 : Math.max(fresh, h3 >= 0 ? STAY.smoke[2] : h2 >= 0 ? STAY.smoke[1] : STAY.smoke[0])) * out,
    dust: act.dust, gold, streak: null, t,
    sigh: h2 < 0 ? 0 : act.flat * smooth(ramp(h2, FLATTENED.after, FLATTENED.after + FLATTENED.eases)) * (0.5 - 0.5 * Math.cos((TAU * (h2 - FLATTENED.after)) / LOST.breath[0]))
  }
}

// How it feels through the fight, by the cue it has last passed. Null: the page's own word stands.
const MOODS: [Cue, Acting][] = [['ROUND1', 'confident'], ['STRAFE', 'scared'], ['HIT1', 'exhausted'], ['TURN', 'angry'], ['ROUND2', 'confident'], ['SPEAR', 'shocked'], ['ROCKETS', 'nervous'], ['HIT3', 'scared'], ['GALLOP', 'angry'], ['FALL', 'proud']]
export function moodAt(t: number): Acting | null {
  if (t < at('ROUND1') || t >= at('DOWN')) return null
  let mood: Acting | null = null
  for (const [cue, m] of MOODS) if (t >= at(cue)) mood = m
  return t >= at('ROUND1') + 1.2 && t < at('STRAFE') ? 'nervous' : mood
}

// The feeling is drawn, never played: the mood of the last `MOOD.over` s, evened out, so that a cue changes the face and not the way the arrow moves.
export const MOOD = { over: 0.36, looks: 6 } as const
export function feelAt(t: number, own: Feel): Feel {
  const f = { ...own }
  for (const key of FEEL_KEYS) f[key] = 0
  for (let i = 0; i < MOOD.looks; i++) {
    const m = moodAt(t - (MOOD.over * i) / MOOD.looks)
    const from = m ? FEEL[m] : own
    for (const key of FEEL_KEYS) f[key] += from[key] / MOOD.looks
  }
  return f
}

export const directed = (t: number): Marks => ({ t })

// The floor's slabs jolt, heave and tilt: on the floor the arrow rides its slab; in flight it is free.
export const RIDE = { from: 2, free: 40 } as const
export function ridden(x: number, y: number, z: number, t: number): [number, number, number] {
  const hover = config.scale.heights.cursorHover
  const k = 1 - ramp(z, hover + RIDE.from, hover + RIDE.free)
  if (k <= 0) return [x, y, z]
  const c = slabCarry(x, y, SCENE.first + t * SCENE.fps, z)
  return [mix(x, c.x + 960, k), mix(y, 540 - c.y, k), mix(z, c.z, k)]
}

export const STREAK = { from: 500, full: 1400, long: 0.11, look: 1 / 60, pale: 0.7, most: 1.5 } as const

export function filmed(p: CursorPose, m: Marks, v: V2): CursorPose {
  const o = actOf(m)
  const pain = woundsOf(m.t, o)
  const fight = m.t >= at('ROUND1') && m.t < at('DOWN')
  const felt = feelAt(m.t, p.feel)
  const cold = m.t >= caught() && m.t < at('POWERUP')
  const feel = fight ? { ...felt, melt: Math.min(felt.melt, CAP.melt), pale: Math.min(felt.pale, CAP.pale), ...(cold ? { heat: 0, steam: 0 } : {}) } : felt
  const acting = moodAt(m.t) ?? p.acting
  const c = Math.cos(o.spin)
  const s = Math.sin(o.spin)
  const x = o.cx - (CENTRE[0] * c - CENTRE[1] * s) * o.scale
  const y = o.cy - (CENTRE[0] * s + CENTRE[1] * c) * o.scale
  const pull = o.own > 0 && o.own < 1 ? (o.own - actOf({ t: m.t - STREAK.look }).own) / STREAK.look : 0
  const k = 1 - o.own
  const vx = v[0] * k + pull * (x - p.x)
  const vy = v[1] * k + pull * (y - p.y)
  const fast = Math.hypot(vx, vy)
  if (fight && fast > STREAK.from) {
    const g = ramp(fast, STREAK.from, STREAK.full) * Math.max(pain.gold, STREAK.pale)
    const long = Math.min(STREAK.most * config.cursor.heightPxAt1080 * p.scale, fast * STREAK.long * g)
    pain.streak = [(-vx / fast) * long, (-vy / fast) * long]
  }
  if (o.own <= 0) {
    const [rx, ry, rz] = ridden(p.x, p.y, p.z, m.t)
    return { ...p, acting, feel, x: rx, y: ry, z: rz, pain }
  }
  const near = p.spin + TAU * Math.round((o.spin - p.spin) / TAU)
  const [rx, ry, rz] = ridden(mix(x, p.x, k), mix(y, p.y, k), mix(o.z, p.z, k), m.t)
  return {
    ...p, acting, feel, x: rx, y: ry, z: rz, spin: mix(o.spin, near, k), lean: p.lean * k, squash: mix(o.squash, p.squash, k), scale: mix(o.scale, p.scale, k), bend: mix(o.bend, p.bend, k),
    damage: p.damage.filter((d) => d !== 'flattened'), wounds: p.wounds.filter((w) => w.kind !== 'flattened'), pain
  }
}

// What the white face gives of itself for each share of the room's light that is gone.
export const OWN = 0.8
// The first second of round two, in the film: the face is the lightest thing near it whatever the room does.
export const WHITE = { own: 0.95, frames: 60, eases: 20 }
function ownNow(): number {
  const f = (filmFrameNow() ?? -1e9) - CUE.ROUND2
  const k = f < 0 ? 0 : Math.min(1, Math.max(0, (WHITE.frames + WHITE.eases - f) / WHITE.eases))
  return Math.max(OWN * (1 - roomDimNow()), WHITE.own * k)
}

export const painLook: LookMaker | null = (pose, look) => {
  const n = pose.pain
  if (!n) return
  const b = look.body
  b.own = ownNow()
  b.crack = 0
  b.deep = n.hits / 3
  b.warm = n.gold
  b.char = Math.max(b.char, n.char)
  b.ember = n.heat
  b.soot = 1
  b.flat = Math.max(b.flat, n.flat)
  b.rim = FLATTENED.rim * n.flat
  b.low = FLATTENED.low * n.flat
  b.puff = Math.max(b.puff, FLATTENED.sigh * (n.sigh ?? 0))
  b.peel = Math.max(b.peel, n.peel)
  b.rear = n.rear
  b.tremble = Math.max(b.tremble, n.tremble)
  b.melt = Math.max(b.melt, n.melt)
  b.pale = Math.max(b.pale, n.pale)
  if (n.chip > 0.02) b.holes.push({ x: 0.9, y: 1.1, r: 1.7 * n.chip, glow: 0, burnt: 0 })
  if (n.smoke > 0.02) look.effects.smoke.push({ x: 4, y: 9, amount: n.smoke }, { x: 2, y: 3, amount: n.smoke * 0.8 })
  if (n.dust >= 0 && n.dust < 1) look.effects.dust = n.dust
}

// The standing figure of the power-up is the same arrow: it carries what the hits have left on it, in the film only.
export function wornBody(b: BodyLook): void {
  const f = filmFrameNow()
  if (f === null) return
  const t = (f - SCENE.first) / SCENE.fps
  if (t < caught() || t >= at('PRESS')) return
  b.own = ownNow()
  if (!FILM_WEAR.finish && t >= at('ARMS')) return
  const n = woundsOf(Math.min(t, at('ARMS') - 1 / SCENE.fps), NONE)
  b.crack = 0
  b.deep = n.hits / 3
  b.char = n.char
  b.ember = n.heat
  b.soot = 1
}
