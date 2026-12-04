import type { CursorPose } from '../body'
import type { LookMaker } from '../contract'
import { config } from '../../config'
import { AXIS } from '../model/shape'

const ramp = (u: number, a: number, b: number): number => Math.min(1, Math.max(0, (u - a) / (b - a)))
const smooth = (t: number): number => t * t * (3 - 2 * t)
const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const arc = (u: number): number => Math.sin(Math.PI * Math.min(1, Math.max(0, u)))
const TAU = 2 * Math.PI
const eased = (list: readonly (readonly [number, number])[], u: number): number => {
  for (let i = 1; i < list.length; i++) {
    const [a, from] = list[i - 1]!
    const [b, to] = list[i]!
    if (u < b) return mix(from, to, smooth(ramp(u, a, b)))
  }
  return list[list.length - 1]![1]
}
const keyed = (list: readonly (readonly [number, number])[], u: number): number => {
  if (u <= list[0]![0]) return list[0]![1]
  for (let i = 1; i < list.length; i++) {
    const [a, from] = list[i - 1]!
    const [b, to] = list[i]!
    if (u < b) {
      const x = (u - a) / (b - a)
      return mix(from, to, to > from ? 1 - (1 - x) * (1 - x) : x * x)
    }
  }
  return list[list.length - 1]![1]
}
// How much of the film's hairlines the lying body shows.
const DEEP = 0.34

// The film's arrow after the pinball, on the result screen. Seconds before the press unless said. `gather` and `rise`: from when to when it tries and fails, and gets up. `ahead`: seconds before the view begins to go back by which it is up.
// `land`, seconds after the ball lets it out: it begins as it stood in the ball, `short`, leant by `lean`, as soft as `melt`, at the `size` and the page pixels `at` aside and `from` up that keep it where the ball held it; for `drop` it is tossed `high` page pixels up, at its top by the share `tips`, turns to the way it lies in even steps, grows evenly to `wide` and goes `limp`; it strikes, `wide` wider and `low` flatter for `strike`, and bounces once, `hop` page pixels high, between the two times of `bounce` after the strike. `under`: whether its dust is the small low puff.
// `pant`: lying, it pants till it gathers. `breaths`, first to last: how long each is and how deep, a third number where the breath is caught half way in, by the shares and depths of `catch`; a breath is full by the share `fills` of it; one of no depth is a rest. `last`: the seconds over which it fills the last one, how deep, and the seconds it holds it before it gathers. Filled, its body is wider across and its tip stays where it is. `keeps`: the breath it keeps between two of the breaths after. `spent`: how much flatter a breath leaves it.
// `draws`: the shares of the gather by which it has drawn in and till which it holds, and how narrow. `pushes`: the shares between which the tip end goes up a `third`, sags to `sag` and goes up whole. `tries`: the shares at which the tip is up, gives, is down and has settled. `strain`: the breath it holds as it pushes. `curl`: how far its tail curls with the push. `shake`: how far the lifted end shakes, how many times a second, and how far at the last, over the share `last`. `puff`: seconds of the small dust under the end that fell, and where under it. `slap`: how far the end bounces back up, how much wider and flatter the strike is and for what share, and how high the body hops, in hover heights (third). `pants`: the heavy breaths after, as `breaths`, in shares of the gather.
// Where the view goes back to the film's own before the press, later than `rise` ends: the rise ends where the view begins to go back, and what follows is its own. `card`: seconds after that at which the card starts to come; by then it has the pointer's own size and outline again. `looks`: seconds after the card starts between which it turns its tip to it, and between which it turns back, by `look`. `takes`: its slumps as it stands, each as the seconds after the card starts at which it begins to sink, is lowest and is up again, the share it sinks by, how far its fore end hangs and the radians it tips aside.
// `drags`: the way to the button, each drag as the shares of the time at which it starts and ends and the share of the way done by its end. `rests`: how far it slumps between two drags, twice that at the long stop. `dips`: how much shorter it sinks in the rest after each of the first two. `hauls`: hover heights it gains in a drag. `lurch`: page pixels it staggers aside in one, to either side in turn.
// `rises`, in shares of the rise: by `push` its fore end is up by `fore`, on its wings; it rests there till `rest`, shivering by the share and at the rate of `shiver`, takes the one breath of `breath` and draws its tail under by `tuck`; between the shares of `gives` it sinks by `sinks`, once; between the first and last shares of `reels` it reels back toward the way it lay, furthest at the middle one, by so many radians, and its fore end hangs by the last number; by `off` it is off the floor, `stand` hover heights up (the second once the view has gone back), still `soft` and running by `runs` (`thin` once the view has gone back) and `larger`, as a body nearer the lens; it is the page's pointer again only `settles` seconds before the press. `shade`: page pixels off the floor at which the soft shade under it is whole, and how dark that is. As it rests it gathers itself by `gathers`. Between the first two shares of `turn` it comes half round to the pointer's heading about its own middle and between the last two the rest of the way, where it stays till it goes, over `goes` seconds where no way is told. `droop`: standing, how far its fore end hangs, how much shorter it is, how it leans and bends. `heals`: seconds before the press between which its hairlines go.
export const SPENT = {
  wide: 1.35, gather: [4.5, 3.6667], rise: [3.6667, 2.1], ahead: 0.3, leaves: 1.5,
  land: { drop: 14 / 60, tips: 0.45, strike: 0.02, bounce: [0.009, 0.102], high: 18, hop: 12, limp: 1, wide: 0, low: 0.3, under: 1, from: -15, short: 0.96, lean: -0.28, melt: 0.6, size: 1.02, at: [-13.6, 12] },
  pant: { fills: 0.42, breaths: [[28 / 60, 1.62], [32 / 60, 1.56], [36 / 60, 1.52], [44 / 60, 0.9], [50 / 60, 0.82, 1], [36 / 60, 0.96], [42 / 60, 0.63], [12 / 60, 0]], last: [40 / 60, 1.12, 10 / 60], catch: [0.4, 0.58, 0.55, 0.45] }, keeps: 0.12, spent: -0.12,
  draws: [0.2, 0.1, -0.4], pushes: [0.1, 0.22, 0.28, 0.5], third: 0.36, sag: 0.24, tries: [0.5, 0.64, 0.76, 0.84], heaves: [[0.5, 1], [0.55, 0.78], [0.6, 0.96], [0.64, 0.74]], slips: [0.61, 0.65, 0.1],
  pants: [[0.76, 0.86, 1, 1.4]], tucks: [0.88, 1, 0.3, 0.7],
  lift: 0.8, gives: 0.22, strain: 0.45, curl: 0.35, shake: [0.03, 8.57, 0.14, 13.3], last: 0.16, slap: [0.06, 0.04, 0, 0.15, 0.016], dust: 0.2, puff: [0.33, 2.5, 5],
  rises: { push: 0.1, fores: [[0, 0], [0.06, 0.3], [0.1, 0.24], [0.17, 0.55], [0.24, 0.82], [0.32, 1], [0.4, 1.05], [0.48, 0.8]], eases: [0.36, 0.62], ups: [[0.28, 0], [0.38, 0.1], [0.5, 0.32], [0.62, 0.64], [0.7, 0.34], [0.81, 0.3], [0.94, 0.92], [1, 1]], loads: [0.12, 0.3, 0.05, 9], presses: [0.24, 0.34, 0.3], rest: 0.62, reels: [0.6, 0.72, 0.94, 0.24, 0.28], sways: [0.7, 0.98, 0.06], off: 0.94, turn: [0.1, 0.34, 0.4, 0.85], gathers: 0.08, sinks: 0, gives: [0.27, 0.36], fore: 1, shiver: [0.012, 6], breath: [0.02, 0.14, 0.3, 0.7], tuck: 0.35, stand: [7, 2], goes: 0.5, soft: 1, runs: 0.32, thin: 0.32, larger: 0.05, settles: 0.2, shade: [10, 0.9] }, heals: [0.2, 0.03],
  breath: { lying: 0.5, up: 0.25, tail: 0.08, long: 0.01, every: 0.95, deep: 0.55, near: 1, lead: 0.342, swells: 0.05, rocks: 0, wags: -0.3, rock: 0, prop: 0.3, arm: 9.5 },
  lie: { spin: -1, mid: 55, bend: 0.4, melt: 0.32, low: 0.4 },
  droop: { hang: 0.14, long: 1, lean: 0, bend: -0.42, tips: 0, rolls: 0.15, turn: -0.2 },
  own: 0.7, sway: [0.03, 0.9, 0.07], waver: [5, 1.1, 0.16], drop: [0.1, 0.8, 1.12],
  card: 0.6, looks: [0.13, 0.37, 1.85, 2.3], look: 0.6, takes: [[0.4, 0.58, 0.7, 1.12, 0.5, 1, 0, 0.31, 0, 0, 1], [1.15, 1.3, 1.36, 1.64, 0.3, 0, 0.35, 0.14, 0.085, 0.05, 0]], catch: [[0, 1], [0.4, 0.42], [0.56, 0.58], [1, 0]], foot: 0.9,
  drags: [[0, 0.105, 0.16], [0.17, 0.3, 0.46], [0.36, 0.5, 0.62], [0.62, 0.78, 0.8], [0.84, 1, 1]], rests: 0.35, dips: 0.12, hauls: 1, lurch: 4
} as const

export interface Spent { lift: number; flat: number; rim: number; low: number; rear: number; heave: number; tremble: number; melt: number; crack: number; even: number; sag: readonly [number, number]; dust: number; runs: number; under: number; own: number }

const breathed = (list: readonly (readonly number[])[], u: number, ends: number): number => {
  for (let i = 0; i < list.length; i++) {
    const [a, b, c, d] = list[i] as [number, number, number, number]
    const was = i > 0 ? list[i - 1]![4] ?? SPENT.keeps : 0
    if (u >= a && u < c) return u < b ? mix(was, d, smooth(ramp(u, a, b))) : mix(d, i === list.length - 1 ? ends : list[i]![4] ?? SPENT.keeps, smooth(ramp(u, b, c)))
  }
  return u >= list[list.length - 1]![2]! ? ends : u >= list[0]![0]! ? SPENT.keeps : 0
}

const panted = (before: number): number => {
  const N = SPENT.pant
  const [fill, held, hold] = N.last
  if (before <= hold) return held
  if (before < hold + fill) return mix(SPENT.spent, held, smooth(1 - (before - hold) / fill))
  let at = hold + fill
  for (let i = N.breaths.length - 1; i >= 0; i--) {
    const [len, deep, broken] = N.breaths[i] as readonly [number, number, number?]
    if (before < at + len) {
      const u = 1 - (before - at) / len
      const from = i === 0 ? 0 : SPENT.spent
      if (u >= N.fills) return mix(deep, SPENT.spent, smooth((u - N.fills) / (1 - N.fills)))
      const x = u / N.fills
      const C = N.catch
      const got = !broken ? smooth(x) : x < C[0] ? C[2] * smooth(x / C[0]) : x < C[1] ? mix(C[2], C[3], smooth((x - C[0]) / (C[1] - C[0]))) : mix(C[3], 1, smooth((x - C[1]) / (1 - C[1])))
      return mix(from, deep, got)
    }
    at += len
  }
  return 0
}

// The share of the way to the button done at the share `k` of the time: drags with rests between, the first the fastest.
export function spentWay(k: number): number {
  let done = 0
  for (const [a, b, w] of SPENT.drags) {
    if (k <= a) return done
    if (k < b) {
      const x = (k - a) / (b - a)
      return done + (w - done) * (0.4 * smooth(x) + 0.6 * (1 - (1 - x) * (1 - x)))
    }
    done = w
  }
  return 1
}

// Where it is in a drag at the share `k` of the time: how hard it hauls, how deep it rests, and to which side it staggers.
const dragged = (k: number): { haul: number; rest: number; side: number } => {
  const D = SPENT.drags
  for (let i = 0; i < D.length; i++) {
    const [a, b] = D[i] as readonly [number, number, number]
    if (k < a) {
      const from = i > 0 ? D[i - 1]![1] : 0
      return { haul: 0, rest: i > 0 ? arc((k - from) / (a - from)) * (a - from > 0.1 ? 2 : 1) : 0, side: 0 }
    }
    if (k < b) return { haul: arc((k - a) / (b - a)), rest: 0, side: i % 2 ? 1 : -1 }
  }
  return { haul: 0, rest: 0, side: 0 }
}

// What it does `since` seconds after the ball let it out and `until` seconds before it presses. `out`: seconds before the press at which the view begins to go back. `gone`: the share of the time of its way to the button, where the page tells it; below 0 where it does not. `card`: seconds after the view begins to go back at which the page's card begins to show; its look toward the card follows it.
export function spentPose(p: CursorPose, since: number, until: number, out: number = SPENT.rise[1], gone = -1, card: number = SPENT.card): CursorPose {
  const S = SPENT
  if (since < 0) return p
  const late = Math.max(0, out - S.rise[1])
  const short = until - late - S.ahead
  const told = gone >= 0 && gone <= 1
  const drag = told ? dragged(gone) : { haul: 0, rest: 0, side: 0 }
  const seen = late > 0 ? out - until - card : -1
  const look = late > 0 ? smooth(ramp(seen, S.looks[0], S.looks[1])) * (1 - smooth(ramp(seen, S.looks[2], S.looks[3]))) : 0
  let sunk = 0
  let taken = 0
  let tipped = 0
  let sat = 0
  if (late > 0) for (const [a, b, h, c, deep, hangs, aside, short, keeps, leads, caught] of S.takes) {
    const back = (at: number): number => (caught ? eased(S.catch, ramp(at, h, c)) : 1 - smooth(ramp(at, h, c)))
    const k = seen < h ? smooth(ramp(seen, a, b)) : back(seen)
    const first = seen + leads < h ? smooth(ramp(seen + leads, a, b)) : back(seen + leads)
    sunk += deep * k
    taken += hangs * k
    tipped += aside * first
    sat += short * k + keeps * (seen < h ? smooth(ramp(seen, a, b)) : told ? 1 - smooth(ramp(gone, 0, S.drags[0][1])) : 1)
  }
  const L = S.land
  const fell = ramp(since, 0, L.drop)
  const tossed = fell < L.tips ? smooth(fell / L.tips) : 1 - ((fell - L.tips) / (1 - L.tips)) ** 2
  const land = since >= L.drop ? 1 : 0
  const strike = land * (1 - ramp(since, L.drop, L.drop + L.strike))
  const hopped = ramp(since, L.drop + L.bounce[0], L.drop + L.bounce[1])
  const g = ramp(short, S.gather[0], S.gather[1])
  const fall = ramp(g, S.tries[1], S.tries[2])
  const P = S.pushes
  const pushed = g < P[1] ? S.third * smooth(ramp(g, P[0], P[1])) : g < P[2] ? mix(S.third, S.sag, smooth(ramp(g, P[1], P[2]))) : mix(S.sag, 1, smooth(ramp(g, P[2], P[3])))
  const tried = g < S.tries[1] ? pushed * keyed(S.heaves, g) : (1 - S.gives) * (1 - fall * fall * fall)
  const shaking = g < S.tries[1] ? ramp(g, P[2], P[3]) * mix(S.shake[0], S.shake[2], ramp(g, S.tries[0], S.tries[1])) : 0
  const slipped = S.slips[2] * smooth(ramp(g, S.slips[0], S.slips[1]))
  const tucked = g >= S.tries[2] ? smooth(ramp(g, S.tucks[0], S.tucks[1])) : 0
  const struck = g >= S.tries[2] ? 1 - ramp(g, S.tries[2], S.tries[2] + S.slap[4]) : 0
  const hop = g >= S.tries[2] ? arc(ramp(g, S.tries[2], S.tries[3])) : 0
  const r = ramp(short, S.rise[0], S.rise[1])
  const R = S.rises
  const up = keyed(R.ups, r)
  const fore = keyed(R.fores, r) * (1 - smooth(ramp(r, R.eases[0], R.eases[1])))
  const reel = smooth(ramp(r, R.reels[0], R.reels[1])) * (1 - smooth(ramp(r, R.reels[1], R.reels[2])))
  const pressed = arc(ramp(r, R.presses[0], R.presses[1]))
  const loaded = arc(ramp(r, R.loads[0], R.loads[1]))
  const drop = smooth(ramp(until, S.drop[0], 0))
  const firm = up * (1 - drop * S.drop[1]) * (1 - sunk) * (1 - S.rests * drag.rest)
  const plain = smooth(ramp(out - until, 0, S.card))
  const settled = smooth(ramp(until, R.settles, 0))
  const stiff = firm * (1 - R.soft * (1 - settled))
  const floored = land > 0 ? 1 - firm : 0
  const lies = (land > 0 ? 1 - R.gathers * smooth(ramp(r, 0, R.rest)) : L.limp * fell) * (1 - stiff)
  const kept = 1 - 0.5 * (smooth(ramp(r, R.turn[0], R.turn[1])) + smooth(ramp(r, R.turn[2], R.turn[3])))
  const way = p.spin + S.lie.spin * fell * kept
  const size = (1 + (L.size ** (1 - fell) * S.wide ** fell - 1) * (1 - plain)) * (1 + R.larger * up * (1 - plain))
  const mid = S.lie.mid * (size / S.wide) * (told ? 1 - smooth(ramp(gone, 0, S.drags[0][1])) : smooth(ramp(until, S.leaves - R.goes, S.leaves)))
  if (told && gone < S.drags[2][0]) sat += S.dips * smooth(Math.min(1, 1.5 * drag.rest))
  const sits = 0.5 * config.cursor.heightPxAt1080 * p.scale * size * sat
  const foot = S.foot * config.cursor.heightPxAt1080 * p.scale * size
  const drawn = g >= S.tries[2] ? 0 : smooth(ramp(g, 0, S.draws[0]))
  const near = 1 - smooth(ramp(out - until, S.card, 2 * S.card))
  const stood = Math.max(0, S.rise[1] + S.breath.lead - short)
  const lying = g <= 0 ? panted(short - S.gather[0]) : g < S.tries[2] ? mix(mix(S.pant.last[1], S.draws[2], drawn), S.strain, smooth(ramp(g, P[0], P[3])) * (1 - fall)) : S.spent * (1 - up) + breathed(S.pants, g, 0) * (1 - ramp(r, 0, 0.1)) + (r > 0 ? breathed([R.breath], r, 0) : 0)
  const breath = mix(lying, mix(S.breath.deep, S.breath.near, near) * (0.5 - 0.5 * Math.cos((TAU * stood) / S.breath.every)), up) * land
  const jolt = 0.6 * Math.sin(TAU * S.shake[1] * since) + 0.4 * Math.sin(TAU * S.shake[3] * since + 1.3)
  const walk = told ? 0 : arc(ramp(until, S.leaves, 0.25))
  const sway = (mix(S.sway[0], S.sway[2], near) * Math.sin(TAU * S.sway[1] * since) + R.sways[2] * Math.sin(TAU * ramp(r, R.sways[0], R.sways[1]))) * up * (1 - drop) + S.waver[2] * Math.sin(TAU * S.waver[1] * since + 1) * walk
  const side = S.waver[0] * Math.sin(TAU * S.waver[1] * since) * walk + S.lurch * drag.side * drag.haul
  const hang = mix(S.droop.hang, 1, Math.min(1, taken + drag.rest + R.reels[4] * reel)) * up
  const rocked = Math.max(0, breath) * floored * (1 - ramp(g, 0, P[0]) * (1 - fall))
  const rock = S.breath.rock * rocked + S.breath.prop * R.fore * fore
  const rear = (S.breath.rocks * rocked + S.lift * Math.sqrt(Math.max(0, tried + jolt * shaking + S.slap[0] * hop)) + R.fore * fore * (1 - R.sinks * smooth(ramp(r, R.gives[0], R.gives[1]))) * (1 - R.shiver[0] * (0.5 + 0.5 * Math.sin(TAU * R.shiver[1] * since)) - R.loads[2] * loaded * (0.5 + 0.5 * Math.sin(TAU * R.loads[3] * since))) - hang) * (1 - drop)
  const lift = config.scale.heights.cursorHover * mix(R.stand[0], R.stand[1], plain) * firm * (1 - drop)
  const turned = way + sway + S.look * look + S.droop.turn * up + slipped * kept + S.lie.spin * R.reels[3] * reel
  const spent: Spent = {
    lift,
    flat: lies,
    rim: land > 0 ? Math.max(lies, 1 - plain) : lies,
    low: S.lie.low * lies * (1 - Math.min(1, Math.max(tried, fore))) + L.low * strike + S.slap[3] * struck,
    rear,
    heave: breath * mix(S.breath.up, S.breath.lying, lies),
    tremble: 0,
    melt: mix(mix(L.melt, S.lie.melt, fell), mix(R.runs, R.thin, plain) * (1 - settled), firm),
    crack: land * (1 - smooth(ramp(until, S.heals[0], S.heals[1]))),
    even: land * (0.5 + 0.5 * up) * (1 - settled),
    sag: [S.droop.tips * up * (1 - settled) - rock, S.droop.rolls * up * (1 - settled) + (S.tucks[2] * tucked + R.presses[2] * pressed) * (1 - up) * floored],
    dust: land > 0 && since - L.drop < S.dust ? (since - L.drop) / S.dust : -1,
    runs: g <= 0 ? 1 : 0,
    under: g <= 0 ? L.under : 0,
    own: S.own * Math.min(1, Math.max(0, rear)) * floored
  }
  return {
    ...p, damage: [], wounds: [], spent,
    x: p.x + L.at[0] * (1 - smooth(fell)) + side * Math.cos(p.spin) + (mid - sits) * (-AXIS[0] * Math.cos(way) + AXIS[1] * Math.sin(way)) + foot * (AXIS[0] * (Math.cos(turned) - Math.cos(turned + tipped)) - AXIS[1] * (Math.sin(turned) - Math.sin(turned + tipped))), y: p.y + L.at[1] * (1 - smooth(fell)) + side * Math.sin(p.spin) + (mid - sits) * (-AXIS[0] * Math.sin(way) - AXIS[1] * Math.cos(way)) + foot * (AXIS[0] * (Math.sin(turned) - Math.sin(turned + tipped)) + AXIS[1] * (Math.cos(turned) - Math.cos(turned + tipped))),
    z: p.z + config.scale.heights.cursorHover * (S.slap[2] * hop + (mix(R.stand[0], R.stand[1], plain) * firm + S.hauls * drag.haul) * (1 - drop)) + (L.from * (1 - smooth(fell)) + L.high * tossed) * (1 - land) + L.hop * 4 * hopped * (1 - hopped) + (config.cursor.heightPxAt1080 / 19) * p.scale * size * S.breath.arm * Math.sin(rock),
    squash: mix(L.short, mix(1, S.droop.long, up) + S.breath.long * breath, fell) * (1 - sat),
    spin: turned + tipped,
    scale: p.scale * size * (1 + S.breath.swells * breath * up) * (1 + L.wide * strike + S.slap[1] * struck) * (1 + (S.drop[2] - 1) * drop),
    lean: mix(L.lean, S.droop.lean * up * (1 - drop), fell),
    bend: mix(S.lie.bend * (1 - S.tucks[3] * tucked) + S.breath.wags * rocked + S.breath.tail * (breath - 0.3) * (1 - Math.min(1, fore)) + S.curl * tried + R.tuck * smooth(ramp(r, R.push, R.rest)), S.droop.bend, up),
    feel: { ...p.feel, puff: 0, tremble: 0, melt: 0, pale: 0, heat: 0, steam: 0, sweat: 0 }
  }
}

export const spentLook: LookMaker | null = (pose, look) => {
  const n = pose.spent
  if (!n) return
  const b = look.body
  b.flat = Math.max(b.flat, n.flat)
  b.rim = n.rim
  b.low = Math.max(b.low ?? 0, n.low)
  b.rear = n.rear < 0 ? n.rear : Math.max(b.rear ?? 0, n.rear)
  b.bared = Math.min(1, Math.max(0, n.rear * 4))
  b.heave = n.heave
  if (n.own > 0) b.own = Math.max(b.own ?? 0, n.own)
  b.tremble = Math.max(b.tremble, n.tremble)
  b.melt = Math.max(b.melt, n.melt)
  b.crack = Math.max(b.crack, n.crack)
  look.effects.sweat = 0
  if (n.lift > 0.5) look.effects.shade = { deep: config.scale.heights.cursorHover + n.lift / pose.scale, amount: SPENT.rises.shade[1] * Math.min(1, n.lift / SPENT.rises.shade[0]) }
  if (n.dust >= 0) {
    look.effects.dust = n.dust
    look.effects.runs = n.runs
    look.effects.under = n.under > 0 ? [SPENT.puff[1], SPENT.puff[2]] : null
  }
  if (n.crack > 0) b.deep = Math.max(b.deep ?? 0, DEEP * n.crack)
  if (n.even > 0) b.even = n.even
  if (n.sag[0] !== 0 || n.sag[1] !== 0) b.sag = n.sag
}
