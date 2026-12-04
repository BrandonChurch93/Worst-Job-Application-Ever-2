// PINBALL SCENE, THE LENS KIT: THE LOW VIEW FROM THE FIREHOUSE'S KICK THROUGH THE FIRST CLICK AND ON (pin_lens_2; rulings T34, T40, T75 e, T82,
// T87, T88 C 2 and I). ONE view, no cut in it, from `houseKick`: it stands in the place of view 09 of ./index.ts, with the same shape, a plain
// function of n that keeps no memory. Every frame is read through the take, by its name, and every name is asked for first (`has`): a name the
// take does not have leaves its key out and the view still stands. No frame is typed here.
//
// WHAT IT DOES. The lens stays INSIDE the Street's well, low over the apron (beyond the apron's foot it stands under the page and the page's own
// body ghosts across the picture: SEEN on drawn frames). On the kick's frame it stands low before the firehouse, the door ahead, he a fifth of the
// picture's height or more; it LEAVES WITH HIM, at his own speed and along his own line, and its speed dies as he crosses the Street. The look is
// laid on HIS OWN PLACE, evened over a few frames so that it does not jerk on a blow, through the right slingshot's blow.
// FROM THAT BLOW TO THE TOP WALL the look goes over from him to THE PLACE OF THE CLICK, the right flipper's lip, and FROM THE TOP WALL TO THE CLICK
// it is laid on that place alone: the dead flipper and the drain stand FIXED in the picture and HE falls to the flipper and rolls down it to the
// lip (rulings T88 C 2, T92). The lens only settles and creeps then. FROM THE CLICK THE LENS LEAVES WITH HIM AGAIN, with a share of his own step,
// and GOES WITH HIM UP THE STREET (rulings T91 A 5, T103 b, T107 f, T111 a 1): up the Street's right side, UNDER the highway's wire ramp where
// it stands three balls up, and round to the east of him beyond the ramp's trestles, so that from the lip of the chute's mouth to the blow on
// the firehouse and the steel ball's start no rail, wire, hoop or trestle lies between the lens and him (as ./cover.ts reckons them: the four
// wires, and the hoops and trestles as src/table/real/play/ramps.ts builds them). The look GOES WITH HIM: it is laid on his own place and where
// he stands in the picture moves only slowly, from one picture on a blow's name to the next (the left slingshot's kick, the lip of the chute's
// mouth, the firehouse's wall under the sign, the cut). FROM THE BLOW ON THE CHUTE'S LIP TO TWO FRAMES PAST THE BLOW ON THE FIREHOUSE the wall
// he strikes and the sign on its roof stand in the picture with him, the lens looking along his way, so that he is seen to close on the wall
// (ruling T107 h; pushed on the director's word, T107 j, after the sheet critic's read of the second draw).
// WHAT THIS WAY LOSES (MEASURED by projection, pin_lens_2): the sign is seen EDGE ON and from its back (ruling T107 b; its face is read before
// the click); the lens turns up to 4.17 degrees a frame while it passes under the ramp, runs faster than he there, and slows into the blow on
// the chute's lip, not into the blow on the firehouse; a wire or a leg crosses him on five film pictures, on three of them after the steel
// ball's start, where his own way passes through the trestles' legs (rulings T113 b, n).
import { TIER_Y, floorZ, table } from '../../../../table/layout'
import { has } from '../../clock'
import { NAMES, type Take } from './take'
import * as TAKE from './take'
import { add, aim, len, mix, mix3, mul, seen, share, smooth, sub, unit, type V3, type View } from './math'
import { HOLD_PRESS, firehouse } from './views'
import * as SWITCHES from '../../switches'

const Y2 = TIER_Y[2]!
const G2 = floorZ(2)

// THE ONE TABLE OF THIS VIEW'S NUMBERS (ruling R4). Places in balls: x across, y down the page from the Street's top, z up from the Street's floor.
export const K = {
  // names of the take that ./take.ts NAMES does not hold (pin_lens: take them into NAMES when you like). `bank` is the left Street slingshot's kick
  // after the click: the first of these the take has after click1 (slingWire leaves with ruling T87; bank.1 is the new way's name). Every name is
  // asked of the clock before it is read (order 698); one the take does not have leaves its key out
  names: { sling: 'slingHazard', wall: 'wallTop', bank: ['slingWire', 'bank.1'], lip: ['bank.2'], steel: ['steelOut'] },
  // the lens's way: where it stands on the kick's frame; it LEAVES WITH HIM, at his own speed and along his own line as the take gives them on that
  // frame (ruling T75 e: no start from rest), and its speed dies to a third over `die` frames; `to` is where it has come `arrive` times the time
  // from the kick to the top wall after the kick: a little after that blow, so that it does not brake on the blow's frame
  from: [7.2, 11.75, 1.3] as V3,
  to: [9.8, 12.6, 1.5] as V3,
  die: 4,
  arrive: 1.25,
  // THE CUT AFTER THE KICK'S STAND BEGINS CLEAR OF THE SLINGSHOT (ruling T127 ca), its own switch `kickCutClear`, off as committed and read only
  // where the kick's cut falls after the kick's own frame: on the cut's frame the lens stands this much off its way (a little back, nearer and
  // much higher, so that it looks over the slingshot's plate) and comes back to its way over `over` frames by the power `power` of the
  // time left; the look stays on the same place at his distance, so he keeps his place in the picture. From `over` frames after the cut the
  // view is the one laid without it, to the last figure
  clear: { by: [-0.5, -1.5, 2.4] as V3, over: 14, power: 2 },
  // HE LANDS WHERE THE EYE LEFT HIM (the sheet critic's ask of 4:07 PM on the kick's cut; pin_lens's read of 4:53 PM of the last film picture
  // before it), its own switch `kickCutLand`, off as committed and read only with the clear start above: on the cut's frame the look is turned
  // so that he stands at `spot` of the picture, toward where the view before the cut last showed him; he keeps that much off his place for
  // `hold` frames, while the lens still turns its most with him, and over the `over` frames after them the look goes back, eased at both ends, to
  // the look it has without this, so that it is that look again before the next blow's frame. The lens's place is not changed
  land: { spot: [0.60, 0.55] as [number, number], hold: 6, over: 3 },
  // THE CUT AFTER THE TOP WALL'S BLOW (ruling T131 cp a), its own switch `wallCut`, off as committed: the blow and its stand stay in the view
  // as laid; from the first film picture after them to the click the lens WAITS LOW BY THE FLIPPER, at the place and with the look the view has
  // on the click's own frame, set back from them by so much for each frame still to go: `lead` the lens's creep in balls, `pan` and `tilt` the
  // look's turn in degrees, `glass` the glass's narrowing in degrees. So the floor stands in the picture and HE flies down the Street into it
  // (a look that follows him lets the floor run under him). On the click's frame the view is the one laid, to the last figure
  wallCut: { lead: [0.012, 0.004, 0.012] as V3, pan: 0, tilt: 0.3, glass: 0.46 },
  // the creep from there on, in balls a frame, so that the lens is never at rest
  creep: [0.0008, -0.0025, 0.0006] as V3,
  // over how many frames each side his place is evened for the look
  even: 3,
  // FROM THE CLICK the lens leaves with him again and GOES WITH HIM UP THE STREET (rulings T91 A 5, T103 b): on the click's frame it has `with`
  // of his own step; from there its way is laid through the places of `way`, each on a blow's name (or at a `share` of the frames from one name
  // `on` to another `to`; `go`: the place's own speed, balls a frame, where the even bend is not wanted), bent evenly from one to the next. No
  // frame is typed: a place whose name the take has lost is left out. The places lie UP THE STREET'S RIGHT SIDE, pass under the highway's ramp
  // near its high end and come round to the east of him, beyond the trestles: found by search over the whole reckoning of ./cover.ts
  // (rulings T107 f, T111 a 1).
  go: {
    with: 0.65,
    way: [
      { on: 'bank', eye: [8.95, 10.8, 1.55] },
      { on: 'bank', to: 'lip', share: 0.43, eye: [11.7, 7.75, 1.45] },
      { on: 'bank', to: 'lip', share: 0.71, eye: [13.15, 4.9, 1.25] },
      { on: 'lip', eye: [13.8, 2.9, 1.1] },
      { on: 'lip', to: 'sign', share: 0.5, eye: [11.45, 2.1, 0.75] },
      { on: 'sign', eye: [10.7, 2.25, 1.55] },
      { on: 'sign', to: 'end', share: 0.33, eye: [12, 2.15, 2.55] },
      { on: 'sign', to: 'end', share: 0.67, eye: [12.8, 1.95, 2.45] },
      { on: 'end', eye: [12.85, 2.95, 1.6] }
    ] as { on: 'bank' | 'lip' | 'sign' | 'steel' | 'end'; to?: 'lip' | 'sign' | 'steel' | 'end'; share?: number; eye: V3; go?: V3 }[]
  },
  // at each name: how wide the lens sees (degrees), and where HE stands in the picture on that frame (across, down; 0 to 1). On `wall` it is where
  // THE CLICK'S PLACE (where he lies on click1) stands, and it stands there on every frame from the top wall to the click: the flipper and the
  // drain are fixed in the picture and he moves (rulings T88 C 2, T92). `bank` is the left slingshot's kick, `lip` the blow on the lip of the
  // chute's mouth, `sign` the blow on the sign, `end` the cut.
  keys: [
    { on: 'kick', fov: 33, spot: [0.45, 0.46] },
    { on: 'sling', fov: 36, spot: [0.62, 0.5] },
    { on: 'wall', fov: 38, spot: [0.5, 0.45] },
    { on: 'bank', fov: 44, spot: [0.46, 0.42] },
    { on: 'lip', fov: 44, spot: [0.46, 0.54] },
    { on: 'sign', fov: 44, spot: [0.39, 0.62] },
    { on: 'end', fov: 44, spot: [0.39, 0.59] }
  ] as { on: 'kick' | 'sling' | 'wall' | 'bank' | 'lip' | 'sign' | 'end'; fov: number; spot: [number, number] }[],
  // LEAVING THE PRESS (rulings T112 u, w; order 704; only while pin_lens's switch HOLD_PRESS is on): this view STARTS from where view 07 stood on
  // the frame before the kick, place, look and glass (read from pin_lens's own function, no number of his typed here), and FALLS BACK WITH HIM to
  // the way laid above, its pace rising from nothing: the kick's own frame has the first small step (so he is no larger on it than view 07 left
  // him), and `over` frames after the kick the view is the laid one; the place, the look and the glass go each by its own share of that time to
  // its own power (under 1: the sooner), eased at both ends. Off: the view is as laid above, to the last figure.
  press: { over: 12, eye: 0.9, look: 0.9, glass: 0.9 },
  // THE CUT ON THE CHUTE'S LIP TO THE HIGH VIEW (ruling T116 g, the lead's order 710; ONLY while the scene's switch `bankCut` is true; without
  // that line in ../../switches.ts, or with it false, the view is as laid above to the last figure). On the frame of the blow on the lip of the
  // chute's mouth (`lip`) the lens stands HIGH, below the firehouse and to its left, where the firehouse's door is seen from the front, and from
  // there to the cut it FALLS BACK as he comes: `from` is its place on the lip's frame; it goes `back` in all, fast at first (about way U's own
  // pace on that frame) and dying by the power `die`, and `drift` more, evenly, so that it is never at rest. The look and the glass are laid on
  // three frames, the lip, the sign and the last before the cut, and bent evenly through them: `look` in degrees (round from up the page,
  // rightwards; down from level), `glass` in degrees. The take is not read for the look: the lens does not chase him (found by search over the
  // reckoning of ./cover.ts; the look turns under 1 degree a frame).
  cut: {
    from: [6.279, 6.311, 6.379] as V3,
    back: [-0.854, 1.575, -0.499] as V3,
    die: 4.931,
    drift: [-0.824, 0.46, 0.186] as V3,
    look: [[13.62, -45.706], [14.809, -46.748], [25.464, -48.461]] as [number, number][],
    glass: [26.353, 32.34, 31.618]
  },
  // THE FAR BALL (ruling T124): from the end of the press's leaving to the click the lens goes its own way THROUGH FOUR PLACES, bent evenly from
  // one to the next and leaving and arriving with the laid way's own step, so that he runs ACROSS the picture up to the top wall and back and
  // is 0.2 of the height and over. A place: [x, y (Street), up from the floor, look round, look down, glass], degrees as in `cut`. `at`: the
  // first place at this share of the frames from the leaving's end to the top wall, the second ON the top wall, the third and fourth at these
  // shares from the top wall to the click. Two lays, drawn side by side on the director's word of 10:15: `side` stands high and west of his
  // lane (the 4th trestle's rods cross him), `B` stays within 10 degrees of his way (no rod) and sweeps the look.
  far: {
    side: { at: [5 / 11, 6 / 17, 12 / 17], places: [[9.642, 10.555, 1.43, 22.08, -12.364, 21.35], [7.87, 10.82, 2.136, 34.943, -15.931, 25.807], [7.735, 12.23, 3.339, 32.908, -26.009, 29.528], [9.007, 12.43, 2.37, 18.577, -26.395, 37.993]] },
    B: { at: [4 / 11, 7 / 17, 13 / 17], places: [[10.82, 11.746, 1.157, 10.998, -4.957, 30.878], [10.446, 12.295, 0.941, 20.938, -3.798, 24.407], [8.918, 12.654, 1.464, 33.693, -14.55, 28.893], [9.737, 12.635, 1.472, 24.46, -19.387, 41.076]] },
    // B with the lens lifted on the top wall's frame and the look lifted with it (ruling T124 e 2: two test pictures each)
    B13: { at: [4 / 11, 7 / 17, 13 / 17], places: [[10.82, 11.746, 1.157, 10.998, -4.957, 30.878], [10.446, 12.295, 1.3, 20.938, -5.577, 24.407], [8.918, 12.654, 1.464, 33.693, -14.55, 28.893], [9.737, 12.635, 1.472, 24.46, -19.387, 41.076]] },
    B16: { at: [4 / 11, 7 / 17, 13 / 17], places: [[10.82, 11.746, 1.157, 10.998, -4.957, 30.878], [10.446, 12.295, 1.6, 20.938, -7.103, 24.407], [8.918, 12.654, 1.464, 33.693, -14.55, 28.893], [9.737, 12.635, 1.472, 24.46, -19.387, 41.076]] },
    // B2 (ruling T124 f): B itself up to `late.from` (a share of the frames from the leaving's end to the top wall, rounded to a frame), then
    // its own places: the first ON the top wall, the others at the shares `late.at` from the top wall to the click. The lens falls back and
    // climbs before the wall so that he shrinks toward it and grows after, and it holds EAST of the drain tube until he is well on his way
    // down: from that side the pose turns his point a little on each frame, from the west side it turns it more than a right angle in one.
    // THE NUMBERS OF `late` ARE FIXED AS WRITTEN (ruling T124 g): the good side has an edge near by; nobody shifts one of them without
    // reckoning his point's turn in the picture again, frame by frame, from the top wall to the click.
    B2: {
      at: [4 / 11, 7 / 17, 13 / 17],
      places: [[10.82, 11.746, 1.157, 10.998, -4.957, 30.878], [10.446, 12.295, 0.941, 20.938, -3.798, 24.407], [8.918, 12.654, 1.464, 33.693, -14.55, 28.893], [9.737, 12.635, 1.472, 24.46, -19.387, 41.076]],
      late: {
        from: 8 / 11,
        at: [3 / 17, 7 / 17, 13 / 17],
        places: [[10.7975, 12.0801, 1.4592, 20.3855, -7.2479, 28.9057], [10.7174, 12.5032, 1.9601, 21.8011, -13.3949, 27.3933], [10.7574, 12.6941, 1.5752, 28.6829, -13.5432, 31.4282], [9.6565, 12.2498, 1.8714, 19.2548, -13.2767, 42.2652]]
      }
    },
    // D1 (rulings T124 i, j), a trial: the lens RISES from the leaving's end and looks down 31 to 40 degrees on the top wall's frames from
    // about 7 balls off, so that the wall's foot is seen: behind his upper half on the wall's frame, at his rim on the next, floor between
    // him and the wall from the second. Five places: the first at the share `at[0]` before the wall, the second ON it, the rest at the
    // shares after it. OPEN by reckoning: on the last four frames before the click the lens passes inside the drain tube's band.
    D1: { at: [6 / 11, 3 / 17, 7 / 17, 13 / 17], places: [[10.1208, 9.9117, 3.6947, 10.8995, -20.3398, 33.5108], [11.5062, 8.1991, 5.736, 2.6956, -33.5128, 33.1834], [13.153, 9.3546, 6.114, -4.5176, -38.8907, 31.5147], [12.5384, 11.3359, 3.6783, -9.6509, -29.1805, 34.5048], [10.2018, 12.6311, 1.5161, 4.9276, -18.5532, 48.5329]] },
    // D2 (ruling T124 l), D1 a round on, by the lens alone. Kept as a failed try, drawn once: the round garage is a sliver from the
    // third frame after the wall, but on the four frames before the wall it and the trestle's posts stand large beside him, and rails
    // still cross the wall over his flame. Its test of the rails was too thin (21 lines of sight). Six places, as D3.
    D2: { at: [6 / 11, 3 / 17, 6 / 17, 9 / 17, 13 / 17], places: [[11.1506, 9.787, 3.6419, 11.7778, -22.1337, 35.4411], [11.7563, 8.5, 4.9919, 0.7775, -34.8542, 31.5779], [11.6364, 9.1018, 6.2992, -9.0421, -39.0654, 32.0087], [11.4476, 10.8882, 5.1157, -8.7973, -34.4217, 31.2622], [10.9024, 11.9475, 3.5043, -5.4769, -30.3489, 36.9513], [10.2192, 12.6528, 2.4451, 7.7017, -25.7291, 48.5614]] },
    // D3 (ruling T124 l), D2 mended with a dense test (119 lines of sight to the wall's face about him): the lens is lower on the
    // wall's frame and looks down 28 to 32 degrees there, so that it sees the wall's face UNDER the highway; the round garage is a
    // sliver at the right edge from four frames before the wall to seven after it, for which he stands right of the middle, 0.63 to
    // 0.73 across; the lens does not slow on the wall's frame; the last four frames keep clear of the drain tube's band as far as
    // the click's own place allows. Six places: one before the wall, one ON it, four after, at the shares `at`.
    D3: { at: [6 / 11, 3 / 17, 6 / 17, 9 / 17, 13 / 17], places: [[11.0714, 9.907, 3.4556, 2.7404, -17.5403, 34.8607], [11.7233, 8.8998, 4.8837, -3.7491, -29.9753, 30.6963], [11.9206, 9.5829, 5.9344, -8.6813, -34.2084, 30.5964], [12.2065, 10.969, 4.6732, -15.1296, -29.3581, 30.3728], [11.3725, 12.0472, 3.2601, -7.5952, -23.7878, 39.6337], [10.0777, 12.5049, 2.0535, 6.2521, -23.8278, 49.9451]] },
    // D4 (ruling T127 ii 3), D3 carried THROUGH the click: the first three places are D3's own; from the sixth frame after the wall the
    // lens no longer dies into the click's place but goes on, 0.25 to 0.62 a frame on every frame, with a place of its own ON the click
    // (`thru`), and joins the old view on the next blow after the click. The flipper is whole from two frames before the landing to two
    // after the click; after that the lens goes with him and the flipper leaves the picture. It closes on him no faster than he flies.
    D4: { at: [6 / 11, 3 / 17, 6 / 17, 9 / 17, 13 / 17], places: [[11.0714, 9.907, 3.4556, 2.7404, -17.5403, 34.8607], [11.7233, 8.8998, 4.8837, -3.7491, -29.9753, 30.6963], [11.9206, 9.5829, 5.9344, -8.6813, -34.2084, 30.5964], [12.1001, 10.8602, 4.9502, -17.7557, -32.1467, 29.9891], [11.8244, 11.9901, 3.5569, -14.3062, -28.5373, 41.8992], [11.7283, 12.6535, 2.7138, -1.7729, -33.5579, 41.1945]], thru: [11.3669, 12.5162, 1.8317, 8.8515, -28.4126, 47.0622] },
    // D6 (ruling T127 bl): D4 reckoned anew on the take that holds the blows' stands, where the far stretch is 14 and 18 frames long (it was
    // 11 and 17). The same way of the lens through the click to the next blow; the glass widens evenly, at most 1.7 degrees a frame, from
    // the wall to the next blow; he is 0.203 of the height at the least, the lens turns 3.43 degrees a frame at the most (by projection).
    D6: { at: [8 / 14, 3 / 18, 6 / 18, 10 / 18, 15 / 18], places: [[10.1962, 10.6271, 3.3527, 6.7639, -15.9933, 32.7429], [11.7103, 9.3882, 4.6287, -3.3853, -27.0084, 29.145], [12.0379, 9.571, 5.9149, -8.6427, -30.9389, 31.0251], [12.1281, 10.8316, 5.0846, -17.6783, -29.922, 34.2552], [11.4025, 11.9976, 3.4121, -10.4006, -31.5838, 38.1047], [11.471, 12.6562, 2.384, 7.2882, -29.3501, 37.1362]], thru: [11.0279, 12.5695, 1.922, 14.6572, -25.2042, 41.0778] },
    // D7 (ruling T127 bw 1), D6 with the end of the look round eased about the click: the lens's turn of look falls off evenly over the
    // frames before the click, is all but still on the frame before it and goes back evenly after (in D6 it fell from 3.2 degrees a
    // frame to 0.5 on the click's own frame). He is 0.39 across the picture on the click; the glass widens in one even run as in D6.
    D7: { at: [8 / 14, 3 / 18, 6 / 18, 10 / 18, 15 / 18], places: [[10.3517, 10.838, 3.4923, 4.8833, -16.8515, 31.9911], [11.7112, 9.4487, 4.5813, -2.9086, -26.7296, 29.0138], [12.0362, 9.6253, 5.8993, -8.4986, -30.6983, 30.7641], [12.1281, 10.8514, 5.034, -17.5815, -29.7827, 34.4855], [11.3193, 12.0361, 3.5079, -7.9169, -32.5711, 34.9605], [11.7029, 12.562, 2.5958, 4.8145, -33.4519, 37.6191]], thru: [11.3958, 12.6338, 1.9862, 5.2425, -25.6714, 41.7782] },
    // D8 (ruling T130 d 3), a trial: D7 with one place more two frames after the click, where the look stays a little longer on the flipper and
    // the glass opens 2 degrees more, so that the flipper is whole in the picture on the click's second film picture as well
    D8: { at: [8 / 14, 3 / 18, 6 / 18, 10 / 18, 15 / 18], places: [[10.3517, 10.838, 3.4923, 4.8833, -16.8515, 31.9911], [11.7112, 9.4487, 4.5813, -2.9086, -26.7296, 29.0138], [12.0362, 9.6253, 5.8993, -8.4986, -30.6983, 30.7641], [12.1281, 10.8514, 5.034, -17.5815, -29.7827, 34.4855], [11.3193, 12.0361, 3.5079, -7.9169, -32.5711, 34.9605], [11.7029, 12.562, 2.5958, 4.8145, -33.4519, 37.6191]], thru: [11.3958, 12.6338, 1.9862, 5.2425, -25.6714, 41.7782], after: { at: [2 / 9], places: [[10.775, 12.3251, 1.8262, 4.233, -22.7916, 44.5596]] } },
    // D9, a trial beside D8: the same place with the look held 5 degrees further round on the flipper, so that the flipper's far end stands
    // inside the picture's edge two frames after the click; he drifts to 0.29 across the picture there and comes back by the next blow
    D9: { at: [8 / 14, 3 / 18, 6 / 18, 10 / 18, 15 / 18], places: [[10.3517, 10.838, 3.4923, 4.8833, -16.8515, 31.9911], [11.7112, 9.4487, 4.5813, -2.9086, -26.7296, 29.0138], [12.0362, 9.6253, 5.8993, -8.4986, -30.6983, 30.7641], [12.1281, 10.8514, 5.034, -17.5815, -29.7827, 34.4855], [11.3193, 12.0361, 3.5079, -7.9169, -32.5711, 34.9605], [11.7029, 12.562, 2.5958, 4.8145, -33.4519, 37.6191]], thru: [11.3958, 12.6338, 1.9862, 5.2425, -25.6714, 41.7782], after: { at: [2 / 9], places: [[10.775, 12.3251, 1.8262, 9.233, -22.7916, 44.5596]] } }
  },
  // THE WAY PAST THE SIGN (ruling T130 am), its own switch `signWay`, off as committed: from the left slingshot's kick after the click the lens
  // stays SOUTH of him, between two and three balls over the floor, and goes with him: up the Street as he flies to the top wall, west with him
  // to the firehouse, where it stands before the sign's face while he strikes the wall beside it, and from the steel ball's coming out east and
  // down the Street with him, past the right slingshot's kick and the steel ball's blow, to the flipper that takes him. It answers on every
  // frame up to the cut at the catch. `way`: the lens's places, each on a name or at a share of the frames between two, as in `go`; `keys`: the
  // glass and his place in the picture on each name. The names are asked of the clock before they are read; a place or key whose name the
  // take has lost is left out. Up to the slingshot's kick the view is the one laid without the switch, to the last figure. Found on a map of
  // every standpoint, frame by frame, by the reckoning of ./cover.ts: he and the steel ball clear of the highway's trestles, hoops and rails.
  sign: {
    names: { back: ['kickBack'], bat: ['steelHit'], take: ['click2'], catch: ['shot4.5'] },
    // THE LOW WAY (the switch's word `low`, or plain true): before the sign's face, 16 to 18 degrees off it, two to four balls over the floor
    way: [
      { on: 'bank', to: 'lip', share: 0.5, eye: [9.35, 9.40, 1.40] },
      { on: 'lip', eye: [7.66, 8.10, 2.16] },
      { on: 'lip', to: 'sign', share: 0.5, eye: [6.14, 7.57, 2.66] },
      { on: 'sign', eye: [5.55, 7.74, 2.83] },
      { on: 'steel', eye: [5.90, 8.71, 3.60] },
      { on: 'steel', to: 'back', share: 0.27, eye: [6.99, 8.90, 3.36] },
      { on: 'steel', to: 'back', share: 0.63, eye: [9.30, 9.40, 3.85] },
      { on: 'back', eye: [11.16, 10.45, 3.76] },
      { on: 'bat', eye: [12.97, 12.43, 1.83] },
      { on: 'bat', to: 'take', share: 0.54, eye: [10.84, 11.96, 3.54] },
      { on: 'take', eye: [10.27, 12.15, 3.30] },
      { on: 'catch', eye: [10.38, 11.76, 2.82] }
    ] as { on: Past; to?: Past; share?: number; eye: V3; go?: V3 }[],
    keys: [
      { on: 'lip', fov: 32.9, spot: [0.72, 0.57] },
      { on: 'sign', fov: 37.7, spot: [0.69, 0.53] },
      { on: 'steel', fov: 42.0, spot: [0.80, 0.51] },
      { on: 'back', fov: 46.0, spot: [0.64, 0.55] },
      { on: 'bat', fov: 40.4, spot: [0.38, 0.51] },
      { on: 'take', fov: 46.0, spot: [0.49, 0.50] },
      { on: 'catch', fov: 43.3, spot: [0.42, 0.49] }
    ] as { on: Past; fov: number; spot: [number, number] }[],
    // THE HIGH WAY (the switch's word `high`; ruling T131 l 2): the lens climbs to six balls over the floor while he flies to
    // the top wall and looks down over the highway's ramp, so that from two frames after the wall's blow to the steel ball's coming out no
    // wire of the ramp lies over him; the sign is then seen from above, 41 to 49 degrees off its face. Neither way is clear where he passes
    // UNDER the ramp's low end after the sign (about six frames), nor on the frames about the top wall's blow; which frames, the probe says.
    high: {
      way: [
        { on: 'bank', to: 'lip', share: 0.5, eye: [9.73, 8.56, 3.34] },
        { on: 'lip', eye: [9.06, 6.22, 5.53] },
        { on: 'lip', to: 'sign', share: 0.5, eye: [7.30, 5.90, 6.13] },
        { on: 'sign', eye: [6.40, 6.80, 5.25] },
        { on: 'steel', eye: [5.99, 8.04, 3.98] },
        { on: 'steel', to: 'back', share: 0.27, eye: [7.20, 8.40, 3.58] },
        { on: 'steel', to: 'back', share: 0.63, eye: [9.37, 9.38, 3.80] },
        { on: 'back', eye: [10.89, 10.43, 3.98] },
        { on: 'bat', eye: [12.41, 12.19, 2.56] },
        { on: 'bat', to: 'take', share: 0.54, eye: [10.84, 11.96, 3.54] },
        { on: 'take', eye: [10.27, 12.15, 3.30] },
        { on: 'catch', eye: [10.38, 11.76, 2.82] }
      ] as { on: Past; to?: Past; share?: number; eye: V3; go?: V3 }[],
      keys: [
        { on: 'lip', fov: 32.7, spot: [0.71, 0.55] },
        { on: 'sign', fov: 34.3, spot: [0.67, 0.58] },
        { on: 'steel', fov: 39.9, spot: [0.80, 0.51] },
        { on: 'back', fov: 45.6, spot: [0.67, 0.51] },
        { on: 'bat', fov: 41.7, spot: [0.40, 0.51] },
        { on: 'take', fov: 46.0, spot: [0.49, 0.50] },
        { on: 'catch', fov: 43.3, spot: [0.42, 0.49] }
      ] as { on: Past; fov: number; spot: [number, number] }[]
    },
    // THE CUT AFTER THE TOP WALL'S SECOND BLOW (ruling T131 cp b), its own switch `topCut`, off as committed and read only with the high way:
    // up to that blow and its stand the lens stays LOW (`before`), where no rail of the ramp lies over him; on the first film picture after
    // them the view CUTS to the high lens (`after`), which no longer has to climb through the rails and so begins where it likes and goes slowly
    cut: {
      before: {
        way: [
          { on: 'bank', to: 'lip', share: 0.5, eye: [9.90, 8.40, 2.40] },
          { on: 'lip', eye: [8.10, 8.00, 2.60], go: [-0.10, 0.15, 0.00] },
          { on: 'lip', to: 'sign', share: 0.5, eye: [7.90, 9.00, 2.50] },
          { on: 'sign', eye: [7.80, 9.50, 2.60] }
        ] as { on: Past; to?: Past; share?: number; eye: V3; go?: V3 }[],
        keys: [
          { on: 'lip', fov: 32.9, spot: [0.80, 0.52] },
          { on: 'sign', fov: 37.7, spot: [0.69, 0.53] }
        ] as { on: Past; fov: number; spot: [number, number] }[]
      },
      after: {
        way: [
          { on: 'lip', eye: [6.40, 6.80, 6.80], go: [0.00, 0.03, -0.08] },
          { on: 'sign', eye: [6.40, 7.30, 5.60] },
          { on: 'steel', eye: [6.60, 7.90, 5.00] },
          { on: 'steel', to: 'back', share: 0.27, eye: [6.90, 8.10, 4.85] },
          { on: 'steel', to: 'back', share: 0.63, eye: [7.60, 8.60, 4.60] },
          { on: 'back', eye: [9.40, 9.60, 4.20] },
          { on: 'bat', eye: [12.41, 12.19, 2.56] },
          { on: 'bat', to: 'take', share: 0.54, eye: [10.84, 11.96, 3.54] },
          { on: 'take', eye: [10.27, 12.15, 3.30] },
          { on: 'catch', eye: [10.38, 11.76, 2.82] }
        ] as { on: Past; to?: Past; share?: number; eye: V3; go?: V3 }[],
        keys: [
          { on: 'lip', fov: 35.0, spot: [0.50, 0.66] },
          { on: 'sign', fov: 35.0, spot: [0.50, 0.66] },
          { on: 'steel', fov: 40.0, spot: [0.72, 0.70] },
          { on: 'back', fov: 48.0, spot: [0.78, 0.73] },
          { on: 'bat', fov: 41.7, spot: [0.40, 0.51] },
          { on: 'take', fov: 46.0, spot: [0.49, 0.50] },
          { on: 'catch', fov: 43.3, spot: [0.42, 0.49] }
        ] as { on: Past; fov: number; spot: [number, number] }[]
      }
    },
    // THE LOOK STANDS ON THE SIGN (ruling T131 cp), its own switch `signStill`, off as committed and read only with the cut above: a look that
    // follows him to the sign turns the sign through the picture and the film's two half pictures show its words double. From that cut's
    // frame through the stand of the sign's blow the look is laid on THE PLACE HE STANDS ON AT THE SIGN alone, with the spot and the glass of
    // the blow's own frame: the sign and the house stand in the picture, he flies to them. AFTER THE STAND the look stays on that place and
    // lets him fly out to the right (ruling T131 dg): over the share `open` of the frames from the stand's end to the kick back the glass
    // opens and the place moves to the spot of `late`, so that the sign and he are both whole; between the two shares of `leave` the look
    // goes over to him where he then is, low and right in the picture (the keys of the way after the cut), and the sign leaves to the left.
    // Without the kick back's name it goes back to him over `fall` frames from the stand's end
    still: { fall: 5, open: 0.55, leave: [0.35, 0.8] as [number, number], late: { fov: 48.0, spot: [0.42, 0.52] as [number, number] } }
  }
}
// the names the way past the sign is laid on
type Past = 'bank' | 'lip' | 'sign' | 'steel' | 'back' | 'bat' | 'take' | 'catch'
// the switch of the way past the sign: OFF unless the scene's switches say `signWay = 'low'` (or true) or `signWay = 'high'`, which name the
// two lays of K.sign. And a second switch for the wiring to read,
// `signOneView`: with both on, the low view holds every frame up to the cut at the catch (THE_END names where the view ends); with it off the
// view ends on the cut it ends on today and the way is the same up to there
const SIGN_WORD = (SWITCHES as unknown as Record<string, unknown>).signWay
export const SIGN_WAY = SIGN_WORD === true || SIGN_WORD === 'low' || SIGN_WORD === 'high'
// the places and keys of the way the switch names
const PAST = SIGN_WORD === 'high' ? K.sign.high : K.sign
export const SIGN_ONE_VIEW = SIGN_WAY && (SWITCHES as unknown as Record<string, unknown>).signOneView === true
export const THE_END: 'wire' | 'shoulder' = SIGN_ONE_VIEW ? 'shoulder' : 'wire'
// the cut's own switch: OFF unless the scene's switches say `bankCut = true` (the line in ../../switches.ts is the wiring helper's)
export const BANK_CUT = (SWITCHES as unknown as Record<string, unknown>).bankCut === true
// three trial switches of the way from the top wall on (ruling T131 cp), each off unless the scene's switches say true: `wallCut`, the cut after the
// top wall's blow to the lens waiting by the flipper; `topCut`, with the high way only, the cut after the top wall's second blow from a low
// lens to the high one; `signStill`, with that cut only, the look standing on the sign from the cut through its blow
export const WALL_CUT = (SWITCHES as unknown as Record<string, unknown>).wallCut === true
export const TOP_CUT = SIGN_WORD === 'high' && (SWITCHES as unknown as Record<string, unknown>).topCut === true
export const SIGN_STILL = TOP_CUT && (SWITCHES as unknown as Record<string, unknown>).signStill === true
// the first film picture after a blow's stand and the first frame after it, where ./take.ts gives them (asked, as every name is)
const AFTER_BLOW = ((t: Record<string, unknown>) => (typeof t.afterBlow === 'function' ? (t.afterBlow as (take: Take, frame: number) => number) : null))(TAKE as unknown as Record<string, unknown>)
const AFTER_STAND = ((t: Record<string, unknown>) => (typeof t.afterStand === 'function' ? (t.afterStand as (take: Take, frame: number) => number) : null))(TAKE as unknown as Record<string, unknown>)
type On = (typeof K.keys)[number]['on'] | 'click' | 'steel' | 'back' | 'bat' | 'take' | 'catch'

// The frame of a key's name, or null where the take has no such name (the kick and the click are pin_lens's rows of names, which always answer).
const at = (take: Take, on: On): number | null => {
  if (on === 'kick') return take.frameOf(NAMES.kick)
  if (on === 'click') return take.frameOf(NAMES.click1)
  if (on === 'sign') return take.frameOf(NAMES.signHit)
  if (on === 'end') return take.frameOf(NAMES.dark)
  if (on === 'bank' || on === 'lip' || on === 'steel' || on === 'back' || on === 'bat' || on === 'take' || on === 'catch') {
    const click = take.frameOf(NAMES.click1)
    const names: string[] = on === 'bank' || on === 'lip' || on === 'steel' ? K.names[on] : K.sign.names[on]
    const after = names.filter((name) => has(name)).map((name) => take.frameOf(name)).filter((f) => f > click)
    return after.length ? Math.min(...after) : null
  }
  return has(K.names[on]) ? take.frameOf(K.names[on]) : null
}
const key = (on: On) => K.keys.find((q) => q.on === on)!

// His middle on a frame (the take gives the floor under him), and the same evened over K.even frames each side, never reading before the kick.
const ball = (take: Take, n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z + 0.5]
}
// It never reads past the click from before it, nor back over the click from after it: the look does not know the blow before it falls.
const evened = (take: Take, n: number): V3 => {
  const first = at(take, 'kick')!
  const click = at(take, 'click')!
  const lo = n > click ? click : first
  const hi = n > click ? Infinity : click
  let sum: V3 = [0, 0, 0]
  for (let i = -K.even; i <= K.even; i++) sum = add(sum, ball(take, Math.min(hi, Math.max(lo, n + i))))
  return mul(sum, 1 / (2 * K.even + 1))
}
// Where the lens stands on a frame up to the click: the kick's place, and from it the way it is thrown with him (his own step on the kick's frame,
// dying), the rest of the way to K.to laid on gently (it has no speed of its own on the kick's frame), and from its coming there on the creep.
const thrown = (step: V3, die: number, t: number): { way: V3; whole: V3 } => {
  const whole = 1 / (1 - Math.exp(-1 / die))
  return { way: mul([step[0], step[1], 0], whole * (1 - Math.exp(-Math.max(0, t) / die))), whole: mul([step[0], step[1], 0], whole) }
}
// THE KICK'S STAND (rulings T127 bb, T127 bm), behind pin_lens's switch for the kick's cut, off as committed: where the take holds the table's
// time still on the kick, he does not leave on the kick's own frame but on the last frame of that stand, and the lens is thrown with him
// from there (his step on the kick's own frame is nothing). The switch and the stand's end are read from ./take.ts where it has them; a
// take.ts without them, the switch off, or a take without a stand on the kick, all give the kick's own frame, as before.
const LEAVES = ((t: Record<string, unknown>) => (t.KICK_CUT_AFTER_STAND === true && typeof t.afterStand === 'function' ? (t.afterStand as (take: Take, frame: number) => number) : null))(TAKE as unknown as Record<string, unknown>)
const leaving = (take: Take, kick: number): number => {
  const next = LEAVES ? LEAVES(take, kick) : kick
  return next > kick ? next - 1 : kick
}
const eyeTo = (take: Take, n: number): V3 => {
  const kick = at(take, 'kick')!
  const go = leaving(take, kick)
  const come = kick + K.arrive * ((at(take, 'wall') ?? at(take, 'sling') ?? at(take, 'click')!) - kick)
  const th = thrown(sub(ball(take, go + 1), ball(take, go)), K.die, n - go)
  const u = share(n, go, come)
  return add(add(add(K.from, th.way), mul(sub(sub(K.to, K.from), th.whole), u * u * (3 - 2 * u))), mul(K.creep, Math.max(0, n - come)))
}
// One span of an evenly bent line (Hermite): from a to b with the slopes sa and sb (a frame each), at the share t of the span of `span` frames.
const bent = (a: V3, sa: V3, b: V3, sb: V3, span: number, t: number): V3 => {
  const h00 = 2 * t * t * t - 3 * t * t + 1, h10 = t * t * t - 2 * t * t + t, h01 = -2 * t * t * t + 3 * t * t, h11 = t * t * t - t * t
  return add(add(mul(a, h00), mul(sa, h10 * span)), add(mul(b, h01), mul(sb, h11 * span)))
}
// The slope of a line of knots at knot j: the mean way from the knot before to the knot after; `first` on the first knot; on the last the way to it.
const slopeAt = (knots: { n: number; p: V3; go?: V3 }[], j: number, first: V3): V3 => {
  const last = knots.length - 1
  if (knots[j]!.go) return knots[j]!.go!
  if (j === 0) return first
  if (j === last) return mul(sub(knots[j]!.p, knots[j - 1]!.p), 1 / (knots[j]!.n - knots[j - 1]!.n))
  return mul(sub(knots[j + 1]!.p, knots[j - 1]!.p), 1 / (knots[j + 1]!.n - knots[j - 1]!.n))
}
const along = (knots: { n: number; p: V3; go?: V3 }[], n: number, first: V3): V3 => {
  const last = knots.length - 1
  if (last === 0) return add(knots[0]!.p, mul(first, n - knots[0]!.n))
  if (n >= knots[last]!.n) return add(knots[last]!.p, mul(slopeAt(knots, last, first), n - knots[last]!.n))
  let i = 0
  while (n >= knots[i + 1]!.n) i++
  const a = knots[i]!, b = knots[i + 1]!
  return bent(a.p, slopeAt(knots, i, first), b.p, slopeAt(knots, i + 1, first), b.n - a.n, (n - a.n) / (b.n - a.n))
}
// The places and keys of the way past the sign on a frame: those the switch names; and with the cut after the top wall's second blow (K.sign.cut)
// the low ones before that cut's frame and the high ones from it on. The cut's frame is the first film picture after the blow's stand.
const topCutAt = (take: Take): number | null => {
  const lip = TOP_CUT && AFTER_BLOW ? at(take, 'lip') : null
  return lip === null ? null : AFTER_BLOW!(take, lip)
}
const pastOf = (take: Take, n: number): { way: { on: Past; to?: Past; share?: number; eye: V3; go?: V3 }[]; keys: { on: Past; fov: number; spot: [number, number] }[] } => {
  const cut = topCutAt(take)
  return cut === null ? PAST : n < cut ? K.sign.cut.before : K.sign.cut.after
}
// How much the look stands on the sign on a frame (K.sign.still), 0 to 1, and the frame of the sign's blow; 0 with the switch off, without the
// cut after the top wall's second blow or the sign's name, and before that cut's frame.
const still = (take: Take, n: number): { w: number; sign: number; late: number } => {
  const sign = SIGN_STILL ? at(take, 'sign') : null, cut = topCutAt(take)
  if (sign === null || cut === null || !(cut <= sign) || n < cut) return { w: 0, sign: 0, late: 0 }
  const end = AFTER_STAND ? Math.max(AFTER_STAND(take, sign), sign + 1) : sign + 1, back = at(take, 'back')
  if (back === null || !(back > end)) return { w: 1 - smooth(share(n, end, end + K.sign.still.fall)), sign, late: 0 }
  const { open, leave } = K.sign.still, to = (k: number): number => end + k * (back - end)
  return { w: 1 - smooth(share(n, to(leave[0]), to(leave[1]))), sign, late: smooth(share(n, end, to(open))) }
}
export const eyeAt = (take: Take, n: number): V3 => {
  const click = at(take, 'click')!
  let p = eyeTo(take, n)
  if (n > click) {
    const knots: { n: number; p: V3; go?: V3 }[] = [{ n: click, p: eyeTo(take, click) }]
    let bank = -1
    for (const w of K.go.way) {
      // a place between two names lies at its share of the frames from the one to the other (no frame is typed)
      const a = at(take, w.on)
      const b = w.to ? at(take, w.to) : a
      const f = a === null || b === null ? null : Math.round(mix(a, b, w.share ?? 0))
      if (f === null || f <= knots[knots.length - 1]!.n) continue
      // (the place ON the slingshot's kick: the way past the sign leaves the laid way there)
      if (w.on === 'bank' && !w.to) bank = knots.length
      knots.push({ n: f, p: w.eye, go: w.go })
    }
    const step = sub(ball(take, click + 1), ball(take, click))
    const first = mul([step[0], step[1], 0], K.go.with)
    if (SIGN_WAY && bank > 0 && bank < knots.length - 1 && n > knots[bank]!.n) {
      // the way past the sign: the same place on the slingshot's kick, left with the laid way's own step there, then its own places
      const past: { n: number; p: V3; go?: V3 }[] = [...knots.slice(0, bank), { ...knots[bank]!, go: slopeAt(knots, bank, first) }]
      for (const w of pastOf(take, n).way) {
        const a = at(take, w.on)
        const b = w.to ? at(take, w.to) : a
        const f = a === null || b === null ? null : Math.round(mix(a, b, w.share ?? 0))
        if (f !== null && f > past[past.length - 1]!.n) past.push({ n: f, p: w.eye, go: w.go })
      }
      p = along(past, n, first)
    } else p = along(knots, n, first)
  }
  return [p[0], Y2 + p[1], G2 + p[2]]
}

// AFTER THE CLICK (ruling T103 b): THE LOOK GOES WITH HIM. It is laid on his own place, evened over as many frames each side as lie between the
// frame and the click (K.even at most: on the click's own frame it is his place itself, and it never reads back over the click), and WHERE HE
// STANDS IN THE PICTURE moves only slowly: from the hold's spot on the click through the spots of the pictures the take has names for (the left
// slingshot's kick, the lip of the chute's mouth, the sign, the cut), bent evenly from one to the next; the lens's width goes the same way. So he
// keeps his place in the picture from one film picture to the next and the lens does not swing against him.
const follow = (take: Take, n: number): V3 => {
  const click = at(take, 'click')!
  // The reach h is no whole number on a part of a frame (the film draws each picture from parts of a frame): the same count of places is read
  // on every frame, spread over the reach, so the look bends evenly through the parts of a frame too.
  const h = Math.min(K.even, Math.max(0, n - click))
  let sum: V3 = [0, 0, 0]
  for (let i = -K.even; i <= K.even; i++) sum = add(sum, ball(take, n + (i * h) / K.even))
  return mul(sum, 1 / (2 * K.even + 1))
}
const after = (take: Take, n: number): { spot: [number, number]; fov: number } => {
  const click = at(take, 'click')!
  const hold = key('wall')
  const knots: { n: number; p: V3 }[] = [{ n: click, p: [hold.spot[0], hold.spot[1], hold.fov] }]
  let bank = -1
  for (const on of ['bank', 'lip', 'sign', 'end'] as const) {
    const f = at(take, on)
    if (f === null || f <= knots[knots.length - 1]!.n) continue
    const k = key(on)
    if (on === 'bank') bank = knots.length
    knots.push({ n: f, p: [k.spot[0], k.spot[1], k.fov] })
  }
  if (SIGN_WAY && bank > 0 && bank < knots.length - 1 && n > knots[bank]!.n) {
    // the way past the sign: as laid up to the slingshot's kick and left with the laid step there, then its own keys
    const past: { n: number; p: V3; go?: V3 }[] = [...knots.slice(0, bank), { ...knots[bank]!, go: slopeAt(knots, bank, [0, 0, 0]) }]
    for (const k of pastOf(take, n).keys) {
      const f = at(take, k.on)
      if (f !== null && f > past[past.length - 1]!.n) past.push({ n: f, p: [k.spot[0], k.spot[1], k.fov] })
    }
    const end = past[past.length - 1]!
    const q = n >= end.n ? end.p : along(past, n, [0, 0, 0])
    return { spot: [q[0], q[1]], fov: q[2] }
  }
  const last = knots[knots.length - 1]!
  const q = n >= last.n ? last.p : along(knots, n, [0, 0, 0])
  return { spot: [q[0], q[1]], fov: q[2] }
}

const laid = (take: Take, n: number): View => {
  const eye = eyeAt(take, n)
  const him = ball(take, n)
  const click = at(take, 'click')!
  const hold = key('wall')
  // the hold's picture: the click's place at the hold's spot
  const lip = ball(take, click)
  if (n > click) {
    // after the click the look goes with him: his evened place at the spot the pictures on the blows' names give for this frame
    const { spot, fov } = after(take, n)
    const st = still(take, n)
    if (st.w > 0) {
      // the look stands on the place he has on the frame of the name signHit (the house wall under the sign), with that frame's spot and glass
      const on = after(take, st.sign), late = K.sign.still.late
      const held: [number, number, number] = [mix(on.spot[0], late.spot[0], st.late), mix(on.spot[1], late.spot[1], st.late), mix(on.fov, late.fov, st.late)]
      const glass = mix(fov, held[2], st.w)
      return { eye, at: aim(eye, mix3(follow(take, n), ball(take, st.sign), st.w), mix(spot[0], held[0], st.w), mix(spot[1], held[1], st.w), glass), fov: glass, sharp: him, open: 0 }
    }
    return { eye, at: aim(eye, follow(take, n), spot[0], spot[1], fov), fov, sharp: him, open: 0 }
  }
  // up to the click: the keys the take has, kick first; the last of them is followed by the hold's picture, which begins on the top wall
  const pre = (['kick', 'sling'] as const).map((on) => ({ n: at(take, on), k: key(on) })).filter((q): q is { n: number; k: (typeof K.keys)[number] } => q.n !== null)
  const last = pre[pre.length - 1]!
  if (n < last.n) {
    const a = pre[0]!
    const k = smooth(share(n, a.n, last.n))
    const fov = mix(a.k.fov, last.k.fov, k)
    return { eye, at: aim(eye, evened(take, n), mix(a.k.spot[0], last.k.spot[0], k), mix(a.k.spot[1], last.k.spot[1], k), fov), fov, sharp: him, open: 0 }
  }
  // from the last blow before it to the top wall the look goes over from HIM to the click's place; from the top wall to the click it is on that
  // place alone
  const k = smooth(share(n, last.n, at(take, 'wall') ?? click))
  const fov = mix(last.k.fov, hold.fov, k)
  return { eye, at: aim(eye, mix3(evened(take, n), lip, k), mix(last.k.spot[0], hold.spot[0], k), mix(last.k.spot[1], hold.spot[1], k), fov), fov, sharp: him, open: 0 }
}

// THE VIEW: as laid; and while the press is on, from the kick the fall back from view 07's last place and look to the laid way (K.press).
// The high view from the lip of the chute's mouth to the cut (K.cut), or null where the take has not the names for it.
const high = (take: Take, n: number): View | null => {
  const a = at(take, 'lip'), s = at(take, 'sign'), e = at(take, 'end')
  if (a === null || s === null || e === null || !(a < s && s < e - 1) || n < a) return null
  const z = e - 1
  // evenly bent through three frames
  const through = (q: number[]): number => (q[0]! * (n - s) * (n - z)) / ((a - s) * (a - z)) + (q[1]! * (n - a) * (n - z)) / ((s - a) * (s - z)) + (q[2]! * (n - a) * (n - s)) / ((z - a) * (z - s))
  const u = (n - a) / (z - a)
  const gone = 1 - Math.pow(Math.max(0, 1 - u), K.cut.die)
  const p = add(K.cut.from, add(mul(K.cut.back, gone), mul(K.cut.drift, u)))
  const eye: V3 = [p[0], Y2 + p[1], G2 + p[2]]
  const round = (through(K.cut.look.map((q) => q[0])) * Math.PI) / 180
  const down = (through(K.cut.look.map((q) => q[1])) * Math.PI) / 180
  const way: V3 = [Math.sin(round) * Math.cos(down), -Math.cos(round) * Math.cos(down), Math.sin(down)]
  return { eye, at: add(eye, mul(way, 6)), fov: through(K.cut.glass), sharp: ball(take, n), open: 0 }
}

// The view as laid, with the press's leaving.
const plain = (take: Take, n: number): View => {
  const own = laid(take, n)
  const kick = at(take, 'kick')!
  // the fall back begins on view 07's last frame, the frame before the kick: the kick's own frame already has its first small step
  const u = (n - kick + 1) / (K.press.over + 1)
  if (!HOLD_PRESS || u >= 1 || u <= 0) return own
  const from = firehouse(take, kick - 1)
  const w = (power: number): number => smooth(Math.pow(u, power))
  const eye = mix3(from.eye, own.eye, w(K.press.eye))
  const a = sub(from.at, from.eye), b = sub(own.at, own.eye)
  const way = unit(mix3(unit(a), unit(b), w(K.press.look)))
  return { eye, at: add(eye, mul(way, mix(len(a), len(b), w(K.press.look)))), fov: mix(from.fov, own.fov, w(K.press.glass)), sharp: own.sharp, open: 0 }
}

// THE FAR BALL's lay (K.far), or null outside its frames or where the take has not the top wall between the leaving's end and the click.
type Far = { at: number[]; places: number[][]; late?: { from: number; at: number[]; places: number[][] }; thru?: number[]; after?: { at: number[]; places: number[][] } }
const placed = (v: View): number[] => {
  const d = unit(sub(v.at, v.eye))
  return [v.eye[0], v.eye[1] - Y2, v.eye[2] - G2, (Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(d[2]) * 180) / Math.PI, v.fov]
}
// One curve through places `q` standing on the frames `on`, leaving with the step `out` and arriving with the step `into` (a frame's worth each).
const through = (on: number[], q: number[][], out: number[], into: number[], n: number): number[] => {
  let i = 0
  while (i < on.length - 2 && n >= on[i + 1]!) i++
  const span = on[i + 1]! - on[i]!, t = (n - on[i]!) / span, t2 = t * t, t3 = t2 * t
  const step = (j: number, k: number): number => (j === 0 ? out[k]! : j === on.length - 1 ? into[k]! : (q[j + 1]![k]! - q[j - 1]![k]!) / (on[j + 1]! - on[j - 1]!))
  return [0, 1, 2, 3, 4, 5].map((k) => (2 * t3 - 3 * t2 + 1) * q[i]![k]! + (t3 - 2 * t2 + t) * step(i, k) * span + (-2 * t3 + 3 * t2) * q[i + 1]![k]! + (t3 - t2) * step(i + 1, k) * span)
}
const far = (take: Take, n: number, lay: Far): View | null => {
  const a = at(take, 'kick')! + K.press.over, w = at(take, 'wall'), c = at(take, 'click')!
  // a lay with `thru` does not end on the click: it has a place ON the click and ends on the next blow the take has after it (`bank`)
  const b = lay.thru ? at(take, 'bank') : null
  const end = b !== null && b > c ? b : c
  if (w === null || !(a < w && w < c) || n <= a || n >= end) return null
  const first = placed(plain(take, a)), last = placed(plain(take, end))
  const leave = placed(plain(take, a - 1)), arrive = placed(plain(take, end - 1))
  const out = first.map((x, k) => x - leave[k]!), into = last.map((x, k) => x - arrive[k]!)
  const on = [a, a + lay.at[0]! * (w - a), w, ...lay.at.slice(1).map((x) => w + x * (c - w)), c]
  // a lay with `after` has places of its own between the click and that next blow, each at its share of the frames from the one to the other
  const more = lay.after ?? { at: [], places: [] }
  const laid = (m: number): number[] => (end > c ? through([...on, ...more.at.map((x) => c + x * (end - c)), end], [first, ...lay.places, lay.thru!, ...more.places, last], out, into, m) : through(on, [first, ...lay.places, last], out, into, m))
  let s: number[]
  const from = lay.late ? Math.round(a + lay.late.from * (w - a)) : c
  if (lay.late && n > from) {
    const l = lay.late, start = laid(from), before = laid(from - 1)
    s = through([from, w, ...l.at.map((x) => w + x * (c - w)), c], [start, ...l.places, last], start.map((x, k) => x - before[k]!), into, n)
  } else s = laid(n)
  const eye: V3 = [s[0]!, Y2 + s[1]!, G2 + s[2]!]
  const round = (s[3]! * Math.PI) / 180, down = (s[4]! * Math.PI) / 180
  const way: V3 = [Math.sin(round) * Math.cos(down), -Math.cos(round) * Math.cos(down), Math.sin(down)]
  return { eye, at: add(eye, mul(way, 6)), fov: Math.max(10, s[5]!), sharp: ball(take, n), open: 0 }
}
// the far ball's own switch: OFF unless the scene's switches name one of K.far's lays in `farBall`
const FAR_BALL: Far | null = ((f: unknown) => (typeof f === 'string' && f in K.far ? (K.far as Record<string, Far>)[f]! : null))((SWITCHES as unknown as Record<string, unknown>).farBall)

// The clear start of the kick's cut (K.clear) laid on a view: nothing with the switch off, with a ./take.ts that does not give the kick's cut,
// or where that cut falls on the kick's own frame.
const KICK_CLEAR = (SWITCHES as unknown as Record<string, unknown>).kickCutClear === true
export const KICK_LAND = KICK_CLEAR && (SWITCHES as unknown as Record<string, unknown>).kickCutLand === true
const KICK_CUT = ((t: Record<string, unknown>) => (typeof t.kickCut === 'function' ? (t.kickCut as (take: Take) => number) : null))(TAKE as unknown as Record<string, unknown>)
const cleared0 = (take: Take, n: number, v: View, cut: number): View => {
  if (n >= cut + K.clear.over) return v
  const eye = add(v.eye, mul(K.clear.by, Math.pow(1 - share(n, cut, cut + K.clear.over), K.clear.power)))
  // the place looked at: on the view's own line, as far off as he is
  const on = add(v.eye, mul(unit(sub(v.at, v.eye)), len(sub(ball(take, n), v.eye))))
  return { ...v, eye, at: on }
}
const cleared = (take: Take, n: number, v: View): View => {
  const kick = at(take, 'kick')!
  const cut = KICK_CLEAR && KICK_CUT ? KICK_CUT(take) : kick
  if (!(cut > kick)) return v
  const w = cleared0(take, n, v, cut), eye = w.eye
  if (!KICK_LAND || n >= cut + K.land.hold + K.land.over) return w
  // his place in the picture without the landing, on this frame and on the cut's; the landing puts him as far off the first as the spot is off the second
  const first = cleared0(take, cut, lowest(take, cut), cut), h0 = seen(first, ball(take, cut))
  const him = ball(take, n), h = seen(w, him), k = 1 - smooth(share(n, cut + K.land.hold, cut + K.land.hold + K.land.over))
  return { ...w, at: aim(eye, him, h.x + (K.land.spot[0] - h0.x) * k, h.y + (K.land.spot[1] - h0.y) * k, w.fov) }
}
const lowest = (take: Take, n: number): View => {
  if (BANK_CUT) {
    const v = high(take, n)
    if (v) return v
  }
  if (FAR_BALL) {
    const v = far(take, n, FAR_BALL)
    if (v) return v
  }
  return plain(take, n)
}
// The cut after the top wall's blow (K.wallCut) laid on a view: nothing with the switch off, with a take that has not the top wall before the
// click, or outside the frames from the first film picture after that blow's stand to the frame before the click.
const walled = (take: Take, n: number, v: View): View => {
  if (!WALL_CUT || !AFTER_BLOW) return v
  const w = at(take, 'wall'), c = at(take, 'click')!
  if (w === null || !(w < c)) return v
  const cut = AFTER_BLOW(take, w)
  if (!(cut < c) || n < cut || n >= c) return v
  const u = lowest(take, c), s = placed(u), left = c - n
  const eye = add(u.eye, mul(K.wallCut.lead, left))
  const round = ((s[3]! + K.wallCut.pan * left) * Math.PI) / 180, down = ((s[4]! + K.wallCut.tilt * left) * Math.PI) / 180
  const way: V3 = [Math.sin(round) * Math.cos(down), -Math.cos(round) * Math.cos(down), Math.sin(down)]
  return { eye, at: add(eye, mul(way, len(sub(u.at, u.eye)))), fov: Math.max(10, u.fov - K.wallCut.glass * left), sharp: ball(take, n), open: 0 }
}
export const kickToClick2 = (take: Take, n: number): View => walled(take, n, cleared(take, n, lowest(take, n)))
