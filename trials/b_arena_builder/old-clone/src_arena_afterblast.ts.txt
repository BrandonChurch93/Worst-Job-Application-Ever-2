// The smoke over the scorched ground after the finishing blast (change note 013, item 13: "after it ends the ground glows redder and
// hotter, scorched and smoking"). FILM ONLY: where no film frame is drawn nothing of this exists in the picture; the live site's
// own wisps (finish.ts) are as they were.
// Bound to the names of the cues, never to frame numbers: its timing follows the blast wherever the cue sheet puts it.
// Off the Submit button, off its words and off the arrow in the film's own picture (the Builder: "Nothing lies across the arrow or
// the words Click to submit, dark or pale"; "no piece on a letter or within 10 px of a letter"): a puff is not drawn where its
// round (the taller way, `tall`) comes within `off` px of the picture of one of them, and is whole `soft` px further out.
import * as THREE from 'three'
import { CUE, SCENE, filmFrameNow, type CueName } from '../boss/film/cues'
import { SIZE } from '../boss/look1/pose'
import { clamp01, rnd } from './change'
import { ARENA, PAGE } from './layout'
import { KEEP, offButton, offWords, wordsBox } from './clear'
import { SCORCH, clearOf, edgeAt, veinOf, type Scorch } from './scorch'
import { roomLightNow } from './roomlight'

const wx = (x: number): number => x - PAGE.w / 2
const wy = (y: number): number => PAGE.h / 2 - y
const smooth = (v: number): number => { const u = clamp01(v); return u * u * (3 - 2 * u) }

// `from`: the cue the blast ends at. `walk`: it is whole until `from` seconds before the press, thins from there to `thin` of
// itself at the press, and on to `last` of itself at the last frame of the scene (the Builder, 02:08Z Dec 2, reading change note
// 013, item 13: scorched ground does not cool at a cut; thin smoke stays through the walk, the landing and the press, thin and
// thinning). The arrow, the button, the camera and every time are as they were (item 14).
// `columns`: the few columns of smoke, each by its foot (px along the blast's line from the middle of the burn, and px across it:
// below 0 is up the page), how tall it stands (px over the floor), how wide it is at its top (px) and how far the wind has carried
// its top (page px). Movable here, in one place. `foot`: how wide a column is at its foot, px. `widens`: under 1, it widens most low
// down. `bend`: over 1, upright at the foot and leaning higher up. `rise`: px a second it first rises. `roll`: px a second its
// billows roll up. `lit`: px of its foot that the hot ground lights from below. `thick`: how much of what lies behind it hides at
// its foot and at its top. `lump`: the smallest and the largest a billow may be, px.
// `sway`: how far its middle line winds from side to side at its top, a share of its width there.
// `low`: the thin smoke that lies low on the scorched ground alone, along the channel and on the burn, through the walk (the
// Builder, 03:37Z Dec 2: "thin, low smoke on the scorched ground may stay along the channel through the walk, on the ground
// alone: under the arrow in the drawing order"). One sheet `high` px over the floor, only where the ground is black and well inside
// it (none within `edge[0]` page px of the black's rim nor on the pale page, whole `edge[1]` px inside: the channel's own middle,
// along its glowing crack), in thin strands with the black between them (`body`: the two levels of its torn pattern between
// which a strand comes; reckoned on the same pattern, about one px in five carries any and the sheet's weight is a tenth of full, where draft 6 had half and a quarter), and off the button and its words by `off` px of the picture, whole
// `soft` px further out (the sheet critic, Dec 2 07:23Z, on draft 6 at film frame 10166: a round grey patch by the button's
// corner "like a breath on glass. Nothing of the smoke within 20 px at 1920 of the words' box or inside the rings"; "Black
// under the smoke"; "the crisp black edge against the page becomes foggy. That edge stays crisp"). Drawn at `order`: after the wound map's marks on the floor (the wreck
// helper's black crust and its glowing cracks, 45.7 and 45.75) and after the arena's own ground of the walk (the pale strip
// along the line he walks), both of which painted over it when it was drawn earlier (seen on two draws), and before all that
// stands (the fire from 46.05, the dust at 46.2, the columns); it hides `thick` of the ground at the
// most, comes over `rise` seconds and drifts `drift` px a second with the wind in long streaks (`streak`: px along the wind and
// across it of its largest). Under the arrow's own close box (`figure`: page px about the spot he stands on, and the px over the
// floor it reaches) it is `near` of itself, which to the eye is gone, and whole `nearSoft` px of a picture 960 wide further out:
// the Builder allows the ground in his ring of 10 px to be at most 8 levels lighter, and on black ground a cover of 9 in 100 was
// MEASURED to lighten it by up to 41 levels (film frame 10176, tree /tmp/c8s-j15), the picture's levels being steep in the dark. `cap`: at the foot of
// the wreck helper's column it is `cap[1]` of itself within `cap[0]` page px, so that the column's root reads against it.
// `wind`: the way the low smoke drifts on the page (a unit of page px): the way the columns' tops are carried.
// `wisps`: the seconds after the blast's end over which the film's older wisps (finish.ts: thin straight cones) give way to these.
// `off`, `soft`: px of the film's picture: nothing of the smoke within `off` px of the Submit button, its words or the arrow's
// box, whole `soft` px further out. `button`: page px added round the button's box (its turn as it lies) and the px it stands
// over the floor. `figure`: the box of the arrow's whole figure about the spot he stands on, page px (as finish.ts has it for the
// wisps: he lies on the page with his head up the page), and the px over the floor his head is at the most when he is tipped up
// for a low lens. `footOff`: page px a column's foot keeps from the button's outline and from the words' box at the least.
// A column stands beyond the button along the blast's line, on the side away from the arrow, and stays; or it is `brief`: it
// stands on the crack down the middle of the channel between him and the button (its foot is set on that crack, `across` from
// it), smokes from the blast's end and gives way as he walks up to it: none of it is left when his box is within `brief.near`
// page px of it, all of it `brief.soft` px further off. Straight up the page from the button the words leave no foot. The one column at the button's cap is the wreck helper's, not one of these
// (the Builder, 01:57Z Dec 2).
// `cap`: the wreck helper's one column, as it has said it stands (05:01Z Dec 2: foot page (1012, 578), top page (1012, 418), upright,
// its middle bending at most 30 px to either side): its middle line from its foot to its top, page px
// from the button's middle, and the page px every foot of these keeps from that line.
export const AFTER = {
  from: 'GONE' as CueName, walk: { from: 2.2, thin: 0.45, last: 0.3 },
  columns: [
    { along: 255, across: -45, tall: 470, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 345, wide: 110, wind: [150, -22] },
    { along: 360, across: -25, tall: 430, wide: 125, wind: [185, -28] },
    { along: -262, across: 0, tall: 390, wide: 105, wind: [90, -14], brief: true },
    { along: -150, across: 0, tall: 300, wide: 85, wind: [70, -10], brief: true }
  ] as readonly { along: number; across: number; tall: number; wide: number; wind: readonly [number, number]; brief?: boolean }[],
  wind: [0.99, -0.14] as readonly [number, number],
  brief: { near: 10, soft: 70, gone: 0.3 },
  foot: 11, widens: 0.7, bend: 2.1, sway: 0.3, rise: 420, roll: 60, lit: 17, thick: [0.94, 0.62] as readonly [number, number], lump: [14, 70] as readonly [number, number],
  low: { high: 3, edge: [30, 62] as readonly [number, number], thick: 0.3, body: [0.6, 0.74] as readonly [number, number], off: 60, soft: 70, rise: 1.4, drift: 16, streak: [300, 13] as readonly [number, number], near: 0.02, nearSoft: 60, figure: { x0: -100, y0: -130, x1: 110, y1: 90, high: 60 }, cap: [30, 0.3] as readonly [number, number], cell: 16, order: 46.02 },
  wisps: 0.5,
  off: 20, soft: 30, button: { round: 12, top: 17 }, figure: { x0: -110, y0: -180, x1: 120, y1: 80, high: 200 }, footOff: 44,
  cap: { x0: 52, y0: -72, x1: 52, y1: -232, clear: 120 },
  // Seen from above (the walk, the landing, the press: the page lies flat before the eye) a column is no standing strand: "a soft
  // patch that spreads, thins and drifts one way, never one width, and nothing of it within 60 px of the button's housing" (the
  // sheet critic, 2:52 AM MT Dec 2; its px are of a sheet 960 wide, so 120 px of the picture at 1920). `wide`, `drift`: how many
  // times wider at its far end and how many times further down the wind it is than the standing column; `bend`: how soon it turns
  // down the wind; `thin`: how fast it thins along its length; `soft`: how much of its half width its edge fades over; `button`:
  // px of the picture its keep-off box about the button is grown by on every side (the Builder, 3:18 AM MT: 120 px is the least).
  above: { wide: 1.9, drift: 1.8, bend: 1.2, thin: 1.4, soft: 0.8, button: 130 },
  // The smoke as it lies before the eye from above (the sheet critic, 3:34 AM MT Dec 2, on draft 7: "each smoke a soft patch with a
  // seen FOOT on a seam or crack (small, dense, darker), spreading and thinning as it drifts, all one way; no rope, no knot, no
  // upright feather, never one width"; "darker than what it lies over on the pale floor and rubble (charcoal, 20 to 40 levels
  // under), paler over the black bed; never the rubble's own grey"; "three to five feet on the black bed and its edges where the
  // seams run, left of, above and below the button's zone as well as east"; "a faint soft shadow on the floor under each drifting
  // patch, offset the way the chips' shadows fall"). From above nothing of the smoke stands: the columns and the low sheet give way
  // to these patches between the two values of `from` (how flat the page lies before the eye, 0 to 1).
  // `feet`: each patch by its foot (page px from the middle of the Submit button; below 0 is left and up the page), how far it
  // drifts (`long`, page px) and how wide it is at its far end (`wide`). Movable here, in one place. None lies on the line he walks,
  // none within `button` px of the picture of the button's housing (the Builder, 3:18 AM MT: 120 px is the least), none on the
  // words. `wind`: the one way they all drift on the page (a unit of page px): along the bed, away from the line he walks.
  // `foot`: the half width at the foot, px. `root`: the radius of the small dense foot, px. `speed`: px a second its front first
  // drifts out. `drift`: px a second its torn pattern drifts after that. `thick`: how much of the ground a patch hides near its
  // foot; `thins`: what is left of that at its far end before it is torn away; `dense`: how much the foot itself hides.
  // `tint`: its grey in the body and at the foot (the room's own measure of light: about levels 90 and 60 of the picture) where it
  // lies over pale ground; `onBlack`: its grey where it lies over the black bed, paler, so that it is seen there too. `lump`: how
  // much of it its billows take away between them. `net`: how many pieces each patch is cut into along it and across it (each
  // corner knows how black the ground under it is).
  // `high`: how far over the floor the patch has risen (px) once it has drifted the share `rise` of its length: over the rubble.
  // `edge`: how far out from its middle a puff is whole (a share of its radius): beyond it the puff ends within the rest, a seen edge.
  // `puffs`: how many puffs are on their way down each patch at once. `thickOn`: how much of the black bed a patch hides (more than of the
  // pale floor, so that it is seen there). `lump`: how much lighter a puff is on the side the light comes from and darker on the other.
  // `shade`: its shadow on the floor: the px it is thrown to the right and down the page, how much of the ground's light it takes,
  // and how many times wider than the patch it is.
  lie: {
    from: [0.6, 0.95] as readonly [number, number], wind: [0.12, -0.993] as readonly [number, number],
    feet: [
      { dx: -172, dy: -122, long: 165, wide: 110 },
      { dx: 195, dy: -116, long: 190, wide: 120 },
      { dx: 195, dy: 60, long: 250, wide: 150 },
      { dx: 285, dy: -70, long: 230, wide: 140 },
      { dx: 222, dy: 150, long: 150, wide: 110 }
    ] as readonly { dx: number; dy: number; long: number; wide: number }[],
    foot: 7, root: 9, speed: 120, drift: 30, puffs: 9, edge: 0.72, thick: 0.8, thickOn: 0.9, thins: 0.5, dense: 0.95, tint: [0.4, 0.03] as readonly [number, number], onBlack: 0.17, lump: 0.42, net: [14, 6] as readonly [number, number],
    shade: { off: [14, 11] as readonly [number, number], thick: 0.22, wide: 1.15 }, high: 150, rise: 0.45, button: 110
  },
  order: 46.3
} as const

// How much of the smoke there is at a film frame (0 none, 1 whole). None where no film frame is drawn.
export function afterSmoke(frame: number | null): number {
  if (frame === null || frame <= CUE[AFTER.from]) return 0
  const W = AFTER.walk, thinFrom = CUE.PRESS - W.from * SCENE.fps
  if (frame <= thinFrom) return 1
  if (frame <= CUE.PRESS) return 1 - (1 - W.thin) * smooth((frame - thinFrom) / (CUE.PRESS - thinFrom))
  return W.thin - (W.thin - W.last) * clamp01((frame - CUE.PRESS) / Math.max(1, SCENE.last - CUE.PRESS))
}

export type Box = readonly [number, number, number, number]
// How far a round of `round` px about (x, y) stands from a box (left, top, right, bottom), px; 0 or less: it lies on it.
export const offBox = (b: Box, x: number, y: number, round: number): number => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])) - round
// How much of the film's older wisps (finish.ts) is left at a film frame: all of them until the blast has ended, none `wisps`
// seconds after it. The page's own wisps are not touched (no film frame: all of them).
export function wispsLeft(frame: number | null): number {
  if (frame === null) return 1
  return 1 - smooth((frame - CUE[AFTER.from]) / SCENE.fps / AFTER.wisps)
}

// How much of the smoke is drawn at a px of the picture by the boxes it must keep off: none within `off` px, whole `soft` px
// further out. The smoke's own shader holds the same law for every px it draws (`share`), fed with the lens the picture is
// drawn through at that very draw.
export function smokeShare(boxes: readonly Box[], x: number, y: number): number {
  let k = 1
  for (const b of boxes) k *= smooth((offBox(b, x, y, 0) - AFTER.off) / AFTER.soft)
  return k
}

// Where a place of the smoke's own space lies in the picture drawn through a lens: px of a picture 1920 by 1080 from its upper
// left, and how many px of it a px of the room is there. `m`: the lens's projection times its view times the smoke's own place in
// the world; `p11`: the projection's own scale up the picture. Null behind the lens.
export function seenBy(m: THREE.Matrix4, p11: number, x: number, y: number, z: number): { x: number; y: number; per: number } | null {
  const e = m.elements
  const w = e[3]! * x + e[7]! * y + e[11]! * z + e[15]!
  if (w <= 1e-6) return null
  const cx = (e[0]! * x + e[4]! * y + e[8]! * z + e[12]!) / w, cy = (e[1]! * x + e[5]! * y + e[9]! * z + e[13]!) / w
  return { x: 960 + 960 * cx, y: 540 - 540 * cy, per: (p11 * 540) / w }
}
// A place of the page (page px, px over the floor) in the smoke's own space. What stands leans up the screen by `lean` of its
// height and to the left by `leanX` of it where the page lies flat before the eye, as the wisps and the wreck do, and is stood
// upright by `upright` (0 to 1) for a low lens, as the wreck is (index.ts).
export const placeOf = (x: number, y: number, z: number, upright: number): [number, number, number] => [wx(x) + (1 - upright) * ARENA.leanX * z, wy(y) + (1 - upright) * ARENA.lean * z, z]

// The boxes a puff keeps off in a picture, px: the Submit button as it lies (its box on the floor and its top), its words (the
// arena's own box about them, clear.ts), and the whole figure of the arrow where he stands (`fig`, page px), from the page he
// lies on to the height of his head when he is tipped up. A thing wholly behind the lens has no box; `cut`: one stands half behind the lens, and then
// nothing is drawn at all.
export function keepOff(m: THREE.Matrix4, p11: number, fig: { x: number; y: number } | null, upright: number): { boxes: Box[]; cut: boolean; hero: Box | null; heroLow: Box | null; button: Box | null } {
  let cut = false
  const of = (pts: readonly (readonly [number, number, number])[], tips: readonly number[] = [0, upright, 1]): Box | null => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, seen = 0, all = 0
    for (const [x, y, z] of pts) for (const k of tips) {
      all++
      const q = placeOf(x, y, z, k), p = seenBy(m, p11, q[0], q[1], q[2])
      if (!p) continue
      seen++
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y)
    }
    if (seen > 0 && seen < all) cut = true
    return seen === all ? [x0, y0, x1, y1] : null
  }
  const corners = (x0: number, y0: number, x1: number, y1: number, zs: readonly number[]): [number, number, number][] => zs.flatMap((z) => [[x0, y0, z], [x1, y0, z], [x0, y1, z], [x1, y1, z]] as [number, number, number][])
  const B = AFTER.button, hw = SIZE.button.w / 2 + B.round, hh = SIZE.button.h / 2 + B.round
  const boxes: Box[] = []
  const button = of(corners(KEEP.button.x - hw, KEEP.button.y - hh, KEEP.button.x + hw, KEEP.button.y + hh, [0, B.top]))
  if (button) boxes.push(button)
  const w = wordsBox()
  const words = of(corners(w.x0, w.y0, w.x1, w.y1, [0]))
  if (words) boxes.push(words)
  const F = AFTER.figure
  const hero = fig ? of(corners(fig.x + F.x0, fig.y + F.y0, fig.x + F.x1, fig.y + F.y1, [0, F.high]), [1]) : null
  if (hero) boxes.push(hero)
  // The low sheet's own box about him: close about his body and limbs as they are seen from above, so that the sheet is thin only
  // beside him and not over half the channel (the columns' box above is far larger, seen on three draws with the box painted red).
  const G = AFTER.low.figure
  const heroLow = fig ? of(corners(fig.x + G.x0, fig.y + G.y0, fig.x + G.x1, fig.y + G.y1, [0, G.high]), [1]) : null
  return { boxes, cut, hero, heroLow, button }
}

// How much of the low smoke lies at a place of the page (page px) by the ground alone: none on the pale page, on the rim of the
// black or within `low.edge[0]` px inside it, all of it `low.edge[1]` px inside.
export function lowOn(s: Scorch, x: number, y: number, seed: number): number {
  if (clearOf(s, x, y, 0)) return 0
  const E = AFTER.low.edge
  return smooth((-edgeAt(s, x, y, seed).px - E[0]) / (E[1] - E[0]))
}
// How much of it is left by the foot of the wreck helper's column (page px from the foot).
export const lowAtCap = (far: number): number => AFTER.low.cap[1] + (1 - AFTER.low.cap[1]) * smooth((far - AFTER.low.cap[0]) / AFTER.low.cap[0])
// How much of it is left beside the arrow, by how many px of the picture a place lies outside his box: `near` of it on him and
// at his edge, all of it `nearSoft` px out. It never gives way wholly.
export const lowBeside = (px: number): number => AFTER.low.near + (1 - AFTER.low.near) * smooth(px / AFTER.low.nearSoft)

// How much of the smoke lies before the eye as patches on the ground (1) and how much of it stands as columns (0), by how far the
// page lies flat before the eye (`upright`: 0 from above, 1 for a low lens).
export const smokeLies = (upright: number): number => smooth((1 - clamp01(upright) - AFTER.lie.from[0]) / (AFTER.lie.from[1] - AFTER.lie.from[0]))
// How black the ground is at a place of the page (page px): 0 the pale page, 1 well inside the black of the scorch.
export function blackAt(s: Scorch, x: number, y: number, seed: number): number {
  if (clearOf(s, x, y, 0)) return 0
  return smooth(-edgeAt(s, x, y, seed).px / 18)
}
// The patches of smoke that lie before the eye from above: each by its foot and its far end (page px), its length and its width there.
export interface Plume { x: number; y: number; ex: number; ey: number; long: number; wide: number; seed: number }
export function plumesOf(seed: number): Plume[] {
  const P = AFTER.lie, wl = Math.hypot(P.wind[0], P.wind[1]) || 1
  return P.feet.map((f, i) => {
    const x = KEEP.button.x + f.dx, y = KEEP.button.y + f.dy
    return { x, y, ex: x + (P.wind[0] / wl) * f.long, ey: y + (P.wind[1] / wl) * f.long, long: f.long, wide: f.wide, seed: rnd(seed, 471, i) }
  })
}

// A column of the smoke on a scorch: its foot (page px), and its middle line at a share `up` of its height (page px and px over
// the floor): upright at the foot, carried by the wind higher up.
export interface Column { x: number; y: number; tall: number; wide: number; wind: readonly [number, number]; seed: number; brief: boolean }
export function columnsOf(s: Scorch, seed: number): Column[] {
  let line: Array<{ a: number; o: number }> | null = null
  // How far the crack down the middle of the channel lies from the blast's line at a place along it, px.
  const crack = (a: number): number => {
    line ??= veinOf(s, seed).line
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1]!, q = line[i]!
      if (a >= p.a && a <= q.a) return p.o + ((q.o - p.o) * (a - p.a)) / Math.max(1e-6, q.a - p.a)
    }
    return 0
  }
  return AFTER.columns.map((c, i) => {
    const across = c.across + (c.brief ? crack(s.at + c.along) : 0)
    return {
      x: s.bx + s.ux * c.along - s.uy * across, y: s.by + s.uy * c.along + s.ux * across,
      tall: c.tall, wide: c.wide, wind: c.wind, seed: rnd(seed, 470, i), brief: !!c.brief
    }
  })
}
// How much of a column there is by where the arrow's figure stands (page px; null: he is not there): all of a column that stays;
// a brief one gives way as his box comes up to it.
export function columnLife(c: Column, fig: { x: number; y: number } | null, frame: number | null = null): number {
  if (!c.brief) return 1
  // Nothing stands in his path from his first step (the sheet critic, 3:34 AM MT Dec 2): a brief column is gone by then.
  const walk = frame === null ? 1 : 1 - smooth((frame - (CUE.WALK - AFTER.brief.gone * SCENE.fps)) / (AFTER.brief.gone * SCENE.fps))
  if (!fig) return walk
  const F = AFTER.figure
  const gap = offBox([fig.x + F.x0, fig.y + F.y0, fig.x + F.x1, fig.y + F.y1], c.x, c.y, c.wide / 2)
  return walk * smooth((gap - AFTER.brief.near) / AFTER.brief.soft)
}
// `flat`: how far the page lies flat before the eye (0 a low lens, 1 from above): from above the smoke drifts further and sooner.
export const columnAt = (c: Column, up: number, t = 0, flat = 0): [number, number, number] => {
  const u = Math.max(up, 0), k = Math.pow(u, AFTER.bend + (AFTER.above.bend - AFTER.bend) * flat) * (1 + (AFTER.above.drift - 1) * flat)
  // It winds as it rises, more the higher, and the winding drifts upward with the smoke: no ruled line.
  const w = AFTER.sway * columnWide(c, u, flat) * u * (Math.sin(u * 6.1 + c.seed * 6.283 - t * 0.9) + 0.45 * Math.sin(u * 14.3 + c.seed * 40 - t * 1.7))
  const wl = Math.hypot(c.wind[0], c.wind[1]) || 1
  return [c.x + c.wind[0] * k - (c.wind[1] / wl) * w, c.y + c.wind[1] * k + (c.wind[0] / wl) * w * 0.4, 4 + c.tall * up]
}
// How wide a column is at a share of its height, px.
export const columnWide = (c: Column, up: number, flat = 0): number => AFTER.foot + (c.wide * (1 + (AFTER.above.wide - 1) * flat) - AFTER.foot) * Math.pow(clamp01(up), AFTER.widens)
// How much of its height a column has risen `t` seconds after the blast's end.
export const columnRisen = (c: Column, t: number): number => clamp01((t * AFTER.rise) / c.tall)

// `fig`: where the arrow's figure stands (page px), or null; `upright`: how far what stands is stood upright for the lens.
export interface AfterBlast { object: THREE.Group; pose(s: Scorch | null, seed: number, fig: { x: number; y: number } | null, upright: number): void; dispose(): void }

const RUNGS = 28
// Px to either side of the blast's line that the black of a scorch reaches at the most (the burn's rim with its noise), and a little more.
const SCORCH_HALF = SCORCH.burn * 1.11 + 17 + 13 + 16
const NOISE = /* glsl */ `
  float aHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
  float aNoise( vec2 p ) {
    vec2 i = floor( p ), f = fract( p );
    vec2 u = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( aHash( i ), aHash( i + vec2( 1.0, 0.0 ) ), u.x ), mix( aHash( i + vec2( 0.0, 1.0 ) ), aHash( i + vec2( 1.0, 1.0 ) ), u.x ), u.y );
  }
  // Billows: round lobes with creases between them (the noise folded at its middle), in two sizes.
  float aLobes( vec2 p ) { return 0.66 * abs( 2.0 * aNoise( p ) - 1.0 ) + 0.34 * abs( 2.0 * aNoise( mat2( 0.6, 0.8, - 0.8, 0.6 ) * p * 2.3 + 7.3 ) - 1.0 ); }
  uniform vec4 uBox[ 3 ];
  uniform float uCut, uOff, uSoft;
  // Off the button, its words and the arrow in this very picture (smokeShare): px of a picture 1920 by 1080 from its middle.
  float aShare( vec4 at ) {
    vec2 px = at.xy / at.w * vec2( 960.0, 540.0 );
    float k = 1.0 - uCut;
    for ( int i = 0; i < 3; i ++ ) {
      vec2 d = max( max( uBox[ i ].xy - px, px - uBox[ i ].zw ), 0.0 );
      k *= smoothstep( uOff, uOff + uSoft, length( d ) );
    }
    return k;
  }`

export function makeAfterBlast(): AfterBlast {
  const FAR = 1e7
  const shared = {
    uTime: { value: 0 }, uRoom: { value: 0 }, uAll: { value: 0 }, uFlat: { value: 0 }, uLie: { value: 0 }, uCut: { value: 1 }, uOff: { value: AFTER.off }, uSoft: { value: AFTER.soft },
    uBox: { value: [new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1)] }
  }
  const n = AFTER.columns.length, verts = n * (RUNGS + 1) * 2
  const geo = new THREE.BufferGeometry()
  const pos = new THREE.BufferAttribute(new Float32Array(verts * 3), 3), next = new THREE.BufferAttribute(new Float32Array(verts * 3), 3)
  const rib = new THREE.BufferAttribute(new Float32Array(verts * 3), 3), look = new THREE.BufferAttribute(new Float32Array(verts * 4), 4)
  for (const a of [pos, next, look]) a.setUsage(THREE.DynamicDrawUsage)
  const index: number[] = []
  for (let c = 0; c < n; c++) for (let r = 0; r < RUNGS; r++) {
    const o = (c * (RUNGS + 1) + r) * 2
    index.push(o, o + 1, o + 3, o, o + 3, o + 2)
  }
  geo.setAttribute('position', pos)
  geo.setAttribute('aNext', next)
  geo.setAttribute('aRib', rib)
  geo.setAttribute('aLook', look)
  geo.setIndex(index)
  const colStuff = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: /* glsl */ `
      attribute vec3 aNext;
      attribute vec3 aRib;
      attribute vec4 aLook;
      varying vec3 vRib;
      varying vec4 vLook;
      varying vec4 vAt;
      void main() {
        // A ribbon turned to the lens about its own line, so that it is a column from every side.
        vec4 a = modelViewMatrix * vec4( position, 1.0 ), b = modelViewMatrix * vec4( aNext, 1.0 );
        vec4 ca = projectionMatrix * a, cb = projectionMatrix * b;
        vec2 way = ( cb.xy / cb.w - ca.xy / ca.w ) * vec2( projectionMatrix[ 1 ][ 1 ] / projectionMatrix[ 0 ][ 0 ], 1.0 );
        way = length( way ) > 1e-7 ? normalize( way ) : vec2( 0.0, 1.0 );
        a.xy += vec2( - way.y, way.x ) * 0.5 * aLook.x * aRib.x;
        gl_Position = projectionMatrix * a;
        vAt = gl_Position;
        vRib = aRib;
        vLook = aLook;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom, uAll, uFlat, uLie;
      varying vec3 vRib;
      varying vec4 vLook;
      varying vec4 vAt;
      ${NOISE}
      void main() {
        float up = vRib.y, across = abs( vRib.x ), on = vLook.y;
        // Px of the room across it and up it; its billows roll upward, as large as the column is wide there.
        float X = vRib.x * 0.5 * vLook.x, Y = up * vLook.z - uTime * ${AFTER.roll.toFixed(1)};
        float cell = clamp( vLook.x * 0.5, ${AFTER.lump[0].toFixed(1)}, ${AFTER.lump[1].toFixed(1)} );
        vec2 q = vec2( X, Y ) / ( cell * 1.5 ) + vec2( vRib.z * 9.0, 0.0 );
        float big = aLobes( q );
        float fine = aLobes( mat2( 0.8, - 0.6, 0.6, 0.8 ) * vec2( X, Y ) / ( cell * 0.62 ) + vec2( 3.1 + vRib.z * 5.0, 1.7 ) );
        // Its outline bulges with each billow and is notched at each crease: no ruled edge. Whole at the foot, where it is thin.
        float low = 1.0 - smoothstep( 0.0, 0.12, up );
        float edge = mix( clamp( 0.56 + 0.44 * big + 0.2 * ( fine - 0.4 ), 0.3, 1.0 ), 0.92, low );
        // From above its edge fades over most of its half width: a soft patch, no outline.
        float body = ( 1.0 - smoothstep( edge - mix( mix( 0.22, 0.42, up ), ${AFTER.above.soft.toFixed(2)}, uFlat * smoothstep( 0.0, 0.25, up ) ), edge, across ) ) * ( 0.85 + 0.15 * fine );
        // And it thins all the way along as it drifts, torn into patches sooner.
        body *= mix( 1.0, pow( max( 1.0 - up, 0.0 ), ${AFTER.above.thin.toFixed(2)} ) * ( 0.55 + 0.45 * smoothstep( 0.15, 0.6, big + 0.3 * fine + 0.5 * ( 1.0 - up ) ) ), uFlat );
        // The higher, the more of it is torn away between its billows.
        body *= 1.0 - 0.9 * smoothstep( 0.4, 1.0, up ) * ( 1.0 - smoothstep( 0.1, 0.36, big + 0.25 * fine ) );
        float thick = mix( ${AFTER.thick[0].toFixed(2)}, ${AFTER.thick[1].toFixed(2)}, smoothstep( 0.0, 0.9, up ) );
        // It has risen as far as it has had time to, and its top breaks up into lumps and thins out.
        float top = 1.0 - smoothstep( 0.62, 1.0, up / max( on, 1e-3 ) + 0.3 * ( 0.55 - big ) );
        float a = clamp( body * thick, 0.0, 1.0 ) * smoothstep( 0.0, 0.01, up ) * top * step( up, on ) * uAll * vLook.w * aShare( vAt ) * ( 1.0 - uLie );
        if ( a < 0.004 ) discard;
        // A dark core and a lighter edge, the crease between two billows in shade; a cool grey with no pink in it, darker in the dusk.
        float rim = across / edge;
        float under = clamp( 0.5 - ( big - aLobes( q + vec2( 0.0, 0.24 ) ) ) * 2.6, 0.0, 1.0 );
        float crease = mix( 0.55 + 0.45 * smoothstep( 0.0, 0.32, fine ) * smoothstep( 0.0, 0.2, big ), 1.0, 0.7 * uFlat );
        vec3 core = mix( vec3( 0.12, 0.12, 0.125 ), vec3( 0.06, 0.06, 0.065 ), uRoom );
        vec3 pale = mix( vec3( 0.47, 0.475, 0.48 ), vec3( 0.25, 0.255, 0.265 ), uRoom );
        // Each billow is lit on its upper side and in shade beneath: a body, not a flat stain.
        vec3 c = mix( core, pale, clamp( 0.25 + 0.75 * ( 1.0 - under ) * ( 0.45 + 0.55 * smoothstep( 0.2, 1.0, rim ) ), 0.0, 1.0 ) * ( 0.6 + 0.4 * up ) ) * crease;
        // The hot ground lights its foot from below, and only its foot: a red-orange duller than the button's.
        float foot = 1.0 - smoothstep( 0.0, ${AFTER.lit.toFixed(1)}, up * vLook.z );
        c += vec3( 0.85, 0.22, 0.04 ) * foot * foot * ( 0.65 + 0.35 * uRoom ) * ( 0.3 + 0.7 * under );
        gl_FragColor = vec4( c, a );
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
  const columns = new THREE.Mesh(geo, colStuff)
  columns.name = 'arena-after-smoke'
  columns.frustumCulled = false
  columns.renderOrder = AFTER.order
  columns.userData.order = AFTER.order

  // The thin smoke low on the scorched ground: one sheet lying just over the floor, cut to the black of the scorch, under the arrow.
  const L = AFTER.low
  const lowBox = [new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1)]
  const lowUniforms = { ...shared, uOff: { value: L.off }, uSoft: { value: L.soft }, uBox: { value: lowBox }, uFig: { value: new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1) }, uCap: { value: new THREE.Vector2(FAR, FAR) } }
  const lowStuff = new THREE.ShaderMaterial({
    uniforms: lowUniforms,
    vertexShader: /* glsl */ `
      attribute float aOn;
      varying float vOn;
      varying vec2 vPage;
      varying vec4 vAt;
      void main() {
        vOn = aOn;
        vPage = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        vAt = gl_Position;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom, uAll, uLie;
      uniform vec4 uFig;
      uniform vec2 uCap;
      varying float vOn;
      varying vec2 vPage;
      varying vec4 vAt;
      ${NOISE}
      void main() {
        // Px along the wind and across it: long streaks that drift with it, torn at three sizes; no round thing in it.
        vec2 w = vec2( ${AFTER.wind[0].toFixed(3)}, ${(-AFTER.wind[1]).toFixed(3)} );
        vec2 q = vec2( dot( vPage, w ), dot( vPage, vec2( - w.y, w.x ) ) );
        q.x -= uTime * ${L.drift.toFixed(1)};
        vec2 size = vec2( ${L.streak[0].toFixed(1)}, ${L.streak[1].toFixed(1)} );
        float big = aNoise( q / size + vec2( 3.7, 1.1 ) );
        float mid = aNoise( q / ( size * 0.43 ) + vec2( uTime * 0.05, 9.1 ) );
        float fine = aNoise( q / ( size * 0.17 ) + vec2( 5.3, uTime * 0.08 ) );
        float n = 0.5 * big + 0.33 * mid + 0.17 * fine;
        // Thin strands: between them the black shows as it is.
        float body = smoothstep( ${L.body[0].toFixed(3)}, ${L.body[1].toFixed(3)}, n );
        // Beside the arrow it is thinner and never gone (lowBeside); at the foot of the wreck helper's column thin (lowAtCap).
        vec2 px = vAt.xy / vAt.w * vec2( 960.0, 540.0 );
        float away = length( max( max( uFig.xy - px, px - uFig.zw ), 0.0 ) );
        float beside = ${L.near.toFixed(3)} + ${(1 - L.near).toFixed(3)} * smoothstep( 0.0, ${L.nearSoft.toFixed(1)}, away );
        float cap = ${L.cap[1].toFixed(3)} + ${(1 - L.cap[1]).toFixed(3)} * smoothstep( ${L.cap[0].toFixed(1)}, ${(2 * L.cap[0]).toFixed(1)}, length( vPage - uCap ) );
        float a = ${L.thick.toFixed(3)} * body * vOn * smoothstep( 0.0, ${L.rise.toFixed(2)}, uTime ) * uAll * aShare( vAt ) * beside * cap * ( 1.0 - uLie );
        if ( a < 0.003 ) discard;
        // A cool grey with no pink in it, darker in the dusk, a little lighter where it is thickest.
        vec3 c = mix( vec3( 0.33, 0.335, 0.34 ), vec3( 0.185, 0.187, 0.195 ), uRoom ) * ( 0.8 + 0.2 * mid );
        gl_FragColor = vec4( c, a );
      }`,
    transparent: true,
    depthWrite: false,
    // Pulled toward the lens by more than the wound map's trench is (its paint is lifted and pulled by 6 and 12, wounds/stuff.ts):
    // without it the sheet lay behind the trench's paint and none of it showed along the line he walks (seen on two draws).
    polygonOffset: true,
    polygonOffsetFactor: -8,
    polygonOffsetUnits: -16,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
  let lowGeo = new THREE.BufferGeometry()
  const low = new THREE.Mesh(lowGeo, lowStuff)
  low.name = 'arena-after-smoke'
  low.frustumCulled = false
  low.renderOrder = L.order
  low.userData.order = L.order
  let lowKey = ''
  // The sheet of a scorch: a net of `cell` px over all its black, each knot with how much of the smoke lies there (lowOn).
  const lowFor = (s: Scorch, seed: number): void => {
    const key = `${s.sx},${s.sy},${s.bx},${s.by},${s.tag},${seed}`
    if (key === lowKey) return
    lowKey = key
    const half = SCORCH_HALF, a0 = -2 * L.cell, a1 = s.end, nu = Math.max(1, Math.ceil((a1 - a0) / L.cell)), nv = Math.max(1, Math.ceil((2 * half) / L.cell))
    const at = new Float32Array((nu + 1) * (nv + 1) * 3), on = new Float32Array((nu + 1) * (nv + 1))
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = a0 + ((a1 - a0) * i) / nu, c = -half + (2 * half * j) / nv, k = j * (nu + 1) + i
      const x = s.sx + s.ux * a - s.uy * c, y = s.sy + s.uy * a + s.ux * c
      at[k * 3] = wx(x); at[k * 3 + 1] = wy(y); at[k * 3 + 2] = L.high
      on[k] = lowOn(s, x, y, seed)
    }
    const idx: number[] = []
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const o = j * (nu + 1) + i
      if (on[o]! + on[o + 1]! + on[o + nu + 1]! + on[o + nu + 2]! <= 0) continue
      idx.push(o, o + 1, o + nu + 2, o, o + nu + 2, o + nu + 1)
    }
    lowGeo.dispose()
    lowGeo = new THREE.BufferGeometry()
    lowGeo.setAttribute('position', new THREE.BufferAttribute(at, 3))
    lowGeo.setAttribute('aOn', new THREE.BufferAttribute(on, 1))
    lowGeo.setIndex(idx)
    low.geometry = lowGeo
    lowUniforms.uCap.value.set(wx(s.bx + s.ux * AFTER.cap.x0 - s.uy * AFTER.cap.y0), wy(s.by + s.uy * AFTER.cap.x0 + s.ux * AFTER.cap.y0))
  }

  // The patches that lie before the eye from above: for each its shadow first, then the smoke itself, each one flat piece along the wind.
  const P = AFTER.lie
  // Where the room's light comes from, in a patch's own measure (along the wind, across it): against the way its shadow is thrown.
  const lieLight = ((): [number, number] => {
    const wl = Math.hypot(P.wind[0], P.wind[1]) || 1, ax = P.wind[0] / wl, ay = P.wind[1] / wl, ol = Math.hypot(P.shade.off[0], P.shade.off[1]) || 1
    const lx = -P.shade.off[0] / ol, ly = -P.shade.off[1] / ol
    return [lx * ax + ly * ay, -lx * ay + ly * ax]
  })()
  const lieBox = [new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1)]
  const lieUniforms = { ...shared, uBox: { value: lieBox } }
  const lieStuff = new THREE.ShaderMaterial({
    uniforms: lieUniforms,
    vertexShader: /* glsl */ `
      attribute vec2 aUv;
      attribute vec4 aPl;
      attribute float aOn;
      varying vec2 vUv;
      varying vec4 vPl;
      varying vec4 vAt;
      varying float vOn;
      void main() {
        vUv = aUv;
        vPl = aPl;
        vOn = aOn;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        vAt = gl_Position;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom, uAll, uLie;
      varying vec2 vUv;
      varying vec4 vPl;
      varying vec4 vAt;
      varying float vOn;
      ${NOISE}
      // A train of puffs leaves the foot and drifts down the wind: each grows as it goes, wanders aside, thins and is gone. Each is a round
      // body of its own, lighter on the side the room's light comes from and darker on the other, laid one over the other. x: how much of
      // the ground they hide together here; y: how light the uppermost of them is here (1: the smoke's own grey).
      vec2 lieAt( vec2 p, float len, float halfW, float seed, float shade ) {
        // It has drifted as far as it has had time to.
        float reach = clamp( uTime * ${P.speed.toFixed(1)} / len, 0.0, 1.0 );
        float got = 0.0, lit = 0.0;
        for ( int k = 0; k < ${P.puffs}; k++ ) {
          float fk = float( k );
          float ph = ( fk + aHash( vec2( fk, seed * 17.0 ) ) ) / ${P.puffs.toFixed(1)} + uTime * ${P.drift.toFixed(1)} / len;
          float s = fract( ph ), turn = floor( ph );
          float h1 = aHash( vec2( fk * 3.1 + turn, seed * 41.0 ) ), h2 = aHash( vec2( turn * 1.7 + 5.0, fk + seed * 23.0 ) );
          float r = ( ${P.foot.toFixed(1)} + ( 0.6 * halfW - ${P.foot.toFixed(1)} ) * pow( s, 0.7 ) ) * ( 0.8 + 0.4 * h2 );
          vec2 c = vec2( s * len * reach, ( h1 - 0.5 ) * 1.1 * halfW * s );
          vec2 d = ( p - c ) / r;
          // Its edge is torn a little, more the further it has drifted; the tears are never finer than the picture can show.
          float tear = aNoise( p / ( 0.5 * r + 12.0 ) + vec2( fk * 7.0, seed * 3.0 + turn ) ) - 0.5;
          float e = length( d ) + tear * mix( 0.25, 0.75, s );
          float life = smoothstep( 0.0, 0.05, s ) * ( 1.0 - smoothstep( 0.55, 1.0, s ) );
          float dens = ( 1.0 - smoothstep( mix( ${P.edge.toFixed(2)}, 0.45, shade ), 1.0, e ) ) * life * mix( 1.0, ${P.thins.toFixed(2)}, s );
          // Round: lighter toward the light, darker away from it and toward its rim.
          float side = clamp( dot( d, vec2( ${lieLight[0].toFixed(3)}, ${lieLight[1].toFixed(3)} ) ), -1.0, 1.0 );
          float tone = 1.0 + ${P.lump.toFixed(2)} * side - 0.25 * smoothstep( 0.55, 1.0, e );
          lit = lit * ( 1.0 - dens ) + tone * dens;
          got = got * ( 1.0 - dens ) + dens;
        }
        return vec2( got, got > 1e-4 ? lit / got : 1.0 );
      }
      void main() {
        float u = vUv.x, v = vUv.y, len = vPl.x, halfW = vPl.y, seed = vPl.z, shade = vPl.w;
        // Px along it and across it.
        vec2 p = vec2( u * len, v * halfW );
        vec2 at0 = lieAt( p, len, halfW, seed, shade );
        float lobes = mix( at0.y, 1.0, shade );
        float body = at0.x * mix( 1.0, 0.75, shade );
        // The foot: small, dense, darker, on the seam it rises from.
        float fr = length( p ) / ${P.root.toFixed(1)};
        float foot = exp( - fr * fr ) * ( 1.0 - shade );
        float a = mix( clamp( mix( ${P.thick.toFixed(3)}, ${P.thickOn.toFixed(3)}, vOn ) * body + ${P.dense.toFixed(3)} * foot, 0.0, ${P.dense.toFixed(3)} ), ${P.shade.thick.toFixed(3)} * body, shade );
        a *= uAll * uLie * aShare( vAt ) * smoothstep( 0.0, 0.3, uTime );
        if ( a < 0.003 ) discard;
        // Charcoal with no pink in it: darker than the pale floor and the rubble, paler than the black bed; darker in the dusk.
        vec3 c = mix( vec3( mix( ${P.tint[0].toFixed(3)}, ${P.onBlack.toFixed(3)}, vOn ) ), vec3( mix( ${P.tint[1].toFixed(3)}, ${(0.5).toFixed(2)} * ${P.onBlack.toFixed(3)}, vOn ) ), foot ) * vec3( 1.0, 0.99, 0.975 ) * lobes * mix( 1.0, 0.6, uRoom );
        gl_FragColor = vec4( c * ( 1.0 - shade ), a );
      }`,
    transparent: true,
    depthWrite: false,
    // It has risen over the rubble and lies before it: nothing of the ground cuts it. (The button, its words and the arrow are kept
    // clear of it by their boxes, see aShare.)
    depthTest: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
  const lieGeo = new THREE.BufferGeometry()
  const lie = new THREE.Mesh(lieGeo, lieStuff)
  lie.name = 'arena-after-smoke'
  lie.frustumCulled = false
  lie.renderOrder = L.order + 0.001
  lie.userData.order = L.order + 0.001
  let lieKey = ''
  const lieFor = (s: Scorch, seed: number): void => {
    const key = `${s.sx},${s.sy},${s.bx},${s.by},${s.tag},${seed}`
    if (key === lieKey) return
    lieKey = key
    const all = plumesOf(seed), at: number[] = [], uv: number[] = [], pl: number[] = [], on: number[] = [], idx: number[] = []
    const nu = P.net[0], nv = P.net[1]
    const wl = Math.hypot(P.wind[0], P.wind[1]) || 1, ax = P.wind[0] / wl, ay = P.wind[1] / wl
    for (const p of all) for (const shade of [1, 0]) {
      // The piece is wider than the patch, for its winding; the shadow's is wider again and thrown aside.
      const half = p.wide * 0.68 * (shade ? P.shade.wide : 1), ox = shade ? P.shade.off[0] : 0, oy = shade ? P.shade.off[1] : 0
      const o = at.length / 3
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = -0.1 + (1.1 * i) / nu, v = -1 + (2 * j) / nv
        const x = p.x + ax * u * p.long - ay * v * half, y = p.y + ay * u * p.long + ax * v * half
        // The smoke leaves the ground at its foot and rises as it drifts, over the rubble; its shadow stays on the floor.
        at.push(wx(x + ox), wy(y + oy), shade ? 3 : 3 + (P.high - 3) * smooth((u - 0.02) / P.rise))
        uv.push(u, v)
        pl.push(p.long, half, p.seed, shade)
        on.push(blackAt(s, x, y, seed))
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const k = o + j * (nu + 1) + i
        idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1)
      }
    }
    lieGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3))
    lieGeo.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2))
    lieGeo.setAttribute('aPl', new THREE.BufferAttribute(new Float32Array(pl), 4))
    lieGeo.setAttribute('aOn', new THREE.BufferAttribute(new Float32Array(on), 1))
    lieGeo.setIndex(idx)
  }

  const group = new THREE.Group()
  group.name = 'arena-after-smoke'
  group.visible = false
  group.add(low, lie, columns)
  const m4 = new THREE.Matrix4()
  let figure: { x: number; y: number } | null = null, tip = 0
  // The columns of the scorch last asked for: they do not change while it is the same one.
  let held: { key: string; cols: Column[] } | null = null
  const colsFor = (s: Scorch, seed: number): Column[] => {
    const key = `${s.sx},${s.sy},${s.bx},${s.by},${s.tag},${seed}`
    if (held?.key !== key) held = { key, cols: columnsOf(s, seed) }
    return held.cols
  }
  // The boxes it keeps off, by the lens this very draw is made through. The columns keep off the button, its words and the arrow;
  // the low sheet keeps off the button and its words, and is thinner under and beside the arrow.
  const put = (v: THREE.Vector4, b: Box | null | undefined): void => {
    if (b) v.set(b[0] - 960, 540 - b[3], b[2] - 960, 540 - b[1])
    else v.set(FAR, FAR, FAR + 1, FAR + 1)
  }
  const before = (_r: unknown, _s: unknown, camera: THREE.Camera): void => {
    m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(group.matrixWorld)
    const k = keepOff(m4, camera.projectionMatrix.elements[5]!, figure, tip)
    shared.uCut.value = k.cut ? 1 : 0
    // From above the columns keep further off the button than off its words and the arrow.
    const grow = AFTER.above.button * (1 - tip)
    shared.uBox.value.forEach((v, i) => { const b = k.boxes[i]; put(v, b && b === k.button ? [b[0] - grow, b[1] - grow, b[2] + grow, b[3] + grow] : b) })
    const ground = k.boxes.filter((b) => b !== k.hero)
    lowBox.forEach((v, i) => put(v, ground[i]))
    put(lowUniforms.uFig.value, k.heroLow)
    // The patches keep off the button's housing by more, off its words, and off the arrow's own close box.
    const far = AFTER.lie.button
    put(lieBox[0]!, k.button ? [k.button[0] - far, k.button[1] - far, k.button[2] + far, k.button[3] + far] : null)
    put(lieBox[1]!, k.boxes.find((b) => b !== k.button && b !== k.hero) ?? null)
    put(lieBox[2]!, k.heroLow)
    colStuff.uniformsNeedUpdate = true
    lowStuff.uniformsNeedUpdate = true
    lieStuff.uniformsNeedUpdate = true
  }
  columns.onBeforeRender = before
  low.onBeforeRender = before
  lie.onBeforeRender = before
  return {
    object: group,
    pose(s: Scorch | null, seed: number, fig: { x: number; y: number } | null, upright: number): void {
      const frame = filmFrameNow()
      const strong = afterSmoke(frame)
      const on = !!s && frame !== null && strong > 0
      group.visible = on
      if (!on || !s || frame === null) return
      const t = (frame - CUE[AFTER.from]) / SCENE.fps
      figure = fig
      tip = clamp01(upright)
      shared.uTime.value = t
      shared.uRoom.value = roomLightNow()
      shared.uAll.value = strong
      const flat = 1 - tip
      shared.uFlat.value = flat
      shared.uLie.value = smokeLies(upright)
      let v = 0
      for (const c of colsFor(s, seed)) {
        const risen = columnRisen(c, t), life = columnLife(c, fig, frame)
        for (let r = 0; r <= RUNGS; r++) {
          const up = r / RUNGS
          const a = columnAt(c, up, t, flat), b = columnAt(c, up + 0.5 / RUNGS, t, flat)
          const p = placeOf(a[0], a[1], a[2], tip), q = placeOf(b[0], b[1], b[2], tip)
          for (const side of [-1, 1]) {
            pos.setXYZ(v, p[0], p[1], p[2])
            next.setXYZ(v, q[0], q[1], q[2])
            rib.setXYZ(v, side, up, c.seed)
            look.setXYZW(v, columnWide(c, up, flat), risen, c.tall, life)
            v++
          }
        }
      }
      pos.needsUpdate = next.needsUpdate = rib.needsUpdate = look.needsUpdate = true
      lowFor(s, seed)
      lieFor(s, seed)
    },
    dispose(): void {
      geo.dispose()
      lowGeo.dispose()
      lieGeo.dispose()
      lieStuff.dispose()
      colStuff.dispose()
      lowStuff.dispose()
    }
  }
}
