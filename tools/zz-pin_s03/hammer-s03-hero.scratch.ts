// SCRATCH, UNREAD. It would replace src/scenes/pinball/s03/hero.ts (md5 8a9ce83c8d56bfc5d858426925739005). It is imported by nothing and lies outside src. Below this line the file is the trial as drawn in scratch (md5 0071838870582651411fa799dce0b110 on my machine) with three comments put in other words of my own, the code equal: sequence 3's hero. On a take that lays the firehouse's slam inside the sequence every call is as it stood. On a take that does not, he rides the Street point first along the way the take sends him, is thrown by each blow the take names on him here, harder with each, turns his point to the bat from the steel ball's blow, points, jabs and clicks as before, and flies on after the click. New: eyeAt(), the eye of the lens that draws a frame, for the effects. New soft switch streetStruckRide, read by its word and off where the word is missing or where the pose kit beside it lacks the call: on, his line and his throw through the Street's first blows come from the pose kit's one call for a row of blows, so that his point comes round over some frames and not in one; the call is handed only the blows the take lays before the name signKick.2 and is asked only for the frames before it, and from that name's frame on he rides and is thrown as with the switch off; off, the ride and the throws are as they stood. The bat is asked of the take: the Street bat whose flank lies nearest his place on his landing's frame. 
// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the hero layer, by pin_s03: which act of the arrow is called on which frame. The acts are the pose builders' kit and
// the pinball's own tumble; this file only says which, from when, and what it is handed. A plain function of n; no memory.
import { table, FLIP } from '../../../table/layout'
import { BALL, TIER_Y, floorZ } from '../../../table/layout'
import { FPS } from '../clock'
import { homePose, toWorld } from '../../../stage/camera'
import type { Cursor, Lens } from '../contract'
import * as poses1 from '../kit/poses-1'
import { pointClick, pointClickMarks } from '../kit/poses-1'
import { knocked, pinned, pinnedJolt, ride, type Blow } from '../kit/poses-2'
import * as poses2 from '../kit/poses-2'
import { seatAt as seatBefore } from '../s02/hero'
import { add, seatPose, sub, swung, turned, type Glass, type Seat, type V3 } from '../kit/seat'
import * as lensCell from './lens'
import * as parts from '../kit/table-parts'
import * as SCENE_SWITCHES from '../switches'
import { at, hammer, sill, leafLandAt, named, since, standOf, within, ballAt, timeAt, trackAt, street, streetBlows, streetBlowsNamed, steelBlow } from '../kit/s03-names'

// MY OWN BEATS, each a length in frames counted from a named event. His act 5 runs on n, the film's own frames (ruling R8): in the slowed picture
// he alone moves at his own pace.
export const HERO = {
  flat: 6, // frames he lies thrown flat against the glass after a blow, before he tumbles
  jab: 2, // frames before the click on which he jabs at the flipper: cause before effect (ruling T67 b)
  hold: 20, // frames before his jab on which his point is held still where the fall leaves room for them (lens notes; the pose kit's marks give fewer in a short fall)
  tumble: 2.2, // turns a true second while he tumbles in his glass
  roll: 0.7, // and how far, in radians, the tumble rocks him out of the lens's plane, so it is a tumble and not a wheel
  sling: 0.5, // how hard a slingshot's kick knocks him, of a full blow (sequence 4's measure)
  held: 3, // frames after a blow's own on which his answer is still held (ruling T48 point 6)
  ring: 12, // frames a blow rings in him: thrown to the far wall of his glass and back
  top: 44, // pixels the flipper's top lies above the Street's floor (src/table/draw.ts draws it so): where his point lands
  show: 0.85 // the least share of his length the lens sees while he points at the flipper (SEEN at the kit's 0.6 on the click's own picture: his point
  // lay 0.78 toward the low lens and he read as a stub, not as an arrow; MEASURED 0.63 of his length seen there)
}

// The flipper he points at: the right Street flipper, and the place on it under his glass (across, down the page, in balls).
// (On a take without the firehouse in this sequence the bat is ASKED OF THE TAKE: the Street bat whose flank lies nearest his place on his
// landing's frame. With the firehouse it is the right Street bat, as it stood.)
const batNearLanding = (): string => {
  const b = ballAt(at('land'))
  const far = (f: (typeof table.flippers)[number]): number => {
    const a = (trackAt(`flipper.${f.index}`, at('land')) * Math.PI) / 180, side = f.side === 'right' ? -1 : 1, dx = side * Math.cos(a), dy = Math.sin(a)
    const k = Math.max(0, Math.min(FLIP.length, (b.x - f.pivot[0]) * dx + (b.y - f.pivot[1]) * dy))
    return Math.hypot(b.x - f.pivot[0] - dx * k, b.y - f.pivot[1] - dy * k)
  }
  return table.flippers.filter((f) => f.id.startsWith('street.flipper.')).sort((p, q) => far(p) - far(q))[0]!.id
}
export const FLIPPER_ID = street() ? batNearLanding() : 'street.flipper.right'
export const FLIPPER_INDEX = table.flippers.find((f) => f.id === FLIPPER_ID)!.index
export const flipperUnder = (n: number): { x: number; y: number } => {
  const f = table.flippers[FLIPPER_INDEX]!, b = ballAt(n), a = (trackAt(`flipper.${FLIPPER_INDEX}`, n) * Math.PI) / 180
  const side = f.side === 'right' ? -1 : 1, dx = side * Math.cos(a), dy = Math.sin(a)
  const k = Math.max(0, Math.min(FLIP.length, (b.x - f.pivot[0]) * dx + (b.y - f.pivot[1]) * dy))
  return { x: f.pivot[0] + dx * k, y: f.pivot[1] + dy * k }
}

export type Act =
  | { act: 'unseen' } // not drawn (no frame of this sequence since the door stops him outside: ruling T33)
  | { act: 'runIn' } // the sequence's frames before the leaf lands: he runs in point first along his way, sequence 2's own act carried on
  | { act: 'held' } // stopped against the firehouse's shut door: still, his flat side to the lens, his tip up the table at the door
  | { act: 'flat'; from: number[]; k: number } // thrown flat, away from what struck him; k 0 to 1 through HERO.flat
  | { act: 'tumble'; turns: number } // tumbling, on the slowed clock: the true seconds since the blow that set him tumbling
  | { act: 'pointClick'; phase: 'plant' | 'turn' | 'hold' | 'dip'; k: number; to: { x: number; y: number }; land: number; click: number } // act 5
  | { act: 'pointFirst'; heading: number } // act 6: tip along his heading, radians on the table

const BLOWS = ['kick', 'sling', 'wall'] as const // the kick (with Student Loans on its frame), the right slingshot, the top wall (ruling T40)
/** The act the arrow is in on frame n of the scene, and what the act is handed. */
/** The frame of his jab: the click's frame less HERO.jab. pin_pose_1's act of the point and the click is handed this frame as its click, so his tip
 *  thrusts at the flipper before the flipper's ring goes solid and before the flipper moves (ruling T67 b). */
export const jabAt = (): number => at('click') - (KIT_JAB ?? HERO.jab)
// THE JAB IS THE ACT'S OWN from pin_pose_1's kit of 5:58 AM MT December 4 on (it names JAB, and `plant`): such a kit is handed the click's own frame
// and jabs before it itself; the kit before it is handed the jab's frame as its click, as until now. One file for both, so no base breaks it.
const KIT_JAB = (poses1 as { JAB?: number }).JAB
const clickHanded = (): number => (KIT_JAB === undefined ? jabAt() : at('click'))
// Act 5 with the kit's `plant` off (pin_pose_1, for ruling T92 c): he does not stand planted first, his tip goes from his tumble straight onto the dead flipper.
const NO_PLANT: object = KIT_JAB === undefined ? {} : { plant: false }
/** The frame his tip is on the flipper and held there (the act's own mark): the ring under his tip may flicker from here, not before (T66 i). */
export const tipOnAt = (): number => marksAt().on
/** Act 5's own marks on this take, as the kit in the tree counts them. */
export const marksAt = (): ReturnType<typeof pointClickMarks> => pointClickMarks(aimAt(), clickHanded(), HERO.hold)
/** THE CLICK IS SET UP IN THE FALL (ruling T92 c): the frame he begins to turn his point down onto the dead flipper he is falling to: the top wall's
 *  own frame with the kit that goes straight onto the place (the blow still rings in what he comes from); with the kit before it, when the wall's blow
 *  has rung out in him (HERO.flat), never later than his landing. */
export const aimAt = (): number => (street() && steelBlow() !== null ? steelBlow()! : KIT_JAB === undefined ? Math.min(at('land'), at('wall') + HERO.flat) : at('wall'))
export function actAt(n: number): Act {
  if (n < (street() ? aimAt() : at('slam'))) return { act: 'runIn' } // on the Street without the firehouse he rides until he turns his point to the bat
  if (within(n, 'slam', 'kick')) return { act: 'held' }
  const land = aimAt(), click = at('click')
  if (n < land) {
    let blow: (typeof BLOWS)[number] = 'kick'
    for (const b of BLOWS) if (n >= at(b)) blow = b
    const k = since(n, blow) / HERO.flat
    const b0 = ballAt(at(blow))
    if (k < 1) return { act: 'flat', from: [b0.x, b0.y], k }
    return { act: 'tumble', turns: timeAt(n) - timeAt(at(blow) + HERO.flat) }
  }
  // Act 5 is pin_pose_1's (kit/poses-1.ts): its own marks say when he has stopped, stands planted, has his tip on the place, and is done.
  const m = marksAt(), jab = jabAt()
  if (n < m.done) {
    const to = flipperUnder(Math.min(n, click))
    if (KIT_JAB === undefined && n < m.stand) return { act: 'pointClick', phase: 'plant', k: (n - land) / Math.max(1, m.stand - land), to, land, click }
    if (n < m.on) { const from = KIT_JAB === undefined ? m.stand : land; return { act: 'pointClick', phase: 'turn', k: (n - from) / Math.max(1, m.on - from), to, land, click } }
    if (n < jab) return { act: 'pointClick', phase: 'hold', k: (n - m.on) / Math.max(1, jab - m.on), to, land, click }
    return { act: 'pointClick', phase: 'dip', k: (n - jab) / Math.max(1, m.done - jab), to, land, click }
  }
  const b = ballAt(n)
  return { act: 'pointFirst', heading: Math.atan2(b.vy, b.vx) }
}
// HIS SEAT IN THE GLASS: the acts above as the pose kit's seats (kit/seat.ts, kit/poses-1.ts, kit/poses-2.ts): a turn and a place in the glass, never a size,
// so nothing here can stretch, squash or scale him. The tumble is this file's (it runs on the take's true seconds); the blows are pin_pose_2's `knocked`;
// act 5, the point and the click, is pin_pose_1's `pointClick`; act 6, point first, is pin_pose_2's `ride`.
const px = (v: number): number => v * BALL
/** The ball on frame n on the take's own place, as the pose kit wants it: its middle in the stage's world and its way in pixels a film frame. */
const takenAt = (n: number): Glass => {
  const b = ballAt(n), k = (BALL * b.rate) / FPS
  return { at: toWorld(px(b.x), px(b.y), px(b.z) + BALL / 2), v: [b.vx * k, -b.vy * k, b.vz * k] }
}
// The leaf's foot where it lies on him, in the stage's world, and the leaf's blows after its landing, by name.
const leafFoot = (n: number): V3 => toWorld(px(ballAt(n).x), px(TIER_Y[2]! + LEAF.down), px(floorZ(2)) + BALL)
// (Under the hammer the leaf's landing is the first blow itself: the two after it are the thumps handed in, and the hold ends on the kick.)
const thumps = (): number[] => (hammer() ? [at('thump2'), at('thump3')] : [at('thump1'), at('thump2'), at('squeeze')])
const holdEnd = (): 'kick' | 'squeeze' => (hammer() ? 'kick' : 'squeeze')
// THE HAMMER (T127 m, o): the slam and the leaf's three blows as the pose kit's blows, each harder than the last, his point thrown to the other
// side by each; a new blow cuts off the throw before it (the pose kit's `cut`).
const HAMMER = { hard: [0.8, 0.87, 0.93, 1], ring: 9, hold: 3, sill: [0.65, 0.7, 0.75], swing: 1.36 } as const
const leafBlows = (): Blow[] => [at('slam'), at('thump1'), at('thump2'), at('thump3')].map((m, i) => ({ n: m, way: i === 0 ? into() : sub(takenAt(m).at, leafFoot(m)), hard: HAMMER.hard[i]!, turn: i % 2 === 0 ? 1 : -1 }))
// On a take that names the sill's bounces (T129 k, s) each bounce is a blow of its own between the thumps: it strikes him from below, softer than
// its thump and growing with it (`HAMMER.sill`), and throws his point back the other way. `swing`: with every blow on an even frame the film
// shows a blow's own frame only, where the pose kit lays seven tenths of a throw; the larger swing puts a whole throw on that picture. The blows are handed in the order they fall.
const sillBlows = (): Blow[] => (['bounce1', 'bounce2', 'bounce3'] as const).map((e, i) => ({ n: at(e), way: [0, 0, BALL] as V3, hard: HAMMER.sill[i]!, turn: 1 }))
// His point is thrown to the one side on every thump and to the other on every bounce: the turn goes by the blow's place in the order they fall.
const hammerBlows = (): Blow[] => (sill() ? [...leafBlows(), ...sillBlows()].sort((a, b) => a.n - b.n).map((b, i) => ({ ...b, turn: i % 2 === 0 ? 1 : -1 })) : leafBlows())
/** THE JOLT OF HIS GLASS under each of the leaf's blows (ruling T59 c), pixels of the stage's world: pin_pose_2's measure (under a fifth of his ball,
 *  on the blow's frame and the next, back on the take's place in six frames). The take's path is not changed: his glass ball (ball.ts) and his act
 *  add the same offset through the hold; the lens goes on reading the take's place, so the jolt is seen. ONE NAMED LEAVE (ruling T64 a): only
 *  while the take holds him at rest, houseSlam to houseOut, behind the pose kit's switch holdJolt; nowhere else does a cell move him. */
// The way he was going when the Student Loans plate stopped him (ruling T59 f): from his place two frames before the slam to his place on it, off the take.
const into = (): V3 => sub(takenAt(at('slam')).at, takenAt(at('slam') - 2).at)
// THE ROCK OF HIS GLASS between the leaf's blows (ruling T97 c; pin_pose_2's `push`, 6:03 AM MT December 4): handed in ONLY on frames where the leaf is
// SEEN lying on him: from its landing to the last blow, and only where the table-parts kit in the tree leans the leaf out over his crown (its switch
// leafLeansOut; a kit without it draws no leaf on him, and then there is no rock). At most 4 pixels; a pose kit that does not know the word takes nothing.
export const leafSeen = (n: number): boolean => (parts as { KIT_SWITCH?: { leafLeansOut?: boolean } }).KIT_SWITCH?.leafLeansOut === true && n >= leafLandAt() && n < at(holdEnd())
// HE SHOVES UP AGAINST THE LEAF BETWEEN THE BLOWS AND THE LEAF GIVES (rulings T112 a and h, T117 C): pin_pose_2's shove, the top of each on the frame
// before the next blow, down on the blow. Handed in ONLY where the table-parts kit in the tree lets the leaf give (its switch leafGives; the leaf's
// foot then rises by the pose kit's same reckoning and stays on his crown), so he never rises through a leaf that does not give. The pixels of the
// last shove's top are the parts kit's own figure where it gives one (ONE figure for his rise and the leaf's), 16 else.
const PARTS = parts as { KIT_SWITCH?: { leafGives?: boolean }; HOUSE?: { gives?: number } }
const shove = (n: number): object => (!hammer() && leafSeen(n) && PARTS.KIT_SWITCH?.leafGives === true ? { shove: PARTS.HOUSE?.gives ?? 16 } : {})
/** Whether he shoves the leaf up on frame n (for the sparks where leaf and crown grind). */
export const shovesAt = (n: number): boolean => 'shove' in shove(n) && joltAt(n)[2] > 0.5
// (Under the hammer: no rock and no shove; he is struck and does not fight, T127 o 3.)
const rock = (n: number): object => (leafSeen(n) && !hammer() ? { push: 4, ...shove(n) } : {})
// HIS POINT FIGHTS THE LEAF ON EVERY FRAME OF THE HOLD (T112 gg): the pose kit's held act is handed the shove from the slam to the kick, also on
// the frames before the leaf has landed and after the last blow. Only his point takes it: his glass's rise is `shove` above, unchanged, and the
// jolt and the rock are handed what they were. With the kit's switch holdShove off it does nothing.
const fights = (): object => (!hammer() && (parts as { KIT_SWITCH?: { leafLeansOut?: boolean } }).KIT_SWITCH?.leafLeansOut === true && PARTS.KIT_SWITCH?.leafGives === true ? { shove: PARTS.HOUSE?.gives ?? 16 } : {})
// UNDER THE LEAF HE IS TAKEN ON THE WHOLE FRAME (ruling T112 o 4: his arrow white and whole on the blows' frames, not a ghost): from the leaf's
// landing to the kick each picture shows his glass and his arrow whole in one place, as the parts kit takes its leaf. A blow turns him at once; caught
// at several turns inside one picture his arrow read as see-through, and his crown stood at other heights than the leaf inside the same picture.
const whole = (n: number): number => (n >= leafLandAt() && n < at('kick') ? Math.floor(n + 1e-6) : n)
// How far the hardest blow drives his glass, in balls: half the pose kit's own 0.12 (T112 nn: so that none of his glass leaves the picture when a blow drives him down).
// The parts kit lays its leaf on the same figure (its LEAF.him).
const JOLT_FAR = 0.06
// (Under the hammer this file adds no jolt: on that take his place already steps forward on each blow, and the leaf is laid on that place.)
export const joltAt = (n: number): V3 => (!hammer() && within(n, 'slam', holdEnd()) ? pinnedJolt(whole(n), takenAt(n), leafFoot(n), thumps(), { from: leafLandAt(), struck: at('slam'), until: at(holdEnd()), into: into(), far: JOLT_FAR * BALL, ...rock(n) }) : [0, 0, 0])
/** His glass on frame n where it is drawn: the take's place, with the jolt under the leaf's blows. */
export const glassAt = (n: number): Glass => { const g = takenAt(n); return { ...g, at: add(g.at, joltAt(n)) } }
const UP_TABLE: V3 = [0, 1, 0]
// The leaf's foot where it lies on him: balls down the Street (the leaf's face, the table-parts builder's measure, swung forward onto his crown) and
// the frames over which his point comes round from sequence 2's last seat onto it.
const LEAF = { down: 3.74, turn: 5 }
// The tumble: a turn in the lens's plane that rocks out of it, on the take's true seconds, so it slows with the film.
const tumbling = (n: number, glass: Glass, eye: V3): Seat => {
  const t = timeAt(n) - timeAt(at('kick'))
  const s = turned(UP_TABLE, sub(eye, glass.at), 1)
  return swung(swung(s, s.face, 2 * Math.PI * HERO.tumble * t), s.tip, HERO.roll * Math.sin(2 * Math.PI * HERO.tumble * 0.37 * t))
}
// The three blows of the sequence, each with the way it drives him.
const blowsAt = (): Blow[] => BLOWS.map((e) => ({ n: at(e), way: glassAt(at(e)).v as V3 }))
// AFTER THE CLICK, ONE ACT ACROSS THE BORDER (ruling T91 A 4; pin_s04 5:55 and pin_pose_2 5:57 AM MT December 4): point first along the way he has
// gone, struck by the left slingshot's kick on its own frame (the last of this sequence) half as hard as a full blow, thrown the way he leaves it,
// his answer held on the name's frame and the three after. The same call, word for word, as sequence 4 makes from the border on.
const path = (n: number): V3 => takenAt(n).at
const flies = (n: number, glass: Glass, eye: V3): Seat =>
  knocked(ride(n, glass, eye, { since: named('bank') && n >= at('bank') ? at('bank') : at('click'), path }), n, named('bank') ? [{ n: at('bank'), way: takenAt(at('bank') + 1).v as V3, hard: HERO.sling }] : [], { hold: HERO.held })
const point = (n: number): V3 => {
  const to = flipperUnder(n)
  return toWorld(px(to.x), px(to.y), px(floorZ(2)) + HERO.top)
}
// THE STREET WITHOUT THE FIREHOUSE: point first along the way the take sends him, thrown by each blow the take names on him here
// (the pose kit's `ride` and `knocked`, as sequence 4 calls them), harder with each; after a blow he does not look back past it. Nothing of his
// own stops or slows him: his place and his way are the take's on every frame.
const STREET_HARD = [0.5, 0.6, 0.8, 1]
// NO ABOUT-TURN IN ONE FRAME ON THE STREET'S BLOWS, behind its own soft switch, streetStruckRide: with the word on, and a pose kit that carries
// the call, his line and his throw through the Street's blows are the pose kit's one call for a row of blows: his point comes round from the way
// he came into a blow to the way he leaves it over some frames, and the throw is laid on that line. The blows, their hardness, the hold and the
// ring are the same as below. Off, the word missing, or a kit without the call: the ride and the throws as they stand below.
// IT ENDS AT A NAME: the call is handed the blows the take lays before `STRUCK_UNTIL` and is asked only for the frames before that name; from
// that name's frame on he rides and is thrown as below, switch or no switch. A take without the name: the call takes every blow.
type StruckRide = (n: number, glass: Glass, eye: V3, blows: readonly { n: number; hard?: number }[], path: (n: number) => V3, opts?: { hold?: number; ring?: number }) => Seat
const struckRide = (poses2 as unknown as { struckRide?: StruckRide }).struckRide
const STRUCK_UNTIL = 'signKick.2'
const STRUCK = (SCENE_SWITCHES as unknown as Record<string, unknown>).streetStruckRide === true && struckRide !== undefined
const streetRide = (n: number, glass: Glass, eye: V3): Seat => {
  const blows = streetBlows(), wall = at('wall'), all = wall < at('out') ? [...blows, wall] : blows
  const hard = (m: number, i: number): number => (m === wall ? 1 : STREET_HARD[Math.min(i, STREET_HARD.length - 1)]!)
  const until = streetBlowsNamed().find((b) => b.name === STRUCK_UNTIL)?.n ?? Infinity
  if (STRUCK && n < until) return struckRide!(n, glass, eye, all.map((m, i) => ({ n: m, hard: hard(m, i) })).filter((b) => b.n < until), path, { hold: HERO.held, ring: HERO.ring })
  const last = Math.max(...all.filter((m) => m <= n), -Infinity)
  return knocked(ride(n, glass, eye, { ...(last > -Infinity ? { since: last } : {}), path }), n, all.map((m, i) => ({ n: m, way: takenAt(m + 1).v as V3, hard: hard(m, i) })), { ring: HERO.ring, hold: HERO.held })
}
// The steel ball's blow on him while he points at the bat, and the slingshot's kick after the click: each thrown on its own frame.
const steelOn = (s: Seat, n: number): Seat => { const m = steelBlow(); return m === null ? s : knocked(s, n, [{ n: m, way: takenAt(m + 1).v as V3 }], { ring: HERO.ring, hold: HERO.held }) }
const POINT_FIRST = (SCENE_SWITCHES as unknown as Record<string, unknown>).kickPointFirst === true
const kickGone = (): number => at('kick') + standOf('kick') + 1
/** His seat in the glass on frame n for a lens whose eye is `eye`; null while the firehouse holds him. */
export function seatAt(n: number, eye: V3, before?: Seat): Seat | null {
  const a = actAt(n), glass = glassAt(n)
  if (a.act === 'unseen') return null
  if (street() && a.act === 'runIn') return streetRide(n, glass, eye)
  if (a.act === 'runIn') return before ?? ride(n, glass, eye)
  // THE HOLD (rulings T41 d and e, T50): the leaf has come down on the back of his crown. pin_pose_2's act: his tip on the leaf's foot, rocking and
  // straining under it, thrown off it by the leaf's landing and by each thump, harder each time; no two frames alike. On the slam's frame his point
  // is where sequence 2 left it the frame before and comes round from there (T50, point 3).
  // UNDER THE HAMMER (T127 m, o): no fight. He keeps the seat he came in with and each blow throws him off it, the pose kit's `knocked` with `cut`.
  if (a.act === 'held' && hammer()) return knocked(before ?? ride(n, glass, eye), whole(n), hammerBlows(), { ring: HAMMER.ring, hold: HAMMER.hold, cut: true, ...(sill() ? { swing: HAMMER.swing } : {}) })
  if (a.act === 'held') return pinned(whole(n), glass, eye, leafFoot(n), thumps(), { from: leafLandAt(), struck: at('slam'), until: at('kick'), before, over: LEAF.turn, into: into(), ...fights() })
  // POINT FIRST FROM THE PICTURE AFTER THE KICK'S STAND (T130 az 1; the pose kit's call), behind its own switch, kickPointFirst, read softly:
  // through the stand he keeps the struck pose; from the first frame after it to the next blow his point leads the way the take sends him,
  // with no turn in from another seat and nothing knocked round it. The stand is asked of the take.
  if (POINT_FIRST && hammer() && n >= kickGone() && n < at('sling')) return ride(n, glass, eye, { since: kickGone(), path })
  if (a.act === 'flat' || a.act === 'tumble') return knocked(tumbling(n, glass, eye), n, blowsAt(), { ring: HERO.ring })
  const land = aimAt(), click = at('click')
  // What he comes from (the tumble, with the blows still ringing in him) and what he goes to (point first along his way), both at this same frame.
  const rest = street() ? streetRide(n, glass, eye) : knocked(tumbling(n, glass, eye), n, blowsAt(), { ring: HERO.ring })
  // AFTER THE CLICK HIS POINT LEADS HIS FLIGHT (ruling T91 A 4): point first along his way, struck by the left slingshot's kick on its own frame; he
  // locks on the sign only from bank.2, in sequence 4. He is handed over the border with his point along his flight.
  // THROWN TO HIS NEW HEADING ON THE CLICK ITSELF (ruling T112 e): from the click's own frame his point leads the way the flipper throws him.
  if (n >= click && street()) return knocked(flies(n, glass, eye), n, at('sling') > click && at('sling') < at('out') ? [{ n: at('sling'), way: takenAt(at('sling') + 1).v as V3, hard: HERO.sling }] : [], { hold: HERO.held })
  if (n >= click) return flies(n, glass, eye)
  if (street()) return steelOn(pointClick({ n, land, click: clickHanded(), ...NO_PLANT, glass, eye, point: point(Math.min(n, click)), rest, after: flies(n, glass, eye), still: HERO.hold, show: HERO.show }), n)
  return pointClick({ n, land, click: clickHanded(), ...NO_PLANT, glass, eye, point: point(Math.min(n, click)), rest, after: flies(n, glass, eye), still: HERO.hold, show: HERO.show })
}
const lensOf = (lensCell as { lens?: Lens }).lens
/** The eye of the lens that draws a frame, in the stage's world: for a light that must sit where the lens sees his rim. */
export const eyeAt = (c: Parameters<Cursor>[0]): V3 => lensOf?.(c)?.eye ?? homePose(0).eye
// WHERE HIS POINT SHOWS ON HIS GLASS on a frame of the hold, for the star that sits where his point grinds on the slab's foot (T112 gg 2): from the
// glass's middle, in balls of the seat's own axes, out to the rim along his point as this frame's lens sees it (his tip laid flat to the lens),
// `sink` of a ball down the picture (a burst shows that much over the place it is born at) and `fore` of a ball toward the lens, so the slab does
// not hide it. The star goes where his point goes on every frame. Null outside the hold.
export const pointSeen = (c: Parameters<Cursor>[0], rim: number, fore: number, sink = 0): V3 | null => {
  if (actAt(c.n).act !== 'held') return null
  const eye = lensOf?.(c)?.eye ?? homePose(0).eye, tip = seatAt(c.n, eye)?.tip
  if (!tip) return null
  const one = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
  const e = one(sub(eye, glassAt(c.n).at)), along = tip[0] * e[0] + tip[1] * e[1] + tip[2] * e[2]
  const flat = one([tip[0] - e[0] * along, tip[1] - e[1] * along, tip[2] - e[2] * along])
  // Up the picture at his place, for a lens that keeps z up: z with its share along the lens's line taken off.
  const high = one([-e[0] * e[2], -e[1] * e[2], 1 - e[2] * e[2]])
  return [flat[0] * rim - high[0] * sink + e[0] * fore, flat[1] * rim - high[1] * sink + e[1] * fore, flat[2] * rim - high[2] * sink + e[2] * fore]
}
export const cursor: Cursor = (c) => {
  const eye = lensOf?.(c)?.eye ?? homePose(0).eye
  const slam = at('slam')
  // Before the leaf lands he keeps the seat of sequence 2's last own frame (point first along his way); from the landing his point comes round from it.
  const seat = seatAt(c.n, eye, street() ? undefined : c.n < slam + LEAF.turn || (hammer() && c.n < at('kick')) ? seatBefore({ ...c, n: Math.min(c.n, at('cutIn') - 1) }) : undefined)
  return seat ? seatPose(seat, glassAt(c.n)) : null
}
