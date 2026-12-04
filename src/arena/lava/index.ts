// Lava on the floor of the boss arena, for the film only: the seams fill, flow and spill over their lips, and geysers break out at the film's beats.
// Everything here is a pure function of the film frame (filmFrameNow) and the seed. Outside a frame of the real film nothing of it is made or drawn.
// Frame of `object`: the arena's own. x = page x - 960, y = 540 - page y, z = 0 on the page surface, in page px.
import * as THREE from 'three'
import { CUE, SCENE, filmFrameNow, type CueName } from '../../boss/film/cues'
import { FILM_BREAKS } from '../../boss/film/breaks'
import { arrowAt } from '../../boss/film/path'
import { filmLens, type FilmLens } from '../../boss/film/shots'
import { bossPlaceAt, shockAt } from '../../boss/film/act'
import { finishBeamAt } from '../../boss/film/beam'
import { POWER_AURA, POWER_BURST, POWER_PULSES, powerPulse } from '../../cursor/act/aura'
import { beamEnd, furrow, furrowScorch, joined, type Rut } from '../wounds/furrow'
import type { Emitter } from '../../real/types'
import { ARENA, EYE, PAGE, SEAMS, SLABS, type Pt } from '../layout'
import { KEEP, WORDS, floorKept, nearStand, wordsBox } from '../clear'
import { roomDayNow, roomDimNow, roomLightNow } from '../roomlight'
import { FIRE, frontAt, makeFire } from './fire'
import { slabAt, slabCarry, slamBlow, slamReaches } from './slabs'
export { slamBlow, slamReaches }
import { FLARE_GLSL, LAVA_DAY, LAVA_DULL, LAVA_WALL, UNDER, WOUND_LAMPS, flareUniforms, lavaBeamK, lavaBeamLine, lavaShockSpeed, lavaCutAt, lavaCutK, lavaCutLine, lavaDay, lavaDull, lavaFill, LAVA_BOUNCE, LAVA_RIVER, LAVA_RIVER_GLSL, fillNear, lavaBounceK, lavaBounceLine, lavaRiverWay, lavaNear, lavaWall, lavaShock, lavaShockBand, lavaSoot, lavaSurge, lavaUnder, setWaves, woundLamps } from './under'
import { woundLights } from '../wounds/lights'
import { BAR_KEEP, clearOfBar, keepButtonClear, type Kept } from './bar'
import { BURST, makeBurst } from './burst'
import { makeGouts } from './gout'

export type Light = (e: Emitter) => void

// Every number of the lava, in seconds from a cue or in page px. No film frame is written here: every time is a cue's name.
export const LAVA = {
  // How full the seams stand, cue by cue, 0 the bed to 1 the brim. Before the slam cracks the slabs there is no lava (the seams only glow, as the arena has them).
  level: [['SLAM', 0], ['HIT2', 0.2], ['POWERUP', 0.34], ['ROUND2', 0.5], ['HIT3', 0.64], ['STAGE2', 1]] as readonly (readonly [CueName, number])[],
  // How far it has spilt over the lips, 0 to 1 of `reach`.
  spill: [['STAGE2', 0], ['GALLOP', 0.3], ['BEAMS3', 0.42], ['VOLLEY', 0.62], ['FALL', 0.74], ['FIRE', 0.86], ['GONE', 1]] as readonly (readonly [CueName, number])[],
  // How far it has died down, 0 molten to 1 dull embers under crust. The blast puts the fires out: it begins `early` seconds before the cue the beam is
  // gone at, while the beam still burns and its light covers the change, and runs `seconds`, fast at first, to `to`, and stays so to the end of the
  // scene (the Builder, 3:21 PM MT: dull already on the frame before the walk, where the video stands for the visitor, and wholly a second after the beam).
  dies: { from: 'GONE' as CueName, early: 100 / 60, seconds: 160 / 60, to: 1 },
  // What is left of its heat, its fires and its light when it has died down: the share of each that goes.
  dull: LAVA_DULL,
  // The flare at the roar's shock: as the boss's ring runs over the lava its crust is blown off and it burns bright, then dies down.
  // How wide the bright front is (px), the seconds in which what the ring has passed dies to about a third, the seconds after the
  // ring's last frame at which it is over, how much brighter the lava's lamps and its light from below burn at its height, and how
  // far out the ring must have run for those to be at their height (px).
  // `lampZ`: how high over the floor the seams' lamps stand (px): low, in the channel's mouth, so that what stands upright beside it (a
  // wall, a leg, rubble) takes the light and the flat top of a slab only a graze of it, not a pale oval.
  flare: { front: 150, trail: 0.5, life: 2, lamp: 1.1, lampZ: 5, under: 1.2, full: 500 },
  // The hot line down a channel: the least and most of its width (the square of it, px), and the least of its brightness between two bright stretches.
  line: { wide: [1.5, 10] as readonly [number, number], least: 0.25 },
  // The room answers the arrow.
  // The power-up: within `reach` px of him the lava stands this much higher in its channels at a pulse (a share of the brim) and burns
  // bright, and `held` of that stays between the pulses; each pulse spits `spits` drops out of the seams (thrown out and up at these
  // speeds, px a second; their sizes, px); at the burst a ring of `ring` drops is thrown outward low along the floor from `ringFrom` px round him.
  // The finishing blast: the lava within `reach` px of the beam's line burns bright while it burns and `glow` of that stays; where the
  // line crosses a seam `spits` drops are thrown out to both sides while it burns, a third of them in its first frames, and `line` more
  // all along it, each from `lip` of the furrow's half width off its middle; `after`: the seconds a drop that has landed takes to cool to a dark blot, which stays.
  answer: {
    power: { reach: 600, lift: 0.6, held: 0.3, spits: 64, out: [90, 420], up: [340, 720], size: [3.5, 8], ring: 180, ringFrom: 70, ringOut: [520, 1150], ringUp: [220, 500], ringSize: [7, 14], fades: 20 },
    // band: when the beam is gone, no lava and no glow of it within `clear` half widths of the cut on each side, whole again by `whole`
    // (about 220 and 300 px: the wreck helper's ask of 3:06 PM MT, the Builder's yes of 3:08 PM MT), from `back` px behind the hands.
    blast: { reach: 150, glow: 0.4, spits: 70, line: 100, lip: 0.7, out: [200, 760], up: [450, 1050], size: [6, 13], first: 8, band: { clear: 2.1, whole: 2.9, back: 60 } },
    after: 2.5,
    // wave: on the burst and on each pulse one ring of dust and sparks leaves his feet and runs out along the floor: a shock front,
    // thick at its front and thinning behind. It leaves with the acting helper's ring and at its speed, and runs on to `out` times
    // as far (about half a second). Its front is a crest of `crest` soft puffs side by side, each this wide as it leaves and at its
    // end (px) and `squat` of that high; behind the front `trail` lower, thinner puffs fall back over `back` of its radius. `skirt`:
    // how far behind its front its dust trails on the floor, as a share of its radius; how dense its dust is, of 1; the width of the
    // front that bends the flames it passes (px); the share of its run after which it thins away; `clear`: it is not drawn within
    // the first of these px of his feet and whole from the second, so that it never lies over him. Each pulse also throws `sparks`
    // small sparks low along the floor with the ring (how high they are thrown, px a second; their sizes, px); a spark leaves no
    // blot. `him`: the height of his middle over the floor, px, for the line of sight the dust keeps thin. `lip`: the front itself, a low
    // lip of fire and sparks that runs on the ring's leading line all the way round, this high as it leaves and at its end (px), and
    // how bright; it is drawn after the dust and added to the picture, so that it shows through its own dust from any lens: a ring
    // with a front, not a bank of dust (the Builder, 5:51 PM MT). `tear`: see where the ring rides the slabs.
    wave: { out: 1.9, crest: 150, trail: 60, back: 0.24, puff: [44, 84] as readonly [number, number], squat: 0.5, wall: [38, 92] as readonly [number, number], skirt: 0.4, dust: 0.95, lip: [16, 30] as readonly [number, number], lipGlow: 0.9, tear: 6, band: 130, thins: 0.62, clear: [70, 130] as readonly [number, number], him: 70, sparks: 200, sparkUp: [60, 330] as readonly [number, number], sparkSize: [3, 7] as readonly [number, number] },
    // tail: the most the head of a thrown drop is drawn out along its flight, in radii: a round head (its soft tail is drawn behind
    // it in the drop's stuff), never a streak and never a leaf.
    tail: 1.4
  },
  // The widest a spill reaches past the lip of a seam.
  // Round one: the seams come to glow over so many seconds from the cue the boss has formed at; after the crack the first
  // lava is there within so many frames.
  glowIn: 1.2,
  wellUp: 14,
  // The channel lights what stands beside it: one weak lamp beside the channel nearest the arrow, on his side of it and sunk under the
  // floor's top (`toward`, `z`, px), for what stands by the lips; and a line of light along that stretch of channel for what is underlit
  // and for the arrow (`glow`). `within`: only while a channel is this near the arrow, page px; `drift`, `period`: it wanders this far along the
  // channel in so many seconds, with the melt.
  // `z` is under the floor's top (the Builder and the sheet critic, Dec 1 10:04 PM MT, on the camera helper's eased lens of 8317 to
  // 8515: "a bright round pool with a hot core lies on the floor ... It reads as a lamp set down on the floor"; asked: "no bright pool
  // on the floor in any lens of 8317 to 8682"). At 9 px over the floor the lamp lit the floor right under it about twenty times as
  // strongly as a thing 100 px away (READ: the falloff is 1 over the distance squared plus 400). Sunk in the channel it lights no top
  // of the floor at all, and what stands beside the channel as before, from low down. The floor's warmth is the river's own band.
  // Deep in the channel, near its bed, not just under the lip: at 12 px under the floor it lit the side of the pillar's foot plate by
  // the lip in a wider band than before the mend (the critic, Dec 1 10:39 PM MT: "the foot plate's lit bar no brighter than before the
  // mend"); from 22 px down the plate's side keeps a thin line low down, smaller than it was (measured on 8475, 8497 and 8515).
  bounce: { power: 0.21, reach: 300, within: 320, z: -22, toward: 15, drift: 34, period: 6.5, glow: 1.6 },
  // The lava beside the arrow (the Builder, 12:19 AM MT Dec 1): close to him the channels stand `fill` full from `seconds` after the
  // slabs crack, wherever the cue table gives less; under 0.82, so that nothing spills before the table's own brim. It is whole within
  // LAVA_NEAR_WHOLE of `reach` px of him and eases from there to the table's level at `reach`: over two slab lengths and more (a slab
  // is about 640 px long), so that the full stretch has no end that shows (the Builder, 1:02 AM MT Dec 1).
  near: { fill: 0.8, reach: 1500, seconds: 0.9 },
  // The river (the Builder, 1:02 AM MT Dec 1: not one even bright stripe with smooth banks): where a channel stands nearly full before
  // the table's own brim, its surface is open melt that runs. `from`: between these levels it comes in. `speed`: how fast its rafts of
  // crust drift down the channel, px a second; the bright threads of the melt run `threads` times as fast. `raft`: a raft's width and
  // length, px; `rafts`: how many of the cells carry one, more in a crowd and fewer in a gap; `bits`: the small pieces between them (width, length, share). `shelf`: how wide the still crust at each
  // bank is, least and most, as shares of the half width. `thread`: how far the fastest of the flow wanders from the middle, the same
  // share. `melt`: the heat of the melt at the banks and how much hotter it is where it runs fastest; `most`: never hotter than this,
  // so that none of it goes toward white. `band`: its light on the floor along each bank (the Builder, 1:27 AM MT Dec 1: a band along
  // the bank, strongest beside the bright thread and dimmer beside the rafts, moving with them; not one soft round patch): how strong
  // and over how many px it falls to about a third, close under the lip (where single rafts tell: `raft` is how much of it a raft that
  // rides along that bank takes away), a little way out, and far out.
  // The banks (the Builder, 1:27 AM MT Dec 1: "A few bites out of the lip, crust that hangs over it in places and a width that changes a
  // little would do it"). The lip is broken into chunks `chunk` px deep and long; along a stretch of `run` chunks that is broken at all
  // (`stretch` of the stretches are) `share` of them are out, so that the bites stand in a few places and not all along. `wide`: by how
  // many px at most the channel is wider here than there. `hang`: the crust that lies out over the lip where the lava has stood high:
  // how often along the lip (a share of a px: the smaller, the further apart), between which levels of that chance it lies, and how far
  // out over the slab, px. Lava's own marks, drawn with the lava: film only, as all of it is.
  // The melt (the Builder: the flat faces beside the heaved slab at 9135; the sheet critic, sheet 60: taken as a step).
  // Open melt: rafts of skin this wide (arena units), the tears between them this wide [at a cold place, more at a vent],
  // a raft whose number is over `bare` has gone under, a raft's edge glows over `edge` units and its middle is near black (`dark`: the
  // least heat of it, and how much more by its own number: the sheet critic, sheet 60, "rafts near black-brown with a thin hot edge";
  // `black`: what is left of the colour in a raft's middle, since the ramp's own coldest is a dark brown and no black; `hot`: the heat
  // of the melt in a tear under the roar's flare, the least and what its swirl adds (red to orange, not yellow: the Builder, Dec 1,
  // "red seams", the Submit button the brightest orange in the frame), and `glare`: the share of the flare's own orange added there),
  // and the whole fades in between these
  // two scales of the lens (screen px to an arena unit).
  // Under the roar's flare a raft glows at `blown` and takes this share (`dim`) of the flare's own light; `vent`: how open the
  // tears stand under the flare at the least (0 hairlines, 1 wide), so that the crust keeps more than half of the band. `thread`: the
  // hot line under the flare (the sheet critic, sheets 63 to 65: "the hot line thin and yellow-white"): the share of a tear's width
  // down its middle that burns pale yellow, and how much of the tears' length carries it (the rest stays red to orange).
  melt: { raft: 30, tear: [0.7, 1.2] as readonly [number, number], bare: 0.93, edge: 1.3, dark: [0.012, 0.05] as readonly [number, number], black: 0.06, hot: [0.34, 0.16] as readonly [number, number], glare: 0.2, from: [0.35, 0.7] as readonly [number, number], blown: 0, dim: 0.008, vent: 0.3, thread: [0.22, 0.55] as readonly [number, number] },
  banks: { chunk: [6, 13] as readonly [number, number], share: 0.5, run: 3, stretch: 0.7, wide: 3, hang: { every: 0.05, at: [0.55, 0.7] as readonly [number, number], reach: 4.5 } },
  river: { from: [0.5, 0.76] as readonly [number, number], speed: LAVA_RIVER.speed, threads: 1.7, band: { lip: [0.42, 11], mid: [0.15, 22], out: [0.012, 70], raft: 0.62 }, raft: [10, 23] as readonly [number, number], rafts: 0.42, bits: [3.2, 7.5, 0.2] as readonly [number, number, number], shelf: [0.14, 0.42] as readonly [number, number], thread: LAVA_RIVER.thread, melt: [0.5, 0.3] as readonly [number, number], most: 0.86 },
  // The light from below: how strong the lava lights from underneath whatever stands in the room, when it is to the
  // brim and the room is dark.
  under: 1,
  reach: 78,
  flow: 58,
  // How fast what has spilt creeps out over the floor, px a second.
  creep: 30,
  // The crust: the size of a large plate and of a broken one, px; and how wide the seam between two plates opens where the lava is young, px.
  plates: [132, 62, 11] as readonly [number, number, number],
  // The bed of a seam is narrower than its mouth: the share of the width the lava has at the bed.
  bed: 0.5,
  geyser: {
    // full: a jet lasts at least this many times its rise, so it has stood at its full height before it falls. Each jet's small
    // unevenness is drawn from the frame of its event, so a move of a cue deals it anew, and a short jet can come out too short to
    // stand: seen Dec 1 with the boss helper's round one table (the slam 9 frames earlier) on a short jet at the slam, 0.287 s,
    // which fell from 0.84 of its height. 1.49 times the rise is under every jet of the tables as they stood that day, so it
    // changed no jet then.
    full: 1.49,
    rise: 0.22, fall: 0.7, gravity: 1700, blobs: 110, clots: 0.34, rounds: 3, smoke: 18, smokeLife: 3.2, crown: 0.72,
    // drop: the radius of the fine spray and of a clot in a jet 400 px tall, px [least, more]; a taller jet throws bigger ones.
    spray: [1.3, 3.2], clot: [3.6, 6.0], dropsAt: 400,
    // strand: what is thrown is a round drop drawn out a little along its flight: its width as a share of its radius, its length in radii at rest, and the speed (px a second) that adds one radius of length to spray and to a clot; never longer than `answer.tail`.
    strand: [0.9, 0.95, 1100, 1500] as readonly number[],
    // smokeEarly: above 1 the puffs of a jet crowd toward its start. pool: the round at the foot of a slam's or a split's jet, its radius in jet widths, its spill as a share of the jet's height and at most in px.
    smokeEarly: 1.8, pool: [2.2, 0.24, 90] as readonly number[],
    // A pool sits in a hole of the floor this deep, px: its far wall shows, lit from below.
    sunk: 34,
    // How wide the hole of a later jet's pool is, in jet widths (its radius).
    hole: 2.7,
    // The splash of a drop that lands: how many droplets its crown has, how long it lasts, how far out and how high it goes as a multiple of the drop's radius.
    crownDrops: 7, crownSeconds: 0.26, crownOut: 3.4, crownHigh: 3.2,
    // The light a jet throws on the floor: how far, as a share of its height and at the least in px, and how strong by day and in the dark room.
    floor: { reach: 1.15, least: 150, day: 0.34, dusk: 0.6 },
    // The glow round a jet by day and in the dark room.
    glow: [0.55, 1]
  },
  // The health bar, with room round it: no jet may lean across it as the picture from above shows it.
  bar: { x0: ARENA.bar.x0 - 30, y0: ARENA.bar.y0 - 50, x1: ARENA.bar.x1 + 30, y1: ARENA.bar.y1 + 30 }
} as const

const wx = (x: number): number => x - 960
const wy = (y: number): number => 540 - y
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0, c = 0): number => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return s - Math.floor(s)
}
const seconds = (frame: number, from: number): number => (frame - from) / SCENE.fps

// A geyser: where (page px), when it breaks out, how long it jets at full height, how tall and how wide. After it the jet sinks to a low fountain that stays.
// `why`: the event it answers; `event`: the film frame of that event.
export interface Geyser { x: number; y: number; frame: number; jet: number; height: number; width: number; why: Why; event: number; stays: boolean; held?: boolean; lean?: Pt; rise?: number }

const onSeam = (id: string, share: number): Pt => {
  const s = SEAMS.find((q) => q.id === id) ?? SEAMS[0]!
  const want = share * s.length
  let i = 1
  while (i < s.points.length - 1 && s.along[i]! < want) i++
  const a = s.points[i - 1]!, b = s.points[i]!
  const k = clamp01((want - s.along[i - 1]!) / Math.max(1e-6, s.along[i]! - s.along[i - 1]!))
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
}

// The geysers of the scene: the one place where they are put. None is fired by the clock alone: each answers an event of
// the list of breaks, within `within` film frames of it, on the seam the event strikes or the one nearest to it.
export type Why = 'slam' | 'split' | 'rocket' | 'beam' | 'volley' | 'fall' | 'blast'
export const GEYSERS = {
  within: 6,
  // most: how many jets may stand at one time. A jet is a burst: it falls back into its pool, which stays and glows.
  most: 5,
  // The slam: the first lava of the scene bursts from the seams nearest the crater. Low: the seams are hardly filled.
  // `places`: where its jets stand, each on a seam at a share of its length: three unlike places far apart as the low lens of the slam
  // has them, the first beside the crater, the others on the seam that runs out toward that lens (the sheet critic, 07:19Z Dec 2:
  // "the three jets at three unlike places 150 px or more apart at 960, of unlike heights. Three at one place read as one."). The one
  // place to move them. `reach`: none stands farther from a crater of the slam than this.
  // `rise`: the seconds in which one of them comes up: the blow throws it, faster than a seam that boils over (the same ruling: "the
  // first jet seen by 8232 at a third of its height or more").
  // (The Builder, 2:13 AM MT Dec 2: "your slabs and jets answer the blow: they start at the contact and travel outward, later with
  // distance; none rises between the lens and him and none veils him". So each breaks out on the frame the boss's own shock ring
  // (shockAt of the slam, run out from where the blow met the floor) reaches its foot: no frame is written here. They stand between
  // the blow and the arrow and beside that line, never past him; the nearest is the tallest. What is drawn of each is a gout, ./gout.ts.)
  slam: { count: 4, reach: 580, jet: 0.24, height: [480, 540], width: 30, rise: 0.08,
    places: [['tl', 0.6], ['l', 0.75], ['o.l1', 0.25], ['o.l2', 0.16]] as readonly (readonly [string, number])[],
    // Each its own size (the share of the height and the width) and the frame after the slam at which it breaks out.
    // `widths`: of the width its size gives it. The second stands under the health bar as the low lens has it and the third near that
    // lens: a jet whose line comes near the bar goes down (BAR_KEEP), and so does one that stands wide in the picture (JET_NEAR). So
    // the second is low and both are slim; the third is tall, out past the bar's end.
    sizes: [0.5, 0.36, 0.27, 0.2] as readonly number[], widths: [1, 0.95, 0.9, 0.85] as readonly number[],
    // head: how far the head of a slam's jet spreads and bends over, as a share of what the other jets' heads do (1 leaves it as theirs).
    head: 0.3,
    // No jet is held for the lens from above any more: that lens has the burst (./burst.ts, BURST). `jet: -1` names none. What follows
    // is what the held jet was, kept for the day a lens needs one again:
    // One of them (by its place in that order) stands where both of the film's lenses of the slam hold it, the low one before the
    // cut and the one from above after it: at this share of this seam (the Builder, 1:27 AM MT Dec 1). The others stay on the
    // seams nearest the crater, where the low lens sees them. The one place to move it. `wide`: its width, of the width its size
    // gives it: it stands nearer both lenses than the others, and a jet that stands wide in the picture goes down (JET_NEAR).
    // `lean`: how far it bends over, px a px of height, in the page's own directions: toward the middle of the picture from above, so
    // that its body stands inside that picture (the Builder, 2:13 AM MT Dec 1). `seconds`: how long it jets, shorter than the others, so
    // that the lens from above still sees it fall back. `pool`: the light on the floor at its foot, its reach and its strength as
    // shares of another jet's: a warm pool at the foot, no wash over the floor.
    // `spray`: its drops are thrown off lower on the stream and are larger than another jet's, as shares: the low lens stands near it
    // and sees only its lower part. `low`: this share of its drops is thrown off the lower stem instead (how high up it, and how hard, as shares
    // of the others'): a crown of spray round its foot that the low lens has in its picture. `over`: the order in which the light at its foot is drawn: after the marks and the dust that the
    // slam leaves on the floor round it (the wreck's, drawn late), which would otherwise lie over that light and hide it; and by how
    // many px along the line of sight it is taken to lie nearer than the floor: the slam has broken the floor round its foot into
    // plates that stand a little proud of it, and the light must land on their tops, not vanish under them.
    held: { jet: -1, seam: 'o.l1', share: 0.3, wide: 0.8, lean: [-0.26, 0.15] as readonly [number, number], seconds: 0.3, pool: [0.6, 1.35] as readonly [number, number], spray: [0.7, 1.5] as readonly [number, number], low: [0.5, 0.5, 0.5] as readonly [number, number, number], over: [46.5, 36] as readonly [number, number] } },
  // The split shot: where its trench crosses a seam the thin line of lava in the bed spits. Low, like
  // the slam's: the seams are hardly filled yet. `reach`: how near a seam a mark of the trench must be.
  split: { count: 1, reach: 100, jet: 0.4, height: [170, 230], width: 17 },
  // A rocket strike shakes lava out of the nearest seam, if one is this near.
  rocket: { reach: 210, jet: 0.55, height: [270, 380], width: 23 },
  // A beam that crosses a seam boils it over: the tall ones.
  beam: { jet: 1.3, height: [430, 560], width: 30 },
  // The strikes of the last volley.
  volley: { reach: 240, tries: 4, jet: 0.9, height: [330, 440], width: 26 },
  // The fall of the boss: lava wells up round the wreck, on these seams at these shares of their length.
  fall: { seams: [['bl', 0.5], ['br', 0.8], ['tr', 0.7]] as readonly (readonly [string, number])[], jet: 1.4, height: [340, 480], width: 30 },
  // The finishing blast: where its line crosses a seam the lava bursts up and stands for this share of the blast.
  blast: { share: 0.8, height: [300, 400], width: 64 },
  // What a jet keeps clear of, page px, as the picture from above shows it from its foot to its head: the arrow while
  // the jet stands, the middle of the floor where the boss stands, the Submit button; and another jet of the same time.
  // `sight`: the same in the film's own picture, whatever lens is on, for the jets of the kinds named in `sighted`: while such a
  // jet stands taller than the second share of its height, no part of it comes nearer the arrow in the picture than the first, px
  // of the room at the arrow's distance from the lens (his own body with his legs). A low lens looks along the floor: a jet
  // 111 px behind him on the floor stood between his legs (the Builder, Dec 1, film frame 9560: "reads as a banana joined to his
  // leg"). The last volley's jets are the ones that stand when the lens goes to him for the fall.
  clear: { arrow: 110, low: 60, middle: 240, slot: 200, apart: 150, sight: [50, 0.3] as readonly [number, number] },
  sighted: ['volley'] as readonly string[],
  // How far along its seam a jet may stand from the point of the event, and the shares of its height it may be cut to,
  // to keep clear; and the seconds in which a fountain dies where the arrow comes by later.
  slide: 130, keptSlide: 340, cut: [1, 0.8, 0.64, 0.5], dies: 1
} as const

const BOSS_HOME = { x: 960, y: 540 } as const
const toSegment = (p: Pt, a: Pt, b: Pt): number => {
  const dx = b.x - a.x, dy = b.y - a.y
  const k = clamp01(((p.x - a.x) * dx + (p.y - a.y) * dy) / Math.max(1e-9, dx * dx + dy * dy))
  return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k)
}
// The point of the seams nearest a point of the page.
const nearestOnSeams = (p: Pt, skip: readonly string[] = []): { at: Pt; far: number; seam: string } => {
  let best = { at: SEAMS[0]!.points[0]!, far: Infinity, seam: SEAMS[0]!.id }
  for (const s of SEAMS) {
    if (skip.includes(s.id)) continue
    for (let i = 0; i < s.points.length - 1; i++) {
      const a = s.points[i]!, b = s.points[i + 1]!
      const dx = b.x - a.x, dy = b.y - a.y
      const k = clamp01(((p.x - a.x) * dx + (p.y - a.y) * dy) / Math.max(1e-9, dx * dx + dy * dy))
      const at = { x: a.x + dx * k, y: a.y + dy * k }
      const far = Math.hypot(p.x - at.x, p.y - at.y)
      if (far < best.far) best = { at, far, seam: s.id }
    }
  }
  return best
}
// Where a line over the floor crosses the seams.
const crossings = (from: Pt, to: Pt): Pt[] => {
  const out: Pt[] = []
  const rx = to.x - from.x, ry = to.y - from.y
  for (const s of SEAMS) {
    for (let i = 0; i < s.points.length - 1; i++) {
      const a = s.points[i]!, b = s.points[i + 1]!
      const sx = b.x - a.x, sy = b.y - a.y
      const den = rx * sy - ry * sx
      if (Math.abs(den) < 1e-9) continue
      const t = ((a.x - from.x) * sy - (a.y - from.y) * sx) / den
      const u = ((a.x - from.x) * ry - (a.y - from.y) * rx) / den
      if (t > 0 && t < 1 && u >= 0 && u < 1) out.push({ x: from.x + rx * t, y: from.y + ry * t })
    }
  }
  return out
}
// `room`: px kept beside the bar as well, for the jet's own width.
const inBar = (p: Pt, room = 0): boolean => p.x > LAVA.bar.x0 - room && p.x < LAVA.bar.x1 + room && p.y > LAVA.bar.y0 && p.y < LAVA.bar.y1

// The film's lens at a frame, kept: asked for every frame a jet stands. The true one: the film aims its lens by the arrow and by the
// boss where he stands at that frame (src/pages/step4/index.ts, `fighting`), not at his home. (MEASURED Dec 1 at film frame 9560: with
// the boss taken at home the arrow stood at (1317, 469) of the picture, in the film at (1402, 512); on the join 032673fa.)
const LENSES = new Map<number, FilmLens | null>()
export const lensOfFrame = (frame: number): FilmLens | null => {
  if (!LENSES.has(frame)) { const b = bossPlaceAt(Math.floor(frame)); LENSES.set(frame, filmLens(frame, [wx(b.x), wy(b.y), 0])) }
  return LENSES.get(frame) ?? null
}
// Where a point of the room stands in the film's picture (px of a picture 1080 high, from its middle) and how many picture px one
// px of the room is there; null behind the lens.
const inPicture = (l: FilmLens, x: number, y: number, z: number): { x: number; y: number; per: number } | null => {
  const d = [l.target[0] - l.eye[0], l.target[1] - l.eye[1], l.target[2] - l.eye[2]]
  const n = Math.hypot(d[0]!, d[1]!, d[2]!) || 1
  const f = [d[0]! / n, d[1]! / n, d[2]! / n]
  const sx = f[1]! * l.up[2] - f[2]! * l.up[1], sy = f[2]! * l.up[0] - f[0]! * l.up[2], sz = f[0]! * l.up[1] - f[1]! * l.up[0]
  const m = Math.hypot(sx, sy, sz) || 1
  const s = [sx / m, sy / m, sz / m]
  const u = [s[1]! * f[2]! - s[2]! * f[1]!, s[2]! * f[0]! - s[0]! * f[2]!, s[0]! * f[1]! - s[1]! * f[0]!]
  const q = [x - l.eye[0], y - l.eye[1], z - l.eye[2]]
  const depth = q[0]! * f[0]! + q[1]! * f[1]! + q[2]! * f[2]!
  if (depth < 1) return null
  const per = 540 / Math.tan((l.fov * Math.PI) / 360) / depth
  return { x: (q[0]! * s[0]! + q[1]! * s[1]! + q[2]! * s[2]!) * per, y: (q[0]! * u[0]! + q[1]! * u[1]! + q[2]! * u[2]!) * per, per }
}
// Where a point of the page stands in the film's picture at a frame: px of the 1920 by 1080 frame from its upper left, `z` in px of
// the room above the floor; `per` is how many picture px one px of the room is there. Null where there is no lens or behind it.
export function pictureAt(frame: number, p: Pt, z = 0): { x: number; y: number; per: number } | null {
  const l = lensOfFrame(frame)
  const q = l ? inPicture(l, wx(p.x), wy(p.y), z) : null
  return q ? { x: 960 + q.x, y: 540 - q.y, per: q.per } : null
}
// How near the arrow a jet stands in the film's own picture at a frame, as tall as it stands then: px of the room at the arrow's
// distance from the lens. Infinity where there is no lens, no arrow, or the jet is down.
export function jetInSight(g: Geyser, frame: number, lens: (frame: number) => FilmLens | null = lensOfFrame, arrow: (frame: number) => (Pt & { z?: number }) | null = arrowAt): number {
  const up = geyserUp(g, frame)
  if (up < GEYSERS.clear.sight[1]) return Infinity
  const l = lens(frame), a = arrow(frame)
  if (!l || !a) return Infinity
  const pa = inPicture(l, wx(a.x), wy(a.y), a.z ?? 0)
  const foot = inPicture(l, wx(g.x), wy(g.y), 0), top = inPicture(l, wx(g.x), wy(g.y), g.height * up)
  if (!pa || !foot || !top) return Infinity
  return toSegment(pa, foot, top) / pa.per
}

// Whether a jet may stand: clear of the bar, the middle, the Submit button and the arrow, from its foot to its head.
export function jetIsClear(g: Geyser, arrow: (frame: number) => Pt | null = arrowAt): boolean {
  const c = GEYSERS.clear
  const head = headOf(g)
  // The whole body of the jet, not its middle line only: twice its width kept beside the bar, wherever the arrow's path puts it.
  for (let k = 0; k <= 20; k++) if (inBar({ x: g.x + ((head.x - g.x) * k) / 20, y: g.y + ((head.y - g.y) * k) / 20 }, g.width * 2)) return false
  if (g.x < 30 || g.x > 1890 || g.y < 30 || g.y > 1050) return false
  if (toSegment(BOSS_HOME, g, head) < c.middle) return false
  if (toSegment({ x: ARENA.slot.x, y: ARENA.slot.y }, g, head) < c.slot) return false
  // The arrow, at every frame from the burst to the end of the scene: clear of the jet as tall as it stands then, and
  // of the low fountain it leaves.
  const until = g.stays ? SCENE.last : g.frame + (g.jet + LAVA.geyser.fall + GEYSERS.dies) * SCENE.fps
  for (let f = Math.floor(g.frame) - 2; f <= until; f++) {
    const a = arrow(f)
    if (!a) continue
    const up = f < g.frame ? 1 : geyserUp(g, f)
    const top = { x: g.x + (head.x - g.x) * up, y: g.y + (head.y - g.y) * up }
    if (toSegment(a, g, top) < (up > 0.5 ? c.arrow : c.low)) return false
  }
  // And in the film's own picture, for as long as it stands tall (the kinds named; only with the film's own path of the arrow).
  if (arrow === arrowAt && GEYSERS.sighted.includes(g.why)) for (let f = Math.floor(g.frame); f <= g.frame + (g.jet + LAVA.geyser.fall) * SCENE.fps; f++) if (jetInSight(g, f) < c.sight[0]) return false
  return true
}

// The pool at a geyser's foot: the radius of its hole in the floor and how far beyond that its stain fades out, page px.
export function poolOf(g: Pick<Geyser, 'why' | 'width' | 'height'>): { r: number; reach: number } {
  const first = g.why === 'slam' || g.why === 'split'
  return { r: g.width * (first ? LAVA.geyser.pool[0]! : LAVA.geyser.hole), reach: first ? Math.min(LAVA.geyser.pool[2]!, g.height * LAVA.geyser.pool[1]!) : g.height * 0.36 }
}

let GEYSER_LIST: Geyser[] | null = null
export function geysers(): Geyser[] {
  if (GEYSER_LIST) return GEYSER_LIST
  const out: Geyser[] = []
  const add = (why: Why, n: number, at: Pt, event: number, o: { jet: number; height: readonly number[]; width: number; rise?: number }, size = 1, after: number | null = null, wide = 1, held: { lean: Pt; seconds: number } | null = null): boolean => {
    // The point itself first, then the points of the seams round it, nearest first; at each the full height first; a
    // fountain that stays to the end first, one that dies where the arrow comes by later second.
    const spots: Pt[] = [at]
    // Where the point lies on the kept floor under the Submit button and its words, the jet may slide farther along the seams to stand clear of it.
    const slide = floorKept(at.x, at.y, o.width * LAVA.geyser.hole) ? GEYSERS.keptSlide : GEYSERS.slide
    for (const s of SEAMS) for (const p of s.points) if (Math.hypot(p.x - at.x, p.y - at.y) <= slide) spots.push(p)
    spots.sort((p, q) => Math.hypot(p.x - at.x, p.y - at.y) - Math.hypot(q.x - at.x, q.y - at.y))
    const apart = GEYSERS.clear.apart
    for (const spot of spots) {
      for (const cut of GEYSERS.cut) {
        for (const stays of [true, false]) {
          const g: Geyser = {
            x: spot.x, y: spot.y, why, event, stays,
            // Within the frames it has, never on the frame of the event itself.
            frame: event + (after ?? 1 + Math.floor(hash(n, event, 1) * (GEYSERS.within - 1))),
            jet: Math.max((o.rise ?? LAVA.geyser.rise) * LAVA.geyser.full, (held ? held.seconds : o.jet) * (0.85 + 0.3 * hash(n, event, 2))),
            ...(o.rise ? { rise: o.rise } : {}),
            ...(held ? { held: true, lean: held.lean } : {}),
            height: (o.height[0]! + (o.height[1]! - o.height[0]!) * hash(n, event, 3)) * cut * size,
            width: o.width * (0.5 + 0.5 * size) * wide
          }
          // The floor under the Submit button and its words is kept: no pool of a geyser lies there, wherever the arrow's path sends the jet.
          const pool = poolOf(g)
          if (floorKept(g.x, g.y, pool.r, pool.reach)) continue
          if (!jetIsClear(g)) continue
          // Not beside another that stands at the same time.
          if (out.some((q) => Math.hypot(q.x - g.x, q.y - g.y) < apart && Math.abs(q.frame - g.frame) < (Math.max(q.jet, g.jet) + LAVA.geyser.fall) * SCENE.fps)) continue
          // Never more than a few stand at once: the rest of the heat is seams and pools.
          if (out.filter((q) => Math.abs(q.frame - g.frame) < (Math.max(q.jet, g.jet) + LAVA.geyser.fall) * SCENE.fps).length >= GEYSERS.most) return false
          out.push(g)
          return true
        }
      }
    }
    return false
  }
  const craters = (cue: CueName): typeof FILM_BREAKS[number][] => FILM_BREAKS.filter((b) => b.thing === 'crater' && b.cue === cue)
  // The slam.
  const slams = craters('SLAM')
  if (slams.length) {
    const b = slams[0]!
    GEYSERS.slam.places.slice(0, GEYSERS.slam.count).forEach(([seam, share], n) => {
      const held = GEYSERS.slam.held
      const at = onSeam(seam, share)
      add('slam', n, at, b.frame, GEYSERS.slam, GEYSERS.slam.sizes[n] ?? 0.5, slamReaches(at) - b.frame, n === held.jet ? held.wide : GEYSERS.slam.widths[n] ?? 1, n === held.jet ? { lean: { x: held.lean[0], y: held.lean[1] }, seconds: held.seconds } : null)
    })
  }
  // The split shot: the first marks of its trench that lie on a seam (the rows named split.n, whatever their cue).
  for (const b of FILM_BREAKS.filter((q) => q.thing === 'crater' && q.arena.startsWith('split.'))) {
    if (out.filter((g) => g.why === 'split').length >= GEYSERS.split.count) break
    const near = nearestOnSeams(b)
    if (near.far <= GEYSERS.split.reach) add('split', b.index, near.at, b.frame, GEYSERS.split)
  }
  // The rocket strikes.
  // The nearest seam that may carry a jet then, of those in reach.
  const strike = (why: Why, k: number, b: Pt & { frame: number }, o: { reach: number; tries?: number; jet: number; height: readonly number[]; width: number }): void => {
    const used: string[] = []
    // The seams tried, nearest first: three, or as many as the kind names (the last volley's, which the lens rule sends on).
    for (let n = 0; n < (o.tries ?? 3); n++) {
      const near = nearestOnSeams(b, used)
      if (near.far > o.reach) return
      if (add(why, k, near.at, b.frame, o)) return
      used.push(near.seam)
    }
  }
  craters('ROCKETS').forEach((b, k) => strike('rocket', k, b, GEYSERS.rocket))
  // The beams: every seam a beam crosses on its way from the boss to what it cuts.
  FILM_BREAKS.filter((b) => b.cue === 'BEAMS3' && b.how === 'cut').forEach((b, k) => {
    crossings({ x: b.fromX, y: b.fromY }, b).forEach((p, j) => add('beam', k * 10 + j, p, b.frame, GEYSERS.beam))
  })
  // The last volley.
  craters('VOLLEY').forEach((b, k) => strike('volley', k, b, GEYSERS.volley))
  // The fall.
  // The lava answers the strike of the body where the list names it (a crater at the cue DOWN), else the slab's breaking.
  const struck = craters('DOWN')[0]
  for (const b of FILM_BREAKS.filter((q) => q.thing === 'slab' && q.how === 'blown')) {
    GEYSERS.fall.seams.forEach(([seam, share], k) => add('fall', k, onSeam(seam, share), struck?.frame ?? b.frame, GEYSERS.fall))
  }
  // The finishing blast.
  blastSeams().forEach((c, j) => add('blast', j, c.at, c.rut.born, { ...GEYSERS.blast, jet: ((beamEnd() - c.rut.born) / SCENE.fps) * GEYSERS.blast.share }))
  return (GEYSER_LIST = out)
}
// The line of the finishing blast on the floor, page px: the wreck helper's furrow, from its first step to its last. The beam turns
// a little while it burns; for what glows and what is blown aside a straight line between the two is near enough.
const pageOf = (r: Rut): Pt => ({ x: r.x + PAGE.w / 2, y: PAGE.h / 2 - r.y })
export function blastLine(): { from: Pt; to: Pt } | null {
  const ruts = furrow()
  if (ruts.length < 2) return null
  return { from: pageOf(ruts[0]!), to: pageOf(ruts[ruts.length - 1]!) }
}
// The band beside the finishing cut that the lava leaves when the beam is gone: the cut's line from `back` px behind the beam's root to its
// last step (page px), and the two distances from that line, in the cut's own half widths (the widest step of it).
export function blastBand(): { from: Pt; to: Pt; inner: number; outer: number } | null {
  const line = blastLine()
  if (!line) return null
  const B = LAVA.answer.blast.band
  const root = [...furrowScorch(), ...furrow()].reduce((a, b) => (b.d < a.d ? b : a))
  const first = pageOf(root)
  const long = Math.hypot(line.to.x - first.x, line.to.y - first.y) || 1
  const back = (B.back + root.d) / long
  const half = Math.max(...furrow().map((r) => r.half))
  return { from: { x: first.x - (line.to.x - first.x) * back, y: first.y - (line.to.y - first.y) * back }, to: line.to, inner: B.clear * half, outer: B.whole * half }
}
// Where the furrow crosses a seam: the place (page px), the step of the furrow there (its number, and with it the film frame the
// beam's head passes). Only where the furrow is cut to its full depth: there a pool of lava sits in its bed.
export function blastSeams(): { at: Pt; rut: Rut; step: number }[] {
  const ruts = furrow()
  const out: { at: Pt; rut: Rut; step: number }[] = []
  for (let i = 0; i < ruts.length - 1; i++) {
    // Only between two steps that are neighbours: the furrow leaves the kept round of the button open, and nothing is found across that gap.
    if (ruts[i]!.k < 1 || !joined(ruts[i]!, ruts[i + 1]!)) continue
    for (const at of crossings(pageOf(ruts[i]!), pageOf(ruts[i + 1]!))) out.push({ at, rut: ruts[i]!, step: i })
  }
  return out
}
// The rings of dust and sparks that run out from the arrow's feet, at a film frame: for each that is under way where it began (page px),
// how far it has run (px) and how strong it still is (1 as it leaves, 0 at its end). From the acting helper's names: none of the times
// and none of the speed are mine.
export interface Wave { n: number; x: number; y: number; r: number; k: number; run: number }
export function wavesAt(frame: number): Wave[] {
  const W = LAVA.answer.wave, out: Wave[] = []
  const speed = POWER_AURA.reach / POWER_AURA.ring
  const marks = [POWER_BURST, ...POWER_PULSES]
  marks.forEach((p, n) => {
    // One ring at a time: a ring is gone by the frame the next one leaves.
    const lasts = Math.min(W.out * POWER_AURA.ring, (marks[n + 1] ?? Infinity) - p)
    const age = frame - p
    if (age < 0 || age >= lasts) return
    const a = arrowAt(p)
    if (!a) return
    const run = age / lasts
    out.push({ n, x: a.x, y: a.y, r: age * speed, k: 1 - smooth((run - W.thins) / (1 - W.thins)), run })
  })
  return out
}
// What the room throws in answer to the arrow: every drop's film frame, where it leaves the floor (page px), how fast it flies
// over the page and up (px a second) and how big it is. Read off the seed, the cues and the names of the power-up; fixed for the scene.
// `spark`: it leaves no blot. `kept`: it comes down on the ground the arena keeps clear (the arrow's last stand, its line to the button, the
// button and its word): its blot cools and is gone.
export interface Spit { born: number; x: number; y: number; vx: number; vy: number; vz: number; r: number; spark?: boolean; kept?: boolean }
export function spits(seed: number): Spit[] {
  const out: Spit[] = []
  const P = LAVA.answer.power, B = LAVA.answer.blast
  const span = (v: readonly number[], k: number): number => v[0]! + (v[1]! - v[0]!) * k
  // The pulses: out of the seams round him, away from him.
  POWER_PULSES.forEach((pulse, j) => {
    const a = arrowAt(pulse)
    if (!a) return
    const near: Pt[] = []
    for (const q of SEAMS) for (const p of q.points) { const d = Math.hypot(p.x - a.x, p.y - a.y); if (d < P.reach && d > 40 && p.x > 10 && p.x < PAGE.w - 10 && p.y > 10 && p.y < PAGE.h - 10) near.push(p) }
    if (!near.length) return
    for (let i = 0; i < P.spits; i++) {
      const id = j * 1000 + i
      const p = near[Math.floor(hash(seed, id, 201) * near.length)]!
      const way = Math.atan2(p.y - a.y, p.x - a.x) + (hash(seed, id, 202) - 0.5) * 1.8
      const v = span(P.out, hash(seed, id, 203))
      out.push({ born: pulse + Math.floor(hash(seed, id, 204) * 6), x: p.x, y: p.y, vx: Math.cos(way) * v, vy: Math.sin(way) * v, vz: span(P.up, hash(seed, id, 205)), r: span(P.size, hash(seed, id, 206) ** 2) })
    }
  })
  // The sparks of each pulse's ring of dust: from round his feet, low and at the ring's own speed.
  const W = LAVA.answer.wave, ringSpeed = (POWER_AURA.reach / POWER_AURA.ring) * SCENE.fps
  POWER_PULSES.forEach((pulse, j) => {
    const a = arrowAt(pulse)
    if (!a) return
    for (let i = 0; i < W.sparks; i++) {
      const id = 20000 + j * 1000 + i
      const way = ((i + hash(seed, id, 241)) / W.sparks) * Math.PI * 2
      const v = ringSpeed * (0.7 + 0.45 * hash(seed, id, 242))
      out.push({ born: pulse + Math.floor(hash(seed, id, 243) * 4), x: a.x + Math.cos(way) * P.ringFrom, y: a.y + Math.sin(way) * P.ringFrom, vx: Math.cos(way) * v, vy: Math.sin(way) * v, vz: span(W.sparkUp, hash(seed, id, 244) ** 2), r: span(W.sparkSize, hash(seed, id, 245)), spark: true })
    }
  })
  // The burst: a ring thrown outward, low along the floor.
  const a0 = arrowAt(POWER_BURST)
  if (a0) for (let i = 0; i < P.ring; i++) {
    const way = ((i + hash(seed, i, 211)) / P.ring) * Math.PI * 2
    const v = span(P.ringOut, hash(seed, i, 212))
    out.push({ born: POWER_BURST + Math.floor(hash(seed, i, 213) * 3), x: a0.x + Math.cos(way) * P.ringFrom, y: a0.y + Math.sin(way) * P.ringFrom, vx: Math.cos(way) * v, vy: Math.sin(way) * v, vz: span(P.ringUp, hash(seed, i, 214)), r: span(P.ringSize, hash(seed, i, 215)) })
  }
  // The blast: out to both sides of the furrow from its lips as the beam's head passes and while it burns, most where it crosses a seam.
  const ruts = furrow().filter((r) => r.k >= 1)
  if (ruts.length) {
    const end = beamEnd()
    const one = (id: number, r: Rut, along: number, small: number): void => {
      const side = hash(seed, id, 221) < 0.5 ? -1 : 1
      const at = pageOf(r)
      // Page px: y runs down the page, the furrow's units are in the arena's frame.
      const x = at.x + r.tx * along + r.nx * side * r.half * B.lip, y = at.y - r.ty * along - r.ny * side * r.half * B.lip
      if (x < 0 || x > PAGE.w || y < 0 || y > PAGE.h) return
      const way = Math.atan2(-r.ny * side, r.nx * side) + (hash(seed, id, 222) - 0.5) * 1.1
      const v = span(B.out, hash(seed, id, 223)) * small
      const early = hash(seed, id, 224) < 0.34
      const born = r.born + 1 + Math.floor(early ? hash(seed, id, 225) * B.first : hash(seed, id, 225) * Math.max(1, end - r.born - 50))
      out.push({ born, x, y, vx: Math.cos(way) * v, vy: Math.sin(way) * v, vz: span(B.up, hash(seed, id, 226)) * small, r: span(B.size, hash(seed, id, 227) ** 2) * small })
    }
    blastSeams().forEach((c, j) => { for (let i = 0; i < B.spits; i++) { const id = 5000 + j * 1000 + i; one(id, c.rut, (hash(seed, id, 228) - 0.5) * 70, 1) } })
    for (let i = 0; i < B.line; i++) { const id = 9000 + i; one(id, ruts[Math.floor(hash(seed, id, 229) * ruts.length)]!, 0, 0.7) }
  }
  for (const d of out) {
    const air = (2 * d.vz) / LAVA.geyser.gravity
    if (!d.spark && nearStand(d.x + d.vx * air, d.y + d.vy * air) < KEEP.clear) d.kept = true
  }
  return out
}

// Where the head of a jet is drawn as the picture from above shows it: everything that stands leans up the screen and to the left.
export const headOf = (g: Geyser): Pt => ({ x: g.x + (ARENA.leanX - wx(g.x) / EYE + (g.lean?.x ?? 0)) * g.height, y: g.y - (ARENA.lean - wy(g.y) / EYE - (g.lean?.y ?? 0)) * g.height })

// How tall a geyser stands at a film frame, as a share of its height: 0 before it, 1 while it jets, a low fountain after.
export function geyserUp(g: Geyser, frame: number): number {
  const t = seconds(frame, g.frame)
  if (t <= 0) return 0
  const up = smooth(t / (g.rise ?? LAVA.geyser.rise))
  const down = smooth((t - g.jet) / LAVA.geyser.fall)
  // What is left after the burst is a low welling that sinks into the pool; the pool is what stays to the end.
  const low = (0.16 + 0.04 * Math.sin(t * 5.1 + g.x)) * (1 - smooth((t - g.jet - LAVA.geyser.fall) / GEYSERS.dies))
  return up * (1 + (low - 1) * down) * (1 + 0.06 * Math.sin(t * 23 + g.y))
}

const keyed = (keys: readonly (readonly [CueName, number])[], frame: number, eased: boolean): number => {
  if (frame <= CUE[keys[0]![0]]) return keys[0]![1]
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!, b = keys[i]!
    if (frame <= CUE[b[0]]) {
      const k = (frame - CUE[a[0]]) / Math.max(1, CUE[b[0]] - CUE[a[0]])
      return a[1] + (b[1] - a[1]) * (eased ? smooth(k) : k)
    }
  }
  return keys[keys.length - 1]![1]
}

// The frame the slam cracks the first slab: the list of breaks says it.
// The frames the boss's ring of the roar runs over, read from its own function: the first and the last it is there at.
const RING_SPAN = ((): { first: number; last: number } => {
  let first = -1, last = -1
  for (let f = CUE.STAGE2; f < CUE.GALLOP; f++) if (shockAt(f, 'stage2')) { if (first < 0) first = f; last = f }
  return { first, last }
})()
// The flare of the lava at a film frame: how far out its front has run (px from where the boss stands; it follows the boss's ring
// while that runs and runs on at the ring's last speed after it), how fast it runs (px a frame) and how high the whole floor's
// lava burns for it (0 to 1). Null outside it.
export function flareAt(frame: number): { r: number; speed: number; lift: number } | null {
  const S = RING_SPAN, F = LAVA.flare
  if (S.first < 0 || S.last <= S.first || frame < S.first || frame > S.last + F.life * SCENE.fps) return null
  const end = shockAt(S.last, 'stage2')!, before = shockAt(S.last - 1, 'stage2')!
  const speed = end.r - before.r
  const r = frame <= S.last ? shockAt(frame, 'stage2')!.r : end.r + (frame - S.last) * speed
  const lift = Math.min(1, r / F.full) * Math.exp(-Math.max(0, r - F.full) / (speed * F.trail * SCENE.fps))
  return { r, speed, lift }
}

const CRACKED = Math.min(...FILM_BREAKS.filter((b) => b.thing === 'slab' && b.how === 'cracked').map((b) => b.frame), CUE.HIT2)

// The state of the seams at a film frame: how full (0 the bed, 1 the brim), how far spilt (0 to 1), how far crusted over (0 to 1).
export function lavaAt(frame: number): { fill: number; spill: number; cool: number; on: boolean; glow: number; lava: number } {
  if (frame <= CUE.FORMED || frame > SCENE.last) return { fill: 0, spill: 0, cool: 0, on: false, glow: 0, lava: 0 }
  // Round one: no lava, the seams only glow from below.
  const glow = smooth(seconds(frame, CUE.FORMED) / LAVA.glowIn)
  if (frame <= CRACKED) return { fill: 0, spill: 0, cool: 0, on: true, glow, lava: 0 }
  const lava = smooth((frame - CRACKED) / LAVA.wellUp)
  // The first of it wells up from the frame of the crack, not from the cue before it.
  const first = LAVA.level[1]!
  const fill = frame <= CUE[first[0]] ? first[1] * smooth((frame - CRACKED) / Math.max(1, CUE[first[0]] - CRACKED)) : keyed(LAVA.level, frame, true)
  const spill = keyed(LAVA.spill, frame, false)
  const left = 1 - clamp01((frame - (CUE[LAVA.dies.from] - LAVA.dies.early * SCENE.fps)) / (LAVA.dies.seconds * SCENE.fps))
  const cool = LAVA.dies.to * (1 - left * left * left)
  return { fill, spill, cool, on: true, glow, lava }
}

// The point of a channel's middle line nearest a place on the page: which seam, how far along it, and how far away.
export function nearestSeam(x: number, y: number): { seam: number; at: number; d: number } {
  let best = { seam: 0, at: 0, d: Infinity }
  SEAMS.forEach((q, k) => {
    q.points.forEach((p, i) => {
      const d = Math.hypot(p.x - x, p.y - y)
      if (d < best.d) best = { seam: k, at: q.along[i]!, d }
    })
  })
  return best
}
// The point so far along a seam's middle line (held to its two ends).
export function seamPoint(seam: number, at: number): Pt {
  const q = SEAMS[seam]!
  const a = Math.min(q.length, Math.max(0, at))
  let i = 1
  while (i < q.points.length - 1 && q.along[i]! < a) i++
  const u = (a - q.along[i - 1]!) / Math.max(1e-6, q.along[i]! - q.along[i - 1]!)
  return { x: q.points[i - 1]!.x + (q.points[i]!.x - q.points[i - 1]!.x) * u, y: q.points[i - 1]!.y + (q.points[i]!.y - q.points[i - 1]!.y) * u }
}

const NOISE = /* glsl */ `
float lavaHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
vec2 lavaHash2( vec2 p ) { float n = lavaHash( p ); return vec2( n, lavaHash( p + n * 91.7 ) ); }
float lavaNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( lavaHash( i ), lavaHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( lavaHash( i + vec2( 0.0, 1.0 ) ), lavaHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float lavaFbm( vec2 p ) { return 0.5 * lavaNoise( p ) + 0.27 * lavaNoise( p * 2.07 + 13.1 ) + 0.15 * lavaNoise( p * 4.13 + 7.7 ) + 0.08 * lavaNoise( p * 8.3 + 3.3 ); }
// Bubbles: in each cell of a coarse grid one swells in its own time, shows as a ring, and bursts in a short flash.
float lavaBubbles( vec2 p, float t ) {
  vec2 c = floor( p / 58.0 );
  float h = lavaHash( c + 3.7 );
  if ( h > 0.45 ) return 0.0;
  float span = 1.3 + 1.9 * lavaHash( c + 8.1 );
  float age = fract( t / span + h * 7.0 );
  vec2 at = ( c + 0.25 + 0.5 * lavaHash2( c + floor( t / span + h * 7.0 ) ) ) * 58.0;
  float r = 3.0 + 9.0 * smoothstep( 0.0, 0.8, age );
  float d = length( p - at );
  float ring = ( 1.0 - smoothstep( 0.0, 2.2, abs( d - r ) ) ) * smoothstep( 0.0, 0.15, age ) * ( 1.0 - smoothstep( 0.8, 0.86, age ) );
  float burst = smoothstep( r * 1.9, 0.0, d ) * smoothstep( 0.8, 0.84, age ) * ( 1.0 - smoothstep( 0.86, 1.0, age ) );
  return clamp( 0.55 * ring + 0.95 * burst, 0.0, 1.0 );
}
// Distance to the nearest edge between cells: the cracks between plates of crust.
float lavaPlates( vec2 p, out float id ) {
  vec2 n = floor( p ), f = fract( p );
  vec2 mg, mr;
  float md = 8.0;
  for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
    vec2 g = vec2( float( i ), float( j ) );
    vec2 o = lavaHash2( n + g );
    vec2 r = g + o - f;
    float d = dot( r, r );
    if ( d < md ) { md = d; mr = r; mg = g; }
  }
  id = lavaHash( n + mg + 5.5 );
  md = 8.0;
  for ( int j = -2; j <= 2; j++ ) for ( int i = -2; i <= 2; i++ ) {
    vec2 g = mg + vec2( float( i ), float( j ) );
    vec2 o = lavaHash2( n + g );
    vec2 r = g + o - f;
    if ( dot( mr - r, mr - r ) > 0.00001 ) md = min( md, dot( 0.5 * ( mr + r ), normalize( r - mr ) ) );
  }
  return md;
}
// Heat to light: dark crust, deep red, orange, yellow. No white: that is kept for the hero's beam and the boss's core. Above 1 so the lens glows on it.
vec3 lavaRamp( float t ) {
  vec3 c = mix( vec3( 0.02, 0.012, 0.01 ), vec3( 0.4, 0.026, 0.004 ), smoothstep( 0.0, 0.3, t ) );
  c = mix( c, vec3( 1.35, 0.24, 0.015 ), smoothstep( 0.25, 0.52, t ) );
  c = mix( c, vec3( 2.2, 0.66, 0.05 ), smoothstep( 0.5, 0.76, t ) );
  return mix( c, vec3( 2.7, 1.5, 0.26 ), smoothstep( 0.76, 1.0, t ) );
}
`

// The lava that lies: one stuff for the seams, the joints and the pools at the feet of the geysers.
// The chunks a lip is broken into: p.x is the way into the slab from the lip and p.y the way along it, both in chunks. A chunk's middle
// lies well inside its own column, so that the row on the lip (column 0) begins at the lip and nothing of the channel's side reaches
// past it. `lavaBite` is 1 inside a chunk that is out, with a soft edge only toward what still stands, so that two chunks out side by
// side leave no line between them.
const BANK_GLSL = /* glsl */ `
vec2 lavaChunkAt( vec2 c ) { vec2 h = lavaHash2( c + 3.3 ); return vec2( 0.3 + 0.4 * ( h.x - 0.5 ), h.y ); }
bool lavaChunkOut( vec2 c, float sideB ) {
  if ( c.x < -0.5 ) return true;
  if ( c.x > 0.5 ) return false;
  return lavaHash( c + 9.5 + 23.0 * sideB ) > ${(1 - LAVA.banks.share).toFixed(2)} && lavaHash( vec2( floor( c.y / ${LAVA.banks.run.toFixed(1)} ), 3.7 + sideB ) ) > ${(1 - LAVA.banks.stretch).toFixed(2)};
}
float lavaBite( vec2 p, float sideB, out float id ) {
  vec2 n = floor( p ), f = fract( p );
  vec2 mg = vec2( 0.0 ), mr = vec2( 0.0 );
  float md = 64.0;
  for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
    vec2 g = vec2( float( i ), float( j ) );
    vec2 r = g + lavaChunkAt( n + g ) - f;
    float dd = dot( r, r );
    if ( dd < md ) { md = dd; mr = r; mg = g; }
  }
  id = lavaHash( n + mg + 5.5 );
  if ( n.x + mg.x < -0.5 || ! lavaChunkOut( n + mg, sideB ) ) return 0.0;
  md = 8.0;
  for ( int j = -2; j <= 2; j++ ) for ( int i = -2; i <= 2; i++ ) {
    vec2 g = mg + vec2( float( i ), float( j ) );
    vec2 r = g + lavaChunkAt( n + g ) - f;
    if ( dot( mr - r, mr - r ) > 0.00001 && ! lavaChunkOut( n + g, sideB ) ) md = min( md, dot( 0.5 * ( mr + r ), normalize( r - mr ) ) );
  }
  return smoothstep( 0.0, 0.16, md );
}
`
// aLava: x the distance from the middle line (signed, px), y the way along (px), z the half width of the channel (px), w the most it may reach past the channel (px).
// aOut: the direction away from the middle line on the floor, for the light on the rim.
// It is drawn twice. The first pass draws each body whole, with its dark rim and what it does to the floor beside it; the second draws only the inside of each over that, so where two bodies meet (a joint, a pool on a seam) no rim crosses the lava.
type Uniforms = Record<string, THREE.IUniform>
const lyingUniforms = (): Uniforms => ({
  uTime: { value: 0 }, uFill: { value: 0 }, uSpill: { value: 0 }, uCool: { value: 0 }, uRoom: { value: 0 },
  ...flareUniforms(),
  uDeep: { value: ARENA.seamDepth }, uLean: { value: new THREE.Vector2(ARENA.leanX, ARENA.lean) }, uFlow: { value: LAVA.flow }, uCreep: { value: LAVA.creep }, uPlates: { value: new THREE.Vector3(...LAVA.plates) }, uBed: { value: LAVA.bed }, uJet: { value: 0 }, uGlow: { value: 1 }, uLava: { value: 1 }, uSlab: { value: SLAB_AT }
})
// Where every slab is now, for what lies on it: at rest outside the film.
const SLAB_AT: THREE.Matrix4[] = SLABS.map(() => new THREE.Matrix4())

// `sunk` above 0: a pool that sits in a hole of the floor so many px deep. Its lava does not spill; the far wall of the hole shows
// between its broken lip and the lava, lit from below, as wide as the lens sees it; its middle lies open and bright.
function lyingStuff(shared: Uniforms, pass: 0 | 1, round = false, sunk = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uPass: { value: pass }, uRound: { value: round ? 1 : 0 }, uSunk: { value: sunk } },
    vertexShader: /* glsl */ `
      attribute vec4 aLava;
      attribute vec4 aOut;
      attribute float aEnd;
      varying float vEnd;
      attribute float aSlab;
      uniform mat4 uSlab[9];
      varying float vSunk;
      varying float vRaised;
      varying float vFill;
      uniform float uFill, uDeep, uBed, uRound, uSunk;
      uniform vec2 uLean;
      varying vec2 vWall;
      varying vec4 vLava;
      varying vec4 vOut;
      varying vec2 vAt;
      ${FLARE_GLSL}
      void main() {
        vLava = aLava;
        vOut = aOut;
        vEnd = aEnd;
        vAt = position.xy;
        // In its channel the lava stands as deep as it has filled; past the lips it lies on the floor.
        bool channel = abs( aLava.x ) <= aLava.z + 0.01;
        // Where the room answers the arrow the lava stands higher in its channel for the while.
        float fill = clamp( lavaFillNear( uNear, position.xy, uFill ) + ${LAVA.answer.power.lift.toFixed(2)} * lavaFlare( position.xy ), 0.0, 1.0 );
        vFill = lavaFillNear( uNear, position.xy, uFill );
        float z = channel ? mix( -uDeep + 3.0, 1.1, fill ) : 1.1;
        // The channel is a trench that narrows to its bed: the lava is as wide as the trench is where it stands.
        float narrow = channel ? ( 1.0 - mix( uBed, 1.0, fill ) ) * ( 1.0 - uRound ) : 0.0;
        vec3 p = vec3( position.xy - aOut.xy * abs( aLava.x ) * narrow + uLean * min( z, 0.0 ), z );
        vSunk = 0.0;
        vRaised = 0.0;
        // Past the lips it lies on a slab and goes where the slab goes; where the slab has sunk under the lava's level,
        // the lava stands over it.
        if ( aSlab > -0.5 ) {
          vec3 on = ( uSlab[ int( aSlab + 0.5 ) ] * vec4( position.xy, 0.0, 1.0 ) ).xyz;
          // Only once the lava stands high in its channels: a slab that dips in a shock before that floods nothing.
          vSunk = clamp( -on.z / 10.0, 0.0, 1.0 ) * smoothstep( 0.35, 0.7, uFill );
          // An edge that stands up out of the floor carries no lava: its broken side shows.
          vRaised = clamp( ( on.z - 2.5 ) / 7.0, 0.0, 1.0 );
          p = vec3( on.xy, max( on.z, 0.0 ) + 1.1 );
        }
        // A sunk pool: how much of the hole's far wall the lens sees here (px on the floor), and how far its near lip hides the lava.
        vWall = vec2( 0.0 );
        if ( uSunk > 0.0 ) {
          vec3 upV = normalize( ( modelViewMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz );
          vec3 outV = normalize( ( modelViewMatrix * vec4( aOut.xy, 0.0, 0.0 ) ).xyz );
          float slant, side;
          if ( projectionMatrix[ 3 ][ 3 ] == 0.0 ) {
            vec3 see = normalize( - ( modelViewMatrix * vec4( p, 1.0 ) ).xyz );
            float cosUp = max( dot( see, upV ), 0.05 );
            vec3 flatV = see - upV * dot( see, upV );
            slant = min( length( flatV ) / cosUp, 2.6 );
            side = dot( outV, normalize( flatV + vec3( 1e-5 ) ) );
          } else {
            // From straight above what stands is leaned: the hole's wall shows on the side the lean points to.
            slant = length( uLean );
            side = - dot( aOut.xy, normalize( uLean ) );
          }
          vWall = uSunk * slant * vec2( max( 0.0, - side ), max( 0.0, side ) );
        }
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uFill, uSpill, uCool, uRoom, uFlow, uCreep, uPass, uRound, uJet, uGlow, uLava, uSunk;
      varying vec2 vWall;
      varying float vFill;
      uniform vec3 uPlates;
      const vec2 uMid = vec2( 0.0, 0.0 );
      varying vec4 vLava;
      varying vec4 vOut;
      varying vec2 vAt;
      varying float vEnd;
      varying float vSunk;
      varying float vRaised;
      ${NOISE}
      ${LAVA_RIVER_GLSL}
      ${FLARE_GLSL}
      ${BANK_GLSL}
      // The skin on open melt (LAVA.melt): 1 in a tear between two rafts and where a raft has gone under, 0 on a raft; raftHeat is
      // how hot a raft is there, a dark middle and an edge that glows.
      // The middle of a tear, 0 to 1, as the last call of lavaRafts found it.
      float lavaTearCore = 0.0;
      float lavaRafts( vec2 qp, vec2 q, float vent, float swirl, out float raftHeat ) {
        float idO;
        float gO = lavaPlates( qp / ${LAVA.melt.raft.toFixed(1)} + 51.0, idO ) * ${LAVA.melt.raft.toFixed(1)};
        float skinO = lavaFbm( q * 0.22 + 5.0 );
        // No two tears of one width: here a hair, there a gap (the sheet critic, sheet 61: "straps of even width, like giraffe skin").
        float tearO = ( ${LAVA.melt.tear[0].toFixed(2)} + ${LAVA.melt.tear[1].toFixed(2)} * vent ) * ( 0.12 + 2.6 * skinO * skinO ) * ( 0.55 + 0.9 * lavaFbm( q * 0.9 + 17.0 ) );
        float crackO = 1.0 - smoothstep( tearO * 0.1, tearO, gO );
        float bareO = smoothstep( ${LAVA.melt.bare.toFixed(2)}, ${(LAVA.melt.bare + 0.1).toFixed(2)}, idO + 0.5 * ( swirl - 0.5 ) );
        raftHeat = ( ${LAVA.melt.dark[0].toFixed(3)} + ${LAVA.melt.dark[1].toFixed(3)} * idO ) * ( 0.6 + 0.8 * skinO ) + 0.24 * exp( - max( gO - tearO, 0.0 ) / ${LAVA.melt.edge.toFixed(1)} );
        lavaTearCore = ( 1.0 - smoothstep( 0.0, ${LAVA.melt.thread[0].toFixed(2)} * tearO, gO ) ) * ( 1.0 - bareO ) * smoothstep( 0.5, 1.0, tearO );
        return max( crackO, bareO );
      }
      void main() {
        float d = abs( vLava.x );
        float half_ = vLava.z;
        // What the band beside the finishing cut leaves of it here.
        float keep = lavaCut( vAt );
        // The edge of the lava: the lips of the channel, and past them lobes that grow with the spill.
        float lobe = lavaFbm( vAt * 0.011 + 3.7 );
        lobe = smoothstep( 0.28, 0.78, lobe );
        float crinkle = ( lavaFbm( vAt * 0.07 ) - 0.5 ) * 9.0 * uSpill;
        float full = smoothstep( 0.82, 1.0, uFill );
        float edge = half_ + full * ( 2.5 + vLava.w * uSpill * ( 0.16 + 0.84 * lobe ) + crinkle ) + vSunk * ( vLava.w + 150.0 ) * ( 0.55 + 0.45 * lobe ) * step( 0.5, uLava );
        edge = mix( edge, half_, vRaised );
        // The day back (the Builder, 4:50 PM MT: the floor outside the cut pale as on the approved picture): what has spilt over the lips and
        // what stands over a sunk slab draws back into its channel as the room clears, and leaves a faint stain where it lay.
        float wet = edge;
        edge = mix( edge, half_ + 2.5 * full * ( 1.0 - vRaised ), uDay * ( 1.0 - step( 0.5, uSunk ) ) );
        // A joint by day is no wider than the channels that meet in it: a disc wider than they are reads as a coin laid on the seams.
        edge = mix( edge, min( edge, ${(ARENA.seamHalf + LAVA_DAY.joint).toFixed(1)} ), uDay * uRound * ( 1.0 - step( 0.5, uSunk ) ) );
        // A sunk pool has a broken lip and spills nothing.
        if ( uSunk > 0.0 ) edge = half_ * ( 1.0 + 0.44 * ( lavaFbm( vAt * 0.03 + 1.3 ) - 0.5 ) + 0.1 * ( lavaNoise( vAt * 0.16 ) - 0.5 ) );
        // The day back (the Builder, 5:41 PM MT: "not flat black discs. Rough grey crust, broken at the edge, with a thin ember rim"):
        // a pool in its hole stays to the end and only its glow cools. By day its crust is grey and its edge is broken off in pieces.
        float poolDay = ${LAVA_DAY.pool.toFixed(2)} * uDay * step( 0.5, uSunk );
        float idE;
        float gE = lavaPlates( vAt / ${LAVA_DAY.piece.toFixed(1)}, idE );
        edge -= poolDay * half_ * ${LAVA_DAY.broken.toFixed(2)} * idE * idE;
        float inside = edge - d;
        // The rim under a pool's lip is embers, not a drawn outline: it glows in short stretches only, each of them grains of different heat.
        float rimDay = smoothstep( ${LAVA_DAY.rim[0].toFixed(2)}, ${LAVA_DAY.rim[1].toFixed(2)}, lavaNoise( mat2( 0.8, 0.6, -0.6, 0.8 ) * vAt * 0.07 + 5.0 ) ) * ( 0.35 + 0.65 * smoothstep( 0.3, 0.7, lavaNoise( mat2( 0.6, -0.8, 0.8, 0.6 ) * vAt * 0.42 + 2.0 ) ) );
        // The banks of a channel are not ruled lines: here and there a piece is broken out of the lip, the channel is a little wider or
        // narrower, and where the lava has stood high its crust lies out over the lip. Not near a joint, not on an edge that stands up.
        float sideB = step( 0.0, vLava.x );
        float banksB = uLava * ( 1.0 - uRound ) * ( 1.0 - step( 0.5, uSunk ) ) * ( 1.0 - vRaised ) * ( 1.0 - vSunk ) * smoothstep( 0.35, 0.9, vEnd );
        float pastB = d - half_;
        float idC = 0.0;
        float chunkB = 0.0;
        if ( banksB > 0.0 && pastB > 0.0 && pastB < ${(2.5 * LAVA.banks.chunk[0]).toFixed(1)} ) chunkB = banksB * lavaBite( vec2( pastB / ${LAVA.banks.chunk[0].toFixed(1)}, vLava.y / ${LAVA.banks.chunk[1].toFixed(1)} ), sideB, idC );
        float wideB = banksB * ${LAVA.banks.wide.toFixed(1)} * smoothstep( 0.35, 0.75, lavaNoise( vec2( vLava.y * 0.011, 5.0 + 9.0 * sideB ) ) );
        // Only a channel has banks. A pool in its hole has a broken lip that lies inside its half width: there the distance past the half width is under 0, and
        // without this the bite painted the bed's orange out to the half width, a flat round with a hard rim by day (seen on film
        // frames 10176 and 10248 of the tree /tmp/c8s-j15, not in the join cb4be3a6).
        float biteB = banksB > 0.0 ? max( chunkB, smoothstep( 0.0, 0.9, wideB - pastB ) ) : 0.0;
        float hangAt = smoothstep( ${LAVA.banks.hang.at[0].toFixed(2)}, ${LAVA.banks.hang.at[1].toFixed(2)}, lavaNoise( vec2( vLava.y * ${LAVA.banks.hang.every.toFixed(3)}, 71.0 + 13.0 * sideB ) ) );
        float hangB = banksB * smoothstep( ${LAVA.river.from[0].toFixed(2)}, ${LAVA.river.from[1].toFixed(2)}, vFill ) * hangAt * ( ${LAVA.banks.hang.reach.toFixed(1)} * ( 0.6 + 0.6 * lavaNoise( vAt * 0.13 + 8.0 ) ) + 0.8 * ( lavaNoise( vAt * 0.6 + 4.0 ) - 0.5 ) );
        // What the lava does to the floor beside it: it chars a rim and throws its light, more as the room darkens.
        if ( inside < 0.0 ) {
          if ( uPass > 0.5 ) discard;
          float away = -inside;
          // Premultiplied: what of the bank lies over the floor here.
          vec4 bankC = vec4( 0.0 );
          if ( biteB > 0.0 ) {
            // A bite: the slab's top is gone here. On the bank between the lens and the channel more of the bank's still crust shows,
            // embers in its cracks and the melt's glow on it toward the channel. On the far bank the lens looks at the bite's back: the
            // channel's own wall, set back, with the lava's light on it toward its foot.
            float upB = smoothstep( 0.3, ${LAVA.river.from[1].toFixed(2)}, vFill );
            float seenB = smoothstep( 0.2, 0.8, dot( vOut.xy, vec2( ${LAVA_DAY.lit[0].toFixed(3)}, ${LAVA_DAY.lit[1].toFixed(3)} ) ) * 0.5 + 0.5 );
            float idN;
            float gN = lavaPlates( vAt / 5.0 + 17.0, idN );
            float heatN = upB * ( 0.03 + 0.05 * idN + 0.3 * ( 1.0 - smoothstep( 0.03, 0.13, gN ) ) + 0.3 * exp( - pastB / 1.6 ) );
            vec3 cN = lavaRamp( clamp( heatN * ( 1.0 - 0.88 * uCool ), 0.0, 1.0 ) );
            vec3 wallN = vec3( 0.19, 0.095, 0.055 ) * ( 0.7 + 0.6 * idC ) * ( 0.75 + 0.5 * lavaNoise( vAt * 0.4 ) ) + vec3( 1.5, 0.42, 0.04 ) * 0.22 * upB * exp( - pastB / 2.2 ) * ( 1.0 - 0.9 * uCool ) * ( 1.0 - uDay );
            cN = mix( cN, wallN, seenB );
            // By day: the bed's own orange in the shade of the lip, as the channel has it.
            cN = mix( cN, vec3( ${LAVA_DAY.bed.map((v: number) => v.toFixed(3)).join(', ')} ) * ( 0.7 + 0.9 * seenB ), uDay );
            bankC = vec4( cN * biteB, biteB );
          }
          if ( banksB > 0.0 && pastB < hangB ) {
            // Crust that lies out over the lip: one rough dark body, embers at its channel side; grey by day.
            vec3 cH = vec3( 0.1, 0.07, 0.058 ) * ( 0.6 + 0.8 * lavaFbm( vAt * 0.21 + 2.0 ) ) * ( 1.0 - 0.4 * uRoom );
            cH += vec3( 1.5, 0.4, 0.04 ) * 0.3 * smoothstep( 0.55, 0.8, lavaNoise( vAt * 0.5 + 6.0 ) ) * exp( - pastB / 2.5 ) * ( 1.0 - 0.9 * uCool ) * ( 1.0 - uDay );
            cH = mix( cH, vec3( ${LAVA_DAY.grey.map((v) => v.toFixed(3)).join(', ')} ) * ( 0.45 + 0.4 * lavaFbm( vAt * 0.21 + 2.0 ) ), uDay );
            float aH = ( 1.0 - bankC.a ) * smoothstep( 0.0, 1.3, hangB - pastB ) * keep;
            bankC += vec4( cH * aH, aH );
          }
          float lit = 0.25 + 0.75 * uRoom;
          float far = clamp( ( half_ + vLava.w + 150.0 - d ) / 110.0, 0.0, 1.0 );
          float glow = ( 0.5 * exp( -away / 9.0 ) + ( 0.07 * exp( -away / 42.0 ) + uJet * 0.3 * exp( -away / 85.0 ) ) * far * far * vEnd ) * lit * ( 1.0 - 0.7 * uCool ) * max( uFill, 0.16 * uGlow * ( 1.0 - uLava ) );
          float low = dot( vOut.xy, vec2( 0.55, -0.83 ) ) * 0.5 + 0.5;
          float charred = full * ( 0.62 * exp( -away / 3.0 ) + 0.3 * low * exp( -away / 8.0 ) );
          if ( uSunk > 0.0 ) {
            // The lava lies below the floor: it lights the hole's wall, and the floor round it only softly and widely, with no bright ring.
            glow = ( 0.1 * exp( -away / 12.0 ) + ( 0.1 * exp( -away / 60.0 ) + uJet * 0.3 * exp( -away / 85.0 ) ) * far * far ) * lit * ( 1.0 - 0.7 * uCool );
            // By day the wide soot round the hole is gone and a narrow dark lip is left: the floor round a pool is pale.
            charred = 0.7 * exp( -away / 4.0 ) * ( 1.0 - 0.45 * poolDay ) + 0.4 * exp( -away / 16.0 ) * ( 0.4 + 0.6 * lobe ) * ( 1.0 - poolDay );
          }
          // The river's own light on the floor along its bank: a band, not a round patch. Strongest beside the open melt and the bright
          // thread, dim beside a crowd of rafts; close under the lip the single rafts that ride along this bank tell, and the still shelf
          // of crust there, where it is wide, keeps the light off the lip. It drifts down the bank with the rafts.
          float riverF = smoothstep( ${LAVA.river.from[0].toFixed(2)}, ${LAVA.river.from[1].toFixed(2)}, vFill ) * ( 1.0 - smoothstep( 0.84, 0.96, uFill ) ) * ( 1.0 - uRound ) * ( 1.0 - step( 0.5, uSunk ) ) * ( 1.0 - vSunk ) * uLava;
          if ( riverF > 0.0 ) {
            float sideF = vLava.x < 0.0 ? -1.0 : 1.0;
            float goF = vLava.y - ${LAVA.river.speed.toFixed(1)} * uTime;
            float wideF = lavaRiverLight( vLava.y, sideF, uTime );
            float crowdF = lavaRiverCrowd( goF );
            float idF, idG;
            lavaPlates( vec2( sideF * 0.55 * half_ / ${LAVA.river.raft[0].toFixed(1)}, ( goF - 4.5 ) / ${LAVA.river.raft[1].toFixed(1)} ), idF );
            lavaPlates( vec2( sideF * 0.55 * half_ / ${LAVA.river.raft[0].toFixed(1)}, ( goF + 4.5 ) / ${LAVA.river.raft[1].toFixed(1)} ), idG );
            float cut = 1.0 - ${LAVA.river.rafts.toFixed(2)} - 0.6 * ( crowdF - 0.5 );
            float raftF = 0.5 * ( step( cut, idF ) + step( cut, idG ) );
            float shelfF = lavaFbm( vec2( vLava.y * 0.028, 3.0 + 9.0 * step( 0.0, vLava.x ) ) );
            float closeF = ( 1.0 - ${LAVA.river.band.raft.toFixed(2)} * raftF ) * ( 1.3 - 0.75 * shelfF );
            glow += riverF * wideF * lit * ( 1.0 - 0.7 * uCool ) * ( ${LAVA.river.band.lip[0].toFixed(3)} * closeF * exp( -away / ${LAVA.river.band.lip[1].toFixed(1)} ) + ( 0.4 + 0.6 * vEnd ) * ( ${LAVA.river.band.mid[0].toFixed(3)} * exp( -away / ${LAVA.river.band.mid[1].toFixed(1)} ) + ${LAVA.river.band.out[0].toFixed(3)} * far * exp( -away / ${LAVA.river.band.out[1].toFixed(1)} ) ) );
          }
          // The day back: the lava throws no light on the floor beside it.
          glow *= ( 1.0 - vRaised ) * keep * ( 1.0 - uDay );
          charred *= ( 1.0 - vRaised ) * keep;
          // By day the soot lip beside a channel is all but gone (a dark line outside the bright lip made a pipe of the channel), and the
          // lip that glows throws a little of its orange on the slab's edge beside it, as on the approved picture.
          float open_ = 1.0 - step( 0.5, uSunk );
          charred *= 1.0 - ${LAVA_DAY.lipSoot.toFixed(2)} * uDay * open_;
          float glowDay = ${LAVA_DAY.edgeGlow.toFixed(2)} * exp( -away / ${LAVA_DAY.edgeReach.toFixed(1)} ) * smoothstep( 0.2, 0.8, dot( vOut.xy, vec2( ${LAVA_DAY.lit[0].toFixed(3)}, ${LAVA_DAY.lit[1].toFixed(3)} ) ) * 0.5 + 0.5 ) * uDay * uLava * open_ * ( 1.0 - uRound ) * ( 1.0 - vRaised ) * keep;
          // The stain is a rim beside the channel or the pool that fades out over the floor, not a grey laid over the whole slab the flood stood on:
          // the floor outside the cut is pale as on the approved picture (the Builder, 4:50 PM MT).
          // No stain round the words over the button (the Builder, 5:41 PM MT: nothing lies across them, dark or pale).
          vec2 offW = max( vec2( ${wx(wordsBox().x0).toFixed(1)}, ${wy(wordsBox().y1).toFixed(1)} ) - vAt, vAt - vec2( ${wx(wordsBox().x1).toFixed(1)}, ${wy(wordsBox().y0).toFixed(1)} ) );
          float clearW = smoothstep( ${WORDS.off.toFixed(1)}, ${(WORDS.off + WORDS.soft).toFixed(1)}, length( max( offW, 0.0 ) ) );
          charred = max( charred, ${LAVA_DAY.stain.toFixed(2)} * uDay * smoothstep( 0.0, 10.0, wet - d ) * ( 0.4 + 0.6 * lobe ) * keep * clearW * exp( - max( away, 0.0 ) / ${LAVA_DAY.stainReach.toFixed(1)} ) );
          gl_FragColor = bankC + ( 1.0 - bankC.a ) * vec4( vec3( 1.9, 0.52, 0.05 ) * glow + vec3( 1.0, 0.34, 0.035 ) * glowDay, charred );
          if ( gl_FragColor.a + glow + glowDay < 0.004 ) discard;
          return;
        }
        if ( uSunk > 0.0 && inside < vWall.x ) {
          // The far wall of the hole: dark clay at the lip, lit orange toward the lava at its foot, in rough courses.
          float down = inside / max( vWall.x, 1.0 );
          float course = lavaFbm( vec2( vLava.y * 0.05, down * 3.0 + 2.0 ) );
          vec3 wall = mix( vec3( 0.04, 0.03, 0.027 ), vec3( 0.17, 0.085, 0.05 ), course ) * ( 1.0 - 0.5 * uRoom );
          wall += vec3( 1.5, 0.42, 0.04 ) * pow( down, 1.7 ) * ( 0.5 + 0.5 * course ) * ( 1.0 - 0.9 * uCool ) * keep * ( 1.0 - uDay );
          // By day the wall is clay in daylight, and at its foot, where the crust meets it, embers still glow here and there.
          wall += vec3( 0.2, 0.15, 0.12 ) * ( 0.5 + 0.5 * course ) * ( 1.0 - down ) * poolDay;
          wall += vec3( 1.0, 0.34, 0.035 ) * ${LAVA_DAY.ember.toFixed(2)} * poolDay * pow( down, 3.0 ) * rimDay * keep;
          gl_FragColor = vec4( wall * smoothstep( 0.0, 2.0, inside ), 1.0 );
          return;
        }
        // 0 at the edge, 1 over the channel.
        float core = 1.0 - smoothstep( half_ * 0.5, half_ + 16.0, d );
        float span = clamp( inside / max( 1.0, edge - half_ ), 0.0, 1.0 );
        // The lava runs along its channel, fastest in the middle; what has spilt creeps outward.
        vec2 along = vOut.zw;
        vec2 run = along * uTime * uFlow * ( 0.25 + 0.75 * core ) + vOut.xy * uTime * uCreep * ( 1.0 - core );
        // A sunk pool does not run anywhere: it churns where it lies.
        if ( uSunk > 0.0 ) run = vec2( 0.0 );
        vec2 q = vAt - run;
        q += 7.0 * vec2( lavaNoise( q * 0.03 + uTime * 0.11 ), lavaNoise( q * 0.03 + 9.1 - uTime * 0.09 ) );
        float swirl = lavaFbm( q * 0.045 + vec2( uTime * 0.2, 0.0 ) );
        // The hot line: the fastest of the flow, wandering from lip to lip along the channel; in a round body it is the middle.
        float wander = half_ * 0.62 * ( 2.0 * lavaNoise( vec2( vLava.y * 0.014 - uTime * 0.16, vLava.z * 3.1 ) ) - 1.0 );
        float off = mix( abs( vLava.x - wander ), d * 0.45, uRound );
        // Not a ruled line (the sheet critic, sheet 60): it is wide here and a hair there, bright in stretches and nearly out between
        // them (LAVA.line), and both drift down the channel.
        float lineW = ${LAVA.line.wide[0].toFixed(1)} + ${(LAVA.line.wide[1] - LAVA.line.wide[0]).toFixed(1)} * pow( lavaNoise( vec2( vLava.y * 0.023 + 3.0 - uTime * 0.07, vLava.z * 5.3 ) ), 2.0 );
        float lineK = ${LAVA.line.least.toFixed(2)} + ${(1 - LAVA.line.least).toFixed(2)} * smoothstep( 0.3, 0.72, lavaNoise( vec2( vLava.y * 0.012 - uTime * 0.12, 9.0 + vLava.z * 2.7 ) ) );
        float line = exp( -off * off / lineW ) * lineK * ( 1.0 - uCool );
        // No line on a pool or on what stands over a sunk slab (the sheet critic, sheet 63: "The line off the pool"): it is the fastest
        // of a channel's flow, and a pool does not run.
        line *= ( 1.0 - step( 0.5, uSunk ) ) * ( 1.0 - vSunk );
        float lip = smoothstep( half_ * 0.4, half_, d ) * step( d, half_ + 1.0 );
        // Vents: the few places where the lava lies open. The hot line of a channel, the foot of a jet while it stands,
        // and here and there a stretch of what has spilt. Everywhere else it is dark crust.
        // The hot spots travel; near the middle of the floor, under the boss, the crust is thinner.
        float mid = 1.0 - smoothstep( 150.0, 470.0, length( vAt - uMid ) );
        float vent = smoothstep( 0.6 - 0.08 * mid, 0.82 - 0.05 * mid, lavaFbm( q * 0.0065 + 11.0 + vec2( uTime * 0.21, - uTime * 0.13 ) ) ) * ( 1.0 - 0.7 * core );
        vent = max( vent, line * core );
        vent = max( vent, uRound * uJet * ( 1.0 - smoothstep( half_ * 0.4, half_ * 1.5, d ) ) );
        // The middle of a sunk pool lies open: a bright heart with a ragged shore of crust round it.
        // Not a plate of one colour: floes of crust drift in it, each plate open or closed by its own number.
        if ( uSunk > 0.0 ) vent = max( vent, 0.9 * ( 1.0 - smoothstep( half_ * 0.2, half_ * 0.72, d + ( swirl - 0.5 ) * half_ * 0.6 ) ) );
        vent *= 1.0 - 0.8 * uCool;
        // How young the lava is here: fresh by its channel and at a vent, old and cold toward the edge of what has spilt.
        float young = clamp( 0.06 + 0.62 * span * span + 0.85 * vent, 0.0, 1.0 ) * ( 1.0 - 0.5 * uCool );
        // Plates of crust: large, of uneven size, and broken once more only where the lava is young.
        float idL, idM;
        vec2 qp = q + 30.0 * ( vec2( lavaNoise( q / 120.0 + 4.0 ), lavaNoise( q / 120.0 + 17.0 ) ) - 0.5 );
        float gL = lavaPlates( qp / uPlates.x, idL ) * uPlates.x;
        float gM = lavaPlates( ( qp + 40.0 ) / uPlates.y, idM ) * uPlates.y;
        float gap = gL;
        float id = idL;
        if ( young + ( idL - 0.5 ) * 0.5 > 0.6 ) { gap = min( gap, gM ); id = fract( idL + idM ); }
        // Open lava only at the heart of a vent; the crust is whole elsewhere.
        float crust = 1.0 - smoothstep( 0.78, 0.97, vent + 0.2 * ( id - 0.5 ) );
        // The seams between the plates: wide and open where the lava is young, a hairline or closed where it is old.
        float wide = ( 0.7 + uPlates.z * young * young ) * ( 0.55 + 0.9 * lavaNoise( q / 70.0 + 2.0 ) );
        float crack = 1.0 - smoothstep( wide * 0.4, wide, gap );
        // The edge of a plate glows from the seam beside it and cools to near black toward its middle.
        float edgeGlow = exp( - max( gap - wide, 0.0 ) / ( 4.0 + 10.0 * young ) );
        float fine = 0.0;
        // Each plate has its own dark; the old ones are the darkest.
        float plate = 0.015 + 0.05 * id + ( 0.1 + 0.26 * young ) * edgeGlow * ( 0.3 + 0.7 * young );
        float heat = mix( 0.6 + 0.24 * swirl + 0.12 * core, plate, crust );
        // The seams breathe: each plate's edge brightens and dulls in its own time. Dull red far out, white-yellow where it is young.
        float breath = 0.8 + 0.2 * sin( uTime * 2.6 + id * 37.0 );
        heat = max( heat, crack * breath * ( 0.2 + 0.8 * young ) * ( 1.0 - 0.5 * uCool ) );
        // Thin and yellow-white in its middle, deep red at once beside it: not a broad orange strap (the sheet critic, sheet 61).
        heat = mix( heat, max( heat, 0.4 + 0.55 * line ), smoothstep( 0.25, 0.6, line ) * core );
        // Bubbles: they swell where the crust is thin and burst bright.
        heat = max( heat, lavaBubbles( q, uTime ) * ( 0.25 + 0.75 * max( vent, core * 0.6 ) ) * ( 1.0 - uCool ) );
        // A darker edge under the lips.
        heat *= 1.0 - 0.45 * lip * ( 1.0 - crack );
        // Under the near lip of a sunk pool the lava lies in its shadow.
        if ( uSunk > 0.0 ) heat *= 1.0 - 0.6 * exp( - inside / ( 3.0 + 0.5 * vWall.y ) );
        // The rim: a dark rolled edge with the room's light on the side that faces it, so the lava has a height.
        float rim = 1.0 - smoothstep( 0.0, 5.0, inside );
        heat *= 1.0 - 0.94 * rim * full;
        heat *= 0.62 + 0.38 * vFill;
        // Open melt is no plate of one colour: a thin skin lies on it, torn into rafts with a glowing
        // edge, the melt bright in the tears between them, and here and there a raft has gone under and the melt lies bare (LAVA.melt).
        // Only on the open melt: the crust, the hot line and the river stay as they are. Too far from the lens to be told apart it is left out.
        float meltK = ( 1.0 - crust ) * ( 1.0 - smoothstep( 0.25, 0.6, line ) * core ) * uLava * ( 1.0 - uDay )
          * smoothstep( ${LAVA.melt.from[0].toFixed(2)}, ${LAVA.melt.from[1].toFixed(2)}, 1.0 / max( 0.7071 * length( fwidth( vAt ) ), 1e-4 ) );
        // How far a raft's dark middle lies here (0 none, 1 all of it): there the colour goes under the ramp's own floor, to near black.
        float raftDark = 0.0;
        if ( meltK > 0.0 ) {
          float raftO;
          float openO = lavaRafts( qp, q, vent, swirl, raftO );
          // The melt in a tear is red to orange, never yellow: the yellow is the hot line's and the bubbles'.
          heat = mix( heat, mix( raftO, min( heat, ${LAVA.melt.hot[0].toFixed(2)} + ${LAVA.melt.hot[1].toFixed(2)} * swirl + 0.1 * vent ), openO ), meltK );
          raftDark = meltK * ( 1.0 - openO ) * ( 1.0 - smoothstep( 0.06, 0.3, raftO ) );
        }
        // The river: where the channel stands nearly full before the table's own brim its surface is seen, and it runs. Still shelves of
        // crust at both banks with a ragged edge, the melt between them brightest in its fastest thread, which wanders from bank to bank,
        // darker and cooler toward the banks, and rafts of dark crust that drift down it, crowded here and few there.
        float river = smoothstep( ${LAVA.river.from[0].toFixed(2)}, ${LAVA.river.from[1].toFixed(2)}, vFill ) * ( 1.0 - smoothstep( 0.84, 0.96, uFill ) ) * ( 1.0 - uRound ) * ( 1.0 - step( 0.5, uSunk ) ) * ( 1.0 - vSunk ) * step( d, half_ + 1.0 ) * uLava * ( 1.0 - uDay );
        if ( river > 0.0 ) {
          float across = vLava.x / half_;
          float way = vLava.y;
          float thread = ${LAVA.river.thread.toFixed(2)} * lavaRiverThread( way );
          float offT = across - thread;
          float fast = clamp( 1.0 - 1.15 * offT * offT, 0.0, 1.0 );
          // The banks: each has its own shelf, wider here and narrower there, its edge broken.
          float bankSide = step( 0.0, across );
          float shelf = ${LAVA.river.shelf[0].toFixed(2)} + ${(LAVA.river.shelf[1] - LAVA.river.shelf[0]).toFixed(2)} * lavaFbm( vec2( way * 0.028, 3.0 + 9.0 * bankSide ) );
          float bankIn = abs( across ) - ( 1.0 - shelf ) + 0.1 * ( lavaNoise( vec2( way * 0.33, 4.0 + 9.0 * bankSide ) ) - 0.5 );
          float bank = smoothstep( -0.03, 0.05, bankIn );
          float idB;
          float gB = lavaPlates( vec2( vLava.x / 5.0, way / 9.0 ) + 17.0, idB );
          float crackB = 1.0 - smoothstep( 0.03, 0.13, gB );
          float heatB = 0.03 + 0.05 * idB + 0.3 * crackB * ( 0.35 + 0.65 * breath ) + 0.4 * exp( - max( bankIn, 0.0 ) * half_ / 0.9 );
          // The rafts ride the stream.
          float go = way - ${LAVA.river.speed.toFixed(1)} * uTime;
          float idR;
          // No two alike: their outlines are pushed about, and a raft is rounded off inside its cell, so that open melt lies between them.
          vec2 push = vec2( lavaNoise( vec2( go * 0.05, vLava.x * 0.2 ) ), lavaNoise( vec2( go * 0.05 + 7.0, vLava.x * 0.2 + 3.0 ) ) ) - 0.5;
          float gR = lavaPlates( vec2( vLava.x / ${LAVA.river.raft[0].toFixed(1)}, go / ${LAVA.river.raft[1].toFixed(1)} ) + 0.8 * push, idR ) * ${LAVA.river.raft[0].toFixed(1)};
          float crowd = lavaRiverCrowd( go );
          float raft = step( 1.0 - ${LAVA.river.rafts.toFixed(2)} - 0.6 * ( crowd - 0.5 ), idR ) * smoothstep( 0.7, 1.7, gR - 1.0 * lavaNoise( vec2( go * 0.21, vLava.x * 0.5 ) ) );
          float heatR = 0.015 + 0.035 * idR + 0.24 * exp( - max( gR - 1.7, 0.0 ) / 0.55 );
          // Between them small pieces of crust, duller than black: they have just broken off.
          float idS;
          float gS = lavaPlates( vec2( vLava.x / ${LAVA.river.bits[0].toFixed(1)}, ( go + 40.0 ) / ${LAVA.river.bits[1].toFixed(1)} ) - 0.6 * push, idS ) * ${LAVA.river.bits[0].toFixed(1)};
          float bit = step( 1.0 - ${LAVA.river.bits[2].toFixed(2)} * ( 0.4 + 1.2 * crowd ), idS ) * smoothstep( 0.35, 1.0, gS ) * ( 1.0 - raft );
          // The melt: threads of brighter and duller melt run along it, faster than the rafts; it swells and sinks slowly along its way.
          float fil = lavaFbm( vec2( vLava.x * 0.55, ( way - ${(LAVA.river.speed * LAVA.river.threads).toFixed(1)} * uTime ) * 0.034 ) );
          float swell = lavaRiverSwell( way, uTime );
          float melt = ${LAVA.river.melt[0].toFixed(2)} + ${LAVA.river.melt[1].toFixed(2)} * fast + 0.2 * ( fil - 0.5 ) + 0.12 * ( swell - 0.5 );
          // It wells up bright along the edge of a raft that it carries.
          melt += 0.07 * exp( - gR / 1.4 ) * ( 1.0 - raft );
          melt = mix( melt, 0.1 + 0.12 * idS, bit );
          float heatV = mix( mix( melt, heatR, raft ), heatB, bank );
          heat = mix( heat, min( heatV, ${LAVA.river.most.toFixed(2)} ), river );
        }
        // Before the slabs crack there is no lava: a dull glow from below, deep in the seam.
        heat = mix( ( 0.2 + 0.16 * swirl ) * uGlow * ( 1.0 - 0.8 * smoothstep( 0.0, half_, d ) ), heat, uLava );
        // The roar's shock blows the crust off: what its ring has just passed burns orange to yellow, the cracks brightest, and dies down.
        float flare = lavaFlare( vAt ) * uLava * ( 1.0 - 0.9 * rim * full );
        float calm = heat;
        // Blown off, the crust is not gone to a plate of one orange: what is left of it rides the melt as rafts that glow dull, and
        // the flare burns in the tears between them.
        float raftF = 0.0;
        float openF = flare > 0.0 ? lavaRafts( qp, q, max( vent, ${LAVA.melt.vent.toFixed(2)} ), swirl, raftF ) : 1.0;
        float threadF = flare > 0.0 ? lavaTearCore * smoothstep( ${(1 - LAVA.melt.thread[1] - 0.1).toFixed(2)}, ${(1 - LAVA.melt.thread[1] + 0.1).toFixed(2)}, lavaNoise( q / 46.0 + 23.0 ) ) : 0.0;
        // The hot line is open melt: thin, and it runs on over the rafts.
        openF = max( openF, smoothstep( 0.5, 0.75, line ) * core );
        // One net, not two (the sheet critic, sheet 61: "several straps drawn twice"; they were the calm crust's own seams and the rafts'
        // tears, each at a part of its strength while the flare died down): as soon as the flare is on the rafts are all there is, and
        // only how bright the tears burn goes with the flare.
        float blownK = smoothstep( 0.0, 0.3, flare );
        heat = mix( heat, mix( ${LAVA.melt.blown.toFixed(2)} + raftF, max( heat * mix( 0.5, 1.0, flare ), ${LAVA.melt.hot[0].toFixed(2)} + ${LAVA.melt.hot[1].toFixed(2)} * swirl + 0.1 * crack ), openF ), blownK );
        raftDark = max( raftDark, blownK * ( 1.0 - openF ) * ( 1.0 - smoothstep( 0.06, 0.3, raftF ) ) );
        // Died down: nothing of it brighter than a dull ember. In the band beside the cut: cold crust.
        heat *= ( 1.0 - 0.88 * uCool ) * mix( 0.06, 1.0, keep );
        vec3 c = lavaRamp( clamp( heat, 0.0, 1.0 ) ) * mix( 1.0, ${LAVA.melt.black.toFixed(2)}, raftDark );
        // The hottest of it goes from yellow toward white. Not the flare: that stays orange.
        c += vec3( 0.0, 0.2, 0.55 ) * smoothstep( 0.88, 1.0, calm ) * ( 1.0 - uCool ) * keep;
        c += vec3( 1.3, 0.36, 0.03 ) * flare * ( 0.45 + 0.55 * uRoom ) * keep * mix( ${LAVA.melt.dim.toFixed(2)}, ${LAVA.melt.glare.toFixed(2)}, openF );
        // The hot line: down the middle of a wide tear a thin thread burns pale yellow (never white), for as long as the flare burns.
        c = mix( c, vec3( 1.5, 1.08, 0.4 ), threadF * blownK * smoothstep( 0.03, 0.3, flare ) * keep * ( 1.0 - uCool ) );
        float facing = max( 0.0, dot( vOut.xy, vec2( -0.55, 0.83 ) ) );
        c += vec3( 0.17, 0.15, 0.14 ) * rim * full * facing * ( 1.0 - 0.6 * uRoom ) * smoothstep( 0.0, 1.5, inside );
        // The crust is rough: a grain on the dark plates.
        c *= 1.0 + ( lavaHash( floor( q * 1.3 ) ) - 0.5 ) * 0.5 * step( heat, 0.3 );
        // The day back: the crust is seen by daylight, dry and dark grey, each plate its own; and down the middle of its channel one
        // thin seam still glows orange (the approved picture's seams). Not in the band beside the cut, and not in a round body.
        c += vec3( 0.03, 0.029, 0.03 ) * ( 0.5 + 1.0 * id ) * ( 1.0 - 0.6 * crack ) * uDay * uLava;
        // In its channel the cold lava takes the floor's own seam orange back, plate by plate, dark only in its cracks: by day a seam
        // is an orange band as on the approved picture, not a black one. Beside the cut too: it is the floor's seam, not lava.
        // As on the approved picture a seam by day is a channel, not a painted stripe: a deep orange bed in the shade of its lips, and
        // along each lip a thin bright orange line, the brighter on the lip that faces the lens. No planks: the bed's plates hardly show.
        float bandDay = ( 1.0 - smoothstep( half_ + 2.5, half_ + 4.0, d ) ) * ( 1.0 - step( 0.5, uSunk ) ) * uDay * uLava * ( 1.0 - vSunk );
        // The line lies on the lip itself, right to the edge of the slab: a line set in from the edge with a dark margin outside it reads as the highlight on a pipe.
        float lipDay = smoothstep( half_ * ${LAVA_DAY.lip[0].toFixed(2)}, half_ * ${LAVA_DAY.lip[1].toFixed(2)}, d ) * ( 1.0 - 0.8 * uRound );
        float lowDay = dot( vOut.xy, vec2( ${LAVA_DAY.lit[0].toFixed(3)}, ${LAVA_DAY.lit[1].toFixed(3)} ) ) * 0.5 + 0.5;
        vec3 bedDay = vec3( ${LAVA_DAY.bed.map((v: number) => v.toFixed(3)).join(', ')} ) * ( 0.88 + 0.2 * id ) * ( 1.0 - 0.3 * crack ) * ( 0.62 + 0.38 * smoothstep( 0.0, half_ * 0.6, d ) );
        // As on the approved picture the far lip glows (its wall faces the lens); the bed darkens toward the near lip, whose wall hides it, as a recess does.
        lowDay = smoothstep( 0.2, 0.8, lowDay );
        vec3 lipCol = vec3( 1.0, 0.34, 0.035 ) * ( 0.1 + 1.0 * lowDay );
        lipDay *= 0.35 + 0.65 * lowDay;
        // Depth: the bed falls into shade toward the near lip, which stands between it and the lens, and takes the glow of the far lip on its other side.
        bedDay *= 1.0 + ( lowDay * 2.0 - 1.0 ) * ${LAVA_DAY.deep.toFixed(2)} * smoothstep( 0.0, half_ * 0.9, d ) * ( 1.0 - 0.7 * uRound );
        c = mix( c, mix( bedDay, lipCol, lipDay ), ${LAVA_DAY.band.toFixed(2)} * bandDay );
        float thin = ${LAVA_DAY.seam.toFixed(2)} * half_ + 0.6;
        float seamDay = exp( - ( vLava.x - 0.35 * wander ) * ( vLava.x - 0.35 * wander ) / ( thin * thin ) ) * ( 1.0 - uRound ) * keep * uDay * uLava * ( 1.0 - vSunk );
        // Down the middle of the bed only stretches of embers are left, not a drawn line.
        seamDay *= smoothstep( 0.48, 0.72, lavaNoise( vec2( vLava.y * 0.013, 7.7 + vLava.z ) ) );
        c = mix( c, vec3( 1.0, 0.4, 0.05 ) * ( 0.82 + 0.18 * swirl ) + vec3( 0.0, 0.16, 0.05 ) * seamDay * seamDay, ${LAVA_DAY.bright.toFixed(2)} * seamDay );
        // A pool by day: plates of rough grey crust, each its own grey, with a pale worn edge to each plate and dark cracks between
        // them. Toward the pool's edge the cracks open wide, so the crust lies there in broken pieces, and a thin rim of embers still
        // glows in them and under the lip, here and there, not as an unbroken ring. Never a flat black disc.
        float shore = 1.0 - smoothstep( 0.0, ${LAVA_DAY.shore.toFixed(2)} * half_, inside );
        float open = 1.0 + 4.5 * shore;
        float gapD = min( gap, gE * ${LAVA_DAY.piece.toFixed(1)} + 60.0 * ( 1.0 - shore ) );
        float crackD = 1.0 - smoothstep( 0.5 * open, 1.4 * open, gapD );
        float worn = smoothstep( 1.4 * open, 1.4 * open + 2.5, gapD ) * ( 1.0 - smoothstep( 1.4 * open + 2.5, 1.4 * open + 9.0, gapD ) );
        float rough = 0.6 * lavaFbm( vAt * 0.11 + 7.0 ) + 0.4 * lavaFbm( vAt * 0.035 + 2.0 );
        // Pits and blisters: small dark hollows in the crust, more of them on some plates than on others.
        float pits = smoothstep( 0.52, 0.8, 0.5 * lavaNoise( mat2( 0.8, 0.6, -0.6, 0.8 ) * vAt * 0.21 + 3.0 ) + 0.5 * lavaNoise( mat2( 0.6, -0.8, 0.8, 0.6 ) * vAt * 0.37 + 9.0 ) ) * ( 0.3 + 0.7 * fract( id * 7.3 ) );
        vec3 grey = vec3( ${LAVA_DAY.grey.map((v) => v.toFixed(3)).join(', ')} ) * ( 0.62 + 0.5 * fract( id + 0.6 * idE ) ) * ( 0.5 + 1.0 * rough );
        grey *= ( 1.0 + 0.34 * worn - 0.3 * exp( - inside / 5.0 ) ) * ( 1.0 - ${LAVA_DAY.pits.toFixed(2)} * pits );
        // Ridges: the crust froze in ropes, a light and a dark side to each.
        float ropes = lavaFbm( mat2( 0.8, 0.6, -0.6, 0.8 ) * vAt * vec2( 0.05, 0.22 ) + 30.0 * id );
        grey *= 0.82 + 0.36 * smoothstep( 0.3, 0.7, ropes );
        grey = mix( grey, vec3( 0.022, 0.018, 0.016 ), crackD );
        float patchy = smoothstep( 0.12, 0.4, lavaNoise( vAt * 0.045 + 5.0 ) );
        float ember = ${LAVA_DAY.ember.toFixed(2)} * keep * ( patchy * crackD * shore * ( 0.15 + 0.85 * smoothstep( 0.45, 0.75, lavaNoise( mat2( 0.6, -0.8, 0.8, 0.6 ) * vAt * 0.42 + 2.0 ) ) ) + rimDay * exp( - ( inside - 2.2 ) * ( inside - 2.2 ) / 2.2 ) );
        c = mix( c, grey, poolDay );
        c += vec3( 1.0, 0.34, 0.035 ) * ember * poolDay * ( 0.85 + 0.15 * sin( uTime * 2.1 + idE * 31.0 ) );
        // Over the joints and the pools the inside of a seam is drawn once more. By night it fades in from its lips, a river through a pool; by day it is
        // whole from lip to lip, a channel cut through the pool's crust (faded in from its lips it lay over the crust as a see-through ribbon).
        float cover = uPass > 0.5 ? smoothstep( mix( 2.0, 0.0, uDay ), mix( 8.0, 1.5, uDay ), inside ) : 1.0;
        // What has spilt over the lips is gone from the band beside the cut: the floor shows. In its channel it stays, cold.
        cover *= mix( 1.0, keep, smoothstep( half_, half_ + 8.0, d ) * ( 1.0 - uRound ) );
        // The joint's edge by day is soft: it is where channels meet, not a body of its own.
        cover *= 1.0 - uDay * uRound * ( 1.0 - step( 0.5, uSunk ) ) * smoothstep( ${(ARENA.seamHalf + LAVA_DAY.joint - 6).toFixed(1)}, ${(ARENA.seamHalf + LAVA_DAY.joint).toFixed(1)}, d );
        gl_FragColor = vec4( c * cover, cover );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}

function ribbons(): THREE.BufferGeometry {
  const half = ARENA.seamHalf
  const reach = LAVA.reach
  const cols = [-(half + reach + 150), -(half + reach + 75), -(half + reach), -(half + reach * 0.5), -(half + 12), -half, -half * 0.5, 0, half * 0.5, half, half + 12, half + reach * 0.5, half + reach, half + reach + 75, half + reach + 150]
  const pos: number[] = [], lava: number[] = [], out: number[] = [], end: number[] = [], index: number[] = [], slab: number[] = []
  // The lips twice: once as the edge of the lava in its channel, once as the edge of the slab.
  const lipL = cols.indexOf(-half), lipR = cols.indexOf(half)
  cols.splice(lipR, 0, half)
  cols.splice(lipL, 0, -half)
  const onSlab = cols.map((_, c) => c <= lipL || c >= lipR + 2)
  for (const seam of SEAMS) {
    const p = seam.points
    const base = pos.length / 3
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
      // In the arena's frame y points up the screen.
      const tx = (b.x - a.x) / l, ty = -(b.y - a.y) / l
      const nx = -ty, ny = tx
      for (const d of cols) {
        const c = pos.length / 3 - base - i * cols.length
        pos.push(wx(p[i]!.x) + nx * d, wy(p[i]!.y) + ny * d, 0)
        // Which slab it lies on: asked a little past the lip, on its own side.
        const off = Math.sign(d) * Math.max(Math.abs(d), half + 4)
        slab.push(onSlab[c] ? slabAt(p[i]!.x + nx * off, p[i]!.y - ny * off) : -1)
        lava.push(d, seam.along[i]!, half, reach)
        const s = d < 0 ? -1 : 1
        out.push(nx * s, ny * s, tx, ty)
        // The far light of a seam dies toward its two ends, where the joint throws its own.
        end.push(smooth(Math.min(seam.along[i]!, seam.length - seam.along[i]!) / 110))
      }
    }
    const n = cols.length
    for (let i = 0; i < p.length - 1; i++) {
      for (let c = 0; c < n - 1; c++) {
        // Nothing is drawn between the lava's edge and the slab's: there the slab's side shows.
        if (c === lipL || c === lipR + 1) continue
        const a = base + i * n + c, b = a + 1, d = a + n, e = d + 1
        index.push(a, d, b, b, d, e)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aLava', new THREE.Float32BufferAttribute(lava, 4))
  g.setAttribute('aOut', new THREE.Float32BufferAttribute(out, 4))
  g.setAttribute('aEnd', new THREE.Float32BufferAttribute(end, 1))
  g.setAttribute('aSlab', new THREE.Float32BufferAttribute(slab, 1))
  g.setIndex(index)
  return g
}

// A round of lava: the joints of the seams and the pools at the feet of the geysers. `r` is its channel, `reach` what it may spill.
// Smoke: soft balls, dark as the room is, lit from below where the lava is near.
// Smoke never lies over the picture as a sheet: a puff whose radius is more than the first share of half the picture's
// height thins, and at the second it is gone. Under every lens, read off the lens itself and not off frame numbers.
const SMOKE_NEAR = [0.1, 0.3] as const

// `ofJets`: the puffs carry their jet's foot and go down with it.
function smokeMaterial(ofJets = false): THREE.ShaderMaterial {
  return clearOfBar(new THREE.ShaderMaterial({
    uniforms: { uDim: { value: 1 }, uTime: { value: 0 }, uNear: { value: new THREE.Vector2(SMOKE_NEAR[0], SMOKE_NEAR[1]) } },
    vertexShader: /* glsl */ `
      uniform vec2 uNear;
      varying float vFace;
      varying vec3 vPuff;
      varying vec3 vAt;
      varying float vNear;
      ${ofJets ? JET_FOOT : ''}
      void main() {
        vec4 mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
        vec3 n = normalize( normalMatrix * mat3( instanceMatrix ) * normal );
        // How squarely the lens looks at this part of the puff, along its own line of sight: a puff off to one side of a wide lens goes out
        // toward its whole outline, not toward a line across it.
        vFace = projectionMatrix[ 3 ][ 3 ] == 0.0 ? abs( dot( n, normalize( mv.xyz ) ) ) : abs( n.z );
        vPuff = instanceColor.rgb;
        vAt = position;
        // How large the puff stands in the picture: its radius as a share of half the picture's height. A puff the lens
        // stands in or close to would lie over the picture as a sheet, so it thins as it grows there and is gone.
        vec4 mid = modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
        float wide = length( ( modelViewMatrix * instanceMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz );
        float share = projectionMatrix[ 3 ][ 3 ] == 0.0 ? wide * projectionMatrix[ 1 ][ 1 ] / max( - mid.z, 1e-3 ) : 0.0;
        vNear = ( 1.0 - smoothstep( uNear.x, uNear.y, share ) )${ofJets ? ' * footKeep()' : ''};
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDim, uTime;
      varying float vFace;
      varying vec3 vPuff;
      varying vec3 vAt;
      varying float vNear;
      ${NOISE}
      void main() {
        float grain = lavaFbm( vAt.xy * 2.2 + vPuff.b * 17.0 + vec2( 0.0, uTime * 0.2 ) );
        float soft = pow( vFace, 2.2 ) * ( 0.55 + 0.75 * grain );
        float a = clamp( soft * vPuff.r, 0.0, 1.0 ) * vNear;
        if ( a < 0.004 ) discard;
        vec3 c = vec3( 0.09, 0.082, 0.082 ) * ( 0.3 + 0.7 * uDim ) * ( 0.7 + 0.6 * grain );
        // The light of the lava from below: on the whole puff a little, on its rim and its folds more.
        c += vec3( 1.5, 0.42, 0.05 ) * vPuff.g * ( 0.05 + 0.5 * pow( 1.0 - vFace, 2.0 ) + 0.22 * ( 1.0 - smoothstep( 0.25, 0.5, grain ) ) );
        gl_FragColor = vec4( c * a, a );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false
  }))
}

function round(list: { x: number; y: number; r: number; reach: number }[]): THREE.BufferGeometry {
  const pos: number[] = [], lava: number[] = [], out: number[] = [], end: number[] = [], index: number[] = [], slab: number[] = []
  const spokes = 28
  for (const o of list) {
    // The rim twice: the lava's edge and the slab's.
    const rings = [0, o.r * 0.5, o.r, o.r, o.r + 12, o.r + o.reach * 0.5, o.r + o.reach, o.r + o.reach + 75, o.r + o.reach + 150]
    const base = pos.length / 3
    for (let k = 0; k < rings.length; k++) {
      for (let s = 0; s < spokes; s++) {
        const a = (s / spokes) * Math.PI * 2
        const cx = Math.cos(a), cy = Math.sin(a)
        pos.push(wx(o.x) + cx * rings[k]!, wy(o.y) + cy * rings[k]!, 0)
        const off = Math.max(rings[k]!, o.r + 4)
        slab.push(k >= 3 ? slabAt(o.x + cx * off, o.y - cy * off) : -1)
        lava.push(rings[k]!, a * o.r, o.r, o.reach)
        out.push(cx, cy, -cy, cx)
        end.push(1)
      }
    }
    for (let k = 0; k < rings.length - 1; k++) {
      if (k === 2) continue
      for (let s = 0; s < spokes; s++) {
        const a = base + k * spokes + s, b = base + k * spokes + ((s + 1) % spokes), d = a + spokes, e = b + spokes
        index.push(a, b, d, b, e, d)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aLava', new THREE.Float32BufferAttribute(lava, 4))
  g.setAttribute('aOut', new THREE.Float32BufferAttribute(out, 4))
  g.setAttribute('aEnd', new THREE.Float32BufferAttribute(end, 1))
  g.setAttribute('aSlab', new THREE.Float32BufferAttribute(slab, 1))
  g.setIndex(index)
  return g
}

// The jet of a geyser: liquid thrown up. A narrow shaft that flares at its foot, lumps that travel up it, and a head
// that spreads, splits into strands and bends over, so that it reads as a fountain and not as a tube.
// How near the lens a jet may stand: the share of the picture's width at which it begins to sink and at which it is
// down, and how wide a jet stands with its glow, as a multiple of its own width.
// `held`: the one jet that is held for both lenses of the slam is let stand wider (the Builder, 2:13 AM MT Dec 1: the rule that narrows a
// wide jet may be lifted for this one jet while it covers under a tenth of the frame): its own body's width at its foot as a share of
// the picture's width, at which it begins to sink and at which it is down.
// How far the head of a leaning jet stands off its foot, as a share of its full lean at that height (the stream bends over as it climbs).
const LEAN_HEAD = 0.8
export const JET_NEAR = { from: 0.065, gone: 0.1, wide: 2.2, held: [0.09, 0.1] as readonly [number, number] } as const
// The same rule for what a jet throws (its drops, its crown, its smoke): each carries its jet's foot (in the room of what
// stands) and its width, and goes down with it on the same frames.
const JET_FOOT = /* glsl */ `
  attribute vec4 aFoot;
  ${BAR_KEEP}
  float footKeep() {
    if ( projectionMatrix[ 3 ][ 3 ] != 0.0 || aFoot.w == 0.0 ) return 1.0;
    vec4 foot = modelViewMatrix * vec4( aFoot.xy, 0.0, 1.0 );
    // A width below 0 marks the jet that is held for both lenses of the slam: its own rule.
    float share = ${JET_NEAR.wide.toFixed(3)} * abs( aFoot.w ) * projectionMatrix[ 0 ][ 0 ] / ( 2.0 * max( - foot.z / foot.w, 1.0 ) );
    float stands = aFoot.w < 0.0 ? 1.0 - smoothstep( ${JET_NEAR.held[0].toFixed(4)}, ${JET_NEAR.held[1].toFixed(4)}, share * ${(2 / JET_NEAR.wide).toFixed(4)} ) : 1.0 - smoothstep( ${JET_NEAR.from.toFixed(4)}, ${JET_NEAR.gone.toFixed(4)}, share );
    return stands * barKeep( aFoot.xy, aFoot.z, share * ${(PAGE.w / 2).toFixed(1)}, vec2( ${ARENA.leanX.toFixed(5)}, ${ARENA.lean.toFixed(5)} ) - aFoot.xy / ${EYE.toFixed(1)} );
  }
`
const JET_SHAPE = /* glsl */ `
  #define JET_NEAR_FROM ${JET_NEAR.from.toFixed(4)}
  #define JET_NEAR_GONE ${JET_NEAR.gone.toFixed(4)}
  #define JET_NEAR_WIDE ${JET_NEAR.wide.toFixed(3)}
  uniform float uTime, uHeight, uWidth, uUp, uSeed, uHeld, uHead;
  uniform vec2 uLean;
  ${BAR_KEEP}
  // The half width of the jet at a height (0 to 1) and an angle, and how far its head has bent over, both in px.
  // Noise round the jet that closes on itself, so the column has no seam down one side.
  float jetRound( float a, float k, float along ) {
    return 0.5 * lavaNoise( vec2( cos( a ) * k + uSeed, along ) ) + 0.5 * lavaNoise( vec2( sin( a ) * k + uSeed * 1.7, along * 0.83 + 3.1 ) );
  }
  // A jet that would stand wider in the picture than a tenth of it (its glow counted) is too near the lens: it sinks
  // into its pool as the lens comes near, and rises again behind it. How much of it stands.
  float jetKeep() {
    if ( projectionMatrix[ 3 ][ 3 ] != 0.0 ) return 1.0;
    vec4 foot = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
    float share = JET_NEAR_WIDE * uWidth * projectionMatrix[ 0 ][ 0 ] / ( 2.0 * max( - foot.z / foot.w, 1.0 ) );
    // Nor does it stand near the health bar: it sinks before its line reaches the room kept clear round the bar.
    float stands = uHeld > 0.5 ? 1.0 - smoothstep( ${JET_NEAR.held[0].toFixed(4)}, ${JET_NEAR.held[1].toFixed(4)}, share * 2.0 / JET_NEAR_WIDE ) : 1.0 - smoothstep( JET_NEAR_FROM, JET_NEAR_GONE, share );
    return stands * barKeep( vec2( 0.0 ), uHeight, share * ${(PAGE.w / 2).toFixed(1)}, vec2( 0.0 ) );
  }
  // How far the jet has bent over at a height (px) and a share of its length: a thrown stream, upright at its foot.
  vec2 jetLean( float z, float v ) { return uLean * z * ( 0.35 + 0.65 * v ); }
  float jetWide( float a, float v ) {
    float lump = 0.5 + 0.75 * lavaNoise( vec2( uSeed * 3.1, v * 5.0 - uTime * 6.5 ) ) + 0.25 * lavaNoise( vec2( uSeed * 5.7, v * 13.0 - uTime * 11.0 ) );
    // (The gouts travel up it from above its foot: at the foot it flares into its pool and does not swell into a can.)
    lump = mix( 1.0, lump, smoothstep( 0.02, 0.26, v ) );
    // A ragged edge: the column is thrown liquid, not a pipe.
    float ragged = 0.45 + 1.1 * jetRound( a, 1.7, v * 9.0 - uTime * 8.0 );
    float head = smoothstep( 0.58, 1.0, v );
    return uWidth * smoothstep( 0.0, 0.5, jetKeep() ) * ( 0.3 - 0.1 * v + 0.7 * pow( 1.0 - v, 5.0 ) + 1.5 * head * head * uHead ) * lump * ragged;
  }
  float jetHigh( float a, float v ) {
    float head = smoothstep( 0.58, 1.0, v );
    return uHeight * uUp * jetKeep() * ( v - 0.38 * head * head * uHead * ( 0.5 + 1.0 * lavaNoise( vec2( a * 0.9 + uSeed * 2.3, uTime * 1.7 ) ) ) );
  }
  // The shaft snakes as it climbs: a wave that travels up it, none at its foot.
  vec2 jetSway( float v ) { return uWidth * ( 0.9 * v * v * vec2( sin( uTime * 6.3 + uSeed + v * 4.0 ), cos( uTime * 5.1 + uSeed * 1.7 + v * 3.0 ) ) + 0.3 * smoothstep( 0.04, 0.3, v ) * vec2( sin( v * 8.0 - uTime * 9.0 + uSeed * 2.0 ), cos( v * 6.5 - uTime * 7.5 + uSeed ) ) ); }
`

function jetStuff(): THREE.ShaderMaterial {
  return clearOfBar(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHeight: { value: 1 }, uWidth: { value: 1 }, uUp: { value: 0 }, uSeed: { value: 0 }, uHeld: { value: 0 }, uHead: { value: 1 }, uLean: { value: new THREE.Vector2(0, 0) } },
    vertexShader: /* glsl */ `
      varying vec2 vJet;
      varying float vFace;
      ${NOISE}
      ${JET_SHAPE}
      void main() {
        // position: a unit column, xy on the unit circle, z from 0 to 1.
        float v = position.z;
        float a = atan( position.y, position.x );
        vec3 p = vec3( position.xy * jetWide( a, v ) + jetSway( v ), jetHigh( a, v ) );
        p.xy += jetLean( p.z, v );
        vJet = vec2( a, v );
        vec4 mv = modelViewMatrix * vec4( p, 1.0 );
        vec3 n = normalize( normalMatrix * vec3( position.xy, 0.0 ) );
        vFace = projectionMatrix[ 3 ][ 3 ] == 0.0 ? abs( dot( n, normalize( mv.xyz ) ) ) : abs( n.z );
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uHeight, uUp, uSeed;
      varying vec2 vJet;
      varying float vFace;
      ${NOISE}
      void main() {
        float v = vJet.y;
        float run = v * uHeight * uUp / 26.0 - uTime * 9.0;
        float n = lavaFbm( vec2( vJet.x * 1.6 + uSeed, run ) );
        // Above its lower third the column breaks into a few strands with gaps between them, and each strand ends torn: no speckle.
        float ca = cos( vJet.x ), sa = sin( vJet.x );
        float strand = 0.5 * lavaNoise( vec2( ca * 2.3 + uSeed * 1.3, v * 1.5 - uTime * 1.1 ) ) + 0.5 * lavaNoise( vec2( sa * 2.3 + uSeed * 0.7, v * 1.9 - uTime * 1.3 ) );
        float torn = smoothstep( 0.3, 1.0, v );
        float gap = strand + 0.05 * n - ( torn * 0.78 - 0.1 );
        if ( gap < 0.0 ) discard;
        float streak = lavaFbm( vec2( vJet.x * 2.6 + uSeed, run * 0.3 ) );
        // Liquid that glows: seen through its middle it is white-yellow, toward its rim orange and then a deep red.
        float face = vFace * ( 0.86 + 0.28 * streak );
        // The pale core stands in its lowest third only; above that it is a deep orange (the Builder, 2:13 AM MT Dec 1: no pale paper flame).
        float third = 1.0 - smoothstep( 0.12, 0.32, v );
        // The upper body: a deep orange with a red rim, and bright veins that run along the flow: liquid, not one flat orange.
        vec3 body = mix( vec3( 0.4, 0.034, 0.004 ), vec3( 1.3, 0.21, 0.016 ), smoothstep( 0.0, 0.6, face ) );
        // (A vein is where the noise crosses its middle: a net of thin threads drawn out along the flow, at every height.)
        float weave = lavaFbm( vec2( vJet.x * 3.1 + uSeed * 1.9, run * 0.22 ) );
        float vein = 1.0 - smoothstep( 0.0, 0.07, abs( weave - 0.47 ) );
        body = mix( body, vec3( 2.2, 0.72, 0.06 ), 0.9 * vein * smoothstep( 0.15, 0.6, face ) );
        // Toward its head the thrown lava has begun to skin over: dark plates of crust with the hot body between them.
        // (The plates ride on the lava by their height in it, not by its run: they stay as it falls back.)
        float skin = smoothstep( 0.45, 0.53, lavaFbm( vec2( vJet.x * 2.6 + uSeed * 0.9, v * 9.0 - uTime * 1.2 + 7.0 ) ) ) * smoothstep( 0.38, 0.78, v );
        body = mix( body, vec3( 0.1, 0.014, 0.004 ), 0.8 * skin * ( 1.0 - vein ) );
        // Its foot: a red rim, orange flanks drawn out in brighter and duller streaks along the flow, and only then its pale middle: a round body of liquid under any lens, not a pale can.
        vec3 hot = mix( vec3( 0.75, 0.085, 0.008 ), vec3( 2.1, 0.6, 0.045 ), smoothstep( 0.0, 0.7, face ) ) * ( 0.6 + 0.5 * smoothstep( 0.34, 0.6, streak ) );
        hot = mix( hot, vec3( 2.3, 0.85, 0.07 ), 0.7 * vein * smoothstep( 0.2, 0.7, face ) );
        vec3 c = mix( body, hot, third );
        // (Pale only where the eye looks through its middle: its flanks stay orange, so it stands round and not as a pale sheet.)
        c = mix( c, vec3( 2.6, 1.9, 0.72 ), smoothstep( 0.7, 0.98, face ) * third );
        // Clots of cooler lava ride up in it (more of them above its pale foot), and its strands cool as they bend over.
        float clot = smoothstep( mix( 0.56, 0.7, third ), mix( 0.8, 0.86, third ), lavaNoise( vec2( vJet.x * 3.0 + uSeed * 2.0, run * 1.1 ) ) );
        c = mix( c, vec3( 0.5, 0.05, 0.006 ), 0.75 * clot * ( 1.0 - mix( 0.4, 0.6, third ) * face ) );
        c *= 1.0 - 0.3 * torn * ( 1.0 - face );
        // A strand cools to red at its torn edge: above its foot the edge is a darker red, so that each strand has a hot middle and a rim.
        c = mix( mix( vec3( 0.5, 0.05, 0.006 ), vec3( 0.8, 0.1, 0.01 ), third ), c, smoothstep( 0.0, mix( 0.09, 0.07, third ), gap ) );
        // Its root is the hottest of all.
        c += vec3( 1.3, 0.95, 0.4 ) * exp( -v * 7.0 ) * vFace * vFace * vFace;
        gl_FragColor = vec4( c, 1.0 );
      }`,
    // Drawn with the lava that lies, after whatever shades the room.
    transparent: true,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  }))
}

// The glow round a jet: the same body drawn wide and added to the picture, brightest where the eye looks through its
// middle and nothing at its rim, so the jet stands in its own light.
function jetGlowStuff(): THREE.ShaderMaterial {
  return clearOfBar(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHeight: { value: 1 }, uWidth: { value: 1 }, uUp: { value: 0 }, uSeed: { value: 0 }, uGlow: { value: 1 }, uHeld: { value: 0 }, uHead: { value: 1 }, uLean: { value: new THREE.Vector2(0, 0) } },
    vertexShader: /* glsl */ `
      varying float vFace;
      varying float vHigh;
      varying float vKeep;
      ${NOISE}
      ${JET_SHAPE}
      void main() {
        float v = position.z;
        float a = atan( position.y, position.x );
        vec3 p = vec3( position.xy * ( jetWide( 0.0, v ) * 0.6 + uWidth * 2.6 ) + jetSway( v ), jetHigh( 0.0, v ) * 1.04 );
        p.xy += jetLean( p.z, v );
        vHigh = v;
        vKeep = jetKeep();
        p.xy *= smoothstep( 0.0, 0.5, vKeep );
        vec4 mv = modelViewMatrix * vec4( p, 1.0 );
        vec3 n = normalize( normalMatrix * vec3( position.xy, 0.0 ) );
        // How squarely the lens looks at this side of it: along its own line of sight, not along the middle of the picture, so that the
        // glow of a jet that stands off to one side still goes out toward both of its edges.
        vFace = projectionMatrix[ 3 ][ 3 ] == 0.0 ? abs( dot( n, normalize( mv.xyz ) ) ) : abs( n.z );
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uGlow;
      varying float vFace;
      varying float vHigh;
      varying float vKeep;
      void main() {
        // Strongest round its pale foot; over the orange of its upper body it is weak and red, or it would bleach the jet to yellow.
        float k = pow( vFace, 5.0 ) * ( 1.0 - 0.75 * vHigh ) * ( 1.0 - smoothstep( 0.6, 1.0, vHigh ) ) * ( 1.0 - 0.6 * smoothstep( 0.16, 0.42, vHigh ) ) * uGlow * vKeep;
        if ( k < 0.002 ) discard;
        gl_FragColor = vec4( mix( vec3( 1.0, 0.36, 0.05 ), vec3( 1.0, 0.24, 0.025 ), smoothstep( 0.16, 0.42, vHigh ) ) * 0.5 * k, 1.0 );
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
    fog: false,
    side: THREE.FrontSide
  }))
}

// The light a jet throws on the floor round its foot: a round of orange added to the floor, strongest at the foot.
function jetFloorStuff(lift = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      varying vec3 vLit;
      void main() {
        vAt = position.xy;
        vLit = instanceColor.rgb;
        vec4 mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * mv;
        ${lift > 0 ? `// Hidden only by what stands more than so many px nearer along the line of sight.
        if ( projectionMatrix[ 3 ][ 3 ] == 0.0 ) {
          vec4 nearer = projectionMatrix * vec4( mv.xyz * max( 0.0, 1.0 - ${lift.toFixed(1)} / max( length( mv.xyz ), 1.0 ) ), 1.0 );
          gl_Position.z = nearer.z / nearer.w * gl_Position.w;
        }` : ''}
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vAt;
      varying vec3 vLit;
      void main() {
        float d = length( vAt );
        float k = pow( max( 0.0, 1.0 - d ), 2.2 );
        gl_FragColor = vec4( vLit * k, 1.0 );
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    fog: false
  })
}

// A drop of lava: a ball with a hot middle and a darker, redder rim, so that it reads as liquid and not as a cut-out.
// A thrown drop beside the lens would stand in the picture as a soft orange shape larger than the boss's head. It is not thinned to a
// pale ghost for that: it stays a drop and is drawn no larger in the picture than the first share (its radius as a share of half the
// picture's height), so it never reaches the second. Only a drop that would stand `DROP_GONE` large, the lens all but in its way, goes.
// The mark a drop leaves where it lands. rim: the least and most of its outline as a share of its round (lobed between them); soft: the
// share over which it goes out at that outline; core: how much of its heat shows through the crust away from a seam in it.
export const MARK = { rim: [0.55, 1], soft: 0.22, core: 0.55 } as const
export const DROP_NEAR = [0.022, 0.05] as const
export const DROP_GONE = [0.09, 0.2] as const
function dropStuff(): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false, transparent: true })
  m.onBeforeCompile = (shader) => {
    // A drop of liquid: a round head, and behind it a short tail that narrows a little and fades out. Its head is whole and round (it
    // is not drawn to a point from its front), its outline is soft, and its middle is yellow, never white.
    shader.vertexShader = 'varying float vDropFace;\nvarying float vDropTail;\nvarying float vDropNear;\n' + JET_FOOT + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n\t{\n\t\tvec4 dropMid = modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );\n\t\tfloat dropShare = projectionMatrix[ 3 ][ 3 ] == 0.0 ? length( ( modelViewMatrix * instanceMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz ) * projectionMatrix[ 1 ][ 1 ] / max( - dropMid.z / dropMid.w, 1e-3 ) : 0.0;\n\t\tvDropNear = ( 1.0 - smoothstep( ${DROP_GONE[0].toFixed(4)}, ${DROP_GONE[1].toFixed(4)}, dropShare ) ) * footKeep();\n\t\ttransformed *= min( 1.0, ${DROP_NEAR[0].toFixed(4)} / max( dropShare, 1e-5 ) );\n\t}\n` + '\ttransformed.xy *= mix( 0.22, 1.0, smoothstep( -0.9, 0.0, position.z ) );\n\tif ( position.z < 0.0 ) transformed.z *= 2.3;\n\tvDropTail = smoothstep( -0.95, 0.0, position.z );\n\t{ vec3 dropN = normalize( normalMatrix * mat3( instanceMatrix ) * normalize( position ) ); vDropFace = projectionMatrix[ 3 ][ 3 ] == 0.0 ? abs( dot( dropN, normalize( ( modelViewMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz ) ) ) : abs( dropN.z ); }')
    shader.fragmentShader = 'varying float vDropFace;\nvarying float vDropTail;\nvarying float vDropNear;\n' + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.a *= vDropTail * vDropNear * smoothstep( 0.03, 0.34, vDropFace );\n\tif ( diffuseColor.a < 0.004 ) discard;\n\tdiffuseColor.rgb *= mix( vec3( 0.3, 0.07, 0.03 ), vec3( 1.0, 0.95, 0.8 ), pow( vDropFace, 2.4 ) );\n\tdiffuseColor.rgb += vec3( 0.0, 0.34, 0.07 ) * pow( vDropFace, 4.0 );')
  }
  m.customProgramCacheKey = () => 'lava-drop-10'
  return m
}

// The floor under a ring of dust that runs out along it: a hot line at its front and the thin dust it trails behind. Its body of
// dust is the puffs.
function waveStuff(seed: number): THREE.ShaderMaterial {
  const W = LAVA.answer.wave
  return new THREE.ShaderMaterial({
    uniforms: { uRing: { value: new THREE.Vector4(0, 0, 1, 0) }, uTime: { value: 0 }, uSeed: { value: seed }, uDim: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 aRim;
      attribute vec4 aCarry;
      uniform vec4 uRing;
      uniform float uSeed;
      varying vec3 vRim;
      varying float vWhole;
      void main() {
        vWhole = aCarry.w;
        float ang = aRim.x, up = aRim.y;
        vec2 dir = vec2( cos( ang ), sin( ang ) );
        float wob = 1.0 + 0.05 * sin( ang * 5.0 + uSeed ) + 0.035 * sin( ang * 11.0 - uSeed * 2.3 ) + 0.02 * sin( ang * 23.0 + uSeed * 5.1 );
        vec3 p = vec3( uRing.xy + dir * uRing.z * wob * mix( 1.0 - ${W.skirt.toFixed(3)}, 1.02, up ), 1.2 ) + aCarry.xyz;
        // What stands leans as the pillars do.
        p.xy += ( vec2( ${ARENA.leanX.toFixed(5)}, ${ARENA.lean.toFixed(5)} ) - p.xy / ${EYE.toFixed(1)} ) * p.z;
        vRim = aRim;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform vec4 uRing;
      uniform float uTime, uSeed, uDim;
      varying vec3 vRim;
      varying float vWhole;
      ${NOISE}
      void main() {
        float arc = vRim.x * max( uRing.z, 60.0 );
        float up = vRim.y;
        float front = smoothstep( 0.8, 0.95, up ) * ( 1.0 - smoothstep( 0.965, 1.0, up ) );
        // Streaks that run the way the ring runs: the floor behind the front reads as swept.
        float n = lavaFbm( vec2( arc / 16.0 + uSeed * 2.0, up * 1.3 - uTime * 0.5 ) );
        // Dust on the floor: thickest right behind the front, thinning to nothing behind it.
        float a = uRing.w * ${W.dust.toFixed(3)} * pow( up, 1.8 ) * ( 1.0 - smoothstep( 0.95, 1.0, up ) ) * ( 0.25 + 0.75 * smoothstep( 0.25, 0.7, n ) );
        vec3 c = mix( vec3( 0.09, 0.07, 0.055 ), vec3( 0.34, 0.28, 0.22 ), n ) * ( 0.35 + 0.65 * uDim );
        // Its fire is torn into licks that stream back from the front, not one flat band.
        vec3 hot = vec3( 1.9, 0.62, 0.07 ) * front * ( 0.35 + 0.65 * lavaFbm( vec2( arc / 26.0, uTime * 3.0 ) ) ) * ( 0.3 + 0.7 * smoothstep( 0.3, 0.7, lavaFbm( vec2( arc / 8.0 + uSeed, up * 9.0 - uTime * 6.0 ) ) ) ) * uRing.w;
        float shown = smoothstep( ${W.clear[0].toFixed(1)}, ${W.clear[1].toFixed(1)}, uRing.z ) * smoothstep( 0.0, 1.0, vWhole );
        a *= shown;
        hot *= shown;
        if ( a < 0.003 && hot.r < 0.01 ) discard;
        gl_FragColor = vec4( c * a + hot, a );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}
// How near the lens a puff of the ring's dust may stand: its half width as a share of half the picture's height at which it begins to thin and at which it is gone.
const PUFF_NEAR = [0.3, 0.7] as const
// Between the lens and him: the cosine of the angle off the line of sight to him at which a nearer puff begins to thin and at which it is thinnest, and how much of it goes.
const PUFF_VEIL = [0.9, 0.975, 0.85] as const
// A card of a puff is gone when the lens looks along it closer than the first of these (the sine of the angle between the card and the line of sight) and whole from the second.
const PUFF_EDGE = [0.1, 0.4] as const
// The front of a ring of dust: one low wall that stands on its front line all the way round, with a billowed top, dark at its base and
// pale where its top catches the light, hot at its foot. It is what gives the ring an edge that runs; the puffs are the dust it leaves behind.
function wallStuff(seed: number): THREE.ShaderMaterial {
  const W = LAVA.answer.wave
  return new THREE.ShaderMaterial({
    uniforms: { uRing: { value: new THREE.Vector4(0, 0, 1, 0) }, uTime: { value: 0 }, uSeed: { value: seed }, uDim: { value: 1 }, uHigh: { value: W.wall[0] }, uHim: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      attribute vec3 aRim;
      attribute vec4 aCarry;
      uniform vec4 uRing;
      uniform float uSeed, uHigh;
      uniform vec3 uHim;
      varying vec3 vRim;
      varying float vKeep;
      void main() {
        float ang = aRim.x, up = aRim.y;
        vec2 dir = vec2( cos( ang ), sin( ang ) );
        float wob = 1.0 + 0.05 * sin( ang * 5.0 + uSeed ) + 0.035 * sin( ang * 11.0 - uSeed * 2.3 ) + 0.02 * sin( ang * 23.0 + uSeed * 5.1 );
        float tall = uHigh * ( 0.8 + 0.2 * sin( ang * 9.0 + uSeed * 1.7 ) );
        // It curls over a little the way it runs.
        vec3 p = vec3( uRing.xy + dir * uRing.z * wob * ( 1.0 + 0.05 * up * up ), 1.2 + up * tall ) + aCarry.xyz;
        // What stands leans as the pillars do.
        p.xy += ( vec2( ${ARENA.leanX.toFixed(5)}, ${ARENA.lean.toFixed(5)} ) - p.xy / ${EYE.toFixed(1)} ) * p.z;
        vRim = aRim;
        vec4 c4 = modelViewMatrix * vec4( p, 1.0 );
        vec3 c = c4.xyz / c4.w;
        vec4 h4 = modelViewMatrix * vec4( uHim, 1.0 );
        vec3 him = h4.xyz / h4.w;
        // Never a sheet over the lens, and never across him: where it stands nearer the lens than he does and close to the line of sight to him it thins to a veil.
        float between = smoothstep( ${PUFF_VEIL[0].toFixed(3)}, ${PUFF_VEIL[1].toFixed(3)}, dot( normalize( c ), normalize( him ) ) ) * step( length( c ), length( him ) );
        float share = projectionMatrix[ 3 ][ 3 ] == 0.0 ? tall * projectionMatrix[ 1 ][ 1 ] / max( - c.z, 1e-3 ) : 0.0;
        vKeep = ( 1.0 - ${PUFF_VEIL[2].toFixed(3)} * between ) * ( 1.0 - smoothstep( 0.22, 0.55, share ) ) * aCarry.w;
        gl_Position = projectionMatrix * vec4( c, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform vec4 uRing;
      uniform float uTime, uSeed, uDim;
      varying vec3 vRim;
      varying float vKeep;
      ${NOISE}
      void main() {
        float arc = vRim.x * max( uRing.z, 60.0 );
        float up = vRim.y;
        float big = lavaFbm( vec2( arc / 60.0 + uSeed, uTime * 1.1 ) );
        float fine = lavaFbm( vec2( arc / 22.0 - uSeed * 2.0, up * 2.2 - uTime * 1.6 ) );
        // Its top is a line of billows.
        float top = 0.42 + 0.55 * big;
        // (Soft over a third of its height: a top cut clean stands as a sheet with an edge when the lens is beside it.)
        float body = 1.0 - smoothstep( top - 0.36, top, up + 0.2 * ( fine - 0.5 ) );
        body *= body;
        float shown = smoothstep( ${W.clear[0].toFixed(1)}, ${W.clear[1].toFixed(1)}, uRing.z ) * uRing.w * vKeep;
        float a = body * ( 0.74 + 0.26 * fine ) * ${W.dust.toFixed(3)} * shown;
        float rise = clamp( up / max( top, 1e-3 ), 0.0, 1.0 );
        vec3 c = mix( vec3( 0.075, 0.055, 0.04 ), vec3( 0.58, 0.48, 0.37 ), smoothstep( 0.25, 1.0, rise ) * ( 0.55 + 0.45 * fine ) ) * ( 0.45 + 0.55 * uDim );
        // Sparks and heat at its foot, where it tears along the floor.
        vec3 hot = vec3( 3.4, 1.5, 0.26 ) * pow( 1.0 - clamp( up / 0.55, 0.0, 1.0 ), 2.2 ) * ( 0.45 + 0.55 * lavaFbm( vec2( arc / 14.0, uTime * 4.0 ) ) ) * shown;
        if ( a < 0.004 && hot.r < 0.01 ) discard;
        gl_FragColor = vec4( c * a + hot, a );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}
// The front of a ring itself: a low lip of fire and sparks on its leading line, all the way round. Hard on the side it runs toward,
// soft behind; torn into tongues at its top; orange to yellow, never white. Added to the picture after the dust.
function frontStuff(seed: number): THREE.ShaderMaterial {
  const W = LAVA.answer.wave
  return new THREE.ShaderMaterial({
    uniforms: { uRing: { value: new THREE.Vector4(0, 0, 1, 0) }, uTime: { value: 0 }, uSeed: { value: seed }, uHigh: { value: W.lip[0] }, uHim: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      attribute vec3 aRim;
      attribute vec4 aCarry;
      uniform vec4 uRing;
      uniform float uSeed, uHigh;
      uniform vec3 uHim;
      varying vec3 vRim;
      varying float vKeep;
      void main() {
        float ang = aRim.x, up = aRim.y;
        vec2 dir = vec2( cos( ang ), sin( ang ) );
        float wob = 1.0 + 0.05 * sin( ang * 5.0 + uSeed ) + 0.035 * sin( ang * 11.0 - uSeed * 2.3 ) + 0.02 * sin( ang * 23.0 + uSeed * 5.1 );
        float tall = uHigh * ( 0.75 + 0.25 * sin( ang * 13.0 + uSeed * 2.9 ) );
        // It stands on the ring's leading line, a little ahead of the wall of dust, and leans the way it runs.
        vec3 p = vec3( uRing.xy + dir * ( uRing.z * wob * 1.03 + 0.5 * up * tall ), 1.4 + up * tall ) + aCarry.xyz;
        p.xy += ( vec2( ${ARENA.leanX.toFixed(5)}, ${ARENA.lean.toFixed(5)} ) - p.xy / ${EYE.toFixed(1)} ) * p.z;
        vRim = aRim;
        vec4 c4 = modelViewMatrix * vec4( p, 1.0 );
        vec3 c = c4.xyz / c4.w;
        vec4 h4 = modelViewMatrix * vec4( uHim, 1.0 );
        vec3 him = h4.xyz / h4.w;
        // Never across him: nearer the lens than he is and close to the line of sight to him it thins away. And never a sheet over the lens.
        float between = smoothstep( ${PUFF_VEIL[0].toFixed(3)}, ${PUFF_VEIL[1].toFixed(3)}, dot( normalize( c ), normalize( him ) ) ) * step( length( c ), length( him ) );
        float share = projectionMatrix[ 3 ][ 3 ] == 0.0 ? tall * projectionMatrix[ 1 ][ 1 ] / max( - c.z, 1e-3 ) : 0.0;
        vKeep = ( 1.0 - between ) * ( 1.0 - smoothstep( 0.3, 0.7, share ) ) * aCarry.w;
        gl_Position = projectionMatrix * vec4( c, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform vec4 uRing;
      uniform float uTime, uSeed;
      varying vec3 vRim;
      varying float vKeep;
      ${NOISE}
      void main() {
        float arc = vRim.x * max( uRing.z, 60.0 );
        float up = vRim.y;
        // Tongues: the lip is torn along its top, each tongue in its own time.
        float lick = lavaFbm( vec2( arc / 13.0 + uSeed * 3.0, uTime * 5.5 ) );
        float top = 0.3 + 0.7 * lick;
        float body = 1.0 - smoothstep( top * 0.35, top, up );
        float foot = exp( - up * 5.0 );
        float shown = smoothstep( ${W.clear[0].toFixed(1)}, ${W.clear[1].toFixed(1)}, uRing.z ) * uRing.w * vKeep;
        float k = ( 0.55 * body + 0.9 * foot ) * ( 0.6 + 0.4 * lavaFbm( vec2( arc / 40.0 - uSeed, uTime * 2.0 ) ) ) * shown * ${W.lipGlow.toFixed(2)};
        if ( k < 0.004 ) discard;
        // Orange at its top, yellow at its foot. Never white: its blue stays low.
        vec3 c = mix( vec3( 1.5, 0.4, 0.04 ), vec3( 1.7, 1.05, 0.2 ), foot ) * k;
        gl_FragColor = vec4( c, 1.0 );
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}
// A puff of dust: soft to its edge on every side, rolling, lit warm from below. Three cards crossed, so it is a body from any lens.
function puffStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDim: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vOwn;
      varying float vNear;
      attribute vec3 aHim;
      void main() {
        vUv = uv;
        vOwn = instanceColor.rgb;
        // A puff the lens stands in would lie over the picture as a sheet: it thins as it grows in the picture and is gone. And the
        // ring passes between the lens and him: a puff that stands nearer the lens than he does and close to the line of sight to
        // him thins to a veil, so he is never hidden. Both read off the lens itself.
        vec4 mid = modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.5, 1.0 );
        float wide = length( ( modelViewMatrix * instanceMatrix * vec4( 0.5, 0.0, 0.0, 0.0 ) ).xyz );
        float share = projectionMatrix[ 3 ][ 3 ] == 0.0 ? wide * projectionMatrix[ 1 ][ 1 ] / max( - mid.z, 1e-3 ) : 0.0;
        vNear = 1.0 - smoothstep( ${PUFF_NEAR[0].toFixed(3)}, ${PUFF_NEAR[1].toFixed(3)}, share );
        vec3 him = ( modelViewMatrix * vec4( aHim, 1.0 ) ).xyz;
        float between = smoothstep( ${PUFF_VEIL[0].toFixed(3)}, ${PUFF_VEIL[1].toFixed(3)}, dot( normalize( mid.xyz ), normalize( him ) ) ) * step( length( mid.xyz ), length( him ) );
        vNear *= 1.0 - ${PUFF_VEIL[2].toFixed(3)} * between;
        // A card of it that the lens looks along would stand in the picture as a sliver with an edge: it goes out as it turns edge on.
        vec3 along = ( modelViewMatrix * instanceMatrix * vec4( position.xy, 0.0, 0.0 ) ).xyz;
        vec3 rise = ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz;
        vec3 across = cross( along, rise );
        vec3 sight = projectionMatrix[ 3 ][ 3 ] == 0.0 ? normalize( mid.xyz ) : vec3( 0.0, 0.0, 1.0 );
        vNear *= smoothstep( ${PUFF_EDGE[0].toFixed(2)}, ${PUFF_EDGE[1].toFixed(2)}, abs( dot( across / max( length( across ), 1e-6 ), sight ) ) );
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uDim;
      varying vec2 vUv;
      varying vec3 vOwn;
      varying float vNear;
      ${NOISE}
      void main() {
        vec2 p = ( vUv - vec2( 0.5, 0.46 ) ) * 2.0;
        float seed = vOwn.g * 53.0;
        float n = lavaFbm( vUv * 2.6 + vec2( seed, seed * 0.7 - uTime * 0.9 ) );
        float r = length( p ) + ( n - 0.5 ) * 0.6;
        // The crest (vOwn.b near 1) is a body with a billowed outline; what trails it is thinner and softer.
        float crest = smoothstep( 0.4, 0.9, vOwn.b );
        float dens = 1.0 - smoothstep( mix( 0.2, 0.62, crest ), mix( 0.95, 0.86, crest ), r );
        float a = dens * mix( 0.45 + 0.55 * n, 0.72 + 0.28 * n, crest ) * vOwn.r * vNear;
        if ( a < 0.004 ) discard;
        // Dark at its base and in its folds, so that it stands against a pale floor and a grey sky; the tops of its billows pale where the
        // light catches them; lit hot at its foot, where the front runs along the floor.
        float fold = smoothstep( 0.3, 0.75, n );
        vec3 c = mix( vec3( 0.07, 0.05, 0.038 ), vec3( 0.5, 0.41, 0.31 ), fold * ( 0.25 + 0.75 * smoothstep( 0.15, 0.85, vUv.y ) ) ) * ( 0.45 + 0.55 * uDim );
        float foot = 1.0 - smoothstep( 0.0, 0.5, vUv.y );
        c += vec3( 1.7, 0.72, 0.13 ) * ( foot * foot * ( 0.6 + 0.4 * n ) + 0.3 * ( 1.0 - dens ) ) * vOwn.b;
        gl_FragColor = vec4( c * a, a );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}

export interface Lava {
  object: THREE.Group
  // What stands (the jets and the blobs): the arena stands it upright with its pillars for a low lens.
  standing: THREE.Group
  // `slabs`: where each of the nine slabs is now (the bodies' matrices); left out, the floor lies at rest.
  // `boss`: where the boss stands on the page.
  // `beam`: the finishing blast as the arena sees it now (how strong, 0 to 1), or null.
  // `button`: the boss's button as the boss draws it now (page px; its turn; how high its face stands over the floor).
  pose(light?: Light, slabs?: readonly THREE.Matrix4[], boss?: { x: number; y: number }, beam?: { strength: number } | null, button?: Kept | null): void
  dispose(): void
}

export function makeLava(seed: number): Lava {
  const root = new THREE.Group()
  root.name = 'arena-lava'
  const standing = new THREE.Group()
  standing.name = 'arena-lava-standing'
  const list = geysers()

  const shared = lyingUniforms()
  const stuffs = [lyingStuff(shared, 0), lyingStuff(shared, 1)]
  const jointStuff = lyingStuff(shared, 0, true)
  const lying: THREE.Mesh[] = []
  // The order they are drawn in: the seams whole, the joints, the pools, then the insides of the seams over all of them.
  const lay = (g: THREE.BufferGeometry, pair: THREE.ShaderMaterial[], order = 6): void => {
    pair.forEach((m, pass) => {
      const mesh = new THREE.Mesh(g, m)
      mesh.frustumCulled = false
      mesh.renderOrder = pass ? 7 : order
      // The page's view gives every mesh its part's order unless the mesh says its own.
      mesh.userData.order = mesh.renderOrder
      lying.push(mesh)
      root.add(mesh)
    })
  }
  const seamsGeo = ribbons()
  lay(seamsGeo, stuffs)
  // The joints, where three seams meet.
  const ends = new Map<string, Pt>()
  for (const s of SEAMS) for (const p of [s.points[0]!, s.points[s.points.length - 1]!]) ends.set(`${Math.round(p.x)},${Math.round(p.y)}`, p)
  const inPage = [...ends.values()].filter((p) => p.x > 4 && p.x < 1916 && p.y > 4 && p.y < 1076)
  const jointsGeo = round(inPage.map((p) => ({ x: p.x, y: p.y, r: ARENA.seamHalf + 12, reach: LAVA.reach * 1.2 })))
  lay(jointsGeo, [jointStuff], 6.2)

  // The pool at the foot of every geyser: its own stuff, because each wells up at its own time.
  const pools = list.map((g) => {
    const own = lyingUniforms()
    const pair = [lyingStuff(own, 0, true, LAVA.geyser.sunk)]
    // Before the second stage the seams are hardly filled: a jet leaves a small pool.
    const geo = round([{ x: g.x, y: g.y, ...poolOf(g) }])
    const from = lying.length
    lay(geo, pair, 6.4)
    return { meshes: lying.slice(from), geo, pair, u: own }
  })

  // The jets.
  const column = new THREE.CylinderGeometry(1, 1, 1, 30, 48, true)
  column.rotateX(Math.PI / 2)
  column.translate(0, 0, 0.5)
  const jets = list.map((g, i) => {
    const m = jetStuff()
    m.uniforms.uSeed!.value = hash(seed, i, 3) * 40
    m.uniforms.uHeight!.value = g.height
    m.uniforms.uWidth!.value = g.width
    m.uniforms.uHeld!.value = g.held ? 1 : 0
    // The slam's jets stand near the low lens: the head that spreads and bends over stood there as a flat cap, a mushroom. Theirs spreads less.
    m.uniforms.uHead!.value = g.why === 'slam' && !g.held ? GEYSERS.slam.head : 1
    // In the room of what stands: the page's y runs down.
    if (g.lean) m.uniforms.uLean!.value.set(g.lean.x, -g.lean.y)
    const mesh = new THREE.Mesh(column, m)
    mesh.frustumCulled = false
    mesh.renderOrder = 9
    mesh.userData.order = 9
    const lean = new THREE.Group()
    lean.matrixAutoUpdate = false
    // What stands leans as the pillars do: the picture looks a little from below and from the right.
    lean.matrix.set(1, 0, ARENA.leanX - wx(g.x) / EYE, wx(g.x), 0, 1, ARENA.lean - wy(g.y) / EYE, wy(g.y), 0, 0, 1, 0, 0, 0, 0, 1)
    // Its glow: the same body, wide, added to the picture.
    const glowStuff = jetGlowStuff()
    for (const k of ['uSeed', 'uHeight', 'uWidth', 'uHeld', 'uHead'] as const) glowStuff.uniforms[k]!.value = m.uniforms[k]!.value
    glowStuff.uniforms.uLean!.value.copy(m.uniforms.uLean!.value)
    const glow = new THREE.Mesh(column, glowStuff)
    glow.frustumCulled = false
    glow.renderOrder = 9.2
    glow.userData.order = 9.2
    lean.add(mesh, glow)
    standing.add(lean)
    return { mesh, stuff: m, lean, glow, glowStuff }
  })

  // The light each jet throws on the floor round its foot.
  const floorGeo = new THREE.CircleGeometry(1, 40)
  floorGeo.translate(0, 0, 0.9)
  const floorStuff = jetFloorStuff()
  const floorLit = new THREE.InstancedMesh(floorGeo, floorStuff, Math.max(1, list.length))
  floorLit.frustumCulled = false
  floorLit.renderOrder = 6.3
  floorLit.userData.order = 6.3
  floorLit.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < Math.max(1, list.length); i++) floorLit.setColorAt(i, new THREE.Color(0, 0, 0))
  root.add(floorLit)
  // The light at the foot of the jet that is held for both lenses of the slam: the same round of light, drawn late (GEYSERS.slam.held.over).
  const heldStuff = jetFloorStuff(GEYSERS.slam.held.over[1])
  const heldLit = new THREE.InstancedMesh(floorGeo, heldStuff, 1)
  heldLit.name = 'arena-lava-held-lit'
  heldLit.frustumCulled = false
  heldLit.renderOrder = GEYSERS.slam.held.over[0]
  heldLit.userData.order = GEYSERS.slam.held.over[0]
  heldLit.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  heldLit.setColorAt(0, new THREE.Color(0, 0, 0))
  heldLit.visible = false
  root.add(heldLit)

  // The splash where a drop comes down: a little crown of droplets thrown up and outward, gone in a moment.
  const crownGeo = ((): THREE.BufferGeometry => {
    const drop = new THREE.IcosahedronGeometry(0.2, 0)
    const pos: number[] = [], nor: number[] = []
    const p = drop.getAttribute('position'), nn = drop.getAttribute('normal')
    for (let j = 0; j < LAVA.geyser.crownDrops; j++) {
      const a = (j / LAVA.geyser.crownDrops) * Math.PI * 2 + 0.4 * Math.sin(j * 7.3)
      const far = 0.75 + 0.25 * Math.sin(j * 3.1), high = 0.7 + 0.3 * Math.cos(j * 5.7)
      for (let k = 0; k < p.count; k++) {
        pos.push(Math.cos(a) * far + p.getX(k), Math.sin(a) * far + p.getY(k), high + p.getZ(k) * 1.6)
        nor.push(nn.getX(k), nn.getY(k), nn.getZ(k))
      }
    }
    drop.dispose()
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
    return g
  })()
  const crownStuff = clearOfBar(dropStuff())
  const crowns = new THREE.InstancedMesh(crownGeo, crownStuff, Math.max(1, list.length * LAVA.geyser.blobs))
  crowns.frustumCulled = false
  crowns.renderOrder = 10.1
  crowns.userData.order = 10.1
  crowns.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < Math.max(1, list.length * LAVA.geyser.blobs); i++) crowns.setColorAt(i, new THREE.Color(1, 1, 1))
  standing.add(crowns)

  // The blobs every jet throws: balls of lava on thrown paths, read off the frame.
  const per = LAVA.geyser.blobs
  const blobStuff = clearOfBar(dropStuff())
  const blobs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), blobStuff, list.length * per)
  blobs.frustumCulled = false
  blobs.renderOrder = 10
  blobs.userData.order = 10
  blobs.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const tint = new THREE.Color()
  for (let i = 0; i < list.length * per; i++) blobs.setColorAt(i, tint.setRGB(1, 1, 1))
  standing.add(blobs)

  // What the room throws in answer to the arrow: the same drops, each on its own thrown path, and the blot each leaves.
  const spitList = spits(seed)
  const spat = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), clearOfBar(dropStuff()), Math.max(1, spitList.length))
  spat.name = 'arena-lava-answer'
  spat.frustumCulled = false
  spat.renderOrder = 10
  spat.userData.order = 10
  spat.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  // No jet's foot: these sink with none.
  spat.geometry.setAttribute('aFoot', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, spitList.length) * 4), 4))
  for (let i = 0; i < Math.max(1, spitList.length); i++) spat.setColorAt(i, tint.setRGB(1, 1, 1))
  standing.add(spat)
  const blast = blastLine()
  const cutBand = blastBand()
  // The rings of dust and sparks from his feet: the burst's and one a pulse.
  const waveGeo = new THREE.BufferGeometry()
  const WAVE_SEG = 200
  {
    const SEG = WAVE_SEG
    const rim: number[] = [], index: number[] = []
    for (let i = 0; i <= SEG; i++) for (let r = 0; r <= 3; r++) rim.push((i / SEG) * Math.PI * 2, r / 3, 1)
    for (let i = 0; i < SEG; i++) for (let r = 0; r < 3; r++) { const a = i * 4 + r, b = a + 4; index.push(a, b, b + 1, a, b + 1, a + 1) }
    waveGeo.setAttribute('aRim', new THREE.Float32BufferAttribute(rim, 3))
    waveGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(rim.length), 3))
    waveGeo.setIndex(index)
  }
  // The floor it runs over is broken: slabs stand heaved and tilted. Each point of a ring rides the slab under it (`aCarry`: how far that
  // slab has carried the point from where it lay flat), as its dust does. Without it the ring ran flat under the heaved slabs, unseen.
  // Where two neighbouring points ride slabs that have come apart by more than `tear` px the ring is torn there (the fourth number, 0):
  // it is never stretched as a flat sheet from one slab's top to the next.
  const carryOf = (g: THREE.BufferGeometry): THREE.BufferAttribute => {
    const a = new THREE.Float32BufferAttribute(new Float32Array((WAVE_SEG + 1) * 4 * 4), 4)
    a.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aCarry', a)
    return a
  }
  const bandGeo = waveGeo.clone()
  const frontCarry = carryOf(waveGeo), bandCarry = carryOf(bandGeo)
  const frontSlab = new Int16Array((WAVE_SEG + 1) * 4), bandSlab = new Int16Array((WAVE_SEG + 1) * 4)
  const waves = [POWER_BURST, ...POWER_PULSES].map((_, n) => {
    const m = new THREE.Mesh(bandGeo, waveStuff(hash(seed, n, 231) * 40))
    m.name = `arena-lava-wave-${n}`
    m.frustumCulled = false
    m.renderOrder = 11
    m.userData.order = 11
    m.visible = false
    standing.add(m)
    return m
  })
  // The wall of dust that stands on each ring's front.
  const walls = waves.map((_, n) => {
    const m = new THREE.Mesh(waveGeo, wallStuff(hash(seed, n, 231) * 40))
    m.name = `arena-lava-wave-wall-${n}`
    m.frustumCulled = false
    m.renderOrder = 11.05
    m.userData.order = 11.05
    m.visible = false
    standing.add(m)
    return m
  })
  // The front itself: a low lip of fire on each ring's leading line, drawn after its dust.
  const fronts = waves.map((_, n) => {
    const m = new THREE.Mesh(waveGeo, frontStuff(hash(seed, n, 233) * 40))
    m.name = `arena-lava-wave-front-${n}`
    m.frustumCulled = false
    m.renderOrder = 11.1
    m.userData.order = 11.1
    m.visible = false
    standing.add(m)
    return m
  })
  // Their dust: soft puffs round each ring.
  const WAVE = LAVA.answer.wave
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 0, 1, -0.5, 0, 1, 0, -0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, -0.5, -0.5, 0.35, 0.5, -0.5, 0.35, 0.5, 0.5, 0.35, -0.5, 0.5, 0.35], 3))
  dustGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2))
  dustGeo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11])
  const dustStuff = puffStuff()
  const PUFFS = WAVE.crest + WAVE.trail
  const dust = new THREE.InstancedMesh(dustGeo, dustStuff, waves.length * PUFFS)
  dust.name = 'arena-lava-wave-dust'
  dust.frustumCulled = false
  dust.renderOrder = 11
  dust.userData.order = 11
  dust.visible = false
  dust.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < waves.length * PUFFS; i++) dust.setColorAt(i, tint.setRGB(0, 0, 0))
  const dustHim = new THREE.InstancedBufferAttribute(new Float32Array(waves.length * PUFFS * 3), 3)
  dustHim.setUsage(THREE.DynamicDrawUsage)
  dustGeo.setAttribute('aHim', dustHim)
  standing.add(dust)

  // Every drop, crown and puff knows the foot of its jet: a jet that sinks before the lens takes them with it.
  const feet = (each: number, count = list.length * each): THREE.InstancedBufferAttribute => {
    const a = new Float32Array(Math.max(1, count) * 4)
    list.forEach((g, i) => { for (let k = 0; k < each; k++) a.set([wx(g.x), wy(g.y), g.height, g.held ? -g.width : g.width], (i * each + k) * 4) })
    return new THREE.InstancedBufferAttribute(a, 4)
  }
  blobs.geometry.setAttribute('aFoot', feet(per))
  crownGeo.setAttribute('aFoot', feet(per))
  // Where a blob has come down it leaves a mark that glows, cools and stays.
  const rounds = LAVA.geyser.rounds
  const markGeo = new THREE.CircleGeometry(1, 20)
  markGeo.translate(0, 0, 0.7)
  // Not a sticker: a splash with a lobed outline that goes out softly, a crust that is dark toward its edge, and its heat (the colour
  // it is given) held in its middle, with a thin hot seam where the crust has split.
  const markStuff = new THREE.ShaderMaterial({
    uniforms: { uShown: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vMark;
      varying vec3 vOwn;
      varying vec2 vSeed;
      void main() {
        vMark = uv * 2.0 - 1.0;
        vOwn = instanceColor.rgb;
        vSeed = ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xy * 0.37;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uShown;
      varying vec2 vMark;
      varying vec3 vOwn;
      varying vec2 vSeed;
      ${NOISE}
      void main() {
        float r = length( vMark );
        vec2 dir = vMark / max( r, 1e-4 );
        // Its outline: lobes round it, each its own length.
        float rim = ${MARK.rim[0].toFixed(2)} + ${(MARK.rim[1] - MARK.rim[0]).toFixed(2)} * lavaNoise( dir * 1.7 + vSeed ) - 0.1 * lavaNoise( dir * 5.0 - vSeed );
        float a = 1.0 - smoothstep( rim - ${MARK.soft.toFixed(2)}, rim, r );
        if ( a < 0.01 ) discard;
        float inner = clamp( 1.0 - r / max( rim, 1e-3 ), 0.0, 1.0 );
        // The crust: darker than the heat it covers, broken by a seam or two.
        float seam = 1.0 - smoothstep( 0.0, 0.09, abs( lavaNoise( vMark * 2.3 + vSeed * 1.9 ) - 0.5 ) );
        float core = smoothstep( 0.0, 0.75, inner );
        vec3 crust = vec3( 0.05, 0.036, 0.03 ) + vOwn * 0.16;
        vec3 c = mix( crust, vOwn, core * ( ${MARK.core.toFixed(2)} + ${(1 - MARK.core).toFixed(2)} * seam ) );
        gl_FragColor = vec4( c, a * uShown );
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false
  })
  const marks = new THREE.InstancedMesh(markGeo, markStuff, list.length * per * rounds)
  marks.frustumCulled = false
  marks.renderOrder = 6.1
  marks.userData.order = 6.1
  marks.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < list.length * per * rounds; i++) marks.setColorAt(i, tint.setRGB(0, 0, 0))
  root.add(marks)

  // The smoke that rolls up from every jet: dark, and lit from below by the lava.
  const puffs = LAVA.geyser.smoke
  const smokeGeo = new THREE.IcosahedronGeometry(1, 2)
  const smokeStuff = smokeMaterial(true)
  smokeGeo.setAttribute('aFoot', feet(puffs))
  const smoke = new THREE.InstancedMesh(smokeGeo, smokeStuff, list.length * puffs)
  smoke.frustumCulled = false
  smoke.renderOrder = 11
  smoke.userData.order = 11
  smoke.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < list.length * puffs; i++) smoke.setColorAt(i, tint.setRGB(0, 0, 0))
  standing.add(smoke)
  // The ring of fire, the lake under the slabs, the embers and the ash.
  const fire = makeFire(seed, NOISE, smokeMaterial, SLAB_AT, (frame, x, y, z) => { const l = lensOfFrame(frame); return l ? inPicture(l, x, y, z) : null })
  root.add(fire.object)
  standing.add(fire.standing)
  root.add(standing)
  root.visible = false

  const m4 = new THREE.Matrix4()
  const at = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion()
  const ahead = new THREE.Vector3(), zAxis = new THREE.Vector3(0, 0, 1)

  const G = LAVA.geyser.gravity
  const where = (px: number, py: number, z: number, v: THREE.Vector3): THREE.Vector3 =>
    v.set(wx(px) + (ARENA.leanX - wx(px) / EYE) * z, wy(py) + (ARENA.lean - wy(py) / EYE) * z, z)
  // The slam's jet as the lens from above has it: a boil with its spray, its splashes and its light.
  const burst = makeBurst(seed, onSeam(BURST.seam, BURST.share), FILM_BREAKS.find((b) => b.thing === 'crater' && b.cue === 'SLAM')?.frame ?? null, where, markGeo)
  root.add(burst.floor)
  standing.add(burst.standing)
  // The gouts the slam throws up: what is drawn of the slam's geysers (./gout.ts). Their column of flame, its drops and their marks are not.
  const gouted = list.map((g) => g.why === 'slam')
  const gouts = makeGouts(seed + 7, list.filter((_, i) => gouted[i]), slamBlow(), where, (px, py, m) => m.set(1, 0, ARENA.leanX - wx(px) / EYE, wx(px), 0, 1, ARENA.lean - wy(py) / EYE, wy(py), 0, 0, 1, 0, 0, 0, 0, 1), markGeo)
  root.add(gouts.floor)
  standing.add(gouts.standing)
  // One throw of one blob of one geyser, read off the seed: when, how high, which way, where it lands.
  const slotOf = (g: Geyser, id: number): { every: number; first: number; last: number } => {
    // No blob is thrown again before it is down.
    const every = ((2.5 * Math.sqrt(2 * G * g.height) * 1.05) / G) * (1 + 0.3 * hash(seed, id, 1))
    const first = hash(seed, id, 2) * Math.min(every, g.jet)
    return { every, first, last: Math.floor((g.jet + 0.2 - first) / every) }
  }
  const throwOf = (g: Geyser, id: number, round: number): { vz: number; z0: number; air: number; a: number; ring: number; clot: boolean; r: number } => {
    // The crown: thrown off the head of the column, a little further up and then back down to the floor round its foot.
    const H = GEYSERS.slam.held
    const lowOne = !!g.held && hash(seed, id, 9) < H.low[0]
    const z0 = g.height * LAVA.geyser.crown * (0.75 + 0.25 * hash(seed, id, 8 + round)) * (g.held ? H.spray[0] * (lowOne ? H.low[1] : 1) : 1)
    const vz = Math.sqrt(2 * G * g.height * 0.3) * (0.25 + 0.75 * hash(seed, id, 5 + round)) * (lowOne ? H.low[2] : 1)
    const clot = hash(seed, id, 7) < LAVA.geyser.clots
    return {
      vz, z0,
      air: (vz + Math.sqrt(vz * vz + 2 * G * z0)) / G,
      a: hash(seed, id, 3 + round) * Math.PI * 2,
      // It lands on a ring: near the foot the pool, far out the spatter.
      ring: g.height * (0.16 + 0.42 * Math.sqrt(hash(seed, id, 4 + round))),
      clot,
      // Most of it is fine spray, a few are clots.
      r: (clot ? LAVA.geyser.clot[0] + LAVA.geyser.clot[1] * hash(seed, id, 6 + round) : LAVA.geyser.spray[0] + LAVA.geyser.spray[1] * hash(seed, id, 6 + round)) * Math.min(1.5, Math.max(0.7, Math.sqrt(g.height / LAVA.geyser.dropsAt))) * (g.held ? H.spray[1] : 1)
    }
  }

  const pose = (light?: Light, slabs?: readonly THREE.Matrix4[], boss?: { x: number; y: number }, beam?: { strength: number } | null, button?: Kept | null): void => {
    SLAB_AT.forEach((m, i) => (slabs?.[i] ? m.copy(slabs[i]!) : m.identity()))
    const frame = filmFrameNow()
    const s = frame === null ? null : lavaAt(frame)
    root.visible = !!s && s.on
    // The button and its word stay clear of all that flies and stands: from the fall to the press as it lies on the floor, and
    // through the whole fight as the boss carries it (the sheet critic, sheets 60 and 61: the count of my px on its face is 0).
    keepButtonClear(root, frame !== null && button ? button : null)
    lavaFill.value = frame === null ? 0 : 1 + (UNDER.fillAtDusk - 1) * roomLightNow()
    // The day that comes back once the beam is gone: the lava's light, fire and smoke die down with it.
    lavaDay.value = frame === null ? 0 : roomDayNow()
    lavaUnder.value = 0
    lavaDull.value = 0
    lavaWall.value.set(0, 0)
    lavaNear.value.w = 0
    lavaBounceK.value.set(0, 0)
    lavaSoot.value.z = 0
    // The wounds' own lights (the wreck helper's list), for the bodies that take them.
    const lamps = woundLights(frame)
    woundLamps.n.value = Math.min(WOUND_LAMPS, lamps.length)
    for (let i = 0; i < woundLamps.n.value; i++) {
      const l = lamps[i]!
      woundLamps.at.value[i]!.set(wx(l.x), wy(l.y), l.z, Math.max(1, l.reach))
      woundLamps.rgb.value[i]!.set(l.r, l.g, l.b)
    }
    if (frame === null || !s || !s.on) return
    const time = seconds(frame, CUE.STAGE2)
    const room = roomLightNow()
    // Beside the arrow the lava stands higher than the table gives, so that its surface is seen from the low lens.
    const besideNow = arrowAt(frame)
    if (besideNow) lavaNear.value.set(wx(besideNow.x), wy(besideNow.y), LAVA.near.reach, LAVA.near.fill * smooth((frame - CRACKED) / (LAVA.near.seconds * SCENE.fps)))
    // The burst, and its lamp among the wounds' for the bodies that take them: in the last free place, or in the place of the weakest.
    const lamp = burst.pose(frame, { room, day: lavaDay.value, cool: s.cool, shown: 1 - LAVA_DAY.marks * lavaDay.value, ...(light ? { light } : {}) })
    gouts.pose(frame, { room, day: lavaDay.value, cool: s.cool, shown: 1 - LAVA_DAY.marks * lavaDay.value, ...(light ? { light } : {}) })
    if (lamp) {
      let slot = woundLamps.n.value
      if (slot >= WOUND_LAMPS) {
        slot = 0
        const sum = (i: number): number => { const c = woundLamps.rgb.value[i]!; return c.x + c.y + c.z }
        for (let i = 1; i < WOUND_LAMPS; i++) if (sum(i) < sum(slot)) slot = i
        if (sum(slot) >= lamp.r + lamp.g + lamp.b) slot = -1
      } else woundLamps.n.value = slot + 1
      if (slot >= 0) {
        woundLamps.at.value[slot]!.set(lamp.x, lamp.y, lamp.z, Math.max(1, lamp.reach))
        woundLamps.rgb.value[slot]!.set(lamp.r, lamp.g, lamp.b)
      }
    }
    const u = shared
    u.uTime!.value = time
    u.uFill!.value = s.fill
    u.uSpill!.value = s.spill
    u.uCool!.value = s.cool
    u.uRoom!.value = room
    u.uGlow!.value = s.glow
    // The flare at the roar's shock, from where the boss stands.
    const flare = flareAt(frame)
    const mid = boss ?? BOSS_HOME
    lavaShock.value.set(wx(mid.x), wy(mid.y), flare ? flare.r : 0, flare ? s.lava : 0)
    if (flare) lavaShockBand.value.set(LAVA.flare.front, flare.speed * LAVA.flare.trail * SCENE.fps)
    lavaShockSpeed.value = flare ? flare.speed : 0
    const lift = flare ? flare.lift * s.lava : 0
    // The room answers the power-up: the lava round the arrow surges at every pulse.
    const P = LAVA.answer.power, B = LAVA.answer.blast
    const hero = frame >= POWER_BURST ? arrowAt(Math.min(frame, CUE.ROUND2)) : null
    const surge = !hero ? 0 : frame < CUE.ROUND2 ? Math.max(powerPulse(frame), P.held * smooth((frame - POWER_BURST) / 6)) : P.held * (1 - clamp01((frame - CUE.ROUND2) / P.fades))
    lavaSurge.value.set(hero ? wx(hero.x) : 0, hero ? wy(hero.y) : 0, P.reach, surge * s.lava)
    // And the finishing blast: the lava along its line burns while it burns, and some of that stays.
    const cut = furrow()[0]?.born ?? CUE.FIRE
    const burns = frame >= cut && blast ? Math.max(beam ? beam.strength : 0, finishBeamAt(frame)?.strength ?? 0, B.glow * smooth((frame - cut) / 10)) : 0
    if (blast) lavaBeamLine.value.set(wx(blast.from.x), wy(blast.from.y), wx(blast.to.x), wy(blast.to.y))
    lavaBeamK.value.set(B.reach, burns * s.lava * (1 - s.cool))
    // And when the beam is gone the band beside its cut is left free of lava and of its glow.
    if (cutBand) { lavaCutLine.value.set(wx(cutBand.from.x), wy(cutBand.from.y), wx(cutBand.to.x), wy(cutBand.to.y)); lavaCutK.value.set(cutBand.inner, cutBand.outer, s.cool / LAVA.dies.to) }
    else lavaCutK.value.z = 0
    // The rings that run out from his feet.
    {
      const W = LAVA.answer.wave, now = wavesAt(frame)
      waves.forEach((m) => (m.visible = false))
      walls.forEach((m) => (m.visible = false))
      fronts.forEach((m) => (m.visible = false))
      for (const w of now) {
        for (const m of [waves[w.n]!, walls[w.n]!, fronts[w.n]!]) {
          const u = (m.material as THREE.ShaderMaterial).uniforms
          m.visible = w.k > 0.01
          u.uRing!.value.set(wx(w.x), wy(w.y), w.r, w.k)
          u.uTime!.value = (frame - POWER_BURST) / SCENE.fps
          if (u.uDim) u.uDim.value = roomDimNow()
        }
        const u = (walls[w.n]!.material as THREE.ShaderMaterial).uniforms
        u.uHigh!.value = W.wall[0] + (W.wall[1] - W.wall[0]) * smooth(w.run / 0.7)
        where(w.x, w.y, W.him, u.uHim!.value as THREE.Vector3)
        // Each point of the ring rides the slab under it.
        for (let i = 0; i <= WAVE_SEG; i++) {
          const ang = (i / WAVE_SEG) * Math.PI * 2, cx = Math.cos(ang), cy = Math.sin(ang)
          for (let row = 0; row < 4; row++) {
            for (const [attr, rr] of [[frontCarry, w.r], [bandCarry, w.r * (1 - W.skirt + (0.02 + W.skirt) * (row / 3))]] as const) {
              // (The ring is laid in the arena's own frame: x to the right, y up.)
              const fx = wx(w.x) + cx * rr, fy = wy(w.y) + cy * rr
              const c = slabCarry(fx + PAGE.w / 2, PAGE.h / 2 - fy, frame)
              attr.setXYZW(i * 4 + row, c.x - fx, c.y - fy, Math.max(c.z, 0), 1)
              ;(attr === frontCarry ? frontSlab : bandSlab)[i * 4 + row] = c.slab
            }
          }
        }
        // Torn where the slabs under two neighbouring points have come apart.
        for (const attr of [frontCarry, bandCarry]) {
          const on = attr === frontCarry ? frontSlab : bandSlab
          const apart = (a: number, b: number): boolean => on[a] !== on[b] && Math.hypot(attr.getX(a) - attr.getX(b), attr.getY(a) - attr.getY(b), attr.getZ(a) - attr.getZ(b)) > W.tear
          for (let i = 0; i < WAVE_SEG; i++) for (let row = 0; row < 4; row++) {
            const a = i * 4 + row, b = a + 4
            if (apart(a, b)) { attr.setW(a, 0); attr.setW(b, 0) }
            if (row < 3 && apart(a, a + 1)) { attr.setW(a, 0); attr.setW(a + 1, 0) }
          }
          // The ring closes on itself: its last point is its first.
          for (let row = 0; row < 4; row++) { const w0 = Math.min(attr.getW(row), attr.getW(WAVE_SEG * 4 + row)); attr.setW(row, w0); attr.setW(WAVE_SEG * 4 + row, w0) }
        }
        frontCarry.needsUpdate = true
        bandCarry.needsUpdate = true
        const uf = (fronts[w.n]!.material as THREE.ShaderMaterial).uniforms
        uf.uHigh!.value = W.lip[0] + (W.lip[1] - W.lip[0]) * smooth(w.run / 0.7)
        ;(uf.uHim!.value as THREE.Vector3).copy(u.uHim!.value as THREE.Vector3)
      }
      setWaves(now.map((w) => ({ x: wx(w.x), y: wy(w.y), r: w.r, k: w.k })), W.band)
      dust.visible = now.length > 0
      if (dust.visible) {
        dustStuff.uniforms.uTime!.value = (frame - POWER_BURST) / SCENE.fps
        dustStuff.uniforms.uDim!.value = roomDimNow()
        m4.makeScale(0, 0, 0)
        for (let i = 0; i < waves.length * PUFFS; i++) dust.setMatrixAt(i, m4)
        for (const w of now) {
          // The puffs come after the wall: in its first frames the ring is the closed wall alone, no loose crumbs round his feet.
          const shown = smooth((w.r - W.clear[1]) / (W.clear[1] - W.clear[0])) * w.k
          if (shown < 0.01) continue
          const grown = smooth(w.run / 0.7)
          for (let i = 0; i < PUFFS; i++) {
            const id = w.n * PUFFS + i
            // The crest stands side by side along the front; what trails it falls back behind, lower and thinner the further back.
            const front = i < W.crest
            const fell = front ? 0 : hash(seed, id, 256) ** 0.8
            const way = ((front ? i : i - W.crest) + hash(seed, id, 251)) / (front ? W.crest : W.trail) * Math.PI * 2
            const rr = w.r * (front ? 0.9 + 0.07 * hash(seed, id, 252) : 0.92 - W.back * fell)
            const px = w.x + Math.cos(way) * rr, py = w.y + Math.sin(way) * rr
            if (px < 0 || px > PAGE.w || py < 0 || py > PAGE.h) continue
            const c = slabCarry(px, py, frame)
            const size = (W.puff[0] + (W.puff[1] - W.puff[0]) * grown) * (0.7 + 0.6 * hash(seed, id, 253))
            const wide = front ? size : size * 1.35, high = size * W.squat * (front ? 1 : 0.55 - 0.3 * fell)
            const z = Math.max(c.z, 0), sx = ARENA.leanX - c.x / EYE, sy = ARENA.lean - c.y / EYE
            m4.set(wide, 0, sx * high, c.x + sx * z, 0, wide, sy * high, c.y + sy * z, 0, 0, high, z, 0, 0, 0, 1)
            dust.setMatrixAt(id, m4)
            dust.setColorAt(id, tint.setRGB(W.dust * shown * (front ? 0.75 + 0.25 * hash(seed, id, 254) : 0.6 * (1 - fell) ** 1.5), hash(seed, id, 255), (front ? 1 : 0.35 * (1 - fell)) * w.k))
            // Where he stands, at about his middle, as everything that stands is drawn.
            where(w.x, w.y, W.him, at)
            dustHim.setXYZ(id, at.x, at.y, at.z)
          }
        }
        dust.instanceMatrix.needsUpdate = true
        dustHim.needsUpdate = true
        if (dust.instanceColor) dust.instanceColor.needsUpdate = true
      }
    }
    // What it throws.
    spat.visible = spitList.length > 0 && frame >= POWER_BURST
    if (spat.visible) {
      spitList.forEach((d, i) => {
        const age = (frame - d.born) / SCENE.fps
        if (age < 0) { m4.makeScale(0, 0, 0); spat.setMatrixAt(i, m4); return }
        const air = (2 * d.vz) / G
        if (age < air) {
          where(d.x + d.vx * age, d.y + d.vy * age, d.vz * age - 0.5 * G * age * age, at)
          const dt = 0.012, later = age + dt
          where(d.x + d.vx * later, d.y + d.vy * later, d.vz * later - 0.5 * G * later * later, ahead)
          ahead.sub(at)
          const speed = ahead.length() / dt
          turn.setFromUnitVectors(zAxis, ahead.normalize())
          const r = d.r * (1 - 0.3 * age / air)
          size.set(r * LAVA.geyser.strand[0]!, r * LAVA.geyser.strand[0]!, r * Math.min(LAVA.answer.tail, LAVA.geyser.strand[1]! + speed / LAVA.geyser.strand[2]!))
          const life = age / air, first = 1 - smooth(life / 0.3), last = smooth((life - 0.6) / 0.4)
          spat.setColorAt(i, tint.setRGB(2.0 + 0.4 * first - 1.15 * last, 0.62 + 0.5 * first - 0.46 * last, 0.05 + 0.06 * first - 0.04 * last))
        } else if (d.spark) {
          m4.makeScale(0, 0, 0); spat.setMatrixAt(i, m4); return
        } else {
          // Down: a blot that glows, cools and stays.
          const c = slabCarry(d.x + d.vx * air, d.y + d.vy * air, frame)
          at.set(c.x, c.y, Math.max(c.z, 0) + 0.8)
          turn.setFromAxisAngle(zAxis, Math.atan2(-d.vy, d.vx))
          const k = smooth((age - air) / LAVA.answer.after)
          if (d.kept && k >= 1) { m4.makeScale(0, 0, 0); spat.setMatrixAt(i, m4); return }
          // The day back: the blot dries away with the room.
          size.set(d.r * 2.1, d.r * 1.3, 0.35).multiplyScalar((d.kept ? 1 - k : 1) * (1 - lavaDay.value))
          spat.setColorAt(i, tint.setRGB(0.9 - 0.72 * k, 0.24 - 0.215 * k, 0.03 - 0.022 * k))
        }
        m4.compose(at, turn, size)
        spat.setMatrixAt(i, m4)
      })
      spat.instanceMatrix.needsUpdate = true
      if (spat.instanceColor) spat.instanceColor.needsUpdate = true
    }
    fire.pose(frame, s, boss, arrowAt(frame))
    // The light from below, for whatever says it is underlit.
    lavaUnder.value = LAVA.under * (0.12 * s.glow * (1 - s.lava) + 0.6 * s.fill + 0.4 * s.spill) * (1 - LAVA.dull * s.cool) * (0.3 + 0.7 * room) * (1 + LAVA.flare.under * lift) * (1 - lavaDay.value)
    // The pillars' bright metal dulls as the room darkens and the lava glows; by day it stays as it is.
    lavaDull.value = room * Math.min(1, lavaUnder.value * 14)
    // The walls of a channel take the light of the lava that stands in it.
    lavaWall.value.set(-ARENA.seamDepth + 3 + (1.1 + ARENA.seamDepth - 3) * s.fill, LAVA_WALL.lit * s.lava * (1 - 0.9 * s.cool) * (1 - lavaDay.value))
    lavaSoot.value.set(wx(FIRE.ring.x), wy(FIRE.ring.y), frame >= CUE.STAGE2 ? Math.min(FIRE.ring.to, frontAt(frame)) : 0)
    u.uLava!.value = s.lava
    let n = 0
    list.forEach((g, i) => {
      const t = seconds(frame, g.frame)
      const up = geyserUp(g, frame)
      const jet = jets[i]!, pool = pools[i]!
      jet.mesh.visible = jet.glow.visible = up > 0.01 && !gouted[i]
      // The light on the floor round its foot: with the jet, flickering, and a little of it stays while the pool is hot.
      const F = LAVA.geyser.floor
      const lit = t > 0 ? (1 - lavaDay.value) * (F.day + (F.dusk - F.day) * room) * Math.min(1, up * 1.15 + 0.12) * (1 - LAVA.dull * s.cool) * lavaCutAt(wx(g.x), wy(g.y)) * (0.88 + 0.12 * Math.sin(time * 31 + g.x) * Math.sin(time * 17.3 + g.y)) : 0
      const far = Math.max(F.least, g.height * F.reach) * (0.7 + 0.3 * Math.min(1, up)) * (g.held ? GEYSERS.slam.held.pool[0] : 1)
      at.set(wx(g.x), wy(g.y), 0)
      size.set(far, far, 1)
      turn.identity()
      m4.compose(at, turn, size)
      floorLit.setMatrixAt(i, m4)
      // (A gout has its own light at its foot, ./gout.ts.)
      const pooled = gouted[i] ? 0 : lit * (g.held ? GEYSERS.slam.held.pool[1] : 1)
      if (g.held) {
        // Its light goes on the late round alone, never on both.
        floorLit.setColorAt(i, tint.setRGB(0, 0, 0))
        heldLit.visible = pooled > 0
        heldLit.setMatrixAt(0, m4)
        heldLit.setColorAt(0, tint.setRGB(1.0 * pooled, 0.34 * pooled, 0.05 * pooled))
        heldLit.instanceMatrix.needsUpdate = true
        if (heldLit.instanceColor) heldLit.instanceColor.needsUpdate = true
      } else floorLit.setColorAt(i, tint.setRGB(1.0 * pooled, 0.34 * pooled, 0.05 * pooled))
      pool.meshes.forEach((m) => { m.visible = t > 0 })
      if (t > 0) {
        const pu = pool.u
        pu.uTime!.value = time
        pu.uFill!.value = 1
        // The pool grows while the geyser jets and keeps what it has.
        pu.uSpill!.value = 0.2 + 0.8 * (1 - Math.exp(-t / (g.jet * 0.8)))
        pu.uCool!.value = s.cool
        pu.uRoom!.value = room
        pu.uJet!.value = up
      }
      if (jet.mesh.visible) {
        jet.stuff.uniforms.uTime!.value = jet.glowStuff.uniforms.uTime!.value = time
        jet.stuff.uniforms.uUp!.value = jet.glowStuff.uniforms.uUp!.value = up
        jet.glowStuff.uniforms.uGlow!.value = (LAVA.geyser.glow[0] + (LAVA.geyser.glow[1] - LAVA.geyser.glow[0]) * room) * Math.min(1, up * 1.2)
        light?.({ x: g.x, y: g.y, z: 40 + g.height * up * 0.35, colour: [1, 0.36, 0.06], power: (0.42 + 0.8 * room) * Math.min(1.2, up * 1.1) * (1 - LAVA.dull * s.cool) * (1 - lavaDay.value), reach: 260 + g.height * 1.4 })
      }
      // The crown: blobs thrown up and outward from the foot again and again while the geyser jets, falling back in
      // arcs to a ring round it. Each is read off the frame.
      for (let k = 0; k < per; k++, n++) {
        const id = i * 131 + k
        const slot = slotOf(g, id)
        const round = Math.min(slot.last, Math.floor((t - slot.first) / slot.every))
        let flying = false
        if (t > slot.first && round >= 0 && !gouted[i]) {
          const th = throwOf(g, id, round)
          const age = t - slot.first - round * slot.every
          if (age <= th.air) {
            flying = true
            const out = th.ring / th.air
            const cx = Math.cos(th.a) * out, cy = Math.sin(th.a) * out
            // Thrown off the head, which stands off its foot where the jet leans, and down on the ring round the foot.
            const lx = (g.lean?.x ?? 0) * th.z0 * LEAN_HEAD, ly = (g.lean?.y ?? 0) * th.z0 * LEAN_HEAD
            where(g.x + lx * (1 - age / th.air) + cx * age, g.y + ly * (1 - age / th.air) + cy * age, th.z0 + th.vz * age - 0.5 * G * age * age, at)
            const dt = 0.012, later = age + dt
            where(g.x + lx * (1 - later / th.air) + cx * later, g.y + ly * (1 - later / th.air) + cy * later, th.z0 + th.vz * later - 0.5 * G * later * later, ahead)
            ahead.sub(at)
            const speed = ahead.length() / dt
            turn.setFromUnitVectors(zAxis, ahead.normalize())
            const r = th.r * (1 - 0.35 * clamp01(age / th.air))
            // Liquid in flight: a round drop, drawn out a little along its arc while it is fast, a bead at the top of the arc.
            size.set(r * LAVA.geyser.strand[0], r * LAVA.geyser.strand[0], r * Math.min(LAVA.answer.tail, LAVA.geyser.strand[1] + speed / (th.clot ? LAVA.geyser.strand[3] : LAVA.geyser.strand[2])))
            m4.compose(at, turn, size)
            blobs.setMatrixAt(n, m4)
            // Yellow as it leaves (never white), orange in flight, dark red before it lands.
            const life = clamp01(age / th.air), first = 1 - smooth(life / 0.3), last = smooth((life - 0.55) / 0.45)
            blobs.setColorAt(n, tint.setRGB(2.0 + 0.4 * first - 1.3 * last, 0.62 + 0.5 * first - 0.5 * last, 0.05 + 0.06 * first - 0.04 * last))
          }
        }
        if (!flying) {
          m4.makeScale(0, 0, 0)
          blobs.setMatrixAt(n, m4)
        }
        // Its splash: the newest throw that is down throws a crown of droplets up and outward for a moment.
        let crowned = false
        if (t > slot.first && round >= 0 && !gouted[i]) {
          const newest = flying ? round - 1 : round
          if (newest >= 0) {
            const th = throwOf(g, id, newest)
            const since = t - slot.first - newest * slot.every - th.air
            const q = since / LAVA.geyser.crownSeconds
            if (since >= 0 && q < 1) {
              crowned = true
              const big = th.r * (th.clot ? 1.25 : 1)
              at.set(wx(g.x + Math.cos(th.a) * th.ring), wy(g.y + Math.sin(th.a) * th.ring), 1)
              // Out at an even pace, up and back down.
              size.set(big * LAVA.geyser.crownOut * (0.25 + 0.75 * q), big * LAVA.geyser.crownOut * (0.25 + 0.75 * q), Math.max(0.05, big * LAVA.geyser.crownHigh * 4 * q * (1 - q)))
              turn.setFromAxisAngle(zAxis, th.a + id)
              m4.compose(at, turn, size)
              crowns.setMatrixAt(n, m4)
              const hot = 1 - 0.6 * q
              crowns.setColorAt(n, tint.setRGB(1.1 + 1.9 * hot, 0.2 + 1.0 * hot * hot, 0.02 + 0.14 * hot * hot * hot))
            }
          }
        }
        if (!crowned) {
          m4.makeScale(0, 0, 0)
          crowns.setMatrixAt(n, m4)
        }
        // The marks of the newest throws that are down.
        let down = round
        for (let j = 0; j < rounds; j++) {
          const at0 = (i * per + k) * rounds + j
          let since = -1
          let th = null as ReturnType<typeof throwOf> | null
          while (down >= 0 && t > slot.first && !gouted[i]) {
            th = throwOf(g, id, down)
            since = t - slot.first - down * slot.every - th.air
            down--
            if (since >= 0) break
          }
          if (!th || since < 0) {
            m4.makeScale(0, 0, 0)
            marks.setMatrixAt(at0, m4)
            continue
          }
          const splash = th.r * (th.clot ? 1.5 : 1.0) * (0.6 + 0.4 * smooth(since / 0.12))
          at.set(wx(g.x + Math.cos(th.a) * th.ring), wy(g.y + Math.sin(th.a) * th.ring), 0)
          // Drawn out the way it flew.
          size.set(splash * (1.5 + 1.3 * hash(seed, id, 9 + j)), splash * 0.75, 1)
          turn.setFromAxisAngle(zAxis, th.a)
          m4.compose(at, turn, size)
          marks.setMatrixAt(at0, m4)
          // It cools from orange to a dark clot with an ember in it.
          const hot = Math.exp(-since / (th.clot ? 0.5 : 0.2)) * (1 - LAVA.dull * s.cool)
          const ember = th.clot ? 0.1 : 0.02
          marks.setColorAt(at0, tint.setRGB(0.035 + ember + 1.7 * hot, 0.02 + ember * 0.2 + 0.5 * hot * hot, 0.014 + 0.04 * hot * hot * hot))
        }
      }
      // The smoke: puffs that roll up from the foot, fast while it jets, a thin thread after.
      const life = LAVA.geyser.smokeLife
      for (let k = 0; k < puffs; k++) {
        const at0 = i * puffs + k
        const id = i * 977 + k
        // The first of them come with the jet itself, so that dark smoke stands over its head from the start.
        const phase = (Math.pow(k / puffs, LAVA.geyser.smokeEarly) + 0.02 * hash(seed, id, 11)) * life
        const turnOf = Math.floor((t - phase) / life)
        const age = t - phase - turnOf * life
        const born = phase + turnOf * life
        const strong = born < g.jet + 0.3 ? 1 : 0.5
        if (t <= phase) {
          m4.makeScale(0, 0, 0)
          smoke.setMatrixAt(at0, m4)
          continue
        }
        const h1 = hash(seed, id, 12 + turnOf), h2 = hash(seed, id, 13 + turnOf)
        // It comes off the upper half of the jet and off its crown, and rolls on up.
        const z = g.height * Math.max(0.2, Math.min(1, up)) * (0.7 + 0.4 * h2) + (70 + 80 * h1) * age
        const px = g.x + (h1 - 0.5) * g.width * 2 + (34 + 26 * h2) * age + 14 * Math.sin(age * 2.1 + h2 * 6)
        const py = g.y + (h2 - 0.5) * g.width * 2 + 10 * age
        where(px, py, z, at)
        const r = (g.width * 1.2 + (22 + 14 * h1) * age) * (0.7 + 0.3 * strong)
        size.set(r, r, r * 0.8)
        turn.setFromAxisAngle(zAxis, h1 * 6 + age * 0.4)
        m4.compose(at, turn, size)
        smoke.setMatrixAt(at0, m4)
        const alpha = smooth(age / 0.3) * Math.pow(1 - age / life, 1.1) * strong * 1.5 * (1 - lavaDay.value)
        // r: how thick; g: how much of the lava's light reaches it from below; b: its own grain.
        smoke.setColorAt(at0, tint.setRGB(alpha, 0.5 * Math.exp(-z / 170) * (0.4 + 0.6 * up) * (1 - LAVA.dull * s.cool), h2))
      }
    })
    blobs.instanceMatrix.needsUpdate = true
    crowns.instanceMatrix.needsUpdate = true
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true
    floorLit.instanceMatrix.needsUpdate = true
    if (floorLit.instanceColor) floorLit.instanceColor.needsUpdate = true
    if (blobs.instanceColor) blobs.instanceColor.needsUpdate = true
    // The day back: the blots the drops left pale with the room until a faint stain is left of each.
    markStuff.uniforms.uShown!.value = 1 - LAVA_DAY.marks * lavaDay.value
    marks.instanceMatrix.needsUpdate = true
    if (marks.instanceColor) marks.instanceColor.needsUpdate = true
    smoke.instanceMatrix.needsUpdate = true
    if (smoke.instanceColor) smoke.instanceColor.needsUpdate = true
    smokeStuff.uniforms.uDim!.value = roomDimNow()
    smokeStuff.uniforms.uTime!.value = time
    // The melt beside the arrow lights him and what stands round him from low down.
    const beside = arrowAt(frame)
    if (light && beside && s.lava > 0) {
      const B = LAVA.bounce
      const near = nearestSeam(beside.x, beside.y)
      if (near.d < B.within) {
        const q = seamPoint(near.seam, near.at + B.drift * Math.sin((seconds(frame, CUE.FORMED) / B.period) * Math.PI * 2))
        // It stands on his side of the channel, a little over the floor and close by the lip: what it leaves on the floor lies in the river's
        // own band there and is no patch of its own out on the floor (the Builder, 1:27 AM MT Dec 1: not one soft round patch). The floor's
        // light is the river's band, drawn with the lava itself; the lamp is for what stands beside the channel.
        const away = Math.hypot(beside.x - q.x, beside.y - q.y) || 1
        q.x += ((beside.x - q.x) / away) * Math.min(B.toward, away * 0.5)
        q.y += ((beside.y - q.y) / away) * Math.min(B.toward, away * 0.5)
        const k = s.lava * (0.45 + 0.55 * fillNear(wx(beside.x), wy(beside.y), s.fill)) * (0.35 + 0.65 * room) * (1 - LAVA.dull * s.cool) * (1 - lavaDay.value) * (1 - smooth((near.d - B.within * 0.6) / (B.within * 0.4)))
        light({ x: q.x, y: q.y, z: B.z, colour: [1, 0.42, 0.08], power: B.power * k * (1 + 0.1 * Math.sin(seconds(frame, CUE.FORMED) * 2.3)), reach: B.reach })
        // The same stretch of channel on what is underlit and on the arrow: a line of light, not a point.
        const mid = near.at + B.drift * Math.sin((seconds(frame, CUE.FORMED) / B.period) * Math.PI * 2)
        const from = seamPoint(near.seam, mid - LAVA_BOUNCE.stretch / 2), to = seamPoint(near.seam, mid + LAVA_BOUNCE.stretch / 2)
        lavaBounceLine.value.set(wx(from.x), wy(from.y), wx(to.x), wy(to.y))
        const long = SEAMS[near.seam]!.length
        lavaRiverWay.value.set(Math.min(long, Math.max(0, mid - LAVA_BOUNCE.stretch / 2)), Math.min(long, Math.max(0, mid + LAVA_BOUNCE.stretch / 2)), time)
        lavaBounceK.value.set(B.glow * k * (1 + 0.12 * Math.sin(seconds(frame, CUE.FORMED) * 1.7) + 0.06 * Math.sin(seconds(frame, CUE.FORMED) * 4.1)), -ARENA.seamDepth + 3 + (1.1 + ARENA.seamDepth - 3) * fillNear(wx(beside.x), wy(beside.y), s.fill))
      }
    }
    // The light of the lava in the seams on what stands near it.
    if (light && s.fill > 0.05) {
      const power = (0.16 + 0.4 * room) * s.fill * (1 - LAVA.dull * s.cool) * (1 + 0.08 * Math.sin(time * 7.3)) * (1 - lavaDay.value)
      for (const p of inPage) light({ x: p.x, y: p.y, z: LAVA.flare.lampZ, colour: [1, 0.4, 0.07], power: power * 0.7 * (1 + LAVA.flare.lamp * lift), reach: 250 * (1 + 0.5 * lift) })
    }
  }

  return {
    object: root,
    standing,
    pose,
    dispose(): void {
      lavaUnder.value = 0
      woundLamps.n.value = 0
      lavaFill.value = 0
      lavaWall.value.set(0, 0)
      lavaSoot.value.z = 0
      lavaDull.value = 0
      fire.dispose()
      seamsGeo.dispose()
      jointsGeo.dispose()
      stuffs.forEach((m) => m.dispose())
      jointStuff.dispose()
      pools.forEach((p) => { p.geo.dispose(); p.pair.forEach((m) => m.dispose()) })
      column.dispose()
      jets.forEach((j) => { j.stuff.dispose(); j.glowStuff.dispose() })
      floorGeo.dispose()
      floorStuff.dispose()
      floorLit.dispose()
      heldLit.dispose()
      heldStuff.dispose()
      crownGeo.dispose()
      waveGeo.dispose()
      bandGeo.dispose()
      waves.forEach((m) => (m.material as THREE.Material).dispose())
      walls.forEach((m) => (m.material as THREE.Material).dispose())
      fronts.forEach((m) => (m.material as THREE.Material).dispose())
      dustGeo.dispose()
      dustStuff.dispose()
      dust.dispose()
      crownStuff.dispose()
      crowns.dispose()
      markGeo.dispose()
      markStuff.dispose()
      marks.dispose()
      burst.dispose()
      gouts.dispose()
      smokeGeo.dispose()
      smokeStuff.dispose()
      smoke.dispose()
      blobs.geometry.dispose()
      blobStuff.dispose()
      blobs.dispose()
    }
  }
}
