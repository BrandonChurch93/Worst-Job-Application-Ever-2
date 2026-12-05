// SCRATCH, UNREAD. It would replace src/scenes/pinball/s03/effects.ts (md5 20de281cc7ad56d5a07a938263efaf65). It is imported by nothing and lies outside src. Below this line the file is the trial as drawn in scratch (md5 d7280f66210fc21ca389aec162855bc8 on my machine) with eight older comments shortened, the code equal: sequence 3's effects. On a take that lays the firehouse's slam inside the sequence every call is as it stood. On a take that does not, the sequence is the Street: his fire and his scorch are called only from the frame the names file gives for them, the bat's ring and the click's streak and flash lie on the bat the take lands him on, and nothing of the hold or the kick falls inside the sequence. Three soft switches are new, each read by its word from the switch file and off where the word is missing: flameFromSteel (his fire counts from the steel ball's blow on him where the take names it), streetBlowsLit (the effects kit's blow at each contact the take names on him on the Street and at the steel ball's, the largest; three of them are one small hard light each, of one size, laid on his rim as the lens sees him on the side of the thing struck; it goes with him through the contact's own frame and lives two frames; off, those contacts are bare) and scorchSoft (the scorch trail is handed the effects kit's soft at 0.5, so its marks are smudges without hard sides; off, or beside a kit that does not know the word, the trail is as it stands). The trial of one flash on the bat's crest is taken out. The older soft switches are as they stood. No switch file is beside it. It needs the hero, table, names and cues trials beside it.
// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the effects layer, by pin_s03: which effect of the kit is called on which frame, and how far. The effects are the
// effects helper's; this file says which, when and with what. A plain function of n; no memory. Everything of the world (steam, fire, embers, the
// scorch) is handed the take's true seconds, so it slows with the film; the pointer's ring and the click's ring of light are his and run on n.
import { FPS } from '../clock'
import { BALL, FLIP, FLIP_REACH, TIER_Y, floorZ, table } from '../../../table/layout'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { standOf, sill, at, fall, fireFrom, street, streetBlowsNamed, steelBlow, hammer, leafLandAt, named, since, within, ballAt, rateAt, timeAt, trackAt } from '../kit/s03-names'
import { houseGrit, ringBefore, ringSign } from '../switches'
import * as SWITCHES from '../switches'
import { FLIPPER_ID, FLIPPER_INDEX, aimAt, eyeAt, jabAt, joltAt, pointSeen, shovesAt, tipOnAt } from './hero'
import { toWorld } from '../../../stage/camera'
import * as parts from '../kit/table-parts'
import { flipperDeg } from '../kit/table-parts'
import { steelAt } from '../kit/path'

const GLOW = 0.6 // balls over the floor the click's glow sits at: on the flipper's top
// The leaf's blows on him, in order, and the lintel the dust falls from (balls: across the bay's mouth, down the Street, above the floor).
const HAMMER = ['slam', 'thump1', 'thump2', 'squeeze'] as const
const LINTEL = { x0: 4.4, x1: 5.7, y: 3.7, up: 1.5 }
const JAMB = { x: 4.45, up: 0.5 } // the plate's face at the left jamb, across in balls, and how high over the floor the flash stands
const CROWN = { back: 0.3, fore: 0.1, up: 1.02, grind: 0.35, low: 0.9, rim: 0.6, near: 0.35, sink: 0.3 } // where the leaf meets his crown: balls before his middle (toward the lens) and over his glass's foot; `back`: the landing's sparks on the floor behind him
// EACH BLOW'S LIGHT DIES OVER ALL THE FRAMES TO THE NEXT BLOW (rulings T112 j 2, n 3): the share of the blow's own light left on each frame since
// it; set so that two pictures six frames apart are never lit alike between two blows (the thumps lie eight apart). The kit's flare dies by the
// square (KIT: its share on the frame after its own, the most its `light` takes, the life it is asked for the tail); the tail asks the kit's
// full light and takes the flare itself down, so that the flash is a flash on its own frame and the three after and a dying ember after that.
const TAIL = [1, 0.92, 0.84, 0.76, 0.64, 0.48, 0.32, 0.16] as const
const KIT = { next: 0.7, most: 4, life: 24 }
// THE GLOW OF THE TWO THUMPS: the power of the light the house's front takes on the blow's own frame (the kit's `light` times its flare's level);
// thump 2 more than thump 1. By measure (8:50 AM MT December 4, the lens's view 07, every frame): one of power lifts the picture's mean by 7 of
// 255, and between two blows the picture six frames on differs by 17 and over only if the light has fallen by 1.7 of power in two frames.
const THUMP_GLOW = [0, 0, 0, 0] as const
// The tail's ember is a light BEHIND AND ROUND HIM, nothing of it over his glass (ruling T112 o 4: the blow's wash does not go over his glass; the
// kit's `around` with `wash`), wide enough that the house's front takes its light (the kit's reach goes with the size).
// SPARKS WHERE LEAF AND CROWN GRIND WHILE HE SHOVES (ruling T112 n 3): a burst for each shove, born on its first frame, larger with each shove.
const GRIND = [0.2, 0.2, 0.2] as const
const GRIND_LIFE = 2
const EMBER = 2.2 // the size of the tail's light round him
// GRIT SHAKEN OUT OF THE DOORWAY'S HEAD BY EACH BLOW (ruling T112 q 2, brief 704), falling through the mouth for all the frames to the next blow:
// the wall's face before the wall's middle and the head's height over the floor, in balls; how far a grain falls (short of his arrow: none across
// it); how much each blow shakes loose (the later the more: ruling T112 n 3). ITS OWN SWITCH, houseGrit (../switches, wiring's): off, nothing of it.
const HEAD = { fore: 0.35, up: 1.12, drop: 0.5, half: 0.42, level: [1, 1.4, 2, 2] } // `half`: half the width it is shaken from, about his middle: inside the doorway's posts, so that none falls outside them
// The effects' kit 0666759f and later (it brought the flipper's streak, a burst's height and the glow's wash together with `snuff`).
const KIT_NEW = 'snuff' in fx
// The house's ladder (rulings T75 d, T94 h 3): the leaf's landing, the two thumps, houseOut: each larger, houseOut's the largest of the firehouse.
// Set by measure in the low view under the leaf (the lens's view 07; 8:12 AM MT December 4, every frame drawn, the lift of the picture's mean on
// the blow's own frame): the slam 5.1, the landing 9.5, thump 1 12.1, thump 2 15.2, houseOut 18.5, the kick 26.5. As it stood (lights 1, 1, 1, 1.3,
// the flash 0.85 of a ball up and hidden in the low view) thump 1 showed no flash at all.
// The sparks along the leaf's edge on a thump (T112 mm 2): each burst's place across the table in balls, its size (a share of the kit's burst)
// and the frames it lives: all are there on the blow's own frame, the ones of two frames on the next too, so the second frame has less than the
// first and the frame after that has none (a burst carries its own warm light on what stands by it: the jambs, the stone round the mouth).
// `mid`: the doorway's middle, about which the leaf lies skewed; `back`, `up`: the leaf's foot behind his middle and over his glass's foot, balls;
// `clear`: the sparks are born that far round the place, so they lie ragged along the edge; `more`: how much larger with each blow.
const EDGE = { at: [[4.5, 0.16, 2], [4.74, 0.1, 1], [5.0, 0.12, 2], [5.33, 0.1, 1], [5.6, 0.14, 2]] as const, mid: 5.05, back: 0.18, up: 0.97, clear: 0.14, more: [0, 0.8, 1, 1.25] as const }
// How the leaf lies skewed on a frame, radians (the parts kit's own reckoning; a kit without the word: level).
const leafSkew = (n: number): number => (parts as { houseDoor?: (n: number) => { skew: number } }).houseDoor?.(n).skew ?? 0
// How bright a thump's flare itself is, of the kit's 1: whole; a white heart on the line where the leaf meets his crown is right for a blow (T112 mm 2).
const FLARE = 1
const BLOWS = [{ size: 0.5, light: 0.1, rim: 0.15 }, { size: 0.6, light: 0.3, rim: 0.2 }, { size: 0.7, light: 0.3, rim: 0.28 }, { size: 0.8, light: 0.3, rim: 0.36 }] as const
// HOW LONG EACH BLOW'S LIGHT LIVES: to the next blow's own frame and no shorter (ruling T112 j 2: the leaf's colour changes only with a cause seen).
// The film joins lights when there are too many, so a light of mine that is born or dies between two blows turns the leaf on his crown from
// orange-red to pale tan in one frame (SEEN 7:58 AM MT December 4: with my lights out it is tan on every frame). Each light now dies on the next blow.
const blowLife = (i: number): number => { const e = HAMMER[i]!, next = HAMMER[i + 1]; const from = e === 'slam' ? leafLandAt() : at(e); return Math.max(4, (next ? at(next) : at('kick')) - from) }
// THE HAMMER (T127 m, o, q): the door slams, then the leaf hammers him three times, and each step is seen to be MORE than the one before: a
// larger and brighter flash on his crown, more of its light on the house's front, a fuller rim on his glass, more sparks FLUNG off the leaf's
// edge (born already in flight: `lead` frames of their way behind them, so none lies along the edge). Every blow's flash, rim and sparks are
// gone on the frame before the next blow; the slam's are gone on the first thump. The kick's flash is kept to the house's face (`kick.light`).
// `bursts`: which of EDGE's places fling sparks on that blow; `spark`: their size; `red`, `shake`: how far the windows' red and the lens's
// shake go on that blow, each dying in `quick` frames; `edge`: where the leaf's lower edge meets his crown as the lens sees it under the hammer (a little before
// his middle and under his glass's top), so the sparks start ON that edge beside his crown and none in a row over the leaf; no burst over his crown itself, where the flash is. THE BLOWS DIFFER: the first flings its sparks off one shoulder of his glass, the second off the other, the last off both (`edge.at`: the places along the edge, balls from his middle, all inside his glass's width, so every burst sits on the contact and none beside it, T127 bx; each a little lower the farther out, as his glass falls away); `sparks`: the frames a blow's sparks fly (the film's next picture shows them all but gone). Grit: one fall, on the last blow only.
const HAM = {
  slam: { frames: 2, lead: 1 },
  blows: [
    { size: 0.75, level: 1.0, light: 0.3, rim: 0.2, bursts: [2, 3], spark: 0.42, red: 0.6, shake: 0.5 },
    { size: 0.88, level: 1.2, light: 0.55, rim: 0.3, bursts: [0, 1], spark: 0.52, red: 0.8, shake: 0.75 },
    { size: 1.0, level: 1.4, light: 1, rim: 0.42, bursts: [0, 1, 2, 3], spark: 0.62, red: 1, shake: 1 }
  ],
  life: 4, lead: 3, sparks: 3, quick: 3, edge: { fore: 0.02, up: 0.86, at: [-0.4, -0.2, 0.2, 0.4] }, kick: { size: 1.2, light: 0.35 }, grit: { level: 2, frames: 6 }
} as const
const HAMMERS = ['thump1', 'thump2', 'thump3'] as const
// THE DRIVES SEEN (T130 aq 2, at 2), behind its own switch, driveSeen, read softly (a switch file without the word draws the hammer as it stood):
// (1) a thump's flash is held to the leaf's edge and his crown: small, with little of its light on the leaf and a short reach, so the slab is
//     seen on the third blow too, and it GOES WITH HIM through the blow's own picture (the shutter is open while he is driven down: a flash
//     left at the place of the first moment stood over him on the lintel); the three still grow, and grow more by what is flung: sparks,
//     rim, the windows' red, the shake (`thumps`);
// (2) the sill is seen to throw him: on each bounce a puff bursts low along the floor at his foot and spreads while he springs back, more
//     of it on each bounce (`puff`: its level; `frames`: its life), and the bounce's own flash and sparks grow more steeply (`bounces`).
//     (A streak from the sill up to his rim was tried and is not here: he rises less than his own glass's width, so all of it lay behind him.)
// (3) the kick's flash and sparks leave his shoulders for the point of touch, small: at his far rim where the striker's face meets him, the
//     flash over his crown as the lens in front sees it, the sparks at the two sides of his rim where the striker's edges stand (`kick`: `back`
//     behind his middle and `up` over his foot in balls, `out` to either side, `low`: the sparks under the flash); the flash at the door's foot behind him
//     is made small (`foot`), and his fire is held low through the stand's last picture, so that no glow fills the mouth while he stands.
// THE BLOWS ON HIM (T131 bq 1 and 4), behind a second switch of its own, blowsOnHim, read softly and only with driveSeen: (4) a thump's sparks
// are born on his crown, close about the flash, and smaller, where they stood at the leaf's two ends (`crown`: `share` of the old places'
// spread, `spark`: their sizes, still growing); (1) the kick's flash dies at half its pace, so that it is still seen on the stand's last
// picture, and a second pair of bursts is born on that picture (`release`); the kick's place of touch is on his rim on the side he is struck
// from (`rim`: balls from his middle against his way out, `up`: over his foot, `out`: the two bursts close together there).
const SEEN = {
  on: (SWITCHES as unknown as Record<string, unknown>).driveSeen === true,
  held: (SWITCHES as unknown as Record<string, unknown>).blowsOnHim === true,
  crown: { share: 0.3, spark: [0.3, 0.36, 0.42] },
  release: { slow: 0.5, lead: 1, frames: 4, rim: 0.5, up: 0.5, out: [-0.06, 0.06] },
  slamLeaf: (parts as unknown as Record<string, Record<string, unknown> | undefined>).KIT_SWITCH?.slamLeaf === true, // the parts kit's own word, read softly
  slam: { size: 0.34, level: 0.9, light: 0.2, reach: 2, spark: 0.3 },
  thumps: [
    { size: 0.42, level: 1.0, light: 0.25, rim: 0.2, spark: 0.36, reach: 2 },
    { size: 0.5, level: 1.15, light: 0.3, rim: 0.34, spark: 0.46, reach: 2 },
    { size: 0.58, level: 1.3, light: 0.35, rim: 0.5, spark: 0.56, reach: 2 }
  ],
  bounces: [
    { size: 0.46, level: 0.9, light: 0.2, rim: 0.15, spark: 0.34 },
    { size: 0.58, level: 1.05, light: 0.3, rim: 0.24, spark: 0.46 },
    { size: 0.72, level: 1.2, light: 0.4, rim: 0.34, spark: 0.6 }
  ],
  puff: [0.8, 1.2, 1.7], frames: 6,
  kick: { back: 0.48, up: 0.8, out: [-0.44, 0.44], low: 0.25, size: 0.5, level: 1.2, light: 0.25, reach: 2, spark: 0.42 },
  foot: { size: 0.5, light: 0.1 }
} as const
// THE SILL (T129 k, s): on a take that names the bounces each thump drives him down and he strikes the sill; each bounce is a blow with its own
// flash ON the contact, where his glass's foot meets the sill (`fore`: balls before his middle, toward the lens; `up`: over his foot), and two
// small bursts flung along the sill to either side (`out`), each bounce a little more than the last and less than its thump. Under the sill a
// thump's flash and sparks stay where the leaf struck him on the thump's own frame: he is driven away from them, they do not ride down with him.
const BOUNCES = ['bounce1', 'bounce2', 'bounce3'] as const
const SILL = {
  fore: 0.3, up: 0.06, out: [-0.32, 0.32],
  blows: [
    { size: 0.5, level: 0.9, light: 0.2, rim: 0.15, spark: 0.34 },
    { size: 0.58, level: 1.0, light: 0.3, rim: 0.2, spark: 0.4 },
    { size: 0.66, level: 1.1, light: 0.4, rim: 0.26, spark: 0.46 }
  ]
} as const
// THE KICK'S STAND (T127 bb, T128 l): where the take's clock stands on the kick, the blow is shown at the place of contact on every frame of the
// stand and the one after: a rim on his glass fuller than the last blow's, and sparks flung from the back of his glass where the doors strike him
// (`back`, `up`: that place behind his middle and over his glass's foot, balls; `out`: to either side of it). A take with no stand: nothing of it.
const KICK = { rim: 0.55, spark: 0.6, back: 0.42, up: 0.6, out: [-0.3, 0.28] as const, lead: 3, fire: 0.14 }
// THE FLIPPER LIT ON THE FIRST CLICK as on the later ones (T127 bf, T128 l; the lines are sequence 4's own call on its clicks): the ring's line
// solid on the click's frame and dying over `lit` frames, and a small flash under him on the flipper's top. Its own switch, read softly:
// a switch file without the word draws the click as it stood.
// HIS BALL STAYS PALE ON THE CLICK (T131 ee 2), behind a soft switch of its own, clickGlowOffHim: the click's glow, which lies on the flipper
// under him and is seen through his glass in the ring's orange, is not laid, and the click's flash is the kit's halo round his glass.
// Off, or the word missing: the click is drawn as it stood.
const PALE = (SWITCHES as unknown as Record<string, unknown>).clickGlowOffHim === true
// HIS FIRE KEPT OUTSIDE HIS RIM (T131 ee 2, T131 gb b), behind a soft switch of its own, fireOffHim: the effects kit's own word `pale` is handed
// whole on every burn call of this sequence, so that the kit ends every piece of his fire at his rim as the lens sees him and lays no coal in
// his glass. One cure, the kit's; this file adds nothing of its own. Off, or the word missing: nothing is handed and his fire is as it stood.
const FIRE_PALE = (SWITCHES as unknown as Record<string, unknown>).fireOffHim === true
// THE CLICK'S FLASH AT THE BAT'S EDGE (T131 gb a), behind a soft switch of its own, clickFlashAtBat, which works only with clickGlowOffHim. He
// rolls on the floor and meets the bat's flank near its tip; the place of touch, at his half height, lies inside his rim as the lens sees him.
// So two small flashes are laid on the bat's flank at the bat's top, one on each side of the touch along the bat (`toPivot` and `toTip` balls
// from it: the nearest places the lens sees outside his rim), and the kit cuts each at his rim: the flash is seen on the bat at both sides of
// him with none of it inside his glass. Each throws half the light of the one flash it stands for. The places are reckoned from the take's
// place of him on the click and the flipper's angle on that frame, asked by name. Off, or the word missing: the halo as drawn for pass 12.
const BAT = { on: PALE && (SWITCHES as unknown as Record<string, unknown>).clickFlashAtBat === true, toPivot: 0.35, toTip: 0.7, size: 0.45, level: 1.8 }
const batEdge = (along: number): { x: number; y: number; z: number } => {
  const k = at('click'), c = ballAt(k), f = table.flippers[FLIPPER_INDEX]!, a = (trackAt(`flipper.${FLIPPER_INDEX}`, k) * Math.PI) / 180
  const u = [(f.side === 'right' ? -1 : 1) * Math.cos(a), Math.sin(a)] as const, run = (c.x - f.pivot[0]) * u[0] + (c.y - f.pivot[1]) * u[1]
  const foot = [f.pivot[0] + run * u[0], f.pivot[1] + run * u[1]] as const, far = Math.max(1e-6, Math.hypot(foot[0] - c.x, foot[1] - c.y))
  return { x: c.x + (0.5 * (foot[0] - c.x)) / far + along * u[0], y: c.y + (0.5 * (foot[1] - c.y)) / far + along * u[1], z: floorZ(2) + GLOW }
}
const CLICK_LIT = { on: (SWITCHES as unknown as Record<string, unknown>).clickLitAsFour === true, lit: 3, wide: 1.1, size: 0.5, frames: 6, light: 0.3 }
// The frames a blow of the hammer is drawn for: to the frame before the next blow (the kick after the last), `life` at most.
// Under the sill the next blow is that thump's own bounce: the thump's flash and sparks are gone on the bounce's frame, where the sill's are seen.
const hamLife = (i: number): number => Math.max(1, Math.min(HAM.life, at(sill() ? BOUNCES[i]! : (HAMMERS[i + 1] ?? 'kick')) - at(HAMMERS[i]!)))
const SLAM_LIGHT = 0.05 // the slam's flash lifts the picture least of the house's blows: each blow after it is harder by measure (ruling T94 h 3)
const BANK = { size: 0.5, frames: 6 } // the left slingshot's kick: a slingshot's crack, as sequence 4 calls it on (its E.crack and E.blow)
const STREAK = 4 // frames the click's streak along the flipper's flank lives (the effects kit's own life for it)
const SIGN_RING = 8 // frames the ring on the sign flickers on from the click before it is held (sequence 4's E.flicker)
// Sequence 4's kit, asked softly: the sign's place is its measure; a tree without the file draws no ring on the sign.
const firedSign = Object.values(import.meta.glob<{ firedSign?: () => { c: [number, number, number]; w: number; h: number } }>('../kit/standin-s04.ts', { eager: true }))[0]?.firedSign
const SPARK = 14 // frames a blow's sparks are called for
// THE TOP WALL'S BLOW KEPT OFF HIS GLASS (T124 j, l), seen from above on the look-down lay: the flare is a halo round his glass with nothing of
// it over him, and the sparks are small bursts on the wall's face beside and over him, not one fat burst behind his glass. ITS OWN SWITCH,
// wallBlowOffGlass, read softly: a switch file without the word draws the blow as it stood.
// `size`, `light`, `frames`: the halo, as the kit's blow takes them; `bursts`: each burst's place along the wall from his own (balls), its height
// on the wall (balls over the floor), its size (a share of the kit's burst) and the frames it lives; `clear`: how ragged they lie.
const WALL = { on: (SWITCHES as unknown as Record<string, unknown>).wallBlowOffGlass === true, size: 1.3, light: 0.3, frames: 4, bursts: [[-0.7, 0.45, 0.75, 7], [0.65, 0.6, 0.55, 6]] as const, clear: 0, lead: 2 }
// THE SCORCH TRAIL AS A BURN (T124 m), for the look-down lay: so many of the take's true frames long behind him, widest and darkest at him,
// thinner and paler away from him, soft at its edge (the effects kit's `burn`; a kit without the word draws the trail as it was). ITS OWN
// SWITCH, scorchBurn, read softly: a switch file without the word hands nothing.
const BURN = { on: (SWITCHES as unknown as Record<string, unknown>).scorchBurn === true, long: 20 } // `long`: the trail's most length in frames, the kit's `burn` (T130 bd 3)
// THE SCORCH TRAIL AS SMUDGES WITH NO HARD SIDES: the effects kit's `soft` for the trail, behind its own soft switch, scorchSoft. Off, the word
// missing, or a kit that does not know `soft`: the trail as it stands.
const SMUDGE = { on: (SWITCHES as unknown as Record<string, unknown>).scorchSoft === true, soft: 0.5 }
// THE STREET'S BLOWS LIT AT THE CONTACT: each blow the take names on him in this sequence before the top wall, and the steel ball's blow, takes
// the kit's own blow where the two touch. ITS OWN SWITCH, streetBlowsLit, read softly: a switch file without the word draws these contacts
// bare. Nothing of it is typed to a frame: the frames are the take's names and the place of each touch is the take's own (his place where his
// way turns, and the side the turn came from). Each blow is set by its name. `size`: larger with each of the sign's kicks; the steel ball's the
// largest of the sequence. `rim`: true lays a small hard light ON HIS RIM AS THE LENS SEES HIM on the blow's frame, on the side of the thing
// struck (`out` balls from his middle: a hair outside his glass, with the kit's hot heart), so that nothing in front of him takes it and it
// throws next to no light on what stands round. The three of them are one size, the first's. A rim light rides with him: its place is taken
// from his middle at every moment it is drawn, so it stays on his rim while he leaves the thing struck, and it lives `rimFrames` frames only
// (the blow's own film picture, nothing on the next). False lays it at the touch itself,
// half a ball from his middle at his middle's height. The steel ball's stands midway between the two balls. No flash lies over his glass (the
// kit's `clear`); the knock on the bat's tip keeps none.
const LIT = {
  on: (SWITCHES as unknown as Record<string, unknown>).streetBlowsLit === true, frames: 4, rimFrames: 2,
  by: { 'policeHit.0': { size: 0.4, level: 2, light: 0.1, reach: 1.5, rim: true }, signPost: { size: 0.55, level: 1.5, light: 0.3, reach: 3, rim: false }, signKick: { size: 0.4, level: 2, light: 0.1, reach: 1.5, rim: true }, 'signKick.2': { size: 0.4, level: 2, light: 0.1, reach: 1.5, rim: true } } as Record<string, { size: number; level: number; light: number; reach: number; rim: boolean }>,
  out: 0.55,
  steel: { size: 1.3, level: 1.6, light: 0.3, frames: 4, reach: 3 }
}
// Where a blow touches him: within the frame before the name (the name is the whole frame after the touch) the eighth in which his way turns
// most. `x`, `y`, `z`: his middle there; `ux`, `uy`: one ball's length along the table toward the thing that turned him (against the turn).
const touchOf = (f: number): { x: number; y: number; z: number; ux: number; uy: number } => {
  let best = { d: -1, x: 0, y: 0, z: 0, ux: 0, uy: 0 }
  for (let m = f - 1 + 0.125; m < f + 1e-9; m += 0.125) { const a = ballAt(m - 0.125), b = ballAt(m), dx = b.vx - a.vx, dy = b.vy - a.vy, d = Math.hypot(dx, dy); if (d > best.d) best = { d, x: a.x, y: a.y, z: a.z + 0.5, ux: d > 0 ? -dx / d : 0, uy: d > 0 ? -dy / d : 0 } }
  return best
}
// The place of a blow's light. At the touch: half a ball from his middle toward the thing struck. On his rim as the lens sees him: from his
// middle at the moment drawn (he leaves the touch within the blow's own frame, and the light goes with him), the same way laid flat to the
// lens of that moment (its share along the lens's line taken off), `out` balls out.
const litAt = (c: Draw extends (c: infer C, ...r: never[]) => unknown ? C : never, f: number, rim: boolean): { x: number; y: number; z: number } => {
  const t = touchOf(f)
  if (!rim) return { x: t.x + 0.5 * t.ux, y: t.y + 0.5 * t.uy, z: t.z }
  const b = ballAt(c.n), h = { x: b.x, y: b.y, z: b.z + 0.5 }
  const eye = eyeAt(c), m = toWorld(h.x * BALL, h.y * BALL, h.z * BALL), e = [eye[0] - m[0], eye[1] - m[1], eye[2] - m[2]], far = Math.hypot(e[0]!, e[1]!, e[2]!) || 1
  const d = [t.ux, -t.uy, 0], along = (d[0]! * e[0]! + d[1]! * e[1]! + d[2]! * e[2]!) / far
  const flat = [d[0]! - (e[0]! / far) * along, d[1]! - (e[1]! / far) * along, d[2]! - (e[2]! / far) * along], l = Math.hypot(flat[0]!, flat[1]!, flat[2]!) || 1
  return { x: h.x + (LIT.out * flat[0]!) / l, y: h.y - (LIT.out * flat[1]!) / l, z: h.z + (LIT.out * flat[2]!) / l }
}
// Where his far rim meets the wall: the take's place of him at his nearest to the wall within the frame before the name (the name is the whole
// frame after the touch), half a ball beyond his middle.
const wallTouch = (): { x: number; y: number } => { let best = ballAt(at('wall')); for (let m = at('wall') - 1; m < at('wall'); m += 0.125) { const b = ballAt(m); if (b.y < best.y) best = b } return { x: best.x, y: best.y - 0.5 } }
const FULL_SPEED = 36 // balls a second: his speed at 10 of 10
const LEAN = 0.3 // of a true frame between two places of his fire's tail

export const FX = {
  steamClear: 6, // frames the steam takes to clear after the kick
  coalUnder: 0.15, // HIS FIRE FOLLOWS HIS SPEED as the picture shows it (ruling T67 c), in shares of his full speed: under this he is a coal no larger than he is,
  flameFrom: 0.6, // from this his fire stands whole; between the two it rises with his speed
  clickRing: 8, // frames of the click's burst and of its glow on the flipper (the effects kit's own life for both): done before the next sequence
  shake: 6, // frames a thump shakes the lens (for the lens builder: the shake rides on the two thumps only)
  flash: 8, // frames a red flash of the firehouse's windows and lamps takes to die: on the slam and on each thump (rulings 4, N)
  flickerTo: 0.9, // it is lit more often and brighter as the click nears, and solid only on the click's own frame (rulings T66 i, T67 b; SEEN at 0.5 throughout: dark 8 frames running)
  flicker: 0.35 // how far the pointer's ring is lit while it only flickers on the flipper, before his point is on it (ruling T34, point 2)
}
// The four things of the scene that break or burn can each be switched off alone (order 679, point 5). Sequence 3 has none of the four: the sign
// You're Fired does not burn here (it catches fire in shot 4.3); the fire of this sequence is on the ball.
export interface FxCalls {
  steam: { level: number; seconds: number } // from the firehouse's eaves, rising through the hold, cleared at the kick
  fire: { on: boolean; level: number; seconds: number; lean: [number, number]; speed: number } // the burning ball: true seconds since it caught, the way the flames lean (against his way), his speed
  scorch: { on: boolean; from: number; to: number; left: number } // the scorch trail on the floor: his way from the frame `from` to the frame `to`; `left` 1 to 0 as it dies away
  embers: { on: boolean; seconds: number } // embers off him in shots 3.2 and 3.3; they hang as the film slows
  rate: number // the film's rate: 1, down to a tenth in the one slow motion
  // The pointer's ring round the flipper, the orange outline of the active Email field, 0 to 1. It FLICKERS on the flipper from the first picture of the
  // one view (the kick) until his point is on the flipper: those flickers sit behind the switch ringBefore (rulings 4, M). From the frame his point is
  // on the flipper it is the first click's own ring, behind no switch: lit, and bursting outward at the click.
  ring: { id: string; level: number; state: 'off' | 'flicker' | 'lit' | 'burst' }
  clickRing: { on: boolean; k: number; from: [number, number, number] } // the ring of light over the glass from his tip: k 0 to 1 as it runs out
  shake: number // 0 to 1, for the lens: on the two thumps only
  flash: number // 0 to 1, the red flash of the firehouse's windows and lamps: on the slam's own frame and on each thump; the house's body does not move
}
/** The frame the pointer's ring begins to flicker on the dead right flipper: the top wall's own frame, so the place he is falling to is marked through
 *  the whole fall (ruling T92 c); never later than his point is on it. */
export const ringOnAt = (): number => Math.min(tipOnAt(), street() ? aimAt() : at('wall')) // (on the Street without the firehouse: from the frame he turns his point to the bat)
/** The effects called on frame n of the scene. */
export function fxAt(n: number): FxCalls {
  const b = ballAt(n), kick = at('kick'), click = at('click')
  const lit = n >= fireFrom(), held = within(n, 'slam', 'kick')
  const c = ballAt(click), jab = jabAt()
  // CAUSE BEFORE EFFECT (rulings T66 i, j, T67 b): the flipper is dark until his point is on it; the ring flickers under his tip while he holds it
  // there; he jabs and the light over his glass snaps on; on the click's own frame the flipper's ring goes solid and bursts.
  const state = n >= click ? 'burst' : n >= ringOnAt() && ringBefore ? 'flicker' : 'off'
  const shown = (b.speed * rateAt(n)) / FULL_SPEED
  return {
    steam: { level: held ? (since(n, 'slam') + 1) / (kick - at('slam')) : fall(since(n, 'kick'), FX.steamClear), seconds: Math.max(0, timeAt(n) - timeAt(at('slam'))) },
    fire: { on: lit, level: Math.min(1, Math.max(0, (shown - FX.coalUnder) / (FX.flameFrom - FX.coalUnder))), seconds: lit ? timeAt(n) - timeAt(fireFrom()) : 0, lean: b.speed > 0 ? [-b.vx / b.speed, -b.vy / b.speed] : [0, 0], speed: b.speed },
    // THE TRAIL ENDS AT try3Land, where his fire falls with his speed, and begins again with his fire on click1 (ruling T101 a): to his landing it is
    // his way from the kick; from his landing it grows no more and dies away over the frames of his roll; from the click it is his way from the click
    // (sequence 4 goes on with that same call).
    scorch: n >= click ? { on: true, from: click, to: n, left: 1 } : { on: lit, from: fireFrom(), to: Math.min(n, at('land')), left: n < at('land') ? 1 : Math.max(0, 1 - (n - at('land')) / Math.max(1, click - at('land'))) },
    embers: { on: lit && n >= at('sling'), seconds: Math.max(0, timeAt(n) - timeAt(at('sling'))) },
    rate: rateAt(n),
    ring: { id: FLIPPER_ID, state, level: state === 'burst' ? fall(since(n, 'click'), FX.clickRing) : state === 'flicker' ? FX.flicker + (FX.flickerTo - FX.flicker) * Math.min(1, (n - ringOnAt()) / Math.max(1, click - ringOnAt())) : 0 },
    clickRing: { on: n >= jab && n < jab + FX.clickRing, k: Math.min(1, Math.max(0, (n - jab) / FX.clickRing)), from: [c.x, c.y, c.z] },
    shake: !held ? 0 : hammer() ? Math.max(...HAMMERS.map((h, i) => HAM.blows[i]!.shake * fall(since(n, h), HAM.quick))) : Math.max(fall(since(n, 'thump1'), FX.shake), fall(since(n, 'thump2'), FX.shake)),
    flash: !held ? 0 : hammer() ? Math.max(0.5 * fall(since(n, 'slam'), HAM.slam.frames), ...HAMMERS.map((h, i) => HAM.blows[i]!.red * fall(since(n, h), HAM.quick))) : Math.max(fall(since(n, 'slam'), FX.flash), fall(since(n, 'thump1'), FX.flash), fall(since(n, 'thump2'), FX.flash))
  }
}

// THE CALLS, MADE: each effect of the kit (kit/fx.ts, the effects helper's) with what this sequence hands it. The kit draws; this file only calls.
// A call the kit has as a stand-in (the ring, the click's light) draws nothing today and need not change when it is built.
// The right Street flipper's own outline box, in balls, a hair wider than the flipper, flat on its top face, turned about its middle as the flipper
// hangs on frame n (the box the kit's ring is laid round).
const PAD = 0.1
const flipperBox = (n: number): fx.Box => {
  const f = table.flippers[FLIPPER_INDEX]!, a = (trackAt(`flipper.${FLIPPER_INDEX}`, n) * Math.PI) / 180
  const tip = [f.pivot[0] - FLIP_REACH * Math.cos(a), f.pivot[1] + FLIP_REACH * Math.sin(a)], mid = [(f.pivot[0] + tip[0]!) / 2, (f.pivot[1] + tip[1]!) / 2]
  const w = FLIP_REACH + 2 * FLIP.radius + 2 * PAD, h = 2 * FLIP.radius + 2 * PAD
  return { x: mid[0]! - w / 2, y: mid[1]! - h / 2, w, h, z: floorZ(2), turn: Math.atan2(tip[1]! - f.pivot[1], tip[0]! - f.pivot[0]) }
}
// The film frame (not whole) on which the take's true seconds read `t`, searched between the scene's start and frame n (the true seconds only grow).
const frameAtTime = (t: number, n: number): number => {
  let lo = n - 4 * FPS, hi = n
  if (timeAt(lo) >= t) return lo
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (timeAt(mid) < t) lo = mid; else hi = mid }
  return (lo + hi) / 2
}
export const draw: Draw = (c, out) => {
  const n = c.n, f = fxAt(n), ball = ballAt(n), click = at('click')
  // Where he was `back` TRUE frames ago: through the slowed stretch the film's frames pile up on one place, and a fire told where he was by the film's
  // frames stays burning there after he has left. On the take's true seconds his flames lean back along the way he came, at the world's speed.
  // The kit lays his fire along the places `was` gives; a whole frame apart at his speed they lie 0.6 balls apart and the fire's tail stands where he
  // has left. `LEAN` of a true frame apart they lie close behind him: the fire rides on him and leans back along his way.
  const wasAt = (m: number): fx.Was => (back) => ballAt(frameAtTime(timeAt(m) - (back * LEAN) / FPS, m))
  const was = wasAt(n)
  const clock = timeAt(n) * FPS // the take's slowed clock, in frames: flames, steam and lamps run on it (ruling R8)
  // NO STEAM at the eaves (struck: nothing pale is laid on the brick without a
  // cause the eye sees). `steam` stays in fxAt for the sound's hiss alone; nothing of it is drawn.
  // The red flash of windows and lamps on the slam and the thumps is the table-lights kit's (all, called in the table cell): no lamp call here.
  // He burns from the bang on, and his fire draws the scorch trail where he rolls.
  // HIS FIRE FOLLOWS HIS SPEED (ruling T67 c): the kit's own doing inside fx.burn (a coal no larger than he while he is slow in the picture, the
  // whole fire when he flies; the burst of catching whole from houseKick's own frame, T75 e). `fire.level` says the same for the tests and the sound.
  // While the take's clock stands on the kick he is lit and burns low (KICK.fire): a fire at its whole height on a standing ball rises straight up
  // over the doorway and hides the place of contact. From the first frame he moves his fire is whole. Lit without a break from the kick on.
  // His fire is drawn soft (T127 bw 2): the effects kit's own word, handed on every burn call of this sequence.
  // (Under driveSeen the low fire is keyed by the whole part of n and holds through the stand's last picture, T130 g, az 1: keyed by n alone it
  // ended one picture early and the whole fire filled the mouth behind him on the picture he still stands on.)
  const sinceKick = Math.floor(n + 1e-6) - at('kick')
  const lowFire = hammer() && (SEEN.on ? sinceKick >= 0 && sinceKick <= standOf('kick') : since(n, 'kick') >= 0 && since(n, 'kick') < standOf('kick'))
  if (f.fire.on) fx.burn(out, { n, clock, ball, was, lit: f.fire.seconds * FPS, soft: true, ...(lowFire ? { level: KICK.fire } : {}), ...(FIRE_PALE ? { pale: 1 } : {}) })
  if (f.scorch.on) fx.scorch(out, { was: wasAt(f.scorch.to), frames: f.scorch.to - f.scorch.from, left: f.scorch.left, ...(BURN.on ? { burn: BURN.long } : {}), ...(SMUDGE.on ? { soft: SMUDGE.soft } : {}) })
  // The pointer's ring round the flipper: flickering from the kick, lit while his point is on the flipper, bursting outward at the click. The click's
  // ring of light over the glass.
  // ON THE CLICK: A STREAK ALONG THE FLIPPER'S FLANK, four frames, dying (ruling T112 e: the burst's
  // ring lay over his arrow on click1 and the frame after): no loop that can cross him.
  // (On a base whose kit has no streak the burst stands as it stood: KIT_NEW.)
  if (f.ring.state === 'burst' && KIT_NEW) { if (since(n, 'click') < STREAK) fx.flipperRing(out, { flipper: FLIPPER_INDEX, deg: flipperDeg(FLIPPER_INDEX, n), state: 'streak' as 'burst', k: since(n, 'click') / STREAK, n, of: 'click' }) }
  else if (f.ring.state !== 'off' && f.ring.level > 0) fx.flipperRing(out, { flipper: FLIPPER_INDEX, deg: flipperDeg(FLIPPER_INDEX, n), state: f.ring.state, k: f.ring.state === 'burst' ? since(n, 'click') / FX.clickRing : f.ring.level, n, of: f.ring.state === 'flicker' ? 'before' : 'click' })
  if (CLICK_LIT.on) {
    const c = since(n, 'click')
    if (c >= 0 && c < CLICK_LIT.lit) fx.flipperRing(out, { id: 1, flipper: FLIPPER_INDEX, deg: flipperDeg(FLIPPER_INDEX, n), state: 'lit', k: 1 - c / CLICK_LIT.lit, n, wide: CLICK_LIT.wide })
    // (clickGlowOffHim) The click's flash is laid round his glass from his middle, with nothing of it over him.
    if (c >= 0 && BAT.on) for (const [id, along] of [[8, -BAT.toPivot], [9, BAT.toTip]] as const) fx.blow(out, { id, at: batEdge(along), age: c, size: BAT.size, level: BAT.level, frames: CLICK_LIT.frames, light: CLICK_LIT.light / 2, clear: [ball] })
    else if (c >= 0 && PALE) fx.blow(out, { id: 8, at: { x: ball.x, y: ball.y, z: ball.z + 0.5 }, age: c, size: CLICK_LIT.size, frames: CLICK_LIT.frames, light: CLICK_LIT.light, around: true })
    else if (c >= 0) fx.blow(out, { id: 8, at: { x: f.clickRing.from[0], y: f.clickRing.from[1], z: floorZ(2) + GLOW }, age: c, size: CLICK_LIT.size, frames: CLICK_LIT.frames, light: CLICK_LIT.light })
  }
  // The click's glow, on the flipper at the place under him where he strikes it.
  if (f.clickRing.on && !PALE) fx.clickLight(out, { at: { x: f.clickRing.from[0], y: f.clickRing.from[1], z: floorZ(2) + GLOW }, age: n - jabAt() })
  // Sparks where the leaf's foot meets his crown on the leaf's landing (there only, no flame on the floor)
  // and where he strikes the top wall (ruling T40): each a blow, fullest on its own frame.
  const door = ballAt(at('slam')), wall = ballAt(at('wall')), sling = ballAt(at('sling'))
  const ham = hammer()
  if (!ham && n - leafLandAt() >= 0 && n - leafLandAt() < blowLife(0)) fx.sparks(out, { id: 0, at: { x: door.x, y: door.y - CROWN.back }, age: n - leafLandAt(), size: 0.3, frames: blowLife(0), clear: 0.5 })
  if (!WALL.on && since(n, 'wall') >= 0 && since(n, 'wall') < SPARK) fx.sparks(out, { id: 1, at: { x: wall.x, y: wall.y - 0.5 }, age: since(n, 'wall'), quick: 3 })
  // A blow's flash (in the picture on its own frame and the next: the law of two frames): the right slingshot's crack and the top wall's blow.
  fx.blow(out, { id: 0, at: { x: sling.x + 0.5, y: sling.y, z: floorZ(2) + GLOW }, age: since(n, 'sling') })
  if (!WALL.on) fx.blow(out, { id: 1, at: { x: wall.x, y: wall.y - 0.5, z: floorZ(2) + GLOW }, age: since(n, 'wall') })
  else {
    const age = since(n, 'wall'), touch = wallTouch()
    fx.blow(out, { id: 1, at: { x: ball.x, y: ball.y, z: ball.z + 0.5 }, age, size: WALL.size, light: WALL.light, frames: WALL.frames, around: true })
    WALL.bursts.forEach(([dx, up, size, life], k) => { if (age >= 0 && age < life) fx.sparks(out, { id: 60 + k, at: { x: touch.x + dx, y: touch.y, z: floorZ(2) + up }, age: age + WALL.lead, size, frames: life + WALL.lead, clear: WALL.clear }) })
  }
  // The Street's blows lit at the contact (above, LIT): each on its own frame and the frames after, by the whole part of n.
  if (LIT.on && street()) {
    streetBlowsNamed().forEach(({ name, n: f }, i) => { const b = LIT.by[name], age = Math.floor(n + 1e-6) - f; if (b && age >= 0 && age < (b.rim ? LIT.rimFrames : LIT.frames)) fx.blow(out, { id: 30 + i, at: litAt(c, f, b.rim), age, size: b.size, level: b.level, light: b.light, frames: LIT.frames, reach: b.reach, clear: [ball], heart: b.rim }) })
    const hit = steelBlow(), s = hit === null ? null : steelAt('steel.1', hit)
    if (hit !== null && s) { const age = Math.floor(n + 1e-6) - hit, b = ballAt(hit), now = steelAt('steel.1', n); if (age >= 0 && age < LIT.steel.frames) fx.blow(out, { id: 34, at: { x: (b.x + s.x) / 2, y: (b.y + s.y) / 2, z: b.z + 0.5 }, age, size: LIT.steel.size, level: LIT.steel.level, light: LIT.steel.light, frames: LIT.steel.frames, reach: LIT.steel.reach, clear: now ? [ball, { x: now.x, y: now.y, z: (now as { z?: number }).z ?? ball.z }] : [ball], heart: true }) }
  }
  // On the slam he strikes the Student Loans plate at the bay's left jamb (ruling T59 f): the blow's flash and the dust there too, laid to rise over
  // his far rim (the touch itself is on his far side from the lens).
  // ONE flash, a thing at his left rim on the plate and no lift of the whole picture (rulings T70 c, T75 d: the kit's `light` 0.3).
  // It holds four frames and more, so a picture of the film carries it, and its sparks are born where he hits, at his left rim (ruling T88 D 2).
  // (Under the hammer the slam's flash and sparks are gone on the first thump: T127 o 4.)
  const slamOnCrown = ham && SEEN.on && SEEN.slamLeaf
  if (!slamOnCrown && (!ham || since(n, 'slam') < HAM.slam.frames)) fx.blow(out, { id: 7, at: { x: door.x - 0.5, y: door.y, z: floorZ(2) + JAMB.up }, age: since(n, 'slam'), size: 0.7, level: 1.2, light: SLAM_LIGHT, frames: 8 })
  if (slamOnCrown) { /* laid below, at his crown */ } else if (ham) { if (since(n, 'slam') >= 0 && since(n, 'slam') < HAM.slam.frames) fx.sparks(out, { id: 2, at: { x: door.x - 0.5, y: door.y }, age: since(n, 'slam') + HAM.slam.lead, size: 0.5, frames: HAM.slam.frames + HAM.slam.lead, clear: 0 }) }
  else if (since(n, 'slam') >= 0 && since(n, 'slam') < 8) fx.sparks(out, { id: 2, at: { x: door.x - 0.5, y: door.y }, age: since(n, 'slam'), size: 0.5, frames: 8, clear: 0.1 })
  // The leaf's landing, each thump and the last blow: a flash where its foot strikes him, larger with each (ruling T41 e); the kick's own flash.
  // EACH BLOW SHOWS AT THE PLACE IT LANDS (ruling T112 b): a bright rim on his glass on the blow's own frame and the three after, dying, more with
  // each blow; its light lives on, all but out, to the next blow (blowLife).
  // AT HIS CROWN, not over it: the flash, the rim and the sparks are
  // laid where his glass is drawn on this frame (the take's place with the jolt and his shove), on its top.
  const j = joltAt(n), glass = { x: ball.x + j[0] / BALL, y: ball.y - j[1] / BALL, z: ball.z + j[2] / BALL }
  const crown = { x: glass.x, y: glass.y + CROWN.fore, z: glass.z + CROWN.up }
  // THE SLAM ON HIS CROWN (T131 ai 7): where the parts kit's own word slamLeaf brings the leaf down on him on the slam's own frame, the slam's
  // flash and sparks leave the jamb for his crown under driveSeen: smaller than the first thump's, two frames, keyed by the whole part of n.
  if (slamOnCrown) { const lit = Math.floor(n + 1e-6) - at('slam'); if (lit >= 0 && lit < HAM.slam.frames) { fx.blow(out, { id: 7, at: crown, age: lit, size: SEEN.slam.size, level: SEEN.slam.level, light: SEEN.slam.light, reach: SEEN.slam.reach, frames: 4 }); fx.sparks(out, { id: 2, at: crown, age: n - at('slam') + HAM.slam.lead, size: SEEN.slam.spark, frames: HAM.slam.frames + HAM.slam.lead, clear: 0 }) } }
  // (Handed by name, not written in the call: the height of a burst and the glow's `wash` are words of the effects' kit 0666759f; a kit without
  // them takes the rest.)
  // THE STAR IS WHERE HIS POINT IS (T112 gg 2; the critic's read of the third draw, 11:02: on four frames his point was aimed aside of it): on his
  // glass's rim along his point as the lens sees it on this frame, so a thump that throws his point round carries the star with it. Outside the
  // hold: his crown.
  const way = pointSeen(c, CROWN.rim, CROWN.near, CROWN.sink)
  const grind = way ? { x: glass.x + way[0], y: glass.y - way[1], z: glass.z + 0.5 + way[2] } : { x: glass.x, y: glass.y + CROWN.grind, z: glass.z + CROWN.low }
  // THE HAMMER'S THREE BLOWS, each more than the last (HAM).
  if (ham) HAMMERS.forEach((e, i) => {
    // A blow's light is keyed by the WHOLE part of n (T130 g, r): every part frame of one picture carries the light of that picture's own frame,
    // so the flash and the rim are full on the blow's own picture. The sparks alone fly on the part frames.
    const age = n - at(e), lit = Math.floor(n + 1e-6) - at(e), life = hamLife(i), b = SEEN.on ? { ...HAM.blows[i]!, ...SEEN.thumps[i]! } : HAM.blows[i]!
    if (lit < 0 || lit >= life) return
    fx.glassRing(out, { ball: glass, k: b.rim * Math.max(0.02, 1 - lit / life) })
    // Where the leaf met him: his glass on this frame, or under the sill his glass on the thump's own frame.
    const g = sill() && !SEEN.on ? ballAt(at(e)) : glass
    fx.blow(out, { id: 2 + i, at: { x: g.x, y: g.y + CROWN.fore, z: g.z + CROWN.up }, age: lit, size: b.size, light: b.light, level: b.level, frames: 4, ...(SEEN.on ? { reach: SEEN.thumps[i]!.reach } : {}) })
    const skew = Math.tan(leafSkew(sill() && !SEEN.on ? at(e) : n))
    if (lit < HAM.sparks) b.bursts.forEach((k) => { const x = g.x + HAM.edge.at[k]! * (SEEN.on && SEEN.held ? SEEN.crown.share : 1); fx.sparks(out, { id: 40 + 8 * i + k, at: { x, y: g.y + HAM.edge.fore, z: g.z + HAM.edge.up - (x - g.x) * skew - Math.abs(x - g.x) * 0.25 }, age: age + HAM.lead, size: SEEN.on && SEEN.held ? SEEN.crown.spark[i]! : b.spark, frames: Math.min(life, HAM.sparks) + HAM.lead, clear: 0 }) })
  })
  if (ham && sill()) BOUNCES.forEach((e, i) => {
    const age = n - at(e), lit = Math.floor(n + 1e-6) - at(e), life = Math.max(1, Math.min(HAM.life, at(HAMMERS[i + 1] ?? 'kick') - at(e))), s = SEEN.on ? SEEN.bounces[i]! : SILL.blows[i]!
    if (lit < 0 || lit >= life) return
    const foot = ballAt(at(e)), place = { x: foot.x, y: foot.y + SILL.fore, z: foot.z + SILL.up }
    fx.glassRing(out, { ball: glass, k: s.rim * Math.max(0.02, 1 - lit / life) })
    fx.blow(out, { id: 90 + i, at: place, age: lit, size: s.size, light: s.light, level: s.level, frames: 4 })
    if (lit < HAM.sparks) SILL.out.forEach((dx, k) => fx.sparks(out, { id: 100 + 4 * i + k, at: { ...place, x: place.x + dx }, age: age + HAM.lead, size: s.spark, frames: Math.min(life, HAM.sparks) + HAM.lead, clear: 0 }))
    // The sill throws him: a puff low along the floor at his foot, spreading while he springs back.
    if (SEEN.on) fx.dust(out, { id: 34 + i, from: { x0: foot.x, x1: foot.x, y: place.y, z: foot.z }, age, level: SEEN.puff[i]!, puff: true, frames: SEEN.frames })
  })
  if (ham && houseGrit) fx.dust(out, { id: 33, from: { x0: ball.x - HEAD.half, x1: ball.x + HEAD.half, y: ball.y - 0.2, z: floorZ(2) + HEAD.up }, age: since(n, 'thump3'), grit: true, level: HAM.grit.level, drop: HEAD.drop, frames: HAM.grit.frames })
  if (!ham) HAMMER.forEach((e, i) => {
    const from = e === 'slam' ? leafLandAt() : at(e), age = n - from, life = blowLife(i)
    if (age < 0 || age >= life) return
    fx.glassRing(out, { ball: glass, k: BLOWS[i]!.rim * Math.max(0.02, 1 - age / 4) })
    // The shove that follows this blow: its sparks from the frame he first rises.
    let start = -1
    for (let m = from + 1; m < from + life && start < 0; m++) if (shovesAt(m)) start = m
    // (one burst died before the shove's top) a new burst every second frame of the shove, each four frames long,
    // so that they fly as long as he grinds, to his top.
    if (start >= 0) for (let b = 0; start + 2 * b < from + life; b++) {
      const born = start + 2 * b
      if (n >= born && n < born + GRIND_LIFE) fx.sparks(out, { id: 10 + 4 * i + b, at: grind, age: n - born, size: GRIND[Math.min(i, GRIND.length - 1)]!, frames: GRIND_LIFE, clear: 0 })
    }
    // THE BLOW'S OWN LIGHT (T112 mm 2): on a thump, sparks flung along the line where the leaf's foot meets his crown, of uneven size and
    // spacing, more with each blow, their own warm light on the jambs; on the blow's frame and the frame after only, the second less.
    // Nothing of it lies on his arrow: they are born on the leaf's edge, behind his glass's top.
    if (i > 0) {
      const skew = Math.tan(leafSkew(n))
      EDGE.at.forEach(([x, size, life], k) => { if (age < life) fx.sparks(out, { id: 40 + 8 * i + k, at: { x, y: glass.y - EDGE.back, z: glass.z + EDGE.up - (x - EDGE.mid) * skew }, age, size: size * EDGE.more[i]!, frames: life, clear: EDGE.clear }) })
    }
    const whole = Math.floor(age + 1e-6)
    if (houseGrit) fx.dust(out, { id: 30 + i, from: { x0: ball.x - HEAD.half, x1: ball.x + HEAD.half, y: ball.y - 0.2, z: floorZ(2) + HEAD.up }, age, grit: true, level: HEAD.level[i]!, drop: HEAD.drop, frames: life })
    // The landing (its light is small) and a blow with under eight frames to the next: the kit's own dying.
    if (i === 0 || life < TAIL.length) { fx.blow(out, { id: 2 + i, at: crown, age, size: BLOWS[i]!.size, light: BLOWS[i]!.light, level: FLARE, frames: life }); return }
    // A thump: the flash at his crown, with no light of its own, and the glow round him that carries the light down to the next blow.
    fx.blow(out, { id: 2 + i, at: crown, age, size: BLOWS[i]!.size, light: THUMP_GLOW[i]! > 0 ? 0 : BLOWS[i]!.light, level: FLARE, frames: life })
    if (!(THUMP_GLOW[i]! > 0)) return
    const kit = whole < 1 ? 1 : KIT.next * Math.pow((1 - age / KIT.life) / (1 - 1 / KIT.life), 2)
    const glow = { id: 20 + i, at: { x: glass.x, y: glass.y, z: glass.z + 0.5 }, age, size: EMBER, around: true, wash: 1, light: KIT.most, level: (THUMP_GLOW[i]! * TAIL[Math.min(whole, TAIL.length - 1)]!) / (KIT.most * kit), frames: KIT.life }
    fx.blow(out, glow)
  })
  // The kick's flash stands BEHIND him, at the door's foot (ruling T88 D 3): on houseKick's own picture he is the whitest thing before it.
  fx.blow(out, { id: 6, at: { x: ballAt(at('kick')).x, y: TIER_Y[2]! + LINTEL.y, z: floorZ(2) + GLOW }, age: since(n, 'kick'), size: 1.2, ...(ham ? (SEEN.on ? SEEN.foot : { size: HAM.kick.size, light: HAM.kick.light }) : {}) })
  // (By the whole part of n, T130 g: the picture after the stand is made of part frames past its whole frame, and each of them is that picture.)
  const stand = ham ? standOf('kick') : 0, kicked = since(n, 'kick'), kickLit = Math.floor(n + 1e-6) - at('kick')
  if (stand > 0 && kickLit >= 0 && kickLit <= stand) {
    const k = ballAt(at('kick'))
    fx.glassRing(out, { ball: k, k: KICK.rim * (1 - kickLit / (stand + 2)) })
    if (!SEEN.on) KICK.out.forEach((dx, i) => fx.sparks(out, { id: 70 + i, at: { x: k.x + dx, y: k.y - KICK.back, z: k.z + KICK.up }, age: kicked + KICK.lead, size: KICK.spark, frames: stand + 1 + KICK.lead, clear: 0 }))
    else {
      // (blowsOnHim) The place of touch is on his rim on the side he is struck from: straight behind the way the take sends him on the first
      // frames after the stand, at his middle's height, so the lens in front sees it beside him and not behind him.
      const gone = ballAt(at('kick') + stand + 2), wx = gone.x - k.x, wy = gone.y - k.y, far = Math.hypot(wx, wy) || 1
      const touch = SEEN.held ? { x: k.x - (SEEN.release.rim * wx) / far, y: k.y - (SEEN.release.rim * wy) / far, z: k.z + SEEN.release.up } : { x: k.x, y: k.y - SEEN.kick.back, z: k.z + SEEN.kick.up }
      const kickOut = SEEN.held ? SEEN.release.out : SEEN.kick.out, kickLow = SEEN.held ? 0 : SEEN.kick.low
      fx.blow(out, { id: 96, at: touch, age: SEEN.held ? kickLit * SEEN.release.slow : kickLit, size: SEEN.kick.size, level: SEEN.kick.level, light: SEEN.kick.light, reach: SEEN.kick.reach, frames: 4 })
      kickOut.forEach((dx, i) => fx.sparks(out, { id: 70 + i, at: { ...touch, x: touch.x + dx, z: touch.z - kickLow }, age: kicked + KICK.lead, size: SEEN.kick.spark, frames: stand + 1 + KICK.lead, clear: 0 }))
      // (blowsOnHim) On the stand's last picture a second pair of bursts is born at the same place, so that the picture before he is gone still shows the blow.
      if (SEEN.held && kickLit >= stand) kickOut.forEach((dx, i) => fx.sparks(out, { id: 74 + i, at: { ...touch, x: touch.x + dx, z: touch.z - kickLow }, age: n - (at('kick') + stand) + SEEN.release.lead, size: SEEN.kick.spark, frames: SEEN.release.frames + SEEN.release.lead, clear: 0 }))
    }
  }
  // NO DUST on the brick (SEEN on the firehouse's every frame at 5:48 AM MT December 4: the lintel's dust stood as a pale smudge on the wall over the
  // mouth, the fault the steam was struck for): the leaf itself, leaning out over his crown, is the thing that is seen to strike.
  // THE FLIPPER'S BAT and the left slingshot's kick (rulings T92 c, T94 c, g): the click's flash stands on the click's frame and the next; the kick's
  // flash at his rim on the side he strikes with, on the take's own frame (the frames after it are sequence 4's).
  // The kick's flash is sequence 4's own call, begun here on its first frame (the same place, size and life, so the
  // three dying frames after the border are the same flash).
  if (named('bank')) { const k = ballAt(at('bank')); fx.blow(out, { id: 0, at: { x: k.x, y: k.y, z: k.z + 0.5 }, age: since(n, 'bank'), size: BANK.size, frames: BANK.frames }) }
  // HE CALLS HIS SHOT (ruling T91 A 4): the pointer's ring stands on the sign You're Fired from the click's own frame, flickering on, then held; it
  // goes on in sequence 4 by the same call. The sign's box is sequence 4's (kit/standin-s04.ts): read where the tree holds that file, else no ring.
  if (ringSign && firedSign && n >= click) {
    const g = firedSign(), d = n - click
    fx.ring(out, { round: { x: g.c[0] - g.w, y: g.c[1] - g.h, w: g.w * 2, h: g.h * 2, z: g.c[2] }, state: d < SIGN_RING ? 'flicker' : 'lit', k: d < SIGN_RING ? d / SIGN_RING : 1, n })
  }
}
