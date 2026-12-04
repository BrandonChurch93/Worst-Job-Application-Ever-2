// THE EFFECTS KIT of the pinball scene (the effects helper's file). Every effect is a plain function of what the caller gives it: the scene's frame n,
// the ball's place on that frame, and the frame of an event of the take. Nothing here keeps a thing from one frame to the next and nothing here holds a
// frame: the caller asks the take by name (clock.ts: at, since, ramp) and hands over frames counted from an event.
//
// HOW A CELL CALLS IT (s0N/effects.ts; the effects layer is drawn last, so the table's lamps are on the list when `lamps` and `dark` look for them):
//   import * as fx from '../kit/fx'
//   export const draw: Draw = (a, out) => {
//     const ball = ballAt(a.n)                                   // the path's, in balls: x, y of its middle, z the height it rests at
//     const was = (back: number) => ballAt(a.n - back)           // where he was so many frames before
//     fx.burn(out, { n: a.n, ball, was, lit: since(a.n, 'houseKick') })
//   }
// Frames are scene frames (60 a second) and may lie between two frames. Places are in balls, as the layout and the path count them.
// In the slowed stretch of shot 3.3 (ruling R8) give `clock`: the take's slowed clock(n) in frames; flames, embers, steam and lamps then run on it.
//
// REAL today (drawn by the table's own lights from a shape this file pushes): burn, coal, comet, wireFire, calm, lamps, dark, sparks, steam, paper,
// bolt, coffee, roofFire, fireworks, scorch.
// STAND-INS today (the name can be called and takes what it will take; it draws nothing yet): ring, clickLight, jet, crown, shards, flash, goldFlood,
// coins, doorStreaks, glassRing.
import type { DrawList, Shape } from '../../../stage/types'
import { APRON_Y, BALL, floorZ, table, tierAt, TIER_Y } from '../../../table/layout'
import { CHAR, CUP, STORM, TOWN, TRACK, TRAIL } from '../../../table/pinfx'
import { CUPS as CUPS_HOP } from '../../../pages/step3/storm'

/** A place of the ball in balls: x and y of its middle on the page, z the height it rests at (the layout's: the Street's floor -3, the Office's -2, Corporate's -1). */
export interface Place { x: number; y: number; z: number }
/** Where the ball was so many scene frames before the frame being drawn (0 = now). The path's `ballAt(n - back)`. */
export type Was = (back: number) => Place

// THE ROUGH SETTING, for the rough pass (every sixth frame, 960 by 540, draft): on unless the site is built with VITE_FX_FULL=1.
// It leaves out: the smoke and the embers of the ball's fire, the far pools of its light on the floor, the scorch trail's glow, the paper blizzard's
// far sheets and the fireworks; the flames, the dark, the lamps, the bolts, the steam and every event stay.
export const ROUGH: boolean = import.meta.env.VITE_FX_FULL !== '1'

const FPS = 60
const clampY = (y: number): number => Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, y))
const floorAt = (y: number): number => floorZ(tierAt(clampY(y)))
const mark = (id: string, x: number, y: number, z: number, v: number[]): Shape => ({ id, part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z * BALL, z1: z * BALL, tone: 'light', v })
const put = (out: DrawList, s: Shape): void => {
  const i = out.findIndex((o) => o.id === s.id)
  if (i >= 0) out[i] = s
  else out.push(s)
}
const px = (p: Place): [number, number, number] => [p.x * BALL, p.y * BALL, p.z * BALL + BALL / 2]

interface Fire { n: number; clock?: number; ball: Place; was: Was }
const fire = (out: DrawList, a: Fire, level: number, lit: number, fourth: number): void => {
  const head = px(a.ball)
  const v: number[] = [level, 0, (a.clock ?? a.n) / FPS, lit / FPS, fourth]
  for (let j = 0; j < TRACK.points; j++) v.push(...(j === 0 ? head : px(a.was(j))))
  put(out, { id: 'pinfx.fire.0', part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v })
  if (ROUGH) put(out, mark('pinfx.cheap', 0, TIER_Y[0]!, 0, [3, 0, 0, 1, 0, 1.6, 1]))
}

/** HE BURNS: the fire on his ball, its flames leaning back along the way he came. `lit`: frames since he caught fire (the burst of catching is its first
 *  13 frames); `level` 0 to 1 takes the whole fire up or down (default 1). */
export function burn(out: DrawList, a: Fire & { lit: number; level?: number }): void {
  const level = Math.max(0, Math.min(1, a.level ?? 1))
  if (level <= 0 || a.lit < 0) return
  fire(out, a, level, a.lit, 0)
}

/** THE COAL, and the smoulder before he is lit: no flame, a glow in the glass with a thread of smoke. `glow` 0 to 1. In the dark it is the coal. */
export function coal(out: DrawList, a: Fire & { glow: number }): void {
  if (a.glow <= 0) return
  fire(out, a, 0, 9 * FPS, Math.min(1, a.glow))
}

/** THE COMET: his fire in the air and on the last wire, one body of flame streaming back along his path. `lit` as in `burn`; `air`: how many of his
 *  newest frames lie in the air, on no wire (0 on the wire; frames since the coil's smash in the flight), so no wire glows under a ball that flies.
 *  The look is in work (the flight test, December 4): today it is the fire of `burn` with the wire ride's one body of flame. */
export function comet(out: DrawList, a: Fire & { lit: number; air?: number; level?: number }): void {
  const level = Math.max(0, Math.min(1, a.level ?? 1))
  if (level <= 0 || a.lit < 0) return
  fire(out, a, level, a.lit, 0)
  put(out, mark('pinfx.ride', 0, TIER_Y[0]!, 0, [1]))
  put(out, mark('pinfx.air', 0, TIER_Y[0]!, 0, [Math.max(0, Math.ceil(a.air ?? 0))]))
}

/** ONE LONG BODY OF FLAME on the wire ride (shot 4.1), over the fire of `burn`. `k` 0 to 1 eases it in and out. */
export function wireFire(out: DrawList, k: number): void {
  if (k > 0) put(out, mark('pinfx.ride', 0, TIER_Y[0]!, 0, [Math.min(1, k)]))
}

/** His fire taken down as he comes to a stand (in a catch seen near), 0 to 1: at 1 the flames are gone and the glow is left. */
export function calm(out: DrawList, k: number): void {
  if (k > 0) put(out, mark('pinfx.calm', 0, TIER_Y[0]!, 0, [Math.min(1, k)]))
}

/** THE LAMPS, bank by bank: how lit each board's lamps and inserts are, 0 to 1, as [Corporate, Office, Street]; `flash` adds a burst of light on a board
 *  (the bank bursting on under the flight), same order. `keep`: ids of lamps that stay as they are. Call it after the table has drawn. */
export function lamps(out: DrawList, a: { banks: [number, number, number]; flash?: [number, number, number]; keep?: readonly string[] }): void {
  const whole = (a.banks[0] + a.banks[1] + a.banks[2]) / 3
  const most = Math.max(0, ...(a.flash ?? [0, 0, 0]))
  for (const s of out) {
    if (s.part !== 'table-lights' || !s.v || s.v.length === 0 || a.keep?.includes(s.id)) continue
    if (s.kind === 'anchor') s.v = s.v.map((v, i) => (i === 1 ? v : i === 2 ? Math.max(v * whole, most) : v * whole))
    else if (s.id.startsWith('lamp.') || s.id.startsWith('insert.')) {
      const k = tierAt(clampY((s.y + s.h / 2) / BALL))
      s.v = [Math.min(1, s.v[0]! * a.banks[k]! + (a.flash?.[k] ?? 0)), ...s.v.slice(1)]
    }
  }
}

/** THE DARK: the blackout. `level` 0 to 1: at 1 every lamp, insert and the table's general light is out, and his coal and the rims of what burns stand
 *  alone. `keep`: ids of lamps left lit (the plate Unemployment Office, the lamp over HQ's door). Call it after the table has drawn.
 *  The one sign left lit and HQ's door lit alone are in work: today `keep` holds lamps only. */
export function dark(out: DrawList, a: { level: number; keep?: readonly string[] }): void {
  const level = Math.max(0, Math.min(1, a.level))
  if (level <= 0) return
  lamps(out, { banks: [1 - level, 1 - level, 1 - level], keep: a.keep })
  put(out, mark('pinfx.dark', 0, TIER_Y[0]!, 0, [level]))
}

/** SPARKS at a place (a rail's turn in the chute, the lamps snapping out). `age`: frames since the event; `id`: any whole number, one for each burst. */
export function sparks(out: DrawList, a: { id: number; at: { x: number; y: number }; age: number }): void {
  if (a.age < 0 || a.age > 90) return
  out.push(mark(`pinfx.sparks.${a.id}`, a.at.x, clampY(a.at.y), floorAt(a.at.y), [a.age / FPS, a.id]))
}

/** STEAM from a place (the firehouse's eaves while it holds him). `age`: frames since it began (it lasts 90); `thin` 1 to 0 blows it away. */
export function steam(out: DrawList, a: { id: number; at: { x: number; y: number }; age: number; thin?: number }): void {
  if (a.age < 0 || a.age >= 90) return
  out.push(mark(`pinfx.steam.${a.id}`, a.at.x, clampY(a.at.y), floorAt(a.at.y), [a.age / FPS, a.id, a.thin ?? 1]))
}

/** THE PAPER BLIZZARD over a board. `age`: frames since the storm began; `storm`: how many frames the storm lasts; `left` 1 to 0 takes it away.
 *  After `storm` frames the paper hangs in the air until `left` falls. */
export function paper(out: DrawList, a: { at: { x: number; y: number }; age: number; storm: number; left?: number }): void {
  if (a.age < 0 || (a.left ?? 1) <= 0) return
  out.push(mark('pinfx.paper', a.at.x, clampY(a.at.y), floorAt(a.at.y), [a.age / FPS, a.left ?? 1, a.storm / FPS]))
}

const cupOf = (id: string): { c: readonly [number, number]; r: number; tier: number } | undefined => table.bumpers.find((b) => b.id === id)

/** A BOLT of lightning from one cup to another (ids of the layout, as the take's event gives them). `age`: frames since the blow (it lives 8 or so);
 *  `id`: any whole number, one for each bolt. For the one bolt joining three cups call it for each pair. */
export function bolt(out: DrawList, a: { n: number; id: number; from: string; to: string; age: number }): void {
  const p = cupOf(a.from)
  const q = cupOf(a.to)
  const life = STORM.bolt * FPS
  if (!p || !q || a.age < 0 || a.age >= life) return
  out.push(mark(`pinfx.bolt.${a.id}`, p.c[0], p.c[1], floorZ(p.tier), [a.age / life, a.id, a.n / FPS, q.c[0] * BALL, q.c[1] * BALL, floorZ(q.tier) * BALL, 0]))
}

/** COFFEE jumps from a struck cup, away from the ball. `cup`: the cup's id; `ball`: his place at the blow; `age`: frames since the blow; `hard` 0 to 1. */
export function coffee(out: DrawList, a: { id: number; cup: string; ball: { x: number; y: number }; age: number; hard?: number }): void {
  const cup = cupOf(a.cup)
  if (!cup || a.age < 0 || a.age >= CUP.life * FPS) return
  const dx = cup.c[0] - a.ball.x
  const dy = cup.c[1] - a.ball.y
  const d = Math.hypot(dx, dy) || 1
  out.push(mark(`pinfx.cup.${a.id}`, cup.c[0], cup.c[1], floorZ(cup.tier), [a.age / FPS, a.id, dx / d, dy / d, a.hard ?? 1, cup.r, CUPS_HOP.hop, CUPS_HOP.up]))
}

/** A BUILDING OR A SIGN BURNS: flames on the roof of a model of the layout (its id, as `street.firehouse`). `age`: frames since it caught; `level` 0 to 1;
 *  `dying`: true once it goes out. The sign You're Fired stands on the firehouse: its fire is this one on that model until the sign's own is built. */
export function roofFire(out: DrawList, a: { n: number; clock?: number; model: string; age: number; level?: number; dying?: boolean }): void {
  const m = table.models.findIndex((x) => x.id === a.model)
  const level = Math.max(0, Math.min(1, a.level ?? Math.min(1, a.age / (TOWN.rise * FPS))))
  if (m < 0 || a.age < 0 || level <= 0) return
  const model = table.models[m]!
  const [x, y, w, h] = model.box
  out.push({ id: `pinfx.roof.${m}`, part: 'table-lights', kind: 'box', x: (x + w / 2) * BALL, y: (y + h / 2) * BALL, w: 0, h: 0, z0: (floorZ(model.tier) + (model.base ?? 0) + model.h) * BALL, z1: 0, tone: 'light', v: [level, m, (a.clock ?? a.n) / FPS, a.age / FPS, w * BALL, h * BALL, Math.min(TOWN.most, model.h * TOWN.tall) * BALL, model.round ? 1 : 0, a.dying ? 1 : 0, 1 + CHAR.on.indexOf(model.id)] })
}

/** FIREWORKS over a board (tried at the pay-out, shot 5.5). `age`: frames since it was fired; `colour` 0, 1, 2...; `id`: one for each rocket. Left out of the rough setting. */
export function fireworks(out: DrawList, a: { id: number; at: { x: number; y: number }; age: number; colour?: number }): void {
  if (ROUGH || a.age < 0) return
  out.push(mark(`pinfx.works.${a.id}`, a.at.x, clampY(a.at.y), floorAt(a.at.y), [a.age / FPS, a.id, a.colour ?? 0, 0]))
}

/** THE SCORCH TRAIL his fire draws on the floor: the way he came over the last `frames` frames, where he rolled on a floor. `left` 1 to 0 takes it away. */
export function scorch(out: DrawList, a: { was: Was; frames: number; left?: number }): void {
  const left = Math.max(0, Math.min(1, a.left ?? 1))
  if (left <= 0 || a.frames < 2) return
  const step = Math.max(1, Math.ceil(a.frames / TRAIL.points))
  const v: number[] = [left, 0]
  for (let back = Math.floor(a.frames / step) * step; back >= 0; back -= step) {
    const p = a.was(back)
    if (Math.abs(p.z - floorAt(p.y)) > TRAIL.near) continue
    v.push(back / FPS, p.x * BALL, p.y * BALL, floorAt(p.y) * BALL, 0, 1)
  }
  v[1] = (v.length - 2) / 6
  if (v[1]! > 0) put(out, { id: 'pinfx.trail', part: 'table-lights', kind: 'box', x: v[3]!, y: v[4]!, w: 0, h: 0, z0: v[5]!, z1: v[5]!, tone: 'light', v })
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// STAND-INS: each name can be called today with what it will take; it draws nothing until it is built. A call need not change when it is.
// Each of the things that break or burn, and the ring on the sign, is its own call: leave the call out and that thing alone is off.

/** A box of the page in balls: the flipper's own outline box, a sign's, a button's. */
export interface Box { x: number; y: number; w: number; h: number; z: number; turn?: number }
/** THE POINTER'S RING: the orange outline the form's active Email field wears, drawn round a thing of the table (a flipper, the sign You're Fired).
 *  `state`: 'flicker' (it wakes under his point and dies: `k` 0 to 1 through its life), 'lit' (held; the flipper lit from inside, lifting a hair),
 *  'burst' (it runs outward at the click or the hit: `k` 0 to 1). */
export function ring(_out: DrawList, _a: { round: Box; state: 'flicker' | 'lit' | 'burst'; k: number; n: number }): void {}
/** THE CLICK'S LIGHT: a ring of light running out over the glass from the place of the click. `age`: frames since the click. */
export function clickLight(_out: DrawList, _a: { at: { x: number; y: number; z: number }; age: number }): void {}
/** THE CROWN: his coal grown to full fire with a crown of flame on the rim (shot 4.5). `k` 0 to 1 through the half second of growing. */
export function crown(_out: DrawList, _a: Fire & { k: number }): void {}
/** THE JET: the gathered fire let go backward, 6 frames at the last flip, 4 at HQ's door. `age`: frames since it let go; `frames`: how long it lasts. */
export function jet(_out: DrawList, _a: Fire & { age: number; frames: number }): void {}
/** GLASS BREAKS at a place (the coil's lip, HQ's door, the windows): shards flying on from the blow. `age`: frames since the blow; `way`: where he went, in balls a frame. */
export function shards(_out: DrawList, _a: { id: number; at: Place; way: { x: number; y: number; z: number }; age: number }): void {}
/** THE FLASH of a blow. `age`: frames since it. */
export function flash(_out: DrawList, _a: { at: Place; age: number; gold?: boolean }): void {}
/** GOLD LIGHT floods out of a door or a window. `k` 0 to 1. */
export function goldFlood(_out: DrawList, _a: { from: Box; k: number }): void {}
/** COINS fly from a place (the whirling door, the windows, the roof). `age`: frames since they burst; `count`: how many. */
export function coins(_out: DrawList, _a: { id: number; at: Place; age: number; count?: number; up?: number }): void {}
/** THE WHIRLING DOOR'S WINGS as streaks with no single wing to count (ruling T21). `angle`: the door's turn in degrees, from the take's track; `rate`: its rim's speed in balls a second. */
export function doorStreaks(_out: DrawList, _a: { at: { x: number; y: number; z: number }; angle: number; rate: number; n: number }): void {}
/** HIS GLASS AS THE ONE BRIGHT THING going round in the whirling door. `k` 0 to 1 how bright. */
export function glassRing(_out: DrawList, _a: { ball: Place; k: number }): void {}
