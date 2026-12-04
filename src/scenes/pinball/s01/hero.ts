// PINBALL SCENE, sequence 1 HIRED (shots 1.1 to 1.3), the hero layer: which act of the arrow in his glass ball on which frame. Owner: pin_s01.
// A plain function of the frame. The ball's place is the path's; nothing here moves it. The acts are pin_pose_2's (kit/poses-2.ts, kit/seat.ts): each
// gives a turn and a place in the glass and never a size, so he is not stretched, squashed or scaled. This file says WHICH act, WHEN and at WHAT.
import type { CursorPose } from '../../../cursor/body'
import { basis, homePose, toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { DOORS } from '../../../table/draw'
import { APRON_Y, BALL, floorZ, MID, table, TIER_Y } from '../../../table/layout'
import type { Cursor, Lens } from '../contract'
import { ballAt } from '../kit/path'
import { glassOf, knocked, passing, ride, strain, trembling, want, type Mark } from '../kit/poses-2'
import { add, aimed, cross, dot, kept, mixSeat, mul, seatPose, smooth, sub, swung, turned, unit, type Seat, type V3 } from '../kit/seat'
import { plungerDraw } from '../kit/table-parts'
import * as lensCell from './lens'
import { again, doorIn, f, g, launchStruck, ramp, rests, waits } from './table'

// NAMED NUMBERS (frames at the take's rate; lengths in balls unless said).
export const HERO = {
  // ACT 1 (the director's ruling of 2:09 AM MT Dec 4): his tip is on the plate as it lights; `leave` frames after lampPlate it leaves the plate and
  // sweeps in ONE turn past the right Street flipper (`pass` frames to be over it) and up the table (the gold draws it from `climb` frames after
  // lampPlate); it is set toward the top `set` frames after lampPlate and holds there. The gold lights where he already looks.
  // SOMETHING CHANGES ON EVERY FRAME OF THE HEAD (the director, 3:33 AM): he leaves the plate at once and the two legs of the turn lie over each
  // other, so his tip turns on every frame from the catch to the hold (MEASURED: over 1.2 degrees a frame on every frame from cupCatch to 38 frames
  // after lampPlate but lampPlate's own frame and the next, where the plate lights under his tip; it was under 1 degree on 13 frames in a row).
  // n 0 IS A MATCH TO TODAY'S LAST PICTURE (T68 c, 4:35 AM MT Dec 4): there he stands in the tube with his point up the picture, `matchDeg` degrees
  // to the left of straight up (MEASURED on the film's frame before the scene, drawn with the scene on: 18), his face to the lens. He has that
  // attitude on the scene's first frame and lets it go into the fall's roll over `matchOver` frames.
  matchDeg: 18,
  matchOver: 8,
  // HIS TIP FOLLOWS THE LAMPS UP TO HQ (T66 h, 4:32 AM MT Dec 4, which wins over the 2:09 ruling's one turn straight to the gold): past the flipper
  // it goes on up the Street, turning from `early` frames before lampStreet and on the Street's lamps `late` frames after it; then each bank that
  // wakes is ANSWERED: `answer` frames after its name his tip leaves for it and is on it `look` frames later (the Office's lamps, then HQ's gold,
  // the last to wake). MEASURED from the cup: the Office lies 17 degrees past the Street and HQ 7 past the Office, so a look is a quick small turn.
  leave: 0,
  pass: 12,
  early: 18,
  late: 12,
  answer: 0,
  // A look shorter than this many frames before the next begins is left out (the take's clock may bring the lamps close together).
  leastLook: 3,
  look: 10,
  // The lamps of a board's top row, in balls down from the board's top wall (the layout's own row).
  bankDown: 1.05,
  // The launch: he comes round point first over this many frames.
  fired: 6,
  // THE WIND-UP IS SEEN ON HIM (T88 B, 5:24 AM MT Dec 4): as the plunger draws back under him he sinks back in his glass against the way he will be
  // fired, this many pixels at the full draw (the launch's blow throws him 6.3 the other way), his point still on what he looks at. It follows the
  // parts kit's own draw of the plunger (0 to 1), so it is the plunger that winds him and no clock; it begins once the catch has rung out.
  // The glass leaves him under 3 pixels of play, so the sinking alone is not seen: he also TREMBLES as a drawn bow does, a quick small turn about
  // his own face (the pose kit's tremble, which changes no size), this share of its full 4 degrees at the full draw. On the launch's own frame he
  // is still and his point is at HQ (T72 b).
  windBack: 6,
  windTremble: 0.8,
  // SEEN at every frame on the 720 clock (6:30 AM MT Dec 4): the kit's tremble alone is hard to find at the picture's size. Over it he SHAKES
  // about his own face, this many radians at the full draw (about 5 degrees to each side), rising with the square of the draw so it gathers in
  // the last frames before the launch, at `windBeat` radians a frame. His point stays on HQ in the mean; no size changes.
  windShake: 0.09,
  windBeat: 2.4,
  // ACT 2: the beach draws his tip while it is nearer than this, and his tip lags his want by this many frames (pin_pose_2's two numbers, measured
  // by him on every frame 194 to 225 through the lens: his tip is on the beach while the beach is in the picture, 198 to 218).
  beachReach: 8.8,
  beachLag: 1,
  // He lets go of the beach on the last frame it is whole in the picture (T38 point 1): this many frames after the take's `arc` (the sheet critic
  // SAW it whole to there through view 2; pin_lens names the frame when his view moves), and comes back to his way over `beachBack` frames.
  beachHold: 6,
  beachBack: 8,
  // THE CATCH is a blow (T38 point 3, pin_pose_2's): it rocks his tip this hard, and he is still again this many frames later, on the plate.
  catchHard: 0.7,
  catchRing: 12,
  // ACT 3: how hard he strains at the lobby as the door takes him, rising to full by the third turn.
  strainFrom: 0.35,
  // Before the catch his heading is the way he has gone over this many frames.
  fallEase: 6,
  // How hard the launch, the slingshot and the door's throw knock him in his glass, 0 to 1.
  launchHard: 0.7,
  // The plunger's SECOND blow, on a take that sends him back to the start (T130 bd 1), against its first.
  againHarder: 1.3,
  // The blows of the way back (T131 bx): on its own frame his point is this share of the way round to the way it sends him; its press in his glass
  // is held this many frames and rings out over this many more.
  backStruck: 0.7, backHold: 3, backRing: 5,
  // He lies still where he moves less than this from one frame to the next; a turn within this (radians) of half a round is a turn about.
  backStill: 0.01, backAbout: 0.26,
  // The share of the way round on the frame of a blow that turns him about (the plunger's second): the rest he turns as he leaves.
  backStruckAbout: 0.7,
  slingHard: 0.5,
  throwHard: 0.6,
  // He answers every blow on its own frame and the three after (T48 point 6 made exact): his blow on the door's wing, the dead flipper's tip.
  strikeHard: 0.6,
  tipHard: 0.35,
  // Heights over their floors of the places his tip goes to.
  goldUp: 1.2,
  beachUp: 0.7,
  lobbyUp: 0.6,
  // The plate lies this far down the apron; the flipper's place this far from its pivot toward its tip and down; the lobby this far before the doors.
  plateDown: 0.9,
  flipperIn: 1.2,
  flipperDown: 0.5,
  lobbyOut: 0.5
}

// THE PLACES HIS TIP GOES TO, in the stage's world, read off the layout.
const px = (balls: number): number => balls * BALL
const hq = table.models.find((m) => m.id === 'corporate.hq')!
const beach = table.models.find((m) => m.id === 'corporate.beach')!
// The right Street flipper: the one he clicks in shot 3.3 (rulings 2, T18).
export const STREET_FLIPPER = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!
export const PLACES = {
  plate: toWorld(px(MID), px(APRON_Y + HERO.plateDown), px(floorZ(2))),
  flipper: toWorld(px(STREET_FLIPPER.pivot[0] - HERO.flipperIn), px(STREET_FLIPPER.pivot[1] + HERO.flipperDown), px(floorZ(2)) + BALL / 2),
  street: toWorld(px(MID), px(TIER_Y[2]! + HERO.bankDown), px(floorZ(2))),
  office: toWorld(px(MID), px(TIER_Y[1]! + HERO.bankDown), px(floorZ(1))),
  gold: toWorld(px(hq.box[0] + hq.box[2] / 2), px(hq.box[1] + hq.box[3]), px(floorZ(0) + HERO.goldUp)),
  beach: toWorld(px(beach.box[0] + beach.box[2] / 2), px(beach.box[1] + beach.box[3] / 2), px(floorZ(0) + HERO.beachUp)),
  lobby: toWorld(px(DOORS.x + DOORS.w / 2), px(TIER_Y[0]! + DOORS.y - HERO.lobbyOut), px(floorZ(0) + HERO.lobbyUp))
} satisfies Record<string, V3>

// The lens on a frame: the lens cell's (pin_lens's); with none, the scene's standing lens.
const lensAt = (a: Parameters<Lens>[0]): CameraPose => (lensCell as { lens?: Lens }).lens?.(a) ?? homePose(0)
const middle = (n: number): V3 => glassOf(ballAt(n)).at
// 0 before frame a, 1 from frame b on, even between them.
const between = (n: number, a: number, b: number): number => (b <= a ? (n >= a ? 1 : 0) : Math.min(1, Math.max(0, (n - a) / (b - a))))
// HIS ROAD WITH THE TAKE'S LEAPS CLOSED (table.ts, again()): a leap is a cut in time, he jumps from one place of the table to another on its
// frame. For reading his way, every place before a leap is moved by the jump, so the road runs on unbroken and the cut does not turn him. The
// jump is the step across the leap less the step he takes on the frame after it.
const road = (n: number): V3 => {
  let at = middle(n)
  for (const name of ['cut1', 'cut2'] as const) {
    const k = g(name)
    if (!Number.isFinite(k) || n >= k) continue
    at = add(at, sub(sub(middle(k), middle(k - 1)), sub(middle(k + 1), middle(k))))
  }
  return at
}

// His point's heading as the lens sees it, in radians with the clock from the picture's right, for a lens that keeps z up. The pose kit's newer
// file has this figure too; it is kept here so that this file stands on the kit as this branch holds it.
const seenHeading = (s: Seat, glass: ReturnType<typeof glassOf>, eye: V3): number => {
  const e = unit(sub(eye, glass.at)), right = unit(cross([0, 0, 1], e), [1, 0, 0]), high = cross(e, right)
  return Math.atan2(-dot(s.tip, high), dot(s.tip, right))
}
// SENT BACK FROM THE DOOR, his seat from the door's blow back on (table.ts, again(); keyed to its names). `first`: his seat without it.
// The blows of the way back, the door's, the lane's mouth, the plunger's second and the lane's top, by one law. On a blow's own frame, and as
// long as he stands on it, his point is thrown round in the picture `backStruck` of the way from where it was to the way the blow sends him (the
// one struck pose, his largest step, the same on every frame of the stand); from the first frame he moves again his point IS his way, read on
// his road. Where he lies still between two blows his point stays as he came to rest. The blow presses him in his glass as every blow does,
// held and dying. Nothing turns him but a blow, and nothing of him waits; his size and his shape are not touched.
const sentBack = (n: number, glass: ReturnType<typeof glassOf>, eye: V3, first: Seat): Seat => {
  const blows = ([['back', HERO.throwHard], ['mouth', HERO.slingHard], ['blow', HERO.launchHard * HERO.againHarder], ['top', HERO.slingHard]] as const)
    .map(([name, hard]) => ({ k: g(name), since: g(name) + rests(g(name)), hard }))
  const i = blows.reduce((a, x, j) => (n >= x.k ? j : a), 0), b = blows[i]!, lo = i > 0 ? blows[i - 1]!.since : b.since
  // His way on frame m, read where he last came from another place (he may have lain still since), never looking back past `from`.
  const still = (m: number): boolean => Math.hypot(ballAt(m).x - ballAt(m - 1).x, ballAt(m).y - ballAt(m - 1).y) <= HERO.backStill
  const rides = (m: number, from: number): Seat => { let q = m; while (q - 1 > from && still(q)) q -= 1; return ride(q, glass, eye, { since: from, path: road }) }
  const way = glassOf(ballAt(b.since + 1)).v, far = Math.hypot(way[0], way[1], way[2]) || 1
  const struck = (): Seat => {
    // Where his point was as the blow found him: on the door at the door's blow, on his way at every other.
    const was = i > 0 ? rides(b.k, lo) : first
    const on = aimed(glass, eye, add(glass.at, mul(way, BALL / far))), full = seenHeading(on, glass, eye) - seenHeading(was, glass, eye)
    const near = full - 2 * Math.PI * Math.round(full / (2 * Math.PI))
    // (A blow that turns him about, to within `backAbout` of half a round, goes round one way on every frame: no two frames choose two sides.)
    const about = Math.abs(near) > Math.PI - HERO.backAbout, turn = about && near < 0 ? near + 2 * Math.PI : near
    return swung(on, unit(sub(eye, glass.at), [0, 0, 1]), turn * (1 - (about ? HERO.backStruckAbout : HERO.backStruck)))
  }
  const line = n < b.since + 1 ? struck() : rides(n, b.since)
  return knocked(line, n - Math.min(b.since - b.k, Math.max(0, n - b.k)), [{ n: b.k, way, hard: b.hard }], { hold: HERO.backHold, ring: HERO.backRing, swing: 0 })
}

/** His seat in the glass on a frame of sequence 1. `eye`: the lens's eye; `pose`: the whole lens (left out: no match to the picture before). */
export function seatAt(n: number, eye: V3, pose?: CameraPose): Seat {
  const acted = actAt(n, eye)
  if (!pose || n >= HERO.matchOver) return acted
  // The picture's own up and left, through this frame's lens: his point as on today's last picture, his face to the lens.
  const b = basis(pose)
  const lean = (HERO.matchDeg * Math.PI) / 180
  const matched = turned(sub(mul(b.up, Math.cos(lean)), mul(b.right, Math.sin(lean))), sub(eye, glassOf(ballAt(n)).at), 1)
  return mixSeat(matched, acted, smooth(n / HERO.matchOver))
}
// THE LOOKS OF ACT 1 ON THE TAKE'S CLOCK, whatever its frames (T88 B, T91 B, 5:24 and 5:33 AM MT Dec 4: the launch comes far earlier, his landing
// wakes the table and the banks wake ten frames apart). His tip is on the plate under him from the catch; each bank that wakes is answered on its
// own frame (`answer` after its name) and his tip is on it `look` frames later: the Street, the Office, HQ the last, and it STAYS on HQ to the
// launch. Where the take leaves room between the plate and the Street (the long wind-up) his tip sweeps past the right Street flipper on the way
// and leaves for the Street's lamps `early` frames before they wake. No look runs on past the start of the next; one the next has overtaken is
// left out; HQ, the last, is never left out. A plain function of the take's five frames, so it can be read on any clock.
export type Look = { from: number; to: 'plate' | 'flipper' | 'street' | 'office' | 'gold'; over: number }
export function lookList(t: { cupCatch: number; lampPlate: number; lampStreet: number; lampOffice: number; lampCorporate: number }): Look[] {
  const room = t.lampStreet - t.lampPlate >= HERO.pass + HERO.early
  const all: Look[] = [
    { from: t.cupCatch, to: 'plate', over: t.lampPlate > t.cupCatch ? t.lampPlate - t.cupCatch : HERO.look },
    ...(room ? [{ from: t.lampPlate + HERO.leave, to: 'flipper' as const, over: HERO.pass }] : []),
    room ? { from: t.lampStreet - HERO.early, to: 'street', over: HERO.early + HERO.late } : { from: t.lampStreet + HERO.answer, to: 'street', over: HERO.look },
    { from: t.lampOffice + HERO.answer, to: 'office', over: HERO.look },
    { from: t.lampCorporate + HERO.answer, to: 'gold', over: HERO.look }
  ]
  const kept: Look[] = []
  all.forEach((m, i) => {
    const next = all.slice(i + 1).reduce((least, o) => Math.min(least, o.from), Infinity)
    if (next - m.from < HERO.leastLook) return
    kept.push({ ...m, over: Math.min(m.over, next - m.from) })
  })
  return kept
}
function actAt(n: number, eye: V3): Seat {
  const glass = glassOf(ballAt(n))
  // SHOT 1.1, ACT 1: dropped and caught, he comes to rest with his tip on the plate as it lights; then the one turn, and the hold on the gold.
  // ON A TAKE WITH NO WAIT (T127 bb) he looks at nothing: he is struck as he lands, his point as the fall left it.
  const marks: Mark[] = !waits() ? [] : lookList({ cupCatch: f('cupCatch'), lampPlate: f('lampPlate'), lampStreet: f('lampStreet'), lampOffice: f('lampOffice'), lampCorporate: f('lampCorporate') })
    .map((l) => ({ from: l.from, at: PLACES[l.to], over: l.over }))
  // Before the catch he falls and rolls point first, his tip coming round with his path; from the catch on the cup's spring bobs him and his tip takes
  // no heading from that: it leaves the heading he was caught on for the plate (pin_pose_2, 2:33 AM MT Dec 4).
  const fall = Math.min(n, f('cupCatch'))
  const looks = want(n, glass, eye, marks, { rest: ride(fall, { at: glass.at, v: glassOf(ballAt(fall)).v }, eye, { path: middle, ease: HERO.fallEase }) })
  const caught = knocked(looks, n, [{ n: f('cupCatch'), way: glassOf(ballAt(f('cupCatch') - 1)).v, hard: HERO.catchHard, turn: 1 }], { ring: HERO.catchRing })
  if (waits() && n < f('launch')) {
    const drawn = Math.max(0, plungerDraw(n)) * ramp(n, 'cupCatch', 'lampPlate')
    const back = mul(unit(glassOf(ballAt(f('launch') + 1)).v, [0, 1, 0]), -HERO.windBack * drawn)
    const trembles = trembling({ ...caught, shift: add(caught.shift, back) }, n, HERO.windTremble * drawn)
    const wound = swung(trembles, trembles.face, HERO.windShake * drawn * drawn * Math.sin(n * HERO.windBeat))
    return { ...wound, shift: kept(wound.shift, wound.face) }
  }
  // FROM THE RELEASE TO THE BLOW (T103 h, 6:43 AM MT Dec 4): the take's `launch` is the plunger's release; till the tip meets him he lies still, his
  // point on HQ. His answer, the ride up the lane and the knock in his glass hang on the frame the tip meets him (`launchStruck`, read from the take).
  const hit = launchStruck()
  if (n < hit) return caught
  // SHOT 1.2: fired up the lane point first; on the arc the Retirement beach draws his tip and he trails it as he is carried by (ACT 2).
  const rides = ride(n, glass, eye, { since: hit, from: caught, over: HERO.fired, path: middle })
  const passes = passing(n, glass, eye, PLACES.beach, middle, { lag: HERO.beachLag, reach: px(HERO.beachReach), until: f('arc') + HERO.beachHold, over: HERO.beachBack, else: rides })
  // SHOT 1.3: from the slingshot's blow his tip goes to the lobby; in the door he strains at it, harder with every turn (ACT 3); thrown out, his tip
  // is still on the door (rulings 2, T2). He does not notice the ring on the flipper he clips.
  // The strain rises from the strike the door's turns hang on (table.ts, doorIn: the take's doorStrike, or the second on a take that sends him back).
  const strains = strain(n, glass, eye, PLACES.lobby, HERO.strainFrom + (1 - HERO.strainFrom) * between(n, doorIn(), f('doorTurn3')))
  const first = mixSeat(passes, strains, ramp(n, 'sling1', 'doorStrike'))
  // SENT BACK FROM THE DOOR (T131 bu 5; table.ts, again()): from the frame after the door's blow his point is his way (pin_pose_2's law: point
  // first off a blow), down into the cup and up the lane again; from the second slingshot his tip goes to the lobby as the first time. The way
  // is read on a road with the take's leaps closed (`road`), so a cut does not turn him.
  // (The pose builder's lines, T131 bx: `sentBack` above. The door's blow back is a blow as every other: struck on its own frame, point first
  // from the frame after.)
  const back = again() && n >= g('back') ? sentBack(n, glass, eye, first) : first
  const door = again() && n > g('sling') ? mixSeat(back, strains, between(n, g('sling'), g('strike'))) : back
  // The blows that throw him in his glass: the launch (flat against the back of the glass as he goes away up the lane), the slingshot, the throw.
  const struck = knocked(door, n, [
    { n: hit, way: glassOf(ballAt(hit + 1)).v, hard: HERO.launchHard },
    { n: f('sling1'), way: glassOf(ballAt(f('sling1') + 1)).v, hard: HERO.slingHard },
    { n: f('doorStrike'), way: glassOf(ballAt(f('doorStrike') + 1)).v, hard: HERO.strikeHard },
    { n: f('doorThrow'), way: glassOf(ballAt(f('doorThrow') + 1)).v, hard: HERO.throwHard },
    { n: f('tipTouch'), way: glassOf(ballAt(f('tipTouch') + 1)).v, hard: HERO.tipHard },
    // THE WAY BACK TO THE START (T130 bd 1; table.ts, again()): each of its blows throws him in his glass the way he leaves it after the blow's
    // stand; the plunger's second blow harder than its first. (The door's blow back, the lane's mouth, the plunger's second blow and the
    // lane's top: `sentBack`; the three keep their places in this list at no hardness, so that the blows after them are thrown to the side they were.)
    ...(again() ? ([['mouth', 0], ['blow', 0], ['top', 0], ['sling', HERO.slingHard], ['strike', HERO.strikeHard]] as const)
      .map(([name, hard]) => ({ n: g(name), way: glassOf(ballAt(g(name) + rests(g(name)) + 1)).v, hard })) : [])
  ])
  // THE WIND-UP AGAIN (table.ts, again()): as the plunger draws back under him the second time he sinks back in his glass against the way he will
  // be thrown, by the parts kit's own draw of the plunger, from his landing in the cup to the blow.
  if (again() && n >= g('catch') && n < g('blow')) {
    const sunk = mul(unit(glassOf(ballAt(g('blow') + rests(g('blow')) + 1)).v, [0, 1, 0]), -HERO.windBack * Math.max(0, plungerDraw(n)))
    return { ...struck, shift: kept(add(struck.shift, sunk), struck.face) }
  }
  // ON THE BLOW'S OWN FRAME HIS POINT IS AT HQ (T72 b): the blow presses him flat against the back of his glass on that frame (his answer, on the
  // blow's frame) and his point is not yet thrown off its line; the spin comes from the next frame.
  return n >= hit && n < hit + 1 ? { ...door, shift: struck.shift } : struck
}

export const cursor: Cursor = (a): CursorPose | null => {
  const pose = lensAt(a)
  return seatPose(seatAt(a.n, pose.eye, pose), glassOf(ballAt(a.n)))
}
