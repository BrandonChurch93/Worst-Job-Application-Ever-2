// PINBALL SCENE, THE LENS OF SEQUENCES 4 AND 5 (pin_pose_1, by the pinball director's second brief of 2:30 AM MT Dec 4): views 11 to 20, each a plain function of
// the take and of n. No view keeps memory, none types a frame: every moment is a name of the take (the one table of names is pin_lens's ./take.ts).
// Places are in balls as src/table/layout.ts writes them (x across from the table's left edge, y DOWN the page, z up); the take's ball is the pinball
// builder's: z is the FLOOR under him, his middle half a ball higher. Views 11 to 15, 19 and 20 are taken over from pin_lens's views.ts at 0798c4fd as they
// stood; view 16, the flight, is built anew (T22, T28, T29). Shot 5.4 CALLS pin_lens's door view (T29, point 1); it is not copied.
//
// THE CALL: `lateLensOf(take)(n)` gives the stage's camera for n from `shot4.4` to `out`, null outside. `take` is { frameOf(name), ballAt(n) }; a builder with
// a stand-in path hands in his own ballAt (z the floor under him). s04/lens.ts and s05/lens.ts call it on the take as it stands.
import type { CameraPose } from '../../../../stage/types'
import { APRON_Y, FLIP, MID, SPIRAL, TIER_Y, floorZ, table } from '../../../../table/layout'
import { NAMES, take as standing, type Take } from './take'
import { add, aim, eased, mix, mix3, mixView, mul, poseOf, seen, share, smooth, sub, unit, type V3, type View } from './math'
import { DOORS } from '../../../../table/draw'
import { lateViewAt as baseViewAt } from './late-base'

const Y0 = TIER_Y[0]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G2 = floorZ(2)

// The names this file reads otherwise than the shared table: view 16 begins on the sequence's own first frame, `s05`, which every take carries (the
// builder's whole take has no shot 5.2: pin_s04's measure of 5:21 AM, the views threw on it).
const OWN: { [k in keyof typeof NAMES]?: string } = { flight: 's05' }
// A frame by a row of the take's names divided by '|': the first of them the take has answers (order 698: a name that has left the take never stops
// the page; every row ends on a border of the scene, which the take always has).
const row = (take: Take, names: string): number => {
  for (const name of names.split('|')) {
    try {
      const n = take.frameOf(name)
      if (Number.isFinite(n)) return n
    } catch { /* the take has no such name: the next of the row answers */ }
  }
  return take.frameOf('out')
}
// EVERY NAME IS ASKED OF THE TAKE IN HAND BEFORE IT IS READ (order 698; pin_s04's probe of 1:12 PM MT Dec 4: with click3 out of a take's reader the
// views threw). The shared table asks the scene's clock; the take handed in here may be another reader, so each name falls on its own row here too.
const FALL: { [k in keyof typeof NAMES]?: string } = {
  street: 'shot4.4|shot4.5|s05', dark: 'shot4.5|s05', shoulder: 's05', click3: 's05', flight: 'shot5.6|out', hqStrike: 'shot5.6|out', jackpot: 'shot5.6|out', tube: 'out'
}
const at = (take: Take, name: keyof typeof NAMES): number => row(take, `${OWN[name] ?? NAMES[name]}|${FALL[name] ?? 'out'}`)
// His middle: the take gives the floor under him.
const ball = (take: Take, n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z + 0.5]
}
// His place, evened over a few frames either side, so a travelling lens does not twitch on a blow. A sum over the take; no memory.
const evened = (take: Take, n: number, half = 4): V3 => {
  let s: V3 = [0, 0, 0]
  for (let i = -half; i <= half; i++) s = add(s, ball(take, n + i))
  return mul(s, 1 / (2 * half + 1))
}
// The way he goes over the board (level), read from his places before and after.
const heading = (take: Take, n: number, half = 6): V3 => {
  for (const h of [half, half * 3, half * 8]) {
    const d = sub(ball(take, n + h), ball(take, n - h))
    if (Math.hypot(d[0], d[1]) > 0.2) return unit([d[0], d[1], 0])
  }
  return [0, -1, 0]
}
// The lens that travels behind him: back along his way, up, looking a little ahead of him.
const chase = (take: Take, n: number, k: { back: number; up: number; ahead: number; fov: number; open: number }): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  return { eye: add(add(c, mul(h, -k.back)), [0, 0, k.up]), at: add(c, mul(h, k.ahead)), fov: k.fov, sharp: c, open: k.open }
}
// The old wide view of the whole table (Thursday's `table-wide`).
const WIDE: View = { eye: [MID, APRON_Y + 17.4, 8.4], at: [MID, Y2 + 0.45, -1.86], fov: 35, open: 0 }
// HQ's revolving door, where he strikes it.
export const DOOR: V3 = [MID, Y0 + 6.1, G0 + 0.5]
// HQ's own doorway, behind the revolving door: the one that goes gold (its middle).
export const DOORWAY: V3 = [DOORS.x + DOORS.w / 2, Y0 + DOORS.y, G0 + DOORS.h / 2]

// VIEW 11, up the wire (shot 4.1): the travelling lens behind him.
const WIRE = { back: 4.0, up: 2.0, ahead: 0.8, fov: 42, open: 5 }
export const wireRide = (take: Take, n: number): View => chase(take, n, WIRE)

// VIEW 12, the coil (shot 4.2; the director's word of 2:39 and 2:52 AM: the coil's view GOES WITH HIM): the lens goes down with him, outside the glass,
// on the Street's side of the coil, a ball and a half over him, and looks at him through it; he is held at one place of the frame all the way down.
// The numbers are pin_s04's trial of 2:57 AM (STATED by pin_s04: seen on 4 test pictures, he read through the glass on 3, fainter on the fourth).
export const COIL = { off: [-2.9, 3.3] as [number, number], up: 1.5, fov: 40, sx: 0.5, sy: 0.52, even: 3 }
export const coil = (take: Take, n: number): View => {
  const c = evened(take, n, COIL.even)
  const eye: V3 = [SPIRAL.c[0] + COIL.off[0], Y2 + SPIRAL.c[1] + COIL.off[1], c[2] + COIL.up]
  return { eye, at: aim(eye, c, COIL.sx, COIL.sy, COIL.fov), fov: COIL.fov, sharp: c, open: 0 }
}

// VIEW 13, the Street (shots 4.2's tail and 4.3): drifts with HIM from its first frame, from down the table and to the right, looking up the table and
// to the left, so the sign You're Fired stands ahead of him. It is aimed by his place alone; it never follows a steel ball. His place is evened over
// frames of this view only (pin_s04's mend), so on its first frames the lens is not still up in the coil with him low in the picture.
const MIDST = { off: [3.6, 5.6, 3.9] as V3, fov: 40, sx: 0.56, sy: 0.6, even: 5 }
export const streetMid = (take: Take, n: number): View => {
  const from = Math.max(at(take, 'street'), n - MIDST.even)
  const to = n + MIDST.even
  // (the terms are COUNTED: on a half frame, which the open shutter asks for, the span from the cut is not a whole number of frames)
  let c: V3 = [0, 0, 0]
  let terms = 0
  for (let m = from; m <= to; m++) { c = add(c, ball(take, m)); terms++ }
  c = mul(c, 1 / terms)
  const eye = add(c, MIDST.off)
  return { eye, at: aim(eye, c, MIDST.sx, MIDST.sy, MIDST.fov), fov: MIDST.fov, sharp: c, open: 0 }
}

// THE RIGHT STREET FLIPPER, the stage of the dark (shots 4.4 and 4.5): its pivot, the way it lies when it hangs, its tip, the gap and the one lit plate.
const RIGHT = table.flippers.find((f) => f.tier === 2 && f.side === 'right')!
const HANG = (FLIP.rest * Math.PI) / 180
export const PIVOT: V3 = [RIGHT.pivot[0], RIGHT.pivot[1], G2]
export const TIP: V3 = [RIGHT.pivot[0] - FLIP.length * Math.cos(HANG), RIGHT.pivot[1] + FLIP.length * Math.sin(HANG), G2]
export const GAP: V3 = [MID, TIP[1], G2]
export const PLATE: V3 = [MID, APRON_Y + 0.5, G2 - 0.9]
// From a place, `far` balls off toward the lens: `round` degrees over the board (0 is straight up the page, turning to the table's right), `up` degrees
// above the floor.
const off = (p: V3, round: number, up: number, far: number): V3 => {
  const r = (round * Math.PI) / 180
  const u = (up * Math.PI) / 180
  return add(p, [far * Math.cos(u) * Math.sin(r), -far * Math.cos(u) * Math.cos(r), far * Math.sin(u)])
}
// How far the lens stands from him for the ball to be `size` of the frame's height.
const farFor = (size: number, fov: number): number => 1 / (2 * size * Math.tan((fov * Math.PI) / 360))

// VIEW 14, THE STEEL BLOW AND HIS FALL TO THE FLIPPER (shot 4.4; T98, T103 c, g, j, T111 c, T113 f, T117 D 3, T28, T31 b): ONE LENS AND NO CUT, over the
// table's foot, four balls over the Street's floor, looking up the table. It has two places and one move between them.
//  THE BLOW is seen from the table's LEFT of the right flipper's pivot (`off`): the steel ball comes from the firehouse on the table's left and crosses
//   the picture to him, about his size; the slingshot that kicks him back stands BESIDE him and its plate is not across his glass (from the right it lay
//   on his lower third on kickBack, SEEN drawn); both Street flippers lie in the picture's foot. The look drifts onto the blow's place until kickBack
//   and from kickBack to `rest` frames after steelHit THE LENS STANDS STILL (T117 D 3): place, look and glass do not change, and the blow is seen
//   against a picture that does not move.
//  THE HOLD is seen from the table's RIGHT of the pivot (`hold`): the flipper lies whole across the foreground and the Street's display, which stands
//   at the flipper's foot (the layout's own dark box), lies along the picture's foot and not as a block in its corner (from the left it stood in the
//   lower right corner, SEEN drawn; no place holds the resting flipper whole and leaves the display out: both lie on one row of the table). From
//   `before` frames before click 2 to the cut THE PICTURE STANDS STILL (T31 b, point 2: the flipper's answer is seen against a still picture), framed
//   to hold both the place he has at the click and the place the raised flipper holds him after it.
//  THE MOVE: from the end of the blow's rest to the still picture the lens goes along the table's foot from the one place to the other at an even
//   height, taking him up as he falls to the flipper. Both places hang on the flipper's pivot (the table's layout), not on his path.
export const DARK = {
  // the lens from the pivot of the Street's right flipper: to the table's right, down the table, up, in balls: for the blow, and for the hold
  off: [-2.8, 4.0, 4.0] as V3, hold: [1.2, 4.0, 4.0] as V3,
  // the glass on the cut, while the lens stands still on the blow, and on the still picture
  wide: 36, blow: 34, near: 32,
  // his place in the frame on the cut; and, on the still picture, the place of the point half way between his two rests
  sx: [0.5, 0.5] as [number, number], sy: [0.43, 0.47] as [number, number],
  // the ball's greatest size at any frame of the view, of the frame's height: the glass widens rather than let him be larger
  most: 0.36,
  // while the steel ball comes the look stands on the blow's place: it starts this share of the way from his place on the cut to it and is on it on
  // kickBack; the lens stands still until so many frames after the blow
  lead: 0.6, rest: 6,
  // the picture stands still from this many frames before the click (the flipper lights two frames before it on the take of 694)
  before: 4
}
const fovFor = (d: number, size: number) => (2 * Math.atan(1 / (2 * d * size)) * 180) / Math.PI
const gapOf = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
// The pivot of the Street's right flipper, on the Street's floor.
export const streetFlipper = (): V3 => {
  const f = table.flippers.find((x) => x.id === 'street.flipper.right')
  const p = f ? f.pivot : [MID + (MID - FLIP.pivotU), Y2 + FLIP.pivotV]
  return [p[0]!, p[1]!, G2]
}
// steelNear (read only while catchRuns is on; T127 bz 3): on the steel blow NOTHING IS LARGER THAN HE, and he is a fifth of the height from the cut on. The
// blow's place of the lens lies over the flipper's own side of the table and high (`off` from the pivot: across, down the table, up), so that
// he is nearer the lens than the steel ball that comes from the table's left, and the lens looks down on the blow from beside it: the plate
// that kicks him back lies beside his glass in the picture and not over it (T130 ak 3 c). The glass on the cut and on the blow is narrower
// (`wide`, `blow`). Off, the place and the glass are DARK's.
export const STEEL_NEAR = { off: [-1.5, 0, 5] as V3, wide: 40, blow: 40 }
const nearOn = (): boolean => LAYS.steelNear && LAYS.catchRuns
export const darkEye = (): V3 => add(streetFlipper(), nearOn() ? STEEL_NEAR.off : DARK.off)
export const holdEye = (): V3 => add(streetFlipper(), DARK.hold)
// The view's own frames, by the take's names (every name asked before it is read, order 698): the cut it begins on, kickBack, the blow, the last
// frame of the blow's rest, the first frame of the still picture, the click, and the cut it ends on.
export const darkFrames = (take: Take): { cut: number; kick: number; blow: number; free: number; still: number; click: number; end: number } => {
  const cut = at(take, 'dark'), end = at(take, runs() ? 'flight' : 'shoulder'), click = Math.min(end, row(take, 'click2|shot4.5|s05'))
  // (returnGoes: the one move to the hold's place begins where the return ends, on the frame he lands on the flipper; that frame is both `kick` and `blow` here)
  const back = returnOn(take) ? Math.min(click, Math.max(cut, asked(take, 'flipperOn'))) : NaN
  const blow = Number.isFinite(back) ? back : Math.min(click, Math.max(cut, row(take, 'steelHit|click2|shot4.5|s05')))
  const kick = Number.isFinite(back) ? back : Math.min(blow, Math.max(cut, row(take, 'kickBack|steelHit|click2|shot4.5|s05')))
  // (catchRuns: no still picture; the move from the blow's place ends on the view's last frame)
  const still = runs() ? Math.max(blow + 1, end) : Math.max(blow + 1, click - DARK.before), free = Math.min(still - 1, blow + DARK.rest)
  return { cut, kick, blow, free, still, click, end }
}
// catchRuns (ruling T127 pp): THE LENS DOES NOT TAKE THE CUT INTO THE VIEW OVER HIS SHOULDER. View 14 runs on through the catch and the double click
// to the border of sequence 5 and view 15 holds no frame. There is no still picture: the one move from the blow's place to the hold's goes on, slowing,
// to the border itself, so the lens is still arriving while the flipper takes him and throws him; the look is laid `up` of the way from his place on
// click 2 to his place on the view's last frame, so the flipper lies whole in the picture and he goes up it at his own pace. Over the border the
// lens goes after him by `go` of his own step and its look by `look` of it. View 16 grows out of this view over `join` frames from `lead` frames
// before click 2 (under 0: so many after it; a long join: the two places lie far apart and the lens may turn 4 degrees a frame, T82).
export const CATCH = { up: 0.15, go: 0.5, look: 0.8, lead: -4, join: 16 }
const runs = (): boolean => LAYS.catchRuns
export const darkFlipper = (take: Take, n: number): View => {
  if (runs()) {
    if (n <= catchJoins(take)) return catchRun(take, n)
    // (the ride's names are sequence 5's: a reader of sequence 4 that does not carry them leaves this view as it is and never stops the page)
    try { return winRide(take, n) } catch { return catchRun(take, n) }
  }
  const { cut, kick, blow, free, still, click, end } = darkFrames(take)
  // His two rests in the still picture: on the flipper at the click, and where the raised flipper holds him on the view's last frame.
  const mid = mix3(ball(take, click), ball(take, end - 1), 0.5)
  const c = evenedIn(take, n, 3, cut, end - 1)
  // WHILE THE STEEL BALL COMES THE LENS DOES NOT CARRY IT (T103 j ii, T111 b): its look drifts onto the place of the blow and is on it on kickBack; he
  // and the steel ball both CROSS the picture to that place. From kickBack to the end of the blow's rest nothing of the lens changes (T117 D 3).
  const stand = mix3(ball(take, cut), ball(take, blow), mix(DARK.lead, 1, share(n, cut, Math.max(cut + 1, kick))))
  // the move from the blow's place to the hold's: 0 while the lens stands on the blow, 1 on the still picture; eased at both ends and as long as the
  // still picture lets it be (the critic's read of the first strip, twelve frames long: the sweep set off with a jolt)
  const s = eased(n, free, still)
  const eye = mix3(darkEye(), holdEye(), s)
  const p = mix3(stand, mix3(c, mid, s), s)
  // The glass: never so near that the ball is over `most`: with the blow's place while the lens stands on it; on the still picture at the nearest
  // place he has from the click to the cut, so the still picture's glass does not change.
  let nearest = Infinity
  for (let m = click; m < end; m++) nearest = Math.min(nearest, gapOf(holdEye(), ball(take, m)))
  const glass = n <= free ? mix(DARK.wide, DARK.blow, eased(n, cut, Math.max(cut + 1, kick))) : mix(DARK.blow, DARK.near, s)
  const fov = Math.max(glass, mix(fovFor(gapOf(eye, n <= free ? stand : c), DARK.most), fovFor(nearest, DARK.most), s))
  return { eye, at: aim(eye, p, mix(DARK.sx[0], DARK.sx[1], s), mix(DARK.sy[0], DARK.sy[1], s), fov), fov, sharp: c, open: 0 }
}
// View 14 with catchRuns on: the same two places and the same move as above, with no still picture, and going on after him over the border.
const catchJoins = (take: Take): number => Math.max(at(take, 'dark'), Math.min(at(take, 'flight'), row(take, 'click2|shot4.5|s05')) - CATCH.lead)
// sweepFromKick (read only while catchRuns is on; T127 ba 3): THE ONE MOVE BEGINS ON kickBack, not after the blow's rest, so a take that gives the
// way from the blow to the border few frames still turns the lens slowly. The move's clock does not run on a frame on which he stands (a blow's
// stand: his place the same as on the frame before), so the picture holds whole through a stand. And the move goes no further toward the hold's
// place than keeps the lens's turn at `most` degrees a frame or under: `reach` is the share of the way it goes, found from the take alone.
export const SWEEP = { most: 4 }
// clicksHeld (read only while sweepFromKick is on; T127 bz 4, T130 c): NOTHING OF THE LENS CHANGES FROM CLICK 2 TO CLICK 3. The one move from the
// blow's place is done on click 2 and not on the border; from click 2 to click 3 place, look and glass do not change, so both taps are seen
// against a picture that does not move and he goes up it by his own travel; from click 3 the look comes back to him over `back` frames.
export const CLICKS = { back: 8 }
// how many frames from the frame after `a` to `n` he stands on (his place equal to the frame before's)
const stoodIn = (take: Take, a: number, n: number): number => {
  let k = 0
  for (let m = a + 1; m <= n; m++) if (gapOf(ball(take, m), ball(take, m - 1)) < 1e-9) k++
  return k
}
const turnOf = (v: View, w: View): number => {
  const p = unit(sub(v.at, v.eye)), q = unit(sub(w.at, w.eye))
  return (Math.acos(Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))) * 180) / Math.PI
}
// returnGoes (T131 k; read only while catchRuns, sweepFromKick and steelNear are on; a take that has kickBack.2 and flipperOn): THE STEEL BALL'S RETURN.
// From the view's cut to the frame he lands on the flipper he is thrown about the Street: kicked by a slingshot, on the steel ball, kicked again,
// on the steel ball again, kicked up by the other slingshot, on the Street's top wall, and down onto the flipper. ONE LENS GOES WITH HIM, no cut,
// AND IT DOES NOT SWING ABOUT (it turns only as it climbs over the highway, below): it begins `off` from the flipper's pivot (across, down the table, up: high, on the flipper's side, looking up the
// table and down on him) and is carried, lens and look alike, by `with` of his own way (across the table from its middle line, down the table
// from his first place), his way evened over `quick` frames either side so the lens does not shake at a blow. He goes the rest of his way in
// the picture himself, so he is seen to travel: across it between the slingshots and the steel ball, up it to the top wall and down again.
// The look's place is held `sx`, `sy` of the picture; the glass keeps him `size` of the picture's height, between the two glasses of `glass`.
// Carried so little across the table, the lens stays on the middle's side of him at the right slingshot (its plate beside him, not over him)
// and nearer him than the steel ball, which comes from the left: he is the larger of the two. What strikes him lies a ball's length from him
// on its blow, within the picture. From the frame he lands on the flipper the one move to the hold's place begins from where this lens then is.
// THE HIGHWAY over the Street's upper part: his way to the top wall and back goes under its wires. A lens that looks up the table at him from
// low has those wires across him for as long as he is beyond them. So for every ball's length he is up the table from `lift[0]` (the wires'
// near edge, down the page) the lens rises `lift[1]` balls more (a soft start over the first ball): it looks down on him over the wires, and
// they cross him only on the frames he rolls under them. The glass narrows as the lens climbs, so his size holds.
export const RETURN = { off: [-1.5, 0, 5] as V3, with: [0.3, 0.75] as [number, number], quick: 3, size: 0.21, glass: [22, 50] as [number, number], sx: 0.5, sy: 0.56, lift: [42.6, 1.6] as [number, number] }
// returnHigh (a second lay of returnGoes, read only while it is on): the lens stands higher and nearer over him, so the dead flipper is whole in the
// picture on flipperOn and the steel ball draws nearer his own size beside him; a longer glass keeps his size. Off, the return is as it was.
export const RETURN_HIGH = { off: [-2, -1, 8] as V3, glass: [14, 50] as [number, number] }
// topRoom (T128 l; a third lay of returnGoes, read only while it is on; a take that has topStrike inside the return): ROOM OVER HIM ON THE TOP WALL.
// Carried by a part of his way only, the return's lens lets him climb to the picture's upper edge as he goes up to the Street's top wall, and the
// wall he strikes is over the edge. With this word the look is raised, by as much as sets him `high` of the picture's height under its upper edge
// on topStrike: the raise comes on softly over `lead` frames before the blow, is whole on the blow and for `stand` frames after it, and is given
// back evenly over all the rest of his way down to the flipper, so little a frame that his pace in the picture does not die on the way. Lens and
// glass are unchanged, and he keeps his own travel in the picture, the raise being one soft move and not a following of him. Where the return's
// own picture already has him lower than `high` on topStrike, nothing is changed.
export const TOP_ROOM = { high: 0.27, lead: 10, stand: 2 }
// returnByTop (read only while returnGoes is on): a take whose Street has no second kick back before flipperOn (the steel ball meets him once and
// goes) still throws him up to the top wall and down onto the flipper. With this word the return's lens is laid on such a take too, wherever it
// has topStrike between the view's cut and flipperOn. On a take that has kickBack.2 before flipperOn nothing is changed.
const returnOn = (take: Take): boolean => {
  if (!(LAYS.returnGoes && LAYS.sweepFromKick && nearOn())) return false
  const on = asked(take, 'flipperOn'), second = asked(take, 'kickBack.2'), top = asked(take, 'topStrike')
  if (Number.isFinite(second) && Number.isFinite(on) && on > second) return true
  return LAYS.returnByTop && Number.isFinite(on) && Number.isFinite(top) && top > at(take, 'dark') && top < on
}
const returnPlace = (take: Take, n: number): { eye: V3; look: V3; fov: number } => {
  const cut = at(take, 'dark'), on = Math.max(cut, asked(take, 'flipperOn')), m = Math.min(on, Math.max(cut, n))
  const first = ball(take, cut), he = evenedIn(take, m, RETURN.quick, cut, on)
  const carried = (p: V3): V3 => [MID + RETURN.with[0] * (p[0] - MID), first[1] + RETURN.with[1] * (p[1] - first[1]), first[2]]
  const up = Math.max(0, RETURN.lift[0] - he[1]), rise = RETURN.lift[1] * (up < 1 ? (up * up) / 2 : up - 0.5)
  const off = LAYS.returnHigh ? RETURN_HIGH.off : RETURN.off, glass = LAYS.returnHigh ? RETURN_HIGH.glass : RETURN.glass
  const look = carried(he), eye = add(add(add(streetFlipper(), off), sub(look, carried(first))), [0, 0, rise])
  return { eye, look, fov: Math.min(glass[1], Math.max(glass[0], fovFor(gapOf(eye, he), RETURN.size))) }
}
const catchRun = (take: Take, n: number): View => {
  if (returnOn(take) && n <= asked(take, 'flipperOn')) {
    const r = returnPlace(take, n)
    let sy = RETURN.sy
    const top = asked(take, 'topStrike')
    if (LAYS.topRoom && Number.isFinite(top) && top > at(take, 'dark') && top < asked(take, 'flipperOn')) {
      const t = returnPlace(take, top), w = smooth(share(n, top - TOP_ROOM.lead, top)) * (1 - share(n, top + TOP_ROOM.stand, asked(take, 'flipperOn')))
      sy += w * Math.max(0, TOP_ROOM.high - seen({ eye: t.eye, at: aim(t.eye, t.look, RETURN.sx, RETURN.sy, t.fov), fov: t.fov }, ball(take, top)).y)
    }
    return { eye: r.eye, at: aim(r.eye, r.look, RETURN.sx, sy, r.fov), fov: r.fov, sharp: r.look, open: 0 }
  }
  if (!LAYS.sweepFromKick) return catchRunBy(take, n, 1)
  const { kick, end } = darkFrames(take)
  let reach = 1
  for (let i = 0; i < 4; i++) {
    let peak = 0
    for (let m = kick; m < end; m++) peak = Math.max(peak, turnOf(catchRunBy(take, m, reach), catchRunBy(take, m + 1, reach)))
    if (peak <= SWEEP.most) break
    reach *= (SWEEP.most / peak) * 0.98
  }
  return catchRunBy(take, n, reach)
}
const catchRunBy = (take: Take, n: number, reach: number): View => {
  const { cut, kick, blow, still, click, end } = darkFrames(take)
  const early = LAYS.sweepFromKick, free = early ? kick : darkFrames(take).free
  const last = at(take, 'tube') - 1
  const mid = mix3(ball(take, click), ball(take, Math.max(click, end - 1)), CATCH.up)
  const true0 = evenedIn(take, n, 3, cut, last), home = evenedIn(take, end, 3, cut, last)
  // clicksHeld: the move is done on click 2 (`stop`); to click 3 the look stands where it stood on click 2, and comes back to him over CLICKS.back
  const held = early && LAYS.clicksHeld && click < end, stop = held ? click : still
  const second = held ? Math.min(end, Math.max(click, row(take, 'click3|shot4.5|s05'))) : click
  const back = held && n > click ? smooth(share(n, second, second + CLICKS.back)) : 1
  const c = held && n > click ? mix3(evenedIn(take, click, 3, cut, last), true0, back) : true0
  // (returnGoes: the move begins from the return's lens as it is on the frame he lands on the flipper)
  const ret = returnOn(take) ? returnPlace(take, kick) : null
  const stand = ret ? ret.look : mix3(ball(take, cut), ball(take, blow), mix(DARK.lead, 1, share(n, cut, Math.max(cut + 1, kick))))
  const s = early ? reach * eased(n - stoodIn(take, kick, Math.min(n, stop)), kick, stop - stoodIn(take, kick, stop)) : eased(n, free, still)
  // what he has gone since the border, evened: nothing before it
  const gone: V3 = n > end ? mul(sub(true0, home), back) : [0, 0, 0]
  const eye = add(mix3(ret ? ret.eye : darkEye(), holdEye(), s), mul(gone, CATCH.go))
  const p = add(mix3(stand, mix3(c, mid, s), s), mul(gone, CATCH.look))
  let nearest = Infinity
  for (let m = click; m < end; m++) nearest = Math.min(nearest, gapOf(holdEye(), ball(take, m)))
  const wide = ret ? ret.fov : nearOn() ? STEEL_NEAR.wide : DARK.wide, blown = ret ? ret.fov : nearOn() ? STEEL_NEAR.blow : DARK.blow
  const glass = n <= free ? mix(wide, blown, eased(n, cut, Math.max(cut + 1, kick))) : mix(blown, DARK.near, s)
  const fov = Math.max(glass, mix(fovFor(gapOf(eye, n <= free ? stand : c), DARK.most), fovFor(nearest, DARK.most), s))
  return { eye, at: aim(eye, p, mix(ret ? RETURN.sx : DARK.sx[0], DARK.sx[1], s), mix(ret ? RETURN.sy : DARK.sy[0], DARK.sy[1], s), fov), fov, sharp: c, open: 0 }
}

// VIEW 15, HE ON THE FLIPPER THAT HOLDS HIM, ONE LIT THING FAR AHEAD, THEN AFTER HIM (shots 4.5 and 5.1, ONE shot; T28, T31, T43, T63 b, d, e; T62
// C2: it holds to the border of sequence 5; T114 r, s: view 15 anew). The lens stands NEAR and LOW behind him, to the table's right of the line from
// HQ's door through him, and looks up the dark table: he is a quarter of the height and over (0.26 on the cut, 0.30 on the click), left of the
// picture's middle on the flipper's tip; THE RAISED FLIPPER UNDER HIM IS WHOLE on every frame to the click, its round end inside the right edge; HQ's
// lit door stands far ahead over him at the head of the picture, its top held `top` of the height under the top edge (it need not read as a door
// here, and the mouth is not asked: T114 r). SEEN on drawn frames, why these numbers: from higher or further off he is too small and the picture round him mostly black
// (the critic on the view before); lower than about 12 degrees the display's bar with its blinking point comes into the picture's foot; a long glass
// from 20 balls and more behind him lets the dome fill the left and the apron cut the flipper. THE LENS IS NEVER AT REST (T63 d): from the cut it
// creeps toward him, and faster from the frame the door lights. From `hold` frames after click 3 it goes with him (T63 e): it travels up the table
// after him by `go` of his way and keeps its look on him.
export const SHOULDER = {
  // the lens's place from him on the click: degrees round to the table's right of the line from HQ's door through him (less than 0 is to its left), degrees up, balls off, the glass
  round: 0, up: 13.5, far: 6.6, fov: 28,
  // TO THE WIND-UP THE LENS STANDS LOWER (T114 j 1, m): so many degrees up. The dark table between him and HQ's door then takes a third of the
  // picture and not over a half, he stands in the picture's middle, and the Street's drain, the mouth he is lost in at the end, lies in the picture
  // under him at the table's foot. The coming in from the wind-up lifts the lens to `up` on the click.
  upFar: 15,
  // the creep: how much further off it stands on the cut and on the frame the door lights, as a share of `far`
  cut: 0.06, lit: 0.045,
  // his place across the frame while he is held, and where the TOP of HQ's door stands down the frame (his own height in the frame follows from it)
  sx: 0.5, top: 0.06,
  // THE FLIPPER THAT HOLDS HIM IS WHOLE IN THE PICTURE ON EVERY FRAME TO THE CLICK (T114 r 2: the thing that throws him is never cut): he is slid
  // across the picture until the flipper's pivot stands this share across it, so the flipper lies across the picture's middle with its round end
  // inside the right edge; he then stands left of the middle on its tip, the far light over him
  pivot: 0.85,
  // the lens never stands nearer than this many balls to the table's right of the middle line: the cap of the pipe's mouth stands on that line at the
  // table's foot, and from nearer it fills the picture's lower left corner (SEEN on drawn frames of the take of 720, where he rests 0.74 of a ball
  // further left than on the take before; clear at 2.1). The lens is slid across, level, and he and the door share the shift between them.
  clear: 2.1,
  // THE COMING IN (T103 d: the lens closes on him from windUp in a single unbroken move and ends on click3 with him at a QUARTER of the height, the flipper
  // entire beneath him; the door is free to be small over him or to pass out of the top on the last two film pictures): his size of the frame's height on
  // the click, the glass it is reached with (wider than `fov`: the nearer lens with the wider glass keeps HQ's door over his crown longer), and the
  // lowest he may stand in the frame (lower, and the flipper that holds him is cut by the bottom edge: the door then yields and leaves by the top).
  near: 0.3035, fovNear: 28, low: 0.6,
  // after the click the view does not change for this many frames (T103 j vii: the click that wins has two film pictures in one view, across the
  // border of sequence 5): the lens stands where it stood and looks where it looked; only its GLASS CLOSES AFTER HIM as he is thrown up the table,
  // so that he is never under `least` of the height (T114 d)
  hold: 4, least: 0.2,
  // the lens is never at rest (T63 d): from the click it creeps after him by this share of his way. After the hold nothing else changes here: the
  // glass goes on closing after him, and the win's own view grows out of this one and takes him
  go: 0.16
}
const doorLitAt = (take: Take): number => Math.min(at(take, 'click3'), Math.max(at(take, 'shoulder'), row(take, 'doorLit|windUp|click3|s05')))
export const DOORS_TOP: V3 = [DOORWAY[0], DOORWAY[1], DOORWAY[2] + DOORS.h / 2]
// How far down the frame he must stand for the top of HQ's door to stand at `top` of the height, the lens at `eye` (found by halving: the door goes
// down the frame as he does).
export const underDoor = (eye: V3, home: V3, sx = SHOULDER.sx, fov = SHOULDER.fov): number => {
  let lo = 0.4, hi = 0.97
  for (let i = 0; i < 30; i++) {
    const sy = (lo + hi) / 2
    const y = seen({ eye, at: aim(eye, home, sx, sy, fov), fov, sharp: home, open: 0 }, DOORS_TOP).y
    if (y < SHOULDER.top) lo = sy
    else hi = sy
  }
  return (lo + hi) / 2
}
// Where the lens stands, `far` balls from his place on the click: on the door's line, or slid level to the table's right until it is `clear` of the
// middle line; and his place in the frame from there: across so that the flipper's round end stands `pivot` across the picture (he between a quarter
// and six tenths across), down so that the door's top stands at `top`.
export const shoulderStand = (home: V3, far: number, fov = SHOULDER.fov, low = 0.97, up = SHOULDER.up): { eye: V3; sx: number; sy: number } => {
  const back = (Math.atan2(home[0] - DOORWAY[0], DOORWAY[1] - home[1]) * 180) / Math.PI
  const on = off(home, back - SHOULDER.round, up, far)
  const eye: V3 = [Math.max(on[0], MID + SHOULDER.clear), on[1], on[2]]
  let sx = SHOULDER.sx, sy = Math.min(low, underDoor(eye, home, sx, fov))
  const pv = streetFlipper(), end: V3 = [pv[0], pv[1], pv[2] + 0.3]
  for (let i = 0; i < 6; i++) {
    const across = seen({ eye, at: aim(eye, home, sx, sy, fov), fov, sharp: home, open: 0 }, end).x
    sx = Math.min(0.6, Math.max(0.25, sx + (SHOULDER.pivot - across)))
    sy = Math.min(low, underDoor(eye, home, sx, fov))
  }
  return { eye, sx, sy }
}
export const shoulder = (take: Take, n: number): View => {
  const cut = at(take, 'shoulder'), lit = doorLitAt(take), click = at(take, 'click3'), gone = click + SHOULDER.hold
  const home = ball(take, click)
  // how far off: from the cut to the light slowly, from the light to the click faster (never at rest)
  const pace = lit > cut ? (SHOULDER.cut - SHOULDER.lit) / (lit - cut) : 0
  const press = click > lit ? SHOULDER.lit / (click - lit) : 0
  const more = n < lit ? SHOULDER.lit + pace * (lit - n) : SHOULDER.lit - press * (n - lit)
  // the coming in: one move from the wind-up to the click, laid over the creep (which goes on under it, so the lens is not at rest after it either)
  const wind = Math.min(click, Math.max(lit, row(take, 'windUp|click3|s05')))
  const w = click > wind ? eased(n, wind, click) : 0
  const fov = mix(SHOULDER.fov, SHOULDER.fovNear, w)
  // how far off: so that HIS SIZE goes evenly from the hold's to the click's while the glass opens (T122: he is a fifth of the height and over on
  // every picture of the hold; with the two mixed apart he fell to 0.18 in the middle of the coming in)
  const far = farFor(mix(farFor(SHOULDER.far * (1 + more), SHOULDER.fov), SHOULDER.near / (1 + more), w), fov)
  const { eye: stood, sx, sy } = shoulderStand(home, far, fov, mix(0.97, SHOULDER.low, w), mix(SHOULDER.upFar, SHOULDER.up, w))
  const held = aim(stood, home, sx, sy, fov)
  if (n <= click) return { eye: stood, at: held, fov, sharp: home, open: 0 }
  // AFTER THE CLICK: the glass closes after him. His size goes evenly from the click's to `least` over the hold and stays there.
  const c = evened(take, n, 1)
  const eye = add(stood, mul(sub(c, home), SHOULDER.go))
  const after = Math.min(fov, fovFor(gapOf(eye, c), mix(SHOULDER.near, SHOULDER.least, share(n, click, gone))))
  return { eye, at: aim(eye, home, sx, sy, fov), fov: after, sharp: c, open: 0 }
}

// THE NAMES OF SEQUENCE 5 THE LENS MOVES ON (pin_s05's list of 4:24 AM, T74 d). A name the take does not carry yet falls to a share of the way between
// the two cuts round it, so every view stands on any take; no frame is typed.
export const LATE_NAMES = { on: 'rampOn', ramp: 'rampThrow', top: 'arcTop', torn: 'doorTorn', past: 'window.3', roof: 'windowsRoof', land: 'winLand', drain: 'drainIn' } as const
// a name of the take, asked: its frame, or no number where the take does not have it
const asked = (take: Take, name: string): number => {
  try { const n = take.frameOf(name); return Number.isFinite(n) ? n : NaN } catch { return NaN }
}
const named = (take: Take, name: string, lo: number, hi: number, part: number): number => {
  let n = NaN
  try { n = take.frameOf(name) } catch { n = NaN }
  if (!Number.isFinite(n)) n = Math.round(lo + (hi - lo) * part)
  return Math.min(hi, Math.max(lo, n))
}
// His place evened over frames of one shot only (a path may jump on a cut).
const evenedIn = (take: Take, n: number, half: number, lo: number, hi: number): V3 => {
  let s: V3 = [0, 0, 0]
  for (let i = -half; i <= half; i++) s = add(s, ball(take, Math.min(hi, Math.max(lo, n + i))))
  return mul(s, 1 / (2 * half + 1))
}
// A number that goes from key to key at an even pace, evened over two frames either side so that no key is a kink. A sum; no memory.
const keyed = (n: number, at: number[], v: number[]): number => {
  const one = (m: number): number => {
    if (m <= at[0]!) return v[0]!
    for (let i = 1; i < at.length; i++) if (m <= at[i]!) return mix(v[i - 1]!, v[i]!, share(m, at[i - 1]!, at[i]!))
    return v[v.length - 1]!
  }
  let s = 0
  for (let i = -2; i <= 2; i++) s += one(n + i)
  return s / 5
}

// HQ, as the table lays it.
const HQ_BOX = table.models.find((m) => m.id === 'corporate.hq')
export const HQ = {
  // HQ's middle over the board and half way up it, and how tall it stands, in balls
  mid: [HQ_BOX ? HQ_BOX.box[0] + HQ_BOX.box[2] / 2 : MID, HQ_BOX ? HQ_BOX.box[1] + HQ_BOX.box[3] / 2 : Y0 + 3.35, G0 + (HQ_BOX ? HQ_BOX.h / 2 : 2)] as V3,
  tall: HQ_BOX ? HQ_BOX.h : 4
}

// VIEW 16, THE WIN: ONE VIEW AND NO CUT from s05 to the cut into the pipe (shots 5.2 to 5.5; T60, T62 C2, T66 b, e, k, T68 g, T73, T74, and T76 d's
// FIRST CHOICE: the flight's view ARRIVES at the door and becomes the door view). The lens goes with him from the first frame to the last, on the
// table's RIGHT of his way; every number of it runs from one name of the take to the next at an even pace, so no picture changes much more than the
// one before it, and the lens never rests and never brakes on a blow. It is laid from his place alone and never turns with his heading.
//  s05: it opens where the view over his shoulder stood on the click (the same place from him, the same glass), so the border is no jump.
//  THE ROAD AND THE RAMP (T91, the director 6:09): a LONG GLASS LOW BEHIND HIM, a little to the table's right of his road and under the level of the
//   Street's highway wire, so that from rampOn to rampThrow the picture is his road: he, the ramp ahead of him, and HQ's door at its end, beside his
//   crown and not behind him when the ramp throws him up into its line. The ramp stands whole under him on rampThrow and the three frames after
//   (T62 C2, T73 a). After the throw the lens goes under the wire through the gap he went through.
//  THE FLIGHT (T76 c): the lens LAGS HIS CLIMB: it stays low and from the side, so the table's face falls away under him and HE RISES IN THE FRAME
//   by over a quarter of its height to arcTop, HQ standing ahead of him as the goal; on the way down it catches him and closes on him.
//  THE DOOR: low behind him on the right. The door's gold post stands half a ball to the LEFT of his way (9.5 across, he at 10): from the right the
//   post is behind his line and cannot cross his glass (T73 c; settled with pin_s05 by projection). The lens closes on him all the way in: THROWN
//   FORWARD WITH HIM THROUGH THE DOORWAY (T66 e); on the blow he is over a quarter of the frame's height.
//  THE CLIMB: the lens rides his height, so it RISES UP HQ'S FRONT AT HIS PACE and is at the roof with him on windowsRoof (T66 b); it comes level
//   with him and draws slowly off, so the floor he is passing stands whole across the picture.
//  THE WAY OUT: he leaps off the roof TOWARD the lens; it gives way before him down the table and climbs over him, looking back up the table and
//   down at him: HQ paying out behind him, the carpet, the gap of the dead Corporate flippers and the drain's gate under him as he reaches them
//   (T66 k), and he is seen going INTO the drain from above.
export const WIN = {
  // at: s05 (the first four are read from the view over his shoulder), rampOn, rampThrow, three frames after it, arcTop, the blow, the first window, the roof, the landing, the last frame before the pipe
  // degrees round (180 is straight down the table from him; less is to the table's right)
  round: [0, 163, 169, 177, 146, 148, 170, 174, 176, 174, 178],
  // degrees up from him (under 0: the lens is lower than he. To the ramp and three frames on it stays LOW, under the Street's highway wire, which crosses the
  // whole Street 2 to 4 balls over its floor on trestles, and goes through the gap between two trestles that he goes through: from over the wire the wire lay
  // across him on 5 frames, and from further right a trestle's legs on 3, SEEN drawn)
  up: [0, 6.7, -1.9, -11, 0, 18, 6, 20, 7, 40, 58],
  // balls off
  far: [0, 7.5, 7.5, 6.5, 6.2, 4.7, 4.3, 4.5, 5.0, 7.0, 6.4],
  // the glass
  fov: [0, 34, 34, 50, 44, 40, 40, 42, 46, 48, 46],
  // his place in the frame, across and down
  sx: [0, 0.42, 0.42, 0.46, 0.46, 0.48, 0.5, 0.5, 0.5, 0.5, 0.5],
  sy: [0, 0.70, 0.5, 0.15, 0.19, 0.54, 0.74, 0.53, 0.30, 0.3, 0.42],
  // the ramp stands whole so many frames after the throw; his place is evened over so many frames either side
  after: 3, even: 2,
  // the frames over which the ride grows out of the view over his shoulder (measured: a snap onto him on the border moved the lens 91 pixels in one frame, 2 before and 37 after)
  join: 8
}
// THE WAY DOWN TO THE DRAIN (T108 e, i: planner B's pick, the director's word of 7:01 AM): a lost ball is watched from above falling away between two
// flippers; A WINNER COMES AT YOU WITH HIS WIN BEHIND HIM. From the landing to the cut into the pipe the lens LOOKS BACK UP THE TABLE FROM THE DRAIN'S
// MOUTH, on his own line (the table's middle: pin_pose_2's measure of 7:00 AM, on the line his point reads straight down at the lens with no turn, half
// a ball aside it swings 26 degrees in one frame), level with his middle, a little beyond the lip of the Corporate tier, and gives way before him a
// little on every frame (the lens is never at rest). He comes at the lens and grows on every film picture; HQ's front stands whole over his head; the
// dead flippers lie edge on from the picture's sides. The lens does not follow his drop into the mouth: he sinks into it.
// Every place is the layout's: the middle line, the Corporate tier's foot, its floor.
export const MOUTH = {
  // how high over the carpet the lens is, in balls; how far beyond the tier's foot it stands on the landing and on the last frame before the pipe,
  // and the power of the way's share by which it gives way (over 1: little on the landing's blow, more as he closes in).
  // T121 K c: from 1.6 balls up the SHUT gate's wire lies under his glass to 653 and no carpet red stands behind his arrow from 652 (from 0.8 the
  // wire crossed his glass from 652 and the carpet stood behind his middle on 652 to 655). On 654, 655 his glass is IN the gate: no lens cures that.
  over: 1.6, beyond: [0.6, 3.0] as [number, number], give: 1.4,
  // the glass on the landing and `wide` frames after it; his place in the picture, across, and down on the landing and at the end (he on the
  // carpet: on the way into the mouth he sinks under it, and his glass is whole in the picture on the last frame)
  fov: [54, 60] as [number, number], wide: 5, sx: 0.5, sy: [0.6, 0.6] as [number, number],
  // THE ROOF IS SEEN NEAR (T121 B 2): the ride holds through the roof and so many frames after it; then ONE move takes the lens to the mouth and is
  // there so many frames after the landing, so his size never falls by a quarter from one film picture to the next and there is no leap back
  after: -1, past: 0,
  // T121 J, K b: how much of the pace at which he comes at the mouth's lens after the landing is already in the move's last frame; the glass opens late
  // (its share of the way to the power `glass`); the lens does NOT go with him for `stay` frames from the roof's (its last step dies by `die` a frame: it
  // is never at rest); how much of his pace in the held picture is carried into the move that takes him up
  ride: { lead: 0.5, glass: 1.4, stay: 3, die: 0.6, run: 1 }
}
// SCRATCH, UNREAD (the director's order of 11:11 AM MT Dec 4; by projection, nothing drawn): two lays of view 16's numbers, each behind its own switch,
// both OFF. Off, every frame of the view is as before. Each lay changes numbers only INSIDE its span and is nothing on the span's two end frames, so
// the frames that stand at its ends keep their picture.
//  arcTravels, from rampThrow to the frame after arcTop: HE TRAVELS IN THE PICTURE. His place down the picture no longer leaps to the top in three
//   frames and hangs there: it goes from the throw's place to the top's at a pace that slows only by `slow` of itself, so he rises through the
//   picture on every film picture and is highest on the first picture after arcTop. `wide` degrees are added to the glass about the throw (dying by
//   `wideTo` of the span) so that the ramp stays whole under him; `lift` degrees are added to the lens's height over him about `liftAt` of the span.
//  towerPasses, from the first window to the sixth: THE FRONT PASSES HIM. The lens closes on him over `into` of the span until he is `size` of the
//   picture's height, keeps him that size, and gives it back over the last `out` of the span, so HQ's front runs down past him at the pace he
//   climbs, seen larger.
// ground (T131 cj; ONE word for four things laid before the words were: the dark hold nearer and lower with the flipper whole, the way down from the roof
// to the mouth, the ramp's foot and the trestle's legs in the picture on the throw, the pipe brought to rest): off, every frame's lens is the base's, read
// from ./late-base, and no other word is read; on, the lens is this file's. Every other word stands on it.
export const LAYS = { ground: false, arcTravels: false, towerPasses: false, crownMeets: false, catchRuns: false, slingOut: false, throwLow: false, pipeCrosses: false, sweepFromKick: false, boutHeld: false, saveWide: false, pipeLate: false, clicksHeld: false, steelNear: false, pipeByTurn: false, throwEven: false, fallSeen: false, returnGoes: false, returnHigh: false, endHeld: false, pipeSoon: false, towerHeld: false, topRoom: false, thudStill: false, tryEnd: false, tryRoom: false, tryEndLow: false, boutStands: false, returnByTop: false, pipeOnDrain: false, streetStands: false, jarStands: false, jarFromPane: false, roundLeg: false, throwKept: false, nearStandOne: false, nearStandTwo: false }
// crownMeets (a second lay of towerPasses, read only while towerPasses is on; rulings T125 hh, ll, mm): the lens comes down to `level` degrees over him, `lead`
// frames before the first window, and stays there to `out` of the way to the sixth, so the front's rail he is about to break stands over his glass's
// top rim and not inside his disc; `low` is added to his place down the picture while it holds.
export const CROWN = { level: 1, lead: 11, into: 0.5, out: 0.2, low: 0 }
export const ARC = { slow: 0, kick: 0.12, pow: 8, wide: 0, wideTo: 0.45, lift: 0, liftAt: 0.6, across: 0 }
export const PASS = {
  size: [0.4, 0.4] as [number, number], into: 0.39, out: 0.162, low: 0.04, lowIn: 0.5, lowOut: 0.25, six: 'window.6',
  // degrees more over him, most on the first window's name: the lens is up at the roof's height before he is, and looks down the shaft over the band
  over: 15,
  // the view's own jolt across the page on each blow's name: pixels of 960 on the name's frame, then half the other way, then a quarter; he is not moved
  jolt: 6, jolts: ['hqStrike', 'doorTorn', 'window.2', 'window.3', 'window.4', 'window.5']
}
const joltAt = (take: Take, n: number): number => {
  let s = 0
  PASS.jolts.forEach((name, i) => {
    let f = NaN
    try { f = take.frameOf(name) } catch { f = NaN }
    const t = Math.floor(n - f)
    if (Number.isFinite(f) && t >= 0 && t < 3) s += (i % 2 ? -1 : 1) * (PASS.jolt / 960) * Math.pow(-0.5, t)
  })
  return s
}
// A hump that is 0 at 0 and at 1 with no pace there, and 1 at `peak`.
// throwLow (T127 ab, al): THROUGH THE THROW HE IS FOUND. From `lead` frames before rampThrow to `past` frames after arcTop the lens stands nearer
// (`near` of its way off), LOWER under his path (`low` degrees more under him) and further to the table's right (`round` degrees), looking up:
// the tower stands to the right of him and under him in the picture, he beside and over its top and not over its front.
// It comes in over `into` of that stretch and is out again over `out` of it, so after arcTop the door is where the flight has it.
// HE GAINS ON THE LENS (T127 aq b): he travels toward the tower in the picture by himself. On rampThrow he lies `from` of the picture's width
// and height off his place of the flight (brought there over the `lead` frames before), on the frame after arcTop `to` off it, and goes from
// the one to the other evenly; from there to hqStrike he comes back to the flight's place evenly.
export const THROW = { near: 0.8, low: -10, round: -20, into: 0.35, out: 0.4, past: 4, lead: 7, from: [-0.09, 0.08] as [number, number], to: [0.08, -0.03] as [number, number] }
const hump = (u: number, peak: number): number => (u <= 0 || u >= 1 ? 0 : u < peak ? smooth(u / peak) : smooth((1 - u) / (1 - peak)))
// 0 at 0 and at 1, 1 from `a` to 1 - `b`.
const shelf = (u: number, a: number, b: number): number => (u <= 0 || u >= 1 ? 0 : u < a ? smooth(u / a) : u > 1 - b ? smooth((1 - u) / b) : 1)
const mouthView = (take: Take, n: number, here: V3, land: number, end: number): View => {
  const w = share(n, land, end)
  const eye: V3 = [MID, TIER_Y[1]! + mix(MOUTH.beyond[0], MOUTH.beyond[1], Math.pow(w, MOUTH.give)), G0 + MOUTH.over]
  // his place on the carpet: not lower, so the picture does not fall with him into the mouth; before the landing he is over it and is held as he is
  const p: V3 = [here[0], here[1], Math.max(here[2], G0 + 0.5)]
  const fov = mix(MOUTH.fov[0], MOUTH.fov[1], Math.min(1, Math.max(0, (n - land) / MOUTH.wide)))
  return { eye, at: aim(eye, p, MOUTH.sx, mix(MOUTH.sy[0], MOUTH.sy[1], w), fov), fov, sharp: here, open: 0 }
}
// HQ's front and its height, as the layout has them
// slingOut (rulings T127 y 9, bb): HE NEVER GOES IN. The revolving door bats him back and he runs down the carpet into the drain, the tower behind
// him. To hqStrike the ride is as it lies; its keys after the strike (the windows, the roof, the landing) are for a ball that is no longer there and
// stand on the strike's numbers. From the strike the lens goes in one move, over the door's turn, to a place low over the carpet down the table
// from him, and is there `past` frames after doorSling; from there it looks back up the carpet at him with the tower over him and gives way before
// him: it stands `off` balls down the table from his place on doorSling and on the view's last frame, `over` balls over the carpet.
// WHILE THE DOOR TURNS HIM the look lies on the middle of his round, not on him: he goes round in the picture and the lens does not swing with
// him. From `take[0]` frames before doorSling to `take[1]` after it the look goes over from that middle to him.
// THE CARPET RUN IS SEEN FROM THREE QUARTERS (T127 ak 1): the lens stands `side` balls to the right of the carpet's line, so he does not come
// straight at it: he CROSSES the picture, from `sx[0]` of its width on doorSling to `sx[1]` on the view's last frame, the tower behind him.
export const SLING = { past: 3, over: 1.6, side: 3, off: [3.4, 2.4] as [number, number], fov: [44, 50] as [number, number], sx: [0.66, 0.34] as [number, number], sy: [0.5, 0.64] as [number, number], give: 1, take: [1, 2] as [number, number], soft: 0, sink: 0.3 }
// THE BACKHAND's numbers (read only on a take that has doorFling and doorCatch between the strike and the sling): the lens is at its place before
// the door `by` frames after doorFling; that place, in balls from his place on the strike (to the table's right, down the table); where the middle
// of his way is held across the picture; the lens is at the carpet's place `past` frames after doorSling and its look on him `take` frames after
// it; `soft`: the look goes over eased.
export const BACK = { by: 2, off: [1.6, 4.4] as [number, number], sx: 0.5, past: 5, take: 4, soft: 1 }
// boutHeld (T129 f): THE BOUT AT THE DOOR, round after round. On a take that has doorCatch.2 before the sling the backhand's lens is a single low lens that does
// not move while the rounds are played, so the eye learns his loop and sees it get faster: it stands on the table's middle line, `back` balls
// down the table from the Corporate's gate and `over` balls over the carpet, and looks up the table at the revolving door, held in the picture's
// middle across and `sy` of its height down. Its glass is the narrowest that keeps the far post of BOTH Corporate slingshots in the picture with
// `room` balls to spare: the door, both slingshots and he are in it on every frame. The lens comes there from the flight's place between
// hqStrike's stand and `by` frames after doorFling, evenly (`soft` of an eased pace), `pre` of the way being gone over the `ahead` frames before
// hqStrike, so that next to nothing of the way is left to go while the door flings him (T130 h); from then to doorSling it is still.
// From the sling his run is toward the lens (T127 ba 5): the lens keeps its bearing and backs off ahead of him, `give` balls (across, down the
// table, up) by the view's last frame, so that he grows and is never over `most` of the height (the glass widens rather than let him be larger),
// and its look goes over from the door to him in `take` frames, he held `to` of the picture's width and height; into the drain's mouth the look
// goes down with him by `sink` of his fall, so he drops in the picture.
export const BOUT = { back: 2.2, over: 2.6, room: 0.25, sy: 0.6, soft: 0.3, pre: 0.9, ahead: 16, by: 7, give: [1.5, 2.4, 0] as V3, most: 0.42, take: 10, to: [0.36, 0.46] as [number, number], sink: 0.1 }
const boutPlace = (z: number, over = BOUT.over): { eye: V3; look: V3; fov: number } => {
  const gate = table.holds.find((h) => h.id === 'corporate.gate')!, door = table.holds.find((h) => h.id === 'corporate.revolving')!
  const left = table.slings.find((q) => q.id === 'corporate.sling.left')!, right = table.slings.find((q) => q.id === 'corporate.sling.right')!
  const x = (left.a[0] + right.a[0]) / 2, y = gate.c[1] + BOUT.back
  const half = Math.abs(right.a[0] - left.a[0]) / 2 + BOUT.room, deep = y - Math.min(left.a[1], right.a[1])
  return { eye: [x, y, G0 + over], look: [x, door.c[1], z], fov: (2 * Math.atan(((half / deep) * 9) / 16) * 180) / Math.PI }
}
// THE SAVE (saveWide; T129 n; a take that has doorHurl.1 after the bout's catches): the door throws him at the drain and the right Corporate
// flipper bats him back. The bout's lens keeps its place over the table: its glass opens wider ONE TIME, its look turns and it comes down to the save's height, from `lead` frames before doorHurl.1 to saveBat.1
// (`take` frames after doorHurl.1 where the take has no saveBat.1; `soft` of an eased pace), to the narrowest glass that holds, with `room` of the
// picture to spare at each edge, the revolving door (its side a ball out for him, and `tall` balls of its height), the right Corporate flipper to
// `cap` balls beyond its pivot, and the drain's mouth (the Corporate's gate, on the floor). From saveBat.1 to the take's last doorHurl it is
// still: both bats and both catches are seen by one picture that does not change. From the last throw he comes at the lens and the lens gives
// way before him as on the bout's way out (BOUT.give, most, take, to, sink), its clock not running while he stands.
// (`over`: the save's own height of the lens over the floor. The bout's lens stands high enough for both slingshots to be told from the carpet
//  (T130 ak 3 b); the save needs the door and the flipper large, so the lens comes down to this height while the glass opens, and not after)
export const SAVE = { lead: 2, take: 4, soft: 0.5, room: 0.03, tall: 2, cap: 0.5, most: 80, over: 1.2 }
// fallSeen (T130 ak 3 d; read only while saveWide is on): THE DROP INTO THE DRAIN IS SEEN AS A FALL. From the last throw the lens gives way `give`
// balls (across, down the table, up) by the view's last frame: it rises as it backs off (the rise's pace by `pow`: 1 even, over 1 more of it
// early, while he is far and the turn it costs is small), so the carpet runs down the picture to the drain's mouth and the mouth's chute lies
// open under the lens. He is held `across` of the picture's width and goes evenly from the bout's height in it down to `low` of the picture's
// height as he rolls, so his pace in the picture does not die as the lens backs off before him; the look follows `sink` of his drop under the
// carpet and no more, so he drops in the picture by his own fall, into the chute. He is never over `most` of the height.
export const DROP = { give: [1.5, 3.2, 2.4] as V3, pow: 1.15, across: 0.42, low: 0.66, sink: 0, most: 0.36 }
// endHeld (T131 af, T131 br; read only while saveWide is on; a take that has flipperThud and globeKnock after its last doorHurl): THE END IS ONE
// PICTURE THAT STANDS. From the last throw the lens goes, in one move done `lead` frames before flipperThud, to a place down the table from the
// drain's mouth (`side` balls to the table's right of the mouth, `back` balls down the table, `over` balls over the carpet) and stands there to the
// pipe: the dead right flipper to `cap` balls beyond its pivot, the right globe lamp to `tall` balls over the carpet and the drain's mouth to
// `deep` balls under it are in the picture with `room` to spare, and he goes through it by his own travel: on to the flipper, up to the lamp, down
// the carpet into the mouth. The glass is the one that makes him `size` of the height where he is farthest, at the lamp; nearer he is larger.
export const END = { side: 1.4, back: 5.2, over: 2.6, size: 0.2, room: 0.04, cap: 0.5, tall: 1.6, deep: 1, lead: 0, sink: 1.6 }
const endPlace = (take: Take, knock: number): { eye: V3; mid: V3; sx: number; sy: number; fov: number } => {
  const gate = table.holds.find((h) => h.id === 'corporate.gate')!, flip = table.flippers.find((f) => f.id === 'corporate.flipper.right')!
  const lamp = table.posts.find((q) => q.id === 'corporate.globe.right')!
  const eye: V3 = [gate.c[0] + END.side, gate.c[1] + END.back, G0 + END.over], far = ball(take, knock)
  const fov = fovFor(gapOf(eye, far), END.size)
  const held: V3[] = [[flip.pivot[0] + END.cap, flip.pivot[1], G0], [flip.pivot[0], flip.pivot[1], G0 + 0.5], [gate.c[0] - 0.5, gate.c[1], G0 - END.deep], [gate.c[0] + 0.5, gate.c[1], G0], [lamp.c[0], lamp.c[1], G0 + END.tall], [lamp.c[0], lamp.c[1], G0], [far[0], far[1], far[2] + 0.5]]
  const mid: V3 = [(gate.c[0] + flip.pivot[0]) / 2, (lamp.c[1] + gate.c[1]) / 2, G0 + 0.5]
  let sx = 0.5, sy = 0.5
  for (let round = 0; round < 4; round++) {
    const q = held.map((h) => seen({ eye, at: aim(eye, mid, sx, sy, fov), fov }, h))
    sx += 0.5 - (Math.min(...q.map((h) => h.x)) + Math.max(...q.map((h) => h.x))) / 2
    sy += 0.5 - (Math.min(...q.map((h) => h.y)) + Math.max(...q.map((h) => h.y))) / 2
  }
  return { eye, mid, sx, sy, fov }
}
// towerHeld (T131 dc; read only while saveWide is on; a take that has windowFirst and windowsRoof): THE TOWER IS HELD WHILE ITS WINDOWS CLIMB. The
// lens stays where it is and keeps its glass; only its look rises, over `lead` frames to windowFirst, until HQ's top (`crown` balls over its box)
// stands `room` of the height under the picture's upper edge, and it comes down again over `fall` frames from windowsRoof (slowly enough that no
// picture turns more than the 4 degrees of T82 from the one before). The rise stops short where his glass would come nearer than `foot` of the height to the lower edge: he is never given up
// for the tower. Nothing of him is changed, and his size in the picture is the same, the lens and the glass being the same.
export const TOWER = { lead: 6, fall: 8, room: 0.03, crown: 0.2, foot: 0.03 }
// thudStill (T131 fi; read only while endHeld is on): THE LENS STANDS STILL ON THE THUD. With endHeld and towerHeld together the look is still
// coming down from the tower on flipperThud and after it, and the landing smears. With this word the lens's move to the end's place is done
// `still` frames before flipperThud, and the look's fall from the tower is done `down` frames before it (it begins `fall` frames sooner than
// that, so the tower's top leaves the picture that much earlier): on the blow's frame and after it nothing of the lens moves.
export const THUD = { still: 1, down: 5 }
const towerLift = (take: Take, n: number, eye: V3, look: V3, sx: number, sy: number, fov: number, here: V3): number => {
  if (!LAYS.towerHeld) return sy
  const first = asked(take, 'windowFirst'), roof = asked(take, LATE_NAMES.roof)
  if (!Number.isFinite(first) || !Number.isFinite(roof) || roof <= first) return sy
  const thud = asked(take, 'flipperThud')
  const done = LAYS.thudStill && LAYS.endHeld && Number.isFinite(thud) && thud > roof ? Math.min(roof + TOWER.fall, thud - THUD.down) : roof + TOWER.fall
  const w = smooth(share(n, first - TOWER.lead, first)) * (1 - smooth(share(n, done - TOWER.fall, done)))
  if (w <= 0) return sy
  const top: V3 = [HQ.mid[0], HQ.mid[1], HQ.mid[2] + HQ.tall / 2 + TOWER.crown]
  let d = 0
  for (let round = 0; round < 4; round++) {
    const v = { eye, at: aim(eye, look, sx, sy + d, fov), fov }, r = seen(v, top), he = seen(v, here)
    d = Math.max(0, d + Math.min(TOWER.room - r.y, 1 - TOWER.foot - (he.y + he.ball / 2)))
  }
  return sy + d * w
}
const savePlace = (b: { eye: V3; look: V3; fov: number }): { mid: V3; sx: number; sy: number; fov: number } => {
  const gate = table.holds.find((h) => h.id === 'corporate.gate')!, door = table.holds.find((h) => h.id === 'corporate.revolving')!
  const flip = table.flippers.find((f) => f.id === 'corporate.flipper.right')!
  const held: V3[] = [[door.c[0] - door.r - 1, door.c[1], G0 + 0.5], [door.c[0], door.c[1], G0 + SAVE.tall], [flip.pivot[0] + SAVE.cap, flip.pivot[1], G0], [flip.pivot[0], flip.pivot[1], G0 + 0.5], [gate.c[0], gate.c[1], G0]]
  const mid: V3 = [(door.c[0] + flip.pivot[0]) / 2, (door.c[1] + gate.c[1]) / 2, G0 + 0.5]
  let sx = 0.5, sy = 0.5, fov = b.fov
  for (; fov < SAVE.most; fov += 0.25) {
    // the held places' box is put in the picture's middle (three rounds), then asked whether it is in with room
    let fits = false
    sx = 0.5
    sy = 0.5
    for (let round = 0; round < 4; round++) {
      const q = held.map((h) => seen({ eye: b.eye, at: aim(b.eye, mid, sx, sy, fov), fov }, h))
      const x0 = Math.min(...q.map((h) => h.x)), x1 = Math.max(...q.map((h) => h.x)), y0 = Math.min(...q.map((h) => h.y)), y1 = Math.max(...q.map((h) => h.y))
      fits = x0 >= SAVE.room && x1 <= 1 - SAVE.room && y0 >= SAVE.room && y1 <= 1 - SAVE.room
      if (fits || round === 3) break
      sx += 0.5 - (x0 + x1) / 2
      sy += 0.5 - (y0 + y1) / 2
    }
    if (fits) break
  }
  return { mid, sx, sy, fov }
}
// THE DOOR'S STANDING PICTURES (T131 fa; for the lay after; nothing of a take is read here): three places reckoned from the table alone, each
// a lens that stands and a glass that does not change. THE END: on the table's middle line, `back` balls down the table from the drain's mouth
// and `over` balls over the carpet, looking up the table: the golden doors to their top, the door, both flippers from pivot to tip and the mouth
// are in the picture, the mouth `foot` of the height down it (`low`: the same place tried lower, T131 ge, so that more of the tower's floors stand in it). A ROOM (the left or the right): `side` balls to that side of the middle line, `back` balls down the table from the mouth,
// `over` balls over the carpet: the door, that side's slingshot, flipper and the room's own model (the boardroom with its plates, or the beach)
// are in the picture. The glass of each is the one that makes him `size` of the picture's height where he is farthest from the lens in it (at the
// golden doors; in the room's model); nearer he is larger. The look is set so that what is held lies in the middle of the picture.
export const PLACES = { size: 0.2, tall: 1.25, kick: 0.48, edge: 0.02, end: { back: 10.7, over: 4.2, low: 3.2, foot: 0.95 }, room: { side: 1.6, back: 5.2, over: 3.2 } }
const STOOD = { rounds: 24 }
const stoodPicture = (eye: V3, held: V3[], far: V3, first: V3[] = [], foot = 0, whole: V3[] = []): View => {
  let fov = fovFor(gapOf(eye, far), PLACES.size)
  let mid: V3 = [0, 0, 0]
  for (const h of held) mid = add(mid, mul(h, 1 / held.length))
  let sx = 0.5, sy = 0.5
  // (`whole`: middles of his glass that must lie whole in the picture, `edge` clear of each side and of top and foot: the glass opens by the
  //  least that holds them across and top to foot, and the look goes over by the least that clears them where they lie once it has opened;
  //  with none given nothing here is read)
  const clear = (): void => {
    if (!whole.length) return
    const q = whole.map((h) => seen({ eye, at: aim(eye, mid, sx, sy, fov), fov }, h))
    const lo = Math.min(...q.map((h) => h.x - (h.ball * 9) / 32)), hi = Math.max(...q.map((h) => h.x + (h.ball * 9) / 32))
    const top = Math.min(...q.map((h) => h.y - h.ball / 2)), low = Math.max(...q.map((h) => h.y + h.ball / 2))
    const wider = Math.max(1, (hi - lo) / (1 - 2 * PLACES.edge), (low - top) / (1 - 2 * PLACES.edge))
    if (wider > 1) fov = (Math.atan(wider * Math.tan((fov * Math.PI) / 360)) * 360) / Math.PI
    const then = (v: number): number => 0.5 + (v - 0.5) / wider
    sx += Math.max(0, PLACES.edge - then(lo)) - Math.max(0, then(hi) - (1 - PLACES.edge))
    sy += Math.max(0, PLACES.edge - then(top)) - Math.max(0, then(low) - (1 - PLACES.edge))
  }
  for (let round = 0; round < 6; round++) {
    const q = held.map((h) => seen({ eye, at: aim(eye, mid, sx, sy, fov), fov }, h))
    sx += 0.5 - (Math.min(...q.map((h) => h.x)) + Math.max(...q.map((h) => h.x))) / 2
    // (with `foot` the lowest thing held lies that far down the picture, and all the room left is over the highest: the tower's floors)
    sy += foot > 0 ? foot - Math.max(...q.map((h) => h.y)) : 0.5 - (Math.min(...q.map((h) => h.y)) + Math.max(...q.map((h) => h.y))) / 2
    // Where the held width is more than the picture's, `first` (where he surely rides) stays inside by `edge`, and the far side gives.
    const w = first.map((h) => seen({ eye, at: aim(eye, mid, sx, sy, fov), fov }, h).x)
    if (w.length) sx += Math.max(0, PLACES.edge - Math.min(...w)) - Math.max(0, Math.max(...w) - (1 - PLACES.edge))
    clear()
  }
  // (his road has the last word: after the held things are laid, the fit to his road alone is run again until it stands)
  for (let round = 0; round < STOOD.rounds; round++) clear()
  return { eye, at: aim(eye, mid, sx, sy, fov), fov, sharp: far, open: 0 }
}
const doorHeld = (): V3[] => {
  const door = table.holds.find((h) => h.id === 'corporate.revolving')!
  // His glass rides at the door's reach: half a ball more on each side.
  return [[door.c[0] - door.r - 0.5, door.c[1], G0], [door.c[0] + door.r + 0.5, door.c[1], G0], [door.c[0], door.c[1], G0 + PLACES.tall]]
}
const boxHeld = (id: string): V3[] => {
  const m = table.models.find((q) => q.id === id)!, [x, y, w, d] = m.box
  return [[x, y, G0 + m.h], [x + w, y, G0 + m.h], [x, y + d, G0], [x + w, y + d, G0]]
}
export const endStands = (over: number = PLACES.end.over): View => {
  const gate = table.holds.find((h) => h.id === 'corporate.gate')!, gap = table.openings.find((q) => q.id === 'corporate.exit')!
  const eye: V3 = [MID, gate.c[1] + PLACES.end.back, G0 + over]
  const held: V3[] = [...doorHeld(), DOORS_TOP, [DOORWAY[0] - DOORS.w / 2, DOORWAY[1], G0], [DOORWAY[0] + DOORS.w / 2, DOORWAY[1], G0], [gap.a[0], gap.a[1], G0], [gap.b[0], gap.b[1], G0]]
  for (const f of table.flippers) if (f.id.startsWith('corporate.')) held.push([f.pivot[0], f.pivot[1], G0])
  return stoodPicture(eye, held, [DOORWAY[0], DOORWAY[1] + PLACES.kick, G0 + 0.5], [], PLACES.end.foot)
}
// boutStands (a take that has doorCatch after hqStrike): THE DOOR'S WHOLE BOUT IS ONE STANDING PICTURE FROM THE END'S PLACE. The lens
// stands at the end's place and does not move, turn or change its glass from the bout's first frame to the cut into the pipe. Its glass is the
// end's own, opened by the least that holds him whole, `edge` clear of each side and of top and foot, on every frame from the bout's first to
// the first shown frame after the drain's name, on which he is seen entering it (the things
// he strikes at the sides: a plate of the boardroom, the beach's pane), and its look goes over by the least that clears him. A sum over the
// take's frames of that stretch; no memory, and the same picture on every frame of it.
export const boutPicture = (take: Take, from: number, to: number): View => {
  const gate = table.holds.find((h) => h.id === 'corporate.gate')!, gap = table.openings.find((q) => q.id === 'corporate.exit')!
  const eye: V3 = [MID, gate.c[1] + PLACES.end.back, G0 + PLACES.end.over]
  const held: V3[] = [...doorHeld(), DOORS_TOP, [DOORWAY[0] - DOORS.w / 2, DOORWAY[1], G0], [DOORWAY[0] + DOORS.w / 2, DOORWAY[1], G0], [gap.a[0], gap.a[1], G0], [gap.b[0], gap.b[1], G0]]
  for (const f of table.flippers) if (f.id.startsWith('corporate.')) held.push([f.pivot[0], f.pivot[1], G0])
  const whole: V3[] = []
  for (let m = from; m <= to; m++) whole.push(ball(take, m))
  return stoodPicture(eye, held, [DOORWAY[0], DOORWAY[1] + PLACES.kick, G0 + 0.5], [], PLACES.end.foot, whole)
}
export const roomStands = (side: 1 | -1): View => {
  const gate = table.holds.find((h) => h.id === 'corporate.gate')!, gap = table.openings.find((q) => q.id === 'corporate.flipper.gap')!
  const name = side > 0 ? 'right' : 'left', model = side > 0 ? 'corporate.beach' : 'corporate.boardroom'
  const eye: V3 = [MID + side * PLACES.room.side, gate.c[1] + PLACES.room.back, G0 + PLACES.room.over]
  const sling = table.slings.find((q) => q.id === `corporate.sling.${name}`)!, flip = table.flippers.find((f) => f.id === `corporate.flipper.${name}`)!
  const tip = side > 0 ? gap.b : gap.a, m = table.models.find((q) => q.id === model)!
  const held: V3[] = [...doorHeld(), ...boxHeld(model), [sling.a[0], sling.a[1], G0], [sling.b[0], sling.b[1], G0], [sling.c[0], sling.c[1], G0], [flip.pivot[0], flip.pivot[1], G0], [tip[0], tip[1], G0]]
  return stoodPicture(eye, held, [m.box[0] + m.box[2] / 2, m.box[1] + m.box[3] / 2, G0 + 0.5], doorHeld())
}
const boutOn = (take: Take, caught: number, sling: number): boolean => {
  const second = asked(take, 'doorCatch.2')
  return LAYS.boutHeld && Number.isFinite(second) && second > caught && second < sling
}
const slingView = (take: Take, n: number, here: V3, strike: number, sling: number, end: number): View => {
  const w = share(n, sling, end)
  const carpet: V3 = [MID + SLING.side, mix(ball(take, sling)[1] + SLING.off[0], ball(take, end)[1] + SLING.off[1], Math.pow(w, SLING.give)), G0 + SLING.over]
  let mid: V3 = [0, 0, 0]
  for (let m = strike; m < sling; m++) mid = add(mid, mul(ball(take, m), 1 / (sling - strike)))
  // into the drain's mouth the look goes down with him by `sink` of his fall: he drops in the picture and is not cut by its lower edge
  const him: V3 = [here[0], here[1], here[2] < G0 + 0.5 ? mix(G0 + 0.5, here[2], SLING.sink) : here[2]]
  const fov = mix(SLING.fov[0], SLING.fov[1], w)
  // THE BACKHAND (T128 e; a take that has doorFling and doorCatch between the strike and the sling): the door flings him to the slingshot, the
  // slingshot bats him back, the door takes him again and slings him out. BOTH BLOWS AND THE SLINGSHOT ARE HELD IN ONE PICTURE: the lens stands
  // before the door (BACK.off), low, and looks at the middle of his way, held BACK.sx across the picture; he goes across the picture to the
  // slingshot and back by his own travel. From the frame the door takes him again the lens goes over to the carpet's place and its look to him.
  const fling = asked(take, 'doorFling'), caught = asked(take, 'doorCatch')
  if (Number.isFinite(fling) && Number.isFinite(caught) && strike < fling && fling < caught && caught < sling) {
    // THE BOUT (boutHeld; a take that has doorCatch.2 before the sling): the lens is the bout's, still to the sling; from the sling it gives way
    // before him down the table and its look goes over from the door to him.
    if (boutOn(take, caught, sling)) {
      // (tryEnd, tryRoom: trials only, for single frames of a take that was not flown for them: the whole of the door's act is seen from the
      //  end's standing place, or from the right room's, so that what stands before him there can be looked at before the lay after is flown)
      if (LAYS.tryEnd) return { ...endStands(), sharp: here }
      if (LAYS.tryEndLow) return { ...endStands(PLACES.end.low), sharp: here }
      if (LAYS.tryRoom) return { ...roomStands(1), sharp: here }
      const b = boutPlace(ball(take, caught)[2]), g = share(n, sling, end), v = smooth(share(n, sling, sling + BOUT.take))
      // THE SAVE (saveWide): the glass opens wider one time about doorHurl.1 and is still to the last throw; from there the lens gives way before him
      const hurl = asked(take, 'doorHurl.1')
      if (LAYS.saveWide && Number.isFinite(hurl) && hurl > caught && hurl < end) {
        let last = hurl
        for (let k = 2, m = asked(take, `doorHurl.${k}`); Number.isFinite(m) && m > last && m < end; m = asked(take, `doorHurl.${++k}`)) last = m
        const bat = asked(take, 'saveBat.1'), low = boutPlace(ball(take, caught)[2], Math.min(BOUT.over, SAVE.over)), s = savePlace(low)
        const u0 = share(n, hurl - SAVE.lead, Number.isFinite(bat) && bat > hurl ? bat : hurl + SAVE.take), u = mix(u0, smooth(u0), SAVE.soft)
        // (endHeld: from the last throw the lens goes to the end's place and stands there; nothing of it follows him)
        const thud = asked(take, 'flipperThud'), knock = asked(take, 'globeKnock')
        if (LAYS.endHeld && n > last && Number.isFinite(thud) && Number.isFinite(knock) && thud > last && knock > thud && knock < end) {
          const e = endPlace(take, knock), k = smooth(share(n, last, thud - (LAYS.thudStill ? THUD.still : END.lead)))
          const eye = mix3(mix3(b.eye, low.eye, u), e.eye, k), fov = mix(mix(b.fov, s.fov, u), e.fov, k)
          // (into the mouth the look dips by `sink` balls for each ball he has dropped under the carpet, so he is not cut by the lower edge as he goes in)
          const look = mix3(mix3(b.look, s.mid, u), e.mid, k), dip = END.sink * Math.max(0, G0 + 0.5 - here[2])
          const to: V3 = [look[0], look[1], look[2] - dip], ex = mix(mix(0.5, s.sx, u), e.sx, k)
          return { eye, at: aim(eye, to, ex, towerLift(take, n, eye, to, ex, mix(mix(BOUT.sy, s.sy, u), e.sy, k), fov, here), fov), fov, sharp: here, open: 0 }
        }
        const run = (m: number): number => m - stoodIn(take, last, Math.max(last, m))
        const w = share(run(n), last, run(end)), t = smooth(share(run(n), last, run(last + BOUT.take)))
        // (fallSeen: as it gives way the lens also rises, so it looks down the carpet into the drain's mouth; he goes down the picture as he
        //  rolls to the mouth, and the look stays on the carpet's level when he drops, so the whole of his fall is seen as a fall)
        const fall = LAYS.fallSeen, give = fall ? DROP.give : BOUT.give, down = fall ? mix(BOUT.to[1], DROP.low, w) : BOUT.to[1], from = mix3(b.eye, low.eye, u)
        const eye: V3 = [from[0] + give[0] * w, from[1] + give[1] * w, from[2] + give[2] * (fall ? 1 - Math.pow(1 - w, DROP.pow) : w)]
        const he: V3 = [here[0], here[1], here[2] < G0 + 0.5 ? mix(G0 + 0.5, here[2], fall ? DROP.sink : BOUT.sink) : here[2]]
        const fov = mix(b.fov, Math.max(s.fov, fovFor(gapOf(eye, here), fall ? DROP.most : BOUT.most)), u)
        const p = mix3(mix3(b.look, s.mid, u), he, t)
        const px = mix(mix(0.5, s.sx, u), fall ? DROP.across : BOUT.to[0], t)
        return { eye, at: aim(eye, p, px, towerLift(take, n, eye, p, px, mix(mix(BOUT.sy, s.sy, u), down, t), fov, here), fov), fov, sharp: here, open: 0 }
      }
      const eye: V3 = [b.eye[0] + BOUT.give[0] * g, b.eye[1] + BOUT.give[1] * g, b.eye[2] + BOUT.give[2] * g]
      const glass = Math.max(b.fov, fovFor(gapOf(eye, here), BOUT.most))
      const he: V3 = [here[0], here[1], here[2] < G0 + 0.5 ? mix(G0 + 0.5, here[2], BOUT.sink) : here[2]]
      return { eye, at: aim(eye, mix3(b.look, he, v), mix(0.5, BOUT.to[0], v), mix(BOUT.sy, BOUT.to[1], v), glass), fov: glass, sharp: here, open: 0 }
    }
    const from = ball(take, strike), before: V3 = [from[0] + BACK.off[0], from[1] + BACK.off[1], G0 + SLING.over]
    // (neither clock runs on a frame on which he stands: the picture holds whole through the second blow's stand)
    const run = (m: number): number => m - stoodIn(take, caught, Math.max(caught, m))
    const u = smooth(share(run(n), caught, run(sling + BACK.past))), v = share(run(n), caught, run(sling + BACK.take))
    const eye = mix3(before, carpet, u), p = mix3(mid, him, mix(v, smooth(v), BACK.soft))
    return { eye, at: aim(eye, p, mix(BACK.sx, mix(SLING.sx[0], SLING.sx[1], w), u), mix(SLING.sy[0], SLING.sy[1], w), fov), fov, sharp: here, open: 0 }
  }
  const v = share(n, sling - SLING.take[0], sling + SLING.take[1])
  const p = mix3(mid, him, mix(v, smooth(v), SLING.soft))
  return { eye: carpet, at: aim(carpet, p, mix(SLING.sx[0], SLING.sx[1], w), mix(SLING.sy[0], SLING.sy[1], w), fov), fov, sharp: here, open: 0 }
}
const HQ_MODEL = table.models.find((m) => m.id === 'corporate.hq')!
const HQ_FRONT = HQ_MODEL.box[1] + HQ_MODEL.box[3], HQ_TALL = HQ_MODEL.h
export const roofAt = (take: Take): number => named(take, LATE_NAMES.roof, at(take, 'jackpot'), at(take, 'tube') - 1, 0.6)
const winRideAt = (take: Take, n: number): View => winRideRaw(take, n)
const winRideRaw = (take: Take, n: number): View => {
  const W = WIN
  const a = at(take, 'flight'), end = at(take, 'tube') - 1
  const strike = Math.min(end, Math.max(a, at(take, 'hqStrike'))), first = Math.min(end, Math.max(strike, at(take, 'jackpot')))
  const ramp = named(take, LATE_NAMES.ramp, a, strike, 0.3), top = named(take, LATE_NAMES.top, Math.min(strike, ramp + W.after), strike, 0.55)
  const roof = Math.max(first, roofAt(take)), land = named(take, LATE_NAMES.land, roof, end, 0.45)
  const on = named(take, LATE_NAMES.on, a, ramp, 0.75)
  const past = named(take, LATE_NAMES.past, first, roof, 0.36)
  const keys = [a, on, ramp, Math.min(top, ramp + W.after), top, strike, first, past, roof, land, end]
  const click = at(take, 'click3')
  // from s05 to rampOn the ride stands as on rampOn: the long glass low behind him, his road and the ramp ahead (T103 j viii). The first number of each
  // row of WIN is not read: over the border the picture is the view over his shoulder's, and the ride grows out of it.
  const old = (name: 'round' | 'up' | 'far' | 'fov' | 'sx' | 'sy', m: number): number =>
    keyed(m, keys, [W[name][1]!, ...W[name].slice(1)].map((v, i, all) => (LAYS.slingOut && i > 5 ? all[5]! : v)))
  const six = named(take, PASS.six, first, roof, 0.9)
  const k = (name: 'round' | 'up' | 'far' | 'fov' | 'sx' | 'sy'): number => {
    let v = old(name, n)
    if (LAYS.arcTravels && n > ramp && n < top + 1) {
      const u = (n - ramp) / (top + 1 - ramp)
      if (name === 'sy') v = mix(old('sy', ramp), old('sy', top + 1), (1 - ARC.kick) * ((1 + ARC.slow) * u - ARC.slow * u * u) + ARC.kick * (1 - Math.pow(1 - u, ARC.pow)))
      if (name === 'sx') v += ARC.across * hump(u, 0.5)
      if (name === 'fov') v += ARC.wide * hump(u / ARC.wideTo, 0.4)
      if (name === 'up') v += ARC.lift * hump(u, ARC.liftAt)
    }
    if (LAYS.throwLow && n > ramp - THROW.lead && n < top + THROW.past) {
      const w = shelf((n - ramp + THROW.lead) / (top + THROW.past - ramp + THROW.lead), THROW.into, THROW.out)
      if (name === 'round') v += THROW.round * w
      if (name === 'far') v *= mix(1, THROW.near, w)
      if (name === 'up') v += THROW.low * w
    }
    if (LAYS.throwLow && (name === 'sx' || name === 'sy') && n > ramp - THROW.lead && n < strike) {
      const i = name === 'sx' ? 0 : 1, u = (n - ramp) / (top + 1 - ramp)
      if (n <= ramp) v += THROW.from[i] * smooth((n - ramp + THROW.lead) / THROW.lead)
      else if (n <= top + 1) v += mix(THROW.from[i], THROW.to[i], u)
      else v += THROW.to[i] * (1 - (n - top - 1) / (strike - top - 1))
    }
    if (LAYS.towerPasses && n > strike && n < six) {
      const u = (n - strike) / (six - strike)
      if (name === 'far') v = mix(v, farFor(mix(PASS.size[0], PASS.size[1], u), old('fov', n)), shelf(u, PASS.into, PASS.out))
      if (name === 'up') v += PASS.over * hump(u, (first - strike) / (six - strike))
      if (name === 'sy' && n > first + 4) v += PASS.low * shelf((n - first - 4) / (six - first - 4), PASS.lowIn, PASS.lowOut)
      if (LAYS.crownMeets) {
        const w = shelf((n - (first - CROWN.lead)) / (six - (first - CROWN.lead)), CROWN.into, CROWN.out)
        if (name === 'up') v = mix(v, CROWN.level, w)
        if (name === 'sy') v += CROWN.low * w
      }
    }
    if (LAYS.towerPasses && name === 'sx') v += joltAt(take, n)
    return v
  }
  const c = evenedIn(take, n, W.even, a, end)
  const fov = k('fov')
  const eye = off(c, k('round'), k('up'), k('far'))
  const ride: View = { eye, at: aim(eye, c, k('sx'), k('sy'), fov), fov, sharp: ball(take, Math.min(end, Math.max(a, n))), open: 0 }
  // no cut and no lurch on the border: over the first `join` frames the ride grows out of the view over his shoulder, which goes on after him
  // it grows out of the view over his shoulder from the frame that view's hold ends on (T103 j vii), not before
  // (catchRuns: there is no view over his shoulder; the ride grows out of view 14 going on after him)
  const grows = LAYS.catchRuns ? catchRun : shoulder
  const grown = LAYS.catchRuns ? catchJoins(take) : Math.max(a, click + SHOULDER.hold), join = LAYS.catchRuns ? CATCH.join : W.join
  if (n <= grown) return grows(take, n)
  if (n < grown + join) return mixView(grows(take, n), ride, smooth((n - grown) / join))
  if (LAYS.slingOut) {
    const sling = Math.min(end, Math.max(strike + 1, row(take, 'doorSling|drainIn|shot5.6|out')))
    const here = ball(take, Math.min(end, Math.max(a, n))), there = Math.min(end, sling + SLING.past)
    // (the bout: `pre` of the way to the bout's lens is gone over the `ahead` frames before hqStrike, so less is left for after its stand)
    if (n <= strike) {
      const c0 = asked(take, 'doorCatch')
      if (!(Number.isFinite(c0) && boutOn(take, c0, sling)) || n <= strike - BOUT.ahead) return ride
      return { ...mixView(ride, slingView(take, n, here, strike, sling, end), BOUT.pre * smooth(share(n, strike - BOUT.ahead, strike))), sharp: here, open: 0 }
    }
    const m = slingView(take, n, here, strike, sling, end)
    // THE BACKHAND (a take that has doorFling; the view is slingView's): the lens is at its place before the door BACK.by frames after doorFling. The
    // move there does not run on a frame on which he stands (the blow's stand): the picture holds whole through it.
    const fling = asked(take, 'doorFling')
    if (Number.isFinite(fling) && fling > strike && fling < sling) {
      const caught = asked(take, 'doorCatch'), bout = Number.isFinite(caught) && boutOn(take, caught, sling)
      const by = Math.min(sling, fling + (bout ? BOUT.by : BACK.by)), still = stoodIn(take, strike, by)
      const u = Math.min(1, Math.max(0, (n - strike - stoodIn(take, strike, n)) / Math.max(1, by - strike - still)))
      return n >= by ? m : { ...mixView(ride, m, bout ? mix(BOUT.pre, 1, mix(u, smooth(u), BOUT.soft)) : smooth(u)), sharp: here, open: 0 }
    }
    return n >= there ? m : { ...mixView(ride, m, smooth((n - strike) / (there - strike))), sharp: here, open: 0 }
  }
  // THE WAY DOWN (T108 e, i; T109 P5): from the landing the lens is at the drain's mouth; it comes there by one move that begins `after` frames after the roof and ends `past` frames after the landing
  const go = Math.min(end - 1, roof + MOUTH.after), there0 = Math.min(end, Math.max(go + 1, land + MOUTH.past))
  if (n <= go) return ride
  const here = ball(take, Math.min(end, Math.max(a, n)))
  if (n >= there0) return mouthView(take, n, here, land, end)
  // THE ROOF TO THE MOUTH (T121 J): the lens goes WITH HIM. What is carried from the roof's frame to the landing is not the lens's place but the lens's
  // place AS SEEN FROM HIM (so his size goes evenly from the roof's to the landing's and never dips under the landing's: no leap back), his place in the
  // picture and the glass. On the landing the lens is the mouth's; `lead` of the pace at which he comes at the mouth's lens after the landing is already
  // in the move's last frames, so the lens does not stop dead on the blow.
  const J = MOUTH.ride
  // THE THROW IS SEEN AGAINST A HOUSE THAT STANDS (T121 K b): from `go` the lens does not go with him: it runs out on its own last step, dying
  // (never at rest), and its look is laid on THE ROOF'S FRONT EDGE, held where that edge stands in the picture on `go`; so the house keeps its
  // place and he travels away from it. That lasts to `stay` frames after the roof's frame.
  const hold = Math.min(there0 - 1, roof + J.stay - 1)
  const r0 = winRideAt(take, go), step0 = sub(r0.eye, winRideAt(take, go - 1).eye)
  const edge: V3 = [MID, HQ_FRONT, G0 + HQ_TALL]
  const pin = seen(r0, edge)
  const held = (m: number): View => {
    const k = m - go
    const e = add(r0.eye, mul(step0, (J.die * (1 - Math.pow(J.die, k))) / (1 - J.die)))
    return { eye: e, at: aim(e, edge, pin.x, pin.y, r0.fov), fov: r0.fov }
  }
  if (n <= hold) return { ...held(n), sharp: here, open: 0 }
  // THEN IT TAKES HIM UP WITHOUT A LEAP: what is carried from the hold's last frame to the landing is the lens's place AS SEEN FROM HIM (one
  // Hermite span, begun at the pace the two have against each other on the hold's last frame), his place in the picture (begun at the pace he
  // has in the held picture) and the glass. On the landing the lens is the mouth's; `lead` of the pace at which he comes at the mouth's lens
  // after the landing is already in the move's last frame: the lens brakes ON the landing's blow (the director's word of 8:41 AM).
  const b0 = ball(take, hold), b1 = ball(take, there0)
  const h0 = held(hold), hm = held(hold - 1)
  const m1 = mouthView(take, there0, b1, land, end), m2 = mouthView(take, there0 + 1, ball(take, there0 + 1), land, end)
  const d0 = sub(h0.eye, b0), d1 = sub(m1.eye, b1)
  const span = there0 - hold, u = (n - hold) / span
  const s0 = mul(sub(sub(h0.eye, hm.eye), sub(b0, ball(take, hold - 1))), span)
  const s1 = mul(sub(sub(m2.eye, ball(take, there0 + 1)), d1), J.lead * span)
  const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u
  const e = add(here, add(add(mul(d0, h00), mul(s0, h10)), add(mul(d1, h01), mul(s1, h11))))
  const f = mix(h0.fov, m1.fov, Math.pow(u, J.glass))
  const was = seen(h0, b0), before = seen(hm, ball(take, hold - 1)), to = seen(m1, b1), next = seen(m2, ball(take, there0 + 1))
  const px = was.x * h00 + (was.x - before.x) * span * J.run * h10 + to.x * h01 + (next.x - to.x) * span * h11
  const py = was.y * h00 + (was.y - before.y) * span * J.run * h10 + to.y * h01 + (next.y - to.y) * span * h11
  return { eye: e, at: aim(e, here, px, py, f), fov: f, sharp: here, open: 0 }
}
// throwEven (T127 br, T82): THE THROW WITHOUT A JERK OF THE LENS, AND HE NEVER SMALL IN IT. From the frame the ride begins on to arcTop the look of
// the ride may turn no more than `most` degrees from one frame to the next. Where the ride would turn further, the look is laid twice: once
// counted forward from the first frame, falling behind the ride and catching it up after; once counted backward from arcTop, which in the film's
// order runs ahead of the ride before the hard turn; the look shown is the middle of the two, so he drifts half as far in the picture and to
// both sides of the turn, and his pace in it dips less. The place of the lens is the ride's own. Both counts begin on named frames on every call,
// so a frame drawn alone has the look it has in a run; a part frame lies between its two whole frames. Over `ease` frames at either end what
// is left of the difference is given up evenly, so the frames outside are untouched. And on the same frames the glass is no wider than shows
// him `least` of the height: it narrows a little rather than let him be smaller.
export const EVEN = { most: 3.9, least: 0.202, ease: 2 }
const between = (p: V3, q: V3): number => (Math.acos(Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))) * 180) / Math.PI
// the look's next step: toward `to` by `most` degrees at most
const toward = (from: V3, to: V3, most: number): V3 => {
  const ang = between(from, to)
  if (ang <= most || ang < 1e-7) return to
  const t = most / ang, rad = (ang * Math.PI) / 180, sin = Math.sin(rad)
  return unit(add(mul(from, Math.sin((1 - t) * rad) / sin), mul(to, Math.sin(t * rad) / sin)))
}
// throwKept (read only while throwEven is on): THE THROW'S TWO COUNTS ARE MADE ONCE FOR A TAKE. They depend on the take, on the words and on the
// two frames they run between, never on the frame asked; so the first asking of a take makes them and every later one reads them, and each
// frame's lens is the number it was, drawn alone or in a run. They are made again when a word changes or the take is another. What is kept is
// the two rows of looks and nothing of any frame asked. With the word off they are made on every asking, as before.
const keptRows = new WeakMap<Take, { words: string; from: number; stop: number; rows: { fore: V3[]; aft: V3[] } }>()
const keptCounts = (take: Take, from: number, stop: number, counted: () => { fore: V3[]; aft: V3[] }): { fore: V3[]; aft: V3[] } => {
  const words = JSON.stringify(LAYS), had = keptRows.get(take)
  if (had && had.words === words && had.from === from && had.stop === stop) return had.rows
  const rows = counted()
  keptRows.set(take, { words, from, stop, rows })
  return rows
}
const evenThrow = (take: Take, n: number): View => {
  const raw = winRideRaw(take, n)
  const a = at(take, 'flight'), strike = Math.max(a, at(take, 'hqStrike'))
  const from = LAYS.catchRuns ? Math.min(a, catchJoins(take)) : a
  const top = asked(take, LATE_NAMES.top), stop = Number.isFinite(top) ? Math.min(strike, Math.max(a, top)) : strike
  if (!(n > from && n < stop)) return raw
  const way = (v: View): V3 => unit(sub(v.at, v.eye))
  const counted = (): { fore: V3[]; aft: V3[] } => {
    const ways: V3[] = []
    for (let m = from; m <= stop; m++) ways.push(way(winRideRaw(take, m)))
    const fore: V3[] = [ways[0]!], aft: V3[] = []
    for (let i = 1; i < ways.length; i++) fore.push(toward(fore[i - 1]!, ways[i]!, EVEN.most))
    aft[ways.length - 1] = ways[ways.length - 1]!
    for (let i = ways.length - 2; i >= 0; i--) aft[i] = toward(aft[i + 1]!, ways[i]!, EVEN.most)
    return { fore, aft }
  }
  // (throwKept: the two counts are the same on every frame of a take, so they are made once for it and read after)
  const { fore, aft } = LAYS.throwKept ? keptCounts(take, from, stop, counted) : counted()
  const mid = (i: number): V3 => unit(mix3(fore[i]!, aft[i]!, 0.5))
  const whole = Math.floor(n), i = whole - from
  let look = n > whole ? unit(mix3(mid(i), mid(i + 1), n - whole)) : mid(i)
  look = unit(mix3(way(raw), look, smooth(share(n, from, from + EVEN.ease)) * (1 - smooth(share(n, stop - EVEN.ease, stop)))))
  const seenAt = add(raw.eye, mul(look, gapOf(raw.at, raw.eye)))
  const size = seen({ ...raw, at: seenAt }, ball(take, n)).ball
  const fov = size < EVEN.least ? (2 * Math.atan((Math.tan((raw.fov * Math.PI) / 360) * size) / EVEN.least) * 180) / Math.PI : raw.fov
  return { ...raw, at: seenAt, fov }
}
// THE STANDING PICTURE'S GLASS AND ITS SINK INTO THE DRAIN (read only with boutStands): `glass`: the standing picture's glass, in degrees: wide
// enough that the tower's second row of glass and the boardroom's five drop plates lie whole in it. `sink`: how far the lens goes straight down,
// in balls, so that he is whole as he falls into the drain; `soft`: the frames over which its speed rises evenly from nothing; after them the
// speed is even. `after`: the take's name for the blow it follows (the gold strike): the lens is unmoved on that frame, moves from the frame
// after it and is at its depth on the last frame the picture holds him on, where it stands. A take without that name after the bout's first
// frame gets no sink.
export const BOUT_STANDS = { glass: 20.8, sink: 0.951, soft: 4, after: 'goldStrike' }
export const boutSink = (take: Take, n: number): number => {
  const gold = asked(take, BOUT_STANDS.after), last = boutLast(take)
  if (!Number.isFinite(gold) || !(gold >= boutFrom(take)) || !(last > gold) || n <= gold) return 0
  const all = last - gold, u = Math.min(all, n - gold), soft = Math.min(BOUT_STANDS.soft, all)
  const speed = BOUT_STANDS.sink / (all - soft / 2)
  return u < soft ? (speed * u * u) / (2 * soft) : speed * (u - soft / 2)
}
export const winRide = (take: Take, n: number): View => {
  // (boutStands: from the bout's first frame the picture is the standing one, the same on every frame; the ride before it is not touched)
  const from = LAYS.boutStands ? boutFrom(take) : NaN
  if (Number.isFinite(from) && n >= from) {
    const to = boutTo(take)
    // (jarStands: on the jar's own frames the picture is the jar's standing one; before and after them the bout's picture is what it was)
    const jar = LAYS.jarStands || LAYS.jarFromPane ? jarFrames(take) : null
    if (jar && n >= jar.from && n < jar.to) return { ...jarPicture(), sharp: ball(take, n), open: 0 }
    // (nearStandOne, nearStandTwo: on the frames of a near picture that is on, the picture is that standing one; on every other frame the bout's is what it was)
    const wing = LAYS.nearStandOne || LAYS.nearStandTwo ? wingStand(take, n) : null
    if (wing) return { ...wing, sharp: ball(take, n), open: 0 }
    // (the look is the standing picture's when he is held whole to the drain's name; its direction is kept, the glass is `glass`, and from the
    //  frame after the gold strike the lens goes straight down by boutSink, its look parallel)
    const still = boutPicture(take, from, to), down = boutSink(take, n)
    return { eye: [still.eye[0], still.eye[1], still.eye[2] - down], at: [still.at[0], still.at[1], still.at[2] - down], fov: BOUT_STANDS.glass, sharp: ball(take, Math.min(to, n)), open: 0 }
  }
  const ride = LAYS.throwEven ? evenThrow(take, n) : winRideRaw(take, n)
  // (roundLeg: before the ramp and on its foot the ride's lens is turned round him, clear of the trestle's legs; elsewhere it is the ride's own)
  return LAYS.roundLeg ? roundLeg(take, n, ride) : ride
}
// roundLeg (a take that names rampOn and rampThrow, the second `least` frames or more after the first): THE LENS GOES ROUND THE TRESTLE'S LEG.
// He runs through the legs of a trestle of the highway on his way to the ramp and stands behind another on the ramp's foot; the ride's lens,
// behind him and to the table's right, has a leg on its line to him there. Here the ride's lens and the place it looks at are turned together
// about the upright line through his middle, toward the table's left, by so many degrees: he is the same size and at the same place in the
// picture on every frame, and what stands behind him turns. The highway is not touched. `on`: frames counted from rampOn and the degrees on
// each; `thrown`: the same counted from rampThrow; between two rows the degrees go evenly, so a part frame lies between its whole frames;
// before the first row and after the last there is no turn. On the two frames on which he is between the legs no turn of this size clears
// him, and the turn passes through them. A take that lacks either name, or has them closer, gets nothing. With the word off nothing is read.
export const ROUND_LEG = {
  least: 6,
  on: [[-6, 0], [-5, 0.5], [-4, 2.5], [-3, 6], [-2, 9.5], [-1, 8], [0, 5], [1, 2]] as [number, number][],
  thrown: [[-5, 2], [-4, 4], [-3, 7], [-2, 10], [-1, 12.5], [0, 13.5], [1, 14], [2, 13], [3, 10], [4, 7], [5, 5.5], [6, 5], [7, 4.6], [18, 0]] as [number, number][]
}
export const roundLegBy = (take: Take, n: number): number => {
  const on = asked(take, LATE_NAMES.on), thrown = asked(take, LATE_NAMES.ramp)
  if (!(thrown - on >= ROUND_LEG.least)) return 0
  const keys = [...ROUND_LEG.on.map(([d, v]) => [on + d, v] as [number, number]), ...ROUND_LEG.thrown.map(([d, v]) => [thrown + d, v] as [number, number])]
  if (!(n > keys[0]![0] && n < keys[keys.length - 1]![0])) return 0
  for (let i = 0; i + 1 < keys.length; i++) {
    const [a, va] = keys[i]!, [b, vb] = keys[i + 1]!
    if (n <= b) return b > a ? va + ((vb - va) * (n - a)) / (b - a) : vb
  }
  return 0
}
const roundLeg = (take: Take, n: number, v: View): View => {
  const by = roundLegBy(take, n)
  if (by === 0) return v
  const he = ball(take, n), r = (by * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r)
  const round = (q: V3): V3 => [he[0] + c * (q[0] - he[0]) - s * (q[1] - he[1]), he[1] + s * (q[0] - he[0]) + c * (q[1] - he[1]), q[2]]
  return { ...v, eye: round(v.eye), at: round(v.at) }
}
// jarStands (read only while boutStands is on; a take that names jarCorner and after it jarGuide, both inside the bout): THE JAR'S LAP HAS A
// STANDING PICTURE OF ITS OWN. Its lens stands just inside the Corporate tier's top wall, on the beach's side of the middle, and looks down the
// lane he laps, so the ladder's wire is not between the lens and him. It does not move, turn or change its glass. It is cut in on the film
// picture (an even frame of the scene) the corner's blow is shown on and holds through `leave` film pictures after the picture the guide's blow is
// shown on; the next picture is the bout's own again. The place, the look and the glass are laid from the tier's own edge and middle; the
// frames are read off the take's names. A take that lacks either name gets no such picture. With the word off nothing here is read.
export const JAR = { side: 1.7, in: 0.5, over: 2, look: [3.29, 3.42] as [number, number], fov: 49.5, leave: 3 }
const jarFrames = (take: Take): { from: number; to: number } | null => {
  const corner = asked(take, 'jarCorner'), guide = asked(take, 'jarGuide')
  if (!(corner > boutFrom(take) && guide > corner && guide < boutTo(take))) return null
  const to = shownOn(guide) + 2 * JAR.leave + 2
  // jarFromPane (read only while boutStands is on; a take that names jarPane between jarCorner and jarGuide): the jar's standing picture is cut
  // in on the film picture the pane's blow is shown on, not the corner's: the corner's blow and his leaving it stay in the bout's own picture,
  // and the pane's blow, his stand at it and his leaving share the jar's. The picture and its last frame are the same. The word alone lays the
  // picture; a take without the pane's name between the two gets what jarStands gives, or nothing where that is off.
  const pane = LAYS.jarFromPane ? asked(take, 'jarPane') : NaN
  if (pane > corner && pane < guide) return { from: shownOn(pane), to }
  return LAYS.jarStands ? { from: shownOn(corner), to } : null
}
// nearStandOne, nearStandTwo (each read only while boutStands is on; a take that names wingBent, for the first, or wingHangs, for the second,
// inside the bout): THE DOOR'S WING, BENT AND THEN HANGING, IS SEEN FROM NEAR, each blow in a standing picture of its own, each picture under
// the word in its `word` and laid only while that word is on, so either can be had without the other. A lens of these does not move, turn or change its glass. Each row is one
// picture: `blow`, the take's name it is laid for; it is cut in `lead` film pictures (even frames of the scene) before the picture that blow is
// shown on, and holds through `leave` film pictures after it, or, where the take names `back` after the blow and inside the bout, up to the
// picture before the one `back` is shown on, so that `back`'s blow and his leaving it share the bout's own picture. The next picture is the
// bout's own again. The lens stands `side` balls to the table's right of the middle, `down` balls down the table from the tier's top wall and
// `over` balls over its floor; `look` is the place it looks at, counted the same way. The jar's picture goes first on its own frames. A take
// that lacks a row's name gets nothing of that row. With both words off nothing here is read.
export const WING = [
  { blow: 'wingBent', word: 'nearStandOne', lead: 4, leave: 3, back: 'doorFling.4', side: 0, down: 10.75, over: 1.5, look: [-1.3, 5.14, 0.47] as V3, fov: 31.2 },
  { blow: 'wingHangs', word: 'nearStandTwo', lead: 5, leave: 3, back: 'saveBat.1', side: 2, down: 8.25, over: 5, look: [1.46, 6.42, 0.77] as V3, fov: 40.5 }
] as const
export const wingFrames = (take: Take): { from: number; to: number; row: number }[] => {
  const first = boutFrom(take), last = boutTo(take), out: { from: number; to: number; row: number }[] = []
  if (!Number.isFinite(first)) return out
  WING.forEach((w, row) => {
    if (!LAYS[w.word]) return
    const blow = asked(take, w.blow), back = w.back ? asked(take, w.back) : NaN
    if (!(blow > first && blow < last)) return
    const from = shownOn(blow) - 2 * w.lead, to = back > blow && back < last ? shownOn(back) : shownOn(blow) + 2 * w.leave + 2
    if (from > first && to > from && to <= last) out.push({ from, to, row })
  })
  return out
}
const wingStand = (take: Take, n: number): View | null => {
  for (const f of wingFrames(take)) {
    if (!(n >= f.from && n < f.to)) continue
    const w = WING[f.row]!
    return { eye: [MID + w.side, Y0 + w.down, G0 + w.over], at: [MID + w.look[0], Y0 + w.look[1], G0 + w.look[2]], fov: w.fov }
  }
  return null
}
export const jarPicture = (): View => ({ eye: [MID + JAR.side, Y0 + JAR.in, G0 + JAR.over], at: [MID + JAR.look[0], Y0 + JAR.look[1], G0 + 0.5], fov: JAR.fov })
// The frames the standing picture holds him on. FROM: the take's mark for the carpet (shot5.4) where the take has it between the flight and
// hqStrike, so the one cut of the bout falls before the blow and he flies into the picture from the lens's side; a take without the mark is cut
// on the first frame after hqStrike's stand (no cut on a blow's frame nor on its stand). TO: the drain. A take without doorCatch after
// hqStrike has no bout and gets no standing picture.
const boutFrom = (take: Take): number => {
  const a = at(take, 'flight'), end = at(take, 'tube') - 1, strike = Math.min(end, Math.max(a, at(take, 'hqStrike'))), caught = asked(take, 'doorCatch')
  if (!(Number.isFinite(caught) && caught > strike && caught < end)) return NaN
  const mark = asked(take, 'shot5.4')
  if (Number.isFinite(mark) && mark > a && mark < strike) return mark
  let m = strike + 1
  while (m < caught && gapOf(ball(take, m), ball(take, m - 1)) < 1e-9) m++
  return m
}
const boutTo = (take: Take): number => Math.min(at(take, 'tube') - 1, Math.max(boutFrom(take), row(take, 'drainIn|shot5.6|out')))
// The last frame the standing picture holds him WHOLE on: the first even frame after the drain's name where the take names the drain (he is seen
// entering it on the picture the film shows next), never past the frame before the pipe's name; a take without that name ends on boutTo.
const boutLast = (take: Take): number => {
  const to = boutTo(take), drain = asked(take, 'drainIn')
  return Number.isFinite(drain) && drain >= boutFrom(take) ? Math.max(to, Math.min(at(take, 'tube') - 1, 2 * Math.floor(drain / 2) + 2)) : to
}

// VIEW 20, in the outlet pipe (shot 5.6; rulings T24, T27, T62, T80 d): THURSDAY'S LENS, CARRIED. The lens is the old film's own lens of its first
// played picture after the scene (its lean, its glass, its height over the page, square to the page: up the page is up the screen), moved level over the
// page so that he sits on every frame where that picture has him, (472, 312) of 960 by 540. So he is held and the pipe moves: he comes down the screen
// above the bend, takes the bend to the left in view (T80 d), runs left and takes the last bend down the page; and on the frame after the scene's last
// the lens IS Thursday's, with no turn, no change of glass and no change of height to make at the join. What is left at the join is only how far the
// take's last place lies from the place Thursday's page has him: nothing where the take ends there.
// THE SEVEN NUMBERS ARE TYPED (the director's word of 4:56 AM, (ii)): they are pin_pose_2's measure of the old film's own state on that frame; the old
// lens keeps memory inside a file this scene does not open and cannot be asked from here when a frame is drawn. The proof is the measured change at
// the join, not these numbers.
export const PIPE = {
  // Thursday's lens on its first played picture, in balls: its eye, where it looks, its glass
  eye: [3.147, 58.572, 10.684] as V3, at: [3.147, 53.764, 0.089] as V3, fov: 20,
  // his place in that picture
  sx: 472 / 960, sy: 312 / 540,
  // the frames over which the lens comes to rest across the page before the take's last two
  rest: 5
}
const THURSDAY: View = { eye: PIPE.eye, at: PIPE.at, fov: PIPE.fov, open: 0 }
// The place at the height `z` that Thursday's lens shows at his place of the picture. A few rounds of a plain sum; no memory.
export const pipeHome = (z: number): V3 => {
  let p: V3 = [PIPE.at[0], PIPE.at[1], z]
  for (let i = 0; i < 6; i++) {
    const s = seen(THURSDAY, p), sx = seen(THURSDAY, [p[0] + 0.1, p[1], z]), sy = seen(THURSDAY, [p[0], p[1] + 0.1, z])
    // the lens is square to the page: across the page is across the screen, down the page is down the screen
    p = [p[0] + ((PIPE.sx - s.x) / (sx.x - s.x)) * 0.1, p[1] + ((PIPE.sy - s.y) / (sy.y - s.y)) * 0.1, z]
  }
  return p
}
export const CROSS = { carry: 0.57 }
export const tubeRide = (take: Take, n: number): View => {
  const a = at(take, 'tube')
  const b = at(take, 'out') - 1
  // The lens rides on his own place of the frame, not an evened one: he is held and the pipe moves. His place is read inside the shot only (before it
  // he is in HQ, far off).
  const c = ball(take, Math.min(b, Math.max(a, n)))
  const way = sub(c, pipeHome(c[2]))
  // The lens never goes to the left of Thursday's own place across the page: on the last straight, down the page into the outlet, the pipe's rail runs
  // 0.034 of a ball left of Thursday's place for him (the layout's line), and a lens that followed it there would shift the page's left edge on the
  // cut to Thursday's film (MEASURED on drawn frames: 69 pixels across on his row where Thursday has 62). So there the page stands where Thursday has
  // it and he is 4 pixels left of Thursday's place.
  // IT COMES TO REST ACROSS THE PAGE OVER `rest` FRAMES AND NEVER IN ONE (the director, 9:08 AM MT Dec 4: riding with him and then standing stepped his
  // place 6.6 pixels of 1920 in one frame): where the take's last place lies left of Thursday's, the lens gives that much up evenly over the `rest`
  // frames before the take's last two, so he slides to where the last frame has him; the last frame is as it was to the pixel. A take that ends on
  // Thursday's place or right of it is ridden to the end as before.
  const short = Math.min(0, sub(ball(take, b), pipeHome(ball(take, b)[2]))[0])
  const d: V3 = [Math.max(0, way[0] - short * eased(n, b - 1 - PIPE.rest, b - 1)), way[1], way[2]]
  if (LAYS.pipeCrosses && n < b) {
    // pipeCrosses (T127 ak 3, au): HE TRAVELS IN THE PICTURE. Across the page the lens goes only `carry` of his way, so he comes in at the picture's
    // right, whole, and crosses to Thursday's place. Down the page the lens goes ahead of him: from the cut to the pipe's last bend it comes to
    // the place it has on the take's last frame and stands there, and he runs down the picture to Thursday's place. The glass is Thursday's
    // throughout, and the take's last frame is not touched: it is the lens above, to the bit.
    const bend = Math.min(b, Math.max(a + 1, row(take, 'pipeTurn2|out')))
    const last = sub(ball(take, b), pipeHome(ball(take, b)[2]))[1]
    const e: V3 = [d[0] * CROSS.carry, n >= bend ? last : mix(way[1], last, share(n, a, bend)), d[2]]
    return { eye: add(PIPE.eye, e), at: add(PIPE.at, e), fov: PIPE.fov, sharp: c, open: 0 }
  }
  return { eye: add(PIPE.eye, d), at: add(PIPE.at, d), fov: PIPE.fov, sharp: c, open: 0 }
}

// THE SHOTS of sequences 4 and 5: each view, the name it begins on and the name it ends on (the next one's beginning).
// THE WIRE RIDE AND THE COIL ARE CUT (rulings T87, T91 A 5): there is no cut from houseKick to signHit, and the first cut after click 1 is shot4.4.
// So the shots here begin on `dark` (shot4.4); before it the lens is sequence 3's last view going on (../../s04/lens.ts hands it the frame). Views 11
// to 13 (wireRide, coil, streetMid) stand above untouched and are in no shot.
export const LATE_SHOTS: { view: string; shots: string; from: keyof typeof NAMES; to: keyof typeof NAMES; lens: (take: Take, n: number) => View }[] = [
  { view: '14 dark-flipper', shots: '4.4', from: 'dark', to: 'shoulder', lens: darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shoulder', to: 'flight', lens: shoulder },
  { view: '16 the-win', shots: '5.2 5.3 5.4 5.5', from: 'flight', to: 'tube', lens: winRide },
  { view: '20 tube-ride', shots: '5.6', from: 'tube', to: 'out', lens: tubeRide }
]
// pipeLate (T127 bg 2, T128 z 2): THE CUT INTO THE PIPE falls `by` frames after the take's name for the pipe, on the first frame on which nothing of
// the pipe's cap covers him (named by the owner of sequence 5's piece from its drawn frames). The pipe's view is not moved: it is on that frame what
// it was on that frame; only the frame it is first shown on changes. On the frames between, view 16's lens stands on its last picture.
export const PIPE_LATE = { by: 4 }
// pipeByTurn (T130 o; read only while pipeLate is on): on a take that names the pipe's first turn the `by` frames are counted from that turn and
// not from the pipe's own name, since a take may lay the turn later and he is then still at the cap on the older count. A take without the name
// counts as pipeLate does. The cut never falls before the pipe's own name nor on or after the scene's last frame.
// pipeSoon (T131 cx 1; read only while pipeLate is on, and then before pipeByTurn): the cut falls on the first film picture (an even frame of the
// scene) at or after `by` frames past the take's pipeIn, so the pipe's first turn is seen in the pipe and the mouth does not stand empty before it.
// A take without pipeIn counts from the pipe's own name. Never before that name, never on or after the scene's last frame.
export const PIPE_SOON = { by: 2 }
// pipeOnDrain (read only while pipeLate is on, and then before pipeSoon; a take that names drainIn before its pipe): the cut falls on the
// first film picture (an even frame of the scene) after drainIn, so that the picture he left by the drain does not stand on without him. It never
// falls before the take's own name for the pipe: before that name he is not on the pipe's page and the pipe's lens would have no one to hold, so
// where the take lays that name later the cut waits for it. A take whose drainIn is missing, or lies at or after its pipe, counts as before.
export const pipeCut = (take: Take): number => {
  const tube = at(take, 'tube'), out = at(take, 'out')
  if (!LAYS.pipeLate) return tube
  const drain = row(take, 'drainIn|out')
  if (LAYS.pipeOnDrain && drain < tube) return Math.max(tube, Math.min(2 * Math.floor(drain / 2) + 2, out - 1))
  if (LAYS.pipeSoon) return Math.max(tube, Math.min(2 * Math.ceil((Math.max(tube, row(take, 'pipeIn|shot5.6|out')) + PIPE_SOON.by) / 2), out - 1))
  const from = LAYS.pipeByTurn ? Math.max(tube, row(take, 'pipeTurn1|shot5.6|out')) : tube
  return Math.max(tube, Math.min(from + PIPE_LATE.by, out - 1))
}
// streetStands (a take that names slingHazard, topStrike, flipperOn and policeHit.2 in that order): THE STREET'S END IS TWO STANDING PICTURES AND
// ONE STEP BACK BETWEEN THEM, with no cut inside. The first stands over the bats' line beside the gap and looks up the Street; it begins `lead`
// film pictures (even frames of the scene) before the picture the slingshot's blow is shown on, so the blow and his leaving share it, and it holds
// through `stay` film pictures after the blow at the Street's top, with room for the thing he strikes there. The second stands behind the bats, further back, and holds from the picture
// the bat's blow is shown on through `stay` film pictures after the last named blow. On the frames between the two the lens steps back from the
// first place to the second, eased at both ends: no blow lies on those frames. Each picture's glass is the least that holds his whole glass,
// `edge` clear of every side, on every frame it stands for; neither moves, turns or changes its glass while it stands. Every frame is read off
// the take's names; a take that lacks one of them, or has them in another order, gets null and the views below answer as before. The word is
// read only while `ground` is on; with either off the answer is always null.
export const STREET_END = { one: { side: 2, back: 0, over: 4.4 }, two: { side: 1, back: 2.5, over: 4.4 }, edge: 0.04, size: 0.6, rounds: 40, lead: 1, stay: 2, past: 1 }
// (the film picture a frame is first shown on: the film shows the scene's even frames)
const shownOn = (n: number): number => 2 * Math.ceil(n / 2)
export const streetEndFrames = (take: Take): { first: number; top: number; rest: number; stand: number; end: number } | null => {
  const hazard = asked(take, 'slingHazard'), top = asked(take, 'topStrike'), bat = asked(take, 'flipperOn'), last = asked(take, 'policeHit.2')
  if (!(hazard < top && top < bat && bat < last)) return null
  const rest = shownOn(top) + 2 * STREET_END.stay, stand = shownOn(bat)
  return rest < stand ? { first: shownOn(hazard) - 2 * STREET_END.lead, top, rest, stand, end: shownOn(last) + 2 * STREET_END.stay } : null
}
// A standing picture from `eye` that holds every middle of his glass in `road` whole, `edge` clear of every side: the least glass that does it,
// his road's reach laid in the middle of the picture both ways. A sum over the places given; no memory.
const standOn = (eye: V3, road: V3[], edge: number): View => {
  let mid: V3 = [0, 0, 0]
  for (const p of road) mid = add(mid, mul(p, 1 / road.length))
  let fov = fovFor(gapOf(eye, mid), STREET_END.size), sx = 0.5, sy = 0.5
  for (let round = 0; round < STREET_END.rounds; round++) {
    const q = road.map((p) => seen({ eye, at: aim(eye, mid, sx, sy, fov), fov }, p))
    const lo = Math.min(...q.map((h) => h.x - (h.ball * 9) / 32)), hi = Math.max(...q.map((h) => h.x + (h.ball * 9) / 32))
    const top = Math.min(...q.map((h) => h.y - h.ball / 2)), low = Math.max(...q.map((h) => h.y + h.ball / 2))
    const wider = Math.max((hi - lo) / (1 - 2 * edge), (low - top) / (1 - 2 * edge))
    fov = (Math.atan(wider * Math.tan((fov * Math.PI) / 360)) * 360) / Math.PI
    sx += (0.5 - (lo + hi) / 2) / wider
    sy += (0.5 - (top + low) / 2) / wider
  }
  return { eye, at: aim(eye, mid, sx, sy, fov), fov }
}
export const streetEnd = (take: Take, n: number): View | null => {
  if (!LAYS.ground || !LAYS.streetStands) return null
  const f = streetEndFrames(take)
  if (!f || n < f.first || n >= f.end + 2) return null
  const gap = table.openings.find((q) => q.id === 'street.flipper.gap')
  const home: V3 = [MID, gap ? gap.a[1] : APRON_Y - 1, G2]
  const place = (k: { side: number; back: number; over: number }): V3 => [home[0] + k.side, home[1] + k.back, home[2] + k.over]
  const road = (a: number, b: number): V3[] => {
    const out: V3[] = []
    for (let m = a; m <= b; m++) out.push(ball(take, m))
    return out
  }
  // (the first picture also holds the place `past` balls beyond him along his way into the blow at the top, so the thing he strikes is in it)
  const into = sub(ball(take, f.top), ball(take, f.top - 1)), struck = add(ball(take, f.top), mul(unit(into), STREET_END.past))
  const one = standOn(place(STREET_END.one), [...road(f.first, f.rest), struck], STREET_END.edge)
  const two = standOn(place(STREET_END.two), road(f.rest, f.end + 1), STREET_END.edge)
  const v = n <= f.rest ? one : n >= f.stand ? two : mixView(one, two, eased(n, f.rest, f.stand))
  return { ...v, sharp: ball(take, n), open: 0 }
}
// The frame a shot begins on: the take's frame for its name.
const beginsAt = (take: Take, name: keyof typeof NAMES): number => at(take, name)
export const lateShotAt = (take: Take, n: number): (typeof LATE_SHOTS)[number] | null => {
  for (const s of LATE_SHOTS) {
    // (catchRuns: view 14 ends on the border of sequence 5 and view 15 holds no frame)
    if (LAYS.catchRuns && s.lens === shoulder) continue
    // (pipeLate: the cut into the pipe falls PIPE_LATE.by frames after the take's name for it, and never on or after the scene's last frame)
    const late = (name: keyof typeof NAMES): number => (name === 'tube' ? pipeCut(take) : beginsAt(take, name))
    if (n >= late(s.from) && n < late(LAYS.catchRuns && s.lens === darkFlipper ? 'flight' : s.to)) return s
  }
  return null
}
// (pipeLate: on the frames between the take's name for the pipe and the cut, view 16's lens stands on its last picture: he is under the floor)
export const lateViewAt = (take: Take, n: number): View | null => {
  // (streetStands: the Street's end answers first on its own frames; with the word off it answers null and nothing here is changed)
  const end = streetEnd(take, n)
  if (end) return end
  if (!LAYS.ground) return baseViewAt(take, n)
  const s = lateShotAt(take, n)
  return s ? s.lens(take, LAYS.pipeLate && s.lens === winRide ? Math.min(n, beginsAt(take, 'tube') - 1) : n) : null
}
export const lateLensOf = (take: Take) => (n: number): CameraPose | null => {
  const v = lateViewAt(take, n)
  return v ? poseOf(v) : null
}
// The lens of sequences 4 and 5 on the take as it stands.
export const lateLensAt = lateLensOf(standing)
