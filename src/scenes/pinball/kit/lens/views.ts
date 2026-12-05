// PINBALL SCENE, THE LENS KIT (pin_lens). The views of the pinball scene, each a plain function of the take and of n: no view keeps memory, none types a
// frame. Places are in balls as src/table/layout.ts writes them; the numbers of each view stand in ONE table at its head, to be tuned on pictures.
import { APRON_Y, MID, SPIRAL, SPIRAL_TOP, TIER_Y, floorZ, railOf, table } from '../../../../table/layout'
import type { Take } from './take'
import { BACK_TO_START, NAMES, STREET_FIRES, STREET_LAST_BLOWS, STREET_POST, afterBlow, door2Cut, houseCut, secondGo } from './take'
import * as SWITCHES from '../../switches'
import * as LATE from './late'
import { add, aim, eased, len, mix, mix3, mixView, mul, seen, share, smooth, sub, unit, type V3, type View } from './math'

const smoothShare = (v: number): number => smooth(Math.max(0, Math.min(1, v)))

const Y0 = TIER_Y[0]!
const Y1 = TIER_Y[1]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G1 = floorZ(1)
const G2 = floorZ(2)

const at = (take: Take, name: keyof typeof NAMES): number => take.frameOf(NAMES[name])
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

// RULING T28, point 1, for a lens that stands: where he would be cut by the frame's edge the look goes with him just far enough that his whole glass stays
// inside, a margin clear of the edge. A plain sum on the view and his place; no memory.
const KEEP = { margin: 0.05 }
const keep = (v: View, c: V3, margin = KEEP.margin): View => {
  const s = seen(v, c)
  if (!s.ahead) return v
  const ry = s.ball / 2 + margin
  const rx = (s.ball / 2) * (9 / 16) + margin
  const x = Math.max(rx, Math.min(1 - rx, s.x))
  const y = Math.max(ry, Math.min(1 - ry, s.y))
  if (x === s.x && y === s.y) return v
  return { ...v, at: aim(v.eye, c, x, y, v.fov) }
}

// The lens that travels behind him: back along his way, up, looking a little ahead of him.
const CHASE = { back: 4.0, up: 2.3, ahead: 0.7, fov: 40, open: 5 }
const chase = (take: Take, n: number, k = CHASE): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  return { eye: add(add(c, mul(h, -k.back)), [0, 0, k.up]), at: add(c, mul(h, k.ahead)), fov: k.fov, sharp: c, open: k.open }
}

// A look by its two angles: its heading (0 is up the table, to the right is more) and how steeply it looks down, in degrees.
const angles = (eye: V3, to: V3): [number, number] => {
  const d = sub(to, eye)
  return [(Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(-d[2] / len(d)) * 180) / Math.PI]
}
const toward = (eye: V3, heading: number, down: number, far: number): V3 => {
  const h = (heading * Math.PI) / 180, d = (down * Math.PI) / 180
  return [eye[0] + Math.sin(h) * Math.cos(d) * far, eye[1] - Math.cos(h) * Math.cos(d) * far, eye[2] - Math.sin(d) * far]
}

// The old wide view of the whole table (Thursday's `table-wide`).
const WIDE: View = { eye: [MID, APRON_Y + 17.4, 8.4], at: [MID, Y2 + 0.45, -1.86], fov: 35, open: 0 }

// VIEW 1, the waking (shot 1.1; rulings T68 a to c, T72 a to c, T66 f to h, T58 A, T88 B, T103 a). ONE view, he never leaves the frame, the lens is
// never at rest. It opens as a MATCH to the old film's last picture (he large in the feed tube at the right) and RIDES DOWN THE TUBE WITH HIM, behind
// and above him, into the cup. From the frame he sits it DRAWS BACK down the table past the cabinet's foot, to a long glass from his left rear, so
// that HQ stands a quarter of the picture's height over the garage's left shoulder as its lamp wakes; then it COMES IN round his left shoulder, and
// on the launch it stands over him: he whole near the picture's middle, more than a fifth of its height, the plunger's rod and tip at his back rim
// in the picture (T103 a, h). From his right rear it cannot stand (MEASURED): the cabinet's steel side slab hides him there, and the garage's tower
// hides HQ from every near place behind him. At the launch he goes away up the lane and the lens goes after him (the ride, below).
const WAKING = {
  // The lens's place round him, by three numbers: degrees to the right of straight behind him (down the table), degrees above him, balls from him.
  // As the scene opens, as he sits, as HQ's lamp wakes, and on the launch. FROM THE CUP HQ STANDS 31 BALLS UP THE TABLE and the garage's tower (3 balls
  // across, 4.3 tall) 5 balls up it, on the line between them: through a wide glass near him HQ is a tenth of the picture's height behind the
  // highway's rails. So the lens DRAWS BACK down the table as the banks wake, past the cabinet's foot, and looks up the table's whole length through
  // a LONG glass (rulings T88 B 1, T94): he at the picture's foot, HQ over the tower's left shoulder a quarter of its height as its lamp wakes;
  // then it comes in on him along the same line, and on the launch he is a fifth and HQ a fifth
  open: [-8, 84, 2.5] as V3, sit: [-20, 55, 3.5] as V3, far: [-4, 15, 19] as V3, launch: [-16, 36, 5.6] as V3,
  // its glass, and where he stands in the frame, on the same four frames
  fov: [54, 54, 19, 44], across: [0.78, 0.75, 0.82, 0.66], down: [0.6, 0.55, 0.88, 0.7],
  // the lens is back at `far` so many frames before HQ's lamp wakes, so that HQ is whole and large in the picture as it lights
  lead: 4, slow: 0.3,
  // while the plunger draws him back the lens and its look go only this share of his way with him, so he is SEEN to ride back toward the lens
  follow: 0.45, settle: 16,
  // over so many frames after he sits the moved look gives way to the turned one
  upright: 12,
  // the moved look's line stands so many degrees to the right of straight behind him; and it stays high by this power of his way down the tube,
  // since he passes under the apron's edge there and is whole only from over him
  rideOff: 0, stayHigh: 4
}
// How tall a ball is in the picture from one ball away through a glass of 90 degrees; from D balls through a glass of f degrees it is this over D and
// over the tangent of half of f.
const TALL = seen({ eye: [0, 10, 0], at: [0, 0, 0], fov: 90, open: 0 }, [0, 0, 0]).ball * 10
const half = (fov: number): number => Math.tan((fov * Math.PI) / 360)
const roundHim = (c: V3, p: V3): V3 => {
  const a = (p[0] * Math.PI) / 180, e = (p[1] * Math.PI) / 180
  return [c[0] + p[2] * Math.sin(a) * Math.cos(e), c[1] + p[2] * Math.cos(a) * Math.cos(e), c[2] + p[2] * Math.sin(e)]
}
// The frame the lens is back on, by the take's names alone.
const wakingBack = (take: Take): number => {
  const caught = at(take, 'cupCatch')
  return Math.max(caught + 8, Math.min(at(take, 'launch') - 9, at(take, 'lampCorporate') - WAKING.lead))
}
// view 1 before the launch: riding down the tube, then the swing
const wakingIn = (take: Take, n: number): View => {
  const caught = at(take, 'cupCatch')
  const last = ball(take, at(take, 'launch') - 1)
  const c = evened(take, n, 2)
  const ride = share(n, at(take, 'in'), caught)
  const back = wakingBack(take)
  // three legs: down the tube; drawing back as the banks wake; coming in on him (half evenly, half eased, so the picture is never still)
  const leg = n <= caught ? 0 : n <= back ? 1 : 2
  // (coming in, its way is nearly even in time: it slows only by `slow` toward the launch, so that no two film pictures of the wait are one)
  const u = share(n, back, at(take, 'launch') - 1)
  const w = leg === 0 ? ride : leg === 1 ? eased(n, caught, back) : (1 + WAKING.slow) * u - WAKING.slow * u * u
  const pick = (v: number[]): number => mix(v[leg]!, v[leg + 1]!, w)
  const keys = [WAKING.open, WAKING.sit, WAKING.far, WAKING.launch]
  const round: V3 = mix3(keys[leg]!, keys[leg + 1]!, w)
  // how far off it stands goes with how large he is: his size goes evenly from one key to the next, whatever the glass does between them
  const tall = (i: number): number => TALL / (keys[i]![2] * half(WAKING.fov[i]!))
  if (leg === 1) round[2] = TALL / (mix(tall(leg), tall(leg + 1), w) * half(pick(WAKING.fov)))
  // down the tube it stays high over him (the apron's corner block stands between him and any lower place) and comes down as he sits
  if (n <= caught) round[1] = mix(WAKING.open[1], WAKING.sit[1], Math.pow(ride, WAKING.stayHigh))
  // the place the lens goes round: he himself down the tube; while he is drawn back, a place a part of the way ahead of him toward where the draw
  // ends, so that he comes back to it (and toward the lens) as the plunger draws
  const k = add(c, mul(sub(last, c), (1 - WAKING.follow) * eased(n, caught, caught + WAKING.settle)))
  const eye = roundHim(k, round)
  // coming in, the glass follows from his size (even in time) and from how far off the lens stands (even along its way)
  const fov = leg === 2 ? (Math.atan(TALL / (mix(tall(2), tall(3), u) * round[2])) * 360) / Math.PI : pick(WAKING.fov)
  const aimed: View = { eye, at: aim(eye, k, pick(WAKING.across), pick(WAKING.down), fov), fov, sharp: c, open: 0 }
  if (n >= caught + WAKING.upright) return aimed
  // DOWN THE TUBE the lens looks almost straight down, where a turned look loses its upright: there it is not turned but MOVED sideways, the look
  // staying on its line, until he stands at his place in the frame (a plain sum: his place in the picture goes evenly with the move)
  const high = roundHim(k, [WAKING.rideOff, round[1], round[2]])
  const f = unit(sub(k, high))
  const p1 = unit([f[1], -f[0], 0])
  const p2: V3 = [f[1] * p1[2] - f[2] * p1[1], f[2] * p1[0] - f[0] * p1[2], f[0] * p1[1] - f[1] * p1[0]]
  const moved = (v: V3): View => ({ eye: add(high, v), at: add(k, v), fov, sharp: c, open: 0 })
  const q0 = seen(moved([0, 0, 0]), k), q1 = seen(moved(p1), k), q2 = seen(moved(p2), k)
  const a1 = q1.x - q0.x, b1 = q2.x - q0.x, a2 = q1.y - q0.y, b2 = q2.y - q0.y
  const wx = pick(WAKING.across) - q0.x, wy = pick(WAKING.down) - q0.y
  const det = a1 * b2 - a2 * b1 || 1
  const side = moved(add(mul(p1, (wx * b2 - wy * b1) / det), mul(p2, (a1 * wy - a2 * wx) / det)))
  return mixView(side, aimed, eased(n, caught, caught + WAKING.upright))
}
// VIEW 1 ON A TAKE WITH NO WAIT (rulings T127 y, T127 bb): he lands in the cup and the plunger strikes him within a few frames. The view above has
// no place there: its draw back and its come in need the wait. This one is ONE MOVE from the scene's first frame to the frame before the launch:
// it opens on the same match to the old film's last picture, rides down the tube with him from over him, and comes down behind his left shoulder
// as he lands, so that on the launch it stands where the ride (below) leaves from, with the plunger's rod at his back rim. It is never at rest and
// it slows on nothing: its way is even in time from the first frame to the blow. Which of the two answers is read off the take's own names (the
// frames between the catch and the launch), so the old take draws as it did, to the last figure, and a take with no wait needs no word here.
const STRUCK = {
  // the view above needs so many frames between the catch and the launch (8 after the one, 9 before the other); a take with fewer has no wait
  room: 17,
  // it stays high over him by this power of its way (he passes under the apron's edge in the tube and is whole only from over him)
  stayHigh: 2.5,
  // the look is MOVED, not turned, while the lens stands more than `steep` degrees over him (a turned look loses its upright there); it is all
  // turned by `flat` degrees
  steep: 74, flat: 56,
  // HE LEAVES AS A PICTURE (the sheet critic's read of 1:09 PM, December 4, on the first strip of this take): the move does not end on the
  // launch. It goes on round the cup for `past` frames after it, slowing by `slow` of its pace, while the blow sends him away up the lane: he
  // is seen to go, small and fast, from a lens that is still coming down behind where he sat. Then the lens goes after him: from `after` to
  // `caught` frames after the launch this view gives way to the ride below, which closes on him as he passes the garage's tower
  past: 6, slow: 0.5, after: 4, caught: 15,
  // (the director's ruling T127 ao of 1:27 PM: he must not hang small before the lens goes after him. The giving way is counted from the BLOW
  // that sends him, by its name, where the take has it: from `afterBlow` to `caughtBlow` frames after that blow)
  afterBlow: 0, caughtBlow: 9
}
const waitGone = (take: Take): boolean => at(take, 'launch') - at(take, 'cupCatch') < STRUCK.room
// HE FALLS THROUGH THE PICTURE (ruling T127 ao 3, its own switch `view01Falls`): the lens is SLOWER THAN HE down the tube. The view below is
// built round him as before and then set back, whole and unturned, by the way he has gone in the last frames: none on the scene's first frame
// (the match to the old film's last picture stands), `lag` frames half way to the catch, none again on the catch, so the lens has him again as
// he lands in the cup. With the same switch he goes further right in the picture while he sits in the cup (`across`, from the catch to the blow:
// the look is turned by then, and a turned look takes it without a lurch), so that the table's
// outer wall stays out of the picture's right edge through the blow (ruling T127 ao 2); the ride takes him over from there.
const FALLS = { lag: 3, across: 0.8 }
// OFF unless the scene's switches say `view01Falls = true` (the line in ../../switches.ts is the wiring helper's); off, every figure is as before
export const VIEW01_FALLS: boolean = (SWITCHES as unknown as Record<string, unknown>).view01Falls === true
const struckAcross = (): number => (VIEW01_FALLS ? FALLS.across : WAKING.across[3]!)
// ONE EVEN TURN FROM THE TUBE'S FOOT TO THE BLOW (the sheet critic's read of 2:42 PM, December 4, a trial behind its own switch `view01EvenTurn`,
// off): while he runs to the cup the table streams through the picture by his own run, and it stops when he sits; the going right above, eased at
// both ends, then starts the picture a second time. On, it begins slowly as he sits and gathers pace up to the blow (by the power `gather` of its
// share), so that the table's stream goes on at one pace from his run to the blow and turns only on the blow that sends him.
const EVEN_TURN = { gather: 1.5 }
export const VIEW01_EVEN_TURN: boolean = (SWITCHES as unknown as Record<string, unknown>).view01EvenTurn === true
const goesRight = (n: number, from: number, to: number): number => (VIEW01_EVEN_TURN ? Math.pow(share(n, from, to), EVEN_TURN.gather) : eased(n, from, to))
const wakingStruck = (take: Take, n: number): View => {
  const v = struckRound(take, n)
  if (!VIEW01_FALLS) return v
  const last = at(take, 'launch') - 1
  const now = evened(take, Math.min(n, last), 2)
  const then = evened(take, Math.min(n - FALLS.lag * Math.sin(Math.PI * share(n, at(take, 'in'), at(take, 'cupCatch'))) ** 2, last), 2)
  const back = sub(then, now)
  const set: View = { ...v, eye: add(v.eye, back), at: add(v.at, back) }
  return VIEW01_DROPS ? dropped(take, n, set) : set
}
// THE LENS FALLS WITH HIM AND HE OUTRUNS IT (the sheet critic's reads of 2:42 PM and 3:31 PM, December 4; a trial behind its own switch
// `view01Drops`, off). He drops down the feed tube under the apron and is whole only from over him (drawn and seen: from 66 degrees over him
// and lower the apron covers him on every frame of the drop), so the drop runs along the look and cannot go down the picture against a table
// that stands. On, from the scene's first frame to the tube's foot (the first frame he sinks no more, read off his path) the lens keeps the
// first frame's look and goes his own way with him, falling behind him by the power `gather` of the drop's share, by `behind` of his way at the
// foot: the table grows from the first frame on, and he grows smaller and slips across the picture ever faster, as a fall gains speed. At the
// foot the lens stops with him, and from there to the name `back` it goes over to the view it had before. The scene's first frame is not touched
// (the match to the old film's last picture stands).
const DROPS = { behind: 0.4, gather: 2, back: 'cupCatch' as keyof typeof NAMES }
export const VIEW01_DROPS: boolean = (SWITCHES as unknown as Record<string, unknown>).view01Drops === true
const tubeFoot = (take: Take): number => {
  let n = at(take, 'in')
  const end = at(take, 'cupCatch')
  while (n < end && take.ballAt(n + 1).z < take.ballAt(n).z - 1e-3) n++
  return n
}
const dropped = (take: Take, n: number, set: View): View => {
  const foot = tubeFoot(take), from = at(take, 'in'), back = at(take, DROPS.back)
  if (foot <= from || n <= from || n >= back) return set
  const c = evened(take, Math.min(n, at(take, 'launch') - 1), 2)
  const still = struckRound(take, from)
  const m = Math.min(n, foot)
  const way = mul(sub(evened(take, m, 2), evened(take, from, 2)), 1 - DROPS.behind * share(m, from, foot) ** DROPS.gather)
  const dive: View = { ...still, eye: add(still.eye, way), at: add(still.at, way) }
  return { ...mixView(dive, set, eased(n, foot, back)), sharp: c }
}
const struckRound = (take: Take, n: number): View => {
  // the place it goes round: he himself, and from the launch on the place he sat in the cup
  const c = evened(take, Math.min(n, at(take, 'launch') - 1), 2)
  // its way: none on the scene's first frame, all of it `past` frames after the launch; nearly even in time, a little slower toward its end
  const u = share(n, at(take, 'in'), at(take, 'launch') + STRUCK.past)
  const w = (1 + STRUCK.slow) * u - STRUCK.slow * u * u
  const round: V3 = mix3(WAKING.open, WAKING.launch, w)
  round[1] = mix(WAKING.open[1], WAKING.launch[1], Math.pow(w, STRUCK.stayHigh))
  // his size goes evenly from the first key to the last, and the glass with it; how far off the lens stands follows from the two
  const tall = (i: number): number => TALL / ([WAKING.open, WAKING.launch][i]![2] * half(WAKING.fov[i * 3]!))
  const fov = mix(WAKING.fov[0]!, WAKING.fov[3]!, w)
  round[2] = TALL / (mix(tall(0), tall(1), w) * half(fov))
  const across = mix(WAKING.across[0]!, WAKING.across[3]!, w) + (struckAcross() - WAKING.across[3]!) * goesRight(n, at(take, 'cupCatch'), Math.max(at(take, 'launch'), at(take, 'plungerBlow'))), down = mix(WAKING.down[0]!, WAKING.down[3]!, w)
  const eye = roundHim(c, round)
  const aimed: View = { eye, at: aim(eye, c, across, down, fov), fov, sharp: c, open: 0 }
  const turned = smoothShare((STRUCK.steep - round[1]) / (STRUCK.steep - STRUCK.flat))
  if (turned >= 1) return aimed
  // from steep over him the look is moved sideways on its line until he stands at his place in the frame (as in the view above)
  const high = roundHim(c, [WAKING.rideOff, round[1], round[2]])
  const f = unit(sub(c, high))
  const p1 = unit([f[1], -f[0], 0])
  const p2: V3 = [f[1] * p1[2] - f[2] * p1[1], f[2] * p1[0] - f[0] * p1[2], f[0] * p1[1] - f[1] * p1[0]]
  const moved = (v: V3): View => ({ eye: add(high, v), at: add(c, v), fov, sharp: c, open: 0 })
  const q0 = seen(moved([0, 0, 0]), c), q1 = seen(moved(p1), c), q2 = seen(moved(p2), c)
  const a1 = q1.x - q0.x, b1 = q2.x - q0.x, a2 = q1.y - q0.y, b2 = q2.y - q0.y
  const wx = across - q0.x, wy = down - q0.y
  const det = a1 * b2 - a2 * b1 || 1
  const side = moved(add(mul(p1, (wx * b2 - wy * b1) / det), mul(p2, (a1 * wy - a2 * wx) / det)))
  return mixView(side, aimed, turned)
}
// Where view 1 stands on its last frame in the cup (the jackpot's last picture comes back to it).
export const wakingHome = (take: Take): View => (waitGone(take) ? wakingStruck(take, at(take, 'launch') + STRUCK.past) : wakingIn(take, at(take, 'launch') - 1))
// VIEWS 1 AND 2 FROM THE LAUNCH TO THE LANE'S END (rulings T88 B, T103 a): ONE ride behind him on his own way. The lens LEAVES WITH HIM and closes
// on him, low, so that he is the largest thing while he passes the garage's tower; then it falls back and rises over the rail's top for the open
// table and rides behind him to the name the lane ends on. Its place is his own place so many balls BACK ALONG HIS WAY (before the cup: straight
// back, against the way he leaves it), evened over a few frames, so that over the top bend it cuts the corner as a car behind another does (it
// rides above the beach house's roof there). A sum over the take; no memory.
const RIDE = {
  // HE IS THE LARGEST THING FROM THE LAUNCH TO THE LANE'S END. The lane is a trench 2.5 balls wide between the garage's tower at its left hand and
  // the rail with the feed tube at its right: MEASURED, any picture that looks along it with him a fifth of the height shows the two of them over
  // three fifths of its width while he passes the tower. So the lens CLOSES ON HIM as he goes (he swells to `swell` of the height by `close`
  // frames after the launch, from `leave` on), low behind him so that the lamps run past, and passes the tower with him in a few frames; from
  // `fall` to `far` it falls back and rises to `held` and `up` for the open table. On the launch he is as tall as the swing left him.
  swell: 0.4, held: 0.2, leave: 2, close: 11, fall: 16, far: 34,
  // balls over his middle: while it is close, and from `far` on; his height is read half from where he is and half from where the lens rides (the
  // lane climbs two steps)
  near: 1.3, up: 2.6, over: 0.6,
  // balls to the left of his way from `in` frames on (less than none: it rides at the lane's RIGHT wall, so the wall is a narrow strip at the
  // picture's right)
  side: -0.35, in: 11,
  // where he stands in the frame (on the launch: where the swing left him): `ahead` across while the tower is still before the lens; `across`
  // once the lens is so many balls past the tower's far side (it turns over `turn` balls), so that the table lies open on the picture's left.
  // `down` from `close` frames on, and the glass is wide by then
  ahead: 0.68, across: 0.72, past: 0.5, turn: 5, down: 0.72,
  // THE BLOW (T103 h: the plunger's tip meets him two frames after the launch's name, the sparks stay at the rod): from the launch he stands
  // `room` down the picture by `struck` frames after it, so that the sparks at the tip are whole under him, and is back at `down` by `gone`
  room: 0.6, struck: 4, gone: 14,
  // the lens's place is evened over so many frames either side; his height over so many
  even: 12, evenZ: 6, fov: 54,
  // OVER THE TOP BEND the beach house and its sign stand in the corner the lens cuts: there it closes on him to so many balls behind and rises to so
  // many over him, and its place is evened over so much less, from so many frames before the bend's name to so many after it (eased in and out over
  // `ease` frames)
  bend: { back: 3.4, up: 3.8, tight: 0.5, from: -10, to: 10, ease: 12 },
  // THE CRANE (view 2's own name): behind HQ's tower, from `from` frames after the bend's name to the lane's end, the lens RISES over him to so many balls and looks
  // down on him, he no smaller, so that the table's far wall and the dark beyond it leave the picture and the cut to the door's view from above is
  // made from above. It is still rising on the cut (it would be done so many frames after it)
  crane: { up: 4.7, from: 4, past: 2 }
}
// His place `s` balls back along his own way from n.
const behind = (take: Take, n: number, s: number): V3 => {
  const launch = at(take, 'launch')
  let p = evened(take, Math.max(n, launch - 1), 2)
  let left = s
  for (let i = Math.max(n, launch - 1) - 1; i >= launch - 1 && left > 0; i--) {
    const q = evened(take, i, 2)
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (d >= left && d > 0) return mix3(p, q, left / d)
    left -= d
    p = q
  }
  const h = heading(take, launch + 4, 4)
  return add(p, mul(h, -left))
}
const ride = (take: Take, n: number): View => {
  const launch = at(take, 'launch')
  // the swing's last place, as balls back, to the left and up
  const home = roundHim([0, 0, 0], WAKING.launch)
  const t = n - (launch - 1)
  const arc = at(take, 'arc')
  const bend = eased(n, arc + RIDE.bend.from - RIDE.bend.ease, arc + RIDE.bend.from) * (1 - eased(n, arc + RIDE.bend.to, arc + RIDE.bend.to + RIDE.bend.ease))
  const side = mix(-home[0], RIDE.side, eased(t, 0, RIDE.in))
  // closing on him from `leave` to `close`, falling back and rising from `fall` to `far`
  const near = eased(t, RIDE.leave, RIDE.close), off0 = eased(t, RIDE.fall, RIDE.far)
  const crane = eased(n, arc + RIDE.crane.from, at(take, 'door') + RIDE.crane.past)
  const low = mix(mix(mix(mix(home[2], RIDE.near, near), RIDE.up, off0), RIDE.bend.up, bend), RIDE.crane.up, crane)
  // once it has fallen back it flies level over the rail's top (so high over the garage's own top) until he has climbed to within `up` of it
  const his = evened(take, n, RIDE.evenZ)[2]
  const up = Math.max(low, mix(his + low, G2 + SPIRAL_TOP + 0.2 + RIDE.over, off0) - his)
  const k = eased(t, 0, RIDE.close)
  const fov = mix(WAKING.fov[3]!, RIDE.fov, k)
  const tall = mix(mix(TALL / (len(home) * half(WAKING.fov[3]!)), RIDE.swell, near), RIDE.held, off0)
  const off = TALL / (tall * half(fov))
  const back = mix(Math.sqrt(Math.max(1, off * off - up * up - side * side)), RIDE.bend.back, bend)
  // evened by weights that fall off evenly to nothing `wide` frames away; on the launch it is not evened at all (the lens does not go before he does)
  const wide = RIDE.even * eased(t, 0, RIDE.far) * (1 - RIDE.bend.tight * bend)
  let eye: V3 = [0, 0, 0]
  let sum = 0
  for (let i = -RIDE.even; i <= RIDE.even; i++) {
    const weight = Math.max(0, 1 - Math.abs(i) / (wide + 1))
    if (weight <= 0) continue
    const m = Math.max(launch - 1, n + i)
    const h = heading(take, Math.max(m, launch + 4), 4)
    eye = add(eye, mul(add(behind(take, m, back), mul([h[1], -h[0], 0], side)), weight))
    sum += weight
  }
  eye = mul(eye, 1 / sum)
  const c = evened(take, n, 2)
  const z = (evened(take, n, RIDE.evenZ)[2] + evened(take, n - Math.round(back / 0.6), RIDE.evenZ)[2]) / 2
  eye[2] = z + up
  const gone = eased(Y2 + SPIRAL.c[1] - SPIRAL.frame - eye[1], RIDE.past, RIDE.past + RIDE.turn)
  const sx = mix(mix(struckAcross(), RIDE.ahead, eased(t, 0, RIDE.in)), RIDE.across, gone), sy = mix(mix(WAKING.down[3]!, RIDE.room, eased(t, 1, 1 + RIDE.struck)), RIDE.down, eased(t, 3 + RIDE.struck, 1 + RIDE.gone))
  return keep({ eye, at: aim(eye, c, sx, sy, fov), fov, sharp: c, open: 0 }, ball(take, n))
}
export const waking = (take: Take, n: number): View => lampsStay(take, n, wakingRide)
const wakingRide = (take: Take, n: number): View => {
  const launch = at(take, 'launch')
  if (!waitGone(take)) return n < launch ? keep(wakingIn(take, n), ball(take, n)) : ride(take, n)
  // from which frame to which this view gives way to the ride: counted from the plunger's blow where the take names it, else from the launch
  const blow = at(take, 'plungerBlow')
  const [from, to] = blow > launch ? [blow + STRUCK.afterBlow, blow + STRUCK.caughtBlow] : [launch + STRUCK.after, launch + STRUCK.caught]
  if (n < from) return keep(wakingStruck(take, n), ball(take, n))
  return keep(mixView(wakingStruck(take, n), ride(take, n), eased(n, from, to)), ball(take, n))
}
// VIEW 2, the lane and the arc (shot 1.2): the same ride goes on over the top bend to the lane's end; no cut is seen on the name between them.
// THE LANE'S STRUCK LAMPS STAY (ruling T130 q, a trial behind its own switch `laneLampsStay`, off): each lamp he knocks lies in the lane's
// floor under him, and the ride, close behind him and looking along his way, loses it under the picture's foot within two frames. On, the
// look sinks after each knock just far enough that the lamp is still inside the picture's foot `stay` frames after its knock (two of the
// film's pictures), which lifts him in the picture by as much, and comes back over `back` frames more. The lens's place and its glass are
// not touched, so he is no smaller. Where even his whole way up the picture would not hold the lamp so long (the lens is nearly over it by
// then, while it rides close past the garage's tower), the lamp is held half as long. The lamp is the table's lamp nearest him on the knock's
// own frame; each knock is a name of the take.
const LAMPS = {
  names: ['laneKnock1', 'laneKnock2', 'laneKnock3', 'laneKnock4'] as (keyof typeof NAMES)[],
  // frames after its knock a lamp stays in the picture; frames more over which the look comes back
  stay: 4, back: 8,
  // how far down the picture the lamp may lie at most, and how near the picture's top his rim may come at most
  foot: 0.9, top: 0.05
}
export const LANE_LAMPS_STAY: boolean = (SWITCHES as unknown as Record<string, unknown>).laneLampsStay === true
const lampsStay = (take: Take, n: number, lens: (take: Take, n: number) => View): View => {
  const v = lens(take, n)
  if (!LANE_LAMPS_STAY) return v
  let lift = 0
  for (const name of LAMPS.names) {
    const f = at(take, name)
    if (f >= at(take, 'door') || n <= f || n >= f + LAMPS.stay + LAMPS.back) continue
    const q = take.ballAt(f)
    let lamp: V3 = [q.x, q.y, q.z]
    let nearest = Infinity
    for (const l of table.lamps) {
      const d = Math.hypot(l.c[0] - q.x, l.c[1] - q.y)
      if (d < nearest) { nearest = d; lamp = [l.c[0], l.c[1], floorZ(l.tier)] }
    }
    // how far the picture must rise on frame m for the lamp to lie inside its foot; none where he cannot rise so far, or the lamp is behind the lens
    const need = (m: number): number | null => {
      const w = lens(take, m), c = ball(take, m), s = seen(w, lamp), h = seen(w, c)
      if (!s.ahead) return null
      if (s.y <= LAMPS.foot) return 0
      // (a place at the picture's foot rises a little more than he does when the look sinks: two rounds of a plain sum find his rise)
      let rise = s.y - LAMPS.foot
      for (let i = 0; i < 2; i++) {
        const t = seen({ ...w, at: aim(w.eye, c, h.x, h.y - rise, w.fov) }, lamp)
        if (!t.ahead || s.y - t.y < 1e-6) return null
        rise *= (s.y - LAMPS.foot) / (s.y - t.y)
      }
      return rise <= h.y - h.ball / 2 - LAMPS.top ? rise : null
    }
    let peak = f + LAMPS.stay
    let rise = need(peak)
    if (rise === null) { peak = f + LAMPS.stay / 2; rise = need(peak) }
    if (rise === null) continue
    lift = Math.max(lift, rise * eased(n, f, peak) * (1 - eased(n, peak, peak + LAMPS.back)))
  }
  if (lift <= 0) return v
  const b = ball(take, n), h = seen(v, b)
  return { ...v, at: aim(v.eye, b, h.x, h.y - lift, v.fov) }
}
export const laneCrane = (take: Take, n: number): View => lampsStay(take, n, ride)

// VIEW 3, THE DOOR VIEW (shot 1.3, and CALLED AGAIN by shot 5.4: ruling T29, point 1; T25 point 5 and its rider; T28). ONE view, built once. It is
// cut in on the lane's foot, BEFORE the slingshot, and opens wide and low from below the carpet's foot: the left slingshot, his run and the door in one
// picture, the two Corporate flippers lying across the foreground. It never stands still: it creeps in to the door's blow, then presses in on him through
// the three turns, quicker as the door quickens, by its place and by its glass, until his whole circle round the door fills the picture's height and he
// is about a third of it. At the throw he comes OUT at the lens and it gives way before him, back and up, so he is never cut by the frame's foot and
// the left Corporate flipper's tip comes into the lower foreground under him. His whole glass is kept inside the frame on every frame (T28 point 1).
// The frames it turns on are given by the caller as a DoorCall, by event names of the take; none is typed here.
// `turned` (shot 5.4, ruling T36 b point 2): the view opens turned to the right, the door at that share across the frame, and turns back to its own
// framing by the blow.
// `home` (T53 c and f): the view the front view has gone over to by `end` (the caller's wide view, so that the cut after it holds the doorway's size
// and side); the move runs evenly from `open` through the blow to `end`, so the lens does not brake on the blow's frame.
export type DoorCall = { open: number; strike: number; thrown: number; end: number; out?: boolean; turned?: number; back?: number; home?: View }
// THE DOOR FROM THE FRONT, low, for a caller that names its own frames (shot 5.4: he does not go round the door there, so nothing of the door stands
// between him and the lens, and the doorway's height is seen). It is the door view as it stood before ruling T30 g, unchanged.
const DOORF = {
  door: [9.5, Y0 + 6.1, G0 + 0.5] as V3,
  // the wide place it opens on, the near place at the throw, and how far it gives way after the throw (added to the near place)
  wide: [4.2, Y0 + 11.4, G0 + 3.2] as V3, near: [7.4, Y0 + 10.45, G0 + 2.9] as V3, back: [0.3, 5.6, -0.6] as V3,
  // by the third turn the door's outline is about half the frame's height, his whole round in frame (T37 point 1)
  fovWide: 40, fovNear: 30, fovOut: 40,
  // the share of the press done as a creep before the blow, and how much of the rest is front-loaded into the first turn
  creep: 0.1, early: 0.6,
  // how far the look goes with him: on his run in, round the door, and coming out; and where the look sits in the frame (down from the top)
  followIn: 0.5, followDoor: 0.12, followOut: 1, sy: 0.5, syOut: 0.5,
  // a ball that comes from the lens's side (shot 5.4) is never behind it: the lens stands at least this far down the table from him, and that much higher
  lead: 3.0, rise: 0, catch: 4,
  // the look hands over from him to the door from so many frames before the blow to so many after (slowly, so the picture does not brake on the blow);
  // the move back over the edge begins so many frames before the third turn's name
  hand: [2, 9] as [number, number], ahead: 1,
  open: 0
}
const doorFront = (take: Take, n: number, c: DoorCall): View => {
  const b = ball(take, n)
  const e = evened(take, n, 2)
  // How far in: a creep from the cut to the blow; then the push, which BEGINS ON THE BLOW'S FRAME and is strongest in the first turn (T37 b point 2): a
  // steady glide in and round, never braking to a stand, still moving at the throw.
  const s = share(n, c.strike, c.thrown)
  const k = n < c.strike ? DOORF.creep * Math.pow(share(n, c.open, c.strike), 2) : DOORF.creep + (1 - DOORF.creep) * (DOORF.early * (1 - (1 - s) * (1 - s)) + (1 - DOORF.early) * s)
  // The move back and over the edge begins on the third turn and is spread to the landing, so that its top speed is low (T37 c point 1: a fast move
  // of the lens smears under the film's open shutter).
  const out = c.out === false ? 0 : eased(n, c.back ?? c.thrown, c.end)
  let eye = add(mix3(DOORF.wide, DOORF.near, k), mul(DOORF.back, out))
  const short = b[1] + DOORF.lead - eye[1]
  if (short > 0) eye = add(eye, [0, short, short * DOORF.rise])
  // the LOOK catches him within a few frames of the throw (he is never out of the frame), while the lens's place gives way slowly
  const go = c.out === false ? 0 : eased(n, c.thrown, c.thrown + DOORF.catch)
  const follow = mix(mix(DOORF.followIn, DOORF.followDoor, eased(n, c.strike - DOORF.hand[0], c.strike + DOORF.hand[1])), DOORF.followOut, go)
  const fov = mix(mix(DOORF.fovWide, DOORF.fovNear, k), DOORF.fovOut, out)
  const across = c.turned === undefined ? 0.5 : mix(c.turned, 0.5, eased(n, c.open, c.strike))
  const look = aim(eye, mix3(DOORF.door, mix3(e, b, go), c.turned === undefined ? follow : follow * eased(n, c.open, c.strike)), across, mix(DOORF.sy, DOORF.syOut, go), fov)
  const v = keep({ eye, at: look, fov, sharp: b, open: DOORF.open }, b)
  return c.home ? keep(mixView(v, c.home, share(n, c.open, c.end)), b) : v
}
export const doorRest = (): View => {
  const fov = DOORF.fovNear
  return { eye: DOORF.near, at: aim(DOORF.near, DOORF.door, 0.5, DOORF.sy, fov), fov, sharp: DOORF.door, open: DOORF.open }
}

const DOORV = {
  door: [9.5, Y0 + 6.1, G0 + 0.5] as V3,
  // the wide place it opens on, the near place at the throw, and how far it gives way after the throw (added to the near place)
  // FROM ABOVE (T30 f and g): he goes round 0.75 balls from a post 2.5 balls tall between sheets 2.44 balls tall, so that from any place lower than
  // about 77 degrees the post or a sheet lies over his middle on most frames. The lens stands almost straight over the post, a little down the table
  // from it so that the picture's upright stays up the table, and comes down on the door: the wide place it opens on and the near place at the throw
  // (both measured from the door's point). After the throw it rides with its look, so far down the table from him and over him (`out`), and so the
  // picture's upright never wheels as he passes under it.
  wide: [0, 1.2, 8.5] as V3, near: [0, 0.3, 5.5] as V3, out: [0.3, 1.0, 4.8] as V3,
  fovWide: 44, fovNear: 30, fovOut: 40,
  // the share of the press done as a creep before the blow, and how much of the rest is front-loaded into the first turn
  creep: 0.2, early: 0,
  // on the cut the door stands so far down the frame, so that he, coming in from up the table, is whole in it with no turn of the lens toward him
  // (a look that leaned to him here wheeled the picture's upright 30 degrees and braked on the blow: planner A's measure); it rises to the middle
  // by so many frames after the blow
  sy: 0.5, syOpen: 0.6, hand: 9,
  // the catch: his place is evened over so many frames either side, let in from so many frames before that reach; the move out to the place over
  // the edge begins so many frames before the third turn's name and ends so many after the throw
  even: 4, catch: [0, 12] as [number, number], ahead: 1,
  open: 0,
  // IT OPENS NEARER (ruling T129 d, its own switch `view03Near`): on the cut the lens stands lower over the door (`wideNear` in place of `wide`)
  // and, with its look, `lean` of the way from the door's point toward where he is on the cut, so that he is 0.16 of the picture's height or
  // more on the cut's own frame and not small in a corner; lens and look glide back over the door as one stiff pair, all of the way by the
  // door's blow, so the picture's upright does not wheel
  wideNear: [0, 1.2, 6.8] as V3, lean: 0.4
}
// view 03's nearer opening: OFF unless the scene's switches say `view03Near = true` (the line in ../../switches.ts is the wiring helper's); off,
// the view is as it was to the last figure
export const VIEW03_NEAR: boolean = (SWITCHES as unknown as Record<string, unknown>).view03Near === true
export const doorPress = (take: Take, n: number, call?: DoorCall): View => {
  if (call) return doorFront(take, n, call)
  const c: DoorCall = { open: at(take, 'door'), strike: at(take, 'doorStrike'), thrown: at(take, 'doorThrow'), end: at(take, 'office'), out: true, back: at(take, 'doorTurn3') - DOORV.ahead }
  const b = ball(take, n)
  // How far in: a creep from the cut to the blow; then the push, which BEGINS ON THE BLOW'S FRAME and is strongest in the first turn (T37 b point 2): a
  // steady glide in and round, never braking to a stand, still moving at the throw.
  const s = share(n, c.strike, c.thrown)
  const k = n < c.strike ? DOORV.creep * share(n, c.open, c.strike) : DOORV.creep + (1 - DOORV.creep) * (DOORV.early * (1 - (1 - s) * (1 - s)) + (1 - DOORV.early) * s)
  // The move back and over the edge begins before the throw and is spread past it, so that its top speed is low (T37 c point 1: a fast move of the
  // lens smears under the film's open shutter).
  const out = c.out === false ? 0 : eased(n, c.back ?? c.thrown, c.thrown + DOORV.catch[1])
  // THE CATCH (T57 c): the lens's place rides his place EVENED over so many frames either side, so that it gathers speed from before the throw and
  // never goes faster than he does (a lens that waited for the throw had to overtake him, and lurched). The evened place is let in over the last
  // frames before the throw; until then the lens stands over the door.
  const go = c.out === false ? 0 : eased(n, c.thrown - DOORV.even - DOORV.catch[0], c.thrown - 1)
  // (the nearer opening: the pair leans toward his place on the cut and is back over the door by the blow)
  const lean = VIEW03_NEAR && n < c.strike ? DOORV.lean * (1 - eased(n, c.open, c.strike)) : 0
  const over = lean > 0 ? mix3(DOORV.door, [ball(take, c.open)[0], ball(take, c.open)[1], DOORV.door[2]], lean) : DOORV.door
  // (back to start: let go by the door, he rolls back to the lane's mouth, and the pair goes with him, part of the way to the place the mouth's
  // wall strikes him, so that blow and its wall are in the picture and the door is still at its edge)
  const gone = BACK_TO_START && n < at(take, 'leap1') ? AGAIN.back * eased(n, at(take, 'doorBack'), at(take, 'laneMouth')) : 0
  const base = mix3(mix3(over, evened(take, n, DOORV.even), go), ball(take, at(take, 'laneMouth')), gone)
  const eye = add(base, mix3(mix3(VIEW03_NEAR ? DOORV.wideNear : DOORV.wide, DOORV.near, k), DOORV.out, out))
  const fov = mix(mix(DOORV.fovWide, DOORV.fovNear, k), DOORV.fovOut, out)
  // THE LOOK and the lens's place are one stiff pair: the look stays on the point the lens stands over, so the picture's upright never wheels as he
  // passes under it, on his run in, round the door or thrown. He moves in the frame; the frame does not turn to him.
  const across = c.turned === undefined ? 0.5 : mix(c.turned, 0.5, eased(n, c.open, c.strike))
  const look = aim(eye, base, across, mix(DOORV.syOpen, DOORV.sy, eased(n, c.open, c.strike + DOORV.hand)), fov)
  return keep({ eye, at: look, fov, sharp: b, open: DOORV.open }, b)
}

// VIEW 18, the same place again (shot 5.4 and the gold at the head of 5.5): the door view of shot 1.3, still.
const DOOR: V3 = [MID, Y0 + 5.02, G0 + 0.9]
export const carpetGold = (_take: Take, _n: number): View => doorRest()

// VIEW 5, the cups (shots 2.1 to 2.3, ONE view: T28 point 5; T37 point 5): there is NO CUT into it. The door view goes over the Corporate edge with
// him, he steady in the frame, lands with him on the cup's crown and IS this view from there: high over the three cups, so that none of them hides him,
// travelling part of the way with him as he is thrown from cup to cup, and pressing in as the blows quicken (from the first lightning). He is never cut
// by the frame.
const CUPS = {
  mid: [MID, Y1 + 3.9, G1 + 0.5] as V3, far: [0.4, 2.4, 6.0] as V3, near: [0.3, 1.6, 3.85] as V3, fov: 40, close: 40,
  // on the landing it is near him (he the largest clear thing in the frame, T37 b point 5) and draws back to its far place over these frames
  landed: [0.3, 1.8, 4.2] as V3, back: 36,
  // how far the lens and its look go with him over the board
  travel: 0.85, even: 5,
  // the one move out of the door view: it begins this many frames before the landing's name and is done this many after
  before: 8, after: 14
}
// VIEW 5 IN THE CUPS' BUZZ AND ON THE TRIPLE KICK (rulings T127 bx b and T127 by 2; pass 10 of T130 a), two switches, each off until it is read.
// view05Near: from the storm's first blow the lens stands nearer over him (the same stiff pair, lowered along its own line: no swing), and it is back
// at its old distance before the triple kick, because at the near distance the kicking cup and he do not both fit the picture.
// view05Cup: on the triple kick's own frame, and through its stand, the cup that strikes him is whole in the picture with him: the pair's look goes
// from his evened place to the middle between him and that cup's crown over the last frames before the blow. The cup is the one he lies against on
// the blow's frame (the table's cups, the nearest to him), so no cup is named here and no frame is typed.
const BUZZ = {
  tight: [0.24, 1.24, 2.95] as V3,
  // nearer: from `lead` frames before the storm's first blow to `settle` after it; back out from `out` frames before the triple kick to `clear` before it
  lead: 4, settle: 1, out: 9, clear: 3,
  // the look goes to the pair over the frames from `turn` before the triple kick to one before it; the crown's height over its floor, in balls
  turn: 5, crown: 0.9, share: 0.5
}
export const VIEW05_NEAR: boolean = (SWITCHES as unknown as Record<string, unknown>).view05Near === true
export const VIEW05_CUP: boolean = (SWITCHES as unknown as Record<string, unknown>).view05Cup === true
// how near: 0 before the storm, 1 through it, 0 again a few frames before the triple kick. A take whose storm is too short for both moves has none.
const buzzTight = (take: Take, n: number): number => {
  const l = at(take, 'storm'), t = at(take, 'triple')
  if (l + BUZZ.settle > t - BUZZ.out) return 0
  return eased(n, l - BUZZ.lead, l + BUZZ.settle) * (1 - eased(n, t - BUZZ.out, t - BUZZ.clear))
}
// how far the look has gone to the pair of him and his cup: all the way from a frame before the blow and on (the view ends after the blow's stand)
const buzzCup = (take: Take, n: number): number => { const t = at(take, 'triple'); return eased(n, t - BUZZ.turn, t - 1) }
// the middle between him and the crown of the cup that kicks him, on the blow's frame
const buzzPair = (take: Take): V3 => {
  const b = ball(take, at(take, 'triple'))
  let cup: V3 = b, far = Infinity
  for (const u of table.bumpers) { const d = Math.hypot(u.c[0] - b[0], u.c[1] - b[1]); if (d < far) { far = d; cup = [u.c[0], u.c[1], floorZ(u.tier) + BUZZ.crown] } }
  return mix3(b, cup, BUZZ.share)
}
// VIEW 5 WITH THE CUPS' SIGN (rulings T127 by 1 and T130 j 3; switch `view05Sign`, off until it is read): the lens draws back from the door on
// the frame he is thrown, to a place high over the Office from which the three cups and the coffee machine with its sign stand whole under him
// as he flies down at them, and it holds that place through his first blows on the cups; then it goes in to the cups as before.
const COFFEE = {
  // where the wide picture looks (balls) and where its lens stands from that point
  look: [MID + 2.5, Y1 + 3.3, G1 + 0.5] as V3, off: [0.4, 3.2, 7.4] as V3,
  // frames from the throw until the lens is there; frames after the landing that it holds; frames over which it then goes in
  in: 8, hold: 18, out: 30
}
export const VIEW05_SIGN: boolean = (SWITCHES as unknown as Record<string, unknown>).view05Sign === true
const coffeeWide = (take: Take, n: number): number => {
  const land = at(take, 'office')
  return eased(n, at(take, 'doorThrow'), at(take, 'doorThrow') + COFFEE.in) * (1 - eased(n, land + COFFEE.hold, land + COFFEE.hold + COFFEE.out))
}
const cupsHigh = (take: Take, n: number): View => {
  const l = at(take, 'storm')
  const land = at(take, 'office')
  // it presses in from the moment it has drawn back, through the storm's first lightning and on (not one long look at the same three cups)
  const k = eased(n, land + CUPS.after + CUPS.back, l + CUPS.close)
  // Its place and its LOOK go together with him, evened over his throws: the look point and the lens's place are one stiff pair, so the picture's
  // upright never wheels round him as he is thrown from cup to cup; he moves in the frame, the frame does not turn.
  const c0 = mix3(CUPS.mid, evened(take, n, CUPS.even), CUPS.travel)
  const off0 = mix3(mix3(CUPS.landed, CUPS.far, eased(n, land + CUPS.after, land + CUPS.after + CUPS.back)), CUPS.near, k)
  const c = VIEW05_CUP ? mix3(c0, buzzPair(take), buzzCup(take, n)) : c0
  const off = VIEW05_NEAR ? mix3(off0, BUZZ.tight, buzzTight(take, n)) : off0
  if (VIEW05_SIGN) {
    const w = coffeeWide(take, n)
    return keep({ eye: add(mix3(c, COFFEE.look, w), mix3(off, COFFEE.off, w)), at: mix3(c, COFFEE.look, w), fov: CUPS.fov, sharp: ball(take, n), open: 0 }, ball(take, n))
  }
  return keep({ eye: add(c, off), at: c, fov: CUPS.fov, sharp: ball(take, n), open: 0 }, ball(take, n))
}
// THE ONE MOVE from the door into the cups (T37 point 5): from a few frames before he lands to a few after, the lens goes from the door view's place to
// the cups' place, its look held on him the whole way.
const doorToCups = (take: Take, n: number): View => {
  const land = at(take, 'office')
  const k = VIEW05_SIGN ? eased(n, at(take, 'doorThrow'), at(take, 'doorThrow') + COFFEE.in) : eased(n, land - CUPS.before, land + CUPS.after)
  const d = doorPress(take, n)
  if (k <= 0) return d
  const c = cupsHigh(take, n)
  if (k >= 1) return c
  // both are stiff pairs (the look on the point the lens stands over), so the place and the look are mixed each with its own: the picture's upright
  // does not wheel on the way over (a look aimed at him from a lens passing over him did, 25 degrees and back)
  const b = ball(take, n)
  return keep({ ...mixView(d, c, k), sharp: b, open: 0 }, b)
}
// The view set over to the side, lens and look together, so that the point stands `x` of the picture's width across; nothing turns.
const across = (v: View, p: V3, x: number): View => {
  const look = unit(sub(v.at, v.eye)), right = unit([-look[1], look[0], 0] as V3)
  const deep = (p[0] - v.eye[0]) * look[0] + (p[1] - v.eye[1]) * look[1] + (p[2] - v.eye[2]) * look[2]
  const wide = 2 * deep * half(v.fov) * (16 / 9)
  const set = (side: number): View => { const o = mul(right, side); return { ...v, eye: add(v.eye, o), at: add(v.at, o) } }
  const was = seen(v, p)
  if (!was.ahead || !(deep > 0)) return v
  // (once more by what is still missing, so that he stands on the place to the pixel)
  const first = -(x - was.x) * wide, got = seen(set(first), p)
  return set(got.ahead ? first - (x - got.x) * wide : first)
}
// ON A TAKE THAT NAMES THE BACK TO START the door's view carries him across the picture while the door throws him back, from where it has him
// to `carry` of the width (AGAIN), there by the lane's mouth's blow and through its stand: the cut to the cup then lands him where the cup's
// picture has the table on both sides of him, and not at its left with the dark beyond the table's wall at its right. No further across than
// `carry`: beyond it the door's own picture runs off the table's left wall (seen on drawn frames); the cup's view takes him the rest.
export const doorView = (take: Take, n: number): View => {
  const v = doorToCups(take, n)
  if (!BACK_TO_START || n >= at(take, 'leap1') || n <= at(take, 'doorBack')) return v
  const b = ball(take, n), s = seen(v, b)
  return s.ahead ? across(v, b, mix(s.x, AGAIN.carry, eased(n, at(take, 'doorBack'), at(take, 'laneMouth')))) : v
}
// BACK TO START (ruling T130 bd 1), on a take that names it (./take.ts BACK_TO_START; a take without the names gives these views no frame). Two
// cuts leap time while he is in the open lane, and each lands on a picture the film has shown before, so where he now is is read at once:
// THE CUP AGAIN, from the first leap to the second: the first go's own picture of the cup under the plunger's blow, lane and rod and cup as they
// stood, he coming down the lane into it. The lens creeps on along the first go's way from the catch to the blow, so it is not at rest.
// THE LANE AGAIN, from the second leap to the lane's second end: the first go's ride behind him, read at the frame he was at the same place of
// the lane (the two ends of the lane are the names that match them), and set over by the little he is off that place now.
// THE DOOR AGAIN, from the lane's second end: the door's view on his second go's names.
const AGAIN = {
  // let go by the door, the pair goes this share of the way to the place the lane's mouth strikes him
  back: 0.7,
  // HE LANDS WHERE THE EYE ALREADY IS (ruling T131 bu 2): on the cut to the cup he stands at the place of the picture he had on the door's
  // last frame (never nearer an edge than `edge`), no smaller than `size` of the height; from there he and the glass go evenly to the first
  // go's own picture, which stands by the name `home`
  edge: 0.12, size: 0.18, home: 'cupCatch2' as keyof typeof NAMES,
  // THE RIDE NEVER WHEELS FASTER THAN THIS (ruling T131 bu 3; degrees a frame, about him): the first go's ride swings round the lane's two
  // bends as fast as he rounds them; here its turn is evened over `even` frames either side and then held to the limit, so it begins before
  // the bend and ends after it
  turn: 3.2, even: 5,
  // from so many frames before the lane's second end the ride turns no more; his place is evened over so many frames either side while it goes with him
  hold: 10, soft: 3,
  // on the cut to the cup he may land this far (of the picture's width) from where he was, toward the first go's place
  near: 0.07,
  // the cut into the lane's ride gives up his place of the cup's last frame over so many frames
  join: 10,
  // THE CUP'S VIEW ON HIS SECOND GO: the eye drawn back so many balls along its look; the glass never wider than so many degrees; his place of
  // the picture in the cup (across, down), how far down the picture he is on the frame before the lane's cut, and how far across the
  // door's view carries him before the cut to the cup
  rise: 4, wide: 40, cup: [0.76, 0.28] as [number, number], leave: 0.2, carry: 0.68,
  // on the cut to the cup he is this share of the height (an eighth or more, ruling T130 r), growing evenly to `size` by the catch: at the
  // smaller size the lane's whole foot is in the picture from the cut, and the knob is seen going back
  small: 0.13,
  // THE PICTURE NEVER RUNS OFF THE MACHINE'S FOOT OR OVER ITS HEAD (found on drawn pictures): the lowest edge of the machine's front as the
  // cup's lens sees it (balls down the table, balls under the page's face; read `span` balls apart) is kept this share of the height under the picture's foot; the
  // outer edge of the rail at the table's head (the first floor's own line in the layout; beyond it lies a dark gap before the marquee) is
  // kept this share of the height over the picture's top
  foot: [50.05, -7.8] as [number, number], span: 6, under: 0.02, over: 0.02,
  // the lane's last stretch: the share of its distance beside him the lens keeps by the cut, how many balls it rises, and how many degrees it comes round him
  close: 0.5, lift: 2.5, round: 50,
  // the lane's high crane: balls down the table from him, balls over him, and its glass in degrees. HIGH, NARROW AND ALMOST STRAIGHT DOWN:
  // round the top bend he rides high in the picture, so the lens hangs down the table of him by the height of the picture over him; from
  // lower, wider or further down the table HQ's roof comes between and hides him there (seen on drawn frames)
  south: 0.1, high: 10, glass: 30
}
export const cupAgain = (take: Take, n: number): View => {
  const from = at(take, 'leap1'), to = at(take, 'leap2'), home = at(take, AGAIN.home), blow = at(take, 'plungerBlow2')
  const b = ball(take, n)
  // THE EYE (ruling T131 cx 1): the first go's, drawn back along its own look by `rise` balls. The first go's eye hangs over the plunger's knob,
  // so the rod's draw is under the picture's edge; from further back and higher the lane's foot, the cup, the rod and the knob at full draw
  // lie in one picture below him
  const ride = (k: number): View => {
    const w = wakingRide(take, mix(at(take, 'cupCatch'), at(take, 'plungerBlow'), share(k, from, to)))
    return { ...w, eye: add(w.eye, mul(unit(sub(w.eye, w.at)), AGAIN.rise)) }
  }
  const v = ride(n)
  // HIS SIZE IS HELD: the glass is as wide as shows him `size` of the height, and never wider than `wide`; so it opens as he falls toward the
  // lens and closes again as the blow sends him away
  const s0 = seen({ ...v, at: b }, b)
  if (!s0.ahead) return keep(v, b)
  const fov = Math.min(AGAIN.wide, (Math.atan((half(v.fov) * s0.ball) / mix(AGAIN.small, AGAIN.size, eased(n, from, home))) * 360) / Math.PI)
  // HIS PLACE: on the cut where he was in the door's last picture (never nearer an edge than `edge`); from there evenly to the cup's place
  // by the name `home`; there through the blow and its stand; then up the picture as he leaves
  const was = seen(doorView(take, from - 1), ball(take, from - 1))
  const inside = (x: number): number => Math.max(AGAIN.edge, Math.min(1 - AGAIN.edge, x))
  const land: [number, number] = was.ahead ? [inside(was.x), inside(was.y)] : AGAIN.cup
  const k = n <= home ? eased(n, from, home) : 1, out = eased(n, blow, to - 1)
  const x = mix(land[0], AGAIN.cup[0], k), y = mix(mix(land[1], AGAIN.cup[1], k), AGAIN.leave, out)
  // ACROSS THE PICTURE HE IS SET BY THE LENS'S PLACE, NOT BY ITS TURN: the look is aimed with him in the picture's middle across, and lens and
  // look are then set over together to the side by as many balls as put him at his place; so the table's foot lies level in every picture
  // and the lane stands upright (a look turned to the side from this high over him tips the whole table in the picture)
  const placed = (down: number): View => {
    // (the look goes straight up the table, from the lens's place brought across to his line: the table's foot then lies level)
    const e0: V3 = [b[0], v.eye[1], v.eye[2]]
    const mid = aim(e0, b, 0.5, down, fov)
    const look = unit(sub(mid, e0)), right = unit([-look[1], look[0], 0] as V3)
    const deep = (b[0] - e0[0]) * look[0] + (b[1] - e0[1]) * look[1] + (b[2] - e0[2]) * look[2]
    const wide = 2 * deep * half(fov) * (16 / 9)
    const set = (side: number): View => { const o = mul(right, side); return { ...v, fov, eye: add(e0, o), at: add(mid, o) } }
    // (once more by what is still missing, so that on the cut he stands on the door's last place to the pixel)
    const first = -(x - 0.5) * wide, got = seen(set(first), b)
    return set(got.ahead ? first - (x - got.x) * wide : first)
  }
  // THE MACHINE'S FOOT STAYS UNDER THE PICTURE'S FOOT: where his place would lift the foot into the picture (he near the cup, and after the
  // blow until he is well up the lane) he is set as much lower as keeps it out, never nearer the picture's foot than `edge`. So the lens
  // does not follow him down into the cup nor up out of it: he comes down the picture to the cup, stands, and on the blow goes up the
  // picture ahead of the lens. Read twice, since a lower place tips the look a little
  // (the foot's edge does not lie quite level in the picture: it is read at two places and carried to the picture's two sides, and the
  // higher side counts)
  const edgeAt = (w: View): number | null => {
    const p = seen(w, [b[0] - AGAIN.span, AGAIN.foot[0], AGAIN.foot[1]]), q = seen(w, [b[0], AGAIN.foot[0], AGAIN.foot[1]])
    if (!p.ahead || !q.ahead || q.x === p.x) return null
    const slope = (q.y - p.y) / (q.x - p.x)
    return Math.min(p.y + slope * (0 - p.x), p.y + slope * (1 - p.x))
  }
  let down = y
  for (let i = 0; i < 2; i++) {
    const f = edgeAt(placed(down))
    if (f !== null && f < 1 + AGAIN.under) down = Math.min(1 - AGAIN.edge, down + (1 + AGAIN.under - f))
  }
  return placed(down)
}
// The first go's ride at the frame he was at the same place of the lane, set over by the little he is off that place now. The first go's ride
// ends on the lane's end and wheels hard into it; this one goes on past the lane's second end to the cut (./take.ts door2Cut), and from `hold`
// frames before that end it is laid anew: the lens goes with him (his place evened, so a blow moves him in the picture and not the lens)
// and comes round him evenly, from where it rides to the place behind him on his way to the slingshot, which keeps it out of HQ's tower;
// his place in the picture goes evenly to the place he will have in the door's view on the cut, so the cut lands him where the eye is.
const laneOnce = (take: Take, n: number, turn = 0): View => {
  const end = at(take, 'door2'), cut = door2Cut(take), stay = end - AGAIN.hold
  const first = (f: number): View => {
    // (the frame of the first go on which he was at this place: counted back from the lane's end)
    const m = f - (end - at(take, 'door'))
    const v = laneCrane(take, m), d = sub(ball(take, f), ball(take, m))
    return { ...v, eye: add(v.eye, d), at: add(v.at, d), sharp: ball(take, f) }
  }
  if (n <= stay) {
    // THE CUT INTO IT lands him where the eye is: the place he had on the cup's last frame (or `near` from it), given up evenly over `join` frames
    const open = at(take, 'leap2'), w = first(n)
    if (n >= open + AGAIN.join || n < open) return w
    const was = seen(cupAgain(take, open - 1), ball(take, open - 1)), own = seen(first(open), ball(take, open)), s = seen(w, ball(take, n))
    if (!was.ahead || !own.ahead || !s.ahead) return w
    const inside = (x: number): number => Math.max(AGAIN.edge, Math.min(1 - AGAIN.edge, x))
    const far = Math.hypot(own.x - was.x, ((own.y - was.y) * 9) / 16), step = far > 0 ? Math.min(1, AGAIN.near / far) : 0
    const k = 1 - share(n, open, open + AGAIN.join)
    return { ...w, at: aim(w.eye, ball(take, n), s.x + (inside(mix(was.x, own.x, step)) - own.x) * k, s.y + (inside(mix(was.y, own.y, step)) - own.y) * k, w.fov) }
  }
  const v = first(stay), b = ball(take, n), c0 = evened(take, stay, AGAIN.soft), c = evened(take, n, AGAIN.soft)
  if (cut <= end) return { ...v, eye: add(v.eye, sub(c, c0)), at: add(v.at, sub(c, c0)), sharp: b }
  // THE LAST STRETCH CLIMBS (the cut waits for the slingshot's blow): the lens keeps its side of him, comes in over him to `close` of its
  // distance and rises `lift` balls, evenly from `stay` to the cut; the glass narrows by what he would lose, so his size is held. So it goes
  // down HQ's west side above him and never round into the tower, and it ends near the place the door's view looks from
  // (`turn`: the angle the evened ride is behind this one about him, handed in by laneAgain; the lens's side of him is turned by it)
  const g = eased(n, stay, cut), e0 = sub(v.eye, c0), f = mix(1, AGAIN.close, g)
  // (and from `soft` frames before the lane's end it comes round him by `round` degrees, away from HQ's west face toward the side the door's
  // view looks from; not sooner, or it would pass over HQ's north edge)
  const a = turn + (AGAIN.round * Math.PI * eased(n, end - AGAIN.soft, cut)) / 180
  const e: V3 = [e0[0] * Math.cos(a) - e0[1] * Math.sin(a), e0[0] * Math.sin(a) + e0[1] * Math.cos(a), e0[2]]
  const eye: V3 = [c[0] + e[0] * f, c[1] + e[1] * f, c[2] + e[2] + AGAIN.lift * g]
  const s = seen(v, ball(take, stay)), now = seen({ ...v, eye, at: b }, b), land = seen(doorAgain(take, cut), ball(take, cut))
  const fov = s.ahead && now.ahead && now.ball < s.ball ? (Math.atan((half(v.fov) * now.ball) / s.ball) * 360) / Math.PI : v.fov
  const k = share(n, stay, cut)
  const [x, y] = land.ahead && s.ahead ? [mix(s.x, land.x, k), mix(s.y, land.y, k)] : [s.x, s.y]
  // (the look is laid on his EVENED place: round the lane's end and on the slingshot's blow he moves in the picture and the lens does not swing)
  return { ...v, eye, fov, at: aim(eye, c, x, y, fov), sharp: b }
}
// the way a view looks over the board, as an angle; a view turned about the upright through a place
const facing = (v: View): number => Math.atan2(v.at[1] - v.eye[1], v.at[0] - v.eye[0])
const turned = (v: View, c: V3, a: number): View => {
  const cos = Math.cos(a), sin = Math.sin(a)
  const round = (p: V3): V3 => [c[0] + (p[0] - c[0]) * cos - (p[1] - c[1]) * sin, c[1] + (p[0] - c[0]) * sin + (p[1] - c[1]) * cos, p[2]]
  return { ...v, eye: round(v.eye), at: round(v.at) }
}
// THE LANE AGAIN, AS IT IS LAID NOW (rulings T131 bu 2 and 3): a lens behind him cannot round the lane's two bends at `turn` degrees a frame
// (the first go's ride wheels three times as fast there, and held to the limit it falls behind, over HQ's roof, which then hides him: seen on
// drawn frames). So on a take whose cut into the door's view waits for the slingshot's blow the lane's second go is ONE HIGH CRANE THAT DOES
// NOT TURN: the lens goes with his evened place, `south` balls down the table from him and `high` balls over him, looking up the table and
// down on him as the door's view does, the glass at `glass` degrees. The table streams under him; he goes round the bends in the picture.
// His place in the picture goes evenly from where the cup's last frame had him to where the door's view will have him on its cut.
const laneCraneAgain = (take: Take, n: number): View => {
  const from = at(take, 'leap2'), cut = door2Cut(take), b = ball(take, n)
  // (his evened place, over no more frames either side than this ride has had: the frames before the leap are another place of the table)
  const c = evened(take, n, Math.max(0, Math.min(AGAIN.soft, Math.floor(n - from))))
  const was = seen(cupAgain(take, from - 1), ball(take, from - 1)), land = seen(doorAgain(take, cut), ball(take, cut))
  const k = share(n, from, cut)
  const [x, y] = was.ahead && land.ahead ? [mix(was.x, land.x, k), mix(was.y, land.y, k)] : [0.5, 0.5]
  // THE LOOK NEVER TURNS: one way of looking, up the table and down; the lens is set over so that his evened place falls at (x, down)
  const far = Math.hypot(AGAIN.south, AGAIN.high), look: V3 = [0, -AGAIN.south / far, -AGAIN.high / far], up: V3 = [0, -AGAIN.high / far, AGAIN.south / far]
  const t = half(AGAIN.glass), tx = (x - 0.5) * 2 * t * (16 / 9)
  const placed = (down: number): View => {
    const ty = (0.5 - down) * 2 * t, eye = sub(c, mul(add(add(look, [tx, 0, 0]), mul(up, ty)), far))
    return { eye, at: add(eye, mul(look, far)), fov: AGAIN.glass, sharp: b, open: 0 }
  }
  // THE TABLE'S HEAD STAYS OVER THE PICTURE'S TOP: round the lane's top bend the lens goes no further up the table than shows the head
  // rail's outer edge at the picture's top, so he rides the bend high in the picture (never nearer its top than `edge`) and comes down it
  // as he rolls on
  const head = seen(placed(y), [c[0], Y0, 0])
  const down = head.ahead && head.y > -AGAIN.over ? Math.max(AGAIN.edge, y - (head.y + AGAIN.over)) : y
  return keep(placed(down), b)
}
export const laneAgain = (take: Take, n: number): View => {
  if (door2Cut(take) > at(take, 'door2')) return laneCraneAgain(take, n)
  const from = at(take, 'leap2'), wide = AGAIN.even, limit = (AGAIN.turn * Math.PI) / 180
  const near = (a: number, to: number): number => a + 2 * Math.PI * Math.round((to - a) / (2 * Math.PI))
  // the ride's own facing on every whole frame from `wide` before the cut into it to `wide` after n (a sum over the take; no memory)
  const last = Math.max(from, Math.floor(n)) + 1
  const own: number[] = []
  // (from `hold` before the lane's second end the ride's own facing is the one it has there: it turns no more)
  const end = at(take, 'door2'), stay = end - AGAIN.hold, climbs = door2Cut(take) > end
  const ride = (f: number): number => facing(laneOnce(take, Math.min(f, stay)))
  for (let f = from - wide; f <= last + wide; f++) own.push(own.length ? near(ride(f), own[own.length - 1]!) : ride(f))
  const evenedAt = (f: number): number => {
    let sum = 0
    for (let i = 0; i <= 2 * wide; i++) sum += own[f - from + i]!
    return sum / (2 * wide + 1)
  }
  // held to the limit from the cut on: each frame it goes toward the evened facing by no more than the limit
  let held = evenedAt(from), before = held
  for (let f = from + 1; f <= last; f++) {
    before = held
    held += Math.max(-limit, Math.min(limit, evenedAt(f) - held))
  }
  const facingNow = mix(before, held, Math.max(0, Math.min(1, n - (last - 1))))
  const b = ball(take, n)
  // (the last stretch, where it climbs, is laid about his evened place with the turn handed in; the ride before it is turned about him)
  if (n > stay && climbs) return keep(laneOnce(take, n, facingNow - near(ride(n), facingNow)), b)
  const v = laneOnce(take, n)
  return keep(turned(v, b, facingNow - near(facing(v), facingNow)), b)
}
export const doorAgain = (take: Take, n: number): View => doorView(secondGo(take), n)
export const cups = (take: Take, n: number): View => doorToCups(take, n)

// VIEW 6, THE SECOND FALL (shots 2.4, 2.5 and 3.1: ONE view from the triple kick to the firehouse's kick; rulings T32, T33, T35). The cut into it is on
// the triple kick's own frame. He comes at the lens between the dead Office flippers; the lens stands high over the Office's edge to one side of his
// line and gives way before him: it goes over the edge and down the table as he comes, looking back up, so that the dead left flipper with its ring
// stays in the frame above him and falls away. On the right Street slingshot's crack it SWINGS with him and travels left with him across the Street,
// and comes to rest before the firehouse's front as the door shuts on him, the door in the middle of the frame. Through the hold it stands there and
// shakes on the two thumps and on nothing else. Its places hang on HIS place, not on frames: the crack is found as the frame he is farthest down
// the table between the two names (the take has no name for it yet).
const FALL = {
  // The lens's places, high and ahead of him down the table, looking back up (pin_s02's model, SEEN by him on an every-frame strip): as he is kicked,
  // as he goes over the edge, on the crack, and at rest before the firehouse's front.
  kick: [MID + 2.4, Y1 + 11.4, G1 + 2.8] as V3, edge: [MID + 2.8, Y2 + 4.6, G2 + 3.2] as V3, crack: [MID + 2.4, Y2 + 10.9, G2 + 3.2] as V3,
  // AT REST (T59 f, ruled again by what the view must show): 10 degrees off the house's front on his right, 18 above him, 5 balls from him. From
  // there the mouth stands at its full width, the leaf's foot crosses his glass a third of a ball above his middle, and the Student Loans plate he
  // has struck stands past his left rim (MEASURED by projection: from 30 degrees off the front he hides it, from his left the bank does)
  rest: [MID - 4.2, Y2 + 8.9, G2 + 2.05] as V3, fov: 36, fovCrack: 42,
  // the swing is over so many frames BEFORE the slam, so that nothing brakes on the slam's own frame; the creep is under way by then
  early: 3, start: 0.25,
  // his places down the table at which it stands on the first three (he turns back a little short of the third)
  kickY: Y1 + 3.85, edgeY: Y1 + 11.25, crackY: Y2 + 6.0,
  // the look leans from him toward the dead left Office flipper, more as he falls away from it, so that the flipper stays in the frame above him
  // (T35 b). Over the last frames before the crack the lean is given up for a wider glass (so many degrees more), so that the right Street
  // slingshot stands whole under him as he strikes it and the flipper's tip is still in the picture above (T32 b); and the lens draws `back` by so
  // much, down the table and up, since from nearly over the slingshot no glass holds both
  lean: 0.12, leanFar: 0.42, leanCrack: 0.06, wider: 8, widen: [12, 2] as [number, number], back: [0, 1.4, 0.5] as V3, flipper: [MID - 2.1, Y1 + 9.6, G1 + 0.3] as V3, door: [5.0, Y2 + 3.85, G2 + 0.6] as V3,
  // ACROSS THE CRACK he is held in his place in the frame: from so many frames before it the look is aimed on his true place, and his place in the
  // picture glides from where he was to his place in the hold, reached so many frames after it. The look stays on him to the end: it stops when he
  // is stopped and not before, and through the hold it holds him there while the lens creeps
  holdFrom: 3, holdTo: 10, mid: [0.5, 0.56] as [number, number],
  // on the way to the rest he sinks to so far down the picture, so that the firehouse's roof with its beacon stands whole over him in the hold
  low: 0.64,
  // the stop at the plate (T70 a): the look's pace along his line as he is stopped, in balls a frame; how many frames it runs on past him and by how
  // many it is back; `brake` takes the swing's last frame down to that pace
  on: 0.16, past: 4, home: 10, brake: 0.07,
  shake: 0.06, shakeFrames: 9, creep: 0.1
}
const crackFrame = (take: Take): number => {
  let best = at(take, 'triple')
  let most = -Infinity
  for (let n = at(take, 'triple'); n <= at(take, 'slam'); n++) {
    const y = take.ballAt(n).y
    if (y > most) { most = y; best = n }
  }
  return best
}
// How far down the table he has come, evened, as a share of the way from the kick's place to the crack's; it never goes back, so the lens does not
// jump on the crack and does not retreat after it
const fallShare = (take: Take, n: number): number => {
  const from = at(take, 'triple')
  const to = at(take, 'slam')
  let now = -Infinity
  for (let j = from; j <= Math.min(n, to); j++) now = Math.max(now, evened(take, j, 2)[1])
  return Math.max(0, Math.min(1, (now - FALL.kickY) / (FALL.crackY - FALL.kickY)))
}
// a curve through three places: p0 at u 0, p1 at u m, p2 at u 1
const through = (p0: V3, p1: V3, p2: V3, m: number, u: number): V3 => {
  const l0 = ((u - m) * (u - 1)) / (m * 1)
  const l1 = (u * (u - 1)) / (m * (m - 1))
  const l2 = (u * (u - m)) / (1 - m)
  return add(add(mul(p0, l0), mul(p1, l1)), mul(p2, l2))
}
// the fall's lens and its look by the lean alone, as it is before the crack's hold
const fallLean = (take: Take, n: number): { eye: V3; at: V3; fov: number } => {
  const c = evened(take, n, 2)
  const crack = crackFrame(take)
  const slam = at(take, 'slam')
  const arrive = slam - FALL.early
  const u = fallShare(take, n)
  const m = (FALL.edgeY - FALL.kickY) / (FALL.crackY - FALL.kickY)
  const before = through(FALL.kick, FALL.edge, FALL.crack, m, u)
  // FROM THE CRACK IT GOES WITH HIM AT HIS PACE (T94 h): its way to the rest is his own way from the crack to the plate, share for share, so it
  // does not slow before he does; only its first steps off the crack are eased in (over the first `start` of the way)
  const whole = len(sub(ball(take, slam), ball(take, crack))) || 1
  const gone = n <= crack ? 0 : n >= slam ? 1 : Math.min(1, len(sub(ball(take, n), ball(take, crack))) / whole)
  const s = FALL.start
  const k = gone < s ? (gone * gone) / (2 * s) / (1 - s / 2) : (gone - s / 2) / (1 - s / 2)
  const late = eased(n, crack - FALL.widen[0], crack - FALL.widen[1])
  // through the hold it creeps in on the firehouse's mouth, so the picture is never still and never jumps (T50 point 1)
  const eye = mix3(mix3(add(before, mul(FALL.back, late)), FALL.rest, k), FALL.door, FALL.creep * share(n, arrive - FALL.early, at(take, 'kick')))
  // the glass widens toward the crack, where he and the flipper above him are farthest apart in the frame, and closes again on the way to the rest
  const fov = mix(mix(FALL.fov, FALL.fovCrack, u) + FALL.wider * late, FALL.fov, k)
  return { eye, at: mix3(c, FALL.flipper, mix(mix(FALL.lean, FALL.leanFar, u), FALL.leanCrack, late)), fov }
}
// THE STOP AT THE PLATE (T70 a, T77 b): how far along his line the look stands from the place he is stopped at, in balls, behind it (less than 0) or
// past it. The lens does NOT stop with him: its swing is over `early` frames before the slam, from there the look drifts on at the pace `on` while
// he comes at the plate in a quiet picture and is stopped in it; it runs on past him `past` frames more, slowing, and is back by `home` frames after
const fallPast = (t: number): number => {
  const peak = (FALL.on * FALL.past) / 2
  if (t <= 0) return FALL.on * t - FALL.brake * Math.max(0, -t - (FALL.early - 1)) ** 2
  if (t <= FALL.past) return peak * (1 - (1 - t / FALL.past) ** 2)
  return peak * (1 - eased(t, FALL.past, FALL.home))
}
// the place the look is laid on from the swing's end: his place of rest at the plate, moved along his line by fallPast
const fallMark = (take: Take, n: number): V3 => {
  const slam = at(take, 'slam')
  const r = ball(take, slam)
  const d = sub(r, ball(take, slam - FALL.early))
  const flat = unit([d[0], d[1], 0])
  return add(r, mul(flat, fallPast(n - slam)))
}
// VIEW 6 WHERE THE FIREHOUSE HAS ITS OWN VIEW (rulings T117 E, T113 c and h): CLOSE AND LOW, DOWN THE TABLE OF HIM, so that the highway's wire
// ramp, its hoops and its trestles stand BEHIND him and none before him, and he is a fifth of the height and over. The lens goes with him at his
// own pace: its place is his own place, evened, and a heading, a height and a distance from it; the look is laid on his true place, so he is steady
// in the picture. It backs away before him as he comes down the Office and falls off its edge, a little to the table's right of his way, where both
// of the highway's tall trestles are behind him; as he runs at the slingshot it backs off to the left of his way, clear of the slingshot's plate;
// as he is thrown along the Street it comes round before him, down the table of him and lower, so that the ramp's rails pass above and to the left
// of his glass until he is at the highway's foot. AT THE FOOT HE GOES THROUGH THE RAMP'S THROAT (its wires within a fifth of a ball of his middle,
// ruling T113 q): no lens clears his glass there; this one keeps his arrow read with the wires behind its barb, on two of the film's pictures and
// no more. From there it closes on him, over the left slingshot, toward the place the firehouse's view takes him from at the mouth.
const NEAR = {
  // its glass; his place evened over so many frames either side (before the kick: the kick's own place)
  fov: 54, even: 3,
  // heading (degrees from straight down the table toward the table's right; less than none: toward its left), degrees over him, balls from him:
  // through the fall; at the slingshot's crack; at the highway's foot; at the mouth, where the firehouse's view takes over
  fall: [32, 12, 3.2] as V3, crack: [-24, 14, 4.2] as V3, foot: [-10, 7, 4.2] as V3, mouth: [6, 12, 3.0] as V3,
  // he is at the highway's foot on the first frame his glass is over the ramp's first leg: so many balls to the right of the ramp's foot
  reach: 1.25,
  // where he stands in the picture: across through the fall, across on the run to the mouth (room before him), and how far down
  across: [0.5, 0.56] as [number, number], down: 0.58
}
const HIGHWAY_FOOT = railOf('highway').points[0]!
const fallNear = (take: Take, n: number): View => nearBy(take, n, crackFrame(take), at(take, 'house'))
// (the same view with the crack's frame and the frame it ends on given by the caller)
const nearBy = (take: Take, n: number, crack: number, mouth: number): View => {
  const kick = at(take, 'triple'), land = at(take, 'streetLand')
  // the frame he is at the highway's foot: the first after the crack on which he is that near it (the mouth's own frame if he never is)
  let foot = mouth
  for (let i = crack + 1; i < mouth; i++) if (ball(take, i)[0] <= HIGHWAY_FOOT[0]! + NEAR.reach) { foot = i; break }
  let c: V3 = [0, 0, 0]
  for (let i = -NEAR.even; i <= NEAR.even; i++) c = add(c, ball(take, Math.max(kick, n + i)))
  c = mul(c, 1 / (2 * NEAR.even + 1))
  const round = mix3(mix3(mix3(NEAR.fall, NEAR.crack, eased(n, land, crack)), NEAR.foot, eased(n, crack, foot)), NEAR.mouth, eased(n, foot, mouth))
  const eye = roundHim(c, round)
  const b = ball(take, n)
  const own: View = { eye, at: aim(eye, b, mix(NEAR.across[0], NEAR.across[1], eased(n, crack, crack + 6)), NEAR.down, NEAR.fov), fov: NEAR.fov, sharp: b, open: 0 }
  return keep(own, b)
}
// VIEW 6 WITH THE SIGN (rulings T127 bu 2, T127 bx a, T130 r and T130 ai 2; its own switch `view06Sign`): HE IS FOUND FIRST, the sign second.
// Down the Office and off its edge the view is the near one above, to the last figure: he is large and the highway's wires stand behind him.
// From his landing on the Street the lens draws back and up, away down the table, and on the slingshot's crack it STANDS far before the Street
// and high: the slingshot that strikes him at the picture's right, he on it, the firehouse and its sign whole at the left, and the highway's
// ramp behind him, never before him (he runs along the Street on the lens's side of it). It stands there to the firehouse's cut while he
// flies across the picture at the firehouse: a lens that travels smears the sign's letters, a lens that stands lets them be read (seen on
// drawn frames: every way of coming in on him either smears the sign or throws him back across the picture against his flight). The cut
// into the firehouse's view is the one the scene has there already. The sign is a plate on the roof's front that leans back and faces the
// player's end of the table: from before the Street and from over it, it is read. On the crack the look bisects the sign and him; the glass
// is just so wide that both stand inside, measured across the picture.
const SIGNV = {
  // the sign's middle (balls)
  mid: [4.5, Y2 + 3.54, G2 + 2.12] as V3,
  // where the lens stands on the slingshot's crack
  wide: [11, Y2 + 11.5, G2 + 5.0] as V3,
  // the glass: its narrowest and widest, and how far from the picture's middle the sign's middle and he stand (of half the picture's WIDTH)
  fov: [20, 54] as [number, number], fit: 0.64,
  // where the middle between the two stands in the picture
  across: 0.47, down: 0.5,
  // his place on the crack evened over so many frames either side
  even: 2
}
// OFF unless the scene's switches say `view06Sign = true` (the line in ../../switches.ts is the wiring helper's); off, every figure is as before
export const VIEW06_SIGN: boolean = (SWITCHES as unknown as Record<string, unknown>).view06Sign === true
// THE STREET'S ONE STANDING PICTURE WITH BOTH SIGNS (ruling T131 hg; scratch, its own switch `view06Both`, off): the police's sign over him on
// his blow at the police's wall and the firehouse's sign and doors across the Street, cause and answer in one picture with no cut. Seen from
// the front and high, the garage hides the police's sign (seen on drawn frames); so the lens stands LOW before the Street, a little to the
// police's side, at the height of the signs: the police's sign is then read between two turns of the garage's ramp, and he on his blow is
// an eighth of the height. The look bisects the two signs' outer ends; the glass is just so wide that both ends stand `fit` of half the width from the
// middle. The signs' places are read from the layout's two models (the sign's height and depth are the firehouse sign's own, above).
const BOTH = {
  // where the lens stands (balls)
  stand: [13, Y2 + 12, G2 + 2.6] as V3,
  // how far from the picture's middle the two signs' outer ends stand (of half the width), and where the middle between them stands
  fit: 0.91, across: 0.485, down: 0.24,
  // with the ball whole or unseen: how many film pictures before the right slingshot's crack the picture begins (0: after his leaving it)
  lead: 3
}
export const VIEW06_BOTH: boolean = (SWITCHES as unknown as Record<string, unknown>).view06Both === true
const bothStand = (): View | null => {
  const house = table.models.find((m) => m.id === 'street.firehouse'), police = table.models.find((m) => m.id === 'street.police')
  if (!house || !police) return null
  const right = police.signAt ? police.box[0] + police.signAt[0] + police.signAt[1] / 2 : police.box[0] + police.box[2]
  const a = unit(sub([house.box[0], SIGNV.mid[1], SIGNV.mid[2]], BOTH.stand)), b = unit(sub([right, SIGNV.mid[1], SIGNV.mid[2]], BOTH.stand))
  const apart = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
  const fov = (Math.atan(Math.tan(apart / 2) / (BOTH.fit * (16 / 9))) * 360) / Math.PI
  return { eye: BOTH.stand, at: aim(BOTH.stand, add(BOTH.stand, unit(add(a, b))), BOTH.across, BOTH.down, fov), fov, open: 0 }
}
const fallSign = (take: Take, n: number): View => {
  const land = at(take, 'streetLand'), crack = crackFrame(take), cut = houseCut(take)
  if (n <= land || crack <= land || cut <= crack) return fallNear(take, n)
  const b = ball(take, n)
  // the standing picture: the sign and his place on the crack (evened), each `fit` of half the width from the middle between them
  let c: V3 = [0, 0, 0]
  for (let i = -SIGNV.even; i <= SIGNV.even; i++) c = add(c, ball(take, Math.max(land, Math.min(cut, crack + i))))
  c = mul(c, 1 / (2 * SIGNV.even + 1))
  const toSign = unit(sub(SIGNV.mid, SIGNV.wide)), toHim = unit(sub(c, SIGNV.wide))
  const apart = Math.acos(Math.max(-1, Math.min(1, toSign[0] * toHim[0] + toSign[1] * toHim[1] + toSign[2] * toHim[2])))
  const fov = Math.max(SIGNV.fov[0], Math.min(SIGNV.fov[1], (Math.atan(Math.tan(apart / 2) / (SIGNV.fit * (16 / 9))) * 360) / Math.PI))
  const stand: View = { eye: SIGNV.wide, at: aim(SIGNV.wide, add(SIGNV.wide, unit(add(toSign, toHim))), SIGNV.across, SIGNV.down, fov), fov, sharp: b, open: 0 }
  // from the crack on it stands
  if (n >= crack) return keep(stand, b)
  // from the landing to the crack it draws back out of the near view, eased at both ends: the lens's place is mixed as a heading round him, a
  // height over him and a distance from him, and his place in the picture goes evenly from the one's to the other's, so the picture turns
  // evenly and he travels across it in one line, never let go
  const polar = (eye: V3): V3 => {
    const d = sub(eye, b), l = len(d) || 1
    return [(Math.atan2(d[0], d[1]) * 180) / Math.PI, (Math.asin(d[2] / l) * 180) / Math.PI, l]
  }
  const near = fallNear(take, n), k = eased(n, land, crack)
  const from = seen(near, b), to = seen(stand, b)
  const e = roundHim(b, mix3(polar(near.eye), polar(stand.eye), k)), f = mix(near.fov, stand.fov, k)
  return keep({ eye: e, at: aim(e, b, mix(from.x, to.x, k), mix(from.y, to.y, k), f), fov: f, sharp: b, open: 0 }, b)
}
// THE STREET THAT FIRES AT HIM (rulings T131 gg, hg, hp, hw; scratch, behind `view06Both`, off, and only on a take that names it): three
// pictures and two cuts, each cut on the first film picture after a blow's stand. To the right slingshot's crack the near view above, with the
// crack read by its name. From there THE ONE STANDING PICTURE WITH BOTH SIGNS, locked, through his blow on the police's wall and the steel
// ball's start to his last blow on the top wall. From there THE BATS' STANDING PICTURE, locked: both bats, the gap between their tips, both
// slingshots and the garage's foot, where the steel ball comes out and meets him over the right bat. A locked picture turns only if he would
// leave it (found outranks the sign, ruling T130 r).
const BATS = {
  // where the lens stands and the place it looks at (balls), and its glass
  stand: [MID, Y2 + 12.4, G2 + 7.5] as V3, look: [MID, Y2 + 8.2, G2] as V3, fov: 44,
  // with the later cut the picture stands this share of its height higher (less of the apron's board along its foot)
  lift: 6 / 540,
  // and this share where the Street's end cuts away from this picture before the slingshot's blow: the board is then under the picture's
  // foot, and the steel ball is whole in the picture to its last frame
  liftCut: 20 / 540,
  // with its own word: the share of its height the picture shows more along its foot by its last blow, the top edge held (the steel ball's
  // round then stands a little over the picture's foot, and the apron's board under it stays a narrow band), and how many film pictures
  // after the click on the bat the lens still stands before it opens
  foot: 10 / 540, footAfter: 2,
  // how many film pictures before the steel ball meets him the picture begins, where it is cut to out of the nearer picture
  lead: 3
}
// THE SECOND CUT FALLS LATER (scratch, its own switch `view06CutLater`, off). Cut on the first film picture after his last
// blow on the top wall, the bats' picture had to tilt down with him for its first pictures, and a picture that tilts does not stand. On, the
// picture with both signs holds him all the way down from the top wall, growing as he comes at the lens, through the meeting with the steel
// ball and its stand; the cut falls on the first film picture after that stand, and the bats' picture is locked from its first frame. With
// the same word the bats' picture stands a little higher, so that less of the apron's pale board lies along its foot while the steel ball
// is still whole in the gap.
export const VIEW06_CUT_LATER: boolean = (SWITCHES as unknown as Record<string, unknown>).view06CutLater === true
// THE STREET'S END is the late views' own (./late): where that file answers with a standing picture for a frame of this view, that picture
// is the view; where it answers nothing (its words off, a take without its names, or a file that has no such answer) this file's views
// stand as they are. Asked of the file by name, so that any writing of it serves.
interface StreetEnd { streetEnd?: (take: Take, n: number) => View | null; streetEndFrames?: (take: Take) => { first: number } | null }
const streetEnd = (take: Take, n: number): View | null => (LATE as unknown as StreetEnd).streetEnd?.(take, n) ?? null
// (does the Street's end cut away from the bats' picture: it names the frame its first picture begins on, and answers on that frame)
const endCuts = (take: Take): boolean => {
  const f = (LATE as unknown as StreetEnd).streetEndFrames?.(take)
  return !!f && streetEnd(take, f.first) !== null
}
// THE STEEL BALL WHOLE TO THE PICTURE'S LAST FRAME (scratch, its own switch `view06SteelWhole`, off, and only on a take that names the click
// on the bat and the slingshot's blow after it, and only where the Street's end does not cut away before that blow). The steel ball rolls
// down to the drain while he flies off to the slingshot, and on the slingshot's blow its round all but touches the picture's foot. On, the
// glass opens so that the picture shows `foot` of its height more along its foot with its top edge held: eased from the end of the second
// film picture after the click to the slingshot's blow, so the lens stands on the click's frame and the two film pictures after it, and on
// the slingshot's blow; no cut moves. Off, the picture is as it was.
export const VIEW06_STEEL_WHOLE: boolean = (SWITCHES as unknown as Record<string, unknown>).view06SteelWhole === true
const batsStand = (take: Take, n: number): View => {
  const lifted = VIEW06_CUT_LATER || VIEW06_UNSEEN
  const cuts = endCuts(take)
  const more = lifted && VIEW06_STEEL_WHOLE && STREET_LAST_BLOWS && !cuts ? BATS.foot * eased(n, picturesAfter(at(take, 'click1'), BATS.footAfter) + 1, at(take, 'slingHazard')) : 0
  if (more <= 0) return { eye: BATS.stand, at: lifted ? aim(BATS.stand, BATS.look, 0.5, 0.5 + (cuts ? BATS.liftCut : BATS.lift), BATS.fov) : BATS.look, fov: BATS.fov, open: 0 }
  const fov = (Math.atan(Math.tan((BATS.fov * Math.PI) / 360) * (1 + more)) * 360) / Math.PI
  return { eye: BATS.stand, at: aim(BATS.stand, BATS.look, 0.5, (0.5 + BATS.lift) / (1 + more), fov), fov, open: 0 }
}
// THE STEEL BALL IS WHOLE IN THE PICTURE OR NOT SEEN, NEVER HALF, AND NO CUT FALLS ON THE FIRST FILM PICTURES AFTER A BLOW (scratch, its
// own switch `view06Unseen`, off, and only on a take that names the post under the police's sign and the two kicks after it). The ball
// climbs the highway's rail out of any picture that holds both signs, and a ball crosses a picture's edge over more than one film
// picture; so it crosses only while a cut has it out of sight. A blow is its frame and his leaving: a cut falls on the third film picture
// after a blow's stand at the soonest, or so far before a blow that blow and leaving share the new picture. Three pictures after the near
// view: both signs, through the post and his leaving it, the ball whole on the floor; a nearer picture of him between the signs and the
// slingshots and back down from the top wall, the rails and the ball out of it; the bats' picture, locked, from `lead` film pictures
// before the steel ball meets him, the ball whole in it from its first frame.
export const VIEW06_UNSEEN: boolean = (SWITCHES as unknown as Record<string, unknown>).view06Unseen === true
// (the third film picture after a blow's stand: the blow and two film pictures of his leaving are seen before it)
const leaving = (take: Take, blow: number): number => afterBlow(take, blow) + 4
// The nearer picture: the lens stands in ONE place south of the bats and only turns. His spot in the picture (across, down) is not
// fixed: it runs straight between knots set on named frames and on the film pictures after them. On the two film pictures after a kick
// the lens all but stands and HE moves in the picture; after that the lens catches him up in even steps while he goes on across the
// picture, so that no film picture's turn is more than three times the one before it and the picture's roll stays at or under two
// and a half degrees a film picture. Each slingshot is whole on its kick and the two film pictures after; the turned cap of the drain
// tube south of the apron stays under the picture's foot; the steel ball stays outside the picture. A plain sum over the take, no memory.
const NEARER = {
  stand: [8, Y2 + 15.25, G2 + 5.5] as V3, fov: 18,
  // his spot on the cut in
  cutIn: [0.42, 0.3],
  // his spot on a kick's frame and on each film picture after it, as far as the next blow: the first kick, then the second
  kick: [[0.287, 0.301], [0.467, 0.353], [0.622, 0.351], [0.684, 0.357], [0.726, 0.353]],
  kick2: [[0.75, 0.343], [0.639, 0.248], [0.547, 0.194], [0.513, 0.26], [0.507, 0.28]],
  // his spot on the top wall, on the second film picture after it, and `late` film pictures after it, from where it is held
  topWall: [0.5, 0.3], afterTopWall: [0.65, 0.35], last: [0.75, 0.3], late: 6
}
// (film pictures after a frame: the film shows the scene's even n)
const picturesAfter = (frame: number, count: number): number => (frame % 2 === 0 ? frame : frame - 1) + 2 * count
// (a row of spots laid on a frame and the film pictures after it, as far as `until`)
const row = (frame: number, spots: number[][], until: number): [number, number[]][] =>
  spots.map((s, i): [number, number[]] => [i === 0 ? frame : picturesAfter(frame, i), s]).filter(([f], i) => i === 0 || f < until)
const nearerStand = (take: Take, n: number, cutIn: number): View => {
  const kick = at(take, 'signKick'), kick2 = at(take, 'signKick2'), top = at(take, 'wallTop2')
  const knots: [number, number[]][] = [
    [cutIn, NEARER.cutIn], ...row(kick, NEARER.kick, kick2), ...row(kick2, NEARER.kick2, top),
    [top, NEARER.topWall], [picturesAfter(top, 2), NEARER.afterTopWall], [picturesAfter(top, NEARER.late), NEARER.last]
  ]
  let spot = knots[0]![1]
  for (let i = 0; i < knots.length; i++) {
    const [f, s] = knots[i]!
    if (n < f) break
    const next = knots[i + 1]
    spot = next && next[0] > f ? [mix(s[0]!, next[1][0]!, share(n, f, next[0])), mix(s[1]!, next[1][1]!, share(n, f, next[0]))] : s
  }
  return { eye: NEARER.stand, at: aim(NEARER.stand, ball(take, n), spot[0]!, spot[1]!, NEARER.fov), fov: NEARER.fov, open: 0 }
}
// The frames the Street's pictures begin on: the first after the near view, then (with the nearer picture) the nearer one and the bats'.
const streetFrames = (take: Take): { unseen: boolean; first: number; second: number; post: number; bats: number } => {
  const crack = at(take, 'slingCrack')
  const unseen = VIEW06_UNSEEN && STREET_POST
  // (the cut out of the near view: after the crack and his leaving it, or, with a lead, so many film pictures BEFORE the crack, and never
  // sooner than the third after his blow on the top wall before it)
  const before = BOTH.lead > 0 ? Math.max(leaving(take, at(take, 'wallTop1')), picturesAfter(crack, -BOTH.lead)) : leaving(take, crack)
  const first = unseen ? before : afterBlow(take, crack), second = afterBlow(take, at(take, VIEW06_CUT_LATER ? 'steelHit' : 'wallTop2'))
  const post = unseen ? leaving(take, at(take, 'signPost')) : second
  const bats = unseen ? Math.max(leaving(take, at(take, 'wallTop2')), picturesAfter(at(take, 'steelHit'), -BATS.lead)) : second
  return { unseen, first, second, post, bats }
}
// (the same for a reader outside this file: every cut inside the Street's view, in order; none where the Street is one picture)
export const streetCuts = (take: Take): number[] => {
  if (!(VIEW06_BOTH && STREET_FIRES)) return []
  const f = streetFrames(take)
  return f.unseen ? [f.first, f.post, f.bats] : [f.first, f.second]
}
// THE NEAR VIEW AS ONE STANDING PICTURE (scratch, its own switch `view06RideStands`, off, and only on a take whose Street fires). The
// lens that goes with him off the Office keeps him on one spot while the Street swings round him at each blow, and its way leads through
// the garage's frame. On, the lens stands in ONE place low over the Street's floor, south of the right slingshot, and looks north past
// the highway's foot from the view's first frame to the cut into the picture with both signs: he comes down off the Office at the left,
// lands, strikes the slingshot's post and the top wall, and moves in a picture that does not. No cut moves. Off, the near view is as it was.
// THE STANDING PICTURE'S LENS A LITTLE TO THE LEFT (scratch, its own switch `view06RideLeft`, off; it is read only where `view06RideStands`
// is on). He comes down off the Office behind a trestle of the highway, and from the standing picture's place one leg of it lies over his
// middle on one film picture. On, the lens stands `left` balls further left and looks at the same place: the leg then lies beside his
// middle, and he is a little larger on the view's first frame. Off, the standing picture is as it was.
const RIDE_STANDS = { stand: [MID + 1.6, Y2 + 8.15, G2 + 1.4] as V3, look: [MID + 2.528, Y2 + 4.373, G2 + 0.795] as V3, fov: 40, left: 0.3 }
export const VIEW06_RIDE_STANDS: boolean = (SWITCHES as unknown as Record<string, unknown>).view06RideStands === true
export const VIEW06_RIDE_LEFT: boolean = (SWITCHES as unknown as Record<string, unknown>).view06RideLeft === true
const rideStand: V3 = VIEW06_RIDE_LEFT ? [RIDE_STANDS.stand[0] - RIDE_STANDS.left, RIDE_STANDS.stand[1], RIDE_STANDS.stand[2]] : RIDE_STANDS.stand
const streetFires = (take: Take, n: number): View => {
  const { unseen, first, second, post, bats } = streetFrames(take)
  if (n < first) return VIEW06_RIDE_STANDS ? { eye: rideStand, at: RIDE_STANDS.look, fov: RIDE_STANDS.fov, open: 0, sharp: ball(take, n) } : nearBy(take, n, at(take, 'slingCrack'), at(take, 'policeHit'))
  const b = ball(take, n)
  if (unseen) {
    const both = n < post ? bothStand() : null
    return keep({ ...(both ?? (n < bats ? nearerStand(take, n, post) : batsStand(take, n))), sharp: b }, b)
  }
  const both = n < second ? bothStand() : null
  return keep({ ...(both ?? batsStand(take, n)), sharp: b }, b)
}
// (the far view below stands where the take has no name for the firehouse's mouth: the view then runs on through the hold)
export const secondFall = (take: Take, n: number): View =>
  streetEnd(take, n) ?? (VIEW06_BOTH && STREET_FIRES ? streetFires(take, n) : at(take, 'house') <= at(take, 'slam') ? (VIEW06_SIGN ? fallSign(take, n) : fallNear(take, n)) : fallFar(take, n))
const fallFar = (take: Take, n: number): View => {
  const b = ball(take, n)
  const crack = crackFrame(take)
  const slam = at(take, 'slam')
  const arrive = slam - FALL.early
  const v = fallLean(take, n)
  let eye = v.eye
  let look = v.at
  const from = crack - FALL.holdFrom
  if (n > arrive) {
    look = aim(eye, fallMark(take, n), FALL.mid[0], FALL.low, v.fov)
  } else if (n > from) {
    // where the lean had him in the picture as the hold begins; from there his place glides to where the swing's end has him (the look a little
    // ahead of him by then, on its mark)
    const w = fallLean(take, from)
    const was = seen({ eye: w.eye, at: w.at, fov: w.fov }, ball(take, from))
    const e = fallLean(take, arrive)
    const end = seen({ eye: e.eye, at: aim(e.eye, fallMark(take, arrive), FALL.mid[0], FALL.low, e.fov), fov: e.fov }, ball(take, arrive))
    const g = eased(n, from, arrive)
    const sink = eased(n, crack + FALL.holdFrom, arrive)
    look = aim(eye, b, mix(was.x, end.x, g), mix(mix(was.y, FALL.mid[1], g), end.y, sink), v.fov)
  }
  // at rest it shakes on the three blows and on nothing else, harder on each (T70 e)
  for (const [name, size] of [['thump1', 1], ['thump2', 1.5], ['blow3', 2]] as const) {
    const t = n - at(take, name)
    if (t >= 0 && t < FALL.shakeFrames) {
      const w = FALL.shake * size * Math.exp(-t / 3)
      const d: V3 = [w * Math.sin(t * 2.9), 0, w * Math.cos(t * 2.3)]
      eye = add(eye, d)
      look = add(look, d)
    }
  }
  const out: View = { eye, at: look, fov: v.fov, sharp: b, open: 0 }
  // inside the firehouse he is held behind the door: the front fills the view and the look stays on it
  return n >= slam ? out : keep(out, b)
}

// VIEW 7, THE FIREHOUSE (shot 3.1, from the mouth's name to the kick; rulings T94 h, T117 C, T112 m). OVER HIS CROWN, LOOKING DOWN AT THE MOUTH:
// the lens stands before the house's mouth, nearly two balls over the street, and looks down at him by about 25 degrees, so that the FACE of the
// leaf that leans out of the mouth onto his crown is seen above its foot, from his crown up to the lintel, with the house's sign whole in the top
// and little sky over it (from under his crown, as it stood before, the leaf's face was not seen and he stood free before an open mouth). IT DOES
// NOT EASE INTO THE STOP: until the slam it goes with him at his own pace, frame for frame, and it stops on the frame he stops; from there it stands
// still but for the blows. Each blow throws the whole picture (the lens and its look together) a measured way and back on the blow's own frame and
// the three after, so that the film, which shows every second frame, shows two thrown pictures of every blow; each blow is harder than the last.
// THE PRESS (order 704, its own switch `holdPress`): from the slam to the last blow the lens goes IN on him, straight at him, in one even move, the
// look as it is, so that he grows in the picture by the lens alone and the picture is never at rest between blows; the throws lie over it. After
// the last blow the press's pace falls evenly to nothing (no snap). With the switch off the lens stands still between blows, as before.
const HOUSE = {
  // the lens's place from his place on the slam: balls to his right, balls down the table from him, balls over the street's floor
  off: [0.2, 3.0, 1.9] as V3,
  // its glass, and where he stands in the picture at rest
  fov: 46, across: 0.52, down: 0.74,
  // the blows: the name, how far the picture is thrown (balls), and which way (to his right, down the table, up)
  blows: [['slam', 0.07, [-1, 0, 0.3]], ['leaf', 0.1, [0, 0, -1]], ['thump1', 0.14, [0.3, 0, 1]], ['thump2', 0.19, [-0.3, 0, 1]]] as [keyof typeof NAMES, number, V3][],
  // the share of the throw on the blow's frame and on the three after
  beat: [1, 0.85, -0.5, -0.35],
  // THE HAMMER (rulings T127 y, T127 bb), on a take that has the hammer's last blow by name: four blows a few frames apart, each harder than
  // the one before and the last the hardest. A blow's throw there ENDS BEFORE THE NEXT BLOW LANDS (it holds as many frames of `beat` as lie
  // before the next blow's name, so two throws never lie over each other however near the blows stand), and the leaf's own lean throws nothing
  hammer: [['slam', 0.07, [-1, 0, 0.3]], ['thump1', 0.1, [0.3, 0, 1]], ['thump2', 0.14, [-0.3, 0, 1]], ['thump3', 0.19, [0.3, 0, 1]]] as [keyof typeof NAMES, number, V3][],
  // through the hammer the look sinks evenly from the slam, so that by the hammer's FIRST blow (`by`, a name) he stands `up` of the picture's
  // height higher than at the slam, and stays there: each blow throws the picture down on its own frame and drives him a little down the
  // table, and his glass is shoved down by the leaf besides, so that without it his glass comes within 4 pixels of the picture's foot on the
  // last blow's own frame (measured by the lens alone on the take of 607 frames). All of it stands by the first blow, since the critic's read
  // of 1:25 PM on the drawn picture found the least room under his rim on the first two blows' own frames. No more than this: two frames
  // after the last blow the picture is thrown the other way, and the house's sign then has 13 pixels left under the picture's top (measured
  // by the lens alone on the take of 588 frames)
  rise: { by: 'thump1' as keyof typeof NAMES, up: 26 / 540 },
  // the press: from the slam to the last blow (`to`, a name) the lens comes in on him evenly until its way to him is `left` of what it was at the
  // slam; after the last blow its pace falls evenly to rest over `ease` frames
  press: { to: 'blow3' as keyof typeof NAMES, left: 0.911, ease: 4 },
  // the lift (T112 nn), part of the press and under its switch: while the press goes in, the look sinks so that he comes to stand `up` of the
  // picture's height higher than at rest, evenly from the slam, all of it there on `by` (a name) and from there on; so that his glass keeps room
  // under it when the second thump throws the picture down. 9.5 pixels of 540 and no more: two frames after that thump the picture is thrown the
  // other way, and the gold rim of the sign then has 6 pixels of room left under the picture's top (seen on a drawn frame)
  lift: { by: 'thump2' as keyof typeof NAMES, up: 9.5 / 540 },
  // THE SILL (ruling T129 s; switch `view07Sill`, off until it is read), on a take that names the sill's first bounce: each blow of the hammer
  // drives him more than a ball down the table, AT the lens, and from the old place half his glass then fell under the picture's foot. The lens
  // stands farther down the table and higher, and he stands higher in the picture at rest, so that the leaf's foot, the sill and his whole glass
  // are in the picture on every thump and on every bounce; the lens does not follow him, so his way down onto the sill is seen as travel
  sill: { off: [0.2, 4.6, 2.6] as V3, down: 0.67 },
  // ROOM UNDER HIM ON THE DEEPEST BOUNCE (the tenth lay drives him farther down the table on each thump): where the take has him so far down
  // the table, between the slam and the kick, that less than `room` of the picture's height is left under his glass on that frame, the whole
  // view stands him higher by what is missing, the same on every frame of the view; a take that leaves the room moves nothing, to the last figure
  room: 0.05
}
export const VIEW07_SILL: boolean = (SWITCHES as unknown as Record<string, unknown>).view07Sill === true
export const VIEW07_STANDS: boolean = (SWITCHES as unknown as Record<string, unknown>).view07Stands === true
// the press's own switch: on unless the scene's switches say `holdPress = false` (the line in ../../switches.ts is the wiring helper's)
// SCRATCH, UNREAD (order 715): the press is pushed but not yet read by the sheet critic, so it is HELD OFF here whatever the switch says; with it
// off this file gives view 07's frames as they were before the press. On the director's word `PRESS_IS_READ` and its use below go, and nothing else.
const PRESS_IS_READ: boolean = false
export const HOLD_PRESS = PRESS_IS_READ && (SWITCHES as unknown as Record<string, unknown>).holdPress !== false
// How far the press has come: none at the slam, 1 at the last blow, evenly between; a little over 1 after it, as its pace dies. No memory.
const pressed = (take: Take, n: number): number => {
  const from = at(take, 'slam'), to = at(take, HOUSE.press.to)
  if (!HOLD_PRESS || to <= from || n <= from) return 0
  if (n <= to) return (n - from) / (to - from)
  const m = Math.min(n - to, HOUSE.press.ease)
  return 1 + (m - (m * m) / (2 * HOUSE.press.ease)) / (to - from)
}
// How much of the lift stands: none at the slam, all of it on its name, evenly between, all of it after. No memory.
const lifted = (take: Take, n: number): number => {
  const from = at(take, 'slam'), to = at(take, HOUSE.lift.by)
  if (!HOLD_PRESS || to <= from || n <= from) return 0
  return Math.min(1, (n - from) / (to - from))
}
// What is missing of the room under him on the frame the take has him deepest down the table (none where the room is there). No memory.
const missing = (take: Take): number => {
  const slam = at(take, 'slam'), kick = at(take, 'kick')
  let deep = slam
  for (let n = slam; n <= kick; n++) if (take.ballAt(n).y > take.ballAt(deep).y) deep = n
  if (deep === slam) return 0
  const h = seen(house(take, deep, 0), ball(take, deep))
  return Math.max(0, HOUSE.room - (1 - h.y - h.ball / 2))
}
export const firehouse = (take: Take, n: number): View => house(take, n, VIEW07_SILL ? missing(take) : 0)
const house = (take: Take, n: number, higher: number): View => {
  const slam = at(take, 'slam')
  const rest = ball(take, slam)
  const c = ball(take, n)
  // how near the press has brought the lens: 1 where it has not begun or is switched off, so that everything below is then as it was, to the
  // last figure
  const near = 1 - (1 - HOUSE.press.left) * pressed(take, n)
  // (before the slam the lens goes with him at his pace; behind the switch `view07Stands` it stands from the view's first frame, at the place
  // it has on the slam, and he comes to the doorway across a picture that does not move, so the signs are read: ruling T130 ai 2)
  // (and behind the same switch the rise under the hammer is all there from the view's first frame instead of coming in from the slam to the
  // first thump, so that between the cut and the first thump nothing of the view moves at all: ruling T131 bw)
  let go: V3 = n < slam && !VIEW07_STANDS ? sub(c, rest) : [0, 0, 0]
  // the take has the hammer where its last blow stands before the scene's end (the one table of names, ./take.ts)
  const hammer = at(take, 'thump3') < at(take, 'out')
  const blows = hammer ? HOUSE.hammer : HOUSE.blows
  const lands = blows.map(([name]) => at(take, name))
  blows.forEach(([, far, way], j) => {
    // (the throw is the WHOLE FRAME's own: between two frames, where the picture's blur asks, the lens stands where the frame has it, so a frame
    // of a blow is one sharp picture and never two laid over each other; a nearer lens is thrown the less by as much, so that the throw is the
    // same in the picture all through the press)
    const i = Math.floor(n - lands[j]! + 1e-6)
    // on the hammer: the frames this throw has before the next blow lands (none where a later blow of the table stands on the same frame)
    const room = hammer ? Math.min(HOUSE.beat.length, ...lands.map((f, k) => (f > lands[j]! ? f - lands[j]! : k > j && f === lands[j] ? 0 : HOUSE.beat.length))) : HOUSE.beat.length
    if (i >= 0 && i < room) go = add(go, mul(unit(way), far * HOUSE.beat[i]! * near))
  })
  // the take has the sill where its first bounce stands before the scene's end
  const sill = VIEW07_SILL && hammer && at(take, 'sill') < at(take, 'out')
  const off = sill ? HOUSE.sill.off : HOUSE.off
  const stand: V3 = [rest[0] + off[0], rest[1] + off[1], G2 + off[2]]
  const eye = near === 1 ? stand : add(rest, mul(sub(stand, rest), near))
  return { eye: add(eye, go), at: add(aim(eye, rest, HOUSE.across, (sill ? HOUSE.sill.down - higher : HOUSE.down) - HOUSE.lift.up * lifted(take, n) - (hammer ? HOUSE.rise.up * (VIEW07_STANDS ? 1 : share(n, slam, at(take, HOUSE.rise.by))) : 0), HOUSE.fov), go), fov: HOUSE.fov, sharp: c, open: 0 }
}

// VIEW 9, FROM THE KICK THROUGH THE FIRST CLICK (shots 3.2 and 3.3: ONE view; ruling T34). It looks along his way, low, from beyond the right Street
// flipper's pivot end: the flipper large in the foreground, the firehouse's door far in the frame's middle on the first picture, the gap and the plate
// Unemployment Office at the left beside the flipper. He comes at the lens and grows, an eighth of the height in the doorway and a third as he lands on
// the flipper; the lens presses a little the whole time and its glass opens as he nears. After the click it goes with him so he is never out of it.
const CLICK = {
  eye: [15.9, Y2 + 11.1, G2 + 2.6] as V3, press: [-0.5, -0.25, -0.2] as V3,
  door: [5.05, Y2 + 3.9, G2 + 0.6] as V3, land: [12.0, Y2 + 9.45, G2 + 0.8] as V3,
  fovFar: 34, fovNear: 41,
  // where the door stands in the frame on the first picture, and where the flipper's landing place stands once he is on it
  doorAt: [0.64, 0.46] as [number, number], landAt: [0.52, 0.56] as [number, number],
  // how far the look goes with him once the click has thrown him off, and over how many frames
  after: 6
}
export const kickToClick = (take: Take, n: number): View => {
  const b = ball(take, n)
  const kick = at(take, 'kick')
  const land = at(take, 'try3Land')
  const click = at(take, 'click1')
  const eye = add(CLICK.eye, mul(CLICK.press, share(n, kick, at(take, 'wire'))))
  // how near he is: 0 in the doorway, 1 on the flipper (by his place, so it holds whatever the take's frames become)
  const d0 = Math.hypot(CLICK.land[0] - CLICK.door[0], CLICK.land[1] - CLICK.door[1])
  const near = smoothShare(1 - Math.hypot(CLICK.land[0] - b[0], CLICK.land[1] - b[1]) / d0)
  const k = n < land ? near : 1
  const fov = mix(CLICK.fovFar, CLICK.fovNear, k)
  const held = aim(eye, mix3(CLICK.door, CLICK.land, k), mix(CLICK.doorAt[0], CLICK.landAt[0], k), mix(CLICK.doorAt[1], CLICK.landAt[1], k), fov)
  const gone = eased(n, click, click + CLICK.after)
  const withHim = aim(eye, b, CLICK.landAt[0], CLICK.landAt[1], fov)
  return keep({ eye, at: mix3(held, withHim, gone), fov, sharp: b, open: 0 }, b)
}

// VIEW 11, up the wire (shot 4.1): the travelling lens behind him.
const WIRE = { back: 4.0, up: 2.0, ahead: 0.8, fov: 42, open: 5 }
export const wireRide = (take: Take, n: number): View => chase(take, n, WIRE)

// VIEW 12, the coil (shot 4.2): near, the coil filling the frame, from the table's right.
const COIL: View = { eye: [20.8, Y2 + 7.3, 1.0], at: [15.2, Y2 + 5.45, G2 + 2.9], fov: 50, open: 0 }
export const coil = (_take: Take, _n: number): View => COIL

// VIEW 13, the Street (shots 4.2's tail and 4.3): drifts with HIM from its first frame, from down the table and to the right, looking up the table and
// to the left, so the sign You're Fired stands ahead of him. It is aimed by his place alone; it never follows a steel ball.
const MIDST = { off: [3.6, 5.6, 3.9] as V3, fov: 40, sx: 0.56, sy: 0.6 }
export const streetMid = (take: Take, n: number): View => {
  const c = evened(take, n, 5)
  const eye = add(c, MIDST.off)
  return { eye, at: aim(eye, c, MIDST.sx, MIDST.sy, MIDST.fov), fov: MIDST.fov, sharp: c, open: 0 }
}

// VIEW 14, the dark (shot 4.4): low at the pivot end of the right Street flipper, looking down its length to the tip, the gap and the lit plate.
const DARK = { eye: [16.4, Y2 + 7.3, G2 + 1.6] as V3, at: [10.6, Y2 + 10.4, G2 + 0.2] as V3, fov: 46 }
export const darkFlipper = (take: Take, n: number): View => ({ eye: DARK.eye, at: DARK.at, fov: DARK.fov, sharp: ball(take, n), open: 3 })

// VIEW 15, over his shoulder up the wire, then thrown after him (shots 4.5 and 5.1, ONE shot): at the click the lens becomes the travelling one.
const SHOULDER = { back: 3.6, up: 1.3, sx: 0.44, sy: 0.66, fov: 42, throwFrames: 12 }
export const shoulder = (take: Take, n: number): View => {
  const click = at(take, 'click3')
  const c = evened(take, Math.min(n, click), 2)
  const h = heading(take, click + 8, 6)
  const eye = add(add(c, mul(h, -SHOULDER.back)), [0, 0, SHOULDER.up])
  const held: View = { eye, at: aim(eye, c, SHOULDER.sx, SHOULDER.sy, SHOULDER.fov), fov: SHOULDER.fov, sharp: c, open: 5 }
  if (n <= click) return held
  return mixView(held, chase(take, n, WIRE), eased(n, click, click + SHOULDER.throwFrames))
}

// VIEW 16, the flight (shots 5.2 and 5.3, ONE view, one move: rulings 2, T22): above, behind and to the LEFT of his path (the side away from the
// Retirement beach), travelling with him. It opens wide, the lit Street under his start and HQ's gold door far ahead, and closes on him as he falls on
// the door. The door stands on the screen where view 18 has it, from the first frame to the last, and he travels up the screen toward it.
const FLIGHT = { wide: { back: 9.0, side: 1.8, up: 5.6 }, near: { back: 4.4, side: 1.5, up: 2.3 }, wideFov: 50, nearFov: 42, sx: 0.5, sy: 0.62, doorBy: 0.45 }
export const flight = (take: Take, n: number): View => {
  const c = evened(take, n, 3)
  const from = ball(take, at(take, 'smash'))
  // His way over the board, from the coil to the door; the lens stands behind him on it and to its left.
  const h = unit([DOOR[0] - from[0], DOOR[1] - from[1], 0])
  const left: V3 = [h[1], -h[0], 0]
  const k = eased(n, at(take, 'flight'), at(take, 'carpet'))
  const off = (o: { back: number; side: number; up: number }): V3 => add(add(mul(h, -o.back), mul(left, o.side)), [0, 0, o.up])
  const eye = add(c, mix3(off(FLIGHT.wide), off(FLIGHT.near), k))
  const fov = mix(FLIGHT.wideFov, FLIGHT.nearFov, k)
  // On the cut in he sits where the eye already is (the travelling lens of 5.1 left him there); from there the aim passes to the door, which by the
  // last frame stands where view 18 has it.
  const door = seen(carpetGold(take, n), DOOR)
  return { eye, at: mix3(aim(eye, c, FLIGHT.sx, FLIGHT.sy, fov), aim(eye, DOOR, door.x, door.y, fov), eased(n, at(take, 'flight'), mix(at(take, 'flight'), at(take, 'carpet'), FLIGHT.doorBy))), fov, sharp: c, open: 0 }
}

// VIEW 19, the jackpot (shot 5.5): Thursday's wide table, a slight shake as it begins; then it comes down over the table's foot to where the scene
// began, and its last frame is the waking's own view (the bookend, T25 point 2): every lamp lit and the cup empty in the foreground.
const JACKPOT = { shake: 0.12, shakeFrames: 14, hold: 0.3, over: [17.4, APRON_Y + 1.0, 5.0] as V3 }
export const jackpotWide = (take: Take, n: number): View => {
  const t = n - at(take, 'jackpot')
  const a = t >= 0 && t < JACKPOT.shakeFrames ? JACKPOT.shake * Math.exp(-t / 4) : 0
  const d: V3 = [a * Math.sin(t * 2.7), 0, a * Math.cos(t * 2.1)]
  const home = wakingHome(take)
  const from = at(take, 'jackpot')
  const to = at(take, 'tube') - 1
  const k = eased(n, mix(from, to, JACKPOT.hold), to)
  // The eye goes by a bend over the foot of the cabinet, never through it.
  const eye = add(add(mul(WIDE.eye, (1 - k) * (1 - k)), mul(JACKPOT.over, 2 * k * (1 - k))), mul(home.eye, k * k))
  return { eye: add(eye, d), at: add(mix3(WIDE.at, home.at, k), d), fov: mix(WIDE.fov, home.fov, k), sharp: home.sharp, open: mix(0, home.open ?? 0, k) }
}

// VIEW 20, in the tube (shot 5.6; ruling T24): the lens rides AHEAD of him and above, looking back at him, and holds him at one place of the frame (where
// the old page holds him on its first frame), so the tube's walls stream past him up the screen and he is cut to the pipe's mouth on that motion.
const TUBE = { lead: 4.2, up: 3.4, fov: 40, sx: 0.49, sy: 0.58, open: 4 }
export const tubeRide = (take: Take, n: number): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  const eye = add(add(c, mul(h, TUBE.lead)), [0, 0, TUBE.up])
  return { eye, at: aim(eye, c, TUBE.sx, TUBE.sy, TUBE.fov), fov: TUBE.fov, sharp: c, open: TUBE.open }
}
