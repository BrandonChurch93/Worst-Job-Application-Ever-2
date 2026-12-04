// THE HERO OF BARS 17 TO 41 (sequences s3 to s6), FIRST PASS: BLOCKING. Kept by the fight helper.
// What he does at every acted frame of the scene: his pose and his place, as plain numbers. One list of keys for the four sequences, so that each
// border is one frame of one track: what s3 ends on is what s4 begins on. The four hero cells ask this file and nothing else.
// A plain function of the frame: the keys are laid once when the file is read, from the clock's places (never a typed frame), and never changed.
//
// WHO AIMS AT WHOM (agreed with the boss helper, 1:44 AM MT Dec 4): whoever STRIKES aims at the other; the struck one reads nobody. So where HE strikes,
// his place is found from a point of the machine (STAND-IN, kit/fight-machine-standin.ts, until the machine's kit exports them); where IT strikes, his
// place is his own, written here, and the machine reads `heroSpot`.
// While he stands on the machine (32.1 to 35.1, 38.3 to 39.1) his place is read from the machine at every frame: he goes where it goes.
//
// WHAT IS A STAND-IN HERE (the nearest move that was there, bent to the shot; each to be acted in the second pass): the drag of 18.3 and 18.4, the turn
// away of 19.2, the grip on the spear point (22.3, 22.4), the rise under the leg (23.1), the flight through the glass (27.3+), the slalom's leans (28.3+ to 28.4+), the roll of 30.3, the press under the
// foot (31.1), the catch and the heave of the cannon (32.2+, 32.3), the open hand over the glass (34.1 to 34.4), the roll over the beam (37.1), the
// lunge (38.4), the stumble (40.1), the arm that hangs low from 37.4 (written as the hand of his trailing side: which arm that is on him is acting's).
import { POSES } from '../../../cursor/stand/rig'
import { at } from '../clock'
import { BODY, machineHull, machineStand } from './fight-machine'
import { MOVES, SCALE, frameOf, lay, points, sample, type Key, type Laid, type Move, type Seat, type StandPose, type V3, type When } from './fight-moves'

// Where he lies, wakes and powers up: fixed by the walk after the fight (RULED by the director; MEASURED by the wreck helper as the crater's place).
export const WAKE = { x: 275, y: 517 } as const
// A hand's breadth on the page, pixels (acting's: he is handed over 55 short of his waking place, two hand's breadths), and how high the lying arrow floats.
const HAND = 27.5
const LOW = 3
// The plain arrow lying: which way his point shows on the page. 0 is up the page; a turn to the right is negative.
const EAST = -Math.PI / 2
const AWAY = Math.PI * 0.62

// A point of the machine's body at a place of the clock.
const on = (when: When, b: readonly [number, number, number]): V3 => machineHull(frameOf(when), b[0], b[1], b[2])
const stood = (when: When): { x: number; y: number } => machineStand(frameOf(when))
// Where he rides: on the glass over the button; in front of the bare button (toward the nose).
const GLASS: Seat = BODY.button
const FRONT: Seat = [BODY.lip, 0, BODY.deck]
// On the glass he stands at its rear end when he takes the cannon: pixels from the glass's middle toward the machine's rear (the glass is 190 long).
// THE WORD'S END (the director, 6:58 AM MT Dec 4, from the critic on the boss's cannon sheet: his back foot stood on the cap over the word's end, it
// read "Subm" on film 10186 to 10200 and "Submi" on 10203). MEASURED on a still of 34.4: the word reaches 37 pixels to either side of the glass's
// middle, the cap 68. At 75 his back foot's middle was 18 to 40 pixels behind the glass's middle, on the last letters. At 117 it is 58 to 82 behind:
// off the word by 20 pixels and more, from the catch of 32.2+ to the last frame of bar 33. No cue is moved; his hands come 42 nearer the pivot.
const REAR = 117
// THE CAP'S END (the critic on the sheet 83d5685c, 8:27 AM MT Dec 4: the word read whole on all five, but his shoe and shin lay on the cap's right
// end, on the orange right of the t, on film 10190, 10197 and 10203). His shoe is 17 pixels to either side of the foot's middle and the cap reaches 68
// from the glass's middle; his front foot stood 58 to 82 behind it and slid toward the word with every wrench. Now the front foot is PLANTED 96
// behind the glass's middle from the catch to the throw, its shoe's end 11 behind the cap's end, and his body goes back over it as before; the back
// foot is where it was (the critic: both shoes on something). His hands, his body and the pivot's torn end (`holds`) are not moved.
const HEEL = 96
const stand = (x: number, back: number): StandPose['feet'] => [[(HEEL - x) / SCALE, 0], [back, 0]]
// The heave of the cannon (32.3) and the three wrenches after it (32.4, 32.4e, 32.4+): each a step higher and farther back than the one before.
const HEAVE: readonly Partial<StandPose>[] = [
  { hip: [-12, 30], lean: 0.6, hands: [[6, 78, 10], [14, 70, 12]], stretch: 1.08, strain: 1, tremble: 0.5 },
  { hip: [-14, 31], lean: 0.68, hands: [[-4, 83, 10], [4, 75, 12]], stretch: 1.08, strain: 1, tremble: 1 },
  { hip: [-15, 31], lean: 0.75, hands: [[-10, 86, 10], [-2, 78, 12]], stretch: 1.08, strain: 1, tremble: 1 },
  { hip: [-16, 31], lean: 0.82, hands: [[-16, 88, 10], [-8, 80, 12]], stretch: 1.08, strain: 1, tremble: 1 }
]

// The legs of a stand at rest: the rig's own, a knee bowed to each side and a shoe turned to each side (bar 33 on the glass, bar 41 on the floor).
const REST: Partial<StandPose> = { knees: [-1, 1], toes: [-1, 1] }
const heave = (i: number): Partial<StandPose> => ({ ...HEAVE[i]!, feet: stand(REAR - 6 - 4 * i, 30) })
// HIS STAND ON THE GLASS IN BAR 33, trials for the pass after pass 8 (the director, 10:49 AM MT Dec 4, from the critic on the sheet a6cdd4ea). Each
// trial has its own number here and is left out alone by setting it to 0.
// (1) Film 10214, one shoe counted where two stand: his rear foot is up on its toe, the heel 8 off the glass, and 8 further back along his line
// (12 pixels), so the two shoes are unlike and further apart. His feet lie in his one plane: no key can set one foot nearer the lens than the other.
const REAR_TOE = 1
// (2) Film 10203, his front shoe over the cap's right end: the shoe is long before its foot and short behind it (23 pixels and 9), and its toe
// pointed at the cap. Turned from the cap, the shoe's end is 14 pixels further from it, and he has not moved.
const TOE_AWAY = 1
// (3) The same shoe: from the frame after 32.4a to 33.4 he stands 22 pixels further back, both feet and his whole body; the heave before it is not
// changed, and his way in to kneel on 34.1 is 22 longer in the same frames. BY THE STAND-IN'S MEASURE the glass ends 95 behind its middle: his front
// foot is then 21 past its end, at the glass's height (136) over a deck 13 lower, and his rear shoe reaches 196 behind it (208 with trial 1), where
// the cannon's pivot is (199, behind the hull's rear end). Whether he reads as standing in the air or off the hull is for the drawn sheet.
const BACK = 22
const rest33 = (hip: StandPose['hip'], front: number, rear: number): Partial<StandPose> => ({
  ...REST, hip, feet: [[front, 0], [rear + 8 * REAR_TOE, 8 * REAR_TOE]], pitch: [0, 0.6 * REAR_TOE], toes: [TOE_AWAY ? 1 : -1, 1]
})

// What leaves his hand: the frame it leaves the palm, the place of the clock it lands on, which hand's side, and the point it lands on.
interface Shot { leaves: number; lands: number; to: V3 }
const shots: Shot[] = []
// What he lands on the machine or takes from it, for whoever draws a flash or a sound: the place of the clock, what, and where on the page.
export interface Contact { at: string; frame: number; kind: 'punch' | 'kick' | 'blast' | 'block' | 'taken' | 'land'; x: number; y: number; z: number }
const contacts: Contact[] = []
const hit = (name: string, kind: Contact['kind'], p: V3): void => { contacts.push({ at: name, frame: at(name), kind, x: p[0], y: p[1], z: p[2] }) }

// From 37.4 one arm hangs low and open: the move is thrown with the other.
const low = (move: Move): StandPose => { const m = MOVES[move]; return { ...m, hands: [[-14, 14, 5], m.hands[1]], grip: [0, m.grip[1]] } }

// THE TWO TRIES TO RISE of the plain arrow (17.3 and 18.1): how far his plane tips up off the floor, 0 flat and 1 upright, higher the second time.
// The share of it on each frame after the beat: up, a shake, the top, a shake, and down. A plain function of the frame.
// EACH LYING POSE ITS OWN (the director, 8:48 AM MT Dec 4, from the critic on the sheet 62219738: turns of 12 and 21 degrees are too small to see).
// Two more tips of his plane, each with its own share by frame: the shock of 17.1 throws him up tumbling (THROWN), and on his third and hardest pull
// (18.2) his point rears up off the floor before it bites (REARED).
type Share = readonly (readonly [number, number])[]
const TRY: Share = [[0, 0], [5, 0.6], [9, 0.4], [13, 1], [17, 0.75], [21, 0]]
const THROWN: Share = [[0, 0], [6, 1], [10, 0.5], [14, 0]]
const REARED: Share = [[0, 0], [5, 1], [9, 0.5], [13, 0]]
const TRIES: readonly (readonly [string, number, Share])[] = [['17.1', 0.4, THROWN], ['17.3', 0.25, TRY], ['18.1', 0.4, TRY], ['18.2', 0.3, REARED]]
export function heroTips(n: number): number {
  for (const [beat, top, share] of TRIES) {
    const k = n - at(beat)
    if (k <= 0 || k >= share[share.length - 1]![0]) continue
    for (let i = 1; i < share.length; i++) {
      const [f0, v0] = share[i - 1]!, [f1, v1] = share[i]!
      if (k <= f1) return top * (v0 + ((v1 - v0) * (k - f0)) / (f1 - f0))
    }
  }
  return 0
}

// Where the middle of his feet must be for the MIDDLE of the lying arrow to be on a place of the page, his point turned by `lean`.
const lyingAt = (mx: number, my: number, lean: number): [number, number] => {
  const hip = MOVES.lying.hip
  return [mx - (hip[0] - Math.sin(lean) * 12), my + hip[1] + Math.cos(lean) * 12]
}

function s3(k: Laid): void {
  // BORDER IN 17.1 (acting hands him over so, STATED 1:53 AM MT): the plain arrow, no limbs, flat, his middle at page (330,522), 3 pixels over the
  // floor, two hand's breadths short of his waking place, his point toward the machine.
  const x0 = WAKE.x + 2 * HAND, y0 = WAKE.y + 5, lie = { lean: EAST }, far = { lean: AWAY }
  const A = lyingAt(x0, y0, EAST), D = lyingAt(WAKE.x, WAKE.y, AWAY)
  // He lies with his middle on a place of the page, his point turned by `lean`, `lift` pixels over where he floats.
  const lies = (when: When, mx: number, my: number, lean: number, lift = 0, e: 'hold' | 'line' | 'in' | 'out' | 'smooth' = 'smooth', stretch = 1): void => k.put(when, 'lying', ...lyingAt(mx, my, lean), LOW + lift, 1, e, { lean, stretch })
  const W = WAKE, T = Math.PI
  k.put('17.1', 'lying', ...A, LOW, 1, 'hold', lie)
  // The shock throws him a hand off the floor, tumbling: turned 46 degrees, his plane tipped up (THROWN), at his longest. He comes down flat and
  // short (0.88), turned the other way; hops once more, low and short, turned 40 degrees to that side; and settles a little askew.
  lies(['17.1', 6], x0, y0, EAST - 0.8, 20, 'out', 1.08)
  lies('17.1+', x0, y0, EAST + 0.3, 0, 'in', 0.88)
  lies(['17.1+', 4], x0, y0, EAST + 0.7, 8, 'out', 0.9)
  lies(['17.1+', 9], x0, y0, EAST + 0.1, 0, 'in')
  // HE IS NEVER STILL FOR MORE THAN HALF A BEAT (the director, 6:29 AM MT Dec 4, on pass 5: he lay still in two held pictures; before it, polish
  // order 2 line C and order 4 line T). No cue is moved: the shocks of 17.1 and 17.1+ stand, the steps of 18.3 and 18.4 stand. Between them he
  // fights to get away and cannot. He is the plain arrow, so it is his point that does it: on beats 2 and 4 of bar 17 and beat 2 of bar 18 he PULLS
  // (the point swings out, bites, the tail is dragged after it toward his waking place); on 17.3 and 18.1 he TRIES TO RISE (the point comes up,
  // shakes, higher the second time) and it fails: he drops and SLIPS back what he had won. `d` is how far he has got along the line to that place.
  const got = (d: number): [number, number] => [x0 - d, y0 - (d * 5) / (2 * HAND)]
  // NO POSE COMES TWICE (the critic on the sheet 08a964ea, the director 7:04 AM MT): each pull swings his point to its own side and by its own angle
  // (`swing`), lifts him its own height, and leaves him lying a little askew in its own way (`rest`); each try to rise ends askew in its own way too.
  const pull = (beat: string, d0: number, d1: number, swing: number, rest: number, lift: number): void => {
    const half = `${beat}+`
    lies([beat, 5], ...got(d0), EAST + swing, lift, 'out')
    lies([beat, 9], ...got(d0 + 1), EAST + swing * 0.75, lift - 1, 'line')
    // The point has bitten and gone ahead, the tail has not come yet: he is at his longest (1.08); then the tail whips after it and he is bunched short.
    lies([beat, 12], ...got(d0 + (d1 - d0) * 0.35), EAST + swing * 0.5, lift / 2, 'line', 1.08)
    lies(half, ...got(d1), EAST - swing * 0.36, lift, 'smooth', 0.92)
    lies([half, 5], ...got(d1), EAST + rest, 0, 'out')
  }
  // The try: his point turns and shakes on the floor while his plane tips up off it (`heroTips`, below, on the same frames) and falls back.
  // It fails: he falls over ACROSS his line (`drop`: far to one side, flat and short), lies so three frames, and slips back askew (`rest`).
  const rise = (beat: string, d0: number, d1: number, turn: number, drop: number, rest: number): void => {
    const down = TRY[TRY.length - 1]![0]
    TRY.forEach(([f, share], i) => { if (i > 0 && i < TRY.length - 1) lies([beat, f], ...got(d0), EAST + turn * (0.55 + 0.6 * share), 0, i === 1 ? 'out' : 'line') })
    // The fall takes its four frames at one even speed (the critic on the sheet a6cdd4ea: eased in, it was a quarter turn on its last frame, a jump).
    lies([beat, down], ...got(d0), EAST + drop, 0, 'line', 0.9) // he drops across
    lies([beat, down + 3], ...got(d0 + (d1 - d0) * 0.3), EAST + drop * 0.96, 0, 'line')
    lies([beat, down + 6], ...got(d1), EAST + rest, 0, 'out') // and slips back
  }
  k.hold('17.2')
  pull('17.2', 0, 8, -0.5, 0.1, 3)
  k.hold('17.3')
  // He goes down ONCE and stays down across his line until the pull of 17.4 swings him out of it (the same sheet: he was propped again 14 frames on).
  rise('17.3', 8, 0, -0.2, 1.5, 1.4)
  k.hold('17.4')
  pull('17.4', 0, 12, 1.35, -0.1, 4)
  k.hold('18.1')
  rise('18.1', 12, 2, 0.3, -1.2, -0.5)
  k.hold('18.2')
  pull('18.2', 2, 9, 1.1, 0, 6)
  k.hold('18.3')
  // 18.3 and 18.4, its two steps: each shakes him off the floor, then he drags himself a hand's breadth toward the left edge: his point swings
  // out toward the edge first, his tail comes after it.
  lies(['18.3', 3], ...got(9), EAST - 0.08, 9, 'out')
  lies(['18.3', 7], ...got(13), EAST + 0.3, 2, 'in')
  lies('18.3+', W.x + HAND + 4, W.y + 2.5, EAST - 0.14, 3, 'smooth')
  lies(['18.3+', 6], W.x + HAND, W.y + 2.5, EAST, 0, 'out')
  k.hold('18.4')
  lies(['18.4', 3], W.x + HAND, W.y + 2.5, EAST - 0.08, 10, 'out')
  lies(['18.4', 7], W.x + HAND - 6, W.y + 2, EAST + 0.34, 2, 'in')
  lies('18.4+', W.x + 4, W.y, EAST - 0.16, 3, 'smooth')
  lies(['18.4+', 6], W.x, W.y, EAST, 0, 'out')
  k.hold('19.1')
  // 19.1 the last foot plants over him: the hardest shock, he is thrown a hand up and comes down askew. 19.1+ the helm comes down: he shrinks flat.
  lies(['19.1', 4], W.x, W.y, EAST + 0.2, 16, 'out')
  lies(['19.1', 10], W.x, W.y, EAST + 0.12, 0, 'in')
  k.hold('19.1+')
  lies(['19.1+', 5], W.x, W.y, EAST + 0.04, 0, 'out')
  k.hold('19.2')
  // 19.2 to 20.1 his point turns away, toward the edge and the dark: three heaves, one on each beat, each with a rest after it; he ends turned away.
  lies('19.2+', W.x, W.y, -0.16 * T, 4, 'smooth')
  lies(['19.2+', 5], W.x, W.y, -0.14 * T, 0, 'in')
  k.hold('19.3')
  lies('19.3+', W.x, W.y, 0.18 * T, 4, 'smooth')
  lies(['19.3+', 5], W.x, W.y, 0.2 * T, 0, 'in')
  k.hold('19.4')
  lies('19.4+', W.x, W.y, 0.52 * T, 4, 'smooth')
  lies(['19.4+', 5], W.x, W.y, 0.54 * T, 0, 'in')
  k.hold(['20.1', -6])
  k.put('20.1', 'lying', ...D, LOW, 1, 'smooth', far)
  // THE SAME RULE ON TO 22.2 (the director, 6:48 AM MT Dec 4, on pass 5: "he lies through five and a half bars, nothing happens to him"): never still
  // over half a beat, and on each bar something is done by him. No cue is moved and he is the plain arrow: no limb, no tip up (flat on the floor).
  // `fled` is a place `d` pixels from his waking place along the way his point shows, away from the machine.
  const fled = (d: number): [number, number] => [W.x - Math.sin(AWAY) * d, W.y - Math.cos(AWAY) * d]
  // The pull of a pinned arrow: his point swings out and bites, his tail is dragged after it from d0 to d1. Laid on frames after a beat.
  // Each to its own side and by its own angle (`swing`), so that no pose comes twice.
  const crawl = (beat: string, f: number, d0: number, d1: number, swing: number): void => {
    lies([beat, f], ...fled(d0), AWAY + swing, 3, 'out')
    lies([beat, f + 4], ...fled(d0 + 1), AWAY + swing * 0.73, 2, 'line')
    lies([beat, f + 9], ...fled(d1), AWAY - swing * 0.4, 3, 'smooth')
  }
  // 20.1, 20.2, 20.3 the spear leg rises a notch at a time: on each notch he flinches (his point jerks toward the dark, less each time) and slips
  // back what he had won; between the notches he CRAWLS from under it, a third of a hand each time.
  for (const [beat, by, d0, d1, swing, rest] of [['20.1', 0.12, 0, 8, 0.3, 0.05], ['20.2', 0.09, 8, 8, -0.26, -0.07], ['20.3', 0.06, 8, 10, 0.42, 0.1]] as const) {
    lies([beat, 4], ...fled(d0), AWAY + by, 3, 'out')
    lies([beat, 10], ...fled(0), AWAY, 0, 'in')
    crawl(beat, 14, 0, d1, swing)
    lies([beat, 27], ...fled(d1), AWAY + rest, 0, 'out')
  }
  // 20.4 the leg stops at the top: his point whips round toward it and shakes there (he looks at what is coming), then he shrinks back onto his
  // place: the arms punch out here on 22.3.
  lies(['20.4', 4], ...fled(10), AWAY - 0.45, 4, 'out')
  lies(['20.4', 8], ...fled(10), AWAY - 0.38, 3, 'line')
  lies(['20.4', 12], ...fled(10), AWAY - 0.47, 4, 'line')
  lies(['20.4', 16], ...fled(10), AWAY - 0.4, 3, 'line')
  lies(['20.4', 20], ...fled(4), AWAY + 0.1, 1, 'in')
  lies(['20.4', 25], ...fled(0), AWAY, 0, 'out')
  k.hold('21.1')
  // 21.1 the spear leg comes down on him: he is knocked a hand off the floor in the dust and drops back, askew, and lies half a beat.
  lies(['21.1', 4], W.x, W.y, AWAY - 0.22, 14, 'out')
  lies(['21.1', 11], W.x, W.y, AWAY - 0.1, 0, 'in')
  lies('21.1+', W.x, W.y, AWAY, 0, 'smooth')
  k.hold('21.2')
  // 21.2 he pulls to get out from under its point and it holds him: he springs back onto his place.
  crawl('21.2', 4, 0, 7, -0.34)
  lies(['21.2', 18], ...fled(0), AWAY + 0.1, 1, 'in')
  lies(['21.2', 23], ...fled(0), AWAY, 0, 'out')
  k.hold('21.3')
  // 21.3 gold shows under him: his point lifts a finger and shakes, and sags. 21.4 its shoulder shudders: he lifts again, higher.
  lies(['21.3', 5], W.x, W.y, AWAY + 0.05, 4, 'out')
  lies(['21.3', 9], W.x, W.y, AWAY - 0.03, 2, 'line')
  lies(['21.3', 13], W.x, W.y, AWAY + 0.04, 4, 'line')
  lies('21.3+', W.x, W.y, AWAY, 1, 'smooth')
  lies(['21.3+', 7], W.x, W.y, AWAY + 0.03, 0, 'smooth')
  k.hold('21.4')
  lies(['21.4', 5], W.x, W.y, AWAY + 0.07, 6, 'out')
  lies(['21.4', 9], W.x, W.y, AWAY - 0.04, 4, 'line')
  lies(['21.4', 13], W.x, W.y, AWAY + 0.05, 6, 'line')
  lies('21.4+', W.x, W.y, AWAY, 2, 'smooth')
  lies(['21.4+', 7], W.x, W.y, AWAY - 0.03, 3, 'smooth')
  k.hold('22.1')
  // 22.1 he holds it up, shaking, and from there the shaking GROWS, a little higher and wider every four frames, up to the frame his arm comes out.
  lies(['22.1', 5], W.x, W.y, AWAY + 0.06, 7, 'out')
  lies(['22.1', 9], W.x, W.y, AWAY - 0.04, 5, 'line')
  lies(['22.1', 13], W.x, W.y, AWAY + 0.04, 7, 'line')
  for (let i = 0; i < 9; i++) lies(['22.1', 17 + 4 * i], W.x, W.y, AWAY + (i % 2 ? 1 : -1) * (0.05 + 0.006 * i), 5 + 0.6 * i + (i % 2 ? 2 : 0), 'line')
  lies(['22.3', -4], W.x, W.y, AWAY, 0, 'in')
  k.hold(['22.3', -4])
  // 22.3 the first arm punches out and grips the point; 22.4 the second; 22.4+ the two shove it up a hand's breadth.
  k.strike('22.3', 'gripOne', ...D, LOW, 1, 2, far)
  // The one arm that holds the point TREMBLES under it (the director, 6:53 AM MT Dec 4): hand and body a pixel or two to and fro every four frames.
  for (let i = 0; i < 5; i++) {
    const w = i % 2 ? -1 : 1
    k.put(['22.3', 6 + 4 * i], 'gripOne', ...D, LOW, 1, 'line', { lean: AWAY + 0.025 * w, hands: [[-12, 44, 3], [4 + 1.5 * w, 40, 30 - w]] })
  }
  k.hold(['22.4', -4])
  k.strike('22.4', 'gripBoth', ...D, LOW, 1, 2, far)
  k.put('22.4+', 'gripBoth', ...D, LOW, 1, 'out', { ...far, hands: [[-4, 40, 50], [6, 40, 50]] })
  k.hold(['23.1', -3])
  // 23.1 the legs punch out as a pair and he starts to rise under the leg, lifting it: by 23.2 he stands, both hands up under it.
  k.put('23.1', 'gripBoth', ...D, LOW, 1, 'in', { ...far, legs: 1, feet: [[-14, 0], [14, 0]], hands: [[-4, 40, 50], [6, 40, 50]] })
  k.put('23.2', 'lift', WAKE.x, WAKE.y, 0, 1, 'smooth')
  // 23.2 to 24.3: the power-up stands in its approved pose (POSES.power of his body, with the dip before it; NAMED by acting 1:55 AM MT). Its flame is acting's.
  k.put(['23.3+', -6], POSES.powerDip, WAKE.x, WAKE.y, 0, 1, 'smooth')
  k.put('23.3+', POSES.power, WAKE.x, WAKE.y, 0, 1, 'out')
  k.hold('24.2+')
  k.put('24.3', 'crouch', WAKE.x, WAKE.y, 0, 1, 'smooth')
  k.hold('24.4+')
}

function s4(k: Laid): void {
  // 24.4+ he is gone from the crouch, low, left to right; BORDER 25.1: the flying uppercut lands under the open helm on the first frame of the shot.
  const chin = on('25.1', BODY.chin), u = k.feetFor('upper', 1, 'top', chin)
  k.put(['24.4+', 7], 'upWind', (WAKE.x + u[0]) / 2, (WAKE.y + u[1]) / 2, u[2] * 0.5, 1, 'in', { lean: -0.9 })
  k.strike('25.1', 'upper', u[0], u[1], u[2], 1, 3)
  hit('25.1', 'punch', chin)
  k.put('25.2', 'upper', u[0] + 8, u[1], u[2] + 46, 1, 'out') // he hangs at the top of the blow
  k.put(['25.3', -5], 'brace', u[0] - 10, u[1], 20, 1, 'in')
  // 25.3 the hull falls and the near foreleg swats: guard up, he takes it on both forearms and skids left to 25.4.
  const g = { x: u[0] - 30, y: u[1] }
  k.put('25.3', 'brace', g.x, g.y, 0, 1, 'line')
  hit('25.3', 'block', [g.x + 30, g.y, 85])
  k.put(['25.3', 3], 'skid', g.x - 14, g.y, 0, 1, 'line')
  // He is never still here (critics of pass 3: he stood still from 25.4 to 26.1): the skid runs on past beat 4, slowing, he sinks into the coil
  // as it dies, and on 26.1 his feet are already off the floor.
  k.put('25.4', 'skid', g.x - 74, g.y, 0, 1, 'line')
  k.put(['25.4', 12], 'skid', g.x - 96, g.y, 0, 1, 'out') // the skid ends right of the jagged glass of the left pane (page x 372)
  k.put(['26.1', -4], 'crouch', g.x - 100, g.y, 0, 1, 'smooth', { lean: -0.5, stretch: 0.88 })
  // Bar 26, beats 1 and 2: he pushes off and flies back in; 26.2+ the flying side kick into the eye.
  const eye = on('26.2+', BODY.eye), kk = k.feetFor('kick', 1, 'shoe', eye)
  k.put('26.1', 'fly', g.x - 84, g.y, 16, 1, 'in', { lean: -0.8 })
  k.put('26.1+', 'fly', g.x - 30, g.y, 74, 1, 'line')
  k.put(['26.2+', -6], 'kickWind', kk[0] - 70, kk[1], kk[2] - 10, 1, 'line')
  k.strike('26.2+', 'kick', kk[0], kk[1], kk[2], 1, 3)
  hit('26.2+', 'kick', eye)
  // 26.3 to 26.4+: the flurry of four on the helm, one blow to an eighth, in the air; it gives a half step with each pair and he goes with it.
  const blows: [string, Move, Move][] = [['26.3', 'windR', 'airR'], ['26.3+', 'windL', 'airL'], ['26.4', 'windR', 'airR'], ['26.4+', 'windL', 'airL']]
  let last: V3 = kk
  for (const [name, wind, blow] of blows) {
    const face = on(name, BODY.face), f = k.feetFor(blow, 1, 'fist', face)
    k.put([name, -6], wind, f[0] - 12, f[1], f[2], 1, 'smooth')
    k.strike(name, blow, f[0], f[1], f[2], 1, 2)
    hit(name, 'punch', face)
    last = f
  }
  // 27.1 the helm butt takes him in the chest and throws him up and back, limbs loose (he is struck: the place is his own).
  k.put(['27.1', -4], 'guard', last[0] - 6, last[1], last[2], 1, 'smooth')
  k.put('27.1', 'rag', last[0] - 14, last[1], last[2], 1, 'line')
  hit('27.1', 'taken', [last[0] + 20, last[1], last[2] + 50])
  // (How high: so that his point stays under the top edge of the wide lens of this shot; he was cut by it, the director's order 5 line Z.)
  k.put('27.2', 'rag', last[0] - 190, last[1], last[2] + 90, 1, 'out', {}, 0.4)
  k.unwind(-0.4)
  // Beat 2: he rights himself and comes straight back in a dive; 27.3 the wing swat takes him out of it, leftward, flat and fast.
  k.put('27.2+', 'flyCocked', last[0] - 150, last[1], last[2] + 84, 1, 'smooth')
  const sw = { x: last[0] - 40, y: last[1], lift: last[2] + 40 }
  k.put('27.3', 'fly', sw.x, sw.y, sw.lift, 1, 'in')
  hit('27.3', 'taken', [sw.x + 40, sw.y, sw.lift + 40])
  // THE FLIGHT (orders 5 line Z and 8 point 6: it was not seen). Half a beat from the swat to the glass. These keys are laid by the MIDDLE of his body,
  // which goes from the swat to the pane at one even speed in a low arc (it stood still for six frames while he spun, and his point went under the
  // floor after the glass: MEASURED on the keys of pass 4). He does not spin: the blow folds him and he is flung back first, hips leading, his point
  // and his arms and legs streaming behind him toward the machine; he sinks a little head-down on the way.
  const off = k.feetFor('fly', 1, 'middle', [0, 0, 0]) // from the middle of his body to the place of his key, in the dive he is struck out of
  const swat: V3 = [sw.x - off[0], sw.y - off[1], sw.lift - off[2]], pane: V3 = [372, WAKE.y + 4, 80]
  const FLUNG: Partial<StandPose> = { hip: [0, 30], hands: [[56, 44, 4], [60, 28, 4]], grip: [0, 0], feet: [[36, 14], [42, 34]], pitch: [0.6, 0.6] }
  const flung = (when: When, mid: V3, turn: number, e: 'line' | 'in' | 'out' = 'line', o: Partial<StandPose> = FLUNG): void => {
    const lean = turn * Math.PI * 2, f = k.feetFor('rag', 1, 'middle', mid, { ...o, lean })
    k.put(when, 'rag', f[0], f[1], f[2], 1, e, { ...o, lean })
  }
  const way27 = (u: number, bump = 22): V3 => [swat[0] + (pane[0] - swat[0]) * u, swat[1] + (pane[1] - swat[1]) * u, swat[2] + (pane[2] - swat[2]) * u + bump * 4 * u * (1 - u)]
  const FLIGHT = 14 // frames from 27.3 to 27.3+ (the clock's eighth)
  ;[2, 5, 8, 11].forEach((d) => flung(['27.3', d], way27(d / FLIGHT), -0.16 - 0.12 * (d / FLIGHT)))
  // 27.3+ he goes through the jagged glass left standing at the foot of the LEFT pane (the wall on page x 372), back first, and comes down at the lip
  // of his crater: past the glass he comes upright again as he falls, onto his knees.
  flung('27.3+', pane, -0.28)
  hit('27.3+', 'land', [372, WAKE.y + 4, 60])
  flung(['27.3+', 3], [346, WAKE.y + 4, 58], -0.2)
  flung(['27.3+', 6], [326, WAKE.y + 4, 44], -0.08, 'line', { ...FLUNG, hands: [[40, 50, 4], [48, 34, 4]], feet: [[24, 24], [36, 30]] })
  k.put(['27.3+', 10], 'slide', WAKE.x + 58, WAKE.y + 3, 0, 1, 'line', {}, 0)
  k.put('28.1', 'slide', WAKE.x + 26, WAKE.y + 2, 0, 1, 'out')
  // 28.1 he slides out of the shards on one knee and one hand. WHAT IT COSTS HIM: to 28.2+ he only gets his head up and one foot under him.
  k.put(['28.1', 8], 'down', WAKE.x + 22, WAKE.y + 2, 0, 1, 'smooth')
  k.put('28.2+', 'kneel', WAKE.x + 22, WAKE.y + 2, 0, 1, 'smooth', { lean: -0.1 }) // still on one knee, he looks up
  k.hold(['28.3', -3])
  // 28.3 he leaves the floor, late; 28.3+, 28.4, 28.4+: a low slalom, three leans, toward the machine's near foreleg, each blast behind him.
  const knee = on('29.1', BODY.knee), from = { x: WAKE.x + 22, y: WAKE.y + 2 }, fore29 = on('29.1', BODY.forefoot)
  // IN FRONT OF THE FORELEG (the director, 4:02 AM MT: from every near-side eye he flew behind it for about 14 frames): his whole path of bar 29
  // lies `SOUTH` floor pixels toward the lower edge of the page from the near forefoot, until he is up over the leg.
  // (The knee is the boss's MEASURED joint, page (671,686), 160 up: both shots leave his hands while they are still short of it, so each flies
  // forward and across to it, not back.)
  const SOUTH = 80, to = { x: knee[0] - 196, y: fore29[1] + SOUTH }
  const way = (t: number, side: number): [number, number] => [from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t + side * 34]
  k.put('28.3', 'fly', ...way(0.06, 0), 26, 1, 'in')
  k.put('28.3+', 'fly', ...way(0.3, 1), 34, 1, 'smooth', { lean: -1.05 })
  k.put('28.4', 'fly', ...way(0.55, -1), 34, 1, 'smooth', { lean: -1.5 })
  k.put('28.4+', 'fly', ...way(0.8, 1), 34, 1, 'smooth', { lean: -1.05 })
  // 29.1 he bursts out of the smoke flying low, both hands forward; two hand blasts into the knee joint (29.1, 29.1+), then on past the knee and up.
  const b1 = k.feetFor('both', 1, 'hands', [knee[0] - 150, knee[1], knee[2]], { lean: -1.1 })
  k.put('29.1', 'both', to.x, to.y, b1[2], 1, 'line', { lean: -1.1 })
  k.put('29.1+', 'both', to.x + 60, to.y + 4, b1[2], 1, 'line', { lean: -1.1 })
  shots.push({ leaves: at('29.1') - 4, lands: at('29.1'), to: knee }, { leaves: at('29.1+') - 4, lands: at('29.1+'), to: knee })
  hit('29.1', 'blast', knee)
  hit('29.1+', 'blast', knee)
  const m29 = stood('29.3'), deck = on('30.1', [-10, 0, BODY.deck])
  k.put('29.2', 'fly', knee[0] + 40, fore29[1] + SOUTH + 4, 120, 1, 'line', { lean: -0.6 })
  k.put(['29.2', 10], 'fly', knee[0] + 76, fore29[1] + SOUTH - 10, 300, 1, 'line', { lean: -0.3 }) // straight up on the near side first, then over
  k.put('29.3', 'fly', m29.x - 60, m29.y, 470, 1, 'out', { lean: -0.1 }) // out of the top of the frame; not in it on beat 3
  k.put('29.4', 'heelUp', deck[0] - 30, deck[1], 520, 1, 'smooth')
  // 30.1 he comes down out of the top of the frame with a heel drop on the deck.
  const h = k.feetFor('heelDown', 1, 'shoe', deck)
  k.put(['30.1', -3], 'heelUp', h[0] - 6, h[1], h[2] + 110, 1, 'in')
  k.strike('30.1', 'heelDown', h[0], h[1], h[2], 1, 3)
  hit('30.1', 'kick', deck)
  k.put('30.2', 'skid', h[0], h[1], BODY.deck, 1, 'smooth')
  // 30.2+ it bucks him off: he lands on the floor in front of it, on his back. 30.3 one roll, clear of the first stamp; 30.3+ he is slower, still down.
  const fore = on('30.2+', BODY.forefoot), lain = { x: fore[0] - 70, y: stood('30.2+').y + 40 }
  k.put(['30.2', 6], 'rag', (h[0] + lain.x) / 2, (h[1] + lain.y) / 2, BODY.deck + 70, 1, 'out', {}, 0.3)
  k.unwind(-0.3)
  // ON THE FLOOR he lies in the floor's own plane (`rise: 0`), spread on his back, not in the upright plane of the standing figure: the high lens
  // of this shot (R2-05) looks along that upright plane, and he was a white sliver under a black edge there (MEASURED on stills of 30.3, 30.4 and
  // the frame before 31.1, 3:54 AM MT). Flat, his whole white shows to it, his four limbs flung clear of it.
  const BACK: Partial<StandPose> = { rise: 0, hands: [[-38, 42, 4], [-38, -22, 4]], feet: [[30, 30], [32, -12]] }
  k.put('30.2+', 'onBack', lain.x, lain.y, 0, 1, 'in', BACK)
  hit('30.2+', 'land', [lain.x, lain.y, 0])
  k.hold(['30.3', -8])
  // WHERE HE ROLLS: out from under the foot toward the lower edge of the page, by more than the foot is wide: on a still of 30.3 (3:39 AM MT) the
  // foreleg stood on his place and hid him. Half a turn over, his point shows the other way and his limbs with it, so no limb lies across his white.
  // The second roll is shorter and slower: the second stamp clips him.
  k.put('30.3', 'onBack', lain.x - 62, lain.y + 56, 18, 1, 'in', { rise: 0, hands: [[40, 40, 4], [40, -22, 4]], feet: [[-28, 28], [-30, -10]] }, 0.5)
  const px = lain.x - 64, py = lain.y + 84, SHORT = 50
  k.put('30.3+', 'onBack', px + SHORT, py, 0, 1, 'in', BACK, 1)
  k.unwind(-1)
  // 30.4 the third stamp pins him. He drags himself on by his arms and is `SHORT` of clear: the foot comes down on where his middle was six frames
  // before, so it has him by the hips and legs, and his point, his face and his arms are OUT from under it (the critic, 3:46 AM MT: "his tip or
  // face out beside the hands"). The blow flattens him, his arms flung wide; then he lies under it for the whole of beat 4 and does not move.
  k.put(['30.4', -6], 'onBack', px + SHORT, py, 0, 1, 'smooth', { ...BACK, hands: [[-56, 26, 4], [-50, -4, 4]] })
  k.put('30.4', 'onBack', px, py, 0, 1, 'line', { ...BACK, hands: [[-40, 32, 4], [-58, 2, 4]] })
  k.put(['30.4', 2], 'onBack', px, py, 0, 1, 'line', { ...BACK, hands: [[-28, 54, 4], [-28, -36, 4]], feet: [[38, 32], [40, -16]], stretch: 0.92 })
  k.put(['30.4', 9], 'onBack', px, py, 0, 1, 'smooth', { ...BACK, stretch: 0.94 })
  // He lies so to the last frame of the high lens: his arms stay flung out beyond his point (brought in to the sole they lay across his white:
  // MEASURED on a still of the frame before 31.1, 3:59 AM MT). On the cut of 31.1 to the low lens from the side he is in the upright plane again.
  k.hold(['31.1', -1])
  // THE PIN (the director's order 5 line W): he is UNDER the foot and fights it, and it reads as strain. 31.1 both hands and one shoe are under the
  // sole, low; to 31.2 he gets it a hand up, shaking; on 31.2+ it presses him back down; just before 31.3 he has it highest. The boss's foot rides
  // on his two hands (`heroPoints(n).guard`), which are over his hips: his point and his face stay out from under it, toward the lens.
  // The sole drifts toward the machine's body as it rises (the boss, 4:19 AM MT: page (520,660) at 53 up, (516,650) at 74, (512,642) at 92):
  // `mid` is where between his hands the sole's middle sits along him, `deep` how far behind his own plane.
  const press = (hand: number, shoe: number, mid: number, deep: number, shake = 1): Partial<StandPose> => ({ hands: [[mid - 7, hand, deep], [mid + 7, hand - 2, deep]], feet: [[24, shoe], [40, 4]], strain: 1, tremble: shake })
  k.put('31.1', 'pressUp', px, py, 0, 1, 'hold', press(36, 30, 10, -3, 0.6))
  k.put('31.2', 'pressUp', px, py, 0, 1, 'smooth', press(50, 44, 7, -9))
  k.put(['31.2', 6], 'pressUp', px, py, 0, 1, 'line', press(47, 41, 8, -8))
  k.put('31.2+', 'pressUp', px, py, 0, 1, 'in', press(41, 35, 9, -5))
  k.put(['31.3', -4], 'pressUp', px, py, 0, 1, 'smooth', press(62, 54, 5, -15))
  // 31.3 he shoves the leg off toward the machine and comes up on one knee behind the shove, both palms out and up: not with his arms in the air.
  k.put('31.3', { ...MOVES.kneel, lean: -0.42, hands: [[44, 58, 10], [50, 44, 12]], grip: [0, 0], strain: 1, stretch: 1.04 }, px, py, 0, 1, 'in')
  hit('31.3', 'punch', [px + 62, py, 95])
  k.held(4)
  // 31.3 to 31.4 he leaps; 31.4 he is in the air over the deck, coming down; 32.1 his fist comes down on the glass over the button. The glass holds.
  k.put('31.3+', 'crouch', px + 4, py, 0, 1, 'smooth')
  const glass = on('32.1', GLASS), f32 = k.feetFor('kneel', 1, 'low', glass)
  k.put('31.4', 'hamUp', f32[0] - 30, glass[1], glass[2] + 150, 1, 'smooth')
  k.put(['32.1', -4], 'hamUp', f32[0] - 8, glass[1], glass[2] + 56, 1, 'in')
  k.ride(GLASS)
  k.strike('32.1', 'kneel', f32[0] - glass[0], 0, 0, 1, 3, { strain: 1 })
  hit('32.1', 'punch', glass)
  k.hold('32.2') // he looks at his fist on the glass for the rest of beat 1
  // 32.2+ the cannon swings at him and he catches it at the pivot with both hands; 32.3 he heaves; 32.4 on the fourth sixteenth it leaves his hands.
  k.put(['32.2+', -5], 'guard', f32[0] - glass[0], 0, 0, 1, 'smooth')
  k.put('32.2+', 'catchBoth', REAR, 0, 0, 1, 'line', { feet: stand(REAR, 24) })
  hit('32.2+', 'block', on('32.2+', BODY.pivot))
  k.held(3)
  // THE HEAVE IS A MOVE OF HIS WHOLE BODY (the director's polish order 8 point 5: no heave was seen). He sinks under the pivot first, knees deep and the
  // back bowed over his two hands at his shins; on 32.3 the legs drive straight, the back is thrown over and the hands go from his shins to over his
  // head in seven frames, a step back with it. The pivot's torn end is in his hands from here to 32.4a: the machine's layer may ask where (`holds`).
  k.put(['32.3', -7], 'catchBoth', REAR + 6, 0, 0, 1, 'smooth', { hip: [6, 13], lean: -0.5, hands: [[38, 24, 10], [44, 16, 12]], feet: stand(REAR + 6, 26), stretch: 0.9 })
  k.put('32.3', 'heave', REAR - 6, 0, 0, 1, 'in', heave(0))
  // 32.4: four ribs hold it yet, and snap one a sixteenth. On each he wrenches it higher and farther back and holds there, shaking; on the
  // fourth nothing holds it, and the wrench becomes the throw: over his head and away past the tail, toward page-right, his whole body after it.
  const ribs = ['32.4', '32.4e', '32.4+'] as const
  ribs.forEach((rib, i) => {
    if (i > 0) k.put([ribs[i - 1]!, 4], 'heave', REAR - 6 - 4 * i, 0, 0, 1, 'hold', heave(i))
    k.put(rib, 'heave', REAR - 6 - 4 * (i + 1), 0, 0, 1, 'in', heave(i + 1))
  })
  k.put(['32.4+', 3], 'heave', REAR - 20, 0, 0, 1, 'out', { ...HEAVE[3]!, feet: stand(REAR - 20, 30), lean: 0.9, hip: [-18, 29], hands: [[-22, 84, 10], [-14, 76, 12]] })
  k.put('32.4a', 'heave', REAR - 6, 0, 0, 1, 'in', { hip: [10, 23], lean: -0.5, hands: [[52, 60, 10], [58, 50, 12]], grip: [0, 0], feet: stand(REAR - 6, 22), stretch: 1.06, strain: 1, tremble: 0 })
}

function s5(k: Laid): void {
  // BORDER 33.1: standing on the glass at the cannon's pivot, his hands empty. He lowers his arms on 33.3 and turns to the glass.
  // HIS LEGS AT REST ARE THE RIG'S OWN (the director, 8:48 AM MT Dec 4, from the critic on film 10214: his legs read as one black knot, two shoes
  // could not be counted). The fight's moves bow both knees toward the enemy, which is right for a crouch; standing still and tall it laid one leg
  // along the glass and threw the other knee up. Standing here he has the legs of the rig's own `ready`: hip 31 high, one knee bowed to each side,
  // one shoe turned to each side, the feet 38 apart (57 pixels). His front foot stays 94 behind the glass's middle. (`REST`, above; bar 41 has it too.)
  k.put('33.1', 'hand', REAR + 4 + BACK, 0, 0, 1, 'smooth', { ...rest33([1, 31], -18, 20), hands: [[-22, 40, 4], [34, 55, 10]], grip: [0, 0] })
  k.hold('33.3')
  k.put('33.4', 'hang', REAR + BACK, 0, 0, 1, 'smooth', { ...rest33([2, 30], -15, 17), hands: [[-20, 19, 5], [22, 18, 5]] })
  // BAR 34 IS SEEN FROM STRAIGHT ABOVE (the lens FW-02, 34.1 to 35.1). Upright he was a black line across the word to that eye (the director's polish
  // order 2 line D). So for this bar he is laid in the plane of the deck, as a figure lies on a page: he kneels at the tail end of the glass, BESIDE the
  // word and facing it, whole and white to the eye above, and no limb of his lies over the word. He kneels down where he stands in the last frames of
  // 33.4 (seen from the side by FW-01), and is laid on the cut. Places are pixels from the glass's middle (the word's middle), page-right and page-down.
  const FLAT = { rise: 0, feet: [[-14, 0], [14, 0]] as StandPose['feet'] }, UPH: StandPose['hands'] = [[-8, 22, 5], [30, 50, 10]], DOWN: StandPose['hands'] = [[-8, 22, 5], [29, 33, 10]]
  // His open hand starts up by his head and comes down slowly; on 34.4 it is at the cap's rim, a hair short of the word's last letter (RULED by the
  // lead 3:05 AM MT: its word is read whole before his hand lands and after; no limb lies across the word).
  // MEASURED on a still of 34.4 (3:16 AM MT): the word reaches 37 pixels to either side of the glass's middle and 8 up and down, the cap 68 and 23;
  // his open hand is 36 across with its fingers and they reach 22 ahead of its middle. So the hand comes down on the rim at the cap's tail end, its
  // fingers short of the word's last letter, and he kneels below and behind that end, his feet close and his other hand in, to stay in the frame.
  const RIM: V3 = [74, 5, 0], knelt = k.feetFor('layHand', -1, 'fist', RIM, { ...FLAT, hands: DOWN })
  k.put(['34.1', -8], 'hang', knelt[0] - 6, 0, 0, -1, 'smooth')
  k.put(['34.1', -1], 'layHand', knelt[0], 0, 0, -1, 'smooth', { hands: [[-20, 20, 5], [30, 46, 10]] })
  k.put('34.1', 'layHand', knelt[0], knelt[1], 0, -1, 'hold', { ...FLAT, hands: UPH })
  k.put('34.4', 'layHand', knelt[0], knelt[1], 0, -1, 'line', { ...FLAT, hands: DOWN })
  // To the bar's end the hand shakes over the rim and does not land.
  k.put(['34.4', 7], 'layHand', knelt[0], knelt[1], 0, -1, 'line', { ...FLAT, hands: [[-8, 22, 5], [28.2, 34.4, 10]] })
  k.put(['34.4', 14], 'layHand', knelt[0], knelt[1], 0, -1, 'line', { ...FLAT, hands: DOWN })
  k.put(['34.4', 21], 'layHand', knelt[0], knelt[1], 0, -1, 'line', { ...FLAT, hands: [[-8, 22, 5], [28.2, 34.4, 10]] })
  k.put(['35.1', -1], 'layHand', knelt[0], knelt[1], 0, -1, 'line', { ...FLAT, hands: DOWN })
  // BORDER 35.1: he kneels so, upright again for the eye at his side (FR-01), his hand a hair over the glass.
  k.put('35.1', 'layHand', knelt[0], 0, 0, -1, 'hold', { hands: [[-20, 20, 5], [40, 12, 10]] })
}

function s6(k: Laid): void {
  // 35.1 the burst hits him and throws him up; 35.2 bore 1's bolt hits him; 35.3 he twists past bolt 2; 35.4 he bats bolt 3 away and dives.
  const b = on('35.1', GLASS)
  k.ride(null)
  k.put(['35.1', 1], 'rag', b[0] + 84, b[1], b[2], 1, 'hold') // where he knelt, at the tail end of the glass
  hit('35.1', 'taken', b)
  k.put('35.1+', 'rag', b[0] - 130, b[1] + 10, b[2] + 200, 1, 'out', {}, 0.5)
  k.put(['35.2', -1], 'rag', b[0] - 200, b[1] + 14, b[2] + 230, 1, 'line', {}, 1)
  k.unwind(-1)
  k.put('35.2', 'splat', b[0] - 204, b[1] + 14, b[2] + 230, 1, 'line')
  hit('35.2', 'taken', [b[0] - 190, b[1] + 14, b[2] + 270])
  k.put('35.2+', 'splat', b[0] - 290, b[1] + 16, b[2] + 200, 1, 'out')
  k.put('35.3', 'tuck', b[0] - 310, b[1] + 16, b[2] + 150, 1, 'smooth', {}, -0.5)
  k.put(['35.4', -6], 'backWind', b[0] - 320, b[1] + 16, b[2] + 130, 1, 'smooth', {}, -1)
  k.unwind(1)
  k.strike('35.4', 'backhand', b[0] - 320, b[1] + 16, b[2] + 130, 1, 2)
  hit('35.4', 'block', [b[0] - 250, b[1] + 16, b[2] + 200])
  // 36.1 dive meets charge: straight right on the helm. 36.2 roundhouse, blocked on a raised foreleg. 36.3 its spear on his crossed arms. 36.4 straight left.
  const f1 = on('36.1', BODY.face), p1 = k.feetFor('airR', 1, 'fist', f1)
  k.put(['36.1', -8], 'flyCocked', p1[0] - 120, p1[1], p1[2] + 20, 1, 'in')
  k.strike('36.1', 'airR', p1[0], p1[1], p1[2], 1, 3)
  hit('36.1', 'punch', f1)
  const leg = on('36.2', [BODY.forefoot[0] + 10, 60, 150]), p2 = k.feetFor('spinKick', 1, 'shoe', leg)
  k.put(['36.2', -8], 'kickWind', p2[0] - 20, p2[1], p2[2], 1, 'smooth')
  k.strike('36.2', 'spinKick', p2[0], p2[1], p2[2], 1, 3)
  hit('36.2', 'kick', leg)
  const f3 = on('36.3', BODY.face), p3 = { x: f3[0] - 120, y: f3[1], lift: 110 }
  k.put(['36.3', -6], 'guard', p3.x - 10, p3.y, p3.lift, 1, 'smooth')
  k.put('36.3', 'brace', p3.x, p3.y, p3.lift, 1, 'line')
  hit('36.3', 'block', [p3.x + 40, p3.y, p3.lift + 85])
  k.held(3)
  const f4 = on('36.4', BODY.face), p4 = k.feetFor('airL', 1, 'fist', f4)
  k.put(['36.4', -7], 'windL', p4[0] - 30, p4[1], p4[2], 1, 'smooth')
  k.strike('36.4', 'airL', p4[0], p4[1], p4[2], 1, 3)
  hit('36.4', 'punch', f4)
  // 37.1 beam 1: he rolls over it. 37.2 beam 2, low: he drops under it. 37.3 beam 3 takes him in the guard and drives him back down the arena.
  k.put('37.1', 'ball', p4[0] - 60, p4[1], 250, 1, 'smooth', {}, 0.5)
  k.put(['37.2', -8], 'tuck', p4[0] - 90, p4[1], 200, 1, 'line', {}, 1)
  k.unwind(-1)
  k.put('37.2', 'slide', p4[0] - 110, p4[1], 4, 1, 'in')
  k.put(['37.3', -6], 'guard', p4[0] - 120, p4[1], 60, 1, 'smooth')
  k.put('37.3', 'brace', p4[0] - 130, p4[1], 100, 1, 'line')
  hit('37.3', 'block', [p4[0] - 90, p4[1], 185])
  const back = { x: p4[0] - 520, y: p4[1] + 6, lift: 110 }
  k.put(['37.4', -3], 'brace', back.x + 20, back.y, back.lift, 1, 'out')
  // 37.4 he throws the beam off his guard and comes round. From here one arm hangs low.
  k.strike('37.4', low('backhand'), back.x, back.y, back.lift, 1, 3)
  hit('37.4', 'block', [back.x + 80, back.y, back.lift + 75])
  // 38.1, 38.2 he spirals back up the line of fire; a right-hand blast bursts a bolt on each. STAND-IN: the bolt's place is 200 pixels before his hand.
  const up1 = { x: back.x + 150, y: back.y - 3, lift: 150 }, up2 = { x: back.x + 400, y: back.y - 6, lift: 190 }
  k.put('38.1', low('palmR'), up1.x, up1.y, up1.lift, 1, 'smooth', { lean: -0.7 }, -1)
  k.unwind(1)
  k.put('38.2', low('palmR'), up2.x, up2.y, up2.lift, 1, 'smooth', { lean: -0.7 }, -1)
  k.unwind(1)
  const bolt1: V3 = [up1.x + 310, up1.y, up1.lift + 66], bolt2: V3 = [up2.x + 310, up2.y, up2.lift + 66]
  shots.push({ leaves: at('38.1') - 4, lands: at('38.1'), to: bolt1 }, { leaves: at('38.2') - 4, lands: at('38.2'), to: bolt2 })
  hit('38.1', 'blast', bolt1)
  hit('38.2', 'blast', bolt2)
  // 38.3 he lands on the deck in front of the bare button; 38.4 he drops and lunges with his whole arm at the button, a finger short.
  const d = on('38.3', FRONT)
  k.put(['38.3', -6], low('guard'), d[0] - 60, d[1], d[2] + 70, 1, 'smooth')
  k.ride(FRONT)
  k.put('38.3', low('crouch'), 0, 0, 0, 1, 'in')
  hit('38.3', 'land', d)
  k.held(8)
  k.put(['38.4', -5], low('windR'), -6, 0, 0, 1, 'smooth')
  k.put('38.4', low('layHand'), -6, 0, 0, 1, 'in', { hands: [[-14, 14, 5], [10, 7, 10]], grip: [0, 0], lean: -0.7, strain: 1 })
  k.hold(['39.1', -2])
  // 39.1 a foreleg stabs down between his hand and the button: he leaps off backward. From here to 41.3 his places are counted from where the machine stands.
  const off = (when: When, ahead: number, south = 14): [number, number] => { const m = stood(when); return [m.x - ahead, m.y + south] }
  k.ride(null)
  k.put('39.1', low('tuck'), d[0] - 40, d[1], d[2] + 30, 1, 'line', {}, 0.2)
  // From 39.1+ to 39.4+ the lens looks straight down on them (the plan's pull straight up, FR-05): an upright figure is a line from there (MEASURED on a
  // still of 39.4), so through this shot he lies in the page's plane, facing the lens, as he did in the old film's view from above. He is upright again on 40.1.
  const FLAT = { rise: 0 }
  k.put('39.1+', low('tuck'), ...off('39.1+', 290), 150, 1, 'out', FLAT, 1)
  k.unwind(-1)
  k.put(['39.2', -8], low('crouch'), ...off('39.2', 330), 0, 1, 'in', FLAT)
  k.put('39.2', low('tuck'), ...off('39.2', 335), 120, 1, 'out', FLAT) // the swipe; he jumps it
  k.put(['39.3', -8], low('crouch'), ...off('39.3', 300), 0, 1, 'in', FLAT)
  k.put('39.3', low('guard'), ...off('39.3', 300, 62), 0, 1, 'out', { ...FLAT, lean: 0.2 }) // the stab into the floor; he turns aside
  k.put(['39.4', -4], low('guard'), ...off('39.4', 270, 30), 0, 1, 'smooth', FLAT)
  // 39.4 the low stab, dragged, lifts him off the ground; 40.1 he lands and stumbles: one knee and one hand touch the floor.
  k.put('39.4', 'rag', ...off('39.4', 262, 20), 10, 1, 'line', FLAT)
  hit('39.4', 'taken', [stood('39.4').x - 240, stood('39.4').y + 20, 40])
  k.put('39.4+', 'rag', ...off('39.4', 290, 20), 150, 1, 'out', FLAT, 0.2)
  k.unwind(-0.2)
  k.put('40.1', low('down'), ...off('40.1', 330, 20), 0, 1, 'in')
  hit('40.1', 'land', [stood('40.1').x - 330, stood('40.1').y + 20, 0])
  k.held(10)
  // 40.2 he draws his fist back; 40.3 his straight right into the eye and its foreleg into him on one frame. The stop of four frames is the clock's.
  k.put('40.2', low('windR'), ...off('40.2', 320, 12), 0, 1, 'smooth')
  const e = on('40.3', BODY.eye), p = k.feetFor(low('airR'), 1, 'fist', e)
  k.put(['40.3', -6], low('windR'), p[0] - 50, p[1], p[2] - 40, 1, 'in')
  k.strike('40.3', low('airR'), p[0], p[1], p[2], 1, 2)
  hit('40.3', 'punch', e)
  hit('40.3', 'taken', [p[0] + 10, p[1] + 20, p[2] + 30])
  // 40.4 he tumbles left; 41.1 he lands in a skid, spent, both arms hanging; 41.3 the charge lands on his one raised arm; 41.4 the backhand throws him.
  // On the table of record (version 3) the charge of 41.3 ends with its forefeet about 70 pixels right of where he punched on 40.3, so the tumble is
  // nearly on the spot: up, over, and a little to the left; a longer one would leave the charge short of him.
  const land = { x: p[0] - 30, y: p[1] + 30 }
  k.put('40.4', 'rag', p[0] - 12, p[1] + 20, p[2] * 0.6, 1, 'out', {}, 0.75)
  k.put(['41.1', -2], 'rag', land.x + 16, land.y, 16, 1, 'in', {}, 1)
  k.unwind(-1)
  k.put('41.1', 'skid', land.x + 10, land.y, 0, 1, 'line', { hands: [[-20, 16, 5], [22, 15, 5]], grip: [0, 0] })
  hit('41.1', 'land', [land.x + 10, land.y, 0])
  // His stand here has the legs of the mended stand on the glass (the director, 8:57 AM MT Dec 4): the rig's own, parted, both shoes to be counted.
  const atRest: Partial<StandPose> = { ...REST, hip: [2, 30], feet: [[-15, 0], [17, 0]] }
  k.put(['41.1', 12], 'hang', land.x, land.y, 0, 1, 'out', { ...atRest, hands: [[-20, 19, 5], [22, 18, 5]] })
  k.hold(['41.3', -6])
  k.put('41.3', 'hang', land.x - 8, land.y, 0, 1, 'in', { ...atRest, hands: [[-20, 19, 5], [26, 60, 10]], grip: [0, 1], lean: 0.1, strain: 1 }) // one arm raised
  hit('41.3', 'block', [land.x + 30, land.y, 95])
  k.put(['41.4', -3], 'hang', land.x - 40, land.y, 0, 1, 'out', { ...atRest, hands: [[-20, 19, 5], [26, 56, 10]], lean: 0.2 })
  // BORDER OUT 42.1: in the air, thrown up and to the left toward the LEFT EDGE of the arena, limp and spent, both arms hanging.
  k.put('41.4', 'rag', land.x - 50, land.y, 20, 1, 'line')
  hit('41.4', 'taken', [land.x - 20, land.y, 80])
  const edge = { x: 150, y: 600 }
  k.put('42.1', 'rag', edge.x + (land.x - 50 - edge.x) * 0.18, edge.y + (land.y - edge.y) * 0.18, 260, 1, 'out', { hands: [[-38, 30, 4], [34, 14, 4]] }, 0.6)
}

const KEYS: readonly Key[] = lay(machineHull, (k) => { s3(k); s4(k); s5(k); s6(k) })
export const HERO_SPAN = { from: KEYS[0]!.f, to: KEYS[KEYS.length - 1]!.f } as const

/** What the hero cells of s3 to s6 hand to his body for an acted frame. */
export interface HeroState {
  pose: StandPose
  /** While he is the plain arrow (no limb out): his middle on the page, how high it floats, where his point shows (degrees counter-clockwise from the
   *  page's right) and how far his plane stands up off the floor (0 flat, 1 upright: the tries to rise of 17.3 and 18.1; his middle is lifted with it,
   *  so that the edge he tips on stays where it floats). */
  plain: { x: number; y: number; high: number; point: number; up: number } | null
  /** 0 the plain arrow, 1 the figure with arms and legs. */
  limbs: number
  /** The crater of his power-up is under him from 23.3+ (drawn by the hero's kit). */
  crater: boolean
  /** His wear, 0 to 3: 3 in every frame of bars 17 to 41 (RULED 1:48 AM MT Dec 4). */
  wear: number
  /** One arm hangs low from 37.4; both hang from 41.1. */
  lowArm: boolean
  spent: boolean
}

const mid = (p: StandPose): { x: number; y: number } => { const m = points(p).middle; return { x: m[0], y: m[1] } }

/** His pose and place at an acted frame of bars 17 to 41 (fractions allowed), or null outside them. */
export function heroAt(n: number): HeroState | null {
  const pose = sample(KEYS, Math.min(n, HERO_SPAN.to), machineHull)
  if (!pose || n >= at('42.1')) return null
  const up = heroTips(n)
  const plain = pose.arms <= 0 && pose.legs <= 0 ? { ...mid(pose), high: pose.ground + SCALE * POSES.lying.hip[1] * Math.sin((up * Math.PI) / 2), point: 90 + (pose.lean * 180) / Math.PI, up } : null
  return { pose, plain, limbs: Math.max(pose.arms, pose.legs), crater: n >= at('23.3+'), wear: 3, lowArm: n >= at('37.4'), spent: n >= at('41.1') }
}

/** Where he is, for the lens, the beams and the machine's aim: the middle of his body on the page and how high it is over the floor. */
export function heroSpot(n: number): { x: number; y: number; z: number } | null {
  const s = heroAt(n)
  if (!s) return null
  const m = points(s.pose).middle
  return { x: m[0], y: m[1], z: m[2] }
}
/** More points on him: chest, head, guard, feet, hands. */
export const heroPoints = (n: number): ReturnType<typeof points> | null => { const s = heroAt(n); return s ? points(s.pose) : null }

/** The hand blasts in flight at a frame: where each is on the page and how far it has come, 0 to 1. It leaves his leading hand and lands on its place of the clock. */
export function heroShots(n: number): { x: number; y: number; z: number; u: number; lands: number }[] {
  const out: { x: number; y: number; z: number; u: number; lands: number }[] = []
  for (const s of shots) {
    if (n < s.leaves || n > s.lands) continue
    const p = sample(KEYS, s.leaves, machineHull)
    if (!p) continue
    const hands = points(p).hands, from = hands[0][0] >= hands[1][0] ? hands[0] : hands[1], u = (n - s.leaves) / (s.lands - s.leaves)
    out.push({ x: from[0] + (s.to[0] - from[0]) * u, y: from[1] + (s.to[1] - from[1]) * u, z: from[2] + (s.to[2] - from[2]) * u, u, lands: s.lands })
  }
  return out
}

/** Every blow he lands or takes in bars 17 to 41, by its place of the clock. */
export const HERO_CONTACTS: readonly Contact[] = contacts
