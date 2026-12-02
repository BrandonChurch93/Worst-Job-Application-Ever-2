// The film's own: what lies past the page's edge and above it. The sky with its cloud deck and the far burning ground, the skirt of broken ground past the apron,
// the storm's shade and the lightning's light on the floor, the ash and the embers. It is posed from a BossView and the room light and keeps nothing; it is made and shown only in frames of the real film.
// Frame of `object`: the ground's own. x = page x - 960, y = 540 - page y, z = 0 on the page surface, in page px.
import * as THREE from 'three'
import type { BossView } from '../boss/view'
import { FALLEN, HEALTH } from '../boss/plan'
import { buttonAt } from '../boss/look1/pose'
import { look, room } from '../post/look'
import { studio } from '../post/studio'
import { materials } from '../shell/materials'
import { rnd, shake } from './change'
import { ARENA, EYE, PAGE, SEAMS } from './layout'
import { BREAKS, CUE, SCENE, filmFrameNow, sceneSecondsOf } from '../boss/film/cues'
import { CAP_GLSL, capNow, capUniforms } from '../boss/film/cap'
import { ROOM, roomDayNow, roomDimNow, roomLightNow, roomRimNow, roomShaftNow, setRoomStroke } from './roomlight'
import { breaksBox, standing } from './solids'
import { clearOfBar } from './lava/bar'
import { sceneRow, sceneShot } from '../boss/film/shots'
import { OUTLINE, UNIT } from '../cursor/contract'
import { STAND, shoulderOf, toPage, type StandPose } from '../cursor/stand/rig'
import { toWorld } from '../stage/camera'

// Every number of this file. Lengths in page px, times in s, colours in linear light.
export const BEYOND = {
  // noise: px a side of the one picture of noise all layers read.
  noise: 256,
  // dome: its radius, inside the dusk's. deck: the cloud deck over it: how large the clouds are, how fast they drift, the share of the sky they leave open, their dark, the light of the burning ground on their undersides, the sky between them, the stroke's light in them, the cold horizon; how thin the warm band at the horizon is, toward which side of the page it lies (an angle), how much of the sky the charge takes away and over how many seconds after ARMS. hush: through the power-up the pale band at the horizon is darkened, as [the share taken away at the horizon itself, how far above and below it the darkening reaches, as the square of the sight line's rise]. patch: the cloud lit from inside round the top of a living bolt, as [radius on the deck, strength, the share of it that the flash keeps while the bolt is dark, how far down the trunk its middle lies as a share of the height]. lit: that light is broken up, so it lies on puffs of cloud with dark between, as [how much finer the puffs are than the clouds, the two levels of the cloud's own noise between which a puff goes from dark to lit, the share of the light left between the puffs, the light on a cloud's thin edge, how strong a lit puff is, the two shares of the patch's fall-off between which the light comes up to full, so the puffs near the top are as bright as those at its middle]; the flare at FIRE keeps the unbroken light. most: that light never lifts the sky over this level (219 of 255), so no cloud beside a bolt clips to white. wide: the share of the whole sky's flash, and of the room's, that is kept under a low lens, so the far side and the room stay dusk when the bolt is far off.
  dome: 2740,
  deck: { size: 0.2, drift: [0.004, 0.0022], open: [0.36, 0.66], dark: [0.016, 0.021, 0.034], under: [0.5, 0.17, 0.05], gap: [0.045, 0.062, 0.105], bolt: [0.75, 0.85, 1.25], patch: [460, 0.85, 0.5, 0.25], lit: [3.3, 0.48, 0.7, 0.06, 0.9, 1.6, 0.15, 0.6], most: 0.7, wide: 0.2, rim: [0.075, 0.1, 0.16], band: 0.007, toward: 2.2, charge: 0.3, chargeIn: 1.5, hush: [0.75, 0.02] },
  // day: the same sky at room light 0: how much it is open, the cloud, the sky between and at the horizon, the far ground.
  day: { open: [0.52, 0.9], cloud: [0.86, 0.86, 0.87], gap: [0.5, 0.58, 0.7], rim: [0.84, 0.84, 0.82], field: [0.42, 0.41, 0.4] },
  // field: the far ground under the horizon: its dark, the colour of its burning veins, how large they are. It reads as distance: the veins glow less the farther out (glow: near the arena, far out; between `from` and `to` px from the middle of the page), wide stretches of crust have cooled (crust: the share of the glow they keep), and the ground goes into a cold haze toward the horizon (haze: its colour, how much of it at the most). top, side: the box of the picture, as shares of its height from the bottom and of its width from the left edge and mirrored from the right, in which the far ground gives way to the even haze, so nothing of it lies behind the health bar and its word. sky: how much of the veins' glow is left under the horizon of the sky's own far ground, and how much of that at the horizon itself. line: the low line of glow far out on the plain: its strength, how far from the middle of the page it lies, its half width (px).
  field: { dark: [0.022, 0.017, 0.016], vein: [1.25, 0.34, 0.04], size: 0.045, glow: [0.5, 0.1], from: 1100, to: 2600, crust: 0.3, haze: [0.05, 0.06, 0.09], hazed: 0.85, top: [0.77, 0.85], side: [0.17, 0.24], sky: [0.5, 0.1], line: [0.3, 2300, 170] },
  // far: the horizon, the third depth behind the plates and the plain. line: a low line of glow along it: how thin (square of the sine of its half height) and how strong. erupt: dim far eruptions on the film's beats: how many stand round the horizon at once, their half width (radians), how high they reach (sine), their strength, the frames they take to rise and to die, and the cues.
  far: { line: [0.0007, 0.55], erupt: { count: 6, wide: 0.045, high: 0.07, glow: 0.5, rise: 8, lasts: 110, at: ['SLAM', 'STAGE2', 'BEAMS3', 'FALL'] } },
  // skirt: the broken ground past the apron: how many plates, how far out they lie, how deep the farthest has sunk, the share heaved up on edge and how high, their sizes and thickness, how much smaller the farthest are, how far each is turned at the most (radians), the colour of the ceramic, the light of the lava on their sides and undersides (lit), the share of it in round one (cold) and the frames after STAGE2 over which the rest comes (fire), the dusk's light on their top faces (sky) and the least light any face has, so none is pure black (least), the band at the foot of the picture, as shares of its height, in which the plates thin out and are gone, so none stands as a dark bar across the foot (foot), the bed below, and under: where the far ground is drawn under the page too (`bedWhole`), the veins glow less there than in the open, as [the share of the glow kept, over how many px inward from the gap's edge it falls to that], so the ground under the page's edge does not stand louder than the strip beyond it. above: a row of the film's shot table whose lens stands at its first frame this high over what it looks at or higher (degrees) is drawn without the plates, so no view from above shows their flat tops past the rim; it is decided for the whole row, so the plates come and go on a cut only.
  skirt: { plates: 210, from: 58, out: 820, sunk: 250, heaved: 0.2, up: 105, wide: [90, 270], deep: [70, 210], thick: 26, small: 0.45, turn: 1.3, colour: [0.74, 0.72, 0.68], lit: [0.13, 0.042, 0.012], cold: 0.25, fire: 60, sky: [0.03, 0.038, 0.055], least: [0.012, 0.014, 0.019], foot: [0.1, 0.22], bed: -270, bedOut: 2600, above: 29, under: [0.35, 60] },
  // sill: the page's own ground carried on past its lower edge in the one row of the film where the Submit button comes out: that lens looks past the edge while the room is still light, and what lay there was the slab's dark side and the far ground. How far down past the edge and how far past each side it goes, how far it laps over the page and how high it lies over it, px. It is held still against the ground's knocks, which move the arena and not the page.
  sill: { down: 700, side: 400, over: 4, lift: 0.2 },
  // veil: the storm's shade, which multiplies what is under it: how dark at the most, how far in from the edge it reaches open and closed, how much less it reaches in from the top, where the health bar is, what it leaves of each colour; its place in the order of drawing, under the lava and every glow, which it must not darken; how dark the cloud shadows that drift over the middle are; face: in the film the Submit button keeps its own colour under the storm, so over its orange cap, read from the boss's own place of it in the picture, this share of the veil (its shade, its flash and its lights alike) is drawn; it comes back to the whole over this many px outward from the cap's edge, the cap is taken with this share of the depth of its side walls, and whatever stands this many px or more in front of the cap's top keeps the whole veil, by the depth of the picture, so nothing in front of the cap goes bright in a shaded scene; back: after GONE, while the storm breaks, the veil's shade comes back over the cap as [this share of it, from this share of the day being back, in full by this share], eased; before that the cap keeps all of its own colour, and by the time the day is whole the veil itself is gone; the cap's own light outruns what is left of the storm in those frames; the shaft of light on the Submit button, which lies where the plan has the boss fall: how wide, how soft its edge, how much of the day it gives back, its colour.
  veil: { dark: 0.78, reach: [1.6, 0.72], top: 0.62, colour: [0.07, 0.1, 0.19], high: 300, order: 5, drift: 0.85, bar: [0.5, 0.68], face: [0, 2, 1, 12], back: [0.55, 0.4, 0.75], shaft: { wide: 250, soft: 190, lift: 0.8, colour: [1.5, 1.1, 0.75] } },
  // flash: the lightning. Its three strokes as [after the hit, how long it dies, how strong]; its light on the floor; the shadows it throws: how long, how dark, how wide at the least; how near the hit nothing throws one; how far its light reaches over the page, in half pages; how strong the one stroke of a small hit is; deck: how much of a hit's stroke glows inside the cloud deck. The hits light the deck only: the room, the floor and the shadows answer the strikes of `bolt`.
  flash: { strokes: [[0, 0.05, 1], [0.12, 0.05, 0.7], [0.24, 0.045, 0.45]], light: [0.62, 0.72, 1], gain: 0.3, shadow: 620, dark: 0.86, wide: 34, near: 60, reach: 1.9, small: 0.5, deck: 0.5 },
  // ember, ash: how many, their sizes, how high they go, how long one lives. most: the widest one is drawn, as a share of the picture's height: under 6 px in a picture 1080 high, since a wider ember reads as a flat disc; an ember held to it keeps the square root of its light.
  ember: { count: 320, size: [5, 13], rise: 900, life: [2.2, 5], colour: [1.6, 0.55, 0.08], most: 0.0055 },
  ash: { count: 420, size: [4, 10], fall: 1100, life: [5, 9], colour: [0.34, 0.33, 0.33] },
  // bolt: the strikes of lightning, which fall on the film's beats. seed: what a bolt's jagged way is drawn from, its own so that the way can be told before it is drawn. Widths are px of a picture `ref` high. Under a low lens (low: how low the lens at the least) the bolt is far lightning: a trunk from the cloud (high: its top at the most) down to a foot behind the arena's rim, of `pieces` straight pieces of unequal length that all run downward, each `bend` radians (from and to) off straight down and most of them to the other side than the one before, so that no turn doubles back, the whole leaning by up to `slant` of the height, each joint with its own brightness in `uneven`, between the turns small kinks (kink: how long a step is and how far it stands aside, shares of the height; most: the pieces drawn at the most), with `forks` short branches of `forkSteps` steps, `forkLong` of the height long, leaving at `forkTurn` radians from straight down, swaying by up to `forkSway` radians a step, thinner than the trunk (forkThin: their width as a share of the trunk's where they leave and where they end) and ending in the air (forkEnd: how far above the foot at the least, as a share of the height), the first of them a long one that leaves in the upper part (forkFar: its length as a share of the height and its turn from straight down, from and to); wide: the half width drawn, core: the half width of the hard white core, sharp: how far past its edge the core marks the picture as standing where the lens is sharp, so that the lens leaves it hard, the order those marks are drawn in, after all else, and the bit of the picture's stencil they use and give back; glow: the share of the halo, halo: its colour, colour: the core's. From above there is no trunk: tendrils run over the floor from the struck thing's foot (floor: how many, their steps, how long, how far to the side at the most as a share of the length, their half width, their core, their glow and colour). The strike: full for `full` frames, dark until frame `again[0]`, then at `again[1]` of its strength on the same way until `lives`; dies: how fast its flash on the room dies (s); top: how strongly the top of a struck thing is lit. The guards from above: how near the arrow and how near the boss's middle nothing strikes, how high a corner gun stands, the half side of its top. bar: where the health bar lies in a picture `wide` by `high`.
  // at: each strike as a cue, the frames after it, whether it is a big one, and the things it may strike from above, the first that passes the guards: a pillar's top, a corner gun (gun.0 to gun.3 as the corners are listed), or a seam junction as page px. New strikes go at the end, since a strike's place in the list seeds its way. taper: on one strike, its trunk's width at the cloud and at the tip as shares of `wide`; answer: on one strike under a low lens, the hard flash where its foot goes down: a white core lying flat with a hard edge, a thin ring round it and thin rays fanning up, as how wide (px of a picture `ref` high), how strong, for how many frames, and how high over the floor it stands, hidden by whatever stands in front of it; struck: its shape, as how many times wider than high the core lies, the core's and the ring's radius as shares of the half width, how many rays and how thin (the share of a ray's step that is lit), the share of the rays left out and how far a ray stands off its even place (share of its step), so that the fan is ragged and not a sign; tail: on one strike, the share of its long fork that is drawn, from the trunk. blind: the cues that keep the flash only under a low lens. rings: the far feet tried under a low lens, as radii round the page's middle with `round` places on each, `under` their height (below the floor, so the foot is hidden); those nearest `aim` of the picture's width come first (one share for each strike in turn), those under the health bar's row last. topAt: where the trunk's top lies in the picture, as shares of its height from the top: under the health bar's row, and out of the top beside it. foot: the size and the strength of the glow at a foot beside the arrow as shares of the flare from above. landed: no bolt ends in the air: where a far bolt goes down behind the ground it lands with a flash, as [how wide, px of a picture `ref` high, how strong, how fast it falls off from its middle, how many times wider than high it lies, what share of the way up from the foot to the floor's height its middle stands]; it stands on the bolt and is hidden by whatever stands in front of it, so it is seen rising over the line of the ground that hides the foot. seen: what a far bolt must pass on the lens of the film's shot table: its foot inside x and y (shares of the picture), every piece of the trunk and of its forks (each read in `fine` places) inside `out` of the width, not nearer the health bar than `gap`, a trunk that starts within `room` of the bar's sides taking the lower top, the trunk climbing at least `rise` of the picture's height, nothing inside the box the boss fills in the picture (boss: the radius and height of the drum that holds it, read in so many places round), nothing over the arrow (arrow: half width and height of its box, shares), nothing on the fighting figure of round two or nearer him than the rule's 60 px (figure: the px kept clear round his shape in a picture `ref` high, the half size of a glove in the figure's own px, and how much farther the hidden foot keeps off, since the flash it lands with stands round it; read at every frame the bolt is drawn in, with the lens and the figure of that frame, and only on the part of the bolt above the floor's height, since what is under it is hidden behind the ground), in a picture `wide` to 1 high; deep: what the lens draws (its nearest at the least, how much nearer than its aim it starts and how much farther it ends). near: a strike at a pulse of the power-up falls beside the arrow: the feet tried under a low lens, as radii round the arrow with `round` places on each, on the floor; him: the radius and height of the drum that holds the arrow with his fists, read in so many places round, which no piece may cross in the picture (the health bar is not guarded for it: the bar is not in the film's fight); aim: where in the picture's width the foot is wanted, one share for each pulse in turn; room: the share of its flash the room takes, more than a far bolt's since it falls beside him. lit: its flash is full for so many frames, then fades to nothing over so many, with no second flicker. rim, high: the cool light it throws from its foot toward the arrow: how strong and how high (radians). own: the half width of the shadow the arrow throws away from it. splash: the cold light on the floor round its foot, so that the strike lights one place more than the rest: [its radius, how strong, how high over the floor it lies]. pool: what is tried from above after a strike's own list, begun at a different place for each strike. Where no far foot passes, the first thing the other guards let through takes the flash and no bolt is drawn.
  bolt: {
    ref: 1080, seed: 41, high: 1500, low: 0.3, pieces: [8, 14], bend: [0.28, 0.44], slant: 0.1, uneven: [0.5, 1], kink: [0.035, 0.004], most: 96, forks: [2, 4], forkSteps: 3, forkLong: [0.1, 0.2], forkTurn: [0.45, 0.85], forkSway: 0.3, forkFar: [0.4, 0.45, 0.7], forkThin: [0.5, 0.15], forkEnd: 0.12, wide: 10, core: 2, sharp: [0.25, 990, 128], glow: 0.2, halo: [2.6, 2.2, 8], colour: [3, 3.1, 3.5],
    floor: { count: 6, steps: 7, long: [70, 130], sway: 0.25, wide: 9, core: 1.5, glow: 0.24, colour: [5, 6.5, 10] },
    full: 3, lives: 9, dies: 0.022, again: [7, 0.5], top: 0.26, clear: 200, body: 300, gunHigh: 60, gunTop: 22, gunWide: 40,
    bar: { x: [590, 1333], y: 137, wide: 1920, high: 1080, clear: 70, least: 0.08 },
    // behind: from STAGE2 on the smoke columns stand between the lens and a bolt that lands beyond the arena: the draw order of such a bolt and of its foot, just under the columns' own, then the two orders at all other times.
    blind: ['SLAM', 'HIT2', 'ROUND2'], rings: [1350, 1700, 2100], round: 96, under: -80, aim: [0.76, 0.24, 0.76, 0.76, 0.24], topAt: [0.16, -0.03], foot: [0.3, 0.4], landed: [200, 0.5, 6, 1, 0.3], behind: [11.3, 11.35, 32, 33],
    struck: [4, 0.22, 0.4, 13, 0.11, 0.35, 0.3],
    near: { ring: [230, 280], round: 24, him: [120, 300, 12], aim: [0.45, 0.3, 0.55], room: 0.55, lit: [2, 4], rim: 9, high: 0.12, own: 40, splash: [640, 0.1, 2] },
    seen: { x: [0.12, 0.88], y: [0.2, 0.92], out: [0.08, 0.92], fine: 4, gap: 0.02, room: 0.06, rise: 0.15, boss: [300, 420, 24], deep: [4, 1500, 2900], arrow: [0.05, 0.2], figure: [60, 12, 30], wide: 16 / 9 },
    pool: ['pillar.0', 'pillar.4', 'pillar.2', 'pillar.6', 'pillar.1', 'pillar.5', 'pillar.3', 'pillar.7', 'gun.0', 'gun.3', 'gun.1', 'gun.2', [1368, 440], [745, 805], [1140, 300], [590, 650], [1368, 655], [770, 285], [1215, 825], [598, 438]],
    at: [
      { cue: 'FORMED', after: 0, big: false, to: [[1368, 440], 'gun.3', 'gun.2', [1368, 655]] },
      { cue: 'SWEEP', after: -24, big: false, to: ['pillar.3', 'pillar.6', 'pillar.1', [745, 805]] },
      { cue: 'SLAM', after: 0, big: true, to: ['pillar.6', 'pillar.4', [1368, 655], [745, 805]] },
      { cue: 'ROUND2', after: 0, big: false, to: ['gun.2', 'pillar.2', 'gun.1', [590, 650]], answer: [460, 0.5, 2, -25] },
      { cue: 'SPEAR', after: 0, big: false, to: [[770, 285], [598, 438], [590, 650], 'pillar.2', [745, 805]] },
      { cue: 'STAGE2', after: 0, big: true, to: [[1140, 300], 'pillar.5', 'gun.3', [1368, 655]] },
      { cue: 'STAGE2', after: 40, big: false, to: [[1140, 300], 'gun.1', [745, 805]] },
      { cue: 'GALLOP', after: 0, big: false, to: ['pillar.1', 'gun.0', [598, 438]] },
      { cue: 'BEAMS3', after: 20, big: false, to: [[1140, 300], [1368, 440], 'pillar.2', [598, 438]] },
      { cue: 'VOLLEY', after: 0, big: false, to: [[1368, 655], [1140, 300], [1368, 440], [1215, 825]] },
      // The strike of FALL falls four frames after the cut to the boss's fall, far out on the ground left of a near column of smoke. taper: its width at the cloud and at its end, as shares of the bolt's width; forks: its branches' width, the same way. life: it dies while it burns: on each frame it is lit its brightness (glow) and its width (wide) as shares, and the frame from which its last branch is gone (lost); again: the same for the frames of its second flash; cloud: its light on the cloud begins at this share of the patch's strength and is whole at that one, so the lit patch has no hard rim; ball: the share of the landed flash it keeps. far: its own place and its own lights. ring, under: how far from the page's middle its foot stands and how deep under the page, in place of `rings` and `under`; lean: radians added to the trunk's turn, so it leans the other way, and the guards test that way; room: the share of its flash the room's light takes. patch: the lit cloud's middle lies on the trunk this share of the way down, and the cloud is lit by a soft law, uneven round the middle and broken by the cloud's own texture, at this strength. dab: the small uneven dab of light where the foot goes down: px wide (of a picture `ref` high), strength, its two half axes as shares, px above the foot, and its size on each frame it is drawn. end: on the second flash the trunk fades out downward, gone at the first of these heights over the page and whole at the second, px. glow: on the second flash a soft glow in the smoke column: px wide, strength, where it stands from the foot (x, y, z, px), its half width across as a share. edge: the stroke's cold light on what stands before it, drawn from the picture's own depth on the stroke's first frames. on: its strength on each of them; rim: a band along each edge that stands against something farther, on the side toward the stroke: strength, breadth (px of a picture `ref` high), the least step in depth that counts as an edge (a share of the depth), how fast the band falls off inward (a power); lamp: the light stands this far above the foot, and the point faces are turned to this much higher still, px; reach: its light is gone this far from the lamp, px; fall: the power of that falloff; within: nothing farther than the first from the page's middle is lit, whole inside the second, px; facing: a face is lit from this cosine toward the lamp and wholly from that one; dim: the share of the rim that black keeps, whole on what has light of its own; near: things farther from the lens than this have a thinner band and less lift, px; tall, low: what stands lower than the first height takes these shares of the lift and of the rim, whole above the second height, px; swing: the lift is judged by a lamp swung this share toward the stroke's side of the picture, over this soft a step; lift: a light on whole faces turned to that side: strength, the cosines from which it begins and is whole, the power of its falloff with distance; spare: faces of this lightness and more take less of the lift and none from the second; skirt: the page's sharpening would draw a dark line beside each band, so the px beside one are lifted to cancel it: the share for the nearest ring of px, for the next, and how much more on pale ground; pale: px of this lightness and more take less of the edge light and none from the second, so his white is never washed out; warm: red px keep clear of it: from these two reds on, unless blue is this share of red and wholly from that one; colour: its colour; none: the machine's legs take none of it, since they are flung through the shutter and each of the shutter's samples would whiten its own edge of them: the names, up to their dot, of the things left out; same: how near in depth a px must be to one of them to be theirs (a share of the depth); layer: the layer they are drawn on for that reading and taken off again.
      { cue: 'FALL', after: 4, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], taper: [2.6, 2.3], forks: 1.5, life: { glow: [1, 0.7, 0.5], wide: [1, 0.8, 0.62], lost: 2, again: { glow: [1, 0.5], wide: [1, 0.6] }, cloud: [0.15, 0.7], ball: 0 }, far: { ring: 2500, under: -270, lean: Math.PI, room: 0, patch: [0.2, 0.5], dab: { wide: 110, gain: 3, core: [0.42, 0.3], up: 6, sizes: [1, 0.5] }, end: [0, 130], glow: { wide: 220, gain: 0.22, at: [-30, 0, 220], thin: 0.15 }, edge: { on: [1, 0.5, 0.25], rim: [1.1, 16, 0.03, 0.5], lamp: [400, 100], reach: 3600, fall: 1, within: [1500, 1300], facing: [-0.5, 0.1], dim: 0.35, near: 900, tall: [40, 120], low: [0.2, 0.6], swing: [0.8, 0.03], lift: [0.45, 0.15, 0.6, 1], spare: [0.45, 0.8], skirt: [1, 0.5, 1.5], pale: [0.85, 0.93], warm: [0.06, 0.12, 0.5, 0.65], colour: [0.6, 0.78, 1], none: ['thigh', 'shin', 'foot'], same: 0.004, layer: 30 } } },
      { cue: 'ARMS', after: 0, big: false, to: [[598, 438], 'pillar.1', 'gun.0', [745, 805]] },
      { cue: 'ARMS', after: 78, big: true, to: ['pillar.1', [598, 438], 'pillar.5', [590, 650]] },
      { cue: 'HIT1', after: 0, big: false, to: ['pillar.2', [1368, 440], [745, 805]] },
      { cue: 'HIT2', after: 0, big: false, to: ['pillar.5', [770, 285], [1215, 825]] },
      { cue: 'POWERUP', after: 0, big: false, to: ['pillar.0', [1140, 300], [598, 438]], taper: [1.5, 0.5], tail: 0.5 },
      { cue: 'SWEEP', after: 0, big: false, to: ['pillar.5', [1215, 825], [770, 285]] }
    ]
  },
  // land: where a bolt lands: the hot point's width (px of a picture `bolt.ref` high) and its strength, the ring of dust that races off from it: how fast, how long it lasts, how wide its band, how much lighter the floor is in it.
  land: { flare: 56, gain: 1.6, speed: 2600, lasts: 0.45, band: 70, lift: 2.6 },
  // pool: the power-up, from POWERUP to ROUND2. The room dims evenly (dim: by how much at full power) and the gold is the light of the scene: a pool of warm light on the floor round the arrow: how far it reaches, its colour at full power; the shadows of what stands, thrown outward from the arrow: how long and how dark at full power; the frames in which all of it goes at ROUND2. For a low lens: the deck is darker by `deep` so that gold and white stand against it, and it tears open in a hole whose rim is lit warm from below, the clouds round it dragged into a slow turn (turn: radians at the most; reach: how far out, px of the deck). open: the hole's radius at POWERUP and at the last pulse; come: the frames in which it comes; seen: a low lens does not see the deck right over the arrow, so the hole stands this far (px of the deck) beyond him on the lens's own line, where it is seen over him in the picture; rag: its edge is torn by two finer noises, as [the size of the first, px of the deck, how far it moves the edge as a share of the radius, then the same pair for the second], so that it is no oval; soft: under the low lens the share of the radius inside which it is fully open, a wide soft edge with no line to follow; veil: the cloud left across the opening in shreds, as [from which thickness of cloud, to which, how much of the opening the thickest closes]; glow: the gold on the cloud round it comes in patches and not as a closed loop, as [the size of the patches, px of the deck, between which two values of their noise a patch comes on, how fast the gold falls off outward, in lips, and its share of the lip's strength, held so that the lit cloud stays darker than the flame column and the white body]; what is seen through it is the dark clear sky of the blown ring. pulses: where the three pulses of the power-up stand as shares of the stretch, a stand-in until the acting's own times are read; pulse: how much more gold the bellies take at a pulse and how fast that dies (s). lip: the opening's edge, as [the share of the radius inside which it is fully open, how far the cloud's shape moves the edge as a share of the radius, how wide the lit lip is as a share of the radius, how strong]; sky: how much of the light is in the open sky. most: the lip's glow is held under this, so the gold does not clip to white. lamp: a warm light on the room from the arrow's side toward the boss through the power-up: how high it stands (radians) and [how strong between pulses, how much more at a pulse]. Under a low lens the shade over the floor is not drawn, and the horizon's band is darkened as the opening comes (`deck.hush`).
  pool: { wide: 760, dim: 0.35, colour: [0.9, 0.5, 0.1], shadow: 420, dark: 0.6, go: 30, turn: 4.2, reach: 1500, open: [150, 340], come: 24, seen: 2080, rag: [1300, 0.8, 380, 0.35], soft: 0.4, veil: [0.4, 0.66, 0.8], glow: [1000, 0.36, 0.6, 0.45, 0.45], deep: 0.33, gold: [1.2, 0.66, 0.15], lip: [0.84, 0.5, 0.22, 2.2], sky: 0.015, most: 1.6, pulses: [0.22, 0.52, 0.82], pulse: [1.2, 0.12], lamp: { high: 0.7, strong: [0.4, 3] } },
  // wind: the charge, from ARMS to FIRE. The deck turns round the point above the arrow (turn: radians reached at FIRE and held) and opens there on lighter sky (open: the radius at ARMS and at FIRE, px of the deck), its under-side lit blue-white as the charge grows (lit); go: the frames in which the opening gives way to the blown ring at FIRE. flare: at FIRE the under-side is lit hard, as [radius on the deck, strength, frames]. lip and sky: as the pool's, here a hard edge with a thin bright lip. clear: how far from the health bar's box the lip stays, px of a picture 1920 wide; it fades to nothing over as much again.
  wind: { turn: 2.4, open: [900, 2600], lit: [0.75, 1.0, 1.7], go: 12, flare: [3200, 2.6, 3], lip: [0.86, 0.3, 0.1, 3.2], sky: 0.5, clear: 40 },
  // tear: how high the deck stands for what is cut in it. hole: the hole of clear sky over the Submit button from the WALK: its radius, where it stands from the button, the sky seen through it, the light on its rim.
  tear: { high: 900, sky: [0.5, 0.66, 1.0], rim: [2.0, 1.4, 0.9], hole: 750, holeAt: [-1470, 1356] },
  // blow: at FIRE the deck above the arrow is blown outward as a ring: how far out the ring stands at last (px of the deck), the frames it takes, the half width of its lit rim, how far the cloud is pushed out with it (share), the darker clear sky inside, the light on the rim; glow: how fast the glow inside the cloud near the ring dies on each of the five breaks (s). tear: the ring is drawn out along the beam's line into a tear, as [how many times longer along the beam than across, the blue-white light on the bellies of the cloud banked along it, how far out from the edge that light reaches as a share of the band]. It stays open after GONE. seen: a lens beside the beam does not see the deck over it, so the tear lies this far (px of the deck) from the eye on the far side of the beam, along it. rag: a finer tooth on its lip, as [its size, px of the deck, and how far it moves the edge]. far: the beam's far end strikes past the rim and lights the deck from behind: a blue-white light low in the sky toward that end, in the gaps and on the thin edges of the cloud, as [how narrow round that way, how high it reaches, how strong, how much darker the thick cloud stands before it, and for a lens across the beam, which does not see that end, the light on the side of each cloud that faces it: how far toward the far end the cloud is read again (px of the deck), how much thinner it must be there for the full light, how strong that light is, and how far round toward the far end a cloud must stand to take it (the cosine of the angle from that way at which it starts and at which it is full), so that it is strongest on the far end's side of the picture and gone by the middle, and how much of that light the body of a thick cloud keeps (its thin edge takes it in full), so that the dark bodies and the low dark scud stay dark]. lit: the frames that light takes to come at FIRE and to die after GONE.
  blow: { wide: 340, frames: 40, band: 170, push: 0.45, sky: [0.012, 0.02, 0.045], rim: [1.3, 1.7, 2.6], glow: 0.07, tear: [36, 0.9, 2.2], far: [6, 0.34, 2.4, 0.55, 260, 0.14, 1.5, 0.04, 0.5, 0], lit: [4, 30], seen: 2300, rag: [520, 1.8] },
  // dome2: where the beam leaves the arena a dome of light stands on the skyline and lights the underside of the far clouds: its colour, its half width (radians) at FIRE and at the last break, its strength at FIRE and at the last break, the frames it takes to come and to go after GONE; under: how far round from the beam its light reaches on the underside of the clouds (radians) and how strong.
  dome2: { colour: [0.55, 0.75, 1.3], wide: [0.05, 0.3], strong: [0.7, 1.8], come: 12, go: 40, under: [1.1, 0.9] },
  // depth: what stands between the lens and the deck. scud: a lower, nearer, darker layer: its size, how fast it drifts against the deck, how open, how dark. cell: how large the cells are that a stroke lights from inside, and how strongly. smoke: the columns that rise from the lava from STAGE2 on, lit from below: how many stand round the horizon, how high, how dense, the frames they take to rise.
  depth: { scud: { size: 0.55, drift: 3.5, open: [0.5, 0.72], dark: 0.85 }, cell: { size: 0.3, gain: 3.4 }, smoke: { round: 0.37, high: 0.42, dense: 0.9, frames: 90 } },
  // cone: the shaft of light you can see, from the hole down onto the button: where its top stands from the button, its half widths at the top and at the floor, its colour, how strong, how far past the button it runs on while it fades (a share of its length). face: the shaft is light in the air and on the floor, and laid over the top face of the button it washes the button's own colour out, so over that face only this share of it is drawn, and it comes back to the whole over this many page px inward from the face's edge. clear: the same holds for the button's rim and for the arrow, whose black arms and legs it turns pale: within this many page px outward of the face's edge, and within this many of the arrow's place, the shaft is drawn only on what lies lower than this many px above the floor, so the ground there keeps it and what stands on the ground does not. foot: the dark band the button stands in on the ground is part of how the button reads, so within this many page px outward of the face's edge on the floor the shaft is not drawn, and it comes back to the whole over this many more.
  cone: { from: [-1470, 1356, 900], wide: [400, 210], colour: [1.5, 1.1, 0.75], gain: 0.2, past: 0.14, face: [0, 8], clear: [3, 24, 150], foot: [16, 3] }
} as const

export interface Beyond { object: THREE.Group; pose(view: BossView, low: number): void; dispose(): void }

const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t) }

function noisePicture(seed: number): THREE.DataTexture {
  const n = BEYOND.noise
  const data = new Uint8Array(n * n * 4)
  const lattice = (cells: number, ch: number, x: number, y: number): number => {
    const fx = (x / n) * cells, fy = (y / n) * cells
    const x0 = Math.floor(fx), y0 = Math.floor(fy)
    const ux = smooth(fx - x0), uy = smooth(fy - y0)
    const v = (i: number, j: number): number => rnd(seed + 7000 + ch * 97 + cells, ((x0 + i) % cells) * 131 + ((y0 + j) % cells), 5)
    return (v(0, 0) * (1 - ux) + v(1, 0) * ux) * (1 - uy) + (v(0, 1) * (1 - ux) + v(1, 1) * ux) * uy
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      for (let ch = 0; ch < 2; ch++) {
        let sum = 0, gain = 0.5, all = 0
        for (let cells = ch === 0 ? 4 : 6; cells <= 64; cells *= 2) { sum += lattice(cells, ch, x, y) * gain; all += gain; gain *= 0.5 }
        data[(y * n + x) * 4 + ch] = Math.round(255 * clamp(sum / all))
      }
      data[(y * n + x) * 4 + 3] = 255
    }
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

const v3 = (c: readonly number[]): THREE.Vector3 => new THREE.Vector3(c[0], c[1], c[2])

function skyStuff(tex: THREE.Texture): THREE.ShaderMaterial {
  const d = BEYOND.deck, f = BEYOND.field
  return new THREE.ShaderMaterial({
    depthWrite: false, toneMapped: false, fog: false, side: THREE.BackSide,
    uniforms: {
      uTex: { value: tex }, uK: { value: 0 }, uDusk: { value: 0 }, uTime: { value: 0 }, uFlash: { value: 0 }, uClear: { value: v3(look.background) },
      uDayOpen: { value: new THREE.Vector2(...BEYOND.day.open) }, uDayCloud: { value: v3(BEYOND.day.cloud) }, uDayGap: { value: v3(BEYOND.day.gap) }, uDayRim: { value: v3(BEYOND.day.rim) }, uDayField: { value: v3(BEYOND.day.field) },
      uSize: { value: d.size }, uDrift: { value: new THREE.Vector2(...d.drift) }, uOpen: { value: new THREE.Vector2(...d.open) }, uDark: { value: v3(d.dark) }, uUnder: { value: v3(d.under) }, uGap: { value: v3(d.gap) }, uBolt: { value: v3(d.bolt) }, uBoltAt: { value: new THREE.Vector4(0, 0, d.patch[0], 0) }, uLit: { value: new THREE.Vector4(d.lit[1], d.lit[2], d.lit[3], d.lit[4]) }, uFlared: { value: 0 }, uPatchSoft: { value: 0 }, uPatchEdge: { value: new THREE.Vector2(-1, 0) },
      uField: { value: v3(f.dark) }, uVein: { value: v3(f.vein) }, uFieldSize: { value: f.size }, uRim: { value: v3(d.rim) }, uBand: { value: d.band }, uToward: { value: d.toward }, uCharge: { value: 0 }, uHush: { value: new THREE.Vector2(0, d.hush[1]) },
      uEye: { value: new THREE.Vector2() }, uDeckHigh: { value: BEYOND.tear.high }, uTearDir: { value: new THREE.Vector2(1, 0) }, uTear: { value: v3(BEYOND.blow.tear) }, uSeenAt: { value: 0 }, uDeep: { value: 0 },
      uTearSky: { value: v3(BEYOND.tear.sky) }, uTearRim: { value: v3(BEYOND.tear.rim) }, uHole: { value: 0 }, uHoleAt: { value: new THREE.Vector2() }, uHoleWide: { value: BEYOND.tear.hole },
      uBlowAt: { value: new THREE.Vector2() }, uBlow: { value: new THREE.Vector4(0, BEYOND.blow.band, 0, BEYOND.blow.push) }, uBlowSky: { value: v3(BEYOND.blow.sky) }, uBlowRim: { value: v3(BEYOND.blow.rim) }, uBreak: { value: 0 }, uFarK: { value: 0 },
      uDome: { value: new THREE.Vector2(0, 0.1) }, uUnderLit: { value: new THREE.Vector2(BEYOND.dome2.under[0], BEYOND.dome2.under[1]) }, uDomeColour: { value: v3(BEYOND.dome2.colour) }, uTurn: { value: new THREE.Vector4(0, BEYOND.pool.reach, BEYOND.pool.open[0], 0) }, uLip: { value: new THREE.Vector4(...BEYOND.pool.lip) }, uBarBox: { value: new THREE.Vector4(BEYOND.bolt.bar.x[0] - BEYOND.wind.clear, BEYOND.bolt.bar.x[1] + BEYOND.wind.clear, BEYOND.bolt.bar.y + BEYOND.wind.clear, BEYOND.wind.clear).divideScalar(BEYOND.bolt.bar.wide) }, uOpenSky: { value: BEYOND.pool.sky }, uGold: { value: v3(BEYOND.pool.gold) }, uLine: { value: new THREE.Vector2(BEYOND.far.line[0], BEYOND.far.line[1]) }, uErupt: { value: new THREE.Vector4(0, 0, BEYOND.far.erupt.wide, BEYOND.far.erupt.high) }, uHigh: { value: new THREE.Vector2(1, 1) }, uSide: { value: new THREE.Vector2(BEYOND.field.side[0], BEYOND.field.side[1]) }, uFar: { value: new THREE.Vector4(BEYOND.field.sky[0], BEYOND.field.sky[1], BEYOND.field.top[0], BEYOND.field.top[1]) },
      uCell: { value: new THREE.Vector3(0, 0, BEYOND.depth.cell.size) }, uCellGain: { value: BEYOND.depth.cell.gain }, uSmoke: { value: new THREE.Vector4(0, BEYOND.depth.smoke.round, BEYOND.depth.smoke.high, BEYOND.depth.smoke.dense) },
      uScud: { value: new THREE.Vector4(BEYOND.depth.scud.size, BEYOND.depth.scud.drift, BEYOND.depth.scud.open[0], BEYOND.depth.scud.open[1]) }, uScudDark: { value: BEYOND.depth.scud.dark }
    },
    vertexShader: /* glsl */ `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform float uK; uniform float uDusk; uniform float uTime; uniform float uFlash; uniform vec3 uClear;
      uniform vec2 uDayOpen; uniform vec3 uDayCloud; uniform vec3 uDayGap; uniform vec3 uDayRim; uniform vec3 uDayField;
      uniform float uSize; uniform vec2 uDrift; uniform vec2 uOpen; uniform vec3 uDark; uniform vec3 uUnder; uniform vec3 uGap; uniform vec3 uBolt; uniform vec4 uBoltAt; uniform vec4 uLit; uniform float uFlared; uniform float uPatchSoft; uniform vec2 uPatchEdge;
      uniform vec3 uField; uniform vec3 uVein; uniform float uFieldSize; uniform vec3 uRim; uniform float uBand; uniform float uToward; uniform float uCharge; uniform vec2 uHush;
      uniform vec2 uEye; uniform float uDeckHigh; uniform vec2 uTearDir; uniform vec3 uTear; uniform float uSeenAt; uniform float uDeep; uniform vec3 uTearSky; uniform vec3 uTearRim; uniform float uHole; uniform vec2 uHoleAt; uniform float uHoleWide;
      uniform vec4 uLip; uniform float uOpenSky; uniform vec4 uBarBox; uniform vec2 uBlowAt; uniform vec4 uBlow; uniform vec3 uBlowSky; uniform vec3 uBlowRim; uniform float uBreak; uniform float uFarK; uniform vec2 uDome; uniform vec2 uUnderLit; uniform vec3 uDomeColour; uniform vec4 uTurn; uniform vec3 uGold;
      uniform vec3 uCell; uniform float uCellGain; uniform vec4 uSmoke; uniform vec4 uScud; uniform float uScudDark; uniform vec2 uHigh; uniform vec4 uFar; uniform vec2 uSide; uniform vec2 uLine; uniform vec4 uErupt;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.z;
        float toward = 0.12 + 0.88 * smoothstep(-0.1, 0.95, cos(atan(d.y, d.x) - uToward));
        vec3 col;
        if (h >= 0.0) {
          vec2 q = uEye + d.xy / (h + 0.14) * uDeckHigh;
          float beside = dot(uEye - uBlowAt, vec2(-uTearDir.y, uTearDir.x));
          vec2 at = uSeenAt > 0.0 ? uEye + normalize(uBlowAt - uEye + vec2(0.0001)) * uSeenAt : uBlowAt - vec2(-uTearDir.y, uTearDir.x) * (beside < 0.0 ? -1.0 : 1.0) * max(${BEYOND.blow.seen.toFixed(1)} - abs(beside), 0.0) * uBlow.z;
          vec2 rel = q - at;
          float br = length(rel);
          float tb = length(vec2(dot(rel, uTearDir) / uTear.x, dot(rel, vec2(-uTearDir.y, uTearDir.x))));
          float ta = uTurn.x * exp(-br * br / (uTurn.y * uTurn.y));
          vec2 rq = vec2(rel.x * cos(ta) - rel.y * sin(ta), rel.x * sin(ta) + rel.y * cos(ta)) * (1.0 - uBlow.w * uBlow.z * exp(-tb * tb / max(uBlow.x * uBlow.x, 1.0)));
          vec2 uv = (at + rq - uEye) / uDeckHigh * uSize + uTime * uDrift;
          float n = texture2D(uTex, uv).r * 0.68 + texture2D(uTex, uv * 2.9 + 0.37).g * 0.32;
          vec2 open = mix(uDayOpen, uOpen, uDusk);
          float c = smoothstep(open.x, open.y, n);
          float band = (tb - uBlow.x) / uBlow.y + (texture2D(uTex, rq / 5200.0 + 0.3).r - 0.5) * 5.0 + (texture2D(uTex, rq / 1700.0 + 0.7).g - 0.5) * 2.2 + (n - 0.5) * 1.2 + (texture2D(uTex, rq / ${BEYOND.blow.rag[0].toFixed(1)} + 0.13).r - 0.5) * ${BEYOND.blow.rag[1].toFixed(2)} * uBlow.z;
          float rimK = uBlow.z * smoothstep(-0.4, 0.2, band) * exp(-max(band, 0.0) / 0.7);
          float inside = uBlow.z * (1.0 - smoothstep(-0.5, 0.2, band));
          float bank = uBlow.z * smoothstep(-0.3, 0.4, band) * (1.0 - smoothstep(2.5, 5.0, band));
          c = max(c, bank * (0.75 + 0.25 * n));
          float edge = c * (1.0 - smoothstep(open.y, open.y + 0.16, n));
          float near = exp(-h * h / 0.05);
          float warm = exp(-h * h / uBand) * toward;
          vec3 sky = mix(mix(uDayGap, uDayRim, near), mix(uGap, uRim, near) + uUnder * 0.9 * warm, uDusk);
          vec3 storm = mix(uDark, uRim * 0.55, near * 0.7) + uUnder * (0.5 * warm + 0.22 * edge * warm);
          vec3 cloud = mix(uDayCloud * (0.82 + 0.18 * n), storm, uDusk);
          col = mix(sky, cloud, c) * (1.0 - uDeep);
          float cell = smoothstep(0.45, 0.7, texture2D(uTex, uv * uCell.z + uCell.xy).r);
          vec3 cells = uBolt * uFlash * uDusk * (0.1 + c * n * uCellGain * cell);
          col += cells * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(cells.b, 0.001)), 1.0, uFlared);
          vec2 ring = normalize(d.xy + vec2(0.00001)) * (uSmoke.y + h * 0.12);
          float stem = texture2D(uTex, ring + 0.5).r * 0.7 + texture2D(uTex, ring * 2.7 + 0.5).g * 0.3;
          float puff = texture2D(uTex, ring * 3.0 + vec2(0.0, h * 2.0 - uTime * 0.02)).g;
          float smoke = smoothstep(0.6 - h * 0.45, 0.7 - h * 0.45, stem + (puff - 0.5) * 0.22) * (1.0 - smoothstep(uSmoke.z * 0.55, uSmoke.z, h)) * uSmoke.x * uSmoke.w * uDusk;
          col = mix(col, mix(uUnder * (1.1 + 0.8 * puff), uDark * 1.6, smoothstep(0.0, uSmoke.z * 0.6, h)), smoke);
          vec2 uv2 = (uBlowAt + rq - uEye) / uDeckHigh * (h + 0.14) / (h + 0.07) * uSize * uScud.x + uTime * uDrift * uScud.y + 0.5;
          float n2 = texture2D(uTex, uv2).g * 0.7 + texture2D(uTex, uv2 * 3.1).r * 0.3;
          float c2 = smoothstep(uScud.z, uScud.w, n2) * uScudDark * uDusk * smoothstep(0.02, 0.12, h) * (1.0 - inside);
          col = mix(col, uDark * 0.55 + uUnder * (0.1 + 0.3 * uSmoke.x) * warm * (1.0 - smoothstep(uScud.z, uScud.w + 0.1, n2)), c2);
          float pr = exp(-dot(q - uBoltAt.xy, q - uBoltAt.xy) / (uBoltAt.z * uBoltAt.z));
          float puffs = smoothstep(uLit.x, uLit.y, texture2D(uTex, uv * ${BEYOND.deck.lit[0].toFixed(2)} + 0.11).r * 0.6 + n * 0.4);
          vec3 patchLit = uBolt * uBoltAt.w * uDusk * mix(smoothstep(${BEYOND.deck.lit[6].toFixed(2)}, ${BEYOND.deck.lit[7].toFixed(2)}, pr) * (uLit.z + ${BEYOND.deck.lit[5].toFixed(2)} * puffs * puffs + uLit.w * edge), (0.12 * pr + 0.88 * smoothstep(0.4, 0.5, pr * (0.5 + n))) * (0.45 + 0.75 * n), uFlared) * (0.3 + 0.7 * c);
          if (uPatchSoft > 0.0) { vec2 pv = q - uBoltAt.xy; float turnAt = atan(pv.y, pv.x), lobe = 1.0 + 0.38 * sin(2.0 * turnAt + 1.1) + 0.24 * sin(3.0 * turnAt + 0.4); float prL = exp(-dot(pv, pv) / (uBoltAt.z * uBoltAt.z * lobe * lobe)); float rag = mix(n, texture2D(uTex, uv * ${BEYOND.deck.lit[0].toFixed(2)} + 0.11).r, 0.5); patchLit = uBolt * uBoltAt.w * uDusk * uPatchSoft * prL * smoothstep(0.08, 0.5, prL * (0.35 + 1.3 * rag)) * (0.55 + 0.9 * rag) * (0.75 + 0.25 * c); }
          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)) * smoothstep(uPatchEdge.x, uPatchEdge.y, pr), 1.0, uFlared);
          float shaped = br + (n - 0.5) * uTurn.z * uLip.y + (uSeenAt > 0.0 ? ((texture2D(uTex, rq / ${BEYOND.pool.rag[0].toFixed(1)} + 0.3).g - 0.5) * ${BEYOND.pool.rag[1].toFixed(2)} + (texture2D(uTex, rq / ${BEYOND.pool.rag[2].toFixed(1)} + 0.71).r - 0.5) * ${BEYOND.pool.rag[3].toFixed(2)}) * uTurn.z : 0.0);
          float veil = uSeenAt > 0.0 ? 1.0 - ${BEYOND.pool.veil[2].toFixed(2)} * smoothstep(${BEYOND.pool.veil[0].toFixed(2)}, ${BEYOND.pool.veil[1].toFixed(2)}, texture2D(uTex, uv * 2.3 + 0.19).g * 0.6 + n * 0.4) : 1.0;
          float open2 = uTurn.w * (1.0 - smoothstep(uTurn.z * (uSeenAt > 0.0 ? ${BEYOND.pool.soft.toFixed(2)} : uLip.x), uTurn.z, shaped)) * veil;
          float lip = (mix(br, shaped, step(1.5, uLip.w)) - uTurn.z) / (uTurn.z * uLip.z);
          vec2 on = vec2(gl_FragCoord.x, uHigh.y - gl_FragCoord.y) / uHigh.x;
          float offBar = uSeenAt > 0.0 ? 1.0 : 1.0 - smoothstep(uBarBox.x - uBarBox.w, uBarBox.x, on.x) * (1.0 - smoothstep(uBarBox.y, uBarBox.y + uBarBox.w, on.x)) * (1.0 - smoothstep(uBarBox.z, uBarBox.z + uBarBox.w, on.y));
          col = mix(col, (uSeenAt > 0.0 ? uBlowSky * 1.2 : uGap * 2.0) + uGold * uOpenSky, open2);
          vec3 warmed = uGold * uTurn.w * ((uSeenAt > 0.0 ? smoothstep(-1.6, 0.0, lip) * exp(-max(lip, 0.0) * ${BEYOND.pool.glow[3].toFixed(2)}) * (0.15 + 0.85 * smoothstep(0.3, 0.62, n)) * smoothstep(${BEYOND.pool.glow[1].toFixed(2)}, ${BEYOND.pool.glow[2].toFixed(2)}, texture2D(uTex, rq / ${BEYOND.pool.glow[0].toFixed(1)} + 0.57).r) * ${BEYOND.pool.glow[4].toFixed(2)} : exp(-lip * lip) * (0.3 + 0.7 * edge)) * uLip.w * offBar + 0.5 * exp(-br / (uTurn.y * 0.8)) * c * (0.4 + 0.6 * n)) * (1.0 - open2);
          col += warmed * (uSeenAt > 0.0 ? min(1.0, max(0.0, ${BEYOND.pool.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(warmed.r, 0.001)) : 1.0);
          col = mix(col, uBlowSky * (1.0 + 2.0 * near), inside);
          col = mix(col, col * 0.45, bank * (1.0 - exp(-max(band, 0.0) / 0.7)));
          col += uBlowRim * rimK * (0.2 + 0.8 * smoothstep(0.32, 0.62, n)) + uBolt * uBreak * exp(-band * band / 9.0) * c * n * uCellGain * cell;
          col += uBlowRim * uBlow.z * uTear.y * smoothstep(-0.3, 0.3, band) * exp(-max(band, 0.0) / uTear.z) * c * (0.12 + 0.88 * n * n);
          float behind = uFarK * pow(max(dot(normalize(d.xy + vec2(0.00001)), uTearDir), 0.0), ${BEYOND.blow.far[0].toFixed(1)}) * exp(-h / ${BEYOND.blow.far[1].toFixed(2)});
          vec2 uvFar = uv + vec2(uTearDir.x * cos(ta) - uTearDir.y * sin(ta), uTearDir.x * sin(ta) + uTearDir.y * cos(ta)) * ${BEYOND.blow.far[4].toFixed(1)} / uDeckHigh * uSize;
          float faces = uFarK * smoothstep(${BEYOND.blow.far[7].toFixed(2)}, ${BEYOND.blow.far[8].toFixed(2)}, dot(normalize(d.xy + vec2(0.00001)), uTearDir)) * smoothstep(0.0, ${BEYOND.blow.far[5].toFixed(2)}, n - texture2D(uTex, uvFar).r * 0.68 - texture2D(uTex, uvFar * 2.9 + 0.37).g * 0.32) * c * mix(4.0 * (1.0 - c), 1.0, ${BEYOND.blow.far[9].toFixed(2)}) * (1.0 - c2) * (1.0 - inside);
          col += uBlowRim * ${BEYOND.blow.far[6].toFixed(2)} * faces * (0.25 + 0.75 * n);
          col *= 1.0 - ${BEYOND.blow.far[3].toFixed(2)} * behind * c * (1.0 - edge);
          col += uBlowRim * ${BEYOND.blow.far[2].toFixed(2)} * behind * (0.7 * (1.0 - c) + edge);
          float dang = acos(clamp(dot(d, vec3(uTearDir, 0.0)), -1.0, 1.0));
          col += uDomeColour * uDome.x * uUnderLit.y * exp(-dang / uUnderLit.x) * max(c, c2) * (0.25 + 0.75 * n) * exp(-h / 0.35);
          float hd = length(q - uHoleAt), hw = uHoleWide * (0.75 + 0.5 * n);
          float hole = (1.0 - smoothstep(hw * 0.6, hw, hd)) * uHole;
          col = mix(col, uTearSky, hole) + uTearRim * smoothstep(hw * 0.45, hw * 0.85, hd) * hole * 0.5 * (0.4 + 0.6 * c);
        } else {
          float down = -h;
          vec2 uv = d.xy / (down + 0.035) * uFieldSize;
          float a = texture2D(uTex, uv).r, b = texture2D(uTex, uv * 2.3 + 0.21 + uTime * 0.003).g;
          float vein = smoothstep(0.075, 0.0, abs(a - 0.5)) * 0.8 + smoothstep(0.05, 0.0, abs(b - 0.52)) * 0.5;
          float pool = smoothstep(0.62, 0.74, a * 0.6 + b * 0.4);
          float haze = exp(-down * 9.0);
          float sx = gl_FragCoord.x / uHigh.x;
          float band = 1.0 - smoothstep(uFar.z, uFar.w, gl_FragCoord.y / uHigh.y) * smoothstep(uSide.x, uSide.y, min(sx, 1.0 - sx));
          col = mix(uDayField, uField, uDusk) + uVein * (vein * 0.75 + pool) * mix(uFar.x, uFar.x * uFar.y, haze) * band * smoothstep(0.0, 0.012, down) * (0.2 + 0.8 * uDusk) * (0.35 + 0.65 * toward);
          col = mix(col, mix(uDayRim, uRim + uUnder * 0.7 * toward, uDusk), haze * 0.75);
        }
        float bx = gl_FragCoord.x / uHigh.x;
        float boxed = 1.0 - smoothstep(uFar.z, uFar.w, gl_FragCoord.y / uHigh.y) * smoothstep(uSide.x, uSide.y, min(bx, 1.0 - bx));
        vec2 round = normalize(d.xy + vec2(0.00001));
        float ridge = texture2D(uTex, round * 0.8 + 0.5).r * 0.6 + texture2D(uTex, round * 2.6 + 0.2).g * 0.4;
        col += uVein * exp(-h * h / uLine.x) * (0.25 + 0.75 * smoothstep(0.38, 0.66, ridge)) * uLine.y * uDusk * boxed;
        float az = atan(d.y, d.x), burst = 0.0;
        for (int i = 0; i < ${BEYOND.far.erupt.count}; i++) {
          float fi = float(i);
          float at = uErupt.x + fi * ${(Math.PI * 2 / BEYOND.far.erupt.count).toFixed(4)} + 0.5 * sin(fi * 12.9898 + uErupt.x * 7.0);
          float off = atan(sin(az - at), cos(az - at));
          float w = uErupt.z * (0.6 + 0.8 * fract(sin(fi * 78.233 + uErupt.x) * 43758.5453));
          float up = max(h, 0.0) / (uErupt.w * (0.5 + fract(sin(fi * 39.3 + uErupt.x) * 2531.7)));
          burst += exp(-off * off / (w * w)) * exp(-up * up) * (h < 0.0 ? exp(h * 40.0) : 1.0) * (0.6 + 0.4 * ridge);
        }
        col += uVein * burst * uErupt.y * boxed;
        col *= 1.0 - uCharge * (1.0 - uFlash * uFlash);
        col *= 1.0 - uHush.x * exp(-h * h / uHush.y);
        float da = acos(clamp(dot(d, vec3(uTearDir, 0.0)), -1.0, 1.0)) / uDome.y;
        col += uDomeColour * uDome.x * exp(-da * da) * (h < 0.0 ? exp(h * 30.0) : 1.0);
        gl_FragColor = vec4(mix(uClear, col, uK), 1.0);
      }`
  })
}

function bedStuff(tex: THREE.Texture, ring: THREE.ShaderMaterial | null = null, gap: readonly [number, number] = [0, 0]): THREE.ShaderMaterial {
  const f = BEYOND.field, u = BEYOND.skirt.under
  return new THREE.ShaderMaterial({
    toneMapped: false, fog: false,
    uniforms: ring ? ring.uniforms : {
      uTex: { value: tex }, uTime: { value: 0 }, uK: { value: 1 }, uField: { value: v3(f.dark) }, uVein: { value: v3(f.vein) }, uHaze: { value: v3(f.haze) }, uHigh: { value: new THREE.Vector2(1, 1) }, uSide: { value: new THREE.Vector2(f.side[0], f.side[1]) },
      uGlow: { value: new THREE.Vector4(f.glow[0], f.glow[1], f.from, f.to) }, uLine: { value: v3(f.line) }, uFar: { value: new THREE.Vector4(f.crust, f.hazed, f.top[0], f.top[1]) }
    },
    vertexShader: /* glsl */ `varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform float uTime; uniform float uK; uniform vec3 uField; uniform vec3 uVein; uniform vec3 uHaze; uniform vec2 uHigh; uniform vec2 uSide; uniform vec4 uGlow; uniform vec3 uLine; uniform vec4 uFar; varying vec2 vAt;
      void main() {
        vec2 uv = vAt / 900.0;
        float a = texture2D(uTex, uv).r, b = texture2D(uTex, uv * 2.3 + 0.21 + uTime * 0.003).g;
        float vein = smoothstep(0.05, 0.0, abs(a - 0.5)) * 0.8 + smoothstep(0.035, 0.0, abs(b - 0.52)) * 0.5;
        float pool = smoothstep(0.66, 0.78, a * 0.6 + b * 0.4);
        float far = smoothstep(uGlow.z, uGlow.w, length(vAt));
        float warm = smoothstep(0.42, 0.62, texture2D(uTex, vAt / 5200.0 + 0.13).r * 0.7 + texture2D(uTex, vAt / 1900.0 + 0.61).g * 0.3);
        float sx = gl_FragCoord.x / uHigh.x;
        float band = smoothstep(uFar.z, uFar.w, gl_FragCoord.y / uHigh.y) * smoothstep(uSide.x, uSide.y, min(sx, 1.0 - sx));
        float glow = (vein * 0.75 + pool) * mix(uGlow.x, uGlow.y, far) * mix(uFar.x, 1.0, warm) * (1.0 - band);${ring ? `
        glow *= mix(1.0, ${u[0].toFixed(3)}, smoothstep(0.0, ${u[1].toFixed(1)}, min(${gap[0].toFixed(1)} - abs(vAt.x), ${gap[1].toFixed(1)} - abs(vAt.y))));` : ''}
        vec3 col = uField * (0.55 + 0.9 * a) + uVein * glow;
        float off = (length(vAt) - uLine.y) / uLine.z;
        float line = uLine.x * exp(-off * off) * (0.3 + 0.7 * warm) * (0.6 + 0.4 * b) * (1.0 - band);
        gl_FragColor = vec4((mix(col, uHaze, max(far * uFar.y, band)) + uVein * line) * uK, 1.0);
      }`
  })
}

function veilStuff(tex: THREE.Texture, under: THREE.ShaderMaterial | null = null): THREE.ShaderMaterial {
  const v = BEYOND.veil, f = BEYOND.flash
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: under !== null, depthFunc: under ? THREE.GreaterDepth : THREE.LessEqualDepth, toneMapped: false, fog: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
    uniforms: under ? under.uniforms : {
      uTex: { value: tex }, uTime: { value: 0 }, uClose: { value: 0 }, uFlash: { value: 0 }, uFrom: { value: new THREE.Vector2(1, 0) }, uSeen: { value: 1 },
      uDark: { value: v.dark }, uReach: { value: new THREE.Vector2(...v.reach) }, uColour: { value: v3(v.colour) }, uLight: { value: v3(f.light) }, uGain: { value: f.gain }, uFar: { value: f.reach },
      uDrift: { value: v.drift }, uShaft: { value: 0 }, uShaftAt: { value: new THREE.Vector2() }, uShaftWide: { value: new THREE.Vector2(v.shaft.wide, v.shaft.soft) }, uShaftColour: { value: v3(v.shaft.colour) }, uTop: { value: v.top },
      uRingAt: { value: new THREE.Vector2() }, uRing: { value: new THREE.Vector3(0, BEYOND.land.band, 0) }, uWheelAt: { value: new THREE.Vector2() }, uWheel: { value: new THREE.Vector4(BEYOND.pool.wide, 0, 0, 0) }, uEyeColour: { value: v3(BEYOND.pool.colour) }, uBar: { value: new THREE.Vector2(...v.bar) },
      uFace: { value: new THREE.Vector4(v.face[0], v.face[1], v.face[2], v.face[3]) }, uToClip: { value: new THREE.Matrix4() }, ...capUniforms()
    },
    vertexShader: /* glsl */ `varying vec2 vAt; varying vec2 vPx; varying vec3 vW; void main() { vAt = position.xy / vec2(960.0, 540.0); vPx = position.xy; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform float uTime; uniform float uClose; uniform float uFlash; uniform vec2 uFrom; uniform float uSeen;
      uniform float uDark; uniform vec2 uReach; uniform vec3 uColour; uniform vec3 uLight; uniform float uGain; uniform float uFar;
      uniform float uDrift; uniform float uShaft; uniform vec2 uShaftAt; uniform vec2 uShaftWide; uniform vec3 uShaftColour; uniform float uTop;
      uniform vec2 uRingAt; uniform vec3 uRing; uniform vec2 uWheelAt; uniform vec4 uWheel; uniform vec3 uEyeColour; uniform vec2 uBar;
      uniform vec4 uFace; uniform mat4 uToClip; varying vec3 vW;
      ${CAP_GLSL.uni}
      varying vec2 vAt; varying vec2 vPx;
      void main() {
        float out_ = length(vAt * vec2(0.82, vAt.y > 0.0 ? uTop : 1.0));
        float n = texture2D(uTex, vAt * 0.33 + uTime * vec2(0.011, 0.006)).r;
        float m = texture2D(uTex, vAt * 0.95 - uTime * vec2(0.017, 0.009)).g;
        float reach = mix(uReach.x, uReach.y, uClose);
        float cloud = smoothstep(reach - 0.3, reach + 0.3, out_ + (n - 0.5) * 0.85 + (m - 0.5) * 0.3);
        float over = texture2D(uTex, vAt * vec2(0.21, 0.14) + uTime * vec2(0.019, 0.008)).r * 0.7 + texture2D(uTex, vAt * vec2(0.5, 0.33) + uTime * vec2(0.027, 0.012)).g * 0.3;
        cloud = max(cloud, uDrift * (1.0 - 0.45 * smoothstep(0.7, 1.0, uClose)) * smoothstep(0.44, 0.52, over) * (1.0 - smoothstep(uBar.x, uBar.y, vAt.y)));
        float lit = 1.0 - 0.8 * smoothstep(0.1, uFar, length((vAt - uFrom) * vec2(1.0, 0.5625)));
        float a = uDark * min(1.0, uClose * 1.6) * (0.1 + 0.9 * cloud) * (1.0 - 0.6 * uFlash * lit);
        vec3 by = vec3(1.0) - a * (vec3(1.0) - uColour) + uLight * uGain * uFlash * (lit - 0.45 * m);
        float disc = 1.0 - smoothstep(uShaftWide.x - uShaftWide.y, uShaftWide.x + uShaftWide.y, length((vPx - uShaftAt) * vec2(1.0, 1.25)) + (m - 0.5) * 60.0);
        by = mix(by, max(by, vec3(1.0)), disc * min(1.0, uShaft * 3.0)) * (vec3(1.0) + uShaftColour * uShaft * disc * disc);
        float ring = length(vPx - uRingAt) - uRing.x + (m - 0.5) * 50.0;
        by *= 1.0 + uRing.z * ((1.0 - smoothstep(0.0, uRing.y, abs(ring))) * (0.5 + n) - 0.35 * (1.0 - smoothstep(0.0, uRing.y * 2.5, abs(ring + uRing.y * 2.0))));
        vec2 wp = (vPx - uWheelAt) / uWheel.x;
        float wr = length(wp);
        by *= (1.0 - uWheel.y * uWheel.w) * (vec3(1.0) + uEyeColour * uWheel.w * exp(-wr * wr * 2.5));
        float face = uCapOn > 0.0 ? 1.0 - smoothstep(0.0, uFace.y, capSd(vW, 0.0, uCapDeep * uFace.z)) : 0.0;
        ${under ? /* glsl */ `
        vec3 ray = vW - cameraPosition;
        vec3 capUp = cross(uCapLong, uCapWide);
        float den = dot(ray, capUp);
        float along = abs(den) > 1e-4 ? dot(uCapAt - cameraPosition, capUp) / den : 0.0;
        if (face <= 0.0 || along <= 0.0) discard;
        vec4 clip = uToClip * vec4(cameraPosition + ray * along - normalize(ray) * uFace.w, 1.0);
        gl_FragDepth = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen) / max(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), vec3(1e-4)), 1.0);` : /* glsl */ `
        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), 1.0);`}
      }`
  })
}

function shadowStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uK: { value: 0 } },
    vertexShader: /* glsl */ `attribute float aDark; varying float vDark; void main() { vDark = aDark; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uK; varying float vDark; void main() { gl_FragColor = vec4(0.0, 0.0, 0.01, vDark * vDark * uK); }`
  })
}

function moteStuff(additive: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uScale: { value: 500 }, uHigh: { value: 0 }, uColour: { value: new THREE.Vector3() }, uUp: { value: additive ? 1 : -1 }, uDim: { value: 1 }, uCap: { value: 12 } },
    vertexShader: /* glsl */ `
      attribute vec4 aMote; uniform float uTime; uniform float uAmount; uniform float uScale; uniform float uHigh; uniform float uUp; uniform float uCap;
      varying float vA;
      void main() {
        float u = fract(uTime / aMote.y + aMote.x);
        vec3 p = position;
        float sway = aMote.x * 40.0;
        p.x += (uUp > 0.0 ? 60.0 : 150.0) * u * sin(sway) + 14.0 * sin(u * 9.0 + sway);
        p.y += (uUp > 0.0 ? 40.0 : 110.0) * u * cos(sway * 1.7) + 14.0 * cos(u * 7.0 + sway);
        p.z = uUp > 0.0 ? 4.0 + uHigh * u * u : uHigh * (1.0 - u);
        vA = step(aMote.w, uAmount) * smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(0.7, 1.0, u));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float wide = aMote.z * uScale / max(1.0, -mv.z);
        vA *= uUp > 0.0 ? sqrt(min(1.0, uCap / wide)) : min(1.0, uCap / wide);
        gl_PointSize = vA > 0.0 ? min(wide, uCap) : 0.0;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColour; uniform float uUp; uniform float uDim; varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float soft = 1.0 - smoothstep(uUp > 0.0 ? 0.15 : 0.55, 1.0, r);
        if (soft * vA <= 0.003) discard;
        gl_FragColor = vec4(uColour * (uUp > 0.0 ? soft * vA : uDim), uUp > 0.0 ? 1.0 : soft * vA * 0.8);
      }`
  })
}

function motes(seed: number, salt: number, count: number, size: readonly [number, number], life: readonly [number, number], onSeams: boolean): THREE.BufferGeometry {
  const at = new Float32Array(count * 3), mote = new Float32Array(count * 4)
  const long = SEAMS.reduce((s, m) => s + m.length, 0)
  for (let i = 0; i < count; i++) {
    let x = (rnd(seed, salt, i * 4) * 1.16 - 0.08) * PAGE.w, y = (rnd(seed, salt, i * 4 + 1) * 1.16 - 0.08) * PAGE.h
    if (onSeams && rnd(seed, salt + 1, i) < 0.8) {
      let run = rnd(seed, salt + 2, i) * long
      for (const m of SEAMS) {
        if (run > m.length) { run -= m.length; continue }
        const j = Math.max(1, m.along.findIndex((a) => a >= run))
        const p = m.points[j - 1]!, q = m.points[j]!, k = (run - m.along[j - 1]!) / Math.max(1e-6, m.along[j]! - m.along[j - 1]!)
        x = p.x + (q.x - p.x) * k
        y = p.y + (q.y - p.y) * k
        break
      }
    }
    at.set([x - PAGE.w / 2, PAGE.h / 2 - y, 0], i * 3)
    mote.set([rnd(seed, salt + 3, i), life[0] + (life[1] - life[0]) * rnd(seed, salt + 4, i), size[0] + (size[1] - size[0]) * rnd(seed, salt + 5, i) ** 2, rnd(seed, salt + 6, i)], i * 4)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(at, 3))
  g.setAttribute('aMote', new THREE.BufferAttribute(mote, 4))
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4000)
  return g
}

// The strokes of lightning that answer what the view remembers: each break, the big gun's shot and the arrow struck flat with all three strokes; the boss struck with the first alone and weaker, so that a run of small hits leaves the room dark between them. Its strength now, the hit it answers and where on the page that hit was.
export function flashOf(view: BossView): { k: number; at: number; x: number; y: number; big: boolean } {
  const marks: [number, number, number, boolean][] = view.breaks.map((b) => [b.at, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, true])
  if (view.arrow.flatAt !== null) marks.push([view.arrow.flatAt, view.arrow.x, view.arrow.y, true])
  if (view.boss.big?.firedAt != null) marks.push([view.boss.big.firedAt, view.boss.x, view.boss.y, true])
  if (view.boss.hitAt !== null) marks.push([view.boss.hitAt, view.boss.x, view.boss.y, false])
  let k = 0, at = 0, x = PAGE.w / 2, y = PAGE.h / 2, seen = false
  for (const [m, mx, my, big] of marks) {
    const d = view.time - m
    if (d < 0) continue
    for (const [after, dies, strong] of big ? BEYOND.flash.strokes : BEYOND.flash.strokes.slice(0, 1)) {
      const v = d < after ? 0 : strong * (big ? 1 : BEYOND.flash.small) * Math.exp(-(d - after) / dies)
      if (v > k) { k = v; at = m; x = mx; y = my; seen = big }
    }
  }
  return { k: k < 0.02 ? 0 : k, at, x, y, big: seen }
}

export interface Strike { k: number; n: number; x: number; y: number; z: number; half: number; since: number; live: boolean; turn: number; high: number }
export type Lens = ((x: number, y: number, z: number) => [number, number] | null) & { eye: readonly [number, number, number]; focus: number }
export type Spot = readonly [number, number, number]
export interface Seen { lens: Lens; parts: Spot[][] }
const NO_STRIKE: Strike = { k: 0, n: -1, x: PAGE.w / 2, y: PAGE.h / 2, z: 0, half: 0, since: -1, live: false, turn: 0, high: 0 }

// Where a thing of the strikes' list is: its foot on the page and how high its top stands; null for a pillar that no longer stands or a gun a break has passed through.
function thingAt(to: string | readonly [number, number], view: BossView): { x: number; y: number; z: number; half: number } | null {
  if (typeof to !== 'string') return { x: to[0], y: to[1], z: 0, half: 0 }
  if (to.startsWith('gun.')) {
    const c = ARENA.corners[Number(to.slice(4))]!, w = BEYOND.bolt.gunWide
    const box = { x0: c.x - w, y0: c.y - w, x1: c.x + w, y1: c.y + w }
    return view.breaks.some((k) => k.at <= view.time && breaksBox(k, box)) ? null : { x: c.x, y: c.y, z: BEYOND.bolt.gunHigh, half: BEYOND.bolt.gunTop }
  }
  const st = standing(view).find((s) => s.id === to)
  return st ? { x: (st.box.x0 + st.box.x1) / 2, y: (st.box.y0 + st.box.y1) / 2, z: ARENA.pillar.high, half: ARENA.pillar.side / 2 } : null
}

// Whether the far ground is drawn under the page too at a film frame: in the film's first row the lens looks down on the page before the arena stands, and the gap round the page's edge showed the sky as a flat band; it is decided for the whole row, so it comes and goes on a cut only.
export function bedWhole(frame: number | null): boolean {
  const row = frame === null ? null : sceneRow(Math.floor(frame))
  return row !== null && row === sceneRow(CUE.ARRIVAL + 1)
}

// Where the sill lies in the knocked ground so that it stays where the page is: the ground is moved by (x, -y) and turned by -roll at a knock, and this undoes it.
export const sillHeld = (k: { x: number; y: number; roll: number }): { x: number; y: number; roll: number } => ({ x: -k.x * Math.cos(k.roll) - k.y * Math.sin(k.roll), y: -k.x * Math.sin(k.roll) + k.y * Math.cos(k.roll), roll: k.roll })

// Whether the plates of the far ground are left out at a film frame: see `skirt.above`.
export function platesOut(frame: number | null): boolean {
  const row = frame === null ? null : sceneRow(Math.floor(frame))
  return !!row?.a && row.a.el >= BEYOND.skirt.above
}

// The film's low lens at a frame, as the camera's shot table has it for where the arrow and the boss are: a point of the page (px, and how high above it) to its place in the picture, as shares of its width and height from the top left; null behind the lens. Null where the table has no row: the page's own lens from above.
export function lensOf(frame: number, view: BossView): Lens | null {
  const shot = sceneShot(Math.floor(frame), frame, toWorld(view.arrow.x, view.arrow.y, 0), toWorld(view.boss.x, view.boss.y, 0))
  if (!shot) return null
  const p = shot.pose
  const eye = new THREE.Vector3(...p.eye), fwd = new THREE.Vector3(...p.target).sub(eye).normalize()
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(...(p.up ?? [0, 0, 1]))).normalize(), up = new THREE.Vector3().crossVectors(right, fwd)
  const t = Math.tan((p.fov * Math.PI) / 360), v = new THREE.Vector3(), long = eye.distanceTo(new THREE.Vector3(...p.target))
  const nearest = Math.max(BEYOND.bolt.seen.deep[0], long - BEYOND.bolt.seen.deep[1]), farthest = long + BEYOND.bolt.seen.deep[2]
  const on = (x: number, y: number, z: number): [number, number] | null => {
    const w = toWorld(x, y, z)
    const d = v.set(w[0], w[1], w[2]).sub(eye).dot(fwd)
    return d > nearest && d < farthest ? [0.5 + v.dot(right) / (2 * d * t * BEYOND.bolt.seen.wide), 0.5 - v.dot(up) / (2 * d * t)] : null
  }
  return Object.assign(on, { eye: [p.eye[0] + PAGE.w / 2, PAGE.h / 2 - p.eye[1], p.eye[2]] as const, focus: p.focus ?? long })
}

// The bolt's way down to a far place, the top first: straight pieces of unequal length with sharp turns, how bright each piece is, and the forks. Drawn from `bolt.seed` alone, the same for every stroke of one strike and on any order of drawing. Room px: x from the page's middle, y up the page, z above it. `turn` is the way across the picture, `high` where its top is.
export function channelOf(key: number, ex: number, ey: number, ez: number, turn: number, high: number): { main: number[][]; bright: number[]; forks: number[][][]; fine: number[][]; fineBright: number[] } {
  const b = BEYOND.bolt, r = (salt: number, i: number): number => rnd(b.seed, salt, key * 64 + i)
  const tall = high - ez, sx = Math.cos(turn), sy = Math.sin(turn)
  const n = b.pieces[0] + Math.floor(r(920, 0) * (b.pieces[1] - b.pieces[0] + 1))
  const cut: number[] = [0]
  for (let i = 1; i <= n; i++) cut.push(cut[i - 1]! + 0.35 + 1.65 * r(921, i) ** 2)
  const lean = (r(922, 0) * 2 - 1) * b.slant * tall
  const main: number[][] = [], bright: number[] = []
  let side = r(923, 0) < 0.5 ? -1 : 1
  const off: number[] = [0]
  for (let i = 1; i <= n; i++) {
    if (r(924, i) < 0.78) side = -side
    off.push(off[i - 1]! + side * Math.tan(b.bend[0] + (b.bend[1] - b.bend[0]) * r(925, i)) * ((cut[i]! - cut[i - 1]!) / cut[n]!) * tall)
  }
  for (let i = 0; i <= n; i++) {
    const t = cut[i]! / cut[n]!
    const o = off[i]! - off[n]! * t + lean * (1 - t)
    main.push([ex + sx * o, ey + sy * o, high - tall * t])
    if (i < n) bright.push(b.uneven[0] + (b.uneven[1] - b.uneven[0]) * r(926, i))
  }
  const forks: number[][][] = []
  const count = b.forks[0] + Math.floor(r(930, 0) * (b.forks[1] - b.forks[0] + 1))
  for (let f = 0; f < count; f++) {
    const far = f === 0
    const a = far ? b.forkFar[1] + (b.forkFar[2] - b.forkFar[1]) * r(932, f) : b.forkTurn[0] + (b.forkTurn[1] - b.forkTurn[0]) * r(932, f)
    const long = (far ? b.forkFar[0] : b.forkLong[0] + (b.forkLong[1] - b.forkLong[0]) * r(933, f)) * tall
    const free = main.slice(1, n).filter((q) => q[2]! - long > ez + b.forkEnd * tall)
    const from = far || free.length === 0 ? main[1 + Math.floor(r(931, f) * (n - 2) * 0.35)]! : free[Math.floor(r(931, f) * free.length)]!, before = main[main.indexOf(from) - 1]!
    const way = (from[0]! - before[0]!) * sx + (from[1]! - before[1]!) * sy >= 0 ? 1 : -1
    const steps = far ? b.forkSteps * 3 : b.forkSteps
    const fork = [from]
    let across = 0, down = 0
    for (let i = 1; i <= steps; i++) {
      const bend = a + (r(934 + f, i) * 2 - 1) * b.forkSway
      across += (Math.sin(bend) * way * long) / steps
      down += (Math.cos(bend) * long) / steps
      fork.push([from[0]! + sx * across, from[1]! + sy * across, from[2]! - down])
    }
    forks.push(fork)
  }
  const fine: number[][] = [main[0]!], fineBright: number[] = []
  for (let i = 0; i < n; i++) {
    const p = main[i]!, q = main[i + 1]!
    const m = Math.max(1, Math.round(Math.hypot(q[0]! - p[0]!, q[1]! - p[1]!, q[2]! - p[2]!) / (b.kink[0] * tall)))
    for (let j = 1; j <= m; j++) {
      const t = j < m ? (j + (r(940 + i, j) - 0.5) * 0.3) / m : 1
      const o = j < m ? (j % 2 === 0 ? 1 : -1) * (r(941 + i, 0) < 0.5 ? 1 : -1) * (0.35 + 0.65 * r(942 + i, j)) * b.kink[1] * tall : 0
      fine.push([p[0]! + (q[0]! - p[0]!) * t + sx * o, p[1]! + (q[1]! - p[1]!) * t + sy * o, p[2]! + (q[2]! - p[2]!) * t])
      fineBright.push(bright[i]!)
    }
  }
  return { main, bright, forks, fine, fineBright }
}

// Whether a far place stands in the picture for a strike, and then the way across the picture and the height of the bolt's top: see `bolt.seen`.
const FIGHT = import.meta.glob<{ fightPoseAt?: (film: number) => StandPose | null }>('../boss/fight/choreo.ts', { eager: true })

// The fighting figure of round two as he is drawn at a film frame: his parts, each a handful of places (page px and px above the floor) whose outline is that part: the body by the corners of its outline, each arm from where it leaves the body to its glove (eight places round the glove), each leg from where it leaves the body to its shoe. The shape is the parts and not one outline round all of them, so the air between a raised fist and the head is not his. He stands upright in one plane that faces the south of the page. Empty where the fight is not in the build or not on.
export function figureAt(frame: number): Spot[][] {
  let p: StandPose | null = null
  for (const m of Object.values(FIGHT)) p = p ?? m.fightPoseAt?.(frame) ?? null
  if (!p) return []
  const up = { ...p, rise: 1, tip: Math.PI / 2 - STAND.rise }, c = Math.cos(p.lean), s = Math.sin(p.lean), g = BEYOND.bolt.seen.figure[1]
  const on = (ox: number, oy: number): [number, number, number] => {
    const dx = (ox - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - oy) * UNIT * p.stretch
    return [p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c, 0]
  }
  const parts: [number, number, number][][] = [OUTLINE.map((o) => on(o[0], o[1]))]
  p.hands.forEach((h, k) => parts.push([shoulderOf(p, k as 0 | 1), ...Array.from({ length: 8 }, (_, i): [number, number, number] => [h[0] + Math.cos((i * Math.PI) / 4) * g, h[1] + Math.sin((i * Math.PI) / 4) * g, h[2]])]))
  p.feet.forEach((f, k) => parts.push([on(STAND.hips[k]![0], STAND.hips[k]![1]), ...[[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([i, j]): [number, number, number] => [f[0] + i! * STAND.shoe[0], f[1] + j! * STAND.shoe[1], 0])]))
  return parts.map((part) => part.map((v) => { const q = toPage(up, v[0], v[1], v[2]); return [q.x, q.y, q.z] as const }))
}

// The frames of a strike's life in which its bolt is drawn, counted from its first.
const drawnIn = (): number[] => Array.from({ length: BEYOND.bolt.lives }, (_, i) => i).filter((i) => i < BEYOND.bolt.full || i >= BEYOND.bolt.again[0])

// The figure through a strike's life: where he is at each frame its bolt is drawn in.
const figuresAt = (first: number): Spot[] => drawnIn().flatMap((i) => figureAt(first + i).flat())

// The outline round points of a picture, and how far a point is from it (0 inside).
function hullOf(pts: [number, number][]): [number, number][] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 3) return p
  const turn = (o: [number, number], a: [number, number], b: [number, number]): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: [number, number][]): [number, number][] => {
    const out: [number, number][] = []
    for (const q of list) { while (out.length >= 2 && turn(out[out.length - 2]!, out[out.length - 1]!, q) <= 0) out.pop(); out.push(q) }
    return out.slice(0, -1)
  }
  return [...half(p), ...half([...p].reverse())]
}
function offHull(hull: [number, number][], x: number, y: number): number {
  if (hull.length === 0) return Infinity
  let least = Infinity, inside = hull.length >= 3
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i]!, b = hull[(i + 1) % hull.length]!, ex = b[0] - a[0], ey = b[1] - a[1]
    const t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1))
    least = Math.min(least, Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t))
    if (ex * (y - a[1]) - ey * (x - a[0]) < 0) inside = false
  }
  return inside ? 0 : least
}

// How far a place of the picture (shares of its width and height) is from the fighting figure as the lens sees him, in px of a picture `ref` high: 0 on him, Infinity where he is not.
export function offFigure(lens: Lens, parts: readonly Spot[][]): (x: number, y: number) => number {
  const b = BEYOND.bolt, s = b.seen
  const hulls = parts.map((part) => hullOf(part.flatMap((f): [number, number][] => { const q = lens(f[0], f[1], f[2]); return q ? [[q[0] * s.wide * b.ref, q[1] * b.ref]] : [] })))
  return (x, y) => Math.min(Infinity, ...hulls.map((h) => offHull(h, x * s.wide * b.ref, y * b.ref)))
}

export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false, figure: readonly Seen[] = [], lean = 0): { turn: number; high: number } | null {
  const b = BEYOND.bolt, s = b.seen, bar = b.bar
  const p = lens(at.x, at.y, at.z)
  if (!p || p[0] < s.x[0] || p[0] > s.x[1] || p[1] < s.y[0] || p[1] > s.y[1]) return null
  const x0 = bar.x[0] / bar.wide - s.gap, x1 = bar.x[1] / bar.wide + s.gap, low = bar.y / bar.high + s.gap * s.wide
  const want = !near && p[0] > x0 - s.room && p[0] < x1 + s.room ? b.topAt[0] : b.topAt[1]
  const yAt = (z: number): number => { const q = lens(at.x, at.y, z); return q ? q[1] : -1 }
  let lo = at.z, hi: number = b.high
  if (yAt(hi) > want) lo = hi
  else for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (yAt(mid) > want) lo = mid; else hi = mid }
  if (p[1] - Math.max(0, yAt(lo)) < s.rise) return null
  const fx = at.x - PAGE.w / 2, fy = PAGE.h / 2 - at.y
  const turn = Math.atan2(fy - (PAGE.h / 2 - lens.eye[1]), fx - (lens.eye[0] - PAGE.w / 2)) + Math.PI / 2
  let b0 = 2, b1 = -1, top = 2
  if (body) for (let i = 0; i < s.boss[2]; i++) for (const z of [0, s.boss[1] / 2, s.boss[1]]) {
    const turn = (i / s.boss[2]) * Math.PI * 2, q = lens(view.boss.x + Math.cos(turn) * s.boss[0], view.boss.y + Math.sin(turn) * s.boss[0], z)
    if (!q) return null
    b0 = Math.min(b0, q[0])
    b1 = Math.max(b1, q[0])
    top = Math.min(top, q[1])
  }
  const a = lens(view.arrow.x, view.arrow.y, 0)
  let h0 = 2, h1 = -1, hTop = 2
  if (near) for (let i = 0; i < b.near.him[2]; i++) for (const z of [0, b.near.him[1] / 2, b.near.him[1]]) {
    const turn = (i / b.near.him[2]) * Math.PI * 2, q = lens(view.arrow.x + Math.cos(turn) * b.near.him[0], view.arrow.y + Math.sin(turn) * b.near.him[0], z)
    if (!q) continue
    h0 = Math.min(h0, q[0])
    h1 = Math.max(h1, q[0])
    hTop = Math.min(hTop, q[1])
  }
  const offs = figure.map((f) => ({ lens: f.lens, off: offFigure(f.lens, f.parts) }))
  const clear = (x: number, y: number, z: number): boolean => z < 0 || offs.every((o) => { const q = o.lens(x, y, z); return !q || q[1] < 0 || q[1] > 1 || o.off(q[0], q[1]) >= s.figure[0] })
  if (!clear(at.x, at.y, at.z)) return null
  if (at.z < 0 && !offs.every((o) => { const q = o.lens(at.x, at.y, at.z); return !q || o.off(q[0], q[1]) >= s.figure[0] + s.figure[2] })) return null
  const free = (x: number, y: number): boolean => {
    if (x < s.out[0] || x > s.out[1]) return false
    if (!near && y < low && x > x0 && x < x1) return false
    if (x > b0 && x < b1 && y > top) return false
    if (a && Math.abs(x - a[0]) < s.arrow[0] && y > a[1] - s.arrow[1]) return false
    if (x > h0 && x < h1 && y > hTop) return false
    return true
  }
  if (!free(p[0], p[1])) return null
  const path = channelOf(n, fx, fy, at.z, turn + lean, lo)
  for (const line of [path.main, ...path.forks]) for (let i = 0; i < line.length - 1; i++) for (let j = 0; j <= s.fine; j++) {
    const wx = line[i]![0]! + (line[i + 1]![0]! - line[i]![0]!) * (j / s.fine) + PAGE.w / 2, wy = PAGE.h / 2 - (line[i]![1]! + (line[i + 1]![1]! - line[i]![1]!) * (j / s.fine)), wz = line[i]![2]! + (line[i + 1]![2]! - line[i]![2]!) * (j / s.fine)
    const q = lens(wx, wy, wz)
    if (q && q[1] >= 0 && q[1] <= 1 && !free(q[0], q[1])) return null
    if (!clear(wx, wy, wz)) return null
  }
  return { turn, high: lo }
}

// The film frames of the power-up's pulses: see `pool.pulses`.
export const pulses = (): number[] => BEYOND.pool.pulses.map((share) => Math.round(CUE.POWERUP + (CUE.ROUND2 - CUE.POWERUP) * share))

// Every strike in order: those of `bolt.at`, then one beside the arrow at each pulse of the power-up.
export const strikes = (): { frame: number; near: boolean; to: readonly (string | readonly [number, number])[] }[] => [...BEYOND.bolt.at.map((s) => ({ frame: CUE[s.cue] + s.after, near: false, to: s.to })), ...pulses().map((frame) => ({ frame, near: true, to: [] }))]

// The strike of lightning at a film frame: its flash now (1 on its first frame, dying fast; a big one flashes again, weaker), which of the list it is, the thing it strikes (the first of its list that stands, is clear of the arrow and of the boss's body), the seconds since it fell, and whether the bolt itself still lives. None outside the film, and none when nothing of its list passes.
export function boltOf(frame: number | null, view: BossView): Strike {
  if (frame === null) return NO_STRIKE
  const b = BEYOND.bolt, list = strikes()
  let k = 0, n = -1, d = 0
  list.forEach((s, i) => {
    const f = frame - s.frame
    if (f < 0) return
    let v = Math.exp(-f / SCENE.fps / b.dies)
    if (f >= b.again[0]) v = Math.max(v, b.again[1] * Math.exp(-(f - b.again[0]) / SCENE.fps / b.dies))
    const held = s.near === true && f < b.lives
    if (held) v = clamp(1 - (f - b.near.lit[0] + 1) / b.near.lit[1])
    if (v > k || held) { k = v; n = i; d = f }
  })
  if (n < 0 || (k < 0.02 && d >= b.lives)) return NO_STRIKE
  const body = view.boss.form > 0.5 && !((view.boss.gone ?? 0) >= 1)
  const lens = lensOf(frame - d, view)
  const figure = figuresAt(frame - d)
  const lived: Seen[] = !lens || figure.length === 0 ? [] : drawnIn().map((i) => ({ lens: i === 0 ? lens : lensOf(frame - d + i, view), parts: figureAt(frame - d + i) })).filter((f): f is Seen => f.lens !== null && f.parts.length > 0)
  const turn = (n * 7) % b.pool.length
  const blind = lens !== null && n < b.at.length && (b.blind as readonly string[]).includes(b.at[n]!.cue)
  if (lens && list[n]!.near) {
    const aim = b.near.aim[(n - b.at.length) % b.near.aim.length]!
    const seen: [number, { x: number; y: number; z: number; half: number }][] = []
    for (const r of b.near.ring) for (let i = 0; i < b.near.round; i++) {
      const a = (i / b.near.round) * Math.PI * 2, at = { x: view.arrow.x + Math.cos(a) * r, y: view.arrow.y - Math.sin(a) * r, z: 0, half: 0 }
      const p = lens(at.x, at.y, at.z)
      if (p) seen.push([Math.abs(p[0] - aim), at])
    }
    seen.sort((a, c) => a[0] - c[0])
    for (const [, at] of seen) {
      if (body && Math.hypot(at.x - view.boss.x, at.y - view.boss.y) < b.body) continue
      const run = framed(lens, at, view, body, n, true, lived)
      if (run) return { k, n, ...at, since: d / SCENE.fps, live: d < b.lives, turn: run.turn, high: run.high }
    }
  }
  if (lens && !blind) {
    const own = b.at[n], lone = own && 'far' in own ? own.far : null
    const aim = b.aim[n % b.aim.length]!
    const seen: [number, { x: number; y: number; z: number; half: number }][] = []
    for (const r of lone ? [lone.ring] : b.rings) for (let i = 0; i < b.round; i++) {
      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: lone ? lone.under : b.under, half: 0 }
      const p = lens(at.x, at.y, at.z)
      if (p && p[0] >= b.seen.x[0] && p[0] <= b.seen.x[1]) seen.push([Math.abs(p[0] - aim) + (p[0] > b.bar.x[0] / b.bar.wide - b.seen.gap - b.seen.room && p[0] < b.bar.x[1] / b.bar.wide + b.seen.gap + b.seen.room ? 1 : 0), at])
    }
    seen.sort((a, c) => a[0] - c[0])
    for (const [, at] of seen) {
      const run = framed(lens, at, view, body, n, false, lived, lone ? lone.lean : 0)
      if (run) return { k, n, ...at, since: d / SCENE.fps, live: d < b.lives, turn: run.turn, high: run.high }
    }
  }
  for (const to of [...list[n]!.to, ...b.pool.slice(turn), ...b.pool.slice(0, turn)]) {
    const at = thingAt(to as string | readonly [number, number], view)
    if (!at) continue
    if (Math.min(Math.hypot(at.x - view.arrow.x, at.y - view.arrow.y), Math.hypot(at.x + ARENA.leanX * at.z - view.arrow.x, at.y - ARENA.lean * at.z - view.arrow.y)) < b.clear) continue
    if (figure.some((f) => Math.hypot(at.x - f[0], at.y - f[1]) < b.clear)) continue
    if (body && Math.hypot(at.x - view.boss.x, at.y - view.boss.y) < b.body) continue
    return { k, n, ...at, since: d / SCENE.fps, live: !lens && d < b.lives, turn: 0, high: 0 }
  }
  return NO_STRIKE
}

function flareStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: BEYOND.land.flare }, uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 } },
    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColour; uniform float uSoft;
      void main() {
        float r = length((gl_PointCoord - 0.5) * 2.0 * vec2(1.0, uSoft > 0.0 ? ${BEYOND.bolt.landed[3].toFixed(2)} : 1.0));
        float hot = uSoft > 0.0 ? exp(-r * r * uSoft) * (1.0 - smoothstep(0.6, 1.0, r)) : exp(-r * r * 26.0) + 0.12 * exp(-r * 4.0) * (1.0 - smoothstep(0.5, 1.0, r));
        gl_FragColor = vec4(uColour * uK * hot, 1.0);
      }`
  })
}

interface BoltStuff { colour: THREE.ShaderMaterial; mark: THREE.ShaderMaterial; deep: THREE.ShaderMaterial }
function boltStuff(): BoltStuff {
  const b = BEYOND.bolt
  const uniforms = { uView: { value: new THREE.Vector2(1, 1) }, uPx: { value: 1 }, uK: { value: 0 }, uCore: { value: 1 }, uGlow: { value: b.glow }, uColour: { value: v3(b.colour) }, uHalo: { value: v3(b.halo) }, uLean: { value: 0 }, uSpan: { value: new THREE.Vector2(0, 1) }, uHard: { value: new THREE.Vector2(0, 1) }, uWide: { value: b.wide }, uSharp: { value: new THREE.Vector2(b.sharp[0], 1) }, uEnds: { value: new THREE.Vector2(1, 0) } }
  const vertexShader = /* glsl */ `
      attribute vec3 aOther; attribute vec4 aSide; uniform vec2 uView; uniform float uPx; uniform float uLean; uniform vec2 uSpan; uniform vec2 uSharp; uniform vec2 uEnds; varying float vU; varying float vT; varying float vW; varying float vDeep;
      void main() {
        vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec4 b = projectionMatrix * modelViewMatrix * vec4(aOther, 1.0);
        a.x += uLean * clamp((position.z - uSpan.x) / (uSpan.y - uSpan.x), 0.0, 1.0) * a.w;
        b.x += uLean * clamp((aOther.z - uSpan.x) / (uSpan.y - uSpan.x), 0.0, 1.0) * b.w;
        vec2 along = (b.xy / max(b.w, 0.001) - a.xy / max(a.w, 0.001)) * uView * aSide.z;
        vec2 across = normalize(vec2(-along.y, along.x) + vec2(0.00001));
        vU = aSide.x; vT = aSide.w * (uEnds.y > uEnds.x ? smoothstep(uEnds.x, uEnds.y, position.z) : 1.0); vW = aSide.y;
        vDeep = 0.5 + 0.5 * (projectionMatrix[3][2] - projectionMatrix[2][2] * uSharp.y) / uSharp.y;
        a.xy += across * aSide.x * aSide.y * uPx / uView * 2.0 * a.w;
        gl_Position = a;
      }`
  const drawn = /* glsl */ `
      uniform float uK; uniform float uCore; uniform float uGlow; uniform vec3 uColour; uniform vec3 uHalo; uniform vec2 uHard; uniform float uWide; varying float vU; varying float vT; varying float vW;
      void main() {
        float thick = uHard.y * vW / uWide;
        float core = mix(exp(-vU * vU * uCore), 1.0 - smoothstep(thick - 0.5, thick + 0.5, abs(vU) * vW), uHard.x);
        gl_FragColor = vec4((uColour * core + uHalo * uGlow * exp(-vU * vU * 5.0) * (1.0 - vU * vU)) * uK * vT, 1.0);
      }`
  const marked = (deep: boolean): string => /* glsl */ `
      uniform vec2 uHard; uniform float uWide; uniform vec2 uSharp; varying float vU; varying float vW; varying float vDeep;
      void main() {
        if (abs(vU) * vW > uHard.y * vW / uWide + uSharp.x) discard;
        ${deep ? 'gl_FragDepth = vDeep;' : ''}
        gl_FragColor = vec4(0.0);
      }`
  const base = { transparent: true, toneMapped: false, fog: false, side: THREE.DoubleSide, uniforms, vertexShader }
  const unseen = { ...base, colorWrite: false, depthTest: true, stencilWrite: true, stencilRef: b.sharp[2], stencilWriteMask: b.sharp[2], stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp }
  return {
    colour: new THREE.ShaderMaterial({ ...base, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fragmentShader: drawn }),
    mark: new THREE.ShaderMaterial({ ...unseen, depthWrite: false, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, fragmentShader: marked(false) }),
    deep: new THREE.ShaderMaterial({ ...unseen, depthWrite: true, depthFunc: THREE.AlwaysDepth, stencilFunc: THREE.EqualStencilFunc, stencilFuncMask: b.sharp[2], stencilZPass: THREE.ZeroStencilOp, fragmentShader: marked(true) })
  }
}

function shaftStuff(tex: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTex: { value: tex }, uToClip: { value: new THREE.Matrix4() }, uClear: { value: new THREE.Vector3() }, uBase: { value: new THREE.Vector2() }, uFoot: { value: new THREE.Vector2() }, uArrow: { value: new THREE.Vector2() }, uEye: { value: new THREE.Vector3() }, uK: { value: 0 }, uTime: { value: 0 }, uColour: { value: new THREE.Vector3() }, uCap: { value: new THREE.Vector4() }, uCapTurn: { value: new THREE.Vector2(1, 0) }, uCapTop: { value: 0 }, uFace: { value: new THREE.Vector2(1, 1) } },
    vertexShader: /* glsl */ `
      attribute vec3 aOther; attribute vec4 aSide; uniform vec3 uEye; varying float vU; varying float vT; varying vec3 vAt;
      void main() {
        vec3 n = normalize(cross((aOther - position) * aSide.z, uEye - position));
        vU = aSide.x; vT = aSide.w;
        vAt = position + n * aSide.x * aSide.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(vAt, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform float uK; uniform float uTime; uniform vec3 uColour; uniform vec3 uEye; uniform vec4 uCap; uniform vec2 uCapTurn; uniform float uCapTop; uniform vec2 uFace; uniform mat4 uToClip; uniform vec3 uClear; uniform vec2 uBase; uniform vec2 uFoot; uniform vec2 uArrow; varying float vU; varying float vT; varying vec3 vAt;
      void main() {
        vec3 sight = vAt - uEye;
        float down = (uClear.x - uEye.z) / (abs(sight.z) > 0.0001 ? sight.z : -0.0001);
        vec3 floorAt = uEye + sight * down;
        vec2 rb = floorAt.xy - uBase;
        vec2 rt = vec2(rb.x * uCapTurn.x + rb.y * uCapTurn.y, rb.y * uCapTurn.x - rb.x * uCapTurn.y);
        float edge = length(vec2(max(abs(rt.x) - (uCap.z - uCap.w), 0.0), rt.y)) - uCap.w;
        float away = min(edge - uClear.y, length(floorAt.xy - uArrow) - uClear.z);
        float foot = down > 0.0 ? 1.0 - smoothstep(uFoot.x, uFoot.x + uFoot.y, edge) : 0.0;
        vec4 clip = uToClip * vec4(floorAt, 1.0);
        gl_FragDepth = down > 0.0 && away < 0.0 && clip.w > 0.0 ? clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0) : 0.0;
        float reach = (uCapTop - uEye.z) / (abs(sight.z) > 0.0001 ? sight.z : -0.0001);
        vec2 hit = uEye.xy + sight.xy * reach - uCap.xy;
        vec2 on = vec2(hit.x * uCapTurn.x + hit.y * uCapTurn.y, hit.y * uCapTurn.x - hit.x * uCapTurn.y);
        float off = length(vec2(max(abs(on.x) - (uCap.z - uCap.w), 0.0), on.y)) - uCap.w;
        float face = reach > 0.0 ? 1.0 - smoothstep(-uFace.y, 0.0, off) : 0.0;
        float across = 1.0 - smoothstep(0.0, 1.0, abs(vU));
        float ray = texture2D(uTex, vec2(vU * 0.22 + 0.5, 0.31 + uTime * 0.003)).g;
        float dust = texture2D(uTex, vec2(vU * 0.6 + uTime * 0.004, vT * 2.2 - uTime * 0.012)).r;
        float a = across * across * (0.35 + 1.1 * ray * ray) * (0.6 + 0.8 * dust) * smoothstep(0.0, 0.3, vT) * (1.0 - smoothstep(0.8, 1.0, vT)) * (1.0 - foot);
        gl_FragColor = vec4(uColour * uK * a * mix(1.0, uFace.x, face), 1.0);
      }`
  })
}

// How much ash and how many embers the fight has earned, 0 to 1: none until the boss has formed, then more as the bar falls.
export function stormOf(view: BossView): { amount: number } {
  const lost = clamp(1 - view.boss.health / HEALTH)
  return { amount: smooth(view.boss.form) * (0.2 + 0.8 * lost) }
}

export function makeBeyond(seed: number): Beyond {
  const object = new THREE.Group()
  object.name = 'beyond'
  const tex = noisePicture(seed)

  const skyMat = skyStuff(tex)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(BEYOND.dome, 32, 20).rotateX(Math.PI / 2), skyMat)
  sky.frustumCulled = false
  sky.renderOrder = sky.userData.order = -50
  sky.matrixAutoUpdate = false
  const eye = new THREE.Vector3(), size = new THREE.Vector2()

  const s = BEYOND.skirt
  const plateMat = studio(new THREE.MeshStandardMaterial({ color: new THREE.Color(...s.colour), roughness: 0.82, metalness: 0 }))
  const plateLit = { uLit: { value: v3(s.lit) }, uLitK: { value: 0 }, uHaze: { value: v3(BEYOND.field.haze) }, uHazeK: { value: 0 }, uHigh: { value: new THREE.Vector2(1, 1) }, uTop: { value: new THREE.Vector4(BEYOND.field.top[0], BEYOND.field.top[1], BEYOND.field.side[0], BEYOND.field.side[1]) }, uSkyLit: { value: v3(s.sky) }, uLeast: { value: v3(s.least) }, uFoot: { value: new THREE.Vector3(s.foot[0], s.foot[1], 0) } }
  const studioCompile = plateMat.onBeforeCompile
  plateMat.onBeforeCompile = (shader, renderer): void => {
    studioCompile.call(plateMat, shader, renderer)
    Object.assign(shader.uniforms, plateLit)
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 uLit; uniform float uLitK; uniform vec3 uHaze; uniform float uHazeK; uniform vec2 uHigh; uniform vec4 uTop; uniform vec3 uSkyLit; uniform vec3 uLeast; uniform vec3 uFoot;\nvoid main() {\n  if (uFoot.z > 0.0 && smoothstep(uFoot.x, uFoot.y, gl_FragCoord.y / uHigh.y) < fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453)) discard;')
      .replace('#include <dithering_fragment>', 'float upward = inverseTransformDirection(normal, viewMatrix).z;\n  gl_FragColor.rgb += uLit * uLitK * (0.5 - 0.5 * upward) + (uSkyLit * max(upward, 0.0) + uLeast) * uHazeK;\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, uHazeK * smoothstep(uTop.x, uTop.y, gl_FragCoord.y / uHigh.y) * smoothstep(uTop.z, uTop.w, min(gl_FragCoord.x / uHigh.x, 1.0 - gl_FragCoord.x / uHigh.x)));\n  #include <dithering_fragment>')
  }
  plateMat.customProgramCacheKey = (): string => 'beyond-plates'
  const plates = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), plateMat, s.plates)
  const round = 2 * (PAGE.w + PAGE.h)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), tilt = new THREE.Quaternion(), e = new THREE.Euler(), tint = new THREE.Color()
  for (let i = 0; i < s.plates; i++) {
    const along = ((i + rnd(seed, 811, i)) / s.plates) * round
    const far = rnd(seed, 812, i) ** 1.6
    const o = s.from + s.out * far
    let x: number, y: number, nx: number, ny: number
    if (along < PAGE.w) { x = along - PAGE.w / 2; y = PAGE.h / 2; nx = 0; ny = 1 } else if (along < PAGE.w + PAGE.h) { x = PAGE.w / 2; y = PAGE.h / 2 - (along - PAGE.w); nx = 1; ny = 0 } else if (along < 2 * PAGE.w + PAGE.h) { x = PAGE.w / 2 - (along - PAGE.w - PAGE.h); y = -PAGE.h / 2; nx = 0; ny = -1 } else { x = -PAGE.w / 2; y = -PAGE.h / 2 + (along - 2 * PAGE.w - PAGE.h); nx = -1; ny = 0 }
    const less = 1 - (1 - s.small) * far
    const wide = (s.wide[0]! + (s.wide[1]! - s.wide[0]!) * rnd(seed, 813, i)) * less, deep = (s.deep[0]! + (s.deep[1]! - s.deep[0]!) * rnd(seed, 814, i)) * less
    const up = rnd(seed, 819, i) < s.heaved * (1 - far)
    const lean = up ? 0.2 + 0.9 * rnd(seed, 815, i) : 0.06 + 0.75 * far * (0.6 + 0.8 * rnd(seed, 815, i))
    e.set(0, 0, Math.atan2(ny, nx) - Math.PI / 2 + (rnd(seed, 816, i) - 0.5) * 2 * s.turn)
    q.setFromEuler(e)
    tilt.setFromAxisAngle(new THREE.Vector3(-ny, nx, 0), -lean)
    q.premultiply(tilt)
    e.set((rnd(seed, 817, i) - 0.5) * (0.5 * far + (up ? 0.9 : 0.25)), (rnd(seed, 821, i) - 0.5) * (up ? 0.7 : 0.2), 0)
    q.multiply(new THREE.Quaternion().setFromEuler(e))
    m4.compose(new THREE.Vector3(x + nx * o, y + ny * o, up ? s.up * (0.1 + 0.9 * rnd(seed, 820, i) ** 1.7) * (1 - 0.5 * far) - 20 : -s.thick / 2 - s.sunk * far ** 1.4 - 3), q, new THREE.Vector3(wide, deep, s.thick))
    plates.setMatrixAt(i, m4)
    plates.setColorAt(i, tint.setScalar(0.72 + 0.28 * rnd(seed, 818, i) - 0.3 * far))
  }
  plates.instanceMatrix.needsUpdate = true
  if (plates.instanceColor) plates.instanceColor.needsUpdate = true
  plates.frustumCulled = false
  plates.castShadow = false
  plates.receiveShadow = true

  const lamp = new THREE.DirectionalLight(new THREE.Color(...BEYOND.pool.colour), 0)
  lamp.visible = false
  lamp.castShadow = false
  object.add(lamp, lamp.target)
  const rim = new THREE.DirectionalLight(new THREE.Color(...ROOM.rim.colour), 0)
  rim.visible = false
  rim.castShadow = false
  object.add(rim, rim.target)

  const ring = new THREE.Shape([new THREE.Vector2(-s.bedOut, -s.bedOut), new THREE.Vector2(s.bedOut, -s.bedOut), new THREE.Vector2(s.bedOut, s.bedOut), new THREE.Vector2(-s.bedOut, s.bedOut)])
  const inner = PAGE.w / 2 + 40, innerY = PAGE.h / 2 + 40
  ring.holes.push(new THREE.Path([new THREE.Vector2(-inner, -innerY), new THREE.Vector2(-inner, innerY), new THREE.Vector2(inner, innerY), new THREE.Vector2(inner, -innerY)]))
  const bedMat = bedStuff(tex)
  const bed = new THREE.Mesh(new THREE.ShapeGeometry(ring), bedMat)
  bed.position.z = s.bed
  bed.frustumCulled = false
  const plugMat = bedStuff(tex, bedMat, [inner, innerY])
  const plug = new THREE.Mesh(new THREE.PlaneGeometry(inner * 2, innerY * 2), plugMat)
  plug.position.z = s.bed
  plug.frustumCulled = false
  plug.visible = false
  const sillGeo = new THREE.PlaneGeometry(PAGE.w + BEYOND.sill.side * 2, BEYOND.sill.down + BEYOND.sill.over).translate(0, -PAGE.h / 2 + BEYOND.sill.over - (BEYOND.sill.down + BEYOND.sill.over) / 2, BEYOND.sill.lift)
  for (let i = 0; i < sillGeo.attributes.uv!.count; i++) sillGeo.attributes.uv!.setXY(i, sillGeo.attributes.position!.getX(i), sillGeo.attributes.position!.getY(i))
  const sill = new THREE.Mesh(sillGeo, materials().ceramic)
  sill.receiveShadow = true
  sill.frustumCulled = false
  sill.visible = false

  const veilMat = veilStuff(tex)
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(PAGE.w * 1.3, PAGE.h * 1.3), veilMat)
  veil.position.z = BEYOND.veil.high
  veil.renderOrder = veil.userData.order = BEYOND.veil.order
  veil.frustumCulled = false
  const veilOverMat = veilStuff(tex, veilMat)
  const veilOver = new THREE.Mesh(veil.geometry, veilOverMat)
  veilOver.position.z = BEYOND.veil.high
  veilOver.renderOrder = veilOver.userData.order = BEYOND.veil.order
  veilOver.frustumCulled = false
  veilOver.onBeforeRender = (_renderer, _scene, camera): void => { veilMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse) }

  const most = 12
  const shadowAt = new Float32Array(most * 6 * 3), shadowDark = new Float32Array(most * 6)
  const shadowGeo = new THREE.BufferGeometry()
  shadowGeo.setAttribute('position', new THREE.BufferAttribute(shadowAt, 3))
  shadowGeo.setAttribute('aDark', new THREE.BufferAttribute(shadowDark, 1))
  const shadowMat = shadowStuff()
  const shadows = new THREE.Mesh(shadowGeo, shadowMat)
  shadows.frustumCulled = false
  shadows.renderOrder = shadows.userData.order = BEYOND.veil.order - 1

  const emberMat = clearOfBar(moteStuff(true))
  emberMat.uniforms.uColour!.value.set(...BEYOND.ember.colour)
  emberMat.uniforms.uHigh!.value = BEYOND.ember.rise
  const ashMat = clearOfBar(moteStuff(false))
  ashMat.uniforms.uColour!.value.set(...BEYOND.ash.colour)
  ashMat.uniforms.uHigh!.value = BEYOND.ash.fall
  const embers = new THREE.Points(motes(seed, 830, BEYOND.ember.count, BEYOND.ember.size, BEYOND.ember.life, true), emberMat)
  const ash = new THREE.Points(motes(seed, 850, BEYOND.ash.count, BEYOND.ash.size, BEYOND.ash.life, false), ashMat)
  embers.frustumCulled = ash.frustumCulled = false
  embers.renderOrder = embers.userData.order = 30
  ash.renderOrder = ash.userData.order = 29

  const segs = Math.max(BEYOND.bolt.most, BEYOND.bolt.floor.count * BEYOND.bolt.floor.steps + 1)
  const ribbon = (most: number): { geo: THREE.BufferGeometry; put(i: number, a: readonly number[], b: readonly number[], wa: number, wb: number, ta: number, tb: number): void } => {
    const at = new Float32Array(most * 12), other = new Float32Array(most * 12), side = new Float32Array(most * 16), index: number[] = []
    for (let i = 0; i < most; i++) index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(at, 3))
    geo.setAttribute('aOther', new THREE.BufferAttribute(other, 3))
    geo.setAttribute('aSide', new THREE.BufferAttribute(side, 4))
    geo.setIndex(index)
    return {
      geo,
      put(i, a, b, wa, wb, ta, tb): void {
        for (let j = 0; j < 4; j++) {
          const first = j < 2
          at.set(first ? a : b, i * 12 + j * 3)
          other.set(first ? b : a, i * 12 + j * 3)
          side.set([j % 2 === 0 ? -1 : 1, first ? wa : wb, first ? 1 : -1, first ? ta : tb], i * 16 + j * 4)
        }
        geo.attributes.position!.needsUpdate = geo.attributes.aOther!.needsUpdate = geo.attributes.aSide!.needsUpdate = true
      }
    }
  }
  const boltLine = ribbon(segs), coneLine = ribbon(1)
  const boltStuffs = boltStuff(), boltMat = boltStuffs.colour, coneMat = shaftStuff(tex)
  coneMat.uniforms.uColour!.value.set(...BEYOND.cone.colour)
  const bolt = new THREE.Mesh(boltLine.geo, boltMat), cone = new THREE.Mesh(coneLine.geo, coneMat)
  const boltMark = new THREE.Mesh(boltLine.geo, boltStuffs.mark), boltDeep = new THREE.Mesh(boltLine.geo, boltStuffs.deep)
  bolt.frustumCulled = cone.frustumCulled = boltMark.frustumCulled = boltDeep.frustumCulled = false
  boltMark.renderOrder = boltMark.userData.order = BEYOND.bolt.sharp[1]
  boltDeep.renderOrder = boltDeep.userData.order = BEYOND.bolt.sharp[1] + 0.5
  bolt.renderOrder = bolt.userData.order = BEYOND.bolt.behind[2]
  cone.renderOrder = cone.userData.order = 31
  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false
  const flareMat = flareStuff()
  const flareGeo = new THREE.BufferGeometry()
  flareGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3))
  const flare = new THREE.Points(flareGeo, flareMat)
  flare.frustumCulled = false
  flare.renderOrder = flare.userData.order = BEYOND.bolt.behind[3]
  flare.visible = false
  const answerMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) } },
    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColour; uniform float uWide; uniform float uPx;
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        float px = 2.0 / (uWide * uPx);
        float e = length(vec2(p.x, p.y * ${BEYOND.bolt.struck[0].toFixed(1)}));
        float core = 1.0 - smoothstep(${BEYOND.bolt.struck[1].toFixed(2)}, ${BEYOND.bolt.struck[1].toFixed(2)} + px * 2.0, e);
        float ring = smoothstep(${BEYOND.bolt.struck[2].toFixed(2)} - px * 3.0, ${BEYOND.bolt.struck[2].toFixed(2)}, e) * (1.0 - smoothstep(${BEYOND.bolt.struck[2].toFixed(2)} + px * 3.0, ${BEYOND.bolt.struck[2].toFixed(2)} + px * 6.0, e));
        float r = length(p), a = atan(-p.y, p.x) / 3.14159265;
        float fan = a * ${BEYOND.bolt.struck[3].toFixed(1)}, own = fract(sin(floor(fan) * 12.9898) * 43758.5453), off = fract(sin(floor(fan) * 78.233) * 43758.5453);
        float reach = 0.3 + 0.65 * own, thin = ${BEYOND.bolt.struck[4].toFixed(2)} * max(1.0 - r / reach, 0.0);
        float ray = (1.0 - smoothstep(thin, thin + 0.02, abs(fract(fan) - 0.5 - (off - 0.5) * 2.0 * ${BEYOND.bolt.struck[6].toFixed(2)}))) * step(${BEYOND.bolt.struck[5].toFixed(2)}, fract(own * 7.31 + off)) * step(0.06, a) * step(a, 0.94) * step(r, reach) * step(${BEYOND.bolt.struck[1].toFixed(2)}, e);
        gl_FragColor = vec4(uColour * uK * (core + 0.45 * ring + 0.7 * ray), 1.0);
      }`
  })
  const answer = new THREE.Points(flareGeo, answerMat)
  answer.frustumCulled = false
  answer.renderOrder = answer.userData.order = 33
  answer.visible = false
  const splashMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uColour: { value: v3(BEYOND.bolt.colour) } },
    vertexShader: /* glsl */ `varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uK; uniform vec3 uColour; varying vec2 vAt; void main() { float r = length(vAt); gl_FragColor = vec4(uColour * uK * (exp(-r * r * 4.5) + 2.0 * exp(-r * r * 90.0)) * (1.0 - smoothstep(0.7, 1.0, r)), 1.0); }`
  })
  const splash = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), splashMat)
  splash.frustumCulled = false
  splash.renderOrder = splash.userData.order = 32
  splash.visible = false
  const litMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending })
  const lit = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), litMat)
  lit.renderOrder = lit.userData.order = 32
  lit.visible = false
  const px = (renderer: THREE.WebGLRenderer): number => {
    const target = renderer.getRenderTarget()
    if (target) size.set(target.width, target.height)
    else renderer.getDrawingBufferSize(size)
    return size.y / BEYOND.bolt.ref
  }
  flare.onBeforeRender = (renderer): void => { flareMat.uniforms.uPx!.value = px(renderer) }
  answer.onBeforeRender = (renderer): void => { answerMat.uniforms.uPx!.value = px(renderer) }
  // The dab at the far stroke's foot and the glow in the smoke on its second flash: one point each, its shape given in px of its own square.
  const dabStuff = (shape: string): THREE.ShaderMaterial => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) }, uShape: { value: new THREE.Vector2(1, 1) } },
    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColour; uniform vec2 uShape;
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        p.y = -p.y;
        ${shape}
        gl_FragColor = vec4(uColour * uK * lit, 1.0);
      }`
  })
  const dabMat = dabStuff('float turnAt = atan(p.y, p.x), lit = 1.0 - smoothstep(0.3, 1.0, length(p / uShape) / (0.62 + 0.2 * sin(2.0 * turnAt + 0.7) + 0.16 * sin(3.0 * turnAt + 2.1) + 0.1 * sin(5.0 * turnAt + 4.0)));')
  const glowMat = dabStuff('float r = length(p), lit = exp(-p.x * p.x / (uShape.x * uShape.x) - 2.4 * p.y * p.y) * (1.0 - smoothstep(0.6, 1.0, r));')
  const footDab = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), dabMat)
  const smokeGlow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), glowMat)
  for (const m of [footDab, smokeGlow]) {
    m.frustumCulled = false
    m.renderOrder = m.userData.order = BEYOND.bolt.behind[1]
    m.visible = false
    m.onBeforeRender = (renderer): void => { m.material.uniforms.uPx!.value = px(renderer) }
  }
  // The far stroke's light on what stands before it. It is found in the picture's own depth: while it is shown, and only then, the scene is drawn once more into a picture of its own for its depth and its colours.
  const edgeTarget = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: true })
  edgeTarget.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type)
  edgeTarget.depthTexture.format = THREE.DepthStencilFormat
  edgeTarget.depthTexture.minFilter = edgeTarget.depthTexture.magFilter = THREE.NearestFilter
  const edgeNone = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: true })
  edgeNone.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type)
  edgeNone.depthTexture.format = THREE.DepthStencilFormat
  edgeNone.depthTexture.minFilter = edgeNone.depthTexture.magFilter = THREE.NearestFilter
  const noneMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })
  const edgeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { tDepth: { value: edgeTarget.depthTexture }, tSeen: { value: edgeTarget.texture }, tNone: { value: edgeNone.depthTexture }, uNone: { value: 0 }, uPixel: { value: new THREE.Vector2(1, 1) }, uUnproj: { value: new THREE.Matrix4() }, uAt: { value: new THREE.Vector3() }, uAtUv: { value: new THREE.Vector2() }, uMid: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() }, uLight: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3(0, 0, 1) },
      uEdge: { value: new THREE.Vector3() }, uWithin: { value: new THREE.Vector2() }, uWideE: { value: 1 }, uBand: { value: 1 }, uShape: { value: new THREE.Vector2() }, uFace: { value: new THREE.Vector2() }, uLift: { value: new THREE.Vector4() }, uSpare: { value: new THREE.Vector2() }, uSkirt: { value: new THREE.Vector4() }, uSwing: { value: new THREE.Vector2() }, uTall: { value: new THREE.Vector4() }, uPale: { value: new THREE.Vector2() }, uWarm: { value: new THREE.Vector4() }, uColour: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDepth; uniform sampler2D tSeen; uniform vec2 uPixel; uniform mat4 uUnproj; uniform vec3 uAt; uniform vec2 uAtUv; uniform vec3 uMid; uniform vec3 uEye; uniform vec3 uLight; uniform vec3 uUp;
      uniform vec3 uEdge; uniform vec2 uWithin; uniform float uWideE; uniform float uBand; uniform vec2 uShape; uniform vec2 uFace; uniform vec4 uLift; uniform vec2 uSpare; uniform vec4 uSkirt; uniform vec2 uSwing; uniform vec4 uTall; uniform vec2 uPale; uniform vec4 uWarm; uniform vec3 uColour;
      uniform sampler2D tNone; uniform float uNone;
      varying vec2 vUv;
      vec3 placeOf(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 w = uUnproj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return w.xyz / w.w; }
      float lightAt(vec2 uv) {
        float d0 = texture2D(tDepth, uv).x;
        if (d0 >= 1.0) return 0.0;
        if (uNone > 0.0) {
          float qn = 1.0 - texture2D(tNone, uv).x;
          if (qn > 0.0 && abs(qn - (1.0 - d0)) <= uNone * (1.0 - d0)) return 0.0;
        }
        vec2 dir = normalize((uAtUv - uv) / uPixel) * uPixel;
        vec3 at = placeOf(uv);
        float nearK = clamp(uShape.y / length(at - uEye), 0.2, 1.0);
        float wide = uWideE * nearK;
        float q0 = 1.0 - d0, hit = 0.0;
        for (int i = 1; i <= 40; i++) {
          if (float(i) > wide + 0.5) break;
          float qf = 1.0 - texture2D(tDepth, uv + dir * float(i)).x, qb = 1.0 - texture2D(tDepth, uv - dir * float(i)).x;
          hit = max(hit, step(uEdge.z, (min(2.0 * q0 - qb, q0) - qf) / q0) * pow(max(0.0, 1.0 - (float(i) - 1.0) / wide), uBand));
        }
        float far = max(0.0, 1.0 - length(at - uAt) / uEdge.y);
        float inside = 1.0 - smoothstep(uWithin.x, uWithin.y, length(at - uMid));
        vec2 ox = vec2(uPixel.x * 2.0, 0.0), oy = vec2(0.0, uPixel.y * 2.0);
        vec3 r = placeOf(uv + ox) - at, l = at - placeOf(uv - ox), u = placeOf(uv + oy) - at, d = at - placeOf(uv - oy);
        vec3 n = normalize(cross(dot(r, r) < dot(l, l) ? r : l, dot(u, u) < dot(d, d) ? u : d));
        if (dot(n, uEye - at) < 0.0) n = -n;
        float facing = smoothstep(uFace.x, uFace.y, dot(n, normalize(uLight - at)));
        vec3 seen = texture2D(tSeen, uv).rgb;
        float lum = dot(seen, vec3(0.3, 0.6, 0.1));
        float warm = 1.0 - smoothstep(uWarm.x, uWarm.y, seen.r) * (1.0 - smoothstep(uWarm.z, uWarm.w, seen.b / max(seen.r, 0.001)));
        float tall = smoothstep(uTall.x, uTall.y, dot(at - uMid, uUp));
        vec3 view = normalize(at - uEye), toL = uLight - at, across = normalize(cross(view, uUp));
        float turned = dot(n, normalize(mix(normalize(toL), across * clamp(dot(toL, across) / (uSwing.y * length(toL)), -1.0, 1.0), uSwing.x)));
        float rim = uEdge.x * hit * pow(far, uSkirt.y) * facing * (uShape.x + (1.0 - uShape.x) * clamp(lum * 6.0, 0.0, 1.0)) * mix(uTall.w, 1.0, tall);
        float face = uLift.x * smoothstep(uLift.y, uLift.z, turned) * pow(nearK, uLift.w) * (0.5 + 0.5 * far) * (1.0 - smoothstep(uSpare.x, uSpare.y, lum)) * mix(uTall.z, 1.0, tall);
        return (rim + face) * inside * warm;
      }
      void main() {
        vec3 w = vec3(0.3, 0.6, 0.1);
        float own = lightAt(vUv), cl = dot(uColour, w), near8 = 0.0, near16 = 0.0;
        for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
          float reach = max(abs(float(i)), abs(float(j)));
          if (reach < 0.5) continue;
          vec2 q = vUv + vec2(float(i), float(j)) * uPixel;
          float base = max(0.0, dot(texture2D(tSeen, q).rgb, w)), rise = sqrt(base + lightAt(q) * cl) - sqrt(base);
          if (reach < 1.5) near8 += rise; else near16 += rise;
        }
        float t = max(near8 * 0.125 * uSkirt.x, near16 * 0.0625 * uSkirt.z);
        float seenHere = max(0.0, dot(texture2D(tSeen, vUv).rgb, w));
        float need = (2.0 * t * sqrt(seenHere) + t * t) / cl * (1.0 + uSkirt.w * seenHere);
        gl_FragColor = vec4(uColour * max(own, need) * (1.0 - smoothstep(uPale.x, uPale.y, seenHere)), 1.0);
      }`
  })
  const edge = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), edgeMat)
  edge.frustumCulled = false
  edge.renderOrder = edge.userData.order = BEYOND.bolt.behind[1]
  edge.visible = false
  const edgeAt = new THREE.Vector3(), edgeLamp = new THREE.Vector3(), edgeSeen = new THREE.Vector3(), edgeNow = { wide: 0, none: [] as readonly string[], same: 0, layer: 0 }
  let peeking = false
  edge.onBeforeRender = (renderer, scene, camera): void => {
    if (peeking) return
    const was = renderer.getRenderTarget(), u = edgeMat.uniforms
    u.uWideE!.value = edgeNow.wide * px(renderer)
    if (edgeTarget.width !== size.x || edgeTarget.height !== size.y) edgeTarget.setSize(size.x, size.y)
    const keep = { auto: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, info: { ...renderer.info.render } }
    peeking = true
    edge.visible = false
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = false
    renderer.setRenderTarget(edgeTarget)
    renderer.clear(true, true, true)
    renderer.render(scene, camera)
    u.uNone!.value = 0
    if (edgeNow.none.length > 0 && scene instanceof THREE.Scene) {
      const marked: THREE.Object3D[] = []
      scene.traverse((o) => { if (edgeNow.none.includes(o.name.split('.')[0]!)) o.traverse((c) => { if (!c.layers.isEnabled(edgeNow.layer)) { c.layers.enable(edgeNow.layer); marked.push(c) } }) })
      if (marked.length > 0) {
        const layers = camera.layers.mask, over = scene.overrideMaterial, back = scene.background
        if (edgeNone.width !== size.x || edgeNone.height !== size.y) edgeNone.setSize(size.x, size.y)
        camera.layers.set(edgeNow.layer)
        scene.overrideMaterial = noneMat
        scene.background = null
        renderer.setRenderTarget(edgeNone)
        renderer.clear(true, true, true)
        renderer.render(scene, camera)
        camera.layers.mask = layers
        scene.overrideMaterial = over
        scene.background = back
        for (const c of marked) c.layers.disable(edgeNow.layer)
        u.uNone!.value = edgeNow.same
      }
    }
    renderer.setRenderTarget(was)
    renderer.shadowMap.autoUpdate = keep.auto
    renderer.shadowMap.needsUpdate = keep.need
    Object.assign(renderer.info.render, keep.info)
    edge.visible = true
    peeking = false
    u.uPixel!.value.set(1 / size.x, 1 / size.y)
    u.uUnproj!.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    object.localToWorld(u.uAt!.value.copy(edgeAt))
    object.localToWorld(u.uMid!.value.set(0, 0, 0))
    object.localToWorld(u.uLight!.value.copy(edgeLamp))
    object.localToWorld(u.uUp!.value.set(0, 0, 1)).sub(u.uMid!.value)
    u.uUp!.value.divideScalar(u.uUp!.value.lengthSq())
    u.uEye!.value.setFromMatrixPosition(camera.matrixWorld)
    edgeSeen.copy(u.uAt!.value).project(camera)
    u.uAtUv!.value.set(edgeSeen.x * 0.5 + 0.5, edgeSeen.y * 0.5 + 0.5)
  }
  {
    const c = BEYOND.cone, bx = FALLEN.x - PAGE.w / 2, by = PAGE.h / 2 - FALLEN.y
    coneLine.put(0, [bx + c.from[0], by + c.from[1], c.from[2]], [bx - c.from[0] * c.past, by - c.from[1] * c.past, -c.from[2] * c.past], c.wide[0], c.wide[1], 0, 1)
  }
  const near = new THREE.Vector3()
  const seenFrom = (mat: THREE.ShaderMaterial) => (_renderer: THREE.WebGLRenderer, _scene: THREE.Scene, camera: THREE.Camera): void => {
    object.worldToLocal(near.setFromMatrixPosition(camera.matrixWorld))
    mat.uniforms.uEye!.value.copy(near)
  }
  const chan = { on: false, foot: new THREE.Vector3(), top: new THREE.Vector3() }
  bolt.onBeforeRender = (renderer): void => {
    boltMat.uniforms.uPx!.value = px(renderer)
    boltMat.uniforms.uView!.value.copy(size)
    boltMat.uniforms.uSpan!.value.set(chan.foot.z, chan.top.z)
  }
  cone.onBeforeRender = (renderer, scene, camera): void => {
    seenFrom(coneMat)(renderer, scene, camera)
    coneMat.uniforms.uToClip!.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(cone.matrixWorld)
  }
  // The bolt's path to a place on the page: the same for all strokes of one call, so a second stroke runs down the first one's channel.
  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number, thin = 1, lost = 0): void => {
    const b = BEYOND.bolt, path = channelOf(key, ex, ey, ez, turn, high), own = b.at[key], lone = own && 'far' in own ? own.far : null
    chan.on = true
    chan.foot.set(ex, ey, ez)
    const down = lone ? lone.patch[0] : BEYOND.deck.patch[3], top = path.main[0]!
    const mid = lone ? path.fine[Math.round(down * (path.fine.length - 1))]! : [top[0]! + (ex - top[0]!) * down, top[1]! + (ey - top[1]!) * down, top[2]! + (ez - top[2]!) * down]
    chan.top.set(mid[0]!, mid[1]!, mid[2]!)
    let n = 0
    const taper = own && 'taper' in own ? own.taper : [1, 1], last = path.fine.length - 1
    const wide = (i: number): number => thin * b.wide * (taper[0]! + (taper[1]! - taper[0]!) * (i / last))
    for (let i = 0; i < last && n < segs; i++) boltLine.put(n++, path.fine[i]!, path.fine[i + 1]!, wide(i), wide(i + 1), path.fineBright[i]!, path.fineBright[i]!)
    const tail = own && 'tail' in own ? own.tail : 1, fat = own && 'forks' in own ? own.forks : 1
    for (const fork of path.forks.slice(0, path.forks.length - lost)) for (let i = 1, steps = fork === path.forks[0] ? Math.ceil((fork.length - 1) * tail) : fork.length - 1; i <= steps && n < segs; i++) boltLine.put(n++, fork[i - 1]!, fork[i]!, thin * fat * b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * ((i - 1) / steps)), thin * fat * b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * (i / steps)), 0.8 * (1 - (i - 1) / steps), 0.8 * (1 - i / steps))
    boltLine.geo.setDrawRange(0, n * 6)
  }
  // From above: the strike's point on the thing's top, a line down to its foot, and the tendrils that run from the foot over the floor.
  const creep = (key: number, tx: number, ty: number, tz: number, fx: number, fy: number): void => {
    const fl = BEYOND.bolt.floor
    let n = 0
    chan.on = false
    if (tz > 1) boltLine.put(n++, [tx, ty, tz], [fx, fy, 1], fl.wide, fl.wide, 1, 0.8)
    for (let i = 0; i < fl.count; i++) {
      const turn = ((i + rnd(seed, 960, key * 16 + i)) / fl.count) * Math.PI * 2
      const long = fl.long[0] + (fl.long[1] - fl.long[0]) * rnd(seed, 961, key * 16 + i)
      const cx = Math.cos(turn), cy = Math.sin(turn)
      let last = [fx, fy, 1], side = 0
      for (let j = 1; j <= fl.steps; j++) {
        side = Math.max(-fl.sway * long, Math.min(fl.sway * long, side + (rnd(seed, 962 + i, key * 16 + j) * 2 - 1) * long * 0.11))
        const far = (long * j) / fl.steps
        const next = [fx + cx * far - cy * side, fy + cy * far + cx * side, 1]
        boltLine.put(n++, last, next, fl.wide, fl.wide, 0.8 * (1 - (j - 1) / fl.steps), 0.8 * (1 - j / fl.steps))
        last = next
      }
    }
    boltLine.geo.setDrawRange(0, n * 6)
  }

  sky.onBeforeRender = (renderer, _scene, camera): void => {
    px(renderer)
    for (const u of [skyMat.uniforms.uHigh!, bedMat.uniforms.uHigh!, plateLit.uHigh]) u.value.copy(size)
    eye.setFromMatrixPosition(camera.matrixWorld)
    sky.matrixWorld.makeTranslation(eye.x, eye.y, 0)
    object.worldToLocal(near.copy(eye))
    skyMat.uniforms.uEye!.value.set(near.x, near.y)
    if (chan.on) {
      const dx = chan.top.x - near.x, dy = chan.top.y - near.y, dz = chan.top.z - near.z, far = Math.max(Math.hypot(dx, dy, dz), 1)
      const ux = dx / far, uy = dy / far, uz = dz / far, along = -near.z * uz + Math.sqrt(Math.max(0, near.z * near.z * (uz * uz - 1) + BEYOND.dome * BEYOND.dome))
      const reach = BEYOND.tear.high / (Math.max(0, near.z + along * uz) / BEYOND.dome + 0.14) / BEYOND.dome
      skyMat.uniforms.uBoltAt!.value.x = near.x + ux * along * reach
      skyMat.uniforms.uBoltAt!.value.y = near.y + uy * along * reach
    }
  }
  const sized = (mat: THREE.ShaderMaterial) => (renderer: THREE.WebGLRenderer, _scene: THREE.Scene, camera: THREE.Camera): void => {
    const target = renderer.getRenderTarget()
    const high = target ? target.height : renderer.getDrawingBufferSize(size).y
    mat.uniforms.uScale!.value = 0.5 * high * camera.projectionMatrix.elements[5]!
    mat.uniforms.uCap!.value = high * BEYOND.ember.most
  }
  embers.onBeforeRender = sized(emberMat)
  ash.onBeforeRender = sized(ashMat)

  object.add(sky, bed, plug, sill, plates, shadows, ash, embers, veil, veilOver, cone, lit, splash, edge, bolt, footDab, smokeGlow, answer, flare, boltMark, boltDeep)

  const pose = (view: BossView, low: number): void => {
    const t = view.time
    const storm = stormOf(view)
    const frame = filmFrameNow()
    const called = boltOf(frame, view), hit = flashOf(view)
    const fallen = BEYOND.bolt.at[called.n], lone = fallen && 'far' in fallen ? fallen.far : null
    const lowK = clamp(low)
    const lean = ARENA.pillar.high > 0 ? called.z * (1 - lowK) : 0
    const flash = { k: called.k, x: called.x + ARENA.leanX * lean, y: called.y - ARENA.lean * lean }
    const dusk = roomLightNow()
    const beside = called.n >= BEYOND.bolt.at.length && called.live && low > BEYOND.bolt.low
    setRoomStroke(flash.k * (low > BEYOND.bolt.low ? (beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1) * (lone ? lone.room : 1))
    object.visible = true

    skyMat.uniforms.uK!.value = 0.2 + 0.8 * room.beam
    skyMat.uniforms.uDusk!.value = dusk
    skyMat.uniforms.uTime!.value = t
    skyMat.uniforms.uFlash!.value = Math.max(flash.k * (low > BEYOND.bolt.low ? BEYOND.deck.wide : 1), hit.k * BEYOND.flash.deck)
    const f = frame ?? 0
    skyMat.uniforms.uCharge!.value = BEYOND.deck.charge * smooth((f - CUE.ARMS) / (BEYOND.deck.chargeIn * SCENE.fps)) * (1 - smooth((f - CUE.FIRE) / 12))
    const line = view.finish ?? view.scorch
    const since = f - CUE.FIRE
    const bl = BEYOND.blow, dm = BEYOND.dome2, po = BEYOND.pool
    const power = frame === null ? 0 : smooth((f - CUE.POWERUP) / (CUE.ROUND2 - CUE.POWERUP)) * (1 - smooth((f - CUE.ROUND2) / po.go))
    const blown = line && since >= 0 ? 1 : 0
    if (line && since >= 0) {
      const long = Math.hypot(line.x1 - line.x0, line.y1 - line.y0) || 1
      skyMat.uniforms.uBlowAt!.value.set(line.x0 - PAGE.w / 2, PAGE.h / 2 - line.y0)
      skyMat.uniforms.uTearDir!.value.set((line.x1 - line.x0) / long, -(line.y1 - line.y0) / long)
    } else skyMat.uniforms.uBlowAt!.value.set(view.arrow.x - PAGE.w / 2, PAGE.h / 2 - view.arrow.y)
    skyMat.uniforms.uBlow!.value.x = bl.wide * (1 - (1 - clamp(since / bl.frames)) ** 2)
    skyMat.uniforms.uBlow!.value.z = blown
    skyMat.uniforms.uFarK!.value = blown * smooth(since / bl.lit[0]) * (1 - smooth((f - CUE.GONE) / bl.lit[1]))
    let glow = 0
    for (const b of BREAKS) if (f >= b) glow = Math.max(glow, Math.exp(-(f - b) / SCENE.fps / bl.glow))
    skyMat.uniforms.uBreak!.value = glow * blown
    const grown = clamp((f - BREAKS[0]) / (BREAKS[BREAKS.length - 1]! - BREAKS[0]))
    skyMat.uniforms.uDome!.value.set(line && since >= 0 ? (dm.strong[0] + (dm.strong[1] - dm.strong[0]) * grown) * smooth(since / dm.come) * (1 - smooth((f - CUE.GONE) / dm.go)) : 0, dm.wide[0] + (dm.wide[1] - dm.wide[0]) * grown)
    const wi = BEYOND.wind, wound = frame === null ? 0 : clamp((f - CUE.ARMS) / (CUE.FIRE - CUE.ARMS))
    const winds = smooth(wound) * (1 - smooth(since / wi.go))
    skyMat.uniforms.uTurn!.value.x = po.turn * power + wi.turn * wound
    const opened = frame === null ? 0 : smooth((f - CUE.POWERUP) / po.come) * (1 - smooth((f - CUE.ROUND2) / po.go))
    let pulsed = 0
    if (frame !== null && opened > 0) for (const at of pulses()) if (f >= at) pulsed = Math.max(pulsed, Math.exp(-(f - at) / SCENE.fps / po.pulse[1]))
    lamp.visible = frame !== null && low > BEYOND.bolt.low && opened > 0.004
    if (lamp.visible) {
      lamp.intensity = po.lamp.strong[0] * opened * (1 + po.lamp.strong[1] * pulsed)
      const far = Math.hypot(view.arrow.x - view.boss.x, view.arrow.y - view.boss.y) || 1
      object.worldToLocal(lamp.target.position.set(0, 0, 0))
      object.worldToLocal(lamp.position.set(((view.arrow.x - view.boss.x) / far) * Math.cos(po.lamp.high), ((view.boss.y - view.arrow.y) / far) * Math.cos(po.lamp.high), Math.sin(po.lamp.high)).multiplyScalar(1000))
    }
    skyMat.uniforms.uTurn!.value.z = winds > 0 ? wi.open[0] + (wi.open[1] - wi.open[0]) * smooth(wound) : po.open[0] + (po.open[1] - po.open[0]) * smooth((f - CUE.POWERUP) / (pulses()[pulses().length - 1]! - CUE.POWERUP))
    skyMat.uniforms.uSeenAt!.value = opened > 0 && winds <= 0 && low > BEYOND.bolt.low ? po.seen : 0
    skyMat.uniforms.uDeep!.value = low > BEYOND.bolt.low ? po.deep * opened : 0
    skyMat.uniforms.uTurn!.value.w = Math.max(opened, winds)
    skyMat.uniforms.uGold!.value.set(...(winds > 0 ? wi.lit : po.gold))
    if (winds <= 0) skyMat.uniforms.uGold!.value.multiplyScalar(1 + po.pulse[0] * pulsed)
    skyMat.uniforms.uLip!.value.set(...(winds > 0 ? wi.lip : po.lip))
    skyMat.uniforms.uOpenSky!.value = winds > 0 ? wi.sky : po.sky
    skyMat.uniforms.uCell!.value.set((called.n * 0.37) % 1, (called.n * 0.61) % 1, BEYOND.depth.cell.size)
    skyMat.uniforms.uSmoke!.value.x = smooth((f - CUE.STAGE2) / BEYOND.depth.smoke.frames)
    const er = BEYOND.far.erupt
    let burst = 0, turn = 0
    if (frame !== null) er.at.forEach((cue, i) => {
      const g = f - CUE[cue]
      const k = g < 0 ? 0 : smooth(g / er.rise) * (1 - smooth((g - er.rise) / er.lasts))
      if (k > burst) { burst = k; turn = rnd(seed, 960, i) * Math.PI * 2 }
    })
    skyMat.uniforms.uErupt!.value.x = turn
    skyMat.uniforms.uErupt!.value.y = er.glow * burst * dusk * room.beam
    const shaft = roomShaftNow()
    skyMat.uniforms.uHole!.value = shaft
    skyMat.uniforms.uHoleAt!.value.set(FALLEN.x - PAGE.w / 2 + BEYOND.tear.holeAt[0], PAGE.h / 2 - FALLEN.y + BEYOND.tear.holeAt[1])
    cone.visible = shaft > 0.004
    coneMat.uniforms.uK!.value = shaft * BEYOND.cone.gain
    coneMat.uniforms.uTime!.value = t
    const cap = buttonAt(view), cx = cap.x - PAGE.w / 2, cy = PAGE.h / 2 - cap.y, cw = 1 - (lowK * cap.top) / EYE
    coneMat.uniforms.uCap!.value.set((cx + ((1 - lowK) * ARENA.leanX - cx / EYE) * cap.top) / cw, (cy + ((1 - lowK) * ARENA.lean - cy / EYE) * cap.top) / cw, cap.w / 2, cap.h / 2)
    coneMat.uniforms.uCapTurn!.value.set(Math.cos(cap.rot), -Math.sin(cap.rot))
    coneMat.uniforms.uCapTop!.value = cap.top / cw
    coneMat.uniforms.uFace!.value.set(BEYOND.cone.face[0], BEYOND.cone.face[1])
    coneMat.uniforms.uClear!.value.set(BEYOND.cone.clear[0], BEYOND.cone.clear[1], BEYOND.cone.clear[2])
    coneMat.uniforms.uBase!.value.set(cx, cy)
    coneMat.uniforms.uFoot!.value.set(BEYOND.cone.foot[0], BEYOND.cone.foot[1])
    const stands = view.last ?? view.arrow
    coneMat.uniforms.uArrow!.value.set(stands.x - PAGE.w / 2, PAGE.h / 2 - stands.y)
    const bo = BEYOND.bolt
    const age = Math.round(called.since * SCENE.fps)
    const fell = bo.at[called.n], life = fell && 'life' in fell ? fell.life : null, second = age - bo.again[0]
    const lifeOf = <T,>(first: readonly T[], again: readonly T[]): T | undefined => (age < bo.full ? first[age] : second >= 0 ? again[second] : undefined)
    const glows = (age < bo.full ? 1 : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0) * ((life ? lifeOf(life.glow, life.again.glow) : undefined) ?? 1)
    const down = lowK > bo.low
    const fx = called.x - PAGE.w / 2, fy = PAGE.h / 2 - called.y, tw = 1 - (lowK * called.z) / EYE
    const tx = (fx + ((1 - lowK) * ARENA.leanX - fx / EYE) * called.z) / tw, ty = (fy + ((1 - lowK) * ARENA.lean - fy / EYE) * called.z) / tw, tz = called.z / tw
    bolt.visible = called.live && dusk > 0.02
    if (bolt.visible) {
      if (down) strike(called.n, fx, fy, called.z, called.turn + (lone ? lone.lean : 0), called.high, (life ? lifeOf(life.wide, life.again.wide) : undefined) ?? 1, life && age >= life.lost && age < bo.full ? 1 : 0)
      else creep(called.n, tx, ty, tz, fx, fy)
      boltMat.depthTest = down
      boltMat.uniforms.uCore!.value = down ? (bo.wide / bo.core) ** 2 : (bo.floor.wide / bo.floor.core) ** 2
      boltMat.uniforms.uK!.value = glows
      boltMat.uniforms.uGlow!.value = down ? bo.glow : bo.floor.glow
      boltMat.uniforms.uHard!.value.set(down ? 1 : 0, bo.core)
      boltMat.uniforms.uWide!.value = down ? bo.wide : bo.floor.wide
      boltMat.uniforms.uColour!.value.set(...(down ? bo.colour : bo.floor.colour))
      boltMat.uniforms.uHalo!.value.set(...(down ? bo.halo : bo.floor.colour))
      chan.on = down
    }
    const sharpAt = bolt.visible && down && glows > 0 && frame !== null ? (lensOf(frame, view)?.focus ?? 0) : 0
    boltMark.visible = boltDeep.visible = sharpAt > 0
    if (sharpAt > 0) boltMat.uniforms.uSharp!.value.y = sharpAt
    skyMat.uniforms.uBoltAt!.value.w = bolt.visible && down ? BEYOND.deck.patch[1] * Math.max(glows, BEYOND.deck.patch[2] * flash.k) : 0
    const flared = frame !== null && frame >= CUE.FIRE && frame < CUE.FIRE + BEYOND.wind.flare[2]
    skyMat.uniforms.uBoltAt!.value.z = flared ? BEYOND.wind.flare[0] : BEYOND.deck.patch[0]
    skyMat.uniforms.uFlared!.value = flared ? 1 : 0
    skyMat.uniforms.uPatchSoft!.value = !flared && lone ? lone.patch[1] : 0
    if (flared) {
      skyMat.uniforms.uBoltAt!.value.x = skyMat.uniforms.uBlowAt!.value.x
      skyMat.uniforms.uBoltAt!.value.y = skyMat.uniforms.uBlowAt!.value.y
      skyMat.uniforms.uBoltAt!.value.w = BEYOND.wind.flare[1]
    }
    flare.visible = bolt.visible && glows > 0
    const lands = down && called.z < 0
    const behind = lands && frame !== null && frame >= CUE.STAGE2
    bolt.renderOrder = bolt.userData.order = bo.behind[behind ? 0 : 2]
    flare.renderOrder = flare.userData.order = bo.behind[behind ? 1 : 3]
    skyMat.uniforms.uPatchEdge!.value.set(life && !flared ? life.cloud[0] : -1, life && !flared ? life.cloud[1] : 0)
    if (lands) flare.position.set(fx, fy, called.z * (1 - bo.landed[4]))
    else if (down) flare.position.set(fx, fy, 6)
    else flare.position.set(tx, ty, tz + 6)
    flareMat.depthTest = lands
    flareMat.uniforms.uSoft!.value = lands ? bo.landed[2] : 0
    flareMat.uniforms.uWide!.value = lands ? bo.landed[0] : BEYOND.land.flare * (down ? bo.foot[0] : 1)
    flareMat.uniforms.uK!.value = lands ? bo.landed[1] * glows * (life ? life.ball : 1) : BEYOND.land.gain * glows * (down ? bo.foot[1] : 1)
    const struckAt = bo.at[called.n], back = struckAt && 'answer' in struckAt ? struckAt.answer : null
    answer.visible = back !== null && bolt.visible && down && age < back[2]!
    if (back !== null && answer.visible) {
      answer.position.set(fx, fy, back[3]!)
      answerMat.uniforms.uWide!.value = back[0]!
      answerMat.uniforms.uK!.value = back[1]!
    }
    footDab.visible = smokeGlow.visible = edge.visible = false
    boltMat.uniforms.uEnds!.value.set(1, 0)
    if (frame !== null && lone && lands && bolt.visible && glows > 0) {
      const dab = lone.dab, glow = lone.glow, e = lone.edge, u = edgeMat.uniforms
      footDab.visible = age < dab.sizes.length
      if (footDab.visible) {
        footDab.position.set(fx, fy, called.z + dab.up)
        dabMat.uniforms.uWide!.value = dab.wide * dab.sizes[age]!
        dabMat.uniforms.uK!.value = dab.gain * glows
        dabMat.uniforms.uShape!.value.set(dab.core[0], dab.core[1])
      }
      smokeGlow.visible = age >= bo.again[0]
      if (smokeGlow.visible) {
        smokeGlow.position.set(fx + glow.at[0], fy + glow.at[1], called.z + glow.at[2])
        glowMat.uniforms.uWide!.value = glow.wide
        glowMat.uniforms.uK!.value = glow.gain * glows
        glowMat.uniforms.uShape!.value.set(glow.thin, 1)
        boltMat.uniforms.uEnds!.value.set(lone.end[0], lone.end[1])
      }
      edge.visible = age < e.on.length
      if (edge.visible) {
        edgeAt.set(fx, fy, called.z + e.lamp[0])
        edgeLamp.set(fx, fy, called.z + e.lamp[0] + e.lamp[1])
        edgeNow.wide = e.rim[1]
        edgeNow.none = e.none
        edgeNow.same = e.same
        edgeNow.layer = e.layer
        u.uEdge!.value.set(e.rim[0] * e.on[age]!, e.reach, e.rim[2])
        u.uBand!.value = e.rim[3]
        u.uWithin!.value.set(e.within[1], e.within[0])
        u.uFace!.value.set(e.facing[0], e.facing[1])
        u.uShape!.value.set(e.dim, e.near)
        u.uTall!.value.set(e.tall[0], e.tall[1], e.low[0], e.low[1])
        u.uSwing!.value.set(e.swing[0], e.swing[1])
        u.uLift!.value.set(e.lift[0] * e.on[age]!, e.lift[1], e.lift[2], e.lift[3])
        u.uSpare!.value.set(e.spare[0], e.spare[1])
        u.uSkirt!.value.set(e.skirt[0], e.fall, e.skirt[1], e.skirt[2])
        u.uPale!.value.set(e.pale[0], e.pale[1])
        u.uWarm!.value.set(e.warm[0], e.warm[1], e.warm[2], e.warm[3])
        u.uColour!.value.set(e.colour[0], e.colour[1], e.colour[2])
      }
    }
    splash.visible = beside && flash.k > 0
    if (splash.visible) {
      splash.position.set(fx, fy, bo.near.splash[2])
      splash.scale.set(bo.near.splash[0] * 2, bo.near.splash[0] * 2, 1)
      splashMat.uniforms.uK!.value = bo.near.splash[1] * flash.k
    }
    lit.visible = bolt.visible && called.half > 0
    if (lit.visible) {
      lit.position.set(tx, ty, tz + 0.5)
      lit.scale.set(called.half * 2, called.half * 2, 1)
      litMat.color.setRGB(bo.colour[0] * bo.top * glows, bo.colour[1] * bo.top * glows, bo.colour[2] * bo.top * glows)
    }
    const landed = called.since
    veilMat.uniforms.uRingAt!.value.set(flash.x - PAGE.w / 2, PAGE.h / 2 - flash.y)
    veilMat.uniforms.uRing!.value.set(landed * BEYOND.land.speed, BEYOND.land.band, landed >= 0 && landed < BEYOND.land.lasts ? BEYOND.land.lift * (1 - landed / BEYOND.land.lasts) * dusk : 0)
    veilMat.uniforms.uWheelAt!.value.set(view.arrow.x - PAGE.w / 2, PAGE.h / 2 - view.arrow.y)
    veilMat.uniforms.uWheel!.value.set(po.wide, po.dim, 0, power)
    const came = frame === null ? 0 : smooth((f - CUE.POWERUP) / po.come) * (1 - smooth((f - CUE.ROUND2) / po.go))
    skyMat.uniforms.uHush!.value.x = BEYOND.deck.hush[0] * came
    bedMat.uniforms.uTime!.value = t
    bedMat.uniforms.uK!.value = room.beam * (0.3 + 0.7 * dusk)
    const fire = frame === null ? 0 : smooth((f - CUE.STAGE2) / BEYOND.skirt.fire)
    plateLit.uLitK.value = room.beam * dusk * (BEYOND.skirt.cold + (1 - BEYOND.skirt.cold) * fire)
    plateLit.uHazeK.value = dusk
    plates.visible = !platesOut(frame)
    plug.visible = bedWhole(frame)
    sill.visible = bedWhole(frame)
    if (sill.visible && frame !== null) {
      const k = shake(view.time - (sceneSecondsOf(frame) - sceneSecondsOf(Math.floor(frame))), view.breaks.map((b) => b.at))
      const held = sillHeld(k)
      sill.rotation.z = held.roll
      sill.position.set(held.x, held.y, 0)
    }
    const rimK = roomRimNow(), lash = beside ? flash.k : 0
    rim.visible = rimK > 0 || lash > 0
    if (rim.visible && lash > 0) {
      const far = Math.hypot(flash.x - view.arrow.x, flash.y - view.arrow.y) || 1
      const from = { x: ((flash.x - view.arrow.x) / far) * Math.cos(BEYOND.bolt.near.high), y: ((view.arrow.y - flash.y) / far) * Math.cos(BEYOND.bolt.near.high) }
      rim.intensity = lash * BEYOND.bolt.near.rim
      object.worldToLocal(rim.target.position.set(0, 0, 0))
      object.worldToLocal(rim.position.set(from.x, from.y, Math.sin(BEYOND.bolt.near.high)).multiplyScalar(1000))
    } else if (rim.visible) {
      const shot = frame === null ? null : sceneShot(Math.floor(frame), frame, toWorld(view.arrow.x, view.arrow.y, 0), toWorld(view.boss.x, view.boss.y, 0))
      const way = shot ? Math.atan2(shot.pose.target[1] - shot.pose.eye[1], shot.pose.target[0] - shot.pose.eye[0]) + ROOM.rim.side : BEYOND.deck.toward
      rim.intensity = rimK * ROOM.rim.strength
      object.worldToLocal(rim.target.position.set(0, 0, 0))
      object.worldToLocal(rim.position.set(Math.cos(way) * Math.cos(ROOM.rim.high), Math.sin(way) * Math.cos(ROOM.rim.high), Math.sin(ROOM.rim.high)).multiplyScalar(1000))
    }
    plateLit.uFoot.value.z = frame === null ? 0 : 1
    plateLit.uHaze.value.set(BEYOND.field.haze[0] * room.beam, BEYOND.field.haze[1] * room.beam, BEYOND.field.haze[2] * room.beam)

    const seen = 1 - smooth(lowK * 4)
    veil.visible = seen > 0.004 && (dusk > 0.004 || flash.k > 0)
    veilOver.visible = veil.visible && capNow.on.value > 0
    veilMat.uniforms.uShaft!.value = shaft * BEYOND.veil.shaft.lift * (1 / roomDimNow() - 1)
    veilMat.uniforms.uShaftAt!.value.set(FALLEN.x - PAGE.w / 2, PAGE.h / 2 - FALLEN.y)
    veilMat.uniforms.uTime!.value = t
    veilMat.uniforms.uClose!.value = dusk
    veilMat.uniforms.uFlash!.value = flash.k * dusk
    veilMat.uniforms.uSeen!.value = seen
    veilMat.uniforms.uFace!.value.x = BEYOND.veil.face[0] + (BEYOND.veil.back[0] - BEYOND.veil.face[0]) * smooth((roomDayNow() - BEYOND.veil.back[1]) / (BEYOND.veil.back[2] - BEYOND.veil.back[1]))
    const struck = flash.k > 0.04
    const gold = !struck && power > 0.02
    const hx = (struck ? flash.x : view.arrow.x) - PAGE.w / 2, hy = PAGE.h / 2 - (struck ? flash.y : view.arrow.y)
    veilMat.uniforms.uFrom!.value.set((flash.x - PAGE.w / 2) / (PAGE.w / 2), (PAGE.h / 2 - flash.y) / (PAGE.h / 2))

    const thrown = beside && struck ? 1 : seen
    shadows.visible = dusk > 0.02 && thrown > 0.004 && (struck || gold)
    if (shadows.visible) {
      shadowMat.uniforms.uK!.value = (struck ? BEYOND.flash.dark * Math.min(1, flash.k * 1.4) * Math.min(1, dusk * 2) : po.dark * power) * thrown
      const long = struck ? BEYOND.flash.shadow : po.shadow * power
      const fl = BEYOND.flash
      let n = 0
      const lay = (cx: number, cy: number, half: number, long: number): void => {
        const far = Math.hypot(cx - hx, cy - hy)
        if (n >= most || far < fl.near) return
        const fx = (hx - cx) / far, fy = (hy - cy) / far
        const px = -fy, py = fx
        const ax = cx + px * half, ay = cy + py * half, bx = cx - px * half, by = cy - py * half
        const ex = -fx * long, ey = -fy * long, wide = 1.5
        const c: [number, number, number][] = [[ax, ay, 1], [bx, by, 1], [bx + ex - px * half * (wide - 1), by + ey - py * half * (wide - 1), 0], [ax + ex + px * half * (wide - 1), ay + ey + py * half * (wide - 1), 0]]
        const order = [0, 1, 2, 0, 2, 3]
        order.forEach((ci, j) => {
          shadowAt.set([c[ci]![0], c[ci]![1], 0.9], (n * 6 + j) * 3)
          shadowDark[n * 6 + j] = c[ci]![2]
        })
        n++
      }
      for (const st of standing(view)) {
        const b = st.box
        const w = b.x1 - b.x0, h = b.y1 - b.y0
        lay((b.x0 + b.x1) / 2 - PAGE.w / 2, PAGE.h / 2 - (b.y0 + b.y1) / 2, Math.max(fl.wide, Math.min(w, h) / 2 + Math.abs(w - h) / 4), long)
      }
      if (view.boss.form > 0.5 && view.boss.health > 0) lay(view.boss.x - PAGE.w / 2, PAGE.h / 2 - view.boss.y, 95, long * 0.8)
      if (beside && struck) lay(view.arrow.x - PAGE.w / 2, PAGE.h / 2 - view.arrow.y, BEYOND.bolt.near.own, long)
      shadowGeo.setDrawRange(0, n * 6)
      shadowGeo.attributes.position!.needsUpdate = true
      shadowGeo.attributes.aDark!.needsUpdate = true
    }

    embers.visible = ash.visible = storm.amount > 0.01
    emberMat.uniforms.uTime!.value = t
    emberMat.uniforms.uAmount!.value = storm.amount * (0.35 + 0.65 * dusk)
    ashMat.uniforms.uTime!.value = t
    ashMat.uniforms.uAmount!.value = storm.amount
    ashMat.uniforms.uDim!.value = (0.4 + 0.6 * room.beam) * (1 - 0.6 * dusk)
  }

  return {
    object,
    pose,
    dispose(): void {
      for (const m of [skyMat, bedMat, plugMat, veilMat, veilOverMat, shadowMat, emberMat, ashMat, plateMat, boltMat, boltStuffs.mark, boltStuffs.deep, coneMat, flareMat, answerMat, litMat, splashMat, dabMat, glowMat, edgeMat, noneMat]) m.dispose()
      for (const g of [sky.geometry, bed.geometry, plug.geometry, sillGeo, veil.geometry, shadowGeo, embers.geometry, ash.geometry, plates.geometry, boltLine.geo, coneLine.geo, flareGeo, splash.geometry, lit.geometry, footDab.geometry, smokeGlow.geometry, edge.geometry]) g.dispose()
      tex.dispose()
      for (const t of [edgeTarget, edgeNone]) { t.depthTexture?.dispose(); t.dispose() }
    }
  }
}
