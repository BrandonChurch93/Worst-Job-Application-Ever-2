// The ground under the finishing blast (the owner, 10:41 AM MT: "the Kamehameha no longer destroys the ground"; the Builder's order of 10:40 AM MT).
// A furrow as wide as the beam, cut as the beam's head passes: a white-hot bed, plates peeled up along both lips, a bow wave of plates thrown out in front of the hands, chunks thrown off while the beam burns, a burst at each of the boss's five breaks, and what stays after: a cooling bed, black lips, slag, glass and smoke.
// Pure, no three.js. The beam's line, its head and its radius for each frame are the boss helper's (src/boss/film/beam.ts): none of its numbers are copied here.
import { finishBeamAt } from '../../boss/film/beam'
import { BREAKS, CUE } from '../../boss/film/cues'
import { arrowAt } from '../../boss/film/path'
import { bossPlaceAt } from '../../boss/film/act'
import { filmLens } from '../../boss/film/shots'
import { hash01 } from '../../core/random'
import { KEEP, LIP, lipMayStand, nearKeep, offButton, offWalk, walkLine } from '../clear'
import { played } from './pairs'
import { walkKeptOff } from './walk'
import { SIZE } from '../../boss/look1/pose'
import { PAGE } from '../layout'
import type { Puff } from './stuff'
import { arrowsAt, byFinish, coversFace, FINISH, finishPlace, finishSightOver, hidesFinish, inFinishSight, lowLensAt, nearArrow, offWords } from './arrow'
import { lumpAt, lx, ly, slabOf, type Lump, type Wedge } from './plan'

export const FURROW = {
  // px from one step of the furrow to the next.
  step: 16,
  // The cut begins at the beam's root, where the tube first lies in the floor (the Builder, 10:40 AM MT: after GONE the trench stays, the Submit button at its end).
  // A ramp, not a step (the Builder, 11:26 AM MT): near nothing at the root, this share of the beam's depth at the button (there the arrow walks afterwards), then full depth over `ramp` px past the button, and full to the far wall.
  shallow: 0.3,
  ramp: 200,
  // (The Builder, 11:50 AM MT: a dark, deep channel along the beam's whole line.) The cut begins at this share of the way to the beam's root, the scorch before it at `scorchFrom`; the blast digs `dig` times as deep as the beam's own lower edge.
  start: 0.05, scorchFrom: -0.066, dig: 2.2,
  // (The Builder, 12:38 PM MT: the deep cut from the arrow's stand to the round's edge; that stretch is the one the film sees.) There the cut has `near` of its depth, reached over `rise` px from where it begins.
  rise: 64,
  // (The Builder, 2:09 and 2:45 PM MT: from above ONE channel from the arrow's place to the button; the pit before the button read as a bowl, wider than long.)
  // Before the button the cut is a wedge, as the scorch of the approved picture is: this share of the beam's width where it begins at the hands, this share where it ends before the ground he kneels on.
  wedge: [0.24, 0.3],
  // (The Builder, 3:08 PM MT, after the acting helper found the floor hides all that is under it: the channel is shallow wherever he walks and kneels, `trough` px deep at most from his stand to the button,
  // a scorched, cracked trough with low torn lips; it goes to its full depth only beyond the far side of the button, over the slope `ramp`; ONE long narrow channel with the button in it.)
  // The cut keeps `box` px off the button's outline (the 17 px the button stands up, and a little) and closes to nothing over `close` px toward it; past the button it stays as narrow for `low` px (as far as the home view sees it, with a low rim) and has the beam's width `widen` px past the button.
  trough: 10, box: 18, close: 24, widen: 900, low: 420,
  // (The Builder, 3:46 PM MT: ONE long narrow channel running THROUGH the place of the button and on beyond it.) Inside the button's keep the channel is not cut: it goes on flat, the same dark bed and torn pale lips
  // painted on the floor under the button (furrowUnder), as wide as the trough beside it. The lips do not close toward the button any more; only the depth does.
  // fill: a crater within this many px of the blast's line is laid flat by it (the Builder, 3:21 and 3:46 PM MT: the round disc with a ring above the button goes), `fillAfter` frames after the fire.
  fill: 310, fillAfter: 16,
  // (The Builder, 4:44 PM MT: the plates rise as one wave just behind the head of the beam and fall behind it; from the low lens at 9864 to 9900 the ground must be seen torn open.)
  // MEASURED: the beam's head crosses the cut past the button in 12 frames, 9852 to 9864, and is off the page from 9864. The ground cannot break that fast and be seen breaking:
  // the floor is scored the frame the head passes, and tears open behind it at a front that runs along the cut at `front.speed` px a frame (the far wall at about 9891). The wave of plates
  // rises at that front; `front.deep`: frames after the front in which the cut there reaches its full depth.
  // (MEASURED: the low lens looks from 9864 to 9928 and sees about the first 300 px of the cut past the button. At 14 px a frame the front crosses that stretch in about 22 frames and reaches the far wall at about 9914.)
  // (7:10 PM MT, for the camera helper's trial lens over the cut, 9864 to 9899: at 22 px a frame the front stands 264 px past the button at 9864 and reaches the far wall at 9893, inside that lens. At 19 to 21 the chunks leave a gap of 11 frames, which the test forbids.)
  front: { speed: 22, deep: 14 },
  // rest: what the finishing beam throws breaks where it lands (the Builder, 4:44 PM MT: the ground round the cut a pale floor, not a grey heap): the largest piece left of it, px.
  rest: 20,
  // face: px kept free round the Submit button's box and the words' box as every lens of the finish sees them, by every thrown piece on every frame of its flight and at rest while the beam burns.
  // (20: the slab a piece rides on is itself heaved some px, and that is not in the piece's own height.)
  face: 20,
  // blown: an older stone or plate that a lens of the finish would see on or by the words or the button leaves with the boss's fall (stoneFlight). far: px it is thrown, least and most;
  // more: px farther for each ring of places tried; air: seconds in the air; high: px at the top of its way; words, button: px its resting place keeps from the words' box and the button's box.
  // arrow: px (and its own half) it keeps from the arrow, in space, on every frame it is in the air (wayClear); quick: its time in the air and its height times each of these, tried in turn, till its way is clear.
  blown: { far: [90, 170], more: 60, air: [0.3, 0.42], high: [22, 54], words: 40, button: 91, seam: 12, grit: 10, arrow: 60, quick: [1, 0.7, 0.5, 1.25],
    // (The Builder, 10:12 AM MT: three to five pieces steered through the view of the film's lens at the fall, in the air only, 150 to 300 px at film size, torn floor lit by the lava.
    // The sheet critic on sheet 60: not three in a row at one height and of one size; unlike births, heights and sizes; none on the line of the wreck's mast; one before the wreck, dark against the fire.)
    // lens: of the plates the fall throws, the three largest of `least` px or more fly through the film's own picture. All film px are of the film's frame, 1920 by 1080.
    // births: each leaves on a frame of its own within so many of the blow; px: never larger than this in the frame, drawn out along its way as it is; at: on the blow's frame and so many
    // they are `sizes` film px across (within `slack` of each), whole in the frame and `edge` px inside it, `heights` film px or more apart in height, each `mast` film px or more off the upright
    // line of the wreck's mast on the frames `mastOn` after the blow (150 asked, and 60 for the mast's lean), one `sides` film px or more left of the arrow and one as far right of him; front: on `need` or more of these frames after the blow one of them passes before the burning floor, nearer than the wreck;
    // clear: film px from the arrow in the picture where it passes before him, behind: where it passes behind him; apart: page px from one another;
    // far, air, high: the flights tried; down: by so many frames after the blow each is down or out of the frame; rest: what lies after landing is at most so many film px across where the lens sees it;
    // thick: it is so thick for its size or thicker, so that its torn side shows; dust: so many low dark puffs where each lifts; chips: so many chips and so much grit leave with each.
    lens: { count: 3, least: 44, births: 7, px: 290, at: 8, sizes: [280, 180, 110], slack: 0.22, heights: 150, mast: 150, sides: 150, lift: 3, mastOn: [6, 9], mastAt: [829, 544], front: [4, 6], need: 2, edge: 10, clear: 150, behind: 60, apart: 12,
      far: [140, 180, 220, 260, 300, 340, 380, 420, 460, 500], air: [0.2, 0.24, 0.28, 0.32], high: [40, 70, 100, 140, 180, 220, 260, 300], down: 19, rest: 60, keep: 30, thick: 0.2, dust: 12, chips: 9, grit: 14, button: 20 } },
  // (The Builder, 2:56 and 3:46 PM MT: a bright torn lip that runs ahead of the beam's head; the lip glows white-blue at the head as it travels.) The floor tears open `lead` frames before the head's front is there;
  // the lips glow from the tear back to `long` px behind the head.
  // The lip the lenses see is the one at the beam's skin, where the tube meets the floor (the trough's own lips lie under the beam's body): short torn pieces of white-blue light on the floor on both sides,
  // each lit `lead` frames before the head is there, down to `kept` of its light in `cool` seconds, and out with the beam. miss: the share of places with none; wide: px; off: where, as shares of the beam's half width. Not before `from` frames after the fire: in the view from behind the lip stays dark (the Builder, 3:21 PM MT, limit c).
  lipGlow: { lead: 2, long: 240, from: 16, cool: 0.14, kept: 0.4, miss: 0.2, wide: [5, 16], off: [0.92, 1.1] },
  // (The Builder, 12:47 AM MT: ONE channel under the beam that opens behind the head of the beam, near end first, hot inside.) The molten shoulder: a strip of melting floor on each side of the beam,
  // from `under` of the beam's half width (under its light) out to `out` px past it, wandering, `jag` px ragged; it begins `from` px along the channel and widens over `nose` px; each step of it opens the frame
  // the tearing front passes; it goes out over `out2` frames once the beam is gone.
  // (The Builder, 1:49 AM MT: one line from just in front of his hands to the boss, both banks.) The wide bank reaches past the beam's haze, which lies about a beam's width to each side of the light near the hands.
  // (The same order: the ground is seen opening.) It opens twice. Behind the tearing front it is a narrow bank just outside the beam's light. Then, from film frame `second.at` (the low lens at his side has just
  // cut in), a second, slow front runs along it from the near end at `second.speed` px a frame, and behind that the bank melts out to `wide` px past the light (the more the nearer the button, as the scorched
  // band that stays is shaped), over `second.grow` frames: slow enough to be watched from the low lens, past the button while that lens still looks, and at the far end well before 10020.
  // (The Builder, 1:49 and 2:41 AM MT: one channel behind the head of the beam, seen opening, from just in front of his hands to the boss, both banks, by 10020 at the latest.)
  hot: { under: 0.78, out: [22, 50], wide: [110, 160], far: 0.7, words: 14, jag: 10, from: 26, nose: 40, out2: 14, second: { at: 9866, speed: 10, grow: 12 } },
  // (The Builder, 2:09 PM MT: pieces thrown up and back along the beam.) Grit: `each` small bits a frame from the stretch in front of the hands, off the lip away from the lens, up over the beam and on along it;
  // each drawn out along its way (`streak` frames of it), taken in the air, none comes to rest, none flies while a lens stands behind the arrow. size, px; on: px along the beam; out: px beyond the lip; high: px; air: seconds.
  grit: { each: 3, size: [4, 13], streak: 1.1, on: [20, 150], out: [6, 110], high: [70, 270], air: [0.3, 0.75] },
  // (The Builder, 1:28 and 2:09 PM MT: one channel, the craters second to it.) What glowed before the blast within `reach` px of the beam's line is put out by it over `frames` frames: all of it within 0.45 of the reach.
  quench: { reach: 620, frames: 40 },
  // (The Builder, 1:17 PM MT: the ground goes on tearing behind the head for as long as the beam burns: the bed deepening.) The share of its depth the cut has the frame the head passes; full when the beam goes out.
  first: 0.4,
  // (The same order: slabs lifting and streaming along the beam, lit from below by it, so that every lens that sees the beam's body sees ground going.)
  // The stream: every `every` frames `group` slabs lift from the lips of steps the head has passed and are drawn on along the beam, up into its body, and are gone in it; none comes to rest.
  // on: px along the beam; high: px they rise (inside the beam's body); air: seconds; reach: px past the button's round within which they lift; fade: the frames over which one is taken.
  // (The Builder, 1:28 PM MT: fixed rim slabs may stand on both lips of the cut inside the kept ground, up to 60 px high, from the frame the head passes each place; nothing within 70 px of the button's outline; a flat gap of 120 px where the walk crosses a lip; nothing of the arrow hidden.)
  // The rim in front of the hands: a slab at every step on both lips. under: px its top stays under the lowest line of sight to the arrow's feet. The button's outline and the flat gap round the walk are the arena helper's LIP.
  // head: (the Builder, 5:41 PM MT: nothing lies across the arrow, dark or pale. MEASURED at 10250 from above: two rim slabs on the far lip stood at the arrow's head, one touching its tip in the picture.)
  // On the side of his walk away from the lens (north of the walk's line) no rim slab stands higher than `lie` px within `head` px of that line: there the lip is low tipped plates, and the view from above sees his whole height against the floor.
  rim: { high: [10, 24], tip: [0.4, 0.85], wide: [16, 40], under: 6, back: [0, 22, 44, 66], head: 150, lie: 11 },
  stream: { every: 3, group: 2, size: [20, 50], small: [12, 30], on: [160, 520], high: [40, 120], air: [0.45, 0.9], reach: 900, fade: 10 },
  // Across the cut, as shares of the beam's half width at the floor: the lip at `shoulder`, the wall's foot at `foot`, a break in the wall at `mid`; the bed lies flat between the feet.
  // (The Builder, 1:17 PM MT: walls opened outward, the near wall dark, the far wall lit; a broad torn pit is accepted.)
  foot: 0.46, mid: 0.88,
  // (The Builder, 12:16 PM MT: inside the arena's kept round of the button the owner's approved picture wins: the arena helper's scorch, nothing deep, nothing of the wreck. Since 3:08 PM MT the shallow trough runs through that round up to the button's keep, see `trough`.)
  // The bed: seconds it cools in once the beam is gone, and the share of its heat it keeps (orange at GONE, dark red by PRESS).
  // (The Builder, 1:28 PM MT: from above ONE channel, not two glowing patches either side of the button's dark round: a second after the beam the bed is already dark crust with veins, as dark as the scorch between its two stretches.)
  cool: 0.35, kept: 0.08,
  // The char beyond the cut on each side, as a share of its half width; the molten patches on the lips cool in `lipCool` seconds from the cut.
  char: 1.34, soot: 1.9, lipCool: 2.2, lipKept: 0.08,
  // The plates peeled up along both lips, like a ploughed furrow: one every `every` px on each side; how high the raised edge stands, px; how far tipped, radians; how wide and thick; the frames after the head passes at which one comes up; the px from the furrow's start over which they come up to their height.
  plate: { every: 32, high: [40, 120], tip: [0.55, 1.05], wide: [50, 110], thick: [9, 15], late: [0, 5], gap: 6, grow: 64 },
  // The bow wave: plates in front of the hands that lift and fly out to both sides with the beam's head over its first `frames` frames: how many, their size, how far out, how high, the seconds in the air.
  // (The Builder, 2:56 PM MT: not clumps of rock hanging over the beam; a spray thrown forward and outward along the beam's direction, more and smaller pieces, each with a motion streak. `streak`: frames of its way each is drawn out by.)
  herald: { ahead: [150, 400, 660], lead: 6, size: [112, 150], out: [150, 250], high: [170, 260], air: [0.6, 0.8] },
  // (The Builder, 12:47 AM MT: far fewer loose pieces elsewhere in the frame; the pieces thrown outward from that line only. Before it: bow 28 and 14 thrown 260 px on along the beam, chunks in threes, four of five places of the wake,
  // the stream three every two frames, grit seven a frame, eight to a burst.)
  bow: { frames: 12, reach: 280, near: 9, forward: 120, count: 12, streak: 2, size: [10, 84], out: [90, 230], high: [70, 220], air: [0.5, 0.9], airFar: [0.32, 0.45] },
  // A chunk thrown off every `every` frames while the beam burns: size, how far out from the lip, how high, seconds in the air. near: the share of them thrown from the first `nearBy` px past the beam's root, where the film's low lens looks.
  // sweep: what of the older wreck lies within this share of the furrow's half width is gone when the head passes.
  chunk: { every: [3, 5], group: 2, size: [10, 56], out: [40, 180], high: [60, 220], air: [0.45, 0.95], near: 0.5, nearBy: 260, small: 0.4 },
  // The wake (the Builder, 11:26 AM MT: along both sides slabs lift, tip and are thrown up and outward as the head passes): a slab from each lip at each step, the frame the head passes it or up to `late` frames after; the share of places that throw none.
  // (The Builder, 3:46 PM MT: plates of the floor thrown up and outward along BOTH lips in a wave that follows the head of the beam: many pieces of many sizes, not one slab.) `each` from each lip at each step,
  // most of them small and a few large; they stay low enough to be lit by the beam.
  // (The Builder, 4:44 PM MT: fewer and larger, with thickness and a dark underside, three sizes, rising as one wave just behind the head of the beam and falling behind it. Not a cloud of splinters.)
  // sizes: the three sizes of plate, px; share: how many of ten are small, and small or middle.
  wake: { each: 1, size: [8, 92], sizes: [[18, 26], [36, 50], [68, 96]], share: [0.25, 0.65], out: [50, 180], high: [130, 270], air: [0.3, 0.4], late: 2, skip: 0.45 },
  // Dust thrown out from the lips while the beam burns: one puff every `dustEvery` frames.
  // (The Builder, 2:09 PM MT: pale dust thrown up.) In front of the hands every other puff rises over the lip away from the lens, `plume` px over the floor, so that it stands pale over the beam.
  dustEvery: 3, dustSize: [60, 120], plume: [30, 230],
  wakeDust: { every: 3, low: 10, size: [70, 120], far: [110, 190] },
  // (The Builder, 8:09 PM MT: yes to lip slabs outside the light of the beam. MEASURED: the beam's light lies 88 px to each side of its line, the cut past the button 23 to 35 px: what tears at the cut's own lips is under the light.)
  // Large slabs of the floor on both sides past the button, each hinged on its outer edge, its inner edge `edge` px from the beam's line (outside the light), tipped up and outward the frame the head passes it
  // (up to `late` frames after), and staying. Sizes mixed (`wide` along the beam, `long` across), uneven gaps and tilts, no even row; `miss`: the share of places left flat.
  // nearHigh: on the lip toward the finish's low lens none stands higher (the lower third of the beam, whose light is 176 px high). button, words: px kept from the button's outline and from the words.
  // before: they begin this many px before the button's middle (where the arrow's walk allows); those more than `hands` px before it are torn up at the breaks, not with the head. back: px farther out a place is tried at. shown: a slab that the last burst takes stands at least this many frames before it. least: none lower than this, px. spare: px added to every limit for the slab's own turn.
  // outer: a further stretch, a second row farther out over the first `reach` px, torn up in three parts at the last three of the boss's breaks, the part next to the button first.
  // barrel: where the boss's barrel lies (the Builder: about 220 px each way along yaw -0.35 from (1260, 400), 30 px each side); none stands under it.
  lift: { edge: [106, 140], long: [84, 150], wide: [90, 180], tip: [0.24, 0.62], farTip: [0.5, 0.95], steepFrom: 230, gap: [4, 64], thick: [12, 20], miss: 0, late: 3, nearHigh: 50, least: 16, turn: 0.5, before: 260, hands: 110, shown: 20, back: [0, 14, 28, 42, 56, 70], button: 91, words: 20, spare: 12, outer: { edge: [182, 228], reach: 620, late: 5, behind: 14 }, barrel: { x: 1260, y: 400, yaw: -0.35, long: 220, half: 30 },
    // (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.) `each`: pieces round one slab; `size`: px, three sizes; `ends`: the share lying at the slab's two ends, the others under its raised edge;
    // `out`: px a piece lies inward of the raised edge's foot; `beside`: px beyond an end.
    rubble: { each: [5, 9], size: [9, 34], ends: 0.35, out: [-10, 26], beside: [4, 22] } },
  // A burst along the furrow at each of the boss's breaks: how many pieces, their size, how far, how high; the dust.
  burst: { pieces: 5, size: [16, 56], out: [60, 210], high: [90, 300], air: [0.5, 0.95], dust: 5, dustSize: [70, 120] },
  // What stays: smoke along it after the beam is gone (one every `smoke` px), glass on the lips (one every `glass` px, its length), slag on the lips (one every `slag` px, its size).
  smoke: 130, smokeSize: [22, 40], smokeHigh: [170, 300], glass: 170, pane: [38, 66], slag: 26, lump: [12, 38],
  // Nothing thrown comes to rest within this many px of the line the arrow walks from its stand to the button.
  lane: 84,
  // The molten shoulder: the cut's lip lies at this share of the beam's half width, so its glowing slope shows on both sides of the beam. wob: how far the lip wanders, as a share. nose: px over which the cut widens from a point at the beam's root.
  shoulder: 1.3, wob: 0.13, nose: 90,
  crumb: { each: 5, size: [3, 11], out: 1.9, button: 30 },
  sweep: 2.1,
  // (The Builder, 12:38 PM MT: thin the old slabs near the button so the scorch reads against a cleaner floor, toward his picture.) Of the older loose wreck within `reach` px of the beam's way from the hands to the far side of the button's round, this share is blown off by the blast: all of it close by, less toward `reach`.
  thin: { reach: 420, share: 0.85, past: 420 }
} as const

// The share of what the near stretch throws that goes to the side away from the finish's low lens (it stands north of the beam; side -1 is south).
const AWAY = 0.85
const span = (r: readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u
const ease = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u) }
const h = (a: number, b: number): number => hash01(a, b, 520)

// One step of the furrow: how far from the hands it lies (px along the beam as it was when the head passed), its middle and the unit across it (arena frame), its half width, its depth, and the film frame the head passes it.
// k: the share of its depth the cut has here; open: the share of its width.
export interface Rut { d: number; x: number; y: number; nx: number; ny: number; tx: number; ty: number; half: number; deep: number; born: number; k: number; open: number; beam: number }

let ruts: Rut[] | null = null
let scorched: Rut[] | null = null
let under: Rut[] = []
// The last frame the beam stands at its full strength: from the frame after it the ground cools.
export const beamEnd = (): number => { let f = CUE.GONE; while (f > CUE.FIRE && !finishBeamAt(f)) f--; return f }

function lay(): void {
  ruts = []
  scorched = []
  under = []
  const first = finishBeamAt(CUE.FIRE + 12) ?? finishBeamAt(CUE.FIRE)
  if (!first) return
  const end = beamEnd()
  const from = first.root * FURROW.start, hit = first.hit
  let far: number | null = null
  // (The scorch begins half way down the root: there the tube is not in the floor yet, but its heat is.)
  for (let d = first.root * FURROW.scorchFrom; d < 2600; d += FURROW.step) {
    // The frame the head's front passes this step.
    let born = -1
    for (let f = CUE.FIRE; f <= end; f++) { const b = finishBeamAt(f); if (b && b.head >= d) { born = f; break } }
    if (born < 0) break
    const b0 = finishBeamAt(born)!
    const ux = Math.cos(b0.aim), uy = Math.sin(b0.aim)
    const px0 = b0.x + ux * d, py0 = b0.y + uy * d
    // The beam turns a little while it burns: the furrow is as wide as all it swept here.
    let lo = 0, hi = 0, half = 0, deep = 0
    for (let f = born; f <= end; f += 6) {
      const b = finishBeamAt(f)
      if (!b) continue
      const o = (b.x + Math.cos(b.aim) * d - px0) * -uy + (b.y + Math.sin(b.aim) * d - py0) * ux
      lo = Math.min(lo, o); hi = Math.max(hi, o); half = Math.max(half, b.half); deep = Math.max(deep, b.under)
    }
    const mid = (lo + hi) / 2
    const px = px0 - uy * mid, py = py0 + ux * mid
    if (px < -40 || px > PAGE.w + 40 || py < -40 || py > PAGE.h + 40) break
    // Arena frame: y up. Along the beam (tx, ty), across it (nx, ny).
    const r: Rut = { d, x: lx(px), y: ly(py), tx: ux, ty: -uy, nx: uy, ny: ux, half: half + (hi - lo) / 2, deep: deep * FURROW.dig, born, k: 1, open: 1, beam: half + (hi - lo) / 2 }
    if (d < from) { scorched.push(r); continue }
    const smooth = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u) }
    const shallow = Math.min(1, FURROW.trough / Math.max(1, r.deep))
    // Its width here: a wedge before the button, growing to the beam's own width past it.
    const into = d - from
    r.half *= d < hit ? span(FURROW.wedge, ease(into / Math.max(1, hit - from))) : span([FURROW.wedge[1], 1], smooth((d - hit - FURROW.low) / (FURROW.widen - FURROW.low)))
    // px outside the button's outline and its keep, for the whole width of the step.
    let off = Infinity
    for (const u of [-1, 0, 1]) off = Math.min(off, offButton(px + r.nx * r.half * FURROW.shoulder * u, py - r.ny * r.half * FURROW.shoulder * u) - FURROW.box)
    // Inside the button's keep: flat, not cut.
    if (off <= 0) { r.k = 0; under.push(r); continue }
    if (d < hit) {
      // Before the button, where he walks and kneels: the shallow trough. It opens fast in front of the hands and closes toward the button.
      r.k = shallow * smooth(into / FURROW.rise) * smooth(off / FURROW.close)
      r.open = Math.sqrt(Math.min(1, into / FURROW.rise))
    } else {
      // Past the button: the trough's depth where it begins, full depth `ramp` px on, and full to the far wall.
      const on = d - (far ??= d)
      r.k = (shallow + (1 - shallow) * smooth(on / FURROW.ramp)) * smooth(off / FURROW.close)
      r.open = 1
    }
    ruts.push(r)
  }
}
// Do two steps of the furrow follow each other without a gap? (The button's round lies between its two stretches.)
export const joined = (a: Rut, b: Rut): boolean => Math.abs(b.d - a.d) < FURROW.step * 1.5
// The stretch past the button's round: there the cut is deep, and there its bursts, smoke, slag and glass are (none where the arrow walks).
// The stretch before it, from the arrow's hands to the round: the one the film's low lens sees.
export const furrowNear = (): readonly Rut[] => { const line = furrow(), far = furrowFar(); return far.length < line.length ? line.slice(0, line.length - far.length) : [] }
// Of that stretch, the part in front of the hands, outside the arena's kept round of the button: what is thrown from the trough is thrown from there.
export const furrowHands = (): readonly Rut[] => furrowNear().filter((s) => Math.hypot(s.x + PAGE.w / 2 - KEEP.button.x, PAGE.h / 2 - s.y - KEEP.button.y) > KEEP.clear + 16)
export const furrowFar = (): readonly Rut[] => { const line = furrow(); let i = 1; while (i < line.length && joined(line[i - 1]!, line[i]!)) i++; return i < line.length ? line.slice(i) : line }
// The furrow's steps, from the beam's root through the button to the edge of the page; and the steps before it, under the beam where it has not come down to the floor yet: scorched and not cut.
export const furrow = (): readonly Rut[] => { if (!ruts) lay(); return ruts! }
export const furrowScorch = (): readonly Rut[] => { if (!scorched) lay(); return scorched! }
// The steps of the channel inside the button's keep, between the two stretches of the cut: no depth (k 0), drawn flat on the floor under the button.
export const furrowUnder = (): readonly Rut[] => { if (!ruts) lay(); return under }

// The film frame from which the blast has laid a crater flat (its middle x, y in the arena frame, its radius), Infinity if it does not: one that reaches into the round he kneels in, from the fire;
// one within `fill` px of the blast's line, `fillAfter` frames later. The same rule the holes' own drawing follows (stuff.ts, vFlat).
export function filledAt(x: number, y: number, r: number): number {
  if (Math.hypot(x + PAGE.w / 2 - KEEP.kneel.x, PAGE.h / 2 - y - KEEP.kneel.y) <= KEEP.clear + r) return CUE.FIRE
  const line = furrow()
  if (!line.length) return Infinity
  const a = line[0]!, b = line[line.length - 1]!, vx = b.x - a.x, vy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / Math.max(1, vx * vx + vy * vy)))
  return Math.hypot(x - a.x - vx * t, y - a.y - vy * t) <= FURROW.fill ? CUE.FIRE + FURROW.fillAfter : Infinity
}
// The line the arrow walks after the blast: from its stand to the button. Nothing thrown rests on it.
function onLane(px: number, py: number, half: number): boolean {
  const b = finishBeamAt(CUE.FIRE + 12)
  if (!b) return false
  const a = finishPlace(), bx = b.x + Math.cos(b.aim) * b.hit, by = b.y + Math.sin(b.aim) * b.hit
  const vx = bx - a.x, vy = by - a.y, t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy)))
  return Math.hypot(px - a.x - vx * t, py - a.y - vy * t) < FURROW.lane + half
}
// The frame the beam's head passes over a place (arena frame), if the place lies in its way; else Infinity. What of the older wreck lies there is gone from that frame.
export function sweptAt(x: number, y: number): number {
  let best: Rut | null = null, least = Infinity
  for (const s of [...furrowScorch(), ...furrow()]) { const a = Math.abs((x - s.x) * s.tx + (y - s.y) * s.ty); if (a < least) { least = a; best = s } }
  if (!best || least > FURROW.step) return Infinity
  return Math.abs((x - best.x) * best.nx + (y - best.y) * best.ny) < best.half * FURROW.sweep ? best.born : Infinity
}
// How far under the floor the cut's bed lies at a place of the page (px; 0 beside the cut), and the film frame from which: for whoever walks through it (the arrow, on its way to the button).
// frame: the film frame asked for; the bed deepens from `first` of its depth as the head passes to its full depth as the beam goes out. Without one, the full depth.
export function furrowDepthAt(px: number, py: number, frame = Infinity): { deep: number; from: number } {
  const x = px - PAGE.w / 2, y = PAGE.h / 2 - py
  let best: Rut | null = null, least = Infinity
  for (const s of furrow()) { const a = Math.abs((x - s.x) * s.tx + (y - s.y) * s.ty); if (a < least) { least = a; best = s } }
  if (!best || least > FURROW.step) return { deep: 0, from: Infinity }
  // Across the cut: the bed between the walls' feet, the wall with its break, the lip.
  const u = Math.abs((x - best.x) * best.nx + (y - best.y) * best.ny) / Math.max(1e-6, best.half * best.open)
  const at = [0, FURROW.foot, FURROW.mid, FURROW.shoulder], drop = [1, 0.93, 0.55, 0]
  if (u >= FURROW.shoulder) return { deep: 0, from: Infinity }
  let i = 0
  while (i < 2 && u > at[i + 1]!) i++
  const k = (u - at[i]!) / (at[i + 1]! - at[i]!)
  const grown = frame < best.born ? 0 : FURROW.first + (1 - FURROW.first) * ease((frame - best.born) / Math.max(1, beamEnd() - best.born))
  return { deep: best.deep * best.k * (drop[i]! + (drop[i + 1]! - drop[i]!) * k) * grown, from: best.born }
}
// The film frame from which an older loose piece at (x, y) (arena frame) is gone, blown off by the blast, or Infinity if it stays. `seed`: 0 to 1, its own.
export function thinnedAt(x: number, y: number, seed: number): number {
  const b = finishBeamAt(CUE.FIRE + 12)
  if (!b) return Infinity
  const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
  const long = b.hit + FURROW.thin.past, ux = Math.cos(b.aim), uy = Math.sin(b.aim)
  const t = Math.max(0, Math.min(long, (px - b.x) * ux + (py - b.y) * uy))
  const d = Math.hypot(px - b.x - ux * t, py - b.y - uy * t)
  if (d >= FURROW.thin.reach || seed >= FURROW.thin.share * (1 - (d / FURROW.thin.reach) ** 2)) return Infinity
  return CUE.FIRE + 4 + Math.round(t / 30 + d / 25)
}
// The button's ground (the Builder, 12:02 PM MT: nothing may lie on the button or on its word from DOWN to the press, whoever owns it).
// The film frame from which a thing of this half size resting at (x, y) (arena frame) is gone: the boss's fall, if it lies within the arena's kept round of the button or on the arrow's way to it; else Infinity.
export function clearedAt(x: number, y: number, half: number): number {
  const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
  if (Math.hypot(px - KEEP.button.x, py - KEEP.button.y) < KEEP.clear + half) return CUE.FALL
  // (The Builder, 5:46 AM MT, December 2: with the fight's film-only length on, the three places kept for the walk as well (walk.ts): what a longer fight leaves lying on his
  // path, by the button's box or by the letters is gone with the boss's fall, like what lies in the button's round. With the length off nothing is asked of them here.)
  if (played() && walkKeptOff(px, py) < half) return CUE.FALL
  return onLane(px, py, half) ? CUE.FALL : Infinity
}
// The ground he walks and kneels on (the Builder, 2:56 and 3:08 PM MT; the boss helper for the fall's crater: no standing rim, no hollow inside the arena's clear round of the kneel spot from the fire on).
// The film frame from which an older thing of this half size resting at (x, y) (arena frame) is gone: the fire, if it reaches into that round; else Infinity.
export function kneltAt(x: number, y: number, half: number, born: number): number {
  return born < CUE.FIRE && Math.hypot(x + PAGE.w / 2 - KEEP.kneel.x, PAGE.h / 2 - y - KEEP.kneel.y) < KEEP.clear + half ? CUE.FIRE : Infinity
}
// May a thing of this half size rest at this place of the page from `born` on?
export function furrowFree(px: number, py: number, born: number, half: number): boolean {
  if (px < half + 6 || px > PAGE.w - half - 6 || py < half + 6 || py > PAGE.h - half - 6) return false
  if (slabOf(px, py) < 0) return false
  if (nearArrow(px, py, born, half) || byFinish(px, py, half) || onLane(px, py, half)) return false
  return nearKeep(px, py).d >= KEEP.clear + half
}

// Does a thing of this half size at (px, py) stand where the home view sees the walking arrow's body: north of the walk's line and within `rim.head` px of it?
export function behindWalk(px: number, py: number, half: number): boolean {
  const w = walkLine()
  const vx = w.to.x - w.from.x, vy = w.to.y - w.from.y
  const t = Math.max(0, Math.min(1, ((px - w.from.x) * vx + (py - w.from.y) * vy) / Math.max(vx * vx + vy * vy, 1e-9)))
  return py < w.from.y + vy * t && offWalk(px, py) - half < FURROW.rim.head
}
// May a fixed rim slab of this half size and height stand at this place of the page from `born` on, where the beam's head passes at `passes`?
// (The Builder, 2:17 PM MT: the fallen button has one size, SIZE.button; the arena helper's rule measures from that box.)
// (Not the kept ground's rule: the Builder opened it for the lips of the cut, and the arena helper holds that as lipMayStand: the height, the button's outline, the flat gap round the walk, which the acting helper measured at 2:08 PM MT as one straight line from the feet to the kneeling place.)
export function rimFree(px: number, py: number, born: number, half: number, high: number, passes = born): boolean {
  if (px < half + 6 || px > PAGE.w - half - 6 || py < half + 6 || py > PAGE.h - half - 6 || slabOf(px, py) < 0) return false
  if (nearArrow(px, py, born, half) || byFinish(px, py, half)) return false
  return lipMayStand({ x: px, y: py, half, high, born }, passes)
}

// How far out the lip lies at step n on one side, as a share of the shoulder: a point where the cut begins and where it meets the button's round, wandering between.
// The film frame the tearing front passes a step of the cut: the frame the head passes it before the button and where the cut opens past it; later along the far stretch, by the front's own speed.
export function tornAt(s: Rut): number {
  const far = furrowFar()
  if (!far.length || s.d <= far[0]!.d) return s.born
  return Math.max(s.born, Math.round(far[0]!.born + (s.d - far[0]!.d) / FURROW.front.speed))
}
// How far along the beam (px from the hands) the tearing front stands at a film frame.
export function frontAt(frame: number): number {
  const far = furrowFar()
  if (!far.length || frame <= far[0]!.born) return Infinity
  return far[0]!.d + (frame - far[0]!.born) * FURROW.front.speed
}
export const lipOf = (s: Rut | undefined, n: number, side: number): number => (s?.open ?? 0) * (1 + FURROW.wob * Math.sin(n * 0.83 + side * 1.7) * Math.sin(n * 0.29 + side) + 0.3 * FURROW.wob * Math.sin(n * 1.27 + side * 3))
export const lipAt = (n: number, side: number): number => lipOf(furrow()[n], n, side)
// The molten shoulder (FURROW.hot). How hot it is at a film frame, 0 to 1: nothing before the fire, as strong as the beam while it burns, out over `out2` frames after its last frame.
export function hotAt(frame: number): number {
  if (frame < CUE.FIRE) return 0
  const b = finishBeamAt(Math.floor(frame)), end = beamEnd()
  return frame <= end ? b?.strength ?? 0 : Math.max(0, Math.min(b?.strength ?? 1, 1 - (frame - end) / FURROW.hot.out2))
}
// One place of the shoulder: the step of the channel it lies at and which side (-1 or 1); px from the beam's line of its inner edge (under the light), of the outer edge of the narrow bank and of the wide one;
// the film frame it opens (the tearing front) and the frame it begins to widen (the second front).
export interface Hot { s: Rut; side: number; inner: number; narrow: number; wide: number; from: number; widens: number }
// `shape`: how wide the scorched band that stays is at a step, 0 to 1 (1 at the button), by the px from the button's middle along the channel.
export function furrowHot(shape: (along: number) => number): Hot[] {
  const H = FURROW.hot, out: Hot[] = []
  const line = furrow(), underAll = furrowUnder(), nearN = furrowNear().length
  const all = [...line.map((s, n) => ({ s, n })), ...underAll.map((s, j) => ({ s, n: nearN + j }))].sort((a, b) => a.s.d - b.s.d)
  if (!all.length || !underAll.length) return out
  const d0 = all[0]!.s.d, buttonD = (underAll[0]!.d + underAll[underAll.length - 1]!.d) / 2
  for (const side of [-1, 1]) for (const { s, n } of all) {
    if (s.d < d0 + H.from) continue
    const nose = Math.min(1, (s.d - d0 - H.from) / H.nose), wander = 0.5 + 0.5 * Math.sin(n * 0.61 + side * 1.3) * Math.sin(n * 0.23 + side * 0.7), jag = H.jag * (h(n * 2 + (side > 0 ? 1 : 0), 560) - 0.5)
    const inner = Math.max(s.beam * H.under, s.half * FURROW.shoulder * lipOf(s, n, side) + 2)
    const narrow = Math.max(inner + 6, s.beam + (span(H.out, wander) + jag) * nose * nose)
    let wide = Math.max(narrow, s.beam + (span(H.wide, 1 - wander) + 2 * jag) * nose * nose * (H.far + (1 - H.far) * shape(s.d - buttonD)))
    // (Never onto the words Click to submit: it stops `words` px short of their box.)
    while (wide > narrow && offWords(s.x + side * s.nx * wide + PAGE.w / 2, PAGE.h / 2 - (s.y + side * s.ny * wide)) < H.words) wide = Math.max(narrow, wide - 4)
    out.push({ s, side, inner, narrow, wide, from: tornAt(s), widens: Math.max(tornAt(s), H.second.at + Math.round((s.d - d0) / H.second.speed)) })
  }
  return out
}
// The plates peeled up along both lips: each hinged on the floor outside the lip, its raised edge over the lip.
export function furrowPlates(): Wedge[] {
  const P = FURROW.plate, out: Wedge[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(P.every / FURROW.step))
  line.forEach((s, i) => {
    for (const side of [-1, 1]) {
      // (In front of the hands a plate at every step, from where the lips are half open: a jagged rim.)
      const close = s.d < line[line.length - 1]!.d && (i < furrowNear().length || s.d < furrowFar()[0]!.d + FURROW.low)
      if (!close && (i + (side > 0 ? each >> 1 : 0)) % each !== 0) continue
      const id = i * 2 + (side > 0 ? 1 : 0)
      if (h(id, 1) < 0.06 || s.open < (close ? 0.6 : 0.85)) continue
      // A plate between the finish's low lens and the arrow, or reaching into the finish's ground, stands no higher than the finish allows: first the tall plate is tried, then a low one.
      const lipX = s.x + side * s.nx * s.half * FURROW.shoulder + PAGE.w / 2, lipY = PAGE.h / 2 - (s.y + side * s.ny * s.half * FURROW.shoulder)
      const ox = side * s.nx, oy = side * s.ny
      const lip = s.half * FURROW.shoulder * lipAt(i, side) + P.gap
      const wide = span(P.wide, h(id, 4)) * (close ? 0.6 : 1), thick = span(P.thick, h(id, 5))
      if (close) {
        // The rim in front of the hands: fixed slabs on both lips, no higher than the Builder allows and under every line of sight to the arrow's feet.
        const R = FURROW.rim
        // (Tried on the lip first, then a little back from it: the heaved floor beside the cut.)
        place: for (const back of R.back) for (const part of [1, 0.75, 0.5, 0.3]) {
          const tip = span(R.tip, h(id, 2)), high = span(R.high, h(id, 3)) * part * Math.min(1, s.open * s.open + 0.2)
          const long = Math.max(14, high / Math.sin(tip)), far = lip + back + long * Math.cos(tip), across = span(R.wide, h(id, 4)) * part
          const x = s.x + ox * far + s.tx * 8 * (h(id, 6) - 0.5), y = s.y + oy * far + s.ty * 8 * (h(id, 6) - 0.5)
          // Its middle, between the hinge and the raised edge.
          const mx = x - ox * long * Math.cos(tip) / 2 + PAGE.w / 2, my = PAGE.h / 2 - (y - oy * long * Math.cos(tip) / 2), half = Math.max(long * Math.cos(tip), across) / 2
          if (!rimFree(mx, my, s.born + Math.round(span(P.late, h(id, 9))), half, long * Math.sin(tip), s.born)) continue
          if (high > finishSightOver(mx, my, half, s.born) - R.under) continue
          out.push({ hole: -1, x, y, out: Math.atan2(oy, ox), long, wide: across, thick, tip, turn: 0.5 * (h(id, 7) - 0.5), shade: 0.7 + 0.3 * h(id, 8), slab: slabOf(mx, my), from: s.born + Math.round(span(P.late, h(id, 9))), life: [s.born, (beamEnd() - s.born) / 60 + FURROW.lipCool, 0, FURROW.lipKept], seed: 900 + id,
            // (The Builder, 5:51 PM MT: every slab of the lips off the arrow's walk from 10070 to the press, standing or lying.) Behind his walk a lip slab is taken by the beam's last burst.
            ...(behindWalk(mx, my, half) ? { gone: BREAKS[BREAKS.length - 1]! + Math.round(6 * h(id, 11)) } : {}) })
          break place
        }
        continue
      }
      for (const low of inFinishSight(lipX, lipY, 40, s.born) ? [true] : [false, true]) {
        const tip = low ? 0.2 + 0.15 * h(id, 2) : span(P.tip, h(id, 2)), high = low ? FINISH.high * (0.5 + 0.45 * h(id, 3)) : span(P.high, h(id, 3)) * Math.min(1, s.open * s.open * (0.3 + 0.7 * Math.max(s.k, close ? 0.7 : 0)))
        const long = Math.max(24, high / Math.sin(tip))
        const far = lip + long * Math.cos(tip)
        const x = s.x + ox * far + s.tx * 10 * (h(id, 6) - 0.5), y = s.y + oy * far + s.ty * 10 * (h(id, 6) - 0.5)
        const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
        if (!low && (byFinish(px, py, long) || inFinishSight(px, py, wide / 2, s.born))) continue
        // The raised edge must find free ground under the whole plate.
        if (!furrowFree(px, py, s.born, 8) || !furrowFree(s.x + ox * lip + PAGE.w / 2, PAGE.h / 2 - (s.y + oy * lip), s.born, 8)) break
        const slab = slabOf(px, py)
        // (The Builder: no slab in the box the boss's barrel lies in at the end. Nine places of its footprint, as turned.)
        const turn = 0.5 * (h(id, 7) - 0.5), flat = long * Math.cos(tip), c2 = Math.cos(Math.atan2(oy, ox) + turn), s2 = Math.sin(Math.atan2(oy, ox) + turn)
        let clear = true
        for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) if (offBarrel(x - ox * flat / 2 + c2 * flat * u - s2 * wide * v + PAGE.w / 2, PAGE.h / 2 - (y - oy * flat / 2 + s2 * flat * u + c2 * wide * v)) < 0) clear = false
        if (!clear) break
        out.push({ hole: -1, x, y, out: Math.atan2(oy, ox), long, wide, thick, tip, turn, shade: 0.7 + 0.3 * h(id, 8), slab, from: tornAt(s) + Math.round(span(P.late, h(id, 9))), life: [s.born, (beamEnd() - s.born) / 60 + FURROW.lipCool, 1, FURROW.lipKept], seed: 900 + id })
        break
      }
    }
  })
  return out
}

// The large lip slabs outside the beam's light (FURROW.lift).
// LIP_MARK: the fourth number of such a slab's life (the heat a piece keeps, which a cold piece does not use): by it the piece's shader knows a lip slab, whose broken underside and sides stay dark in the beam's light.
export const LIP_MARK = 0.5
// How far a place of the page lies from the box the boss's barrel lies in at the end (page px, y down: the barrel lies from about (1053, 475) to (1467, 325), as the film shows it at 10250).
export function offBarrel(px: number, py: number): number {
  const B = FURROW.lift.barrel, vx = Math.cos(B.yaw), vy = Math.sin(B.yaw), t = Math.max(-B.long, Math.min(B.long, (px - B.x) * vx + (py - B.y) * vy))
  return Math.hypot(px - B.x - vx * t, py - B.y - vy * t) - B.half
}
let lifts: Wedge[] | null = null
// The first film frame at which a raised slab (hinged at (x, y) in the arena's frame, its raised edge `high` px over the floor on the side opposite `out`), from the frame it tips to the end of
// the beam's light, stands on the button's box or the words' box as the finish's lens sees them, or within FURROW.face px of either. Infinity: never. (Looked at every third frame.)
const SKEW = 1.56
// (and a piece of the spray is drawn out along its way: about this many px for each frame of its `streak`)
const STREAK = 8
export function slabCoversFrom(x: number, y: number, out: number, turn: number, flat: number, wide: number, high: number, from: number): number {
  const ox = Math.cos(out), oy = Math.sin(out), c2 = Math.cos(out + turn), s2 = Math.sin(out + turn)
  for (let f = Math.max(from, CUE.ARMS); f <= CUE.GONE + 24; f += 3) for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
    // (SKEW: a plate's own ragged outline in its shader reaches at most this many times its half size from its middle.)
    const px = x - ox * flat / 2 + (c2 * flat * u - s2 * wide * v) * SKEW + PAGE.w / 2, py = PAGE.h / 2 - (y - oy * flat / 2 + (s2 * flat * u + c2 * wide * v) * SKEW)
    if (coversFace(px, py, high * (0.5 - u), 0, f, FURROW.face)) return f
  }
  return Infinity
}
// The same for a stone of the older wreck that lies at rest at (x, y) in the arena's frame, `size` px across: the first film frame at which a lens of the finish sees it on or by them.
export function stoneCoversFrom(x: number, y: number, size: number, from: number): number {
  for (let f = Math.max(from, CUE.ARMS); f <= CUE.GONE + 24; f += 3) if (coversFace(x + PAGE.w / 2, PAGE.h / 2 - y, size * 0.3, size / 2, f, FURROW.face)) return f
  return Infinity
}
const slabCovers = (x: number, y: number, out: number, turn: number, flat: number, wide: number, high: number, from: number): boolean => slabCoversFrom(x, y, out, turn, flat, wide, high, from) < Infinity
// (The Builder, 6:57 AM MT, December 2, on the walk frames: "The level-sided grey block in the lower right corner ... dead straight left side ... a piece of ground may change
// there, but a straight-sided block reads as a stand-in." The sheet critic, 7:10 AM MT: "a slab has a lit lip and a broken edge, not a dead straight side." MEASURED by the boss
// helper: row 3 of furrowLifts, 133 by 151 px.) A slab of this row that the walk's picture sees, `seen` its field in page px, is drawn as a broken piece of the floor: the same
// place, size, tilt and frames, a ragged outline of fifteen corners inside its old one, broken sides, a worn lit rim (low.ts lowGeometry), in the room's light. It was a level
// box before; the rest of the row, which only the finish's lenses see, stays as it was.
export const LIFT_WALK = { seen: [291, 266, 1266, 814] } as const
export function furrowLifts(): readonly Wedge[] {
  if (lifts) return lifts
  const L = FURROW.lift, out: Wedge[] = []
  lifts = out
  // Every step of the channel from a little before the button to the far wall, in order.
  const underAll = furrowUnder()
  if (!underAll.length || !furrowFar().length) return out
  const buttonD = (underAll[0]!.d + underAll[underAll.length - 1]!.d) / 2
  const all = [...furrow(), ...underAll].filter((s) => s.d >= buttonD - L.before).sort((p, q) => p.d - q.d)
  if (!all.length) return out
  const d0 = all[0]!.d, d1 = all[all.length - 1]!.d
  const at = (d: number): Rut => all.reduce((best, s) => (Math.abs(s.d - d) < Math.abs(best.d - d) ? s : best), all[0]!)
  const first: { side: number; d: number; wide: number; reach: number }[] = []
  for (const row of [0, 1]) for (const side of [-1, 1]) {
    let d = d0 + 40 * h(side + 3, 70 + row), n = 0
    const end = row ? buttonD + L.outer.reach : d1
    while (d < end) {
      const id = 5000 + row * 2000 + (side > 0 ? 1000 : 0) + n++
      const wide = span(L.wide, h(id, 71)), long0 = span(L.long, h(id, 72))
      const s = at(d + wide / 2), mid = d + wide / 2
      d += wide * 0.92 + span(L.gap, h(id, 73) ** 2)
      if (h(id, 74) < L.miss) continue
      // (The second row stands clear behind the first.)
      const edge0 = Math.max(span(row ? L.outer.edge : L.edge, h(id, 76)), ...(row ? first.filter((p) => p.side === side && Math.abs(p.d - mid) < (p.wide + wide) / 2 + 8).map((p) => p.reach + L.outer.behind) : []))
      // (Where the cut itself is as wide as this, its own peeled plates stand: none of these.)
      if (s.d >= furrowFar()[0]!.d && s.half * FURROW.shoulder * 1.2 + 10 > edge0) continue
      const ox = side * s.nx, oy = side * s.ny, slip = 14 * (h(id, 77) - 0.5)
      // (No even row: each is turned a little about its own middle, up to `turn` / 2 either way, and stands that much farther out, so that no corner of it comes nearer the beam.)
      const turn = L.turn * (h(id, 80) - 0.5), c2 = Math.cos(Math.atan2(oy, ox) + turn), s2 = Math.sin(Math.atan2(oy, ox) + turn)
      // (Before the button none tips while a lens stands behind the arrow: there they are torn up at the breaks too.)
      const from = row || s.d < buttonD - L.hands ? BREAKS[2 + Math.max(0, Math.min(2, Math.floor((3 * (s.d - buttonD + L.before)) / (L.outer.reach + L.before))))]! + Math.round(L.outer.late * h(id, 78)) : s.born + Math.round(L.late * h(id, 78))
      // (Tried at its own tilt first, then lower: on the lip toward the finish's low lens, and under any line of sight to the arrow, it stands no higher than may be.)
      // (and where the button, the walk, the words or the barrel is in its way, a little farther out)
      fit: for (const cut of [1, 0.72]) place: for (const back of L.back) for (const part of [1, 0.7, 0.45]) {
        const long = long0 * cut
        // (On the lip away from the lens, outside the button's kept ground, they stand steeper: there the low side lens sees their dark undersides against the beam.)
        let tip = span(side * s.ny > 0 || s.d < buttonD + L.steepFrom ? L.tip : L.farTip, h(id, 75)) * part
        // (side * ny > 0: the lip north of the beam, where the finish's low lens stands.)
        if (side * s.ny > 0) tip = Math.min(tip, Math.asin(Math.min(1, L.nearHigh / long)))
        const flat = long * Math.cos(tip), high = long * Math.sin(tip)
        const edge = edge0 + back + (wide / 2) * Math.abs(Math.sin(turn)) + (flat / 2) * (1 - Math.cos(turn))
        const x = s.x + ox * (edge + flat) + s.tx * slip, y = s.y + oy * (edge + flat) + s.ty * slip
        const mx = x - ox * flat / 2 + PAGE.w / 2, my = PAGE.h / 2 - (y - oy * flat / 2), half = Math.hypot(flat, wide) / 2
        if (high < L.least) break fit
        if (slabOf(mx, my) < 0) continue place
        // Its whole footprint, turned: nine places from the raised edge to the hinge. Over each the lowest line of sight from the finish's low lens to the arrow's feet.
        let free = true, sight = Infinity
        for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
          const px = x - ox * flat / 2 + c2 * flat * u - s2 * wide * v + PAGE.w / 2, py = PAGE.h / 2 - (y - oy * flat / 2 + s2 * flat * u + c2 * wide * v)
          if (px < L.spare || px > PAGE.w - L.spare || py < L.spare || py > PAGE.h - L.spare) free = false
          if (offButton(px, py) < L.button + L.spare || offWalk(px, py) < LIP.walk / 2 + L.spare || offWords(px, py) < L.words + L.spare || offBarrel(px, py) < L.spare || byFinish(px, py, L.spare)) free = false
          sight = Math.min(sight, finishSightOver(px, py, L.spare, from))
        }
        if (!free) continue place
        // (The sheet critic, sheet 53: no lip slab on or by the words or the button as any lens of the finish sees them. Tried lower, then farther back.)
        if (slabCovers(x, y, Math.atan2(oy, ox), turn, flat, wide, high, from)) continue place
        // (The Builder, 1:28 PM MT: inside the kept ground of the button a slab of the lips stands no higher than the arena helper's LIP.high.)
        if (high > sight - FURROW.rim.under || (nearKeep(mx, my).d < KEEP.clear + half && high > LIP.high)) continue
        // (The Builder, 5:41 PM MT: nothing lies across the walking arrow.) North of his walk a slab is taken by the beam's last burst, as the rim's slabs are.
        const gone = behindWalk(mx, my, half) ? BREAKS[BREAKS.length - 1]! + Math.round(6 * h(id, 82)) : undefined
        if (gone !== undefined && from > gone - L.shown) break fit
        if (!row) first.push({ side, d: mid, wide, reach: edge + flat + (wide / 2) * Math.abs(Math.sin(turn)) })
        // (broken: LIFT_WALK)
        const broken = gone === undefined && mx + half > LIFT_WALK.seen[0] && mx - half < LIFT_WALK.seen[2] && my + half > LIFT_WALK.seen[1] && my - half < LIFT_WALK.seen[3]
        out.push({ hole: -1, x, y, out: Math.atan2(oy, ox), long, wide, thick: span(L.thick, h(id, 79)), tip, turn, shade: 0.72 + 0.28 * h(id, 81), slab: slabOf(mx, my), from, life: [from, 2, 0, LIP_MARK], seed: id, lip: true, ...(gone !== undefined ? { gone } : {}), ...(broken ? { broken } : {}) })
        break fit
      }
    }
  }
  return out
}

// Does a piece thrown from one place to another (arena frame) fly or come to rest between the finish's low lens and the arrow? (A piece lying lower than the finish's `high` does not stand.)
function sighted(x0: number, y0: number, x: number, y: number, born: number, air: number, size: number, flat: number): boolean {
  const land = born + Math.ceil(air * 60)
  for (let k = 0; k <= 1.0001; k += 0.125) if (inFinishSight(x0 + (x - x0) * k + PAGE.w / 2, PAGE.h / 2 - (y0 + (y - y0) * k), size / 2, born, land)) return true
  return size * Math.max(flat, 0.5) > FINISH.high && inFinishSight(x + PAGE.w / 2, PAGE.h / 2 - y, size / 2, land)
}
// forward: px the piece is thrown on along the beam beside its way out (the Builder, 12:38 PM MT: forward along the beam and to the side away from the lens).
// The side of the cut away from the finish's low lens while it looks (-1 or 1), or 0 when no low lens looks at that frame.
// (Only where the lens sees it: from the hands to `bow.reach` px past the button's round. Farther on the cut throws to both sides.)
function awayAt(s: Rut, frame: number): number {
  const lens = lowLensAt(frame)
  if (!lens || s.d > furrowFar()[0]!.d + FURROW.bow.reach) return 0
  return (lens.x - PAGE.w / 2 - s.x) * s.nx + (PAGE.h / 2 - lens.y - s.y) * s.ny > 0 ? -1 : 1
}
// (The Builder, 4:44 PM MT: you keep your own rubble off the width of the cut on both sides of the button.) Does a piece of this half size at rest reach onto the cut's own width, anywhere along it, the button's place included?
export function onCut(x: number, y: number, half: number): boolean {
  for (const s of [...furrow(), ...furrowUnder()]) if (Math.hypot(x - s.x, y - s.y) < s.half + half) return true
  return false
}
// (The sheet critic on sheets 52 and 53.) Does a thrown piece, on any frame of its flight, come between the finish's lens and the button, the words, his hands, the ball of light or the arrow,
// or within FURROW.face px of the button's box or the words' box as that lens sees them? And at rest, while the beam burns and the lens climbs: on or by those two boxes?
export function crossesFinish(l: Lump): boolean {
  // (wide: a plate's ragged outline reaches farther than its half size, SKEW; every piece is measured as a plate.)
  const land = l.born + Math.ceil(l.air * 60) + 1, half = l.size / 2, wide = half * SKEW + (l.streak ? STREAK * l.streak : 0)
  for (let f = l.born; f <= land; f++) {
    const p = lumpAt(l, (f - l.born) / 60), px = p.x + PAGE.w / 2, py = PAGE.h / 2 - p.y
    if (hidesFinish(px, py, p.z, half, f) || coversFace(px, py, p.z, wide, f, FURROW.face)) return true
  }
  if (l.gone !== undefined) return false
  const r = lumpAt(l, l.air)
  for (let f = land + 1; f <= CUE.GONE + 24; f += 2) if (coversFace(r.x + PAGE.w / 2, PAGE.h / 2 - r.y, r.z, wide, f, FURROW.face)) return true
  return false
}
// (The sheet critic on sheet 55: the stones seen leaving with the blast, none switched off in place.) The way an older stone or plate goes from where it lay when a blast at (cx, cy) (arena
// frame) takes it at film frame `at`: outward from the blast, tumbling, to a place where what is left of it may lie for good (it breaks where it lands: FURROW.rest): free ground, off the cut, the barrel, the words and the button, and where no
// lens of the finish sees it on or by the words or the button; not across a seam of the floor (what is left of it lies whole on one slab), and not on another piece (`taken`, the caller's:
// whether something lies within r px of a place). The first such place of those tried; null when there is none.
export function stoneFlight(l: Lump, at: number, seed: number, cx: number, cy: number, taken?: (x: number, y: number, r: number) => boolean, carry?: Carry): Lump | null {
  const d = Math.hypot(l.x - cx, l.y - cy), a0 = d > 0.5 ? Math.atan2(l.y - cy, l.x - cx) : 6.283 * h(seed, 39)
  for (let k = 0; k < 28; k++) {
    const ring = Math.floor(k / 7), turn = (k % 7 === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil((k % 7) / 2) * 0.3) + 0.2 * (h(seed, 40 + k) - 0.5)
    const far = FURROW.blown.far[0] + (FURROW.blown.far[1] - FURROW.blown.far[0]) * h(seed, 50) + FURROW.blown.more * ring
    const x = l.x + Math.cos(a0 + turn) * far, y = l.y + Math.sin(a0 + turn) * far, px = x + PAGE.w / 2, py = PAGE.h / 2 - y, half = l.size / 2
    if (!furrowFree(px, py, at, half) || onCut(x, y, half) || offBarrel(px, py) < half || offWords(px, py) < FURROW.blown.words + half || offButton(px, py) < FURROW.blown.button + half) continue
    if (stoneCoversFrom(x, y, l.size * SKEW, CUE.ARMS) < Infinity) continue
    const rest = Math.min(l.size, FURROW.rest) / 2 + FURROW.blown.seam, on = slabOf(px, py)
    if ([0, 1, 2, 3, 4, 5, 6, 7].some((q) => slabOf(px + Math.cos(q * 0.7854) * rest, py + Math.sin(q * 0.7854) * rest) !== on) || taken?.(x, y, rest - FURROW.blown.seam)) continue
    // (slab0: the slab it lay on. It leaves that slab where the floor has carried it, see carry.ts.)
    // (quick: where the arrow is in its way at its own pace, it goes there faster and lower, or slower and higher over him; never lower than the least height, never longer than three quarters of a second.)
    for (const quick of FURROW.blown.quick) {
      const to: Lump = { ...l, hole: -1, born: at, x0: l.x, y0: l.y, x, y, air: Math.min(0.75, (FURROW.blown.air[0] + (FURROW.blown.air[1] - FURROW.blown.air[0]) * h(seed, 51) + 0.0008 * far) * quick), high: Math.max(FURROW.blown.high[0], (FURROW.blown.high[0] + (FURROW.blown.high[1] - FURROW.blown.high[0]) * h(seed, 52)) * quick), spin: 5 + 9 * h(seed, 31), slab: slabOf(px, py), slab0: slabOf(l.x + PAGE.w / 2, PAGE.h / 2 - l.y), gone: undefined, breaks: true }
      if (wayClear(to, carry)) return to
    }
  }
  return null
}
// Where the slabs have carried a thrown piece on its way at a film frame (carry.ts); without it the floor is taken as at rest.
export type Carry = (l: Lump, f: number) => { x: number; y: number; z: number } | null
// Does a thrown piece stay FURROW.blown.arrow px or more (and its own half) from the arrow, in space where he flies, on every frame it is in the air?
export function wayClear(to: Lump, carry?: Carry): boolean {
  for (let f = Math.ceil(to.born); f <= to.born + to.air * 60 + 1; f++) {
    // (arrowsAt: with the fight's film-only length on he may be in many places while one frame of the file stands on the screen.)
    const p = carry?.(to, f) ?? lumpAt(to, (f - to.born) / 60)
    for (const him of arrowsAt(f)) if (Math.hypot(p.x - lx(him.x), p.y - ly(him.y), p.z - (him.z ?? 0)) < FURROW.blown.arrow + to.size / 2) return false
  }
  return true
}
function thrown(seed: number, from: { x: number; y: number }, s: Rut, side: number, born: number, size: number, far: number, high: number, air: number, flat: number, pale: number, swap = true, forward = 0): Lump | null {
  // While the low lens looks, everything is thrown to the side away from it: nothing flies between the lens and the beam.
  const away = awayAt(s, born) || awayAt(s, born + Math.ceil(air * 60))
  if (away) {
    // (A piece that would have left the lip toward the lens leaves the other lip instead.)
    const off = (from.x - s.x) * s.nx + (from.y - s.y) * s.ny
    if (off * away < 0) from = { x: from.x - 2 * off * s.nx, y: from.y - 2 * off * s.ny }
    side = away
    swap = false
  }
  for (let k = 0; k < 6; k++) {
    const along = (h(seed, 20 + k) - 0.3) * 120 + forward * (0.4 + 0.6 * h(seed, 26 + k))
    const x = s.x + side * s.nx * (s.half + far * (1 + 0.3 * k)) + s.tx * along, y = s.y + side * s.ny * (s.half + far * (1 + 0.3 * k)) + s.ty * along
    const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
    // (The Builder: thrown slabs keep off the box the boss's barrel lies in at the end.)
    if (!furrowFree(px, py, born, size / 2) || onCut(x, y, Math.min(size, FURROW.rest) / 2) || offBarrel(px, py) < size / 2 || sighted(from.x, from.y, x, y, born, air, size, flat)) { if (swap) side = -side; continue }
    const l: Lump = { hole: -1, born, x0: from.x, y0: from.y, x, y, size, flat, air, high, spin: 3 + 9 * h(seed, 31), turn: 6.283 * h(seed, 32), pale, slab: slabOf(px, py) }
    if (crossesFinish(l)) { if (swap) side = -side; continue }
    return l
  }
  return null
}

// The bow wave: plates in front of the hands lift and fly out to both sides, each as the head reaches it.
export function furrowBow(): Lump[] {
  const B = FURROW.bow, out: Lump[] = []
  // (Nothing is thrown before the button: there the arrow stands, and the film's low lens looks at it. The bow wave breaks out where the cut opens past the button's round.)
  const far = furrowFar()
  const all = far.filter((s) => s.born <= far[0]!.born + B.frames && s.d < far[0]!.d + B.reach && s.open > 0.5)
  if (!all.length) return out
  for (let j = 0; j < B.count; j++) {
    const s = all[Math.min(all.length - 1, Math.floor((j / B.count) * all.length))]!
    const side = j % 2 ? 1 : -1
    const l = thrown(1000 + j, { x: s.x + side * s.nx * s.half * 0.6, y: s.y + side * s.ny * s.half * 0.6 }, s, side, Math.min(tornAt(s), far[0]!.born + B.frames), span(FURROW.wake.sizes[h(j, 40) < 0.45 ? 0 : h(j, 40) < 0.82 ? 1 : 2]!, h(j, 39)), span(B.out, h(j, 41)), span(B.high, h(j, 42)), span(B.airFar, h(j, 43)), 0.22 + 0.16 * h(j, 44), 0.55 + 0.45 * h(j, 45), true, B.forward * 0.7)
    if (l) out.push({ ...l, streak: B.streak, plate: true })
  }
  // (The Builder, 7:49 PM MT: ahead of the head two or three large slabs lift and are flung outward before the light reaches them, each a readable shape with a dark underside against the beam.)
  // `ahead`: one at each of these px past where the cut opens, on alternate lips, `lead` frames before the head is there (never before the fire).
  FURROW.herald.ahead.forEach((d, j) => {
    const H = FURROW.herald
    const s = far.find((r) => r.d >= far[0]!.d + d && r.open > 0.5)
    if (!s) return
    const side = j % 2 ? -1 : 1
    const l = thrown(1900 + j, { x: s.x + side * s.nx * s.half * 0.9, y: s.y + side * s.ny * s.half * 0.9 }, s, side, Math.max(CUE.FIRE, s.born - H.lead), span(H.size, h(j, 90)), span(H.out, h(j, 91)), span(H.high, h(j, 92)), span(H.air, h(j, 93)), 0.16 + 0.06 * h(j, 94), 0.7 + 0.3 * h(j, 95), true, B.forward * 0.5)
    if (l) out.push({ ...l, plate: true })
  })
  // In front of the hands, where the film's low lens looks: the floor bursts up as the beam leaves them, most of it to the side away from the lens and on along the beam.
  const near = furrowHands().filter((s) => s.open > 0.5)
  for (let j = 0; j < (near.length ? B.near : 0); j++) {
    const s = near[Math.min(near.length - 1, Math.floor((j / B.near) * near.length))]!
    const side = h(j, 46) < AWAY ? -1 : 1
    const l = thrown(1500 + j, { x: s.x + side * s.nx * s.half * 0.7, y: s.y + side * s.ny * s.half * 0.7 }, s, side, s.born + Math.round(3 * h(j, 47)), span(B.size, h(j, 48) ** 1.7) * 0.8, span(B.out, h(j, 49)) * 0.6, span(B.high, h(j, 50)), span(B.air, h(j, 51)), 0.22 + 0.16 * h(j, 52), 0.55 + 0.45 * h(j, 53), false, B.forward)
    if (l) out.push({ ...l, streak: B.streak, plate: true })
  }
  return out
}

// The wake: a slab thrown up and out from each lip as the head passes.
export function furrowWake(): Lump[] {
  const W = FURROW.wake, out: Lump[] = []
  furrow().forEach((s, i) => {
    for (const side of [-1, 1]) {
      for (let e = 0; e < W.each; e++) {
        const id = 5000 + i * 2 + (side > 0 ? 1 : 0) + e * 4000
        if (h(id, 90) < W.skip || s.open < 0.6) continue
        const lip = s.half * FURROW.shoulder * lipAt(i, side)
        // (The Builder, 5:16 PM MT: the largest nearest the cut.) Its size, 0 small to 2 large: the large come to rest by the lip, the small are thrown farthest.
        const cls = h(id, 92) < W.share[0] ? 0 : h(id, 92) < W.share[1] ? 1 : 2
        const l = thrown(id, { x: s.x + side * s.nx * lip, y: s.y + side * s.ny * lip }, s, side, tornAt(s) + Math.round(W.late * h(id, 91)), span(W.sizes[cls]!, h(id, 98)), s.half * (FURROW.shoulder - 1) + span(W.out, cls === 2 ? 0.28 * h(id, 93) : cls === 1 ? 0.22 + 0.4 * h(id, 93) : 0.5 + 0.5 * h(id, 93)), span(W.high, cls === 2 ? 0.3 * h(id, 94) : cls === 1 ? 0.25 + 0.4 * h(id, 94) : 0.55 + 0.45 * h(id, 94)), span(W.air, h(id, 95)), 0.2 + 0.12 * h(id, 96), 0.45 + 0.55 * h(id, 97), false)
        if (l) out.push({ ...l, streak: 1.6, plate: true })
      }
    }
  })
  return out
}

// The chunks thrown off while the beam burns, a few every few frames, from steps the head has passed.
export function furrowChunks(): Lump[] {
  const C = FURROW.chunk, out: Lump[] = []
  const line = furrow()
  if (!line.length) return out
  const end = beamEnd()
  let f = CUE.FIRE + FURROW.bow.frames, j = 0
  while (f <= end) {
    // (While the front runs, from the stretch just behind it: they belong to the wave. Once it has reached the far wall, from all along the cut.)
    const torn = furrowFar().filter((s) => tornAt(s) <= f && s.open > 0.6)
    const fresh = torn.filter((s) => tornAt(s) >= f - 16)
    const far = fresh.length ? fresh : torn
    // (The share `near` of them from the stretch in front of the hands, where the film's low lens looks: there to the side away from the lens and on along the beam.)
    const close = h(j, 59) < C.near ? furrowHands().filter((s) => s.born <= f && s.open > 0.6) : []
    const cut = close.length ? close : far
    for (let g = 0; g < (cut.length ? C.group : 0); g++) {
      // (A chunk that finds no place to rest by the narrow cut in front of the hands is thrown from the long stretch instead: no gap in the throwing.)
      const from = (cut: readonly Rut[], near: boolean): Lump | null => {
        const s = cut[Math.floor(h(j * 7 + g, 50) * cut.length)]!
        const side = h(j * 7 + g, 51) < (near ? AWAY : 0.5) ? -1 : 1
        return thrown(2000 + j * 7 + g, { x: s.x + side * s.nx * s.half, y: s.y + side * s.ny * s.half }, s, side, f, span(C.size, h(j * 7 + g, 52) ** 1.4) * (near ? C.small : 1), span(C.out, h(j * 7 + g, 53)), span(C.high, h(j * 7 + g, 54)), span(C.air, h(j * 7 + g, 55)), 0.45 + 0.5 * h(j * 7 + g, 56), 0.2 + 0.8 * h(j * 7 + g, 57), !close.length, FURROW.bow.forward * 0.6)
      }
      const l = from(cut, close.length > 0) ?? (close.length && far.length ? from(far, false) : null)
      if (l) out.push({ ...l, streak: 1.6, plate: h(j * 7 + g, 60) < 0.6 })
    }
    f += Math.round(span(C.every, h(j, 58)))
    j++
  }
  return out
}

// The stream (see FURROW.stream): one of each group from the stretch in front of the hands, the others from the stretch past the button's round.
export function furrowStream(): Lump[] {
  const T = FURROW.stream, out: Lump[] = []
  const end = beamEnd(), near = furrowHands(), far = furrowFar()
  if (!far.length) return out
  const edge = near.length ? near[near.length - 1]!.d : 0
  for (let f = CUE.FIRE + 2, j = 0; f <= end; f += T.every, j++) {
    for (let g = 0; g < T.group; g++) {
      const id0 = 5000 + j * 5 + g
      const close = g === 0 ? near.filter((s) => s.born <= f && s.open > 0.6) : []
      const cut = close.length ? close : far.filter((s) => s.born <= f && s.open > 0.6 && s.d < far[0]!.d + T.reach)
      if (!cut.length) continue
      // (In front of the hands the cut is narrow and the low lens looks along it: a slab is sought there a few times, each time a little farther out from the lip, and is small (`small`; the Builder, 2:56 PM MT: not clumps of rocks over the beam).)
      for (let t = 0; t < (close.length ? 40 : 1); t++) {
      const id = id0 + t * 1000
      const s = cut[Math.floor(h(id, 1) * cut.length)]!
      const air = span(T.air, h(id, 2)), gone = f + Math.ceil(air * 60)
      // Taken by the beam: only while it burns.
      if (gone > end) continue
      const side = awayAt(s, f) || awayAt(s, gone) || (h(id, 3) < 0.5 ? -1 : 1)
      // (In front of the hands a slab goes no farther than the edge of the button's round.)
      const size = close.length ? span(T.small, h(id, 5) ** 1.3) : span(T.size, h(id, 5) ** 1.3)
      const on = close.length ? Math.min(span(T.on, h(id, 4)), Math.max(0, edge - s.d - size / 2 - 6)) : span(T.on, h(id, 4))
      const off = side * (s.half * (0.85 + 0.4 * h(id, 6)) + (t % 10) * 6), into = side * s.half * 0.55 * h(id, 7)
      const x0 = s.x + s.nx * off, y0 = s.y + s.ny * off
      const x = s.x + s.tx * on + s.nx * into, y = s.y + s.ty * on + s.ny * into
      const slab = slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)
      if (slab < 0) continue
      let seen = false
      for (let k = 0; k <= 1.0001 && !seen; k += 0.125) {
        const px = x0 + (x - x0) * k + PAGE.w / 2, py = PAGE.h / 2 - (y0 + (y - y0) * k)
        seen = inFinishSight(px, py, size / 2, f, gone) || Math.hypot(px - KEEP.button.x, py - KEEP.button.y) < KEEP.clear + size / 2
      }
      if (seen) continue
      const l: Lump = { hole: -1, born: f, x0, y0, x, y, size, flat: 0.2 + 0.2 * h(id, 8), air, high: span(T.high, h(id, 9)), spin: 2 + 6 * h(id, 10), turn: 6.283 * h(id, 11), pale: 0.5 + 0.5 * h(id, 12), slab, gone, ...(close.length ? { streak: 1.4 } : {}) }
      if (crossesFinish(l)) continue
      out.push(l)
      break
      }
    }
  }
  return out
}

// Does a lens stand behind the arrow at this frame (on the hands' side of the beam's root, looking along the beam)? There nothing new of the wreck may cover the hands, the ball of light or the arrow (the Builder, 1:28 PM MT, limit c).
export function lensBehind(frame: number): boolean {
  const lens = lowLensAt(frame), b = finishBeamAt(CUE.FIRE + 12) ?? finishBeamAt(CUE.FIRE)
  if (!lens || !b) return false
  return (lens.x - b.x) * Math.cos(b.aim) + (lens.y - b.y) * Math.sin(b.aim) < 0
}
// The grit (see FURROW.grit).
export function furrowGrit(): Lump[] {
  const G = FURROW.grit, out: Lump[] = []
  const end = beamEnd(), near = furrowHands()
  if (!near.length) return out
  const edge = near[near.length - 1]!.d
  for (let f = CUE.FIRE + 2, j = 0; f <= end; f++, j++) {
    const cut = near.filter((s) => s.born <= f && s.open > 0.6)
    if (!cut.length) continue
    for (let g = 0; g < G.each; g++) {
      const id = 9000 + j * 8 + g
      const s = cut[Math.floor(h(id, 1) * cut.length)]!
      const air = span(G.air, h(id, 2)), gone = f + Math.ceil(air * 60)
      if (gone > end) continue
      let back = false
      for (let q = f; q <= gone && !back; q += 3) back = lensBehind(q)
      if (back) continue
      const side = awayAt(s, f) || awayAt(s, gone) || -1
      const size = span(G.size, h(id, 3) ** 2)
      const on = Math.min(span(G.on, h(id, 4)), Math.max(0, edge - s.d - size))
      const lip = s.half * FURROW.shoulder * s.open
      const x0 = s.x + side * s.nx * lip * (0.6 + 0.5 * h(id, 5)), y0 = s.y + side * s.ny * lip * (0.6 + 0.5 * h(id, 5))
      const far = lip + span(G.out, h(id, 6))
      const x = s.x + side * s.nx * far + s.tx * on, y = s.y + side * s.ny * far + s.ty * on
      const slab = slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)
      if (slab < 0) continue
      let seen = false
      for (let k = 0; k <= 1.0001 && !seen; k += 0.25) {
        const px = x0 + (x - x0) * k + PAGE.w / 2, py = PAGE.h / 2 - (y0 + (y - y0) * k)
        seen = inFinishSight(px, py, size / 2, f, gone) || byFinish(px, py, size / 2) || Math.hypot(px - KEEP.button.x, py - KEEP.button.y) < KEEP.clear + size / 2
      }
      if (seen) continue
      const l: Lump = { hole: -1, born: f, x0, y0, x, y, size, flat: 0.45 + 0.45 * h(id, 8), air, high: span(G.high, h(id, 9)), spin: 6 + 14 * h(id, 10), turn: 6.283 * h(id, 11), pale: 0.6 + 0.4 * h(id, 12), slab, gone, streak: G.streak }
      if (crossesFinish(l)) continue
      out.push(l)
    }
  }
  return out
}

// Where along the furrow each of the boss's breaks bursts: spread from its start outward.
export function furrowBursts(): { frame: number; at: Rut }[] {
  const line = furrowFar()
  if (!line.length) return []
  return BREAKS.map((frame, i) => ({ frame, at: line[Math.min(line.length - 1, Math.floor(((i + 0.5 + 0.5 * (h(i, 60) - 0.5)) / BREAKS.length) * line.length * 0.8))]! }))
}
export function furrowBurstLumps(): Lump[] {
  const B = FURROW.burst, out: Lump[] = []
  furrowBursts().forEach((b, i) => {
    for (let j = 0; j < B.pieces; j++) {
      const id = 3000 + i * 40 + j, side = j % 2 ? 1 : -1
      // (The sheet critic, sheets 52 and 53: no chunk of a burst between the finish's lens and the button, its word or the words above. One that would fly there is thrown again:
      // another way, then lower and shorter, so that the burst keeps its pieces.)
      for (let t = 0; t < 8; t++) {
        const s = id + t * 400, low = [1, 1, 0.7, 0.7, 0.45, 0.45, 0.25, 0.25][t]!
        const l = thrown(s, { x: b.at.x, y: b.at.y }, b.at, t % 2 ? -side : side, b.frame, span(B.size, h(s, 61) ** 1.3), span(B.out, h(s, 62)), span(B.high, h(s, 63)) * low, span(B.air, h(s, 64)) * (0.5 + 0.5 * low), 0.4 + 0.5 * h(s, 65), 0.2 + 0.8 * h(s, 66))
        if (l) { out.push(l); break }
      }
    }
  })
  return out
}

// Dust at each burst, and the smoke that stands along the furrow once the beam is gone.
export function furrowPuffs(): { slab: number; puff: Puff }[] {
  const out: { slab: number; puff: Puff }[] = []
  const B = FURROW.burst
  const add = (p: Puff): void => { const slab = slabOf(p.x + PAGE.w / 2, PAGE.h / 2 - p.y); if (slab >= 0) out.push({ slab, puff: p }) }
  furrowBursts().forEach((b, i) => {
    for (let j = 0; j < B.dust; j++) {
      const a = 6.283 * ((j + h(i * 9 + j, 70)) / B.dust)
      add({ x: b.at.x, y: b.at.y, z: 10, size: span(B.dustSize, h(i * 9 + j, 71)), born: b.frame, smoke: false, seed: h(i * 9 + j, 72), far: 80 + 90 * h(i * 9 + j, 73), wx: Math.cos(a), wy: Math.sin(a) })
    }
  })
  const end = beamEnd()
  const line = furrow()
  // Dust from the lips while the beam burns.
  for (let f = CUE.FIRE + 4, j = 0; f <= end; f += FURROW.dustEvery, j++) {
    // (The Builder, 12:38 PM MT: the dust low and behind the beam's front. Every third puff from the stretch in front of the hands, on the side away from the lens, small.)
    const close = j % 2 === 1 ? furrowHands().filter((s) => s.born + 2 <= f && s.open > 0.6) : []
    if (close.length) {
      const s = close[Math.floor(h(j, 110) * close.length)]!
      const x = s.x - s.nx * s.half * FURROW.shoulder, y = s.y - s.ny * s.half * FURROW.shoulder
      if (!inFinishSight(x + PAGE.w / 2, PAGE.h / 2 - y, 60, f)) add({ x, y, z: span(FURROW.plume, h(j, 114)), size: span(FURROW.dustSize, h(j, 111)) * 0.75, born: f, smoke: false, seed: h(j, 112), far: 40 + 70 * h(j, 113), wx: -s.nx, wy: -s.ny })
      continue
    }
    const cut = furrowFar().filter((s) => s.born + 2 <= f && s.open > 0.6)
    if (!cut.length) continue
    const s = cut[Math.floor(h(j, 110) * cut.length)]!, side = awayAt(s, f) || (j % 2 ? 1 : -1)
    add({ x: s.x + side * s.nx * s.half * FURROW.shoulder, y: s.y + side * s.ny * s.half * FURROW.shoulder, z: 8, size: span(FURROW.dustSize, h(j, 111)), born: f, smoke: false, seed: h(j, 112), far: 70 + 110 * h(j, 113), wx: side * s.nx, wy: side * s.ny })
  }
  // (The Builder, 7:49 PM MT: a low wake of dust rolls out to both sides behind the head.) Along the far cut a low puff from each lip every `wakeDust.every` steps, as the tearing front passes, rolling outward.
  furrowFar().forEach((s, i) => {
    const W = FURROW.wakeDust
    if (i % W.every !== 0 || s.open < 0.6) return
    for (const side of [-1, 1]) add({ x: s.x + side * s.nx * s.half * FURROW.shoulder, y: s.y + side * s.ny * s.half * FURROW.shoulder, z: W.low, size: span(W.size, h(i * 2 + side, 116)), born: tornAt(s) + 1, smoke: false, seed: h(i * 2 + side, 117), far: span(W.far, h(i * 2 + side, 118)), wx: side * s.nx, wy: side * s.ny })
  })
  const each = Math.max(1, Math.round(FURROW.smoke / FURROW.step))
  // In the stretch before the button one thin column, at its deepest place.
  const deepest = [...furrowHands()].sort((a, b) => b.k - a.k)[0]
  if (deepest) add({ x: deepest.x - deepest.nx * deepest.half * 0.35, y: deepest.y - deepest.ny * deepest.half * 0.35, z: -deepest.deep * deepest.k * 0.5, size: FURROW.smokeSize[0], born: end + 10, smoke: true, seed: 0.37, far: FURROW.smokeHigh[0], wx: 6, wy: -8 })
  furrowFar().forEach((s, i) => {
    if (s.k < 1) return
    if (i % each !== each >> 1) return
    const side = h(i, 74) - 0.5
    add({ x: s.x + s.nx * s.half * side, y: s.y + s.ny * s.half * side, z: -s.deep * 0.3, size: span(FURROW.smokeSize, h(i, 75)), born: end + 4 + Math.round(30 * h(i, 76)), smoke: true, seed: h(i, 77), far: span(FURROW.smokeHigh, h(i, 78)), wx: 24 * (h(i, 79) - 0.5), wy: 24 * (h(i, 80) - 0.5) })
  })
  return out
}

// What stays on the lips: lumps of slag, and large pieces of glass.
export function furrowSlag(): Lump[] {
  const out: Lump[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(FURROW.slag / FURROW.step))
  line.forEach((s, i) => {
    if (i % each !== 1 || s.open < 0.9 || s.k <= FURROW.shallow) return
    const side = h(i, 81) < 0.5 ? -1 : 1, size = span(FURROW.lump, h(i, 82) ** 1.6)
    const far = s.half * (FURROW.shoulder * lipAt(i, side) + 0.04 + 0.34 * h(i, 83))
    const x = s.x + side * s.nx * far, y = s.y + side * s.ny * far
    if (!furrowFree(x + PAGE.w / 2, PAGE.h / 2 - y, s.born, size / 2)) return
    const l: Lump = { hole: -1, born: s.born + 2, x0: s.x, y0: s.y, x, y, size, flat: 0.45 + 0.5 * h(i, 84), air: 0.2, high: 20, spin: 3, turn: 6.283 * h(i, 85), pale: h(i, 186) < 0.45 ? 0 : 0.3 + 0.7 * h(i, 187), slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y) }
    if (!crossesFinish(l)) out.push(l)
  })
  return out
}
// (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.) Broken pieces of the floor at rest round each torn-up slab: most under its raised edge, where it broke off the floor,
// the others at its two ends. Three sizes, the large ones few. Each falls as its slab tips and goes when its slab goes. None on the width of the cut, none nearer the button, the walk, the words
// or the barrel than a slab may stand, none where the arrow halts or stands at the end, none between the low lens and the arrow.
export function furrowLiftRubble(): Lump[] {
  const L = FURROW.lift, R = L.rubble, out: Lump[] = []
  for (const w of furrowLifts()) {
    const ox = Math.cos(w.out), oy = Math.sin(w.out), tx = -oy, ty = ox, flat = w.long * Math.cos(w.tip), seed = w.seed ?? 0, from = w.from ?? CUE.FIRE
    const count = Math.round(span(R.each, h(seed, 90)))
    for (let j = 0; j < count; j++) {
      const id = seed * 16 + j
      const end = h(id, 91) < R.ends
      // u: from the hinge (0) to the raised edge's foot (1) and a little past it toward the cut; v: along the slab's width, 0.5 its end.
      const u = end ? 0.15 + 0.8 * h(id, 92) : 1 + span(R.out, h(id, 92)) / Math.max(flat, 1)
      const v = end ? (h(id, 93) < 0.5 ? -1 : 1) * (0.5 + span(R.beside, h(id, 94)) / w.wide) : (h(id, 93) - 0.5) * 1.1
      const x = w.x - ox * flat * u + tx * w.wide * v, y = w.y - oy * flat * u + ty * w.wide * v
      const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
      const size = span(R.size, h(id, 95) ** 1.7), half = size / 2, born = from + 1 + Math.round(5 * h(id, 96)), air = 0.18 + 0.22 * h(id, 97), lie = 0.45 + 0.4 * h(id, 98)
      if (px < half + 6 || px > PAGE.w - half - 6 || py < half + 6 || py > PAGE.h - half - 6 || slabOf(px, py) < 0) continue
      if (onCut(x, y, half) || offButton(px, py) < L.button + half || offWalk(px, py) < LIP.walk / 2 + half || offWords(px, py) < L.words + half || offBarrel(px, py) < half) continue
      if (nearArrow(px, py, born, half) || byFinish(px, py, half)) continue
      const x0 = w.x - ox * flat * 0.8, y0 = w.y - oy * flat * 0.8
      if (sighted(x0, y0, x, y, born, air, size, lie)) continue
      const gone = w.gone ?? (behindWalk(px, py, half) ? BREAKS[BREAKS.length - 1]! + Math.round(6 * h(id, 99)) : undefined)
      if (gone !== undefined && born > gone - 8) continue
      const l: Lump = { hole: -1, born, x0, y0, x, y, size, flat: lie, air, high: 8 + 20 * h(id, 100), spin: 3, turn: 6.283 * h(id, 101), pale: 0.3 + 0.6 * h(id, 102), slab: slabOf(px, py) }
      if (crossesFinish(l)) continue
      out.push({ ...l, ...(gone !== undefined ? { gone } : {}) })
    }
  }
  return out
}
// (The Builder, 2:56 and 3:08 PM MT: small debris strewn along the channel.) Crumbs of the floor at rest on the lips and the bed, a few at every step, none over `crumb.size[1]` px,
// none within `crumb.button` px of the button's outline, none where the arrow halts or at the finish place.
export function furrowCrumbs(): Lump[] {
  const C = FURROW.crumb, out: Lump[] = []
  furrow().forEach((s, i) => {
    if (s.open < 0.5) return
    for (let j = 0; j < C.each; j++) {
      const id = 7000 + i * 8 + j
      const across = (h(id, 1) * 2 - 1) * s.half * C.out, along = (h(id, 2) - 0.5) * FURROW.step
      const x = s.x + s.nx * across + s.tx * along, y = s.y + s.ny * across + s.ty * along
      const px = x + PAGE.w / 2, py = PAGE.h / 2 - y, size = span(C.size, h(id, 3) ** 1.7)
      if (slabOf(px, py) < 0 || offButton(px, py) < C.button + size / 2 || nearArrow(px, py, s.born, size / 2) || byFinish(px, py, size / 2)) continue
      const l: Lump = { hole: -1, born: s.born + 2 + Math.round(6 * h(id, 4)), x0: s.x, y0: s.y, x, y, size, flat: 0.4 + 0.4 * h(id, 5), air: 0.25 + 0.3 * h(id, 6), high: 14 + 30 * h(id, 7), spin: 4, turn: 6.283 * h(id, 8), pale: 0.35 + 0.65 * h(id, 9), slab: slabOf(px, py) }
      if (!crossesFinish(l)) out.push(l)
    }
  })
  return out
}
export function furrowGlass(): Lump[] {
  const out: Lump[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(FURROW.glass / FURROW.step))
  line.forEach((s, i) => {
    if (i % each !== each >> 1 || s.open < 0.9 || s.k <= FURROW.shallow) return
    const side = h(i, 86) < 0.5 ? -1 : 1, size = span(FURROW.pane, h(i, 87))
    const far = s.half * (FURROW.shoulder * lipAt(i, side) + 0.2 + 0.5 * h(i, 88)) + size / 2
    const x = s.x + side * s.nx * far, y = s.y + side * s.ny * far
    if (!furrowFree(x + PAGE.w / 2, PAGE.h / 2 - y, s.born, size / 2)) return
    out.push({ hole: -1, born: beamEnd(), x0: s.x, y0: s.y, x, y, size, flat: 0.62 + 0.3 * h(i, 89), air: 0, high: 0, spin: 0, turn: 6.283 * h(i, 90), pale: 1, slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y), glass: true })
  })
  return out
}

// How a thrown piece stands in the film's own picture at a whole film frame: how many film px across (the frame 1920 by 1080), where its middle is in it, whether any of it is in the frame, how
// far the arrow is from its edge there and whether it is nearer the lens than he; null where the film has no lens of its own or the piece is behind it.
interface Seen { fw: number[]; rt: number[]; up: number[]; eye: readonly number[]; focal: number; him: { d: number; sx: number; sy: number } | null; horizon: number; mast: { d: number; sx: number; sy: number }; button: { d: number; sx: number; sy: number; hw: number; hh: number } }
const lenses = new Map<number, Seen | null>()
const sub3 = (a: readonly number[], b: readonly number[]): number[] => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!]
const dot3 = (a: readonly number[], b: readonly number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!
const unit3 = (a: readonly number[]): number[] => { const n = Math.hypot(a[0]!, a[1]!, a[2]!) || 1; return [a[0]! / n, a[1]! / n, a[2]! / n] }
const cross3 = (a: readonly number[], b: readonly number[]): number[] => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!]
const through = (s: Pick<Seen, 'fw' | 'rt' | 'up' | 'eye' | 'focal'>, p: readonly number[]): { d: number; sx: number; sy: number } => { const v = sub3(p, s.eye), d = dot3(v, s.fw); return { d, sx: 960 + (dot3(v, s.rt) / d) * s.focal, sy: 540 - (dot3(v, s.up) / d) * s.focal } }
export function seenAt(f: number): Seen | null {
  if (lenses.has(f)) return lenses.get(f)!
  // (the film's own lens with the boss where it is on that frame, as the film draws it)
  const b = bossPlaceAt(f), l = filmLens(f, [lx(b.x), ly(b.y), 0])
  let s: Seen | null = null
  if (l) {
    const fw = unit3(sub3(l.target, l.eye)), rt = unit3(cross3(fw, l.up)), up = cross3(rt, fw), focal = 540 / Math.tan((l.fov * Math.PI) / 360)
    const base = { fw, rt, up, eye: l.eye, focal }
    const flat = unit3([fw[0]!, fw[1]!, 0])
    const M = FURROW.blown.lens.mastAt
    s = { ...base, him: null, horizon: through(base, [l.eye[0]! + flat[0]! * 6000, l.eye[1]! + flat[1]! * 6000, 0]).sy, mast: through(base, [lx(M[0]!), ly(M[1]!), 60]), button: { ...through(base, [lx(KEEP.button.x), ly(KEEP.button.y), 0]), hw: 0, hh: 0 } }
    // (the Submit button's own box in the picture: the four corners of its face seen through this lens)
    for (const cx of [-1, 1]) for (const cy of [-1, 1]) { const c = through(base, [lx(KEEP.button.x + cx * SIZE.button.w / 2), ly(KEEP.button.y + cy * SIZE.button.h / 2), 0]); if (c.d > 1) { s.button.hw = Math.max(s.button.hw, Math.abs(c.sx - s.button.sx)); s.button.hh = Math.max(s.button.hh, Math.abs(c.sy - s.button.sy)) } }
    const a = arrowAt(f)
    if (a) s.him = through(s, [lx(a.x), ly(a.y), a.z ?? 0])
  }
  lenses.set(f, s)
  return s
}
export function inFilm(x: number, y: number, z: number, size: number, f: number): { px: number; sx: number; sy: number; d: number; seen: boolean; whole: boolean; arrow: number; before: boolean; button: number } | null {
  const s = seenAt(f)
  if (!s) return null
  const me = through(s, [x, y, z])
  if (me.d < 1) return null
  const px = (size * s.focal) / me.d, E = FURROW.blown.lens.edge
  // (button: how far its edge is in the picture from the Submit button's box as this lens sees it, film px.)
  const button = s.button.d > 1 ? Math.hypot(Math.max(0, Math.abs(me.sx - s.button.sx) - s.button.hw), Math.max(0, Math.abs(me.sy - s.button.sy) - s.button.hh)) - px / 2 : Infinity
  return { px, sx: me.sx, sy: me.sy, d: me.d, seen: me.sx > -px / 2 && me.sx < 1920 + px / 2 && me.sy > -px / 2 && me.sy < 1080 + px / 2, whole: me.sx > px / 2 + E && me.sx < 1920 - px / 2 - E && me.sy > px / 2 + E && me.sy < 1080 - px / 2 - E, arrow: s.him && s.him.d > 1 ? Math.hypot(me.sx - s.him.sx, me.sy - s.him.sy) - px / 2 : Infinity, before: !!s.him && me.d < s.him.d, button }
}
// One way a plate may fly through the film's picture at the fall, and how it stands in it on the frame the three are judged on: film px across, its place in the frame, on how many of the
// `front` frames it passes before the burning floor nearer than the wreck, and where it is in space from the blow on, frame by frame.
export interface Flown { to: Lump; px: number; sx: number; sy: number; side: number; front: number; offMast: boolean; track: ({ x: number; y: number; z: number } | null)[] }
// Every flight of the tried ones that keeps the rules a single piece must keep: stoneFlight's where it lands, clear of the arrow in space and in the picture on every frame of its way, never
// larger than FURROW.blown.lens.px, off the line of the mast, whole in the frame on the judged frame, down or out of the frame in time, small where it lies.
// (carry: where the slabs have carried a piece on its way at a frame, see carry.ts; without it the floor is taken as at rest.)
export function lensFlights(l: Lump, blow: number, seed: number, taken?: (x: number, y: number, r: number) => boolean, carry?: Carry): Flown[] {
  const L = FURROW.blown.lens, half = l.size / 2, out: Flown[] = []
  // (where the arrow is on a frame, asked once a frame and not once for every flight tried)
  const hims = new Map<number, ReturnType<typeof arrowAt>>()
  const himAt = (f: number): ReturnType<typeof arrowAt> => { if (!hims.has(f)) hims.set(f, arrowAt(f)); return hims.get(f)! }
  const lies = new Map<number, boolean>()
  for (let j = 0; j < L.births; j++) for (let k = 0; k < 48; k++) for (const far of L.far) {
    const at = blow + j
    const a = (6.283 * k) / 48, x = l.x + Math.cos(a) * far, y = l.y + Math.sin(a) * far, px = x + PAGE.w / 2, py = PAGE.h / 2 - y
    if (!furrowFree(px, py, at, half)) continue
    // (whether the place will do as a place to lie does not turn on the frame the piece leaves: asked once for the place, not once for each of the `births` frames)
    const rest = Math.min(l.size, FURROW.rest) / 2 + FURROW.blown.seam, on = slabOf(px, py)
    const place = k * 1000 + far
    if (!lies.has(place)) lies.set(place, !(onCut(x, y, half) || offBarrel(px, py) < half || offWords(px, py) < FURROW.blown.words + half || offButton(px, py) < FURROW.blown.button + half
      || stoneCoversFrom(x, y, l.size * SKEW, CUE.ARMS) < Infinity
      || on < 0 || [0, 1, 2, 3, 4, 5, 6, 7].some((q) => slabOf(px + Math.cos(q * 0.7854) * rest, py + Math.sin(q * 0.7854) * rest) !== on) || !!taken?.(x, y, rest - FURROW.blown.seam)))
    if (!lies.get(place)) continue
    for (const air of L.air) for (const high of L.high) {
      const to: Lump = { ...l, hole: -1, born: at, x0: l.x, y0: l.y, x, y, air, high, flat: Math.max(l.flat, L.thick), spin: 5 + 9 * h(seed, 31), slab: on, slab0: slabOf(l.x + PAGE.w / 2, PAGE.h / 2 - l.y), gone: undefined, breaks: true, lava: true }
      const lands = at + Math.ceil(air * 60), long = l.size * 1.1 + (0.35 * far) / (air * 60)
      const track: Flown['track'] = []
      let ok = true, front = 0, offMast = true, judged: Flown | null = null
      for (let f = blow; f <= lands + 30 && ok; f++) {
        const flying = f >= at && f < lands, q = lumpAt(to, (f - at) / 60), p = q.shown ? carry?.(to, f) ?? q : null
        track.push(flying ? p : null)
        if (!p) continue
        const v = inFilm(p.x, p.y, p.z, flying ? long : Math.min(l.size, FURROW.rest), f), him = himAt(f), s = seenAt(f)
        if (flying && him && Math.hypot(p.x - lx(him.x), p.y - ly(him.y), p.z - (him.z ?? 0)) < FURROW.blown.arrow + half) ok = false
        if (!v || !s) continue
        if (f === blow + L.at) { if (flying && v.whole) judged = { to, px: v.px, sx: v.sx, sy: v.sy, side: v.sx - (s.him?.sx ?? 960), front: 0, offMast: true, track }; else ok = false }
        if (!v.seen) continue
        // (on the frame it leaves it still lies where it lay: the arrow and the button are judged from the next frame on)
        if (flying ? v.px > L.px || (f > at && (v.arrow < (v.before ? L.clear : L.behind) || v.button < L.button)) : v.px > L.rest) ok = false
        if (flying && f >= blow + L.down) ok = false
        // (off the line of the mast; on its first `lift` frames a piece that leaves the foot of the wreck is still there, and may be only the smallest of the three: offMast)
        if (flying && f >= blow + L.mastOn[0]! && f <= blow + L.mastOn[1]! && Math.abs(v.sx - s.mast.sx) < L.mast + v.px / 2) { if (f < at + L.lift) offMast = false; else ok = false }
        if (flying && f >= blow + L.front[0]! && f <= blow + L.front[1]! && v.whole && v.d < s.mast.d - 40 && v.sy - v.px * 0.25 > s.horizon && v.px >= 100) front++
      }
      if (ok && judged) out.push({ ...judged, front, offMast })
    }
  }
  return out
}
// The three steered together: each plate takes one of the three sizes; they leave on unlike frames, stand at unlike heights in the picture, keep clear of one another, and one of them passes
// before the burning floor. The choice that comes nearest the sizes asked for; null when no three will do.
export function lensThree(cands: readonly (readonly Flown[])[]): Flown[] | null {
  const L = FURROW.blown.lens
  if (cands.length !== 3) return null
  let best: Flown[] | null = null, bestScore = -Infinity
  const off = (c: Flown, want: number): number => Math.abs(c.px - want) / want
  for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    // (for each plate the flights nearest its size: the best `keep` of those that pass before the fire and the best `keep` of the rest)
    const pick = order.map((role, i) => {
      const want = L.sizes[role]!, fit = cands[i]!.filter((c) => off(c, want) <= L.slack).sort((a, b) => off(a, want) - off(b, want))
      const may = fit.filter((c) => c.offMast || role === 2)
      return [...may.filter((c) => c.front >= L.need).slice(0, L.keep), ...may.filter((c) => c.front < L.need && c.side > 0).slice(0, L.keep), ...may.filter((c) => c.side < -L.sides).slice(0, L.keep)]
    })
    for (const a of pick[0]!) for (const b of pick[1]!) {
      if (a.to.born === b.to.born || Math.abs(a.sy - b.sy) < L.heights) continue
      for (const c of pick[2]!) {
        if (c.to.born === a.to.born || c.to.born === b.to.born || Math.abs(c.sy - a.sy) < L.heights || Math.abs(c.sy - b.sy) < L.heights) continue
        const three = [a, b, c]
        if (Math.max(a.front, b.front, c.front) < L.need) continue
        // (not all on one side of him: one `sides` film px or more to his left in the picture and one as far to his right)
        if (Math.min(a.side, b.side, c.side) > -L.sides || Math.max(a.side, b.side, c.side) < L.sides) continue
        const score = -three.reduce((sum, t, i) => sum + off(t, L.sizes[order[i]!]!), 0) + 0.05 * Math.max(a.front, b.front, c.front) + 0.0004 * Math.min(900, Math.abs(a.sx - b.sx) + Math.abs(b.sx - c.sx) + Math.abs(a.sx - c.sx))
        if (score <= bestScore) continue
        // clear of one another in space on every frame both are in the air, and their landings apart
        let clear = true
        for (let p = 0; p < 3 && clear; p++) for (let q = p + 1; q < 3 && clear; q++) {
          const u = three[p]!, w = three[q]!, gap = u.to.size / 2 + w.to.size / 2 + L.apart
          if (Math.hypot(u.to.x - w.to.x, u.to.y - w.to.y) < Math.min(u.to.size, FURROW.rest) / 2 + Math.min(w.to.size, FURROW.rest) / 2 + L.apart) clear = false
          for (let n = 0; n < Math.min(u.track.length, w.track.length) && clear; n++) { const A = u.track[n], B = w.track[n]; if (A && B && Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z) < gap) clear = false }
        }
        if (clear) { bestScore = score; best = three }
      }
    }
  }
  return best
}
