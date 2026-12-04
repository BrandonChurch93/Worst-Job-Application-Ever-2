// What burns and floats over the film's floor besides the lava in the seams: the ring of fire of the second stage, the lake that
// stands under the slabs once the lava is at the brim, the embers that drift up through the second round, and the smoke and ash
// that rise from the lake. Film only: made by the lava, which is made the first time a frame of the real film is drawn.
import { clearOfBar } from './bar'
import * as THREE from 'three'
import { CUE, SCENE } from '../../boss/film/cues'
import { SCREEN } from '../../boss/film/screen'
import { ARENA, EYE, PAGE, SEAMS } from '../layout'
import { KEEP, nearStand } from '../clear'
import { arrowAt } from '../../boss/film/path'
import { roomDimNow, roomLightNow } from '../roomlight'
import { SLAB, slabAt, slabCarry } from './slabs'
import { FLARE_GLSL, LAVA_DAY, LAVA_DULL, flareAtPlace, lavaCutAt, flareUniforms, lavaBeamK, lavaBeamLine, lavaDay, lavaShock, lavaShockSpeed, lavaSurge } from './under'

// Every number of it. Places in page px, times in seconds.
export const FIRE = {
  // The ring of fire: a front of flame that runs out from under the boss at the second stage, over the floor, and is
  // gone past the slabs' edge; behind it the floor is scorched and a few fires burn on low to the end.
  ring: {
    x: SLAB.dome.x, y: SLAB.dome.y,
    // Where the front starts and where it dies, px from the middle; how fast it runs, px a second.
    from: 90, to: 640, speed: 560,
    // How many tongues stand ready over the floor; the least and most of each one's width and height, px.
    tongues: 1100, wide: [34, 96] as readonly [number, number], high: [44, 190] as readonly [number, number],
    // Fewer and larger (the sheet critic, sheet 60: "fewer and larger, not a wash"): of the tongues that stand ready this share burns,
    // each this many times as wide and as high, so that there is dark between two of them.
    few: { share: 0.3, larger: 1.6 },
    // A flame with a body (the sheet critic, sheet 61: "several crossing sheets or a thick form, not one card"; "about eight flames at
    // most in the half-size frame"). `build`: 'puffs' draws each flame as `count` puffs that face the lens and climb its axis, born at the
    // root and gone at the top, so that it is a thick form from any side; 'cards' is the two crossed cards of before. Of the tongues
    // that stand ready `share` burn, each `larger` times as wide and as high. `pace`: puffs a second through a place; `tall`: a puff's
    // height to its width; `spread`: how far a puff strays from the axis at the top, as a share of the flame's width; `root`: the lowest
    // share of the flame that may be pale yellow (never white); `smoke`: the share of its height from which it is dark red going to
    // thin dark smoke; `cover`: how much of what stands behind a puff's middle it hides (flame, smoke); `torn`: how far the noise eats
    // a puff's rim (low, high): it pushes the outline about and never reaches the square the puff is drawn on, whose edge would stand in
    // the picture as a ruled line (the sheet critic, sheet 63: "a block of orange and cream RECTANGLES"; they were the puffs' own squares).
    // `near`: a flame whose root stands nearer the lens than this share of the way to the ring's middle is not drawn, whole from the
    // second on (the sheet critic, sheet 63: "No flame or puff nearer the lens than about the boss's front leg"). `solid`: from this
    // much of a puff's fullness on it counts as the flame's body for the lens.
    puffs: { build: 'drop' as 'puffs' | 'cards' | 'drop', count: 16, share: 0.07, larger: 1.7, pace: 7, tall: 1.7, spread: 0.45, root: 0.14, smoke: 0.66, cover: [0.97, 0.55] as readonly [number, number], torn: [0.3, 0.62] as readonly [number, number], near: [0.98, 1.1] as readonly [number, number], low: [0.35, 0.6] as readonly [number, number], solid: 0.7 },
    // The third build (the sheet critic, sheet 64: "the solid drop-shaped body with moving noise on its skin and the torn outline from
    // the mesh itself, puffs only for the smoke above"). A flame is `tongues` bodies that stand together on one root, each a drop
    // turned on its axis (`around` by `along` faces): the first the tallest in the middle, the others `high` of it and `apart` of the
    // flame's width out, each `thick` of that width through; their feet run into one, their tips stand apart at unlike heights. The
    // skin moves up each and pushes its outline about; near the tip it is torn open. `root`: the lowest share that is pale yellow
    // (never white); `rim`: how square to the lens a piece of skin must look to be whole (its edge thins away); `solid`: from this
    // fullness on it hides what is behind it and tells the lens how far it stands. `squat`: a flame is never wider than this share of
    // its height (one that burns low is a small flame, not a wide short one: that stood as a bulb). `grows`: a flame comes up over this many
    // frames where a front has caught it, never in one (the sheet critic, sheet 65: "No body appears or goes in fewer than six
    // frames"). `tears`: the share of a tongue's life after which it begins to end (it thins to nothing where it stands). `part`:
    // the heights in the flame between which the tongues come apart (below the first they stand in the core: one body). `fade`:
    // how square to the lens a piece of skin must look to be whole, at a tongue's side and at its tip (below that its edge fades
    // out; no line, no hatching). `licks`: the tips that tear off, `count` to a flame and each the tip of one of the first
    // tongues, born where that tongue begins to end and gone with it, as long and as thick as these shares of the flame,
    // climbing `climb` of its height meanwhile. `halo`: the light a flame throws on what stands round and behind it (how far in
    // flame widths, how strong, how flat). `leans`: how far the flame and its smoke lean one way. `plume`: the thin dark smoke above, `count` puffs
    // that climb from `from` to `to` of the flame's height, each `wide` of its width, hiding at most `cover`. No rule hides
    // a flame that stands near the lens (the Builder, on sheet 64).
    // `core`: the middle tongue that is always there, its height and thickness (one more tongue, a little thicker: no body of its own).
    // `bed`: the share of their spread the tongues' feet keep at the floor (0: all from one point, a stem; 1: no gathering at all).
    // `big`: a flame that stands tall in the picture (between the two `tall` shares of its height) is a great fire and has its own
    // heart (the sheet critic, sheet 71h: "The great fires get their own heart: yellow-white from the foot through the lower half,
    // orange body, red and torn at the edges and tips; the small fires keep the red foot"; "no ground seen through the lower two
    // thirds"): its tongues stand `closer` to its middle and `thicker`, its `core` taller and thicker, its `heart` wider from its
    // middle line and from the foot up, pale yellow below the two `white` heights.
    // `wavers`: how far the whole flame leans to and fro at its top (flame widths) and how often a second it changes. `heart`: the
    // heights between which the yellow heart begins (under them the flame's middle is orange), and how far from the flame's middle (as the lens sees it, flame widths)
    // it is whole and gone; `pale`: the heights between which the heart goes pale yellow, at the top only. `ember`: the heights between which the foot goes from dark red to the flame's own colour. `kinds`: no two fires of one build (the Builder, Dec 1: "flames of unlike size"; the sheet critic, sheet 70c: "the flames are all one flame"): each flame is somewhere between a slender spire and a broad low bush, by its own seed; `apart`: how far apart its tongues stand, times this, from the one to the other; `high`: how tall they stand, times this. `hearth`: the glow on the crust that the foot is lost in: how far out (flame widths) and how strong.
    drop: { big: { tall: [0.2, 0.32] as readonly [number, number], closer: 0.4, thicker: 0.7, core: [0.62, 0.24] as readonly [number, number], heart: [0.14, 0.36] as readonly [number, number], white: [0.3, 0.6] as readonly [number, number] }, tongues: 12, around: 16, along: 24, high: [0.5, 1.0] as readonly [number, number], thick: [0.09, 0.145] as readonly [number, number], apart: 0.3, life: [5, 8] as readonly [number, number], tears: 0.55, part: [0.2, 0.62] as readonly [number, number], fade: [0.6, 0.95] as readonly [number, number], core: [0.5, 0.16] as readonly [number, number], bed: 0.5, foot: [-1.3, -1.0] as readonly [number, number], floor: [2.2, 0.8] as readonly [number, number], halo: [2.6, 1.6, 0.7] as readonly [number, number, number], leans: 0.2, wavers: [0.5, 7] as readonly [number, number], heart: [0.3, 0.52, 0.06, 0.22] as readonly number[], pale: [0.68, 0.9] as readonly [number, number], kinds: { apart: [0.5, 1.55] as readonly [number, number], high: [1.0, 0.7] as readonly [number, number] }, hearth: [1.5, 0.5, 1.4] as readonly [number, number, number], ember: [0.1, 0.3] as readonly [number, number], down: [0.5, 0.9, 0.45] as readonly [number, number, number], root: 1 / 6, rim: 0.34, solid: 0.5, squat: 0.55, grows: 7, licks: { count: 3, long: [0.08, 0.12] as readonly [number, number], thick: 0.055, climb: 0.34 }, plume: { count: 26, from: 0.95, to: 2.8, wide: 0.4, cover: 0.66, dense: [0.9, 0.75], starts: 0.22, pace: 3.4, sheet: [0.2, 0.4], down: [0.6, 0.74] } },
    // A tongue with a body: `body` is how much of what stands behind it its full middle covers in the dark room (the rest is light
    // added); `firm`: the outer share of a lick's half width over which it goes from full to nothing (small: an edge, large: a haze);
    // `root`: the lowest share of a lick that is yellow (pale yellow in its heart, not white: white is the hero's beam and the boss's
    // core), `licks`: the dark gap between a tip and the piece that has come away from it (a share of the lick's height), and `soot`:
    // how far such a piece goes to soot as it climbs.
    body: 0.9, firm: 0.5, root: 0.17, licks: 0.06, soot: 0.6,
    // The three licks of a card: the least and most of the middle one's height as a share of the card's (it leaps and sinks between
    // them), the side ones' share of that, how far apart they stand and how wide each is at its belly (shares of the card's width), how far it bends,
    // and the piece that comes away from each tip: how often a second, how far it climbs (a share of the lick's height) and its size.
    lick: { high: [0.42, 0.68] as readonly [number, number], side: 0.72, apart: 0.26, wide: 0.2, bend: 0.07, pace: 1.7, climb: 0.2, piece: 0.035 },
    // A card is this much taller than before, since its licks stand in its lower two thirds and the pieces climb in the rest.
    taller: 1.15,
    // No flame stands between the lens and the arrow (the Builder, Dec 1: "nothing over the arrow"; MEASURED on the fifteenth join
    // at film frame 9599: 3636 px of his white body changed by the flames). A flame nearer the lens than he is sinks as its body
    // comes within `clear[1]` px of the room, at his distance, of his middle in the film's own picture, and is gone within
    // `clear[0]`; `half`: half the breadth of a flame's body, in its own widths. Read from the film's lens of that frame, never
    // from a frame number; where the film has no lens of its own nothing is claimed.
    // And no light of a flame lies over him, however far behind him the flame stands (the Builder, Dec 1: "no flame and no flame
    // light on the arrow in any frame"; MEASURED on the fifteenth join at film frame 9599, his white body at (1000, 560): 254, 248,
    // 239 with the flame layers off and 255, 156, 141 with them on, and 254, 248, 239 again with only the halo not drawn). The
    // light of a flame is whole while its round stands `room` px of the picture or more from his whole figure and out within
    // `lightOut`.
    // `box`: his whole figure in the film's picture, px left, right, over and under his middle when a px of the room at his
    // distance is `boxAt` px of the picture (MEASURED on the fifteenth join at 9574, 9590, 9596 and 9599, the figure drawn and
    // not drawn: 1 to 99 in 100 of what changes, his shadow and the acting helper's flame with him). `room`: the px a great
    // fire keeps from that box wherever it is whole; it sinks as it comes nearer and is gone at `greatOut` px, before him or
    // behind him ("sink it there").
    arrow: { clear: [80, 130] as readonly [number, number], half: 0.6, lightOut: 10, greatOut: 20, box: [185, 320, 160, 330] as readonly [number, number, number, number], boxAt: 2.3, room: 50 },
    // A tongue catches in `catches` seconds as the front reaches it and burns down in `burns`; of those beside a seam one in `stays` burns on, this low.
    catches: 0.06, burns: 0.17, stays: 0.3, low: 0.3,
    // The roar's shock: as the boss's ring runs over a seam, every tongue beside it leaps up, this much higher than it burns in the front, and dies down with the lava's flare.
    roar: 0.9,
    // The room answers the arrow: at a pulse of the power-up the tongues beside the seams round him leap this much higher, and at the
    // finishing blast every tongue near its line this much; both lean away from him or from the line by this share of their height.
    pulse: 0.45, blast: 0.7, blown: 0.45,
    // What leaps also swells: a fuller flame, not a needle. The share of its leap that widens it.
    swells: 0.9,
    // No needles: a tongue is never taller than this many times its width; a tall one is made wider.
    slim: 1.6,
    // edgeOn: a card of a tongue is gone when the lens looks along it closer than the first of these (the sine of the angle between
    // the card and the line of sight) and whole from the second.
    edgeOn: [0.08, 0.32] as readonly [number, number],
    // steep: between these two (the cosine of the angle between the lens's sight and the way a tongue rises) a tongue goes from two
    // cards to the one that faces the lens: seen from steeply above, two crossed cards stand as a four-point star.
    steep: [0.55, 0.8] as readonly [number, number],
    // How near a seam a tongue must stand to be one that burns on, px.
    edge: 34,
    // From the cue the boss is down at, no tongue burns on the ground the arena keeps clear (the arrow's last stand, its line to the
    // button, the button and its word) nor within this many px more of it.
    keepOff: 60,
    // A tongue burnt down below this share is out; behind the front the floor is dark but for the few that stay.
    out: 0.08,
    // How far a tongue leans the way the front runs, as a share of its height.
    lean: 0.2,
    // A TRIAL (the Builder and the sheet critic, sheet 67c: "a broken line of fire along the far rim", "flames of unlike height,
    // the tallest up to a fifth of the frame's height", "five or more to be counted at half size", "lighting the slabs"). The rim
    // of the floor catches at the second stage and burns to the end of the fight: `count` places round the rim, `inset` px in
    // from it and `strays` px to and fro, of which `share` burn (so the line is broken); each as high as one of `high` and as
    // wide as one of `wide`, px; the line catches round the rim over `lights` frames; its smoke stands `smoke` as high as another flame's and only its larger flames smoke (`smokes`: from which share of the largest height on, to where fully); only the rim beyond the floor's middle
    // as the lens sees it burns (`far`: from how much farther than the middle a flame begins to stand, to where it stands whole,
    // as shares of the middle's distance), so that no rim flame stands between the lens and the fight. `gaps`: the places that do not
    // burn tall burn low, this share of a flame's height and of its width, without smoke: one broken line of fire, not posts
    // (the sheet critic, sheets 68c and 68d: "low fire (a third of the height) in the gaps", "tallest a fifth of the frame at most").
    // `most`: the tallest a rim flame stands in the picture, as a share of the picture's height, however near the lens comes.
    // Three sizes of fire on the plain (the sheet critic, sheet 70c: "the flames are all one flame", "set out like candles on a
    // cake"; asked: "two or three big ones", "two or three fires joined in a burning line along a crack", "one wind for all").
    // `share`: of the rim's tall flames this share are great fires, `taller` times as tall, and `most` is the tallest one stands
    // in the picture, as a share of its height; `sinks`: the frames before the boss is down over which they sink to the others'
    // height. `lines`: the cracks that burn in a line (a seam that runs out to the rim, and from which share of its length on);
    // `line`: how many fires stand in each and how many px apart; `beside`: their height, px. All of them are of the rim's kind:
    // they stand only beyond the floor's middle as the lens sees it, never between the lens and the fight.
    // The order in which the upright fire is drawn: its bodies, its flames, its smoke. After the wound map's marks on the floor
    // (the wreck helper's, src/arena/wounds/index.ts lines 558 and 559: drawn at 45.7 and 45.75 with a pull toward the lens) and before its dust (line 582: 46.2). Drawn before the marks,
    // the cracks and the pale ash of the floor BEHIND a flame were painted over it (the sheet critic, sheet 70b: "two dark
    // red-brown comma strokes stand in the middle of the yellow heart"). The smoke columns, the jets and the sky's lightning keep
    // their order: with the columns lifted as well the sky helper's lightning was hidden behind one (seen on a draw).
    over: [46.05, 46.1, 46.15] as readonly [number, number, number],
    // And the light a flame throws on the floor (its glow, its hearth, its halo): after the marks as well, so that a crater or a
    // crack beside a fire is lit by it; drawn before them, the marks lay unlit over the light.
    light: [45.9, 45.91, 45.92] as readonly [number, number, number],
    // `stand`: the great fires of the fall (page px, movable here), each `high` px tall and `wide` px across: they catch `lead`
    // frames before the boss falls (CUE.FALL). `nearMost`: the tallest one is built in the picture, as a share of its height.
    // Where they stand (the Builder, Dec 1: "move or narrow that fire until its quad stands over 50 px clear of the mask, as with
    // the jet"): searched on the fifteenth join's lenses over every page place, for a fire 110 px across that is in the picture
    // through the fall, at least 380 px tall there under the health bar's room, and 50 px clear of the arrow's whole figure at
    // every frame from 9530 to 9662, however near the lens it stands. Two parts of the floor are left: the far rim at the
    // picture's right edge, and the far side behind the boss. (The two before, at (1340, 330) and (1340, 400), stood before his
    // limbs through the fall and, nearer the lens than he is, 320 px to his left after the cut at 9596.) After the cut both are
    // outside the picture or far behind him.
    great: { share: 0.14, taller: 1.9, most: 0.26, nearMost: 0.5, sinks: 40, stand: [{ x: 1400, y: 80, high: 300, wide: 110 }, { x: 340, y: 420, high: 330, wide: 110 }] as readonly { x: number; y: number; high: number; wide: number }[], lead: 22, lines: [{ seam: 0, from: 0.45 }, { seam: 8, from: 0.5 }, { seam: 9, from: 0.55 }, { seam: 10, from: 0.4 }, { seam: 11, from: 0.45 }, { seam: 12, from: 0.4 }, { seam: 13, from: 0.45 }, { seam: 14, from: 0.5 }, { seam: 15, from: 0.45 }] as readonly { seam: number; from: number }[], line: [9, 19] as readonly [number, number], beside: [46, 92] as readonly [number, number] },
    rim: { count: 96, clump: { of: 4, apart: 26 }, inset: 92, strays: 30, share: 0.62, gaps: [0.34, 0.6] as readonly [number, number], high: [150, 280] as readonly [number, number], wide: [80, 170] as readonly [number, number], smoke: 0.7, smokes: [0.5, 0.75] as readonly [number, number], lights: 8, far: [0.03, 0.2] as readonly [number, number], most: 0.17 },
    // Nothing burns above this line of the page (the health bar), and lower near it.
    barLine: 150, barSoft: 110,
    // The scorch behind the front: how dark, and the glow of what still smoulders just behind it, px.
    scorch: 0.62, smoulder: 70
  },
  // The lake: how far under the floor its face stands when the lava is at the brim; how fast its crust drifts, px a second.
  lake: { under: 3, plate: 86, past: 30, slot: 14, drift: [30, 13] as readonly [number, number] },
  // Embers: how many, how fast they rise (px a second), how long each lives.
  embers: { count: 260, rise: [50, 130] as readonly [number, number], life: [2.2, 4.6] as readonly [number, number], size: [1.1, 2.6] as readonly [number, number], near: 0.012 },
  // Smoke and ash from the lake: how many puffs, how long each lives, how big it gets.
  ash: { count: 46, life: 5.2, size: [30, 74] as readonly [number, number], rise: 62 }
,
  // The smoke of the biggest fires: a few thin dark columns that stand to the end. Where each stands (page px, movable
  // here: places on the outer seams round the middle, so that from any side some stand behind and beside the boss), how tall it stands and how wide it is at its
  // foot and at its top (px) and how soon it widens (`widens`: under 1, most of it low down), how far the wind has carried its top (page px, the same way for all) and how it bends
  // (1: a straight lean; more: upright at the foot; `straight`: the share of it that is a straight lean), how fast it rolls upward and how fast it first rises (px a second), how dark it is at its foot
  // and at its top, the share of its height over which it thins out at the top, how far it sways (px), the room it
  // leaves round the boss (px round a point `bossHigh` over the floor where the boss stands; only where the smoke stands before the boss, and from `bossBehind` px behind it on none) and the largest it may stand in the picture (as the jets'
  // smoke: thins from the first share of half the picture's height, gone at the second).
  columns: {
    at: [{ x: 716, y: 142 }, { x: 1214, y: 150 }, { x: 1700, y: 376 }, { x: 1700, y: 718 }, { x: 900, y: 1050 }, { x: 642, y: 942 }, { x: 236, y: 710 }, { x: 240, y: 371 }] as readonly { x: number; y: number }[],
    tall: 2300, wide: [210, 455] as readonly [number, number], widens: 0.5, wind: [1000, -260] as readonly [number, number], bend: 2.3, straight: 0.14,
    roll: 150, rise: 700, dark: [1, 0.9] as readonly [number, number], top: 0.3, sway: 22,
    // Its top is not cut off level: a billow stands this share of the column's height higher than the crease beside it, so the top breaks up into lumps.
    ragged: 0.3,
    // Its billows: the smallest and the largest a lump may be along the column (px). The share of its height its foot is lit over.
    lump: [60, 240] as readonly [number, number], lit: 0.14,
    // Its smoke: how grey its core and its edge are, and how much of that it keeps in the dark room.
    body: [0.05, 0.3] as readonly [number, number], night: 0.6,
    // soft: the share of its half width over which its body fades out at its outline.
    soft: 0.13,
    // How short a column may stand in the picture (leaning toward the lens) and its billows still be drawn round.
    squash: [0.22, 3] as readonly [number, number],
    // The far side: how far behind the boss (px of depth from the lens) a column's foot must stand to be drawn at all, and whole.
    farSide: [-320, -120] as readonly [number, number],
    // The room it leaves round the health bar and its word (px of the 1920 by 1080 picture: none within the first, whole from the
    // second) and round the arrow (page px; only where the smoke stands before the arrow, and from `arrowBehind` px behind it on none).
    bar: [40, 130] as readonly [number, number], arrow: 120, arrowBehind: 80,
    // The finishing blast blows them out to both sides of its line: how far the top of one beside the line is carried (px) and the distance from the line at which that has fallen to about a third.
    blownBy: 1100, blownReach: 900,
    boss: 300, bossHigh: 230, bossBehind: 220,
    // A column near the lens is not thinned to a ghost: it stays a body, and is drawn no wider in the picture than `fit` (half its
    // width as a share of half the picture's height, so the strip it is drawn on about 0.22 of 1080 px wide; its billowed outline fills `outline[0]` of
    // that strip plus `outline[1]` of it where a lobe swells, on average under three quarters, so under a tenth of the frame even at full height).
    // Only one that would stand `near` times that share wide, the lens all but inside it, goes.
    fit: 0.22, outline: [0.44, 0.5] as readonly [number, number], near: [0.45, 1.0] as readonly [number, number]
  }
} as const

const wx = (x: number): number => x - PAGE.w / 2
const wy = (y: number): number => PAGE.h / 2 - y
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0, c = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s) }

export interface FireState { fill: number; spill: number; cool: number }
export interface Fire {
  // Lies on the floor.
  object: THREE.Group
  // Stands: goes into the group that is stood upright for a low lens.
  standing: THREE.Group
  // `boss`: where the boss stands on the page, for the room the smoke leaves round it.
  // `arrow`: where the arrow stands on the page, for the room the smoke leaves round it.
  pose(frame: number, s: FireState, boss?: { x: number; y: number }, arrow?: { x: number; y: number } | null): void
  dispose(): void
}

// How far out the front of the fire is at a film frame, px from its middle: below `from` before the second stage.
export function frontAt(frame: number): number {
  const f = FIRE.ring
  return f.from + (f.speed * (frame - CUE.STAGE2)) / SCENE.fps
}
// How high a tongue burns at a film frame at `r` px from the middle: 0 before the front has reached it, 1 as it
// catches, then down; `stays` says whether it is one of the few that burn on low.
export function ringAt(frame: number, r: number, stays = false): number {
  const f = FIRE.ring
  if (r > f.to) return 0
  const t = (frame - CUE.STAGE2) / SCENE.fps - (r - f.from) / f.speed
  if (t <= 0) return 0
  // The front weakens as it runs out.
  const far = 1 - 0.55 * clamp01((r - f.from) / (f.to - f.from))
  const flare = smooth(t / f.catches) * Math.exp(-Math.max(0, t - f.catches) / f.burns) * far
  return stays ? Math.max(flare, f.low * smooth(t / f.catches)) : flare
}

export type Pic = { x: number; y: number; per: number }
// How much of a flame stands (1 whole, 0 gone) by where the arrow is in the film's picture: `hero` his middle, `foot` and `top` the
// flame's, `wide` its breadth in px of the room. A flame behind him is left as it is.
export function clearOfArrow(hero: Pic | null, foot: Pic | null, top: Pic | null, wide: number): number {
  const A = FIRE.ring.arrow
  if (!hero || !foot || !top || foot.per <= hero.per) return 1
  const dx = top.x - foot.x, dy = top.y - foot.y
  const along = clamp01(((hero.x - foot.x) * dx + (hero.y - foot.y) * dy) / (dx * dx + dy * dy || 1))
  const off = (Math.hypot(hero.x - foot.x - along * dx, hero.y - foot.y - along * dy) - A.half * wide * foot.per) / hero.per
  return smooth((off - A.clear[0]) / (A.clear[1] - A.clear[0]))
}
// His whole figure in the film's picture, px: left, top, right, bottom.
export function arrowBox(hero: Pic): readonly [number, number, number, number] {
  const A = FIRE.ring.arrow, s = hero.per / A.boxAt
  return [hero.x - A.box[0] * s, hero.y - A.box[2] * s, hero.x + A.box[1] * s, hero.y + A.box[3] * s]
}
// How far a round of `round` px about (x, y) stands from that box, px of the picture (0 or less: it lies on him).
export function offArrow(hero: Pic, x: number, y: number, round: number): number {
  const b = arrowBox(hero)
  return Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])) - round
}
// How much of a great fire stands (1 whole, 0 gone) by where the arrow is in the film's picture, however far behind him it is:
// `foot` and `top` the fire's, `wide` its breadth in px of the room.
export function greatApart(hero: Pic, foot: Pic, top: Pic, wide: number): number {
  const b = arrowBox(hero), half = (wide / 2) * foot.per
  const x0 = Math.min(foot.x, top.x) - half, x1 = Math.max(foot.x, top.x) + half, y0 = Math.min(foot.y, top.y), y1 = Math.max(foot.y, top.y)
  return Math.hypot(Math.max(b[0] - x1, 0, x0 - b[2]), Math.max(b[1] - y1, 0, y0 - b[3]))
}
export function greatClearOfArrow(hero: Pic | null, foot: Pic | null, top: Pic | null, wide: number): number {
  const A = FIRE.ring.arrow
  if (!hero || !foot || !top) return 1
  return smooth((greatApart(hero, foot, top, wide) - A.greatOut) / (A.room - A.greatOut))
}
// How much of the light a flame throws is drawn (1 all, 0 none) by where the arrow is in the film's picture: `foot` the middle of
// its round of light, `reach` how far that round goes, px of the room. However far behind him the flame stands (the Builder, Dec 1:
// "no flame and no flame light on the arrow in any frame"; MEASURED on the fifteenth join at film frame 9599: with only the halo
// not drawn, 234 px of his white body change in place of 10,912, and the rule that left the light of a flame behind him did
// nothing there): the light goes out as its round comes within `room` px of his whole figure.
export function lightClearOfArrow(hero: Pic | null, foot: Pic | null, reach: number): number {
  const A = FIRE.ring.arrow
  if (!hero || !foot) return 1
  return smooth((offArrow(hero, foot.x, foot.y, reach * foot.per) - A.lightOut) / (A.room - A.lightOut))
}
export type Sight = (frame: number, x: number, y: number, z: number) => { x: number; y: number; per: number } | null
export function makeFire(seed: number, NOISE: string, smokeStuff: () => THREE.ShaderMaterial, slabNow: THREE.Matrix4[], sight: Sight = () => null): Fire {
  // Where the arrow stands in the film's picture at a frame, asked once a frame.
  let heroFrame = -1, heroPic: { x: number; y: number; per: number } | null = null
  const heroIn = (frame: number): { x: number; y: number; per: number } | null => {
    if (frame !== heroFrame) { heroFrame = frame; const a = arrowAt(frame) as { x: number; y: number; z?: number } | null; heroPic = a ? sight(frame, wx(a.x), wy(a.y), a.z ?? 0) : null }
    return heroPic
  }
  const lying = new THREE.Group()
  lying.name = 'arena-fire-lying'
  const standing = new THREE.Group()
  standing.name = 'arena-fire-standing'

  // The lake.
  const lakeStuff = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uRoom: { value: 0 }, uCool: { value: 0 }, uPlate: { value: FIRE.lake.plate }, uDrift: { value: new THREE.Vector2(...FIRE.lake.drift) },
      ...flareUniforms(),
      // The pit of the Submit button stays as it is: no lake shows through it.
      uSlot: { value: new THREE.Vector4(wx(ARENA.slot.x), wy(ARENA.slot.y), ARENA.slot.w / 2 + FIRE.lake.slot, ARENA.slot.h / 2 + FIRE.lake.slot) }
    },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom, uCool, uPlate;
      uniform vec2 uDrift;
      uniform vec4 uSlot;
      varying vec2 vAt;
      ${NOISE}
      ${FLARE_GLSL}
      void main() {
        if ( abs( vAt.x - uSlot.x ) < uSlot.z && abs( vAt.y - uSlot.y ) < uSlot.w ) discard;
        vec2 drift = vec2( uTime * uDrift.x, uTime * uDrift.y );
        vec2 warp = vec2( lavaFbm( vAt / 190.0 + 3.1 ), lavaFbm( vAt / 190.0 + 9.7 ) ) - 0.5;
        vec2 q = vAt + drift + warp * 120.0;
        // Vents: the few stretches where the crust has not closed. Everywhere else the lake is dark plates.
        float open = lavaFbm( vAt / 300.0 - drift / 400.0 + 5.0 + vec2( uTime * 0.11, - uTime * 0.07 ) );
        // Under the boss, in the middle of the floor, the crust is thinner and the lava hotter.
        float mid = 1.0 - smoothstep( 150.0, 470.0, length( vAt ) );
        float vent = smoothstep( 0.56 - 0.1 * mid, 0.82 - 0.06 * mid, open );
        // Plates of crust: large, of uneven size, broken once more only at a vent. Bright seams only where a vent is near;
        // far from one the seam is a dull red hairline and the plates are near black.
        float idL, idM;
        float gL = lavaPlates( q / ( uPlate * 2.1 ), idL ) * uPlate * 2.1;
        float gM = lavaPlates( ( q + 70.0 ) / uPlate, idM ) * uPlate;
        float d = gL;
        float id = idL;
        if ( vent + ( idL - 0.5 ) * 0.45 > 0.55 ) { d = min( d, gM ); id = fract( idL + idM ); }
        float wide = ( 0.9 + 13.0 * vent * vent ) * ( 0.55 + 0.9 * lavaNoise( q / 90.0 + 2.0 ) );
        // No two cracks of one width, and none of one width along its way: here a hair, there a gap (the sheet critic, sheet 61: "a
        // net of orange straps of even width round dark rafts, like giraffe skin"). The melt in a crack is hottest in its middle and
        // falls to deep red at the plates' edges.
        wide *= ( 0.15 + 2.4 * pow( lavaFbm( q / 34.0 + 23.0 ), 2.0 ) ) * ( 0.6 + 0.8 * lavaFbm( q / 9.0 + 41.0 ) );
        float crack = 1.0 - smoothstep( wide * 0.1, wide, d );
        // A plate's rim glows deep red a little way in, not as a broad orange strap round every plate: thin, and uneven along the rim.
        float edgeGlow = exp( - max( d - wide, 0.0 ) / ( ( 1.5 + 5.0 * vent ) * ( 0.4 + 1.6 * lavaFbm( q / 40.0 + 7.0 ) ) ) );
        float bare = smoothstep( 0.8, 0.97, vent + 0.2 * ( id - 0.5 ) ) * ( 0.4 + 0.6 * lavaFbm( ( vAt + drift * 3.0 ) / vec2( 90.0, 26.0 ) ) );
        float plate = 0.015 + 0.05 * id + ( 0.08 + 0.3 * vent ) * edgeGlow * ( 0.25 + 0.75 * vent );
        float heat = max( max( crack * ( 0.18 + 0.8 * vent ), bare * ( 0.6 + 0.3 * lavaFbm( vAt / 40.0 + drift / 30.0 ) ) ), plate );
        heat = max( heat, lavaBubbles( q, uTime ) * ( 0.25 + 0.75 * vent ) );
        heat *= ( 1.0 - 0.86 * uCool ) * mix( 0.06, 1.0, lavaCut( vAt ) );
        // The roar's shock: the lake under the slabs flares with the seams as the ring passes over it.
        float flare = lavaFlare( vAt );
        float calm = heat;
        heat = mix( heat, max( heat, 0.42 + 0.3 * vent + 0.2 * crack ), 0.85 * flare );
        vec3 c = lavaRamp( clamp( heat, 0.0, 1.0 ) ) * ( 0.62 + 0.38 * uRoom );
        c += vec3( 0.0, 0.2, 0.55 ) * smoothstep( 0.88, 1.0, calm ) * ( 1.0 - uCool ) * lavaCut( vAt );
        c += vec3( 1.0, 0.28, 0.02 ) * flare * ( 0.45 + 0.55 * uRoom ) * lavaCut( vAt );
        gl_FragColor = vec4( c, 1.0 );
      }`,
    toneMapped: false,
    fog: false
  })
  const lakeGeo = new THREE.PlaneGeometry(PAGE.w + 2 * FIRE.lake.past, PAGE.h + 2 * FIRE.lake.past)
  const lake = new THREE.Mesh(lakeGeo, lakeStuff)
  lake.frustumCulled = false
  lake.renderOrder = 5.5
  lake.userData.order = 5.5
  lying.add(lake)

  // The ring of fire: every tongue is two cards crossed, standing on the slab under it.
  const card = new THREE.BufferGeometry()
  card.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 0, 1, -0.5, 0, 1, 0, -0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1], 3))
  card.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2))
  card.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
  // The flame of puffs: `count` squares to an instance, the highest first so that the hot root is drawn over what climbs behind it.
  const P = FIRE.ring.puffs
  const puffGeo = new THREE.BufferGeometry()
  {
    const pp: number[] = [], pi: number[] = []
    for (let j = 0; j < P.count; j++) {
      const k = P.count - 1 - j
      pp.push(-1, -1, k, 1, -1, k, 1, 1, k, -1, 1, k)
      pi.push(j * 4, j * 4 + 1, j * 4 + 2, j * 4, j * 4 + 2, j * 4 + 3)
    }
    puffGeo.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3))
    puffGeo.setIndex(pi)
  }
  // Twice: once as the flame, and once more as its body alone, which draws nothing and only says how far from the lens it stands.
  // A flame that is seen through says nothing of that, and the lens then blurs it by what stands behind it: sharp over one piece
  // of floor, soft over the next, with a ruled line between them wherever a slab's lip runs behind the flame.
  const puffUniforms = { uTime: { value: 0 }, uRoom: { value: 0 } }
  const puffMake = (bodyOnly: boolean): THREE.ShaderMaterial => clearOfBar(new THREE.ShaderMaterial({
    uniforms: puffUniforms,
    defines: bodyOnly ? { BODY_ONLY: '' } : {},
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vOwn;
      varying vec4 vPuff;
      varying float vLift;
      void main() {
        vUv = position.xy;
        vOwn = instanceColor.rgb;
        float seed = instanceColor.g * 37.0;
        mat4 own = modelViewMatrix * instanceMatrix;
        // A puff is born at the root, climbs the flame's axis and is gone at its top; the place it has reached is its slot plus the
        // share of a step the time has run, and its own number stays with it as it climbs.
        float run = uTime * ${P.pace.toFixed(1)} * ( 0.8 + 0.4 * fract( seed * 0.37 ) ) + seed;
        float step_ = floor( run );
        float h = ( position.z + run - step_ ) / ${P.count.toFixed(1)};
        float id = position.z - step_;
        float r1 = fract( sin( id * 12.9898 + seed * 78.233 ) * 43758.5453 ), r2 = fract( sin( id * 39.3461 + seed * 11.135 ) * 24634.6345 );
        // It strays from the axis as it climbs, and the whole flame sways more toward its top.
        float stray = ${P.spread.toFixed(2)} * h * ( 0.25 + 0.75 * h );
        vec3 at = vec3( ( r1 - 0.5 ) * stray + 0.14 * sin( h * 5.0 - uTime * 5.0 + seed ) * h, ( r2 - 0.5 ) * stray, h );
        vec4 mid = own * vec4( at, 1.0 );
        float wide = length( ( own * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz );
        // A belly a fifth up, then drawn out to a tip; where it has gone to smoke it widens again.
        float smoke = smoothstep( ${P.smoke.toFixed(2)}, 1.0, h );
        float prof = mix( 0.6, 1.0, smoothstep( 0.0, 0.18, h ) ) * pow( max( 1.0 - h, 0.0 ), 0.9 );
        float size = wide * 0.6 * ( 0.1 + 0.9 * prof + 0.45 * smoke ) * ( 0.75 + 0.5 * r2 ) * smoothstep( 0.0, ${(0.6 / P.count).toFixed(3)}, h );
        // It faces the lens and stands along the way the flame rises in the picture.
        vec3 rise = ( own * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz;
        vec2 up = length( rise.xy ) > 0.05 * length( rise ) ? normalize( rise.xy ) : vec2( 0.0, 1.0 );
        mid.xy += vec2( up.y, - up.x ) * position.x * size + up * position.y * size * ${P.tall.toFixed(2)};
        // How high over the flame's root this corner stands, as a share of the flame's height. A puff's lower half would hang under
        // the floor its flame stands on, and be seen in the open channel beside it, cut off by the slabs' straight lips (the sheet
        // critic, sheet 63: "a block of orange and cream RECTANGLES"): nothing of a flame is drawn under its root.
        vLift = h + position.y * size * ${P.tall.toFixed(2)} / max( length( rise.xy ), 0.3 * length( rise ) );
        // A flame close before the lens fills the picture as a sheet, and a puff a hundred px across shows its grain and its edges as
        // blocks (the sheet critic, sheets 63 and 64: "No flame or puff nearer the lens than about the boss's front leg"): under a low
        // lens one whose root stands nearer than the ring's middle is not drawn at all. A lens that looks from above sees every
        // flame short and from about as far, and all stand.
        float rootFar = - ( own * vec4( 0.0, 0.0, 0.0, 1.0 ) ).z, midFar = - ( modelViewMatrix * vec4( ${wx(FIRE.ring.x).toFixed(1)}, ${wy(FIRE.ring.y).toFixed(1)}, 0.0, 1.0 ) ).z;
        float lowLens = projectionMatrix[ 3 ][ 3 ] == 0.0 ? smoothstep( ${P.low[0].toFixed(2)}, ${P.low[1].toFixed(2)}, length( rise.xy ) / max( length( rise ), 0.0001 ) ) : 0.0;
        vOwn.r = mix( 1.0, smoothstep( ${P.near[0].toFixed(2)}, ${P.near[1].toFixed(2)}, rootFar / max( midFar, 1.0 ) ), lowLens );
        vPuff = vec4( h, r1, smoke, id );
        gl_Position = projectionMatrix * mid;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vOwn;
      varying vec4 vPuff;
      varying float vLift;
      ${NOISE}
      void main() {
        float x = vUv.x, y = vUv.y, h = vPuff.x, smoke = vPuff.z;
        float seed = vOwn.g * 37.0 + vPuff.w * 3.1;
        // A lick: wide low, drawn to a point above. What rises through it eats its rim, more the higher it has climbed: no straight
        // edge, and near the top it is torn into loose licks.
        float fine = lavaFbm( vec2( x * 2.6 + seed, y * 1.9 - uTime * 3.4 + seed * 1.3 ) );
        float thin = lavaFbm( vec2( x * 7.0 + seed * 2.1, y * 4.0 - uTime * 5.2 ) );
        float push = lavaFbm( vec2( x * 2.2 - seed * 1.7, y * 2.4 - uTime * 2.9 + 31.0 ) );
        // The noise pushes the outline about (the middle stays whole: a body), and only near the top it also eats holes: loose licks.
        float torn = mix( ${P.torn[0].toFixed(2)}, ${P.torn[1].toFixed(2)}, h );
        vec2 at = vec2( x, y ) + ( vec2( fine, push ) - 0.5 ) * torn;
        float belly = 0.8 * ( 1.0 - 0.55 * smoothstep( -0.7, 1.0, at.y ) );
        float d = length( vec2( at.x / belly, at.y * 0.96 + 0.08 ) ) + ( thin - 0.5 ) * ( 0.16 + 0.5 * smoothstep( 0.4, 0.9, h ) );
        // Nothing is drawn at the square's own edge: the shape ends inside a circle in it.
        float inSquare = 1.0 - smoothstep( 0.8, 0.98, length( vec2( x, y ) ) );
        float a = ( 1.0 - smoothstep( mix( 0.6, 0.42, h ), mix( 0.74, 0.7, h ), d ) ) * inSquare * vOwn.r * ( 1.0 - smoothstep( 0.9, 1.0, h ) ) * smoothstep( 0.0, 0.035, vLift );
        if ( a < 0.01 ) discard;
        #ifdef BODY_ONLY
          if ( a < ${P.solid.toFixed(2)} || vPuff.z > 0.3 ) discard;
          gl_FragColor = vec4( 0.0 );
          return;
        #endif
        // Pale yellow (never white: white is the hero's beam and the boss's core) only in the heart of the lowest part, then orange,
        // then dark red at the rim of every puff and wherever it has climbed high, then soot. These are light, not paint: a deep orange
        // has a sixth of its red in green.
        float strand = lavaFbm( vec2( x * 9.0 + seed * 2.3, y * 1.6 - uTime * 4.6 ) );
        float heat = clamp( pow( max( 1.0 - h, 0.0 ), 2.2 ) * ( 1.0 - 1.6 * clamp( d, 0.0, 0.75 ) * clamp( d, 0.0, 0.75 ) ) * ( 0.75 + 0.5 * fine ) * mix( 1.0, 0.3 + 1.2 * smoothstep( 0.34, 0.62, strand ), smoothstep( 0.1, 0.4, h ) ), 0.0, 1.0 );
        float lowK = 1.0 - smoothstep( ${(P.root * 0.6).toFixed(2)}, ${(P.root * 1.4).toFixed(2)}, h );
        vec3 c = mix( vec3( 0.22, 0.014, 0.002 ), vec3( 0.95, 0.15, 0.008 ), smoothstep( 0.12, 0.42, heat ) );
        c = mix( c, vec3( 1.2, 0.4, 0.04 ), smoothstep( 0.42, 0.7, heat ) * ( 0.25 + 0.75 * lowK ) );
        c = mix( c, vec3( 1.3, 0.85, 0.24 ), smoothstep( 0.66, 0.9, heat ) * lowK * ( 1.0 - smoothstep( 0.15, 0.45, d ) ) );
        c = mix( c, vec3( 0.03, 0.026, 0.024 ), smoke );
        // A body: it hides what stands behind it; its smoke is thin.
        float cover = mix( ${P.cover[0].toFixed(2)}, ${P.cover[1].toFixed(2)}, smoke ) * mix( 0.7, 1.0, uRoom );
        gl_FragColor = vec4( c * a * ( 1.0 - 0.5 * smoke ), a * cover );
      }`,
    transparent: true,
    blending: bodyOnly ? THREE.NoBlending : THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    colorWrite: !bodyOnly,
    depthWrite: bodyOnly,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  const puffStuff = puffMake(false), puffBody = puffMake(true)
  // The flame of drops: every tongue a drop turned on its axis, a ring of points at each step up it.
  const D = FIRE.ring.drop
  // How far a flame's light goes, in its own widths: the widest of its glow, its hearth and its halo.
  const LIGHT_REACH = Math.max(D.floor[0], D.hearth[0], D.halo[0])
  const HALO_UP = 0.12
  const dropGeo = new THREE.BufferGeometry()
  {
    const pp: number[] = [], tt: number[] = [], pi: number[] = []
    for (let k = 0; k < D.tongues + D.licks.count; k++) {
      const base = pp.length / 3
      for (let j = 0; j <= D.along; j++) for (let i = 0; i < D.around; i++) {
        const a = (i / D.around) * Math.PI * 2
        pp.push(Math.cos(a), Math.sin(a), j / D.along)
        tt.push(k)
      }
      for (let j = 0; j < D.along; j++) for (let i = 0; i < D.around; i++) {
        const a = base + j * D.around + i, b = base + j * D.around + ((i + 1) % D.around), c = a + D.around, d = b + D.around
        pi.push(a, b, d, a, d, c)
      }
    }
    dropGeo.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3))
    dropGeo.setAttribute('aTongue', new THREE.Float32BufferAttribute(tt, 1))
    dropGeo.setIndex(pi)
  }
  // A flame of the rim (its third number is 1) stands only on the rim beyond the floor's middle as the lens sees it.
  const FAR_RULE = /* glsl */ `
        if ( instanceColor.b > 0.25 && projectionMatrix[ 3 ][ 3 ] == 0.0 ) {
          float dFoot = - ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).z, dMid = - ( modelViewMatrix * vec4( ${wx(FIRE.ring.x).toFixed(1)}, ${wy(FIRE.ring.y).toFixed(1)}, 0.0, 1.0 ) ).z;
          shrink *= smoothstep( ${FIRE.ring.rim.far[0].toFixed(3)}, ${FIRE.ring.rim.far[1].toFixed(3)}, ( dFoot - dMid ) / max( dMid, 1.0 ) );
          // And none of them stands taller in the picture than a share of its height (the sheet critic: "tallest a fifth of the frame at most").
          float tallIn = length( ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz ) * projectionMatrix[ 1 ][ 1 ] * 0.5 / max( dFoot, 1.0 );
          shrink *= min( 1.0, ( instanceColor.b > 0.975 ? ${FIRE.ring.great.most.toFixed(3)} : ${FIRE.ring.rim.most.toFixed(3)} ) / max( tallIn, 0.0001 ) );
        } else if ( instanceColor.b > 0.1 && projectionMatrix[ 3 ][ 3 ] == 0.0 ) {
          // A great fire of the near plain (its third number is 0.2) stands on this side of the middle: only its height is held.
          float dFoot = - ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).z;
          float tallIn = length( ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz ) * projectionMatrix[ 1 ][ 1 ] * 0.5 / max( dFoot, 1.0 );
          shrink *= min( 1.0, ${FIRE.ring.great.nearMost.toFixed(3)} / max( tallIn, 0.0001 ) );
        }`
  const NEAR_RULE = /* glsl */ `
        vec3 rise = ( own * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz;
        float shrink = 1.0;
        ${FAR_RULE}`
  const dropMake = (bodyOnly: boolean): THREE.ShaderMaterial => clearOfBar(new THREE.ShaderMaterial({
    uniforms: puffUniforms,
    defines: bodyOnly ? { BODY_ONLY: '' } : {},
    vertexShader: /* glsl */ `
      uniform float uTime;
      attribute float aTongue;
      varying vec3 vOwn;
      varying vec4 vAt;
      varying vec3 vSkin;
      varying float vGoes;
      varying float vOut;
      varying float vBig;
      ${NOISE}
      void main() {
        vOwn = instanceColor.rgb;
        float bigIn = projectionMatrix[ 3 ][ 3 ] == 0.0 ? smoothstep( ${D.big.tall[0].toFixed(2)}, ${D.big.tall[1].toFixed(2)}, length( ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz ) * projectionMatrix[ 1 ][ 1 ] * 0.5 / max( - ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).z, 1.0 ) ) : 0.0;
        vBig = bigIn;
        // (A lick rides one of the first tongues after the core: it is that tongue's tip, torn off. It takes that tongue's numbers.)
        float lick = step( ${(D.tongues - 0.5).toFixed(1)}, aTongue );
        float tid = mix( aTongue, aTongue - ${(D.tongues - 1).toFixed(1)}, lick );
        float seed = instanceColor.g * 37.0 + tid * 5.7;
        mat4 own = modelViewMatrix * instanceMatrix;
        float u = position.z;
        float r1 = fract( sin( seed * 12.9898 ) * 43758.5453 ), r2 = fract( sin( seed * 78.233 ) * 24634.6345 ), r3 = fract( sin( seed * 39.3461 ) * 13758.1127 );
        // The first is the core: it stands at the root always, short and thick, and leaps in its own time. Every other tongue lives
        // ${D.life[0]} to ${D.life[1]} frames (the sheet critic, sheet 66: "A tongue lives 5 to 8 frames"; "many thin tongues with gaps, not three lobes"):
        // it is born at the root in a place of its own, stretches up, tears off its foot and climbs away thinning, and is gone; the
        // next is born elsewhere. No outline can be found again a few frames later.
        float first = 1.0 - step( 0.5, aTongue );
        float carries = step( 0.5, tid ) * ( 1.0 - step( ${(D.licks.count + 0.5).toFixed(1)}, tid ) );
        float lives = uTime * ${SCENE.fps.toFixed(1)} / mix( mix( ${D.life[0].toFixed(1)}, ${D.life[1].toFixed(1)}, r1 ), ${D.life[1].toFixed(1)}, carries ) + r2 * 7.0 + tid * 0.37;
        float ph = fract( lives ), gen = floor( lives );
        float b1 = fract( sin( ( gen + seed ) * 12.9898 ) * 43758.5453 ), b2 = fract( sin( ( gen + seed ) * 78.233 ) * 24634.6345 ), b3 = fract( sin( ( gen + seed ) * 39.3461 ) * 13758.1127 );
        // It grows by its length from the root at its full body (the sheet critic, sheet 67: "No tongue see-through while it
        // grows"), and it ends by thinning to nothing where it stands; no part of it fades.
        float ends = smoothstep( ${D.tears.toFixed(2)}, 1.0, ph ) * ( 1.0 - first );
        // (No two fires of one build: a spire or a bush, by the flame's own seed.)
        float kind = fract( sin( instanceColor.g * 91.731 ) * 43758.5453 );
        float full = mix( ${D.high[0].toFixed(2)}, ${D.high[1].toFixed(2)}, b1 ) * mix( ${D.kinds.high[0].toFixed(2)}, ${D.kinds.high[1].toFixed(2)}, kind );
        float tall = full * smoothstep( 0.0, 0.4, ph ) * ( 1.0 - mix( 0.3, 0.22, carries ) * ends );
        float thick = mix( ${D.thick[0].toFixed(2)}, ${D.thick[1].toFixed(2)}, b2 ) * ( 1.0 - ends ) * ( 1.0 + ${D.big.thicker.toFixed(2)} * bigIn );
        float turn = b3 * 6.2831853;
        vec2 foot = vec2( cos( turn ), sin( turn ) ) * ${D.apart.toFixed(2)} * mix( ${D.kinds.apart[0].toFixed(2)}, ${D.kinds.apart[1].toFixed(2)}, kind ) * ( 0.25 + 0.75 * sqrt( b2 ) ) * ( 1.0 - ${D.big.closer.toFixed(2)} * bigIn );
        float base = 0.0;
        float goes = 1.0;
        if ( first > 0.5 ) {
          tall = mix( ${D.core[0].toFixed(2)}, ${D.big.core[0].toFixed(2)}, bigIn ) * ( 0.74 + 0.4 * lavaNoise( vec2( seed, uTime * 2.7 ) ) );
          thick = mix( ${D.core[1].toFixed(2)}, ${D.big.core[1].toFixed(2)}, bigIn );
          foot = vec2( 0.0 );
        }
        // A lick (the sheet critic, sheet 67: "at most three at a time, each born from a tip that tears off, rising 15 to 30 film
        // px a frame, shrinking, gone in 3 to 4 frames"): where its tongue begins to end, its tip comes off, climbs on along the
        // tongue's own path and shrinks to nothing as the tongue does. Until then there is no lick.
        float life = clamp( ( ph - ${D.tears.toFixed(2)} ) / ${(1 - D.tears).toFixed(2)}, 0.0, 1.0 );
        if ( lick > 0.5 ) {
          float there = step( ${D.tears.toFixed(2)}, ph );
          tall = mix( ${D.licks.long[0].toFixed(2)}, ${D.licks.long[1].toFixed(2)}, b3 ) * ( 1.0 - 0.5 * life );
          thick = ${D.licks.thick.toFixed(3)} * ( 0.8 + 0.5 * b2 ) * pow( 1.0 - life, 0.6 ) * there;
          base = full * 0.74 + ${D.licks.climb.toFixed(2)} * life;
        }
        float w = base + u * tall;
        // It bends as it climbs, one way low and the other high, and the bend travels up it; the tongues lean in to one another.
        vec2 sway = vec2( sin( w * 4.2 - uTime * 5.3 + seed ), cos( w * 3.4 - uTime * 4.1 + seed * 1.7 ) ) * 0.11 * w * w
          + ( vec2( lavaNoise( vec2( seed * 1.3, uTime * 1.9 + w * 1.6 ) ), lavaNoise( vec2( seed * 2.1 + 9.0, uTime * 1.9 + w * 1.6 ) ) ) - 0.5 ) * 0.2 * w;
        // (The whole flame leans a little one way, and its smoke goes on along that lean.)
        sway.x += ${D.leans.toFixed(2)} * w * w;
        // And the whole of it wavers, another way every few frames: its lean and its outline are not found again in the next frame.
        float whole = instanceColor.g * 37.0;
        sway += ( vec2( lavaNoise( vec2( whole, uTime * ${D.wavers[1].toFixed(1)} ) ), lavaNoise( vec2( whole + 9.0, uTime * ${D.wavers[1].toFixed(1)} ) ) ) - 0.5 ) * ${D.wavers[0].toFixed(2)} * w * ( 0.4 + 0.6 * w );
        // And its tip wavers faster than its body: no straight side.
        sway += vec2( sin( w * 10.0 - uTime * 8.0 + seed * 2.9 ), cos( w * 8.6 - uTime * 6.7 + seed * 0.7 ) ) * 0.075 * smoothstep( 0.15, 0.9, w );
        // All spring from one root, spread to the belly and lean in again toward the tips: one drop below, apart above.
        // (The sheet critic, sheet 67: "The foot of the flame one bright body, the tongues parting only above the lower third.")
        vec2 centre = foot * mix( ${D.bed.toFixed(2)}, 1.0, smoothstep( ${D.part[0].toFixed(2)}, ${D.part[1].toFixed(2)}, w ) ) * ( 1.0 - 0.3 * u * ( 1.0 - lick ) ) + sway;
        // A drop: a narrow foot, a belly a fifth up, then drawn out to a point. What rises through it pushes its skin about, more
        // the higher: the outline is the body's own and nowhere straight. (A lick: a point below and above.)
        // A lick is round below and drawn out above: a drop of fire, no kite.
        // (Every tongue and the core are closed below: drawn in to next to nothing at the foot. Left open there, a lens that looks
        // down on the flame saw the cut end of a tube, a pale stump on the crust.)
        float prof = mix( mix( mix( 0.3, 1.0, smoothstep( 0.0, 0.36, u ) ) * pow( max( 1.0 - u, 0.0 ), 0.75 ), mix( 0.3, 1.0, smoothstep( 0.0, 0.36, u ) ) * pow( max( 1.0 - u, 0.0 ), 1.0 ), first ), sqrt( max( 1.0 - pow( 2.0 * pow( u, 0.7 ) - 1.0, 2.0 ), 0.0 ) ), lick );
        float n = lavaFbm( vec2( position.x * 0.8 + seed, position.y * 0.8 + w * 6.0 - uTime * 3.6 ) );
        float rad = thick * prof * ( 1.0 + ( n - 0.5 ) * mix( mix( 0.15, 1.1, smoothstep( 0.1, 0.8, u ) ) * ( 1.0 - 0.6 * first ), 0.45, lick ) );
        ${NEAR_RULE}
        vec3 at = vec3( centre + position.xy * rad, w ) * shrink;
        // Seen from above a tall flame is a long streak across the floor (the plank of sheets 65 and 66 was one: a tall flame at
        // the picture's lower edge, its tongues running a third of the way up it). The more the lens looks down a flame, the
        // shorter it stands.
        vec3 eye0 = projectionMatrix[ 3 ][ 3 ] == 0.0 ? normalize( - ( own * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz ) : vec3( 0.0, 0.0, 1.0 );
        at.z *= 1.0 - ${D.down[2].toFixed(2)} * smoothstep( ${D.down[0].toFixed(2)}, ${D.down[1].toFixed(2)}, abs( dot( rise / max( length( rise ), 0.0001 ), eye0 ) ) );
        vec4 mid = own * vec4( at, 1.0 );
        // How square to the lens this piece of skin looks; a lens that looks down a tongue sees all of its skin edge on, and there
        // the whole of it counts.
        vec3 out_ = normalize( ( own * vec4( position.xy, 0.0, 0.0 ) ).xyz + 0.35 * thick * length( ( own * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz ) * rise / max( length( rise ), 0.0001 ) );
        vec3 sight = projectionMatrix[ 3 ][ 3 ] == 0.0 ? normalize( - mid.xyz ) : vec3( 0.0, 0.0, 1.0 );
        float steep = smoothstep( 0.74, 0.96, abs( dot( rise / max( length( rise ), 0.0001 ), sight ) ) );
        // (For its colour a lick is the top of a tongue, and it goes out as it climbs.)
        // (How square, as a share of the most it can be from where the lens stands: seen from above, the skin of an upright tongue
        // is nowhere square to the lens, and by the plain measure the whole tongue was a see-through sheet.)
        float axis = abs( dot( rise / max( length( rise ), 0.0001 ), sight ) );
        float square = clamp( abs( dot( out_, sight ) ) / max( sqrt( max( 1.0 - axis * axis, 0.0 ) ), 0.3 ), 0.0, 1.0 );
        vAt = vec4( mix( u, 0.56 + 0.3 * life + 0.1 * u, lick ), at.z / max( shrink, 0.0001 ), mix( square, 1.0, steep ), aTongue );
        vSkin = vec3( position.xy, w );
        // How far from the flame's own axis this piece of skin stands, in the flame's measure: the fire has a heart of its own.
        // (Measured across the line of sight, not round the axis: the tongues that stand before the axis as the lens sees it are the
        // heart, whichever they are. Round the axis, the outer tongues hid the hot ones and the foot stood as a tan sheaf.)
        vec2 off = centre + position.xy * rad;
        vec3 ex = ( own * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz, ey = ( own * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
        vec3 toIt = projectionMatrix[ 3 ][ 3 ] == 0.0 ? normalize( ( own * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz ) : vec3( 0.0, 0.0, - 1.0 );
        vec2 lie = vec2( dot( toIt, ex ), dot( toIt, ey ) ) / max( length( ex ), 0.0001 );
        vec2 sh = lie / max( length( lie ), 0.0001 );
        vOut = mix( length( off ), abs( off.x * sh.y - off.y * sh.x ), smoothstep( 0.15, 0.45, length( lie ) ) );
        // A flame whose foot stands below the picture's lower edge is cut by it: its tips cross the corner as a plank from nowhere
        // (the sheet critic, sheets 65 and 66). It comes in as its foot comes into the picture.
        vec4 footAt = projectionMatrix * own * vec4( 0.0, 0.0, 0.0, 1.0 );
        float inPicture = projectionMatrix[ 3 ][ 3 ] == 0.0 ? ( footAt.w > 0.0 ? smoothstep( ${D.foot[0].toFixed(2)}, ${D.foot[1].toFixed(2)}, footAt.y / footAt.w ) : 0.0 ) : 1.0;
        vGoes = goes * inPicture;
        gl_Position = projectionMatrix * mid;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec3 vOwn;
      varying vec4 vAt;
      varying vec3 vSkin;
      varying float vGoes;
      varying float vOut;
      varying float vBig;
      ${NOISE}
      void main() {
        float u = vAt.x, high = vAt.y, face = vAt.z, w = vSkin.z;
        float seed = vOwn.g * 37.0 + vAt.w * 5.7;
        // What rises through it: a soft change of heat, no drawn streak (the sheet critic, sheet 67: "drawn grooves").
        float strand = 0.6 * lavaNoise( vec2( vSkin.x * 2.2 + seed * 2.3, vSkin.y * 2.2 + w * 2.4 - uTime * 4.6 ) ) + 0.4 * lavaNoise( vec2( vSkin.x * 4.0 - seed, vSkin.y * 4.0 + w * 5.0 - uTime * 7.0 ) );
        // Its edge is no line and no hatching: where the body turns from the lens it ends by fading, wider toward its tip, and the
        // tip itself fades out along its length (the sheet critic, sheet 67: "No outline line on any tongue. The edge ends by
        // fading over 3 to 6 film px, tips more than sides.").
        float tipK = smoothstep( 0.5, 1.0, u );
        // Its foot is no level line: every tongue begins a little higher or lower than the next, and comes in out of nothing there
        // (all of them cut at one height stood on the crust as a bundle of sawn stubs).
        // (One height to a tongue and a soft way in: with the fine noise in it the foot stood full of grey grain, the crust seen through pin holes.)
        float sill = 0.02 + 0.13 * lavaNoise( vec2( seed * 3.1, uTime * 2.3 ) );
        float rooted = smoothstep( sill, sill + 0.12, w );
        float a = smoothstep( 0.0, mix( ${D.fade[0].toFixed(2)}, ${D.fade[1].toFixed(2)}, tipK ), face ) * rooted * ( 1.0 - smoothstep( 0.78, 1.0, u ) ) * vGoes;
        if ( a < 0.01 ) discard;
        #ifdef BODY_ONLY
          if ( a < ${D.solid.toFixed(2)} ) discard;
          gl_FragColor = vec4( 0.0 );
          return;
        #endif
        // Light, not paint. Its colour goes along its own length, yellow-orange at the foot to deep red at the tip, and it has an
        // inside: brighter along its middle than at its edge (the sheet critic, sheet 67: "No tongue has an inside"). The colour
        // does not darken toward the edge to a line: the edge is the same fire with less of it there.
        // (Inside the flame's heart a tongue takes the flame's colour for its height there, not its own from foot to tip, and has no
        // dim edge of its own: a short tongue before the heart stood in the yellow as a dark red hook, a pen stroke (the sheet
        // critic, sheet 70b: "dark hooks in the heart", "like horns or a tulip drawn in pen").)
        float inHeart = 1.0 - smoothstep( ${D.heart[3].toFixed(2)}, ${(D.heart[3] * 2).toFixed(2)}, vOut );
        float t = clamp( mix( mix( u, clamp( w, 0.0, 1.0 ), 0.3 ), clamp( w, 0.0, 1.0 ) * 0.6, inHeart ) * mix( 1.0, 0.5, 1.0 - step( 0.5, vAt.w ) ) + ( strand - 0.5 ) * 0.14 * ( 1.0 - inHeart ), 0.0, 1.0 );
        float mid = mix( smoothstep( 0.2, 0.95, face ), 1.0, inHeart );
        float lowK = 1.0 - smoothstep( ${(D.root * 0.75).toFixed(3)}, ${(D.root * 1.5).toFixed(3)}, max( high, 0.8 * u ) );
        // (Orange, not amber: the sheet critic, sheet 71a: "one soft pale yellow tongue", "little orange". Measured on a draw, the green of
        // the flames' px stood at a median of 166 to 183 of 255; an orange body stands near 110 to 130.)
        vec3 c = mix( vec3( 1.25, 0.2, 0.012 ), vec3( 1.2, 0.16, 0.01 ), smoothstep( 0.0, 0.34, t ) );
        c = mix( c, vec3( 0.95, 0.085, 0.005 ), smoothstep( 0.3, 0.62, t ) );
        c = mix( c, vec3( 0.5, 0.03, 0.002 ), smoothstep( 0.6, 0.95, t ) );
        // (Toward its edge it is redder as well as dimmer, by degrees: the hot middle of a flame, not a rim line.)
        c = c * mix( vec3( 0.64, 0.42, 0.35 ), vec3( 1.0 ), mid ) + vec3( 0.06, 0.06, 0.008 ) * mid * mid * ( 1.0 - smoothstep( 0.3, 0.85, t ) );
        // (Only the core is near white-yellow at the root, never white: white is the hero's beam and the boss's core.)
        // (The core is no pale body of its own: a core near white all over stood under the tongues as a pale stone. The root is
        // the brightest place of the flame along the middle of what stands there, yellow, never white.)
        float coreK = 1.0 - step( 0.5, vAt.w );
        // The foot of the whole flame has an inside of its own: hottest on the flame's axis (yellow, never white), orange round it
        // and red and thin at its outline. One flat orange over all of it stood on the crust as a mound of clay.
        // (The sheet critic, sheet 68: "a yellow-white heart from the foot through the lower half"; pale yellow, its blue low: white
        // is the hero's beam and the boss's core. Its outline there is a dark red, whole: thinned, the crust showed through as tan.)
        // (The Builder, Dec 1, on sheet 71a: "a red foot, an orange body, a pale tip only at the top"; the sheet critic: "the flame
        // with a dark red foot and an orange body, yellow only in the heart". Up the flame's own middle: dark red at the crust, orange
        // by the ember heights, the yellow heart coming in between the two heart heights, and pale yellow, never white, between the two
        // pale heights, which only the tallest tongues reach. The yellow from the foot up stood on the crust as a butter pool.)
        float low = mix( 1.0 - smoothstep( ${D.heart[0].toFixed(2)}, ${D.heart[1].toFixed(2)}, w ), 1.0 - smoothstep( 0.02, 0.09, w ), vBig );
        // (Yellow only where the flame is whole: a thin yellow over a dark ground is khaki, an olive tongue; thin fire is orange and red.)
        float heartK = ( 1.0 - smoothstep( mix( ${D.heart[2].toFixed(2)}, ${D.big.heart[0].toFixed(2)}, vBig ), mix( ${D.heart[3].toFixed(2)}, ${D.big.heart[1].toFixed(2)}, vBig ), vOut ) ) * ( 1.0 - low ) * smoothstep( 0.55, 0.9, a );
        c = mix( c, vec3( 1.5, 0.86, 0.12 ), 0.95 * heartK );
        // (A great fire: pale yellow in the lower half of its heart, its blue kept low; white is the hero's beam and the boss's core.)
        c = mix( c, vec3( 1.5, 1.12, 0.42 ), 0.85 * heartK * vBig * ( 1.0 - smoothstep( ${D.big.white[0].toFixed(2)}, ${D.big.white[1].toFixed(2)}, w ) ) );
        c = mix( c, vec3( 1.5, 1.06, 0.34 ), 0.9 * heartK * smoothstep( ${D.pale[0].toFixed(2)}, ${D.pale[1].toFixed(2)}, w ) );
        // Round the heart, and under it, a bright orange, before the red of the outline.
        c = mix( c, vec3( 1.4, 0.3, 0.018 ), 0.7 * ( 1.0 - heartK ) * ( 1.0 - smoothstep( 0.2, 0.34, vOut ) ) );
        float skirt = smoothstep( 0.26, 0.44, vOut ) * low;
        c *= mix( vec3( 1.0 ), vec3( 0.9, 0.42, 0.25 ), skirt );
        // (And its foot: dark red at the crust across its whole width, rising to orange; the sheet critic, sheets 70b and 71a.)
        float footK = 1.0 - smoothstep( ${D.ember[0].toFixed(2)}, ${D.ember[1].toFixed(2)}, w );
        c = mix( c, vec3( 0.5, 0.035, 0.003 ), footK * ( 1.0 - vBig * ( 1.0 - smoothstep( 0.2, 0.4, vOut ) ) ) );
        // A lick is a bright orange drop of fire (the sheet critic, sheet 68: "a dull red-brown drop": it took the tip's red).
        c = mix( c, vec3( 1.5, 0.3, 0.02 ), step( ${(D.tongues - 0.5).toFixed(1)}, vAt.w ) );
        c += vec3( 0.05, 0.035, 0.004 ) * mid * mid * lowK;
        // The core is one more tongue, the one in the middle that is always there, a little thicker than the rest: as a thick drop of
        // its own it stood under the tongues as a pale bell, a bottle and a mound (sheet 68's passes 5 to 11).
        // It hides what is behind it as far as it is there: no light added over a pale floor (that made the cream sheet).
        float cover = mix( 0.7, 1.0, uRoom );
        gl_FragColor = vec4( c * a, a * cover );
      }`,
    transparent: true,
    blending: bodyOnly ? THREE.NoBlending : THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    colorWrite: !bodyOnly,
    depthWrite: bodyOnly,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  const dropStuff = dropMake(false), dropBody = dropMake(true)
  // The thin dark smoke over a flame of drops: a few puffs that face the lens and climb from its tips.
  const plumeGeo = new THREE.BufferGeometry()
  {
    const pp: number[] = [], pi: number[] = []
    for (let j = 0; j < D.plume.count; j++) {
      const k = D.plume.count - 1 - j
      pp.push(-1, -1, k, 1, -1, k, 1, 1, k, -1, 1, k)
      pi.push(j * 4, j * 4 + 1, j * 4 + 2, j * 4, j * 4 + 2, j * 4 + 3)
    }
    plumeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3))
    plumeGeo.setIndex(pi)
  }
  const plumeStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: puffUniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vPuff;
      varying float vThin;
      void main() {
        vUv = position.xy;
        float seed = instanceColor.g * 37.0;
        mat4 own = modelViewMatrix * instanceMatrix;
        float run = uTime * ${D.plume.pace.toFixed(1)} * ( 0.8 + 0.4 * fract( seed * 0.37 ) ) + seed;
        float step_ = floor( run );
        float h = ( position.z + run - step_ ) / ${D.plume.count.toFixed(1)};
        float id = position.z - step_;
        float r1 = fract( sin( id * 12.9898 + seed * 78.233 ) * 43758.5453 ), r2 = fract( sin( id * 39.3461 + seed * 11.135 ) * 24634.6345 );
        ${NEAR_RULE}
        // One column to a flame (the sheet critic, sheet 67): it goes on along the flame's lean, and it widens as it climbs.
        float up = mix( ${D.plume.from.toFixed(2)}, ${D.plume.to.toFixed(2)}, h ) * mix( 1.0, ${FIRE.ring.rim.smoke.toFixed(2)}, step( 0.25, instanceColor.b ) );
        vec3 at = vec3( ( r1 - 0.5 ) * 0.6 * h + 0.14 * sin( h * 4.0 - uTime * 1.7 + seed ) * h + ${D.leans.toFixed(2)} * up * up, ( r2 - 0.5 ) * 0.6 * h, up ) * shrink;
        vec4 mid = own * vec4( at, 1.0 );
        float size = length( ( own * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz ) * ${D.plume.wide.toFixed(2)} * ( 0.7 + 2.5 * h ) * ( 0.8 + 0.4 * r2 ) * shrink;
        mid.xy += position.xy * size;
        mid.z -= 1.5 * size;
        // Smoke is a thin thread over a flame that stands far off. Close to the lens the same puff would lie over the frame as a
        // sheet: the larger it would be drawn, the less of it there is, to none.
        float sheet = projectionMatrix[ 3 ][ 3 ] == 0.0 ? size * projectionMatrix[ 1 ][ 1 ] / max( - mid.z, 0.0001 ) : 0.0;
        vPuff = vec3( h, id, seed );
        vec4 footAt = projectionMatrix * own * vec4( 0.0, 0.0, 0.0, 1.0 );
        float inPicture = projectionMatrix[ 3 ][ 3 ] == 0.0 ? ( footAt.w > 0.0 ? smoothstep( ${D.foot[0].toFixed(2)}, ${D.foot[1].toFixed(2)}, footAt.y / footAt.w ) : 0.0 ) : 1.0;
        // Seen from above, against the floor, a column of smoke is a dark smear on it: it is for the lens that looks along the floor.
        vec3 eye0 = projectionMatrix[ 3 ][ 3 ] == 0.0 ? normalize( - ( own * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz ) : vec3( 0.0, 0.0, 1.0 );
        float along = 1.0 - smoothstep( ${D.plume.down[0].toFixed(2)}, ${D.plume.down[1].toFixed(2)}, abs( dot( rise / max( length( rise ), 0.0001 ), eye0 ) ) );
        // (Of the rim's flames only the large ones smoke: one column to a large flame, not a wood of them.)
        vThin = mix( 1.0, clamp( ( instanceColor.b - 0.5 ) * 2.0, 0.0, 1.0 ), step( 0.25, instanceColor.b ) ) * inPicture * along * ( 1.0 - smoothstep( ${D.plume.sheet[0].toFixed(3)}, ${D.plume.sheet[1].toFixed(3)}, sheet ) );
        gl_Position = projectionMatrix * mid;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vPuff;
      varying float vThin;
      ${NOISE}
      void main() {
        float h = vPuff.x, seed = vPuff.z + vPuff.y * 3.1;
        float eat = lavaFbm( vec2( vUv.x * 1.9 + seed, vUv.y * 1.9 - uTime * 0.9 + seed * 1.3 ) );
        float d = length( vUv ) + ( eat - 0.5 ) * 0.45;
        float a = ( 1.0 - smoothstep( 0.05, 0.74, d ) ) * ( 1.0 - smoothstep( 0.82, 0.98, length( vUv ) ) ) * smoothstep( 0.0, ${D.plume.starts.toFixed(2)}, h ) * pow( max( 1.0 - h, 0.0 ), 0.5 ) * ${D.plume.cover.toFixed(2)} * mix( ${D.plume.dense[0].toFixed(2)}, ${D.plume.dense[1].toFixed(2)}, smoothstep( 0.0, 0.5, h ) ) * vThin;
        if ( a < 0.01 ) discard;
        // Soot, lit a dull red from below where it has just left the flame.
        // (Darker than the sky behind it, at its base most: "upright pencil smudges, lighter than the sky behind" was sheet 67.)
        vec3 c = vec3( 0.009, 0.008, 0.008 ) * ( 0.6 + 0.8 * h ) + vec3( 0.03, 0.005, 0.001 ) * ( 1.0 - smoothstep( 0.0, 0.1, h ) ) * ( 0.4 + 0.6 * uRoom );
        gl_FragColor = vec4( c * a, a );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  // The light a flame throws on the floor round its foot: a disc laid on the floor, and what it draws is multiplied into what lies
  // there (pale stone goes warm and brighter, black crust stays black), as light is. Strongest at the foot, none a flame's width out.
  const glowGeo = new THREE.CircleGeometry(1, 24)
  const glowStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: puffUniforms,
    vertexShader: /* glsl */ `
      attribute float aLit;
      varying vec2 vUv;
      varying vec3 vOwn;
      void main() {
        vUv = position.xy;
        vOwn = vec3( instanceColor.r * aLit, instanceColor.gb );
        mat4 own = modelViewMatrix * instanceMatrix;
        float shrink = 1.0;
        ${FAR_RULE}
        gl_Position = projectionMatrix * own * vec4( position.xy * ${D.floor[0].toFixed(2)} * shrink, 0.03, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vOwn;
      ${NOISE}
      void main() {
        float g = pow( max( 1.0 - length( vUv ), 0.0 ), 1.5 ) * ( 0.75 + 0.5 * lavaNoise( vec2( vOwn.g * 37.0, uTime * 6.0 ) ) ) * vOwn.r;
        // (Warmer as well as brighter: a pale floor has no room left to be brighter, so the light also takes its blue.)
        gl_FragColor = vec4( vec3( 1.0 ) + vec3( 1.0, 0.3, -0.45 ) * ${D.floor[1].toFixed(2)} * g * uRoom, 1.0 );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor,
    blendDst: THREE.ZeroFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  // The glow on the crust under a flame: light added, pale yellow under its middle and deep orange out to nothing, so that the foot
  // ends in light and not on a line or a mound (the sheet critic, sheet 68: "the foot ... lost in a glow on the crust, no mound").
  const hearthStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: puffUniforms,
    vertexShader: /* glsl */ `
      attribute float aLit;
      varying vec2 vUv;
      varying vec3 vOwn;
      void main() {
        vUv = position.xy;
        vOwn = vec3( instanceColor.r * aLit, instanceColor.gb );
        mat4 own = modelViewMatrix * instanceMatrix;
        float shrink = 1.0;
        ${FAR_RULE}
        gl_Position = projectionMatrix * own * vec4( position.xy * ${D.hearth[0].toFixed(2)} * shrink, 0.02, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vOwn;
      ${NOISE}
      void main() {
        float r = length( vUv );
        float g = pow( max( 1.0 - r, 0.0 ), ${D.hearth[2].toFixed(2)} ) * ( 0.8 + 0.4 * lavaNoise( vec2( vOwn.g * 37.0 + 2.0, uTime * 7.0 ) ) ) * vOwn.r;
        if ( g < 0.004 ) discard;
        vec3 c = mix( vec3( 1.0, 0.17, 0.01 ), vec3( 1.3, 0.45, 0.04 ), exp( - r * r * 60.0 ) );
        gl_FragColor = vec4( c * g * ${D.hearth[1].toFixed(2)} * ( 0.35 + 0.65 * uRoom ), 1.0 );
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  // The light a flame throws on what stands round it and behind it: a round of light that faces the lens at the flame's foot. What it
  // draws makes what lies there brighter by a share of itself, as light does: a dark sky stays dark, a slab goes warm (the sheet
  // critic, sheet 67: "Light from each far flame on the slabs within two flame widths: warmer by 20 red or more, fading out").
  // What stands before the flame is not touched by it.
  const haloStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: puffUniforms,
    vertexShader: /* glsl */ `
      attribute float aLit;
      varying vec2 vUv;
      varying vec3 vOwn;
      void main() {
        vUv = position.xy;
        vOwn = vec3( instanceColor.r * aLit, instanceColor.gb );
        mat4 own = modelViewMatrix * instanceMatrix;
        vec4 mid = own * vec4( 0.0, 0.0, ${HALO_UP.toFixed(2)}, 1.0 );
        float shrink = 1.0;
        ${FAR_RULE}
        float size = length( ( own * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz ) * ${D.halo[0].toFixed(2)} * shrink;
        mid.xy += position.xy * size * vec2( 1.0, ${D.halo[2].toFixed(2)} );
        gl_Position = projectionMatrix * mid;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vOwn;
      ${NOISE}
      void main() {
        float g = pow( max( 1.0 - length( vUv ), 0.0 ), 1.6 ) * ( 0.8 + 0.4 * lavaNoise( vec2( vOwn.g * 37.0 + 5.0, uTime * 6.0 ) ) ) * vOwn.r;
        gl_FragColor = vec4( vec3( 1.0, 0.3, 0.02 ) * ${D.halo[1].toFixed(2)} * g * uRoom, 1.0 );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  const flameStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uRoom: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vOwn;
      varying float vFace;
      void main() {
        vUv = uv;
        vOwn = instanceColor.rgb;
        // A tongue is two cards crossed. A card the lens looks along would stand in the picture as a sliver, a spike of fire: it
        // goes out as it turns edge on to the lens, and the card across it carries the flame.
        mat4 own = modelViewMatrix * instanceMatrix;
        vec3 along = ( own * vec4( abs( position.x ) > 0.25 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), 0.0 ) ).xyz;
        vec3 rise = ( own * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz;
        vec3 across = cross( along, rise );
        vec4 mid = own * vec4( 0.0, 0.0, 0.5, 1.0 );
        vec3 sight = projectionMatrix[ 3 ][ 3 ] == 0.0 ? normalize( mid.xyz ) : vec3( 0.0, 0.0, 1.0 );
        float faces = abs( dot( across / max( length( across ), 1e-6 ), sight ) );
        vFace = smoothstep( ${FIRE.ring.edgeOn[0].toFixed(2)}, ${FIRE.ring.edgeOn[1].toFixed(2)}, faces );
        // A lens that looks steeply down on a tongue sees both its cards short and wide, and the two stand as a four-point star.
        // There only the card that faces the lens more is drawn (FIRE.ring.steep).
        vec3 alongB = ( own * vec4( abs( position.x ) > 0.25 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 ), 0.0 ) ).xyz;
        vec3 acrossB = cross( alongB, rise );
        float facesB = abs( dot( acrossB / max( length( acrossB ), 1e-6 ), sight ) );
        float steep = projectionMatrix[ 3 ][ 3 ] == 0.0 ? smoothstep( ${FIRE.ring.steep[0].toFixed(2)}, ${FIRE.ring.steep[1].toFixed(2)}, abs( dot( rise / max( length( rise ), 1e-6 ), sight ) ) ) : 0.0;
        vFace *= mix( 1.0, smoothstep( -0.12, 0.12, faces - facesB ), steep );
        gl_Position = projectionMatrix * own * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vOwn;
      varying float vFace;
      ${NOISE}
      void main() {
        float x = vUv.x - 0.5, y = vUv.y;
        float seed = vOwn.g * 37.0;
        // A tongue with a body (the sheet critic, sheet 60: "a yellow-white root, an orange body, dark red tips that break off as
        // separate licks, dark gaps between tongues; not a wash"). A card holds three licks side by side, the middle one the tallest:
        // each a drop shape that stands on the melt, wide low and drawn to a tip, with an edge that what rises through it eats but
        // that is an edge; each sways more toward its tip and leaps and sinks in its own time. Between two licks: nothing.
        float fine = lavaFbm( vec2( x * 13.0 + seed, y * 7.0 - uTime * 6.0 ) );
        float eat = lavaFbm( vec2( x * 6.0 + seed * 1.7, y * 3.2 - uTime * 3.8 ) );
        // What a flame is made of: strands that rise, hot ones and dark red ones side by side. Not a sheet of one orange.
        float strand = lavaFbm( vec2( x * 26.0 + seed * 2.3, y * 2.6 - uTime * 4.6 ) );
        float a = 0.0, heat = 0.0, tip = 0.0, away = 0.0, lowK = 0.0;
        for ( int k = 0; k < 3; k ++ ) {
          float fk = float( k );
          float sk = seed + fk * 17.3;
          float hk = ( ${FIRE.ring.lick.high[0].toFixed(2)} + ${(FIRE.ring.lick.high[1] - FIRE.ring.lick.high[0]).toFixed(2)} * lavaNoise( vec2( sk, uTime * 3.1 + fk * 5.0 ) ) ) * ( k == 1 ? 1.0 : ${FIRE.ring.lick.side.toFixed(2)} );
          float u = y / hk;
          // It bends as it climbs, one way low and the other high, and the bend travels up it: no straight side anywhere.
          float xk = ( fk - 1.0 ) * ${FIRE.ring.lick.apart.toFixed(2)} + ( lavaNoise( vec2( sk * 1.3, uTime * 2.6 + y * 2.2 ) ) - 0.5 ) * 0.42 * y
            + ${FIRE.ring.lick.bend.toFixed(2)} * sin( u * 4.4 - uTime * 6.0 + sk ) * u;
          // A belly a quarter up, then drawn out hollow to a thin tip: a flame, not a cone.
          float wk = ${FIRE.ring.lick.wide.toFixed(2)} * ( u < 0.25 ? mix( 0.72, 1.0, smoothstep( 0.0, 0.25, u ) ) : pow( max( 1.0 - ( u - 0.25 ) / 0.75, 0.0 ), 1.35 ) ) * ( 0.7 + 0.6 * eat );
          // What rises through it eats its edge, more the higher: the rim is torn, the upper body is strands with dark between them.
          float dk = abs( x - xk ) / max( wk, 1e-3 ) + ( fine - 0.5 ) * ( 0.35 + 0.9 * u );
          float ak = ( 1.0 - smoothstep( ${(1 - FIRE.ring.firm).toFixed(2)}, 1.0, dk ) ) * step( u, 1.0 );
          ak *= mix( 1.0, smoothstep( 0.28, 0.6, eat + 0.25 * ( 1.0 - u ) ), smoothstep( 0.3, 0.8, u ) );
          if ( ak > a ) { tip = smoothstep( 0.72, 1.0, u ); lowK = 1.0 - smoothstep( ${(FIRE.ring.root * 0.5).toFixed(2)}, ${(FIRE.ring.root * 2.0).toFixed(2)}, u ); }
          a = max( a, ak );
          heat = max( heat, ak * ( 1.0 - 0.75 * clamp( dk, 0.0, 1.0 ) * clamp( dk, 0.0, 1.0 ) ) * ( 1.0 - 0.55 * u ) );
          // A piece that has come away from the tip: it climbs, shrinks, cools to dark red and to soot, and is out within
          // FIRE.ring.licks of the lick's own height. Then the next.
          float ph = fract( uTime * ${FIRE.ring.lick.pace.toFixed(1)} + fract( sk * 0.371 ) );
          float yc = hk * ( 1.0 + ${FIRE.ring.licks.toFixed(2)} + ${FIRE.ring.lick.climb.toFixed(2)} * ph );
          float rk = ${FIRE.ring.lick.piece.toFixed(3)} * ( 1.0 - 0.7 * ph ) * ( 0.7 + 0.6 * fract( sk * 0.713 ) );
          float xp = xk + ( fract( sk * 0.137 + floor( uTime * ${FIRE.ring.lick.pace.toFixed(1)} + fract( sk * 0.371 ) ) * 0.618 ) - 0.5 ) * 0.1;
          float ek = length( vec2( ( x - xp ) / rk, ( y - yc ) / ( 2.4 * rk ) ) );
          float pk = ( 1.0 - smoothstep( 0.55, 1.0, ek ) ) * ( 1.0 - smoothstep( 0.7, 1.0, ph ) );
          if ( pk > a ) { a = pk; away = 0.35 + 0.65 * ph; tip = 1.0; lowK = 0.0; heat = max( heat, 0.25 * pk * ( 1.0 - ph ) ); }
        }
        a *= smoothstep( 0.0, 0.03, y ) * ( 1.0 - smoothstep( 0.93, 1.0, y ) );
        float dens = a;
        // A card that the lens sees nearly edge on, or the lesser of two crossed ones, goes out quickly: half of a body is a ghost.
        a *= vOwn.r * smoothstep( 0.25, 0.75, vFace ) * mix( 1.0, 0.45 + 0.55 * smoothstep( 0.3, 0.55, strand ), smoothstep( 0.25, 0.7, y ) );
        if ( a < 0.01 ) discard;
        // Deep red at its rim, orange in its body, yellow only low in its middle and pale yellow (never white: white is the hero's
        // beam and the boss's core) only in the root's own heart; what rises through it breaks the body into strands.
        // (These are light, not paint on a screen: an orange of 0.4 green shows as a pale yellow-orange. A deep orange has a sixth of
        // its red in green, a dark red a fifteenth.)
        heat = clamp( heat * ( 0.55 + 0.9 * fine ) * mix( 1.0, smoothstep( 0.3, 0.62, strand ) * 1.25, 0.8 * smoothstep( 0.08, 0.45, y ) ), 0.0, 1.0 );
        vec3 c = mix( vec3( 0.3, 0.02, 0.003 ), vec3( 0.95, 0.15, 0.008 ), smoothstep( 0.1, 0.5, heat ) );
        c = mix( c, vec3( 1.15, 0.33, 0.03 ), smoothstep( 0.5, 0.85, heat ) * ( 0.35 + 0.65 * lowK ) );
        c = mix( c, vec3( 1.25, 0.62, 0.1 ), smoothstep( 0.55, 0.85, heat ) * lowK );
        c = mix( c, vec3( 1.3, 0.85, 0.22 ), smoothstep( 0.78, 0.98, heat ) * lowK * lowK );
        // Its tip dark red whatever its heat, a piece that has come away darker still, to soot.
        c = mix( c, vec3( 0.3, 0.02, 0.003 ), tip * 0.75 );
        c = mix( c, vec3( 0.05, 0.028, 0.022 ), away * ${FIRE.ring.soot.toFixed(2)} );
        // A body in the dark room: it covers what stands behind it; only its thin rim is light added.
        float add = mix( 0.62, ${FIRE.ring.body.toFixed(2)}, uRoom ) * smoothstep( 0.05, 0.7, dens );
        gl_FragColor = vec4( c * a, a * add );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  const tongues: { x: number; y: number; r: number; id: number; stays: boolean; seam: boolean; kept: boolean; rim?: number; low?: boolean; great?: boolean; line?: boolean; near?: number; nearWide?: number }[] = []
  const R = FIRE.ring
  for (let i = 0; i < R.tongues; i++) {
    // Even over the floor between the two radii.
    const rr = Math.sqrt(R.from * R.from + hash(seed, i, 40) * (R.to * R.to - R.from * R.from))
    const a = hash(seed, i, 50) * Math.PI * 2
    const x = R.x + Math.cos(a) * rr, y = R.y + Math.sin(a) * rr
    if (y < R.barLine || y > PAGE.h - 20 || x < 20 || x > PAGE.w - 20) continue
    if (Math.abs(x - ARENA.slot.x) < ARENA.slot.w / 2 + 30 && Math.abs(y - ARENA.slot.y) < ARENA.slot.h / 2 + 30) continue
    // The few that burn on stand at a slab's edge, beside a seam.
    let edge = Infinity
    for (const q of SEAMS) for (const p of q.points) edge = Math.min(edge, Math.hypot(p.x - x, p.y - y))
    tongues.push({ x, y, r: rr, id: tongues.length, stays: edge < R.edge && hash(seed, i, 51) < R.stays, seam: edge < R.edge, kept: nearStand(x, y) < KEEP.clear + R.keepOff })
  }
  // The rim's flames (a trial; a flame of drops only): places round the floor's rim, uneven, some of them dark.
  if (P.build === 'drop') {
    const M = R.rim, round = 2 * (PAGE.w + PAGE.h - 4 * M.inset)
    for (let i = 0; i < M.count; i++) {
      const low = i % M.clump.of !== 1 && hash(seed, i, 61) > M.share
      // (No lone candle: the rim's fires stand in clumps, `of` of them on one foot `apart` px from one to the next, the clumps
      // unevenly spaced: the sheet critic, sheet 71f: "About thirty small tongues stand singly like candles on a cake.")
      const clump = Math.floor(i / M.clump.of), within = i - clump * M.clump.of - (M.clump.of - 1) / 2
      let d = (((clump + 0.5) * M.clump.of + (hash(seed, clump, 62) - 0.5) * 0.9 * M.clump.of) / M.count) * round + within * M.clump.apart * (0.75 + 0.5 * hash(seed, i, 67))
      d = ((d % round) + round) % round
      const w = PAGE.w - 2 * M.inset, h = PAGE.h - 2 * M.inset, off = (hash(seed, i, 63) - 0.5) * 2 * M.strays
      let x: number, y: number
      if (d < w) { x = M.inset + d; y = M.inset + off } else if (d < w + h) { x = PAGE.w - M.inset + off; y = M.inset + d - w } else if (d < 2 * w + h) { x = PAGE.w - M.inset - (d - w - h); y = PAGE.h - M.inset + off } else { x = M.inset + off; y = PAGE.h - M.inset - (d - 2 * w - h) }
      x = Math.min(PAGE.w - 8, Math.max(8, x)); y = Math.min(PAGE.h - 8, Math.max(8, y))
      tongues.push({ x, y, r: Math.hypot(x - R.x, y - R.y), id: tongues.length, stays: true, seam: false, kept: nearStand(x, y) < KEEP.clear + R.keepOff, rim: d / round, low, great: !low && hash(seed, i, 65) < R.great.share })
    }
    // The great fires of the near plain, of the rim's kind.
    for (const p of R.great.stand) tongues.push({ x: p.x, y: p.y, r: Math.hypot(p.x - R.x, p.y - R.y), id: tongues.length, stays: true, seam: false, kept: nearStand(p.x, p.y) < KEEP.clear + R.keepOff, rim: 0, low: false, great: true, near: p.high, nearWide: p.wide })
    // A crack burns in a line: so many fires along the outer part of a seam that runs out to the rim, of the rim's kind.
    for (const l of R.great.lines) {
      const pts = SEAMS[l.seam]?.points
      if (!pts) continue
      let k = Math.round(l.from * (pts.length - 1))
      for (let n = 0; n < R.great.line[0] && k < pts.length; n++) {
        const p = pts[k]!
        if (p.y >= R.barLine && p.x > 8 && p.x < PAGE.w - 8 && p.y < PAGE.h - 8) tongues.push({ x: p.x, y: p.y, r: Math.hypot(p.x - R.x, p.y - R.y), id: tongues.length, stays: true, seam: false, kept: nearStand(p.x, p.y) < KEEP.clear + R.keepOff, rim: 0, low: false, line: true })
        let gone = 0
        const far = R.great.line[1] * (0.75 + 0.5 * hash(seed, l.seam, 66 + n))
        while (k + 1 < pts.length && gone < far) { gone += Math.hypot(pts[k + 1]!.x - pts[k]!.x, pts[k + 1]!.y - pts[k]!.y); k++ }
        if (gone < far * 0.7) break
      }
    }
  }
  const puffs = P.build === 'puffs', drops = P.build === 'drop', thickForm = puffs || drops
  const flames = new THREE.InstancedMesh(drops ? dropGeo : puffs ? puffGeo : card, drops ? dropStuff : puffs ? puffStuff : flameStuff, tongues.length)
  // Named, as the columns are, so that a switch draw can leave one of them out.
  flames.name = 'arena-fire-flames'
  flames.frustumCulled = false
  flames.renderOrder = R.over[1]
  flames.userData.order = R.over[1]
  flames.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const tint = new THREE.Color()
  tongues.forEach((_, i) => flames.setColorAt(i, tint.setRGB(0, 0, 0)))
  standing.add(flames)
  // The flames' bodies, drawn after them: the same puffs in the same places.
  const bodies = new THREE.InstancedMesh(drops ? dropGeo : puffGeo, drops ? dropBody : puffBody, tongues.length)
  bodies.name = 'arena-fire-flame-bodies'
  bodies.frustumCulled = false
  // (A flame of drops says where it stands before it is drawn, so that a tongue hides the one behind it.)
  bodies.renderOrder = drops ? R.over[0] : R.over[1] + 0.02
  bodies.userData.order = bodies.renderOrder
  bodies.instanceMatrix = flames.instanceMatrix
  bodies.instanceColor = flames.instanceColor
  bodies.visible = false
  if (thickForm) standing.add(bodies)
  const plume = new THREE.InstancedMesh(plumeGeo, plumeStuff, tongues.length)
  plume.name = 'arena-fire-flame-smoke'
  plume.frustumCulled = false
  // After the flame, and each puff a little behind the flame's axis: its tips stand before their own smoke. (Drawn before the flame
  // it was hidden by what is drawn later over the land beyond the floor. And thin smoke says nothing to the lens of how far it
  // stands: said so, the floor behind it stood sharp in the smoke's shape.)
  plume.renderOrder = R.over[2]
  plume.userData.order = R.over[2]
  plume.instanceMatrix = flames.instanceMatrix
  plume.instanceColor = flames.instanceColor
  plume.visible = false
  // (How much of each flame's light is drawn: all of it, but for one that would lie over the arrow.)
  const litOf = new THREE.InstancedBufferAttribute(new Float32Array(tongues.length).fill(1), 1)
  litOf.setUsage(THREE.DynamicDrawUsage)
  glowGeo.setAttribute('aLit', litOf)
  const glows = new THREE.InstancedMesh(glowGeo, glowStuff, tongues.length)
  glows.name = 'arena-fire-flame-glow'
  glows.frustumCulled = false
  // Before the flames and their bodies: it lies on the floor, they stand on it.
  glows.renderOrder = R.light[0]
  glows.userData.order = R.light[0]
  glows.instanceMatrix = flames.instanceMatrix
  glows.instanceColor = flames.instanceColor
  glows.visible = false
  const halos = new THREE.InstancedMesh(glowGeo, haloStuff, tongues.length)
  halos.name = 'arena-fire-flame-halo'
  halos.frustumCulled = false
  halos.renderOrder = R.light[2]
  halos.userData.order = R.light[2]
  halos.instanceMatrix = flames.instanceMatrix
  halos.instanceColor = flames.instanceColor
  halos.visible = false
  const hearths = new THREE.InstancedMesh(glowGeo, hearthStuff, tongues.length)
  hearths.name = 'arena-fire-flame-hearth'
  hearths.frustumCulled = false
  hearths.renderOrder = R.light[1]
  hearths.userData.order = R.light[1]
  hearths.instanceMatrix = flames.instanceMatrix
  hearths.instanceColor = flames.instanceColor
  hearths.visible = false
  if (drops) standing.add(plume)
  if (drops) standing.add(glows)
  if (drops) standing.add(hearths)
  if (drops) standing.add(halos)

  // The scorch the front leaves on the floor: it lies on the slabs and goes where each goes.
  // (Small cells: a cell that spans two slabs is not drawn, and with large ones the scorch ended in a saw edge beside every seam; the sheet critic, sheet 61.)
  const cell = 8
  const sp: number[] = [], ss: number[] = [], si: number[] = []
  const nx = Math.ceil((2 * R.to) / cell), ny = nx
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = R.x - R.to + i * cell, y = R.y - R.to + j * cell
    sp.push(wx(x), wy(y), 0)
    ss.push(slabAt(Math.min(PAGE.w - 1, Math.max(1, x)), Math.min(PAGE.h - 1, Math.max(1, y))))
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1
    si.push(a, c, b, b, c, d)
  }
  const scorchGeo = new THREE.BufferGeometry()
  scorchGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3))
  scorchGeo.setAttribute('aSlab', new THREE.Float32BufferAttribute(ss, 1))
  scorchGeo.setIndex(si)
  const scorchStuff = new THREE.ShaderMaterial({
    uniforms: {
      uSlab: { value: slabNow }, uFront: { value: 0 }, uMid: { value: new THREE.Vector2(wx(R.x), wy(R.y)) }, uTo: { value: R.to }, uDark: { value: R.scorch }, uGlow: { value: R.smoulder },
      uRoom: { value: 0 }, uTime: { value: 0 }, uPage: { value: new THREE.Vector2(PAGE.w / 2, PAGE.h / 2) }, uDay: lavaDay,
      uSlot: { value: new THREE.Vector4(wx(ARENA.slot.x), wy(ARENA.slot.y), ARENA.slot.w / 2 + 6, ARENA.slot.h / 2 + 6) }
    },
    vertexShader: /* glsl */ `
      attribute float aSlab;
      uniform mat4 uSlab[9];
      varying vec2 vAt;
      varying float vSlab;
      void main() {
        vAt = position.xy;
        vSlab = aSlab;
        vec3 on = ( uSlab[ int( aSlab + 0.5 ) ] * vec4( position.xy, 0.0, 1.0 ) ).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( on.xy, on.z + 0.9, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uFront, uTo, uDark, uGlow, uRoom, uTime, uDay;
      uniform vec2 uMid, uPage;
      uniform vec4 uSlot;
      varying vec2 vAt;
      varying float vSlab;
      ${NOISE}
      void main() {
        // A piece that spans two slabs is no slab's: the seam between them is the lava's.
        if ( abs( vSlab - floor( vSlab + 0.5 ) ) > 0.002 ) discard;
        if ( abs( vAt.x ) > uPage.x || abs( vAt.y ) > uPage.y ) discard;
        if ( abs( vAt.x - uSlot.x ) < uSlot.z && abs( vAt.y - uSlot.y ) < uSlot.w ) discard;
        float r = length( vAt - uMid );
        float ragged = ( lavaFbm( vAt / 46.0 + 2.0 ) - 0.5 ) * 70.0;
        float behind = uFront - r + ragged;
        if ( behind < 0.0 ) discard;
        // Soot in licks that point outward, lighter toward where the front died.
        float a = atan( vAt.y - uMid.y, vAt.x - uMid.x );
        float licks = lavaFbm( vec2( a * 9.0, r / 150.0 ) + 4.0 );
        float patch_ = lavaFbm( vAt / 70.0 + 8.0 );
        float soot = smoothstep( 0.0, 40.0, behind ) * ( 0.35 + 0.65 * smoothstep( 0.25, 0.7, 0.5 * licks + 0.5 * patch_ ) ) * ( 1.0 - 0.75 * smoothstep( uTo * 0.55, uTo, r ) );
        // What still smoulders just behind the front: small embers in the soot.
        float hot = exp( -behind / uGlow ) * smoothstep( 0.62, 0.8, lavaNoise( vAt / 5.0 + uTime * 0.7 ) ) * smoothstep( 0.4, 0.7, patch_ );
        // The day back: the floor is pale again; of the soot only a breath is left, and nothing of it smoulders.
        gl_FragColor = vec4( vec3( 1.6, 0.4, 0.03 ) * hot * ( 0.4 + 0.6 * uRoom ) * ( 1.0 - uDay ), soot * uDark * mix( 1.0, ${LAVA_DAY.soot.toFixed(2)}, uDay ) );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: false,
    fog: false
  })
  const scorch = new THREE.Mesh(scorchGeo, scorchStuff)
  scorch.frustumCulled = false
  scorch.renderOrder = 5.8
  scorch.userData.order = 5.8
  scorch.visible = false
  lying.add(scorch)

  // Embers.
  const E = FIRE.embers
  // A mote of fire, not a flat chip: bright in its middle, going out toward its outline (faced along the lens's own line of sight to it),
  // and never larger in the picture than `near` (its longest half axis as a share of half the picture's height), however near the lens.
  const emberMade = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false, transparent: true, depthWrite: false })
  emberMade.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying float vEmberFace;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
\t{
\t\tmat4 emberOwn = modelViewMatrix * instanceMatrix;
\t\tvec4 emberMid = emberOwn * vec4( 0.0, 0.0, 0.0, 1.0 );
\t\tfloat emberLong = max( length( emberOwn[ 0 ].xyz ), max( length( emberOwn[ 1 ].xyz ), length( emberOwn[ 2 ].xyz ) ) );
\t\tfloat emberShare = projectionMatrix[ 3 ][ 3 ] == 0.0 ? emberLong * projectionMatrix[ 1 ][ 1 ] / max( - emberMid.z / emberMid.w, 1e-3 ) : 0.0;
\t\ttransformed *= min( 1.0, ${E.near.toFixed(4)} / max( emberShare, 1e-5 ) );
\t\tvec3 emberN = normalize( normalMatrix * mat3( instanceMatrix ) * normalize( position ) );
\t\tvEmberFace = projectionMatrix[ 3 ][ 3 ] == 0.0 ? abs( dot( emberN, normalize( ( emberOwn * vec4( transformed, 1.0 ) ).xyz ) ) ) : abs( emberN.z );
\t}
`)
    shader.fragmentShader = 'varying float vEmberFace;\n' + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.a *= smoothstep( 0.0, 0.7, vEmberFace );\n\tif ( diffuseColor.a < 0.004 ) discard;\n\tdiffuseColor.rgb *= 0.7 + 1.1 * vEmberFace * vEmberFace;')
  }
  emberMade.customProgramCacheKey = () => 'lava-ember-2'
  const emberStuff = clearOfBar(emberMade)
  const embers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), emberStuff, E.count)
  embers.name = 'arena-fire-embers'
  embers.frustumCulled = false
  embers.renderOrder = 10.5
  embers.userData.order = 10.5
  embers.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < E.count; i++) embers.setColorAt(i, tint.setRGB(0, 0, 0))
  standing.add(embers)
  // They come off the lava: a place on a seam for each.
  const total = SEAMS.reduce((n, s) => n + s.length, 0)
  const onSeam = (k: number): { x: number; y: number } => {
    let d = k * total
    for (const s of SEAMS) {
      if (d > s.length) { d -= s.length; continue }
      let i = 0
      while (i < s.along.length - 2 && s.along[i + 1]! < d) i++
      const a = s.points[i]!, b = s.points[i + 1]!
      const q = clamp01((d - s.along[i]!) / Math.max(1e-6, s.along[i + 1]! - s.along[i]!))
      return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q }
    }
    return SEAMS[0]!.points[0]!
  }
  const emberAt = Array.from({ length: E.count }, (_, i) => onSeam(hash(seed, i, 60)))

  // Smoke and ash from the lake.
  const A = FIRE.ash
  const ashStuff = smokeStuff()
  const ash = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), ashStuff, A.count)
  ash.name = 'arena-fire-ash'
  ash.frustumCulled = false
  ash.renderOrder = 11.5
  ash.userData.order = 11.5
  ash.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < A.count; i++) ash.setColorAt(i, tint.setRGB(0, 0, 0))
  standing.add(ash)
  const ashAt = Array.from({ length: A.count }, (_, i) => onSeam(hash(seed, i, 70)))

  const m4 = new THREE.Matrix4(), at = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion(), zAxis = new THREE.Vector3(0, 0, 1)
  // What stands leans as the pillars do; a point `z` over the arena's (x, y).
  const where = (x: number, y: number, z: number, v: THREE.Vector3): THREE.Vector3 => v.set(x + (ARENA.leanX - x / EYE) * z, y + (ARENA.lean - y / EYE) * z, z)

  // The columns of smoke: one ribbon each, turned to the lens about its own line, so that it is thin from every side.
  const C = FIRE.columns
  const RUNGS = 48
  const colStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uOn: { value: 0 }, uDim: { value: 1 }, uGlow: { value: 0 }, uDay: lavaDay,
      uWide: { value: new THREE.Vector2(C.wide[0], C.wide[1]) }, uNear: { value: new THREE.Vector2(C.near[0], C.near[1]) },
      uBoss: { value: new THREE.Vector3() }, uBossR: { value: C.boss }, uSway: { value: C.sway },
      uArrow: { value: new THREE.Vector3() }, uArrowR: { value: 0 },
      // The finishing blast blows the smoke out to both sides of its line: the line, and how far a column's top is carried (px).
      uBlow: lavaBeamLine, uBlowK: { value: 0 }
    },
    vertexShader: /* glsl */ `
      attribute vec3 aNext;
      attribute vec3 aRib;
      attribute vec3 aFoot;
      uniform float uTime, uBossR, uArrowR, uSway;
      uniform vec2 uWide, uNear;
      uniform vec3 uBoss, uArrow;
      uniform vec4 uBlow;
      uniform float uBlowK;
      varying vec3 vRib;
      varying float vNear;
      varying vec3 vBoss;
      varying vec3 vArrow;
      varying vec4 vAt;
      varying float vWide;
      varying float vBefore;
      varying float vReach;
      varying float vFar;
      varying float vSquash;
      varying float vArrowBefore;
      #define COL_STEP ${(C.tall * 0.5 / RUNGS).toFixed(3)}
      vec3 blown( vec3 p, float up ) {
        vec2 e = uBlow.zw - uBlow.xy;
        float u = clamp( dot( aFoot.xy - uBlow.xy, e ) / max( dot( e, e ), 1.0 ), 0.0, 1.0 );
        vec2 off = aFoot.xy - uBlow.xy - e * u;
        float gap = length( off );
        return p + vec3( off / max( gap, 1.0 ) * uBlowK * ( 0.55 * smoothstep( 0.03, 0.3, up ) + 0.45 * up ) * exp( - gap / ${C.blownReach.toFixed(1)} ), 0.0 );
      }
      void main() {
        // What stands is stood upright by a matrix that is not affine: divide.
        vec4 c4 = modelViewMatrix * vec4( blown( position, aRib.y ), 1.0 );
        vec3 c = c4.xyz / c4.w;
        vec4 d4 = modelViewMatrix * vec4( blown( aNext, aRib.y + ${(1 / 48).toFixed(4)} ), 1.0 );
        vec3 d = d4.xyz / d4.w;
        bool deep = projectionMatrix[ 3 ][ 3 ] == 0.0;
        vec3 eye = deep ? normalize( c ) : vec3( 0.0, 0.0, - 1.0 );
        vec3 side = cross( normalize( d - c ), eye );
        float l = length( side );
        side = l > 1e-4 ? side / l : vec3( 1.0, 0.0, 0.0 );
        float up = aRib.y;
        float reachOut = 0.5 * mix( uWide.x, uWide.y, pow( up, ${C.widens.toFixed(2)} ) );
        float sway = uSway * up * sin( uTime * 0.5 + up * 5.0 + aRib.z * 6.3 );
        float share = deep ? reachOut * projectionMatrix[ 1 ][ 1 ] / max( - c.z, 1e-3 ) : 0.0;
        vNear = 1.0 - smoothstep( uNear.x, uNear.y, share );
        // Near the lens it keeps its body and is held to a width in the picture instead of being thinned to a ghost.
        reachOut *= min( 1.0, ${C.fit.toFixed(3)} / max( share, 1e-4 ) );
        c += side * ( aRib.x * reachOut + sway );
        vRib = aRib;
        vReach = reachOut;
        vWide = projectionMatrix[ 1 ][ 1 ] / projectionMatrix[ 0 ][ 0 ];
        // A column that leans toward the lens stands short in the picture: its billows are measured as the picture
        // shows them, so that they stay round and do not flatten to bars.
        vec4 pc = projectionMatrix * vec4( c - side * ( aRib.x * reachOut + sway ), 1.0 );
        vec4 pd = projectionMatrix * vec4( d, 1.0 );
        float alongNow = length( ( pd.xy / max( pd.w, 1e-3 ) - pc.xy / max( pc.w, 1e-3 ) ) * vec2( vWide, 1.0 ) );
        float acrossNow = deep ? projectionMatrix[ 1 ][ 1 ] / max( - c.z, 1e-3 ) : projectionMatrix[ 1 ][ 1 ];
        vSquash = clamp( alongNow / ( acrossNow * COL_STEP ), ${C.squash[0].toFixed(2)}, ${C.squash[1].toFixed(2)} );
        gl_Position = projectionMatrix * vec4( c, 1.0 );
        vAt = gl_Position;
        // The boss in the picture, and how large the room round it stands there.
        vec4 b4 = modelViewMatrix * vec4( uBoss, 1.0 );
        vec3 b = b4.xyz / b4.w;
        vec4 bc = projectionMatrix * vec4( b, 1.0 );
        vBoss = vec3( bc.xy / max( bc.w, 1e-3 ), bc.w > 0.0 ? uBossR * projectionMatrix[ 1 ][ 1 ] / ( deep ? max( - b.z, 1.0 ) : 1.0 ) : 0.0 );
        // Smoke that stands behind the boss is hidden by the boss itself: the room is kept only before it.
        vBefore = 1.0 - smoothstep( 0.0, ${C.bossBehind.toFixed(1)}, ( - c.z ) - ( - b.z ) );
        // A column stands on the far side of the boss: one whose foot is nearer the lens than the boss is not drawn.
        vec4 f4 = modelViewMatrix * vec4( aFoot, 1.0 );
        vFar = uBossR > 0.0 ? smoothstep( ${C.farSide[0].toFixed(1)}, ${C.farSide[1].toFixed(1)}, ( - f4.z / f4.w ) - ( - b.z ) ) : 1.0;
        // The arrow in the picture: nothing of the smoke over it.
        vec4 a4 = modelViewMatrix * vec4( uArrow, 1.0 );
        vec3 ar = a4.xyz / a4.w;
        vec4 ac = projectionMatrix * vec4( ar, 1.0 );
        vArrow = vec3( ac.xy / max( ac.w, 1e-3 ), ac.w > 0.0 ? uArrowR * projectionMatrix[ 1 ][ 1 ] / ( deep ? max( - ar.z, 1.0 ) : 1.0 ) : 0.0 );
        // Only smoke that stands between the lens and the arrow is in its way; what stands behind it is hidden by it.
        vArrowBefore = 1.0 - smoothstep( 0.0, ${C.arrowBehind.toFixed(1)}, ( - c.z ) - ( - ar.z ) );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOn, uDim, uGlow, uDay;
      uniform vec4 uLook;
      varying vec3 vRib;
      varying float vNear;
      varying vec3 vBoss;
      varying vec3 vArrow;
      varying vec4 vAt;
      varying float vWide;
      varying float vBefore;
      varying float vReach;
      varying float vFar;
      varying float vSquash;
      varying float vArrowBefore;
      ${NOISE}
      float colLobes( vec2 p ) { return 0.66 * abs( 2.0 * lavaNoise( p ) - 1.0 ) + 0.34 * abs( 2.0 * lavaNoise( mat2( 0.6, 0.8, - 0.8, 0.6 ) * p * 2.3 + 7.3 ) - 1.0 ); }
      float colHash( float k, float n ) { return fract( sin( k * 127.1 + n * 311.7 + vRib.z * 74.7 ) * 43758.5453 ); }
      void main() {
        float up = vRib.y;
        // The column is a soft body of smoke whose billows roll upward: two sizes of rolling cloud, the larger as large as
        // the column is wide there. Its outline wanders with the larger and fades out softly: no ruled edge, no teeth.
        float X = vRib.x * vReach;
        // (The roll is added after the measure, not multiplied by it: a measure that changes up the column would otherwise crowd
        // the billows into flat plates, the more so the longer the film has run.)
        float Y = up * uLook.x * vSquash - uTime * uLook.y;
        float cell = clamp( vReach * 0.9, ${C.lump[0].toFixed(1)}, ${C.lump[1].toFixed(1)} );
        vec2 q = vec2( X, Y ) / ( cell * 1.5 ) + vec2( vRib.z * 9.0, 0.0 );
        // Billows, not a twisted rope: round lobes with creases between them (the noise folded at its middle), in two sizes, the
        // second turned so that no grid shows. The outline bulges with each lobe and is notched at each crease.
        float big = colLobes( q );
        float fine = colLobes( mat2( 0.8, - 0.6, 0.6, 0.8 ) * vec2( X, Y ) / ( cell * 0.62 ) + vec2( 3.1 + vRib.z * 5.0, 1.7 ) );
        // Where a billow is lit: its upper side lighter, its under side darker (and lit by the lava at the foot).
        float under = clamp( 0.5 - ( big - colLobes( q + vec2( 0.0, 0.24 ) ) ) * 2.6, 0.0, 1.0 );
        float edge = clamp( ${C.outline[0].toFixed(2)} + ${C.outline[1].toFixed(2)} * big + 0.16 * ( fine - 0.4 ), 0.24, 0.97 );
        float across = abs( vRib.x );
        float rim = across / edge;
        float body = ( 1.0 - smoothstep( edge - ${C.soft.toFixed(2)}, edge, across ) ) * ( 0.84 + 0.16 * fine );
        float thick = mix( uLook.z, uLook.w, smoothstep( 0.0, 0.75, up ) );
        // It has risen as far as the fire has burnt, and thins out at its top.
        float a = clamp( body * thick, 0.0, 1.0 ) * smoothstep( 0.0, 0.012, up ) * ( 1.0 - smoothstep( 1.0 - ${C.top.toFixed(3)}, 1.0, up / max( uOn, 1e-3 ) + ${C.ragged.toFixed(3)} * ( 0.55 - big ) ) ) * step( up, uOn ) * vNear * vFar;
        // Nothing of it across the boss (its helm, its core) nor over the arrow.
        vec2 at = vAt.xy / vAt.w;
        a *= vBoss.z > 0.0 ? mix( 1.0, smoothstep( vBoss.z, vBoss.z * 1.4, length( ( at - vBoss.xy ) * vec2( vWide, 1.0 ) ) ), vBefore ) : 1.0;
        a *= vArrow.z > 0.0 ? mix( 1.0, smoothstep( vArrow.z, vArrow.z * 1.6, length( ( at - vArrow.xy ) * vec2( vWide, 1.0 ) ) ), vArrowBefore ) : 1.0;
        // Nor gap the health bar and its word: ${C.bar[0]} px of the picture clear on every side, gone softly.
        vec2 barOut = max( vec2( ${((ARENA.bar.x0 / PAGE.w) * 2 - 1).toFixed(5)}, ${(1 - (ARENA.bar.y1 / PAGE.h) * 2).toFixed(5)} ) - at, at - vec2( ${((ARENA.bar.x1 / PAGE.w) * 2 - 1).toFixed(5)}, 1.0 ) ) * vec2( ${(PAGE.w / 2).toFixed(1)}, ${(PAGE.h / 2).toFixed(1)} );
        // (Only where a health bar is drawn: the film's boss scene has none while the camera's switch SCREEN.bar is off, and a column that is
        // cut off level under a bar that is not there reads as a stump.)
        a *= ${SCREEN.bar ? `smoothstep( ${C.bar[0].toFixed(1)}, ${C.bar[1].toFixed(1)}, max( barOut.x, barOut.y ) )` : '1.0'};
        if ( a < 0.004 ) discard;
        // A dark core and a lighter edge; each billow a little lighter on its upper side by day. In the room lit by its fires the light
        // comes from below: the under side of every billow is the lighter one, all the way up, in the smoke's own grey.
        // The crease between two billows is in shade, which is what gives the column its lumps.
        float crease = 0.5 + 0.5 * smoothstep( 0.0, 0.32, fine ) * smoothstep( 0.0, 0.2, big );
        vec3 c = mix( vec3( ${C.body[0].toFixed(3)} ), vec3( ${C.body[1].toFixed(3)} ), smoothstep( 0.42, 1.0, rim ) ) * vec3( 1.0, 0.97, 0.98 ) * crease * mix( 1.0 - 0.5 * under, 0.7 + 0.55 * under, uGlow );
        // In the dark room it is still a body of smoke that stands against the sky, not a hole in it: it keeps most of its grey, and
        // the fires of the room warm it a little all the way up.
        c *= ${C.night.toFixed(2)} + ${(1 - C.night).toFixed(2)} * uDim;
        c *= mix( vec3( 1.0 ), vec3( 1.12, 0.99, 0.9 ), uGlow );
        // The lava lights its foot from below over the first fifth of its height: the underside of every billow.
        float foot = 1.0 - smoothstep( 0.0, ${C.lit.toFixed(3)}, up );
        // Only its foot: higher up no orange is left in it, so the column is smoke and not a strip of lit cloth.
        c += vec3( 1.5, 0.42, 0.05 ) * uGlow * foot * foot * ( 0.16 + 0.9 * under * smoothstep( 0.2, 1.0, rim ) );
        // The day back: the columns thin out and are gone when the room has cleared.
        a *= 1.0 - uDay;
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
  }), SCREEN.bar)
  colStuff.uniforms.uLook = { value: new THREE.Vector4(C.tall, C.roll, C.dark[0], C.dark[1]) }
  const colGeo = new THREE.BufferGeometry()
  {
    const rungs = RUNGS
    const pos: number[] = [], next: number[] = [], rib: number[] = [], foot: number[] = [], index: number[] = []
    const a = new THREE.Vector3(), b = new THREE.Vector3()
    // A height in the upright room, as the height that the arena's leaning picture stands upright to it.
    const low = (h: number): number => h / (1 + h / EYE)
    const line = (p: { x: number; y: number }, up: number, v: THREE.Vector3): THREE.Vector3 => {
      const k = C.straight * up + (1 - C.straight) * Math.pow(up, C.bend)
      return where(wx(p.x + C.wind[0] * k), wy(p.y + C.wind[1] * k), low(4 + C.tall * up), v)
    }
    C.at.forEach((p, c) => {
      const from = pos.length / 3
      for (let r = 0; r <= rungs; r++) {
        const up = r / rungs
        line(p, up, a)
        line(p, up + 0.5 / rungs, b)
        for (const sgn of [-1, 1]) {
          pos.push(a.x, a.y, a.z)
          next.push(b.x, b.y, b.z)
          rib.push(sgn, up, hash(seed, c, 76))
          foot.push(wx(p.x), wy(p.y), 0)
        }
        if (r < rungs) index.push(from + r * 2, from + r * 2 + 1, from + r * 2 + 3, from + r * 2, from + r * 2 + 3, from + r * 2 + 2)
      }
    })
    colGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    colGeo.setAttribute('aNext', new THREE.Float32BufferAttribute(next, 3))
    colGeo.setAttribute('aRib', new THREE.Float32BufferAttribute(rib, 3))
    colGeo.setAttribute('aFoot', new THREE.Float32BufferAttribute(foot, 3))
    colGeo.setIndex(index)
  }
  const columns = new THREE.Mesh(colGeo, colStuff)
  columns.name = 'arena-fire-smoke-columns'
  columns.frustumCulled = false
  columns.renderOrder = 11.4
  columns.userData.order = 11.4
  columns.visible = false
  standing.add(columns)

  return {
    object: lying,
    standing,
    pose(frame, s, boss, arrow): void {
      const room = roomLightNow()
      const t2 = (frame - CUE.STAGE2) / SCENE.fps
      // The lake stands under the floor once the lava is up, and rises with it.
      // The day back: the lake sinks under the floor again and is gone by a share of the day; the floor's own bed shows in every gap.
      const sinks = smooth(lavaDay.value / LAVA_DAY.lake)
      lake.visible = s.fill > 0.55 && sinks < 1
      lake.position.z = -ARENA.seamDepth + (ARENA.seamDepth - FIRE.lake.under) * smooth((s.fill - 0.55) / 0.45) * (1 - sinks)
      lakeStuff.uniforms.uTime!.value = t2
      lakeStuff.uniforms.uRoom!.value = room
      lakeStuff.uniforms.uCool!.value = s.cool

      // The ring.
      const f = FIRE.ring
      const answers = lavaSurge.value.w > 0 || lavaBeamK.value.y > 0
      flames.visible = t2 > 0 || answers
      bodies.visible = puffs && flames.visible
      plume.visible = drops && flames.visible
      glows.visible = drops && flames.visible
      halos.visible = drops && flames.visible
      hearths.visible = drops && flames.visible
      scorch.visible = t2 > 0
      scorchStuff.uniforms.uFront!.value = frontAt(frame)
      scorchStuff.uniforms.uRoom!.value = room
      scorchStuff.uniforms.uTime!.value = t2
      if (t2 > 0 || answers) {
        flameStuff.uniforms.uTime!.value = puffStuff.uniforms.uTime!.value = t2 > 0 ? t2 : (frame - CUE.SLAM) / SCENE.fps
        flameStuff.uniforms.uRoom!.value = puffStuff.uniforms.uRoom!.value = room
        // The lava's flares (set by the lava before this): where the roar's ring has passed, where the arrow's power-up surges and
        // along the finishing blast, the tongues leap; the last two blow them away from him and from the line.
        // (Drops: the flames that burn stand first in the list and only they are drawn; a body of many faces is not sent for a flame that is out.)
        let lit = 0
        for (const g of tongues) {
          const slot = drops ? lit : g.id
          const fl = flareAtPlace(wx(g.x), wy(g.y))
          const blownBy = Math.max(g.seam ? fl.surge : 0, fl.beam, fl.wave)
          // The ring of dust bends what burns; it lights nothing.
          // A flame of drops comes up over some frames where a front has caught it, the roar's or the ring of fire's own; it is
          // never there whole between two frames.
          const sh = lavaShock.value
          const caught = drops && lavaShockSpeed.value > 0 ? smooth((sh.z - Math.hypot(wx(g.x) - sh.x, wy(g.y) - sh.y)) / lavaShockSpeed.value / f.drop.grows) : 1
          const lit2 = drops ? smooth(((t2 - (g.r - f.from) / f.speed) * SCENE.fps) / f.drop.grows) : 1
          const roared = fl.ring * caught
          const kick = Math.max(g.seam ? roared : 0, g.seam ? fl.surge : 0, fl.beam)
          const more = Math.max(g.seam ? f.roar * roared : 0, g.seam ? f.pulse * fl.surge : 0, f.blast * fl.beam)
          const rim = g.rim !== undefined
          // (The rim catches round itself from the cue of the second stage on and burns steadily: it comes up over some frames.)
          const rimBurn = rim ? smooth((frame - (g.near ? CUE.FALL - f.great.lead : CUE.STAGE2 + f.rim.lights * hash(seed, g.id, 64))) / f.drop.grows) * (0.82 + 0.18 * Math.sin(t2 * 9 + g.id * 2.3)) : 0
          const burn = (rim ? rimBurn : Math.max(t2 > 0 ? ringAt(frame, g.r, g.stays) * lit2 : 0, kick)) * (1 - LAVA_DULL * s.cool) * (1 - lavaDay.value) * lavaCutAt(wx(g.x), wy(g.y))
          if (burn < f.out || (g.kept && frame >= CUE.DOWN) || (!rim && hash(seed, g.id, 45) > (thickForm ? f.puffs.share : f.few.share))) {
            m4.makeScale(0, 0, 0)
            if (!drops) flames.setMatrixAt(g.id, m4)
            continue
          }
          const c = slabCarry(g.x, g.y, frame)
          const near = clamp01((g.y - f.barLine) / f.barSoft)
          // Each its own: most are small, a few stand tall.
          const own = hash(seed, g.id, 41), big = rim ? Math.pow(own, 1.3) : own * own
          const larger = thickForm ? f.puffs.larger : f.few.larger
          // (Three sizes: a great fire of the rim stands so many times taller until the boss goes down; a fire of a burning crack has its own height.)
          const greater = g.great ? 1 + (f.great.taller - 1) * (1 - smooth((frame - CUE.DOWN + f.great.sinks) / f.great.sinks)) : 1
          const high = g.near ? g.near * (0.12 + 0.88 * burn) * (0.5 + 0.5 * (greater - 1) / (f.great.taller - 1)) : g.line ? (f.great.beside[0] + (f.great.beside[1] - f.great.beside[0]) * own) * (0.12 + 0.88 * burn) : rim ? (f.rim.high[0] + (f.rim.high[1] - f.rim.high[0]) * big) * (0.12 + 0.88 * burn) * (g.low ? f.rim.gaps[0] : 1) * greater : (f.high[0] + (f.high[1] - f.high[0]) * big) * larger * f.taller * (0.12 + 0.88 * burn) * (0.35 + 0.65 * near) * (1 + more)
          const wide = g.nearWide ? g.nearWide * (0.55 + 0.45 * burn) : rim ? Math.max((f.rim.wide[0] + (f.rim.wide[1] - f.rim.wide[0]) * hash(seed, g.id, 42)) * (0.55 + 0.45 * burn) * (g.low ? f.rim.gaps[1] : 1) * Math.sqrt(greater), high / f.slim) : Math.max((f.wide[0] + (f.wide[1] - f.wide[0]) * hash(seed, g.id, 42)) * larger * (0.55 + 0.45 * burn) * (1 + f.swells * more), high / f.slim)
          const z = Math.max(c.z, 0)
          // (And it sinks to nothing as it burns out: it is not taken away at a fifth of its size.)
          // (And no flame stands between the lens and the arrow: it sinks as he comes before it in the film's picture.)
          const hero = drops ? heroIn(frame) : null
          const clearOf = hero ? clearOfArrow(hero, sight(frame, c.x, c.y, z), sight(frame, c.x, c.y, z + high), wide) * (g.near ? greatClearOfArrow(hero, sight(frame, c.x, c.y, z), sight(frame, c.x, c.y, z + g.near), g.nearWide ?? wide) : 1) : 1
          const sinks = (drops ? smooth((burn - f.out) / (2 * f.out)) : 1) * clearOf
          const across = (drops ? Math.min(wide, high * f.drop.squat) : wide) * sinks
          // (Its halo stands a little up the flame: that much is added to its round.)
          if (drops) litOf.setX(slot, hero ? lightClearOfArrow(hero, sight(frame, c.x, c.y, z), across * LIGHT_REACH + HALO_UP * high * sinks) : 1)
          // It leans the way the front runs, and with a wind of its own.
          const out = f.lean * (0.3 + 0.7 * burn) * (g.stays && burn < 0.5 ? 0.2 : 1)
          const ox = ((g.x - f.x) / g.r) * out * (1 - blownBy) + fl.awayX * f.blown * blownBy + 0.12 * (hash(seed, g.id, 44) - 0.5), oy = (-(g.y - f.y) / g.r) * out * (1 - blownBy) + fl.awayY * f.blown * blownBy
          const sx = ARENA.leanX - c.x / EYE + ox, sy = ARENA.lean - c.y / EYE + oy
          m4.set(across, 0, sx * high * sinks, c.x + (sx - ox) * z, 0, across, sy * high * sinks, c.y + (sy - oy) * z, 0, 0, high * sinks, z, 0, 0, 0, 1)
          flames.setMatrixAt(slot, m4)
          flames.setColorAt(slot, tint.setRGB(thickForm ? 1 : Math.min(1, 0.35 + burn), hash(seed, g.id, 43), rim ? (g.near ? 0.2 : g.great ? 1 : g.low ? 0.5 : 0.5 + 0.45 * smooth((big - f.rim.smokes[0]) / (f.rim.smokes[1] - f.rim.smokes[0]))) : 0))
          lit++
        }
        if (drops) flames.count = bodies.count = plume.count = glows.count = halos.count = hearths.count = lit
        flames.instanceMatrix.needsUpdate = true
        if (flames.instanceColor) flames.instanceColor.needsUpdate = true
        if (drops) litOf.needsUpdate = true
      }

      // Embers drift up through the whole second round, more of them the more lava there is.
      const tr = (frame - CUE.ROUND2) / SCENE.fps
      embers.visible = tr > 0
      if (tr > 0) {
        const many = clamp01(0.25 + 0.75 * s.fill) * (1 - LAVA_DULL * s.cool) * (1 - lavaDay.value)
        for (let i = 0; i < E.count; i++) {
          const life = E.life[0] + (E.life[1] - E.life[0]) * hash(seed, i, 61)
          const phase = hash(seed, i, 62) * life
          const lap = Math.floor((tr - phase) / life)
          const age = tr - phase - lap * life
          if (tr <= phase || hash(seed, i, 63) > many) {
            m4.makeScale(0, 0, 0)
            embers.setMatrixAt(i, m4)
            continue
          }
          const h1 = hash(seed, i, 64 + lap), h2 = hash(seed, i, 65 + lap)
          const p = emberAt[(i + lap * 17) % E.count]!
          const z = 4 + (E.rise[0] + (E.rise[1] - E.rise[0]) * h1) * age
          const x = p.x + (h2 - 0.5) * 60 + 22 * Math.sin(age * 2.3 + h1 * 6) + 16 * age
          const y = p.y + (h1 - 0.5) * 60 + 18 * Math.cos(age * 1.7 + h2 * 6)
          where(wx(x), wy(y), z, at)
          const r = (E.size[0] + (E.size[1] - E.size[0]) * h2) * (1 - 0.5 * (age / life))
          size.set(r, r, r * 2.2)
          m4.compose(at, turn.identity(), size)
          embers.setMatrixAt(i, m4)
          const glow = smooth(age / 0.2) * Math.pow(1 - age / life, 0.8) * (0.7 + 0.3 * Math.sin(age * 19 + h1 * 9))
          embers.setColorAt(i, tint.setRGB(2.6 * glow, (0.5 + 0.7 * h1) * glow, 0.06 * glow))
        }
        embers.instanceMatrix.needsUpdate = true
        if (embers.instanceColor) embers.instanceColor.needsUpdate = true
      }

      // Smoke and ash roll up from the lake once it spills.
      ash.visible = s.spill > 0.02
      if (ash.visible) {
        ashStuff.uniforms.uDim!.value = roomDimNow()
        ashStuff.uniforms.uTime!.value = t2
        for (let i = 0; i < A.count; i++) {
          const life = A.life * (0.7 + 0.6 * hash(seed, i, 71))
          const phase = hash(seed, i, 72) * life
          const lap = Math.floor((t2 - phase) / life)
          const age = t2 - phase - lap * life
          if (t2 <= phase) {
            m4.makeScale(0, 0, 0)
            ash.setMatrixAt(i, m4)
            continue
          }
          const h1 = hash(seed, i, 73 + lap), h2 = hash(seed, i, 74 + lap)
          const p = ashAt[(i + lap * 11) % A.count]!
          const z = 20 + A.rise * age * (0.7 + 0.6 * h1)
          const x = p.x + (h1 - 0.5) * 120 + 30 * age + 20 * Math.sin(age * 0.9 + h2 * 6)
          const y = p.y + (h2 - 0.5) * 120 + 8 * age
          where(wx(x), wy(y), z, at)
          const r = A.size[0] + (A.size[1] - A.size[0]) * smooth(age / life) * (0.7 + 0.5 * h2)
          size.set(r, r, r * 0.85)
          turn.setFromAxisAngle(zAxis, h1 * 6 + age * 0.25)
          m4.compose(at, turn, size)
          ash.setMatrixAt(i, m4)
          const thick = smooth(age / 0.6) * Math.pow(1 - age / life, 1.1) * clamp01(s.spill * 2.2) * 0.85 * (1 - lavaDay.value)
          ash.setColorAt(i, tint.setRGB(thick, Math.exp(-z / 260) * (1 - LAVA_DULL * s.cool), h2))
        }
        ash.instanceMatrix.needsUpdate = true
        if (ash.instanceColor) ash.instanceColor.needsUpdate = true
      }

      // The columns of smoke stand from the first of the fire and rise with it; once up they stay to the end.
      const risen = clamp01((t2 * C.rise) / C.tall) * clamp01(s.spill * 2.2 + t2 * 0.5)
      columns.visible = t2 > 0 && risen > 0.01
      if (columns.visible) {
        colStuff.uniforms.uTime!.value = t2
        colStuff.uniforms.uBlowK!.value = C.blownBy * lavaBeamK.value.y
        colStuff.uniforms.uOn!.value = risen
        colStuff.uniforms.uDim!.value = roomDimNow()
        colStuff.uniforms.uGlow!.value = (1 - LAVA_DULL * s.cool) * (0.4 + 0.6 * room) * (1 - lavaDay.value)
        if (boss) where(wx(boss.x), wy(boss.y), C.bossHigh, colStuff.uniforms.uBoss!.value as THREE.Vector3)
        colStuff.uniforms.uBossR!.value = boss ? C.boss : 0
        if (arrow) where(wx(arrow.x), wy(arrow.y), 20, colStuff.uniforms.uArrow!.value as THREE.Vector3)
        colStuff.uniforms.uArrowR!.value = arrow ? C.arrow : 0
      }
    },
    dispose(): void {
      lakeGeo.dispose()
      scorchGeo.dispose()
      scorchStuff.dispose()
      lakeStuff.dispose()
      card.dispose()
      flameStuff.dispose()
      puffStuff.dispose()
      puffBody.dispose()
      dropStuff.dispose()
      dropBody.dispose()
      dropGeo.dispose()
      plumeStuff.dispose()
      plumeGeo.dispose()
      glowStuff.dispose()
      hearthStuff.dispose()
      haloStuff.dispose()
      glowGeo.dispose()
      puffGeo.dispose()
      embers.geometry.dispose()
      emberStuff.dispose()
      ash.geometry.dispose()
      colGeo.dispose()
      colStuff.dispose()
      ashStuff.dispose()
    }
  }
}
