// What the wounds are drawn with: the hole (a body below the floor, seen through its mouth), the flat marks on the floor (soot, cracks, molten edges) and their added light.
import * as THREE from 'three'
import { ARENA, PAGE, SLABS, inset } from '../layout'
import { KEEP, walkLine } from '../clear'
import { SIZE } from '../../boss/look1/pose'
import { CUE } from '../../boss/film/cues'
import { WORDS } from './arrow'
import { keptGlsl, keptNow } from './kept'

// How far from the arrow's last walk and from the words over the button a crack's dark hairline stays by day, px.
export const HAIR_OFF = { walk: 190, words: 60 } as const
const glf = (v: number): string => v.toFixed(1)
// (glf rounds to one place. The heat's numbers are written whole: render k10 was drawn with 0.45 as 0.5, 0.55 as 0.6, 0.95 as 0.9 and the flush's green and blue as 0.)
const glx = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(v))
const g3 = (v: number): string => v.toFixed(3)
// (The Builder, 6:45 PM MT.) The scorched band round the channel by day: `more` px wider than the soot lip at the button, running out to nothing `reach` px before the button and after it.
// (The Builder, 7:38 PM MT: about twice as wide at the button.) `lip`: the soot lip's own half width by day; `ragged`: px the edge wanders either way; `edge`: the share of the width from which it thins out.
// `spray`: px past the broken edge over which crumbs of soot lie; `grit`: the size of the ground's cell that holds one crumb, px.
// (The band stays off the words over the button: lip + more + ragged is less than their distance from the beam's line; held by a test.)
export const BAND = { lip: 62, more: 150, ragged: 13, edge: 0.86, reach: [340, 640], power: 1.3, block: [64, 46], step: 56, joints: 0.5, vein: { wander: 34, jag: 7, long: 210 }, spray: 34, grit: 6, soot: 64 } as const
// How the day's scorch takes the wreck by the cut: full within `near` px of the blast's line, none from `far`; `dark`: the share of its light a piece loses at the lip.
export const SCORCHED = { near: 45, far: 150, dark: 0.72, lip: 170 } as const
export const bandAt = (along: number): number => Math.max(0, 1 - Math.abs(along) / (along < 0 ? BAND.reach[0] : BAND.reach[1])) ** BAND.power

// What every wound reads for the picture now drawn: the film frame, what is left of the room's light for things that give no light of their own, and how dark the room is (0 day to 1 storm dusk).
// burntAt: the film frame the boss came down at: what is made hot after it (the finishing blast's furrow) is not burnt out.
// blast: the finishing beam's line on the floor (arena frame: where it begins, where it ends). blastK: how far it has put out what glowed near it before (0 to 1), how far that reaches, px, and the film frame it fires at.
// burnt: where the boss came down (arena x, y), how far the burnt ground reaches, px, and how far it has cooled what glowed there (0 to 1).
// cool: the arena helper's cooling number (lavaAt(frame).cool, 0 to 1): what glows of the wounds dies with the lava field, by the factor the two of us agreed, 1 - 0.9 * cool (the Builder, 3:21 PM MT).
// Frames over which the finishing beam's own dust thins out at the beam's end.
export const DUST_OUT = 12
// (Sheet 82o, 7:07 AM MT, December 2, MEASURED by layers hidden: the pale veil over the slam on 8229 to 8231 is the plain pale dust of the sweep's trench and of the pillars it cut,
// 46 to 96 frames old, 340 to 480 px before the slam's low lens: 41,088 film px of the frame change by over 8 levels with that dust alone hidden. The sheet critic, 7:10 AM MT:
// "The veil on 8230 is the pale haze the Builder forbids. ... The veil out; dust of the slam only as a low dark streak.") Under a low lens the plain pale dust is thin air close
// to the glass: nothing of it nearer than `from` px along the lens's sight, all of it from `to` px on. From above nothing changes.
// (The Builder, 7:50 AM MT, December 2: "Bind the thinning of that old dust to the slam's low lens alone (8226 to 8251) for now; the other low lenses 8164 to 8206 stay as on
// the join until a pair with and without is drawn and judged.") frames: from how many frames before the slam's feet land to how many after them it holds; index.ts sets
// now.nearDust to 1 on those frames alone.
export const NEAR_DUST = { from: 520, to: 900, frames: [3, 22] } as const
// (Brandon's note 013, item 13, December 1: after the blast ends the ground glows redder and hotter, scorched and smoking.) What is left of the finishing blast's heat in the day's ground at a
// film frame, 0 to 1: full on the frame the boss is gone, falling by e every `fall` frames toward `floor`, which stays to the end of the scene. None before.
// (The Builder, 7:08 PM MT, December 1, on Partner's reading of his words: scorched ground does not cool at a cut. The heat fades slowly through the walk, the landing and the press, to the
// end of the scene: one ground from the frame the boss is gone, one slow cooling curve, no jump at any frame.) narrow: how much closer to the blast's track the glow draws as it cools.
// fresh: the heats between which the ground is "fresh" (none at the first, whole at the second: about its first two seconds); more: how much further its cracks glow while fresh;
// flush: the dull deep red the fresh crust itself glows between its cracks, in light.
// first: the heats between which the ground is in its first second (none at the first, whole at the second, which it has on the first frame without the beam): there its cracks glow
// further again by `firstMore`, the crust's own red is stronger by `firstFlush` and lies in wider patches by `firstWide` (of the patches' measure, 0 to 1).
// (Render k10, MEASURED: with `fresh` alone the red share of the picture outside the button's face stood level for the first 40 frames, 1.40, 1.32, 1.47, 1.37 in 100 at 10066, 10069,
// 10082, 10106, because the lens tilts down onto the ground while it cools. The Builder: no later frame redder than the first.)
// (The sheet critic on sheet 71b, 12:14 AM MT, December 2: the glow is going out, 1.68, 1.38, 0.69, 0.47 in 100 at 10069, 10106, 10166, 10238. "The fall later: the heat at 0.85 or more of
// its first value to 10238 and falling after the press.") So the fall is slow through the walk (`fall` frames to fall by e, a tenth gone 192 frames on) and quicker from the press on
// (`after` frames more, counted from the press's cue, read by name; no time of the walk is touched). Still one curve, falling on every frame, with no step.
// reach: how far from the kept ground the heat comes in whole (px); bed: the dimmer deep red that lies between the bright cells and joins the beds, from `bedFrom` of the patches'
// measure, and how near the kept ground it comes (`bedReach` px); bloom: the soft red light over a bed; wash: that light on the near sides of the slabs and shards that stand in a bed.
// (Render h1, 1:1x AM MT, December 2, MEASURED red share in 100 at 10069, 10106, 10238: 2.26, 2.73, 2.38: the lens tilts down onto the ground through the first second and sees more of
// the beds, so a later frame was redder than the first; and at 10069 half of the red ground stood under the measure's level, dim.) flash: the ground's first breath without the beam: the
// dim deep red between the cells is brighter by `flashMore` while the heat is over flash[1], and that is gone by flash[0], three quarters of a second on. The cells themselves are not
// brighter by it (they would go yellow).
export const HEAT = { floor: 0.2, fall: 1438, after: 200, narrow: 1.6, fresh: [0.35, 0.9], more: 0.45, flush: [0.4, 0.045, 0.012], first: [0.62, 0.9894], firstMore: 0.5, firstFlush: 0.6, firstWide: 0.1, reach: 48, bed: [0.3, 0.024, 0.007], bedFrom: [0.06, 0.32], bedReach: 30, bloom: [0.1, 0.008, 0.002], wash: [0.5, 0.045, 0.012], washFar: [70, 190], flash: [0.955, 0.9894], flashMore: 1.2, cap: 1.15, cool: [0.9873, 0.9], slow: { knee: 0.967, fall: 0.075, near: [44, 76], hold: 0.9, least: 0.45, calm: 0.9873 }, coolNear: [150, 250], coolUnder: [20, 70], coolCap: 0.5, off: [38, 70], isle: [0.55, 0.67], far: [260, 560, 0.55], left: 0.4, wide: 0.12, leftEdge: [14, 2], leftOff: [26, 44], orange: [1.0, 0.3, 0.05], pale: [1.12, 0.62, 0.26], ring: [0.33, 0.45], heart: [0.22, 0.34], stay: 0.35, washWarm: [0.42, 0.13, 0.03], washLow: 18, core: 0.3, rim: 0.42, spill: [0.2, 0.045, 0.012], seam: { cell: 0.03, wide: [0.05, 0.13], soft: 0.04, red: [0.5, 0.06, 0.012], hot: [0.9, 0.24, 0.04], cap: 0.8, plate: 0.06 }, washGrey: 0.45, washUnder: 0.8,
  // (The sheet critic, 10:31 AM MT, December 2, on sheet 83h: "A stain, not a glow"; asked: "The bed as LIGHT": hottest (orange into yellow) at the cracks' lips and at the
  // scorch, deep red at its edge; the join's long seam kept seen; red on the standing blocks only on faces turned to a bed, or out.) light: the cooled bed as light. It falls on the one curve of the heat
  // (veinFade below), no fall of its own; line, beside: how hot the seams between the crust's plates are and the stone beside their lips, at 10106's heat;
  // halo: how far that light lies on the stone, in the seams' own measure (about 30 px to 1); deep, orange, yellow: the light's colour from its coolest to its hottest;
  // vein: the join's long veins, lit again by day, at this share of the join's own; veinHot, veinBeside: how hot their core and the stone beside them are; veinFar: px that light reaches.
  light: { line: 2.1, beside: 1.7, halo: 0.15, deep: [0.3, 0.03, 0.008], orange: [0.8, 0.2, 0.03], yellow: [0.95, 0.5, 0.1], vein: 0.85, veinHot: 1.5, veinBeside: 0.6, veinFar: 18,
    // by: the heats between which a bed past the button's reach turns to this light whole (none of it at 10106's heat, all of it from 10238's); places: where the light lies whether
    // the beds' own noise has a bed there or not, so that the heat is in three places: [x, y, half width, half height, strength], arena px: the scorch east of the button and the
    // ground south east of it (the third is the bed under the button, the trench); most: [by the button, far from it] the hottest the light may be: orange by the button, where
    // nothing may be brighter than the button, yellow only far from it (HEAT.coolNear).
    by: [0.905, 0.98], places: [[179, 21, 120, 75, 0.9], [185, -170, 90, 50, 0.7]], most: [0.8, 2.0],
    // (The sheet critic, 11:25 AM MT, December 2, on sheets 83i and 83j: \"two bright four-armed X's stand side by side, and a thin bright line runs level through the band: a
    // cord with stars on it\"; asked: \"no four-armed crossing: seams meet in Y's of unlike arms; the long level line broken into two or three lengths of unlike brightness with
    // dark crust between; the band's foot ragged, a lump or two standing 10 px proud\"; the east corner patch \"glow under blocks like its neighbour, or out\".)
    // bedLeft: the share of its heat the cut's bed past the button keeps once it has crusted (wCrusted): embers in its cracks, no red on the crust.
    // breath: how much of the join's breath the kept veins keep outside the ring through the walk (the sheet critic, 12:33 PM MT, December 2: \"at most 1 in 10 through the walk\";
    // MEASURED on draw h21 at 0.2: the veins north of the ring stood 99, 75, 83 levels of red over blue on 10250, 10310, 10370, not a line; the sheet critic, 1:39 PM MT: \"Set the breath to NOTHING from 10230 to 10370, not 1 in 10\": nothing it is, from the
    // end of the ease on 10106); isles: when a place of the bed crusts over (first, spread, soft edge, of the
    // turn between the two heats of `by`); tile: the light beside the lips under bits of crust (what is left under one, the noise's two levels); rim: how much darker the
    // bed's light is at its rim than in its core.
    // yields: px on either side of a lit vein within which no seam burns, so no seam crosses it; gate: see the seams' light; arms: the dimmest and the brightest a stretch of
    // seam is; part: the veins' lit lengths past the button's reach: [px a length and its gap take, the noise between which a gap goes dark (two numbers), dimmest, brightest];
    // foot: the bed's outer edge: [the warmth under which no light stands, how far the edge
    // wanders in that measure, how far a lump of crust bites in]; out: places the light is taken from, [x, y, half width, half height], arena px.
    yields: 18, gate: 14, arms: [0.4, 1], part: [85, 0.36, 0.46, 0.45, 1.15],
    // (The Builder, 11:44 AM MT, December 2: \"inside the cap's box and its 10 px ring 0 px stays. Outside the ring the veins cool on the one curve of the heat, eased in
    // over the first 20 px so that no ring-shaped step shows\"; the one curve is the arena helper's, agreed 11:48 AM MT: 0.5 ^ (max(0, share - from) / half), share the
    // part of the walk gone by, WALK to PRESS.) veinFade: that curve's two numbers, the arena helper's (its lavaDayFade, 0.12 and 0.44), a copy: the Builder, 12:55 PM MT,
    // December 2: the two numbers \"stay in its file, named there, with one new pin at the join\" that holds this copy and the arena's alike. veinRing: arena px off the button's box at which the ring ends on the floor and at which the
    // cooling is whole (21 arena px further). (It was [14, 35]: 0 px in the 10 px ring of the ORANGE CAP's box, film x 572 to 745, y 351 to 406. The arena helper, 1:51 PM MT,
    // December 2, counted the ring of the WHOLE button with its dark rim, film x 566 to 752, y 344 to 418: 291 to 349 px, up to 13 levels, in a strip under the button, film
    // y 422 to 427; MEASURED so on my draw h21 too, from y 422 down. From 26 arena px the first changed row lies under that ring as well.)
    // (It was [26, 47]. MEASURED 4:17 PM MT, December 2, heat on against heat off on ONE tree, draws g8 and o1: 0 px in the ring on 10250, 10310 and 10370, but on 10106
    // 7 px by 1 level at the ring's lower right corner, film x 671 to 683, y 407 to 412: the corner of the 10 px ring lies up to 29 arena px off the cap's box. From 30.)
    // (The sheet critic, 3:51 PM MT, December 2, on sheets 87a to 87c: "the ember bed ends at about x 700; east of it the low strip is the join's plain veins, so the bed
    // reads as a patch in the western two thirds"; asked: "the coal bed carried east to about x 880 in two or three unlike lengths with crust between, and one or two
    // smaller beds in the upper trench, 30 px clear of the button's ring: the ground, not one strip, is hotter".) more: further beds of that light, [x, y, half width,
    // half height, strength] in arena px, each with a steeper edge than the two of `places`: a length east of the low strip's bed (two tried in the upper
    // trench as seams stood as a four-armed crossing and went out; the patches there now are `upper`, below). farY: the east's lower hold (farHold, farVeinHold) is for the ground north of arena y farY[0] only and whole south of farY[1]: the low strip keeps the
    // west's hold as far east as it runs.
    // (The sheet critic on sheet 89a, 7:27 PM MT, December 2: the bed reads as carried east "to about film x 745, yes; beyond it, no"; the fork at x 700 to 745 "PAINT":
    // "one smooth stroke with a pale core and no crust across it". Asked: "the fork broken into three to five lumps by crust, as your bed is at x 560 to 640; no bright
    // stroke over 15 film px unbroken, none over 5 wide; the brightest px in the cracks between lumps, not along one line"; "drop the third length; the second may stay as
    // a faint tail or go"; its "to about x 880" withdrawn: "the ground east of x 790 is not yours to light and I will not have it lit by strokes".) So `more` is two
    // lengths, the berm's and a faint tail, and inside them the light is COALS, not the plates' seams with their halo: coal: lumps of `cell` to the px (about 12 px
    // each); the cracks between them `wide` (two numbers, by a noise) in the lumps' measure and `soft` at their edge, about 2 px; a crack burns only in stretches (`lit`:
    // the two levels of a noise of about 10 px between which one comes) at `line` (dimmest, brightest); `lip`: the red on a lump's edge beside a burning crack, and how
    // far it reaches in the lumps' measure; `face`: a lump in three or so glows dull red from within (the two levels of the lump's own number, how hot).
    // (The sheet critic on sheet 89a, 7:27 PM MT, December 2: "drop the third length; the second may stay as a faint tail or go"; "the ground east of x 790 is not yours
    // to light"; "the upper trench: yes, go on, one or two small beds, each a patch of lumps in the cracked crust, not a run along a vein (no crossing, no arms), clear of
    // the button's ring by 30 px".) upper: the beds north of the button, in the soot of the trench's upper lip: patches, of the same coals.
    more: [[82, -222, 44, 14, 0.95]] as readonly (readonly [number, number, number, number, number])[], moreFoot: [0.3, 0.3, 0.06], farY: [-150, -178],
    // (The sheet critic on sheet 90a, 8:39 PM MT: the one forked crack there "is the very thing forbidden"; "two patches of the fork's own make (lumps of 8 to 15 px
    // with lit cracks), each 60 to 90 px long, both showing on 10250 and 10370, none nearer the button's ring than 100 px; or none".) upLit: how much lower the level
    // lies at which a crack burns inside an upper patch, so that most of its cracks are lit and it stands as a patch, not as one crack.
    // (MEASURED on draw g16, own 10250 and 10370: at the fork's lump of about 12 px a patch 22 px deep held one joint and a half, and each stood as a star of four or
    // five arms.) upCell: how many times smaller the lumps are inside an upper patch (about 8 px), so that a patch 22 px deep holds two rows and a half of them; their
    // cracks keep their width in px.
    // (The sheet critic on sheet 90b, 8:58 PM MT: "ONE. My words stand: the ground east of x 790 is not yours to light. One patch at film x 625 to 700, y 222 to 244:
    // lumps of about 8.5 px, three rows deep, most cracks lit, no joint showing more than three arms. The east one goes out.")
    // (The sheet critic on sheet 91a, 9:47 PM MT, on that one patch at real size: "a small bright scribble of loops about 65 px long above the button: it reads as a word
    // written on the ground, not as heat, and it pulls the eye from the button. Either three rows of lumps of about 8.5 px with no closed loops, or out. If 22 px of depth
    // cannot hold three rows, say so and it goes out. No scribble above the button.") It is out: lumps ringed by lit cracks are loops, and 22 px at the draft's 960 hold
    // one row and a half that reads. (It was [[2.5, 37, 34, 10, 0.95]]; upLit and upCell stay for a patch that may come back.)
    upper: [] as readonly (readonly [number, number, number, number, number])[], upLit: 0.22, upCell: 1.45,
    coal: { cell: 0.085, wide: [0.07, 0.15], soft: 0.08, lit: [0.42, 0.56], line: [1.1, 2.0], lip: [0.5, 0.32], face: [0.5, 0.78, 0.34] },
    // (The sheet critic, December 2, on own 10106's low strip: "blots torn into coals and melt with hard edges and crust", "no feathered edge wider than about 6 px",
    // "the coals are NOT to be made duller".) torn: with no beam the fresh beds' glow is broken by the coals' own lumps. edge: the levels of the glow between which it
    // ends (a hard, torn foot in place of its feathered one); melt: the share of the lumps that glow, at the foot and in the heart of a bed; by: the levels of the glow
    // of foot and heart; crust: what a crusted lump keeps of the glow; seam: what the joint between two glowing lumps keeps; crack: the joint between two crusted ones.
    torn: { edge: [0.07, 0.11], melt: [0.25, 0.85], by: [0.15, 0.7], crust: 0.08, seam: 0.5, crack: 1.25 },
    // (MEASURED on draws g22 and g23, 10:42 and 10:54 PM MT, December 2: on own 10106 the torn beds and the vein's side light were one orange field under a net of thin dark
    // joints, every lump lit alike to its joint; the critic on 92a: "paint under wire".) lump: a lump that glows glows from its heart. round: its heart keeps off the
    // corners where three lumps meet (how far, against its distance to a joint); rag: its edge wanders by this much; rim: [least, most] the width of one lump's dark
    // crust, in the lumps' own unit (about 12 px), unlike from lump to lump; soft: the crust's edge; grade: [at the crust, over how far] the glow is this share at the
    // crust and whole from that far inside it. In its heart a lump keeps the glow whole: no coal is duller there.
    lump: { round: 0.55, rag: 0.08, rim: [0.05, 0.2], soft: 0.08, grade: [0.45, 0.2] },
    // (The sheet critic, 9:47 PM MT, December 2, on sheet 91a: "the soft blots on own 10106 are the vein's side light, not the wash"; the mend taken for scratch: "tear the
    // vein's side light where it is hot by the same lumps, crust and seams; leave its low part as the walk's soft deep red".) veinTorn: the light beside a long vein is in two
    // parts: what it is at the heat of frame `until` (the walk's soft deep red, unchanged from that frame on, to the px) and what it has over that, which lies in the beds'
    // own lumps: a lump glows (by `lump` of that part) or is crust (keeps `crust` of it), more of them crust as that part falls (melt, by); a joint keeps `line` of it in
    // both; the part ends at a torn foot (edge). Nothing of it rises: the part over falls to nothing by `until`, and a lump or a joint only loses as it falls.
    // (The sheet critic, 10:18 PM and 10:29 PM MT, December 2, on sheets 91b, 91c and 92a: as heat the walk is \"a dark ditch with thin even orange lines like a net of
    // wires\", \"the fade cannot be seen: 10230 beside 10370 look alike\", the left blot on 10106 \"still paint under wire\"; asked, ONE state on scratch: \"the side light
    // torn through the whole walk, the veins uneven and breaking off, the fade SEEN (cores orange to dull red, crust closing over the lumps)\".) So the side light is torn
    // whole, on every frame (no soft part is kept: `until` is gone); as it falls a lump only loses.
    veinTorn: { edge: [0.04, 0.08], melt: [0.2, 0.9], by: [0.08, 0.45], crust: 0.08, line: 0.3, lump: 1.25 },
    // cores: in the walk a pool of the bed is its own lumps, each glowing from its core: rim: the width of the dark crust at a lump's edge (in the lumps' own unit, about
    // 12 px) at the press and at 10106's heat; soft: the crust's edge; lit: the share of a pool's lumps that glow at the press and at 10106's heat; level: a core's light
    // at the press (a dull red) and at 10106's heat (orange); shape: the power on the share of the walk's heat left; fade: over how much of that share a lump dims and
    // closes before it goes out; closes: how much wider its crust is as it goes out. A lump only loses: its crust widens, its core dims, it goes out.
    // (MEASURED on draw g22, 10:42 PM MT, December 2: with every lump of a pool lit alike to its joint the pool was flat orange chips with straight sides, and on own 10106
    // one orange field under a net of dark joints.) round: a core keeps off the corners where three lumps meet (how far, against its distance to a joint), so it is a
    // rounded heart and no chip; rag: its edge wanders by this much; crust: [least, most] one lump's crust is wider than another's; grade: [at the crust, over how
    // far] a core is deep red at its crust and reaches its full light only toward its middle; unlike: the dullest lump's share of the brightest's; group: [per px,
    // share] neighbours go out together, so the dark crust closes in patches and the glowing lumps stay in clusters, not sown one by one.
    // east: (the critic: "nothing east of x 790") no core is lit east of the walk's film x 790, which is 130 px east of the page's middle; they end over these px.
    // net: the bed's lit seams and the coals' lit joints stand only in pieces ([from, to] of a noise of `fine` per px): strokes of about 10 px, no net.
    cores: { rim: [0.34, 0.1], soft: 0.12, lit: [0.42, 0.8], level: [0.38, 0.95], shape: 0.6, fade: 0.25, closes: 0.15, round: 0.55, rag: 0.1, crust: [0.7, 1.9], grade: [0.5, 0.3], unlike: 0.5, group: [0.045, 0.55], east: [118, 130] }, net: { piece: [0.54, 0.64], fine: 0.085, wide: [0.03, 0.45] },
    // veinRag: past the button's reach a vein of the band is of uneven width (wide: [least, most] of its own, changing every `[2]` px along it) and breaks off in
    // short gaps (gap: [from, to] of a noise changing every `[2]` px along it). At most 2.4 * most px wide.
    // (It was wide [0.55, 1.75]: the pin read 2.4 * most as the whole width; it is the half: a core of 8.4 px, MEASURED by the critic on 93a as a bar 42 by 11 px.)
    veinRag: { wide: [0.4, 1.0, 21], gap: [0.26, 0.36, 12] },
    // (The sheet critic on sheets 93a and 93b, 11:13 PM MT, December 2, state C4: \"it only takes away and breaks up, no new light\": \"(a) the light round the stone out,
    // both X's (film (598, 490) and about x 707); (b) the bar at x 633 to 673 broken or out; (c) on 10106 lumps of unlike size, a few large, many small, none in rows,
    // the left smear out; (d) the level band at the top of the strip out or broken; (e) the dashes fewer and unlike, or out\". The Builder, 11:18 PM MT: never yellow,
    // no level raised, only falling.) Nothing below adds light: each is a factor of at most 1 on light that stood in state C3, or a narrower reach.
    // (a) `out` below holds the two places; forks: no seam of the bed and no joint of the coals burns at a fork, where three meet (seam, coal: [dark to, whole from] of
    // the fork's distance in the cells' own measure), so no crossing of arms stands. halo is 0.15 (it was 0.6: the light beside a seam, cut by the net, lay as strewn
    // dashes of one size; now it is a lip of about 5 px on a burning seam). net.wide: [per px, share] a wider noise in the net, so the pieces are of unlike length and
    // stand in groups; piece[0] from 0.5 to 0.54: fewer.
    // (b), (d) brk: a vein of the band past the button's reach lies in short unlike strokes: cells of `cell` px along it, stretched and squeezed by a noise (warp: [px,
    // px a wave]); in a cell the stroke begins at from[0] + from[1] * (its number) and is long[0] + long[1] * (another) of the cell long, never past the cell's end, so
    // a dark gap stands between any two and no stroke is shorter than the widest core is wide; `dark`: the share of cells with no stroke; level: [dimmest,
    // brightest] stroke; group: [px, from, to of a noise] the light beside a vein and its soft glow lie in groups of unlike length, side: what they keep between two
    // groups (MEASURED on draw g25: cut by the strokes themselves they stood as upright ticks across the vein); near: [from, whole] arena px off the button's box
    // over which the vein nearest the button, lit by this ground in the join's own shape, breaks the same way: from outside the whole button's ring (29 px).
    // (e) MEASURED on draws g24, g25, o4 and b18, own 10230: the strewn dashes are the join's own flecks on the kept ground (18, 18, 16 and 18 warm film px in
    // film x 440 to 530, y 425 to 452: in the join and with the heat off alike), not this light. fleckThin: [per px, from, to of a noise, arena y] outside the ring,
    // eased in with the walk, the flecks south of that arena y stand only in patches: fewer; nothing changes in the ring or north of it (the words).
    // (c) sizes: the lumps of the coals are of three sizes: where a noise stands over big[0] they are 1 / big[1] times as large, under small[0] 1 / small[1] times, and
    // a dark joint runs where two sizes meet (joint: how wide, against the noise); warp: [px, per px] the large and the small ones are pushed about, so none lie in rows.
    sizes: { big: [0.6, 0.5], small: [0.47, 1.35], warp: [12, 0.035], joint: 2 }, forks: { seam: [0.18, 0.4], coal: [0.15, 0.35] },
    brk: { cell: 14, warp: [4, 40], from: [0.15, 0.3], long: [0.35, 0.5], dark: 0.38, level: [0.7, 1], side: 0.3, group: [26, 0.42, 0.58], near: [34, 46] }, fleckThin: [0.03, 0.45, 0.6, 60],
    // (The sheet critic, 3:51 PM MT, December 2: "10106: the low strip is still two or three broad blots with feathered edges, and the east a soft orange mass"; asked:
    // "the blots torn into coals and melt with hard edges and crust; no feathered edge wider than about 6 px".) crust: how the hot ground crusts over from the blast's end
    // (HEAT.cool[0]) to 10238's heat (by[0]), evenly with the heat lost. pool: the level of the beds' own plates' noise (with tear: [how much, how fine] a finer noise tears
    // its edge) under which the ground is a pool of melt; early, late: [first, spread] of the share of that heat lost at which a place turns to crust, outside a pool and
    // in one: the ground between the pools is dark crust with coals in its cracks within the first second, the pools stay melt past 10106 and crust over in islands by
    // 10238; soft: half the width of an island's edge in that share (a few px on the ground). heart: the pale heart of a pool, only where the pool's level is under this.
    crust: { pool: [0.4, 0.43], tear: [0.22, 0.11, 0.1, 0.3], early: [0.03, 0.2], late: [0.3, 0.62], soft: 0.03, heart: [0.2, 0.24] },
    veinFade: { from: 0.12, half: 0.44 }, hold: 0.34, farHold: 0.05, farFrom: [110, 200], veinHold: 0.6, farVeinHold: 0.35, veinStill: 1.1, fleckStill: 0.9, veinRing: [30, 51], foot: [0.2, 0.2, 0.22], out: [[-62, -220, 22, 20], [47, -223, 20, 18]] as readonly (readonly [number, number, number, number])[], breath: 0, isles: [0.12, 0.8, 0.1], bedLeft: 0.15, tile: [0.3, 0.45, 0.62], rim: 0.3 } } as const
// SCRATCH-DBG: the pair "with and without the heat" on ONE tree (the sheet critic, 3:51 PM MT, and the Builder, 4:00 PM MT, December 2). true: from the frame the beam is gone the
// wounds add no light of their own: no embers, no bed's light, no glow on the new ground's veins, no wash on the blocks, a cold bed in the cut; the kept veins breathe as the
// join has them. Out before any commit.
export const HEAT_OFF: boolean = false // SCRATCH-DBG
const W_ON = HEAT_OFF ? '( 1.0 - uAfter )' : '1.0' // SCRATCH-DBG
export const heatAt = (f: number, gone: number, press = Infinity): number => (f >= gone ? HEAT.floor + (1 - HEAT.floor) * Math.exp(-(f - gone) / HEAT.fall - Math.max(0, f - press) / HEAT.after) : 1)
// The veins' cooling in numbers, for the tests: the factor on a long vein's light at arena (x, y) on file frame f. The glsl below is made from the same numbers.
// The heat the bed's light has left on file frame f: HEAT.light.hold of it stays, the rest falls on the one curve.
const ease01 = (t: number): number => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u) }
const farAt = (x: number, y = 0): number => ease01((x - HEAT.light.farFrom[0]) / (HEAT.light.farFrom[1] - HEAT.light.farFrom[0])) * ease01((y - HEAT.light.farY[1]) / (HEAT.light.farY[0] - HEAT.light.farY[1]))
export function heatLeftAt(f: number, x = 0, y = 0): number {
  const share = Math.min(1, Math.max(0, (f - CUE.WALK) / (CUE.PRESS - CUE.WALK))), hold = HEAT.light.hold + (HEAT.light.farHold - HEAT.light.hold) * farAt(x, y)
  return 1 - (1 - hold) * (1 - Math.pow(0.5, Math.max(0, share - HEAT.light.veinFade.from) / HEAT.light.veinFade.half))
}
export function veinCoolAt(x: number, y: number, f: number): number {
  const d = Math.hypot(Math.max(Math.abs(x - (KEEP.button.x - PAGE.w / 2)) - SIZE.button.w / 2, 0), Math.max(Math.abs(y - (PAGE.h / 2 - KEEP.button.y)) - SIZE.button.h / 2, 0))
  const share = Math.min(1, Math.max(0, (f - CUE.WALK) / (CUE.PRESS - CUE.WALK)))
  const vh = HEAT.light.veinHold + (HEAT.light.farVeinHold - HEAT.light.veinHold) * farAt(x, y)
  const h = 1 - (1 - vh) * (1 - Math.pow(0.5, Math.max(0, share - HEAT.light.veinFade.from) / HEAT.light.veinFade.half))
  const t = Math.min(1, Math.max(0, (d - HEAT.light.veinRing[0]) / (HEAT.light.veinRing[1] - HEAT.light.veinRing[0])))
  return 1 + (h - 1) * t * t * (3 - 2 * t)
}
// The same for the kept veins' breath: what the join's breath (0.4 to 1) becomes at (x, y) on file frame f.
export function veinWalkAt(x: number, y: number, f: number, breathe: number): number {
  const d = Math.hypot(Math.max(Math.abs(x - (KEEP.button.x - PAGE.w / 2)) - SIZE.button.w / 2, 0), Math.max(Math.abs(y - (PAGE.h / 2 - KEEP.button.y)) - SIZE.button.h / 2, 0))
  const t = Math.min(1, Math.max(0, (d - HEAT.light.veinRing[0]) / (HEAT.light.veinRing[1] - HEAT.light.veinRing[0]))), ring = t * t * (3 - 2 * t)
  const u = Math.min(1, Math.max(0, (f - CUE.WALK) / (CUE.PRESS - CUE.WALK) / HEAT.light.veinFade.from)), calm = ring * u * u * (3 - 2 * u)
  return (breathe + (HEAT.light.veinStill + HEAT.light.breath * (breathe - 0.7) - breathe) * calm) * veinCoolAt(x, y, f)
}
// The same for the kept ground's flecks beside the long cracks (the Builder, 4:46 PM MT, December 2: "Line 538 of the kept ground may go under the one factor, outside the
// button's ring only, so that the flecks beside the long cracks only fall"): what the join's wave on a fleck (0.2 to 0.9) becomes at (x, y) on file frame f. Inside the
// ring and before the walk it IS the join's wave; outside, the wave is stilled at HEAT.light.fleckStill, the wave's own top (no fleck brighter than the join had it), eased
// in with the veins' breath, and the fleck cools with the veins on the one curve.
export function fleckWalkAt(x: number, y: number, f: number, wave: number): number {
  const d = Math.hypot(Math.max(Math.abs(x - (KEEP.button.x - PAGE.w / 2)) - SIZE.button.w / 2, 0), Math.max(Math.abs(y - (PAGE.h / 2 - KEEP.button.y)) - SIZE.button.h / 2, 0))
  const t = Math.min(1, Math.max(0, (d - HEAT.light.veinRing[0]) / (HEAT.light.veinRing[1] - HEAT.light.veinRing[0]))), ring = t * t * (3 - 2 * t)
  const u = Math.min(1, Math.max(0, (f - CUE.WALK) / (CUE.PRESS - CUE.WALK) / HEAT.light.veinFade.from)), calm = ring * u * u * (3 - 2 * u)
  return (wave + (HEAT.light.fleckStill - wave) * calm) * veinCoolAt(x, y, f)
}
// The veins' cooling as glsl, for the new ground here and the kept ground (old.ts): 1 inside the cap's ring, the one curve's share from HEAT.light.veinRing[1] px off the
// button's box, eased between (the numbers agreed with the arena helper, 11:49 AM MT, December 2). frame: the file's frame.
export const veinCoolGlsl = (): string => /* glsl */ `
// The one curve of the heat through the walk (the arena helper's lavaDayFade): 1 until HEAT.light.veinFade.from of the walk, a half every HEAT.light.veinFade.half of it.
float wCurve( float frame ) {
  return pow( 0.5, max( 0.0, clamp( ( frame - ${glf(CUE.WALK)} ) / ${glf(CUE.PRESS - CUE.WALK)}, 0.0, 1.0 ) - ${glx(HEAT.light.veinFade.from)} ) / ${glx(HEAT.light.veinFade.half)} );
}
// A FLOOR UNDER THE FALL (the Builder, 2:33 PM MT, December 2: from 10250 on the ground may not be less red than the film he saw, the join; it still falls from frame to
// frame). So the heat does not fall to nothing: HEAT.light.hold of the bed's light stays and HEAT.light.veinHold of the veins', the rest falls on the one curve.
float wHeatLeft( float frame ) { return ${glx(HEAT.light.hold)} + ${glx(1 - HEAT.light.hold)} * wCurve( frame ); }
// East of the button (arena x from HEAT.light.farFrom[0] to [1], eased) the ground keeps less: HEAT.light.farHold of the bed's light, HEAT.light.farVeinHold of the veins'.
float wFar( vec2 p ) { return smoothstep( ${glx(HEAT.light.farFrom[0])}, ${glx(HEAT.light.farFrom[1])}, p.x ) * smoothstep( ${glx(HEAT.light.farY[1])}, ${glx(HEAT.light.farY[0])}, p.y ); }
float wHeatLeftAt( vec2 p, float frame ) { float h = mix( ${glx(HEAT.light.hold)}, ${glx(HEAT.light.farHold)}, wFar( p ) ); return h + ( 1.0 - h ) * wCurve( frame ); }
float wVeinLeft( vec2 p, float frame ) { float h = mix( ${glx(HEAT.light.veinHold)}, ${glx(HEAT.light.farVeinHold)}, wFar( p ) ); return h + ( 1.0 - h ) * wCurve( frame ); }
float wVeinRing( vec2 p ) {
  float d = length( max( abs( p - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
  return smoothstep( ${glx(HEAT.light.veinRing[0])}, ${glx(HEAT.light.veinRing[1])}, d );
}
// Where no light of the walk may lie (HEAT.light.out: the flat tops of unbroken ground): 0 there, 1 away from it.
float wLightOut( vec2 p ) {
  float k = 1.0;
${HEAT.light.out.map((o) => `  { vec2 po = ( p - vec2( ${glx(o[0])}, ${glx(o[1])} ) ) / vec2( ${glx(o[2])}, ${glx(o[3])} ); k *= 1.0 - smoothstep( 0.2, 0.6, exp( -dot( po, po ) ) ); }`).join('\n')}
  return k;
}
float wVeinCool( vec2 p, float frame ) { return mix( 1.0, wVeinLeft( p, frame ), wVeinRing( p ) ); }
// The kept ground's long veins through the walk, for their breath (0.4 to 1, the join's): inside the ring the join's breath, untouched; outside it the breath is calmed to
// HEAT.light.breath of its swing (eased in over the walk's first HEAT.light.veinFade.from, before the cooling begins) and the vein cools on the one curve.
float wVeinWalk( vec2 p, float frame, float breathe ) {
  float ring = wVeinRing( p );
  float calm = ring * smoothstep( 0.0, ${glx(HEAT.light.veinFade.from)}, ( frame - ${glf(CUE.WALK)} ) / ${glf(CUE.PRESS - CUE.WALK)} );
  return ${HEAT_OFF ? 'breathe' : `mix( breathe, ${glx(HEAT.light.veinStill)} + ${glx(HEAT.light.breath)} * ( breathe - 0.7 ), calm ) * mix( 1.0, wVeinLeft( p, frame ), ring )`}; // SCRATCH-DBG (HEAT_OFF)
}
// The kept ground's flecks beside the long cracks through the walk, for their wave (0.2 to 0.9, the join's): inside the ring the join's wave, untouched; outside it the wave
// is stilled at its own top (HEAT.light.fleckStill), eased in as the veins' breath is, and the fleck cools with the veins on the one curve.
float wFleckWalk( vec2 p, float frame, float wave ) {
  float ring = wVeinRing( p );
  float calm = ring * smoothstep( 0.0, ${glx(HEAT.light.veinFade.from)}, ( frame - ${glf(CUE.WALK)} ) / ${glf(CUE.PRESS - CUE.WALK)} );
  float thin = mix( 1.0, smoothstep( ${glx(HEAT.light.fleckThin[1])}, ${glx(HEAT.light.fleckThin[2])}, wNoise( p * ${glx(HEAT.light.fleckThin[0])} + 301.0 ) ), calm * ( 1.0 - smoothstep( ${glx(HEAT.light.fleckThin[3] - 20)}, ${glx(HEAT.light.fleckThin[3])}, p.y ) ) );
  return ${HEAT_OFF ? 'wave' : `mix( wave, ${glx(HEAT.light.fleckStill)}, calm ) * mix( 1.0, wVeinLeft( p, frame ), ring ) * thin`}; // SCRATCH-DBG (HEAT_OFF)
}
`
export const now = { dust: { value: new THREE.Vector2(1e9, 1e9) }, hot: { value: 0 }, low: { value: 0 }, nearDust: { value: 0 }, front: { value: 1e9 }, day: { value: new THREE.Vector3(0, BAND.lip, 0.97) }, seam: { value: 0 }, heat: { value: 0 }, after: { value: 0 }, cool: { value: 0 }, fill: { value: new THREE.Vector2(0, 0) }, lipFrom: { value: 1e9 }, lipLong: { value: 200 }, flat: { value: new THREE.Vector4(0, 0, 0, 1e9) }, frame: { value: 0 }, dim: { value: 1 }, night: { value: 0 }, lava: { value: 0 }, burnt: { value: new THREE.Vector4(0, 0, 1, 0) }, burntAt: { value: 1e9 }, beam: { value: 0 }, beamAt: { value: new THREE.Vector4(0, 0, 0, 0) }, beamWay: { value: new THREE.Vector4(1, 0, 100, 0) }, blast: { value: new THREE.Vector4(0, 0, 1, 0) }, blastK: { value: new THREE.Vector3(0, 1, 1e9) } }

// NO LIGHT OF THE HEAT UNDER A LYING PANE OF GLASS. (The sheet critic's point 7, December 2: "the bed light paints over the pane of glass on the trench's lip"; asked: "the pane
// glass staying glass". MEASURED on 10106, the one tree drawn with the heat and without it: of the pane's 472 film px 367 differed by more than 5 levels and 156 were still
// glass-green.) A pane is see-through and lies on the cut's shoulder, so the hotter ground under it stood through it as orange. Under each pane that is drawn the heat adds
// nothing, so the pane is the pane of the film without the heat: index.ts writes each drawn pane's place here on every frame, where it poses the pane's body: x, y, turn and
// how much of the heat's light is out under it (0 while the beam burns, 1 with no beam: nothing before the blast is changed), and its two lengths.
// most: how many panes the ground can keep free (a test holds the plan's count under it). grow: how far the free place reaches past the pane's outline, in the pane's own
// unit (about 1.5 px: the pane's bright rim covers it). outline: the pane's five corners in its own unit square, as stands.ts draws it (a test holds the two together).
export const PANE = { most: 24, grow: 0.03, outline: [[-0.5, -0.36], [0.34, -0.5], [0.5, 0.08], [0.12, 0.5], [-0.4, 0.3]] } as const
export const panesNow = { at: { value: Array.from({ length: PANE.most }, () => new THREE.Vector4(0, 0, 0, 0)) }, size: { value: Array.from({ length: PANE.most }, () => new THREE.Vector2(1, 1)) } }
// Whether arena place (x, y) lies under a pane at (px, py) of lengths (w, h) turned by turn: the same reckoning as the glsl below, for the tests.
export function underPane(x: number, y: number, px: number, py: number, w: number, h: number, turn: number): boolean {
  const c = Math.cos(turn), s = Math.sin(turn), dx = x - px, dy = y - py
  const qx = (c * dx + s * dy) / w, qy = (c * dy - s * dx) / h
  return PANE.outline.every((a, i) => { const b = PANE.outline[(i + 1) % PANE.outline.length]!; return (b[0] - a[0]) * (qy - a[1]) - (b[1] - a[1]) * (qx - a[0]) >= -PANE.grow * Math.hypot(b[0] - a[0], b[1] - a[1]) })
}
export const paneGlsl = (): string => /* glsl */ `
uniform vec4 uPane[${PANE.most}];
uniform vec2 uPaneSize[${PANE.most}];
// 1 on open ground, 0 under a lying pane once the beam is gone.
float wPaneOut( vec2 p ) {
  float k = 1.0;
  for ( int i = 0; i < ${PANE.most}; i++ ) {
    if ( uPane[i].w <= 0.0 ) continue;
    vec2 d = p - uPane[i].xy;
    float c = cos( uPane[i].z ), s = sin( uPane[i].z );
    vec2 q = vec2( c * d.x + s * d.y, c * d.y - s * d.x ) / uPaneSize[i];
    float under = 1.0;
${PANE.outline.map((a, i) => { const b = PANE.outline[(i + 1) % PANE.outline.length]!; return `    under *= step( ${glx(-PANE.grow * Math.hypot(b[0] - a[0], b[1] - a[1]))}, ${glx(b[0] - a[0])} * ( q.y - ${glx(a[1])} ) - ${glx(b[1] - a[1])} * ( q.x - ${glx(a[0])} ) );` }).join('\n')}
    k *= 1.0 - uPane[i].w * under;
  }
  return k;
}
`

// The wounds' own noise: a number 0 to 1 for a cell, and the same blended between cells.
const NOISE = /* glsl */ `
float wHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float wNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
// A light held under a level: its colour kept, its brightest part no more than cap.
vec3 wCap( vec3 l, float cap ) { float m = max( l.r, max( l.g, l.b ) ); return l * min( 1.0, cap / max( m, 0.0001 ) ); }
`
// Molten ground by its heat, 0 to 1: a dark crust, dull red, orange, yellow. White is kept for the arrow's beam and the boss's core.
const LAVA = /* glsl */ `
vec3 wLava( float t ) {
  vec3 c = mix( vec3( 0.03, 0.016, 0.012 ), vec3( 0.62, 0.07, 0.012 ), smoothstep( 0.06, 0.3, t ) );
  c = mix( c, vec3( 1.9, 0.56, 0.05 ), smoothstep( 0.28, 0.62, t ) );
  return mix( c, vec3( 2.3, 1.05, 0.16 ), smoothstep( 0.62, 1.0, t ) );
}
${NOISE}
// Broken ground: how far a place is from the nearest joint between two blocks, in blocks (0 on the joint). Straight joints that meet at angles: cracks, not worms.
float wCrack( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  float a = 8.0, b = 8.0;
  for ( int y = -1; y <= 1; y++ ) for ( int x = -1; x <= 1; x++ ) {
    vec2 g = vec2( float( x ), float( y ) );
    float dd = length( g + vec2( wHash( i + g ), wHash( i + g + 17.3 ) ) - f );
    if ( dd < a ) { b = a; a = dd; } else if ( dd < b ) b = dd;
  }
  return b - a;
}
// The same joints with their forks: x as wCrack, y how far a place is from the nearest place where three blocks meet (0 at the fork), z a number of the block it lies in, 0 to 1.
vec3 wFork( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  float a = 8.0, b = 8.0, c = 8.0, id = 0.0;
  for ( int y = -1; y <= 1; y++ ) for ( int x = -1; x <= 1; x++ ) {
    vec2 g = vec2( float( x ), float( y ) );
    float dd = length( g + vec2( wHash( i + g ), wHash( i + g + 17.3 ) ) - f );
    if ( dd < a ) { c = b; b = a; a = dd; id = wHash( i + g + 41.7 ); } else if ( dd < b ) { c = b; b = dd; } else if ( dd < c ) c = dd;
  }
  return vec3( b - a, c - a, id );
}
// (HEAT.light.sizes.) The coals' lumps in three sizes: F is wFork of the place at the coals' own size; where the sizes' noise is high the lumps are large, where it is
// low small, and a dark joint lies where two sizes meet. up: the upper patches' finer measure.
vec3 wLumps( vec3 F, vec2 p, float up ) {
  float n = 0.7 * wNoise( p * 0.04 + 131.0 ) + 0.3 * wNoise( p * 0.11 + 17.0 );
  vec2 q = p + 3.0 * ( vec2( wNoise( p * 0.13 + 7.0 ), wNoise( p * 0.13 + 31.0 ) ) - 0.5 ) + ${glx(HEAT.light.sizes.warp[0])} * ( vec2( wNoise( p * ${glx(HEAT.light.sizes.warp[1])} + 57.0 ), wNoise( p * ${glx(HEAT.light.sizes.warp[1])} + 83.0 ) ) - 0.5 );
  vec3 G = F;
  if ( n > ${glx(HEAT.light.sizes.big[0])} ) G = wFork( q * ${glx(HEAT.light.coal.cell * HEAT.light.sizes.big[1])} * up + 37.0 );
  else if ( n < ${glx(HEAT.light.sizes.small[0])} ) G = wFork( q * ${glx(HEAT.light.coal.cell * HEAT.light.sizes.small[1])} * up + 59.0 );
  G.x = min( G.x, ${glx(HEAT.light.sizes.joint)} * min( abs( n - ${glx(HEAT.light.sizes.big[0])} ), abs( n - ${glx(HEAT.light.sizes.small[0])} ) ) );
  return G;
}
// (The Builder and the sheet critic on sheets 62 and 63, December 1. A LOCAL TRIAL, by day only.) The charred ground of his approved picture of the button left behind, at a place of the arena:
// rough char with a grain of a few px; cracks at four sizes, the widest 2 to 3.5 px wide in stretches with the crust's edge lit on the side that faces the light and in shade on the other, the
// finer ones in patches, so that the cells are of unlike size; embers of unlike shape in the cracks (and near the scorch's edge, edge 0 to 1) in short clusters; pale grit in uneven clusters.
// x: its grain, a factor round 1; y: how dark a crack lies there, 0 to 1; z: an ember, 0 to 1 (a dull red glow from about 0.4, orange from 0.62, a yellow heart from 0.8); w: pale grit, 0 to 1.
// glow: the soft red glow round an ember, 0 to 1. big: the wide and middle cracks alone. lit: the crust's edge by a wide crack, 1 where it faces the light, -1 where it lies in shade.
// heat: what is left of the finishing blast's heat in that ground, 0 to 1 (Brandon's note 013, item 13, December 1: after the blast ends the ground glows redder and hotter). At 0 the embers
// burn in short clusters only; the hotter, the more of the wide and middle cracks glow red from within and the wider their red halo, and a dull red lies on the crust between them in patches.
// Least at the Submit button, which stays the brightest warm thing and has no glow under it.
vec4 wChar( vec2 p, float edge, float heat, float place, out float big, out float lit, out float glow ) {
  float g = 0.4 * wNoise( p * 0.55 + 3.0 ) + 0.34 * wNoise( p * 1.15 + 17.0 ) + 0.26 * wNoise( p * 0.2 + 29.0 );
  float lump = 0.6 * wNoise( p * 0.045 + 51.0 ) + 0.4 * wNoise( p * 0.12 + 7.0 );
  vec2 q = p + 24.0 * ( vec2( wNoise( p * 0.019 + 3.0 ), wNoise( p * 0.019 + 19.0 ) ) - 0.5 ) + 9.0 * ( vec2( wNoise( p * 0.06 + 3.0 ), wNoise( p * 0.06 + 19.0 ) ) - 0.5 ) + 3.0 * ( vec2( wNoise( p * 0.23 + 7.0 ), wNoise( p * 0.23 + 43.0 ) ) - 0.5 );
  float keep = smoothstep( 0.28, 0.4, 0.6 * wNoise( p * 0.019 + 61.0 ) + 0.4 * wNoise( p * 0.05 + 13.0 ) );
  // (The Builder on sheets 65 and 66: the plates few and large, 100 to 200 film px, where his cells are about 30 to 60.) Wide: cells of about 28 px (56 film px), their cracks thin for the
  // most part and wide in places.
  vec3 wf = wFork( q * 0.036 + 5.0 );
  float cw = wf.x, cwLight = wCrack( ( q + vec2( -0.9, 1.2 ) ) * 0.036 + 5.0 );
  float ww = 0.012 + 0.2 * wNoise( p * 0.045 + 5.0 ) * wNoise( p * 0.017 + 77.0 );
  float wideC = ( 1.0 - smoothstep( ww, ww + 0.03, cw ) ) * keep;
  float lip = smoothstep( ww, ww + 0.03, cw ) * ( 1.0 - smoothstep( ww + 0.07, ww + 0.2, cw ) ) * keep;
  lit = lip * ( step( cwLight + 0.006, cw ) - step( cw + 0.006, cwLight ) );
  // (middle: cells of about 15 px, in patches, the crust's edge lit along them too; fine: about 8 px, in fewer patches; hairs: about 5 px, faint)
  float cm = wCrack( q * 0.066 + 31.0 ), cmLight = wCrack( ( q + vec2( -0.6, 0.8 ) ) * 0.066 + 31.0 );
  // (The sheet critic on sheet 68: plates of unlike size, large slabs toward the rim.) The finer cracks thin out away from the blast's track.
  float finer = mix( 0.12, 1.0, smoothstep( 0.05, 0.6, place ) );
  float medIn = smoothstep( 0.36, 0.5, 0.6 * wNoise( p * 0.026 + 91.0 ) + 0.4 * wNoise( p * 0.07 + 23.0 ) ) * finer;
  float med = ( 1.0 - smoothstep( 0.03, 0.085, cm ) ) * medIn;
  float lipM = smoothstep( 0.05, 0.085, cm ) * ( 1.0 - smoothstep( 0.12, 0.26, cm ) ) * medIn * ( 1.0 - wideC );
  lit = max( lit, 0.0 ) + 0.7 * lipM * step( cmLight + 0.008, cm ) - max( -lit, 0.7 * lipM * step( cm + 0.008, cmLight ) );
  float fine = ( 1.0 - smoothstep( 0.025, 0.1, wCrack( q * 0.12 + 47.0 ) ) ) * smoothstep( 0.48, 0.6, 0.6 * wNoise( p * 0.03 + 15.0 ) + 0.4 * wNoise( p * 0.08 + 57.0 ) );
  float hairs = ( 1.0 - smoothstep( 0.03, 0.11, wCrack( q * 0.19 + 53.0 ) ) ) * smoothstep( 0.3, 0.5, 0.6 * wNoise( p * 0.033 + 5.0 ) + 0.4 * wNoise( p * 0.09 + 67.0 ) );
  fine *= finer; hairs *= finer;
  big = max( wideC, 0.8 * med );
  // (dark pits and pale grit: grains of unlike shape, no grid; the grit in uneven clusters)
  float pit = smoothstep( 0.84, 0.93, wNoise( p * 1.05 + 59.0 ) );
  float grit = smoothstep( 0.8, 0.9, wNoise( p * 0.95 + 13.0 ) ) * smoothstep( 0.5, 0.68, 0.6 * wNoise( p * 0.06 + 3.0 ) + 0.4 * wNoise( p * 0.17 + 47.0 ) );
  // (the crust is rough: lit and shaded in the small as by a low light, at two sizes)
  vec2 sun = vec2( -0.7, 0.9 );
  float relief = 1.9 * ( wNoise( ( p + sun ) * 0.4 + 3.0 ) - wNoise( ( p - sun ) * 0.4 + 3.0 ) ) + 1.1 * ( wNoise( ( p + 2.2 * sun ) * 0.13 + 31.0 ) - wNoise( ( p - 2.2 * sun ) * 0.13 + 31.0 ) );
  // Embers (the Builder on sheet 63: a red-orange glow that lies INSIDE the cracks, uneven, brightest at the forks; not beads in rows). Only in clusters of a few tens of px: there the wide and
  // the middle cracks glow red-orange from within, the glow reaching a few px onto the crust beside them; in the glow, bright pieces of unlike size where it is hottest, and at the forks of the
  // wide cracks. Never a long wire: a cluster ends, and within it the glow comes and goes.
  float dButton = length( max( abs( p - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
  float h = heat * ( 0.3 + 0.7 * smoothstep( 24.0, 130.0, dButton ) );
  float cluster = smoothstep( 0.55 - 0.34 * h, 0.69 - 0.3 * h, 0.6 * wNoise( p * 0.04 + 71.0 ) + 0.4 * wNoise( p * 0.1 + 37.0 ) );
  // (the critic on sheet 65: no unbroken glowing stretch over 25 film px: the glow comes and goes every 5 to 9 px along a crack)
  // (sheet 66 at FINAL: the red halo still ran unbroken for 120 film px. Lit stretches of 4 to 8 px with as much dark between, the halo broken with them.)
  float uneven = smoothstep( 0.52 - 0.3 * h, 0.66 - 0.24 * h, 0.6 * wNoise( p * 0.13 + 19.0 ) + 0.4 * wNoise( p * 0.31 + 3.0 ) );
  // (off the Submit button: none within 12 px of its box, so that none sits on its rim)
  float offButton = smoothstep( 12.0, 22.0, length( max( abs( p - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) ) );
  float coreW = ( 1.0 - smoothstep( ww, ww + 0.07, cw ) ) * keep, coreM = ( 1.0 - smoothstep( 0.035, 0.12, cm ) ) * medIn;
  float halo = max( ( 1.0 - smoothstep( ww, ww + 0.12 + 0.2 * h, cw ) ) * keep, 0.8 * ( 1.0 - smoothstep( 0.035, 0.19 + 0.24 * h, cm ) ) * medIn );
  float core = max( coreW, 0.85 * coreM );
  float fork = ( 1.0 - smoothstep( 0.03, 0.17, wf.y ) ) * keep;
  float hot = cluster * offButton;
  // (The sheet critic on sheet 68: three tones by place and by time. tone: 0 a deep red glow only, 1 orange pieces with a yellow heart in the widest seams. lives: no glow in the cold
  // outermost plates.)
  float tone = smoothstep( 0.3, 0.7, h ), lives = smoothstep( 0.05, 0.25, h );
  glow = hot * uneven * ( 0.3 * halo + 0.7 * core ) + 0.5 * hot * fork * halo * smoothstep( 0.2, 0.6, uneven + 0.4 * wNoise( p * 0.17 + 87.0 ) );
  // (the heat: the halo redder and stronger, and a dull red on the crust itself in patches of a few tens of px, uneven, never a flat field)
  // (The Builder on sheet 70: plainly redder and hotter at whole-frame size, not hairlines.) The crust itself glows a dull red where it is hot: everywhere a little, in patches strongly.
  glow = glow * lives * ( 1.0 + 1.5 * h ) + 1.1 * h * sqrt( h ) * offButton * ( 0.3 + 0.7 * smoothstep( 0.35, 0.7, 0.6 * wNoise( p * 0.05 + 111.0 ) + 0.4 * wNoise( p * 0.14 + 5.0 ) ) ) * ( 0.45 + 0.55 * wNoise( p * 0.6 + 23.0 ) ) * ( 1.0 - 0.6 * edge );
  float ember = hot * max( core * uneven * lives * mix( 0.5, 1.12, tone ), 0.9 * edge ) * ( 0.06 + 0.62 * wNoise( p * 1.5 + 41.0 ) + 0.5 * wNoise( p * 0.6 + 7.0 ) ) + 0.42 * hot * fork * coreW * lives * mix( 0.6, 1.3, tone );
  // (the critic on sheet 65: the approved's small single sparks.) Single sparks of half a px to a px, one place in twelve of 5 px, each anywhere in its place, in wide drifts: on the crust
  // and in the cracks alike.
  {
    vec2 sq = p / 5.0 + 71.0, si = floor( sq );
    float sr = 0.1 + 0.12 * wHash( si * 2.3 + 9.0 );
    float sd = distance( sq, si + 0.15 + 0.7 * vec2( wHash( si * 1.3 + 5.0 ), wHash( si * 3.1 + 2.0 ) ) );
    float drift = smoothstep( 0.38, 0.6, 0.6 * wNoise( p * 0.028 + 43.0 ) + 0.4 * wNoise( p * 0.08 + 61.0 ) ) * step( 0.8, wHash( si * 5.9 + 31.0 ) ) * offButton;
    ember = max( ember, 0.78 * drift * ( 1.0 - smoothstep( sr * 0.6, sr, sd ) ) );
    glow = max( glow, 0.5 * drift * ( 1.0 - smoothstep( sr, sr + 0.3, sd ) ) );
  }
  // (The Builder on sheet 64: not one even grey brown like dried mud: black soot patches, and a pale ash dusting with fine specks. The critic on sheet 65: hairline cracks across the plates;
  // where he kneels a grey ash dusting on the plate tops that lets the cracks run dark through it, with no edge.) Soot: blotches of a few tens of px, near black. Ash: a pale grey dust on
  // the crust and never in a crack, in soft patches, thicker within about 150 px of the place he kneels, falling off evenly.
  // (Sheets 65 and 66: a paler slab with a seen edge under the arrow, a tan patch. MEASURED by switch draws: this ash where it met the dark ring round the button.) It lies plate by plate,
  // thick on one and thin on the next, weaker and wider than it was, and a cool grey; the ring round the button falls off softly, with no edge.
  float sootK = smoothstep( 0.5, 0.75, 0.6 * wNoise( p * 0.03 + 27.0 ) + 0.4 * wNoise( p * 0.085 + 9.0 ) );
  float cracked = max( max( wideC, 0.8 * med ), max( 0.7 * fine, max( 0.6 * hairs, 0.75 * pit ) ) );
  // (The sheet critic on sheet 68: every limb of the arrow reads whole, a paler ground behind it.) By the line he walks and the place he kneels, not by the place alone.
  float dusted = ( 0.55 + 0.45 * wNoise( p * 0.7 + 5.0 ) ) * ( 0.35 + 1.0 * wf.z ) * ( 1.0 - cracked );
  float ash = 0.3 * smoothstep( 0.5, 0.8, 0.6 * wNoise( p * 0.035 + 83.0 ) + 0.4 * wNoise( p * 0.1 + 15.0 ) ) * ( 1.0 - sootK ) * dusted;
  // (The sheet critic on sheet 70: the pale ash behind his limbs is withdrawn. Where he walks and kneels the ground is the join's own, kept.ts; no pale patch of this ground lies round it.)
  return vec4( ( 0.15 + 1.7 * g ) * ( 0.8 + 0.4 * lump ) * ( 1.0 + 0.5 * relief ) * ( 1.0 - 0.6 * sootK ), cracked, ember, max( grit, ash ) );
}
// The colour of an ember of that ground: a dull red glow, an orange piece, a yellow heart in the larger.
// The colour of that char by day, before its grain.
const vec3 W_CHAR = vec3( 0.05, 0.039, 0.035 );
const vec3 W_ASH = vec3( 0.37, 0.39, 0.41 );
// The char's colour at a brightness x (its grain, a factor round 1). (Sheets 65 and 66: a tan patch at the lower left of the button. MEASURED by switch draws: the char itself where no soot
// lay on it, its brown seen pale.) A warm near black where it is dark; where it is bare of soot and catches the light, a grey and not a tan.
vec3 wRock( float x ) { vec3 c = W_CHAR * x; return mix( c, vec3( dot( c, vec3( 0.3333 ) ) ) * vec3( 0.97, 1.0, 1.03 ), smoothstep( 0.8, 1.6, x ) ); }
vec3 wEmber( float e, float glow ) { return vec3( 0.8, 0.06, 0.008 ) * glow + vec3( 1.0, 0.22, 0.03 ) * smoothstep( 0.58, 0.72, e ) + vec3( 0.55, 0.5, 0.12 ) * smoothstep( 0.86, 0.98, e ); }
// The same as it cools (k, 0 to 1): the yellow heart goes first, then the orange piece; the deep red glow stays.
vec3 wEmberCool( float e, float glow, float k ) { return vec3( 0.8, 0.06, 0.008 ) * glow + vec3( 1.0, 0.22, 0.03 ) * smoothstep( 0.58, 0.72, e ) * ( 1.0 - 0.9 * k ) + vec3( 0.55, 0.5, 0.12 ) * smoothstep( 0.86, 0.98, e ) * ( 1.0 - k ); }
// How far a place of the hot ground has crusted over at a heat (HEAT.light.by, isles): 0 while it is as hot as on 10106, 1 from 10238's heat on; each place turns at its
// own moment between the two, a low noise over the plates says when, so that the crust comes as dark islands that grow and join, not as a cross-fade.
// A pool of melt in the hot ground: 1 in it, 0 on the ground between the pools; its edge torn by a finer noise and a few px wide.
// (HEAT.light.lump.) How much of its glow a glowing lump of the coals shows at a place: nothing on its crust (by its joints and in the corners where three lumps
// meet), all of it in its heart. F: wFork of the place (x: to the nearest joint, y: to the nearest corner, z: the lump's number).
float wLumpHeart( vec3 F, vec2 p ) {
  float d = min( F.x, ${glx(HEAT.light.lump.round)} * F.y ) + ${glx(HEAT.light.lump.rag)} * ( wNoise( p * 0.5 + 83.0 ) - 0.5 );
  float rim = mix( ${glx(HEAT.light.lump.rim[0])}, ${glx(HEAT.light.lump.rim[1])}, fract( F.z * 13.7 + 0.11 ) );
  return smoothstep( rim, rim + ${glx(HEAT.light.lump.soft)}, d ) * mix( ${glx(HEAT.light.lump.grade[0])}, 1.0, smoothstep( rim, rim + ${glx(HEAT.light.lump.grade[1])}, d ) );
}
float wPoolN( vec2 p ) {
  return 0.65 * wNoise( p * 0.024 + 17.0 ) + 0.35 * wNoise( p * 0.07 + 3.0 ) + ${glx(HEAT.light.crust.tear[0])} * ( wNoise( p * ${glx(HEAT.light.crust.tear[1])} + 5.0 ) - 0.5 ) + ${glx(HEAT.light.crust.tear[2])} * ( wNoise( p * ${glx(HEAT.light.crust.tear[3])} + 9.0 ) - 0.5 );
}
float wPool( vec2 p ) { return 1.0 - smoothstep( ${glx(HEAT.light.crust.pool[0])}, ${glx(HEAT.light.crust.pool[1])}, wPoolN( p ) ); }
float wCrusted( vec2 p, float heat ) {
  float turnT = clamp( ( ${glx(HEAT.cool[0])} - heat ) / ${glx(HEAT.cool[0] - HEAT.light.by[0])}, 0.0, 1.0 );
  float n = 0.65 * wNoise( p * 0.021 + 91.0 ) + 0.35 * wNoise( p * 0.083 + 47.0 );
  float turnAt = mix( ${glx(HEAT.light.crust.early[0])} + ${glx(HEAT.light.crust.early[1])} * n, ${glx(HEAT.light.crust.late[0])} + ${glx(HEAT.light.crust.late[1])} * n, wPool( p ) );
  return smoothstep( turnAt - ${glx(HEAT.light.crust.soft)}, turnAt + ${glx(HEAT.light.crust.soft)}, turnT * ( 1.0 + 2.0 * ${glx(HEAT.light.crust.soft)} ) );
}
// How dark that ground is for the button: darkest in a ring that hugs the Submit button's box, as in his approved picture; paler ash where the arrow kneels, so that its black limbs read on it
// (the Builder, December 1). A factor.
float wRing( vec2 p ) {
  float d = length( max( abs( p - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
  float ring = 1.0 - smoothstep( 2.0, 90.0, d + 16.0 * ( wNoise( p * 0.06 + 3.0 ) - 0.5 ) );
  // (The sheet critic on sheet 70: the button sat in a cold near-black hole. Under the button and round it the ground is the join's own, kept.ts; this ground is not darkened toward it.)
  return 1.0 - 0.0 * ring;
}
`

// (The Builder, 4:2x PM MT, December 1: the reach of this ground by day as one export the arena's layer can read.) How the edge of the day's scorch is torn, px added to a place's distance from
// the blast's line: tongues that lie along the line, broken finely. And the reach itself: how far inside the edge of the day's scorch a place lies, px (below nothing: outside it). p: the
// arena's frame (page x - 960, 540 - page y). blast: the blast's line, where it begins and ends (REACH.blast). lip: REACH.day's second number. day: how far the day is back, 0 to 1.
const REACH_FN = /* glsl */ `
// (Its noise is made of whole numbers only, so that it comes out the same in a shader and in the page's own code: tornAt and reachOf below are these two, line for line.)
// (half a step is added before each remainder is taken, so that a division that comes out a hair under a whole number cannot change it)
float wModI( float a, float b ) { return floor( mod( a + 0.5, b ) ); }
float wHashI( vec2 i ) { return wModI( wModI( i.x * 37.0 + i.y * 57.0, 251.0 ) * ( wModI( i.x * 13.0 + i.y * 91.0, 241.0 ) + 7.0 ), 256.0 ) / 256.0; }
float wNoiseI( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( wHashI( i ), wHashI( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHashI( i + vec2( 0.0, 1.0 ) ), wHashI( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float wTorn( vec2 p, float along, float acr, float day ) {
  float tongue = 0.62 * wNoiseI( vec2( along * 0.022, acr * 0.06 ) + 13.0 ) + 0.38 * wNoiseI( vec2( along * 0.05, acr * 0.13 ) + 29.0 );
  return ${glf(BAND.step)} * clamp( ( tongue - 0.5 ) * 2.1, -0.5, 0.5 ) + 8.0 * ( wNoiseI( p * 0.09 + 61.0 ) - 0.5 ) + 7.0 * ( wNoiseI( p * 0.45 + 83.0 ) - 0.5 ) * day;
}
float wReach( vec2 p, vec4 blast, float lip, float day ) {
  vec2 dv = blast.zw - blast.xy, n = normalize( dv ), mid = vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} );
  float dt = clamp( dot( p - blast.xy, dv ) / max( 1.0, dot( dv, dv ) ), 0.0, 1.0 );
  float along = dot( p - mid, n ), acr = dot( p - mid, vec2( -n.y, n.x ) );
  float taper = pow( max( 0.0, 1.0 - abs( along ) / ( along < 0.0 ? ${glf(BAND.reach[0])} : ${glf(BAND.reach[1])} ) ), ${glf(BAND.power)} );
  return ( lip + ${glf(BAND.more)} * taper ) * ${BAND.edge.toFixed(2)} - ( distance( p, blast.xy + dv * dt ) + wTorn( p, along, acr, day ) );
}
`
// The hole. Its body lies below the floor; each corner is drawn where the eye's ray through it crosses the floor (the same place in the picture, the floor's own depth),
// so the floor does not hide it and whatever stands in front still does. A pixel whose ray does not pass through the mouth is thrown away: only what the mouth lets be seen is seen.
// aC: the mouth's middle (x, y), its radius or half width, the film frame it is made. aD: for a hole its heading, its stretch, cooling seconds, what stays lit; for the trench the unit across it, cooling seconds, what stays lit.
// aAmp, aPh: a hole's own outline. aS: how deep the corner lies (0 rim to 1 bed) and how the room's light falls on it.
const HOLE_VERTEX = /* glsl */ `
uniform vec3 uEye;
uniform float uLift;
uniform float uFrame;
attribute vec4 aC;
attribute vec4 aD;
attribute vec4 aAmp;
attribute vec4 aPh;
attribute vec2 aS;
varying vec2 vX;
varying vec2 vP;
varying vec4 vC;
varying vec4 vD;
varying vec4 vAmp;
varying vec4 vPh;
varying vec2 vS;
varying float vFlat;
uniform vec4 uFlat;
uniform vec4 uBlast;
uniform vec2 uFill;
void main() {
  vec3 at = position;
  vFlat = 0.0;
#ifndef TRENCH
  // (The Builder and the boss helper, 2:56 PM MT: from the fire the ground he walks and kneels on is flat. uFlat: the kneel spot, the radius round it, the film frame of the fire.)
  // A crater that reaches into that round is laid flat by the blast: no hollow, its cracks and scorch stay.
  vFlat = step( distance( aC.xy, uFlat.xy ), uFlat.z + aC.z ) * smoothstep( 0.0, 14.0, uFrame - uFlat.w );
  // (The Builder, 3:21 and 3:46 PM MT: the round disc with a ring above the button goes.) A crater within uFill.x px of the blast's line is laid flat by it too, uFill.y frames after the fire.
  vec2 way = uBlast.zw - uBlast.xy;
  float on = clamp( dot( aC.xy - uBlast.xy, way ) / max( 1.0, dot( way, way ) ), 0.0, 1.0 );
  vFlat = max( vFlat, step( distance( aC.xy, uBlast.xy + way * on ), uFill.x ) * smoothstep( 0.0, 14.0, uFrame - uFlat.w - uFill.y ) );
  at.z *= 1.0 - vFlat;
#endif
#ifdef FURROW
  // (The Builder, 1:17 PM MT: the bed deepening for as long as the beam burns.) aD.z, aD.w are the bed's cooling numbers; aAmp.z: the share of its depth the cut has when the head passes.
  at.z *= mix( aAmp.z, 1.0, smoothstep( 0.0, 1.0, ( uFrame - aC.w ) / max( 1.0, aAmp.x - aC.w ) ) );
#endif
  float t = ( uEye.z - uLift ) / max( 1e-3, uEye.z - at.z );
  vec3 x = uEye + ( at - uEye ) * t;
  vX = x.xy;
  vP = position.xy;
  vC = aC; vD = aD; vAmp = aAmp; vPh = aPh; vS = aS;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( x, 1.0 );
}
`
const HOLE_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
varying vec2 vX;
varying vec2 vP;
varying vec4 vC;
varying vec4 vD;
varying vec4 vAmp;
varying vec4 vPh;
varying vec2 vS;
varying float vFlat;
uniform float uCool;
uniform float uHeat;
${LAVA}
${REACH_FN}
// (The Builder, 1:28 and 2:09 PM MT: ONE channel from the arrow's place through the button's place, the craters second to it, fewer glowing patches elsewhere.)
// How far the finishing blast has put out what glowed at a place before it fired: all of it near the beam's line, none beyond its reach.
uniform float uBeam;
uniform vec4 uBlast;
uniform vec3 uBlastK;
uniform vec4 uBeamAt;
uniform vec4 uBeamWay;
uniform float uLipFrom;
uniform float uLipLong;
uniform float uFront;
float wQuench( vec2 p, float born ) {
  vec2 v = uBlast.zw - uBlast.xy;
  float t = clamp( dot( p - uBlast.xy, v ) / max( 1.0, dot( v, v ) ), 0.0, 1.0 );
  return uBlastK.x * step( born, uBlastK.z - 0.5 ) * smoothstep( uBlastK.y, uBlastK.y * 0.45, distance( p, uBlast.xy + v * t ) );
}
${keptGlsl()}
${paneGlsl()}
void main() {
  float age = ( uFrame - vC.w ) / 60.0;
  if ( age < 0.0 ) discard;
  vec2 d = vX - vC.xy;
  float grain = 0.75 + 0.5 * wNoise( vP * 0.7 );
#ifdef TRENCH
#ifdef FURROW
  // The furrow's mouth: its two wandering lips (vPh.x, vPh.y: px from its middle on either side).
  float across = dot( d, normalize( vD.xy ) );
  if ( across > vPh.y || across < -vPh.x ) discard;
#else
  if ( abs( dot( d, normalize( vD.xy ) ) ) > vC.z ) discard;
#endif
#ifdef FURROW
  float bed = smoothstep( 0.86, 0.94, vS.x );
#else
  float bed = smoothstep( 0.5, 0.95, vS.x );
#endif
  float crust = wNoise( vP * 0.13 );
  // White and yellow only at the head, a third of a second behind the beam; then orange; then a dull red under a black crust, for good.
  float head = exp( -age / 0.2 );
  float warm = exp( -age / 1.3 );
  float tBed = max( head, max( 0.6 * warm * ( 0.5 + 0.5 * crust ), vD.w * 0.42 * smoothstep( 0.35, 0.8, crust ) ) );
  float tWall = max( 0.9 * head, 0.52 * warm + 0.2 * vD.w );
  float wallLight = 1.0;
#ifndef FURROW
  // The swept beam's old trench near the finishing beam's line is blown out by it as the craters are.
  { float quench = wQuench( vX, vC.w ); tBed *= 1.0 - 0.86 * quench; tWall *= 1.0 - 0.8 * quench; }
#endif
#ifdef FURROW
  // The finishing blast's furrow. vAmp.x: the film frame the beam goes out; vAmp.y: the seconds the bed cools in after it.
  // While the beam burns the bed is white-hot; then orange, cooling to a dull red under a broken black crust.
  float since = ( uFrame - vAmp.x ) / 60.0;
  // (The Builder, 11:26 AM MT: depth before glow. Brightest in the 30 frames after the beam, a dull red crust with thin glowing veins by two and a half seconds; never a flat orange fill.)
  float left = since < 0.0 ? 1.0 : vD.w + ( 1.0 - vD.w ) * exp( -max( 0.0, since - 0.2 ) / vAmp.y );
  float plates = 0.6 * wNoise( vP * 0.045 ) + 0.4 * wNoise( vP * 0.13 + 7.0 );
  // Rubble on the bed: broken pieces of the floor that fell in, in heaps; no vein runs over a piece.
  float rub = smoothstep( 0.6, 0.66, wNoise( vP * 0.05 + 9.0 ) ) * smoothstep( 0.3, 0.5, wNoise( vP * 0.017 + 2.0 ) );
  // The veins: thin, in patches, orange while the bed is hot, a dull red by two and a half seconds.
  float joint = ( 1.0 - smoothstep( 0.0, 0.025 + 0.3 * left * left, abs( plates - 0.5 ) ) ) * ( 0.2 + 0.8 * smoothstep( 0.3, 0.62, wNoise( vP * 0.011 + 5.0 ) ) ) * ( 1.0 - rub );
  tBed = since < 0.0 ? 1.0 : left * left * ( 0.1 + 0.6 * smoothstep( 0.35, 0.8, crust ) ) * ( 1.0 - 0.7 * rub ) + ( 0.2 + 0.7 * left ) * joint;
  tWall = since < 0.0 ? 0.95 : 0.8 * left * left;
  // (The Builder, 3:08 PM MT: where he walks and kneels a scorched, cracked trough with low torn lips, not a pit. vAmp.w: the share of the full depth the cut has here.)
  // The shallow trough has no molten bed and no lit walls once the beam is gone: a black scorched bed, its cracks glowing and then dull red, the rubble on it.
  float trough = 1.0 - smoothstep( 0.1, 0.45, vAmp.w );
  if ( since >= 0.0 ) { tBed = mix( tBed, ( 0.16 + 0.6 * left ) * joint, trough ); tWall *= 1.0 - trough; }
  wallLight = since < 0.0 ? 1.0 : smoothstep( 0.1, 0.6, left );
  // (The Builder and the sheet critic on sheets 65 and 66, December 1: a tan wash at the lower left of the button, a paler slab with a seen edge under the arrow. MEASURED by switch draws:
  // it was this trough's own night glow, its wide dull veins still warm under the day's ground.) By day the night's bed glow and veins are out: the charred ground and its own embers alone.
  if ( since >= 0.0 ) { tBed *= 1.0 - uDay.x; tWall *= 1.0 - uDay.x; wallLight *= 1.0 - uDay.x; }
#endif
#else
  float c = cos( vD.x ), s = sin( vD.x );
  vec2 q = vec2( ( d.x * c + d.y * s ) / vD.y, d.y * c - d.x * s );
  float th = atan( q.y, q.x );
  float edge = vC.z * ( 1.0 + vAmp.x * cos( th - vPh.x ) + vAmp.y * cos( 2.0 * th - vPh.y ) + vAmp.z * cos( 3.0 * th - vPh.z ) + vAmp.w * cos( 5.0 * th - vPh.w ) );
  if ( length( q ) > edge * min( 1.0, 0.4 + age * 10.0 ) ) discard;
  float bed = smoothstep( 0.6, 0.82, vS.x );
  vec2 rp = vP + vec2( 0.0, fract( vC.w * 0.013 ) * 400.0 );
  // Broken rock: lumps of two sizes, darker where a lump stands up; the glow lies between them and falls off toward the rim.
  float rock = 0.6 * wNoise( rp * 0.21 ) + 0.4 * wNoise( rp * 0.57 );
  float fall = 1.0 - smoothstep( 0.15, 0.95, length( q ) / max( 1.0, edge ) );
  float core = smoothstep( 0.86, 1.0, vS.x );
  float heat = vD.w + ( 1.0 - vD.w ) * exp( -age / vD.z );
  float flash = exp( -age / ( 0.3 * vD.z ) );
  // A dark crust with veins that stay lit and a core that is the last to cool; by day nothing of it burns brighter than orange.
  float tBed = min( 0.75 + 0.25 * uNight, ( 0.2 + 0.8 * heat ) * fall * ( 0.25 + 0.75 * smoothstep( 0.3, 0.75, rock ) ) + 0.5 * heat * core * fall + flash * ( 0.35 + 0.65 * core ) );
  float tWall = 0.34 + 0.3 * heat;
  float wallLight = 0.3 + 0.7 * heat;
  // An older crater near the finishing beam's line is blown out by it: a dark bowl with a few dull veins.
  float quench = wQuench( vC.xy, vC.w );
  grain *= 1.0 - 0.8 * quench;
  tBed *= 1.0 - 0.86 * quench;
  tWall *= 1.0 - 0.8 * quench;
  wallLight *= 1.0 - 0.8 * quench;
#endif
  // (The Builder, 3:21 PM MT: after the cooling these places are dark crust with a few embers, not fields of light; from 10069 the Submit button is the brightest warm thing.)
  float alive = 1.0 - uCool;
  tBed *= alive; tWall *= alive; wallLight *= alive;
  // The wall: a thin pale lip where the page's ceramic broke, then the dark under it, lit by the room on one side and, low down, by its own bed.
#ifdef FURROW
  // (From above the cut is drawn by its two lips: the pale broken edge of the floor on both sides of a dark channel.)
  // (The Builder, 2:09 PM MT: a bright torn edge on the lips.) While the beam burns the broken edge of the floor takes its light: blue-white, on both lips.
  // (The Builder, 6:45 PM MT: the pale lips go; the lips are broken slab edges, scorched dark toward the cut.) Pale only in the beam's own light; once it is out, a scorched broken edge.
  vec3 lipCol = mix( vec3( 0.1, 0.088, 0.078 ) * ( 0.65 + 0.7 * wNoise( vP * 0.3 + 2.0 ) ), vec3( 0.52, 0.5, 0.47 ), uBeam ) + vec3( 0.5, 0.68, 1.05 ) * uBeam;
#elif defined( TRENCH )
  vec3 lipCol = vec3( 0.2, 0.175, 0.155 );
#else
  vec3 lipCol = vec3( 0.56, 0.55, 0.53 );
#endif
#ifdef FURROW
  // Two walls of broken ceramic: the one that faces the room's light pale, the other in shade, both darker toward the bed, with the layers of the floor showing.
  // (The Builder, 11:50 AM MT: a dark, deep channel; its walls in shade on one side and lit from the glow at the bottom on the other.)
  float layer = 0.84 + 0.16 * step( 0.5, fract( vS.x * 3.0 + 1.1 * wNoise( vP * 0.05 ) ) );
  float block = 0.65 + 0.7 * wNoise( vP * 0.045 + 3.0 );
  // (The Builder, 2:56 PM MT: a dark bed, torn pale lips. From above the walls stood paler than the scorched ground round them and the cut read as a grey lump: MEASURED 93, 77, 68 of 255 against 17, 13, 12. The walls are dark now, darker toward the bed.)
  // (The trough's low lips are torn and pale over half their slope, in pieces: the broken edge of the page's ceramic, seen from above.)
  float tear = wNoise( vP * 0.21 + 4.0 );
  float lipTo = mix( 0.09 + 0.16 * tear, 0.3 + 0.5 * tear, trough );
  vec3 wall = mix( lipCol * mix( 1.0, 0.75 + 0.5 * wNoise( vP * 0.5 ), trough ), vec3( 0.034, 0.03, 0.027 ) * ( 1.0 + 1.5 * uDay.x ) * layer * block * ( 1.0 - 0.85 * smoothstep( 0.05, 0.7, vS.x ) * ( 1.0 - 0.5 * uDay.x ) ), smoothstep( lipTo * 0.6, lipTo, vS.x ) ) * mix( vS.y, 0.6 + 0.4 * vS.y, trough ) * ( 0.35 + 0.65 * uDim );
  // (The Builder, 12:38 PM MT: two walls lit from below by the furrow's glow.) Both walls take the bed's light, strongest at their foot; the wall in shade has nothing else.
  // (Not a flat orange face: the light climbs the wall from its foot and dies within the lower half, broken by the wall's own blocks and layers.)
  // (The Builder, 7:38 PM MT: the bed right of the button as rock, not an orange-brown strip; the trough left of the button without its dark outline, widening into the band.)
  // By day the cut's ground is charred rock in blocks, bed and trough alike; the trough's low walls are that rock too, so it has no outline and lies in the band as its cracked middle.
  // (The Builder and the sheet critic on sheet 62, December 1. A LOCAL TRIAL.) The same charred ground as the band's, so that bed and band are one scorch: grain, a web of fine cracks, pale grit,
  // darkest in a ring round the button.
  float bigDay, litDay, glowDay;
  // (The sheet critic, 12:33 PM MT, December 2, on sheets 83k and 83l: \"red soft stain with a pale crack on the flat grey band in the east\", \"paint on a slab's top,
  // forbidden\"; \"the stain out\". MEASURED by layers hidden on 10250: it was this bed's own dull red, the cut's bed past the button still at the blast's heat while the
  // ground beside it had crusted.) The bed crusts over with the ground beside it, place by place (wCrusted): crusted, it keeps HEAT.light.bedLeft of its heat, a few embers
  // in its cracks and no red on the crust.
  vec4 charDay = wChar( vX, 0.0, ${HEAT_OFF ? '0.0' : 'min( 1.0, 1.3 * uHeat ) * wPaneOut( vX )'} * mix( 1.0, ${glx(HEAT.light.bedLeft)}, wCrusted( vX, uHeat ) ), 1.0, bigDay, litDay, glowDay );
  vec3 rockDay = wRock( charDay.x ) * ( 1.0 - 0.7 * min( 1.0, glowDay ) ) * wRing( vX ) * ( 1.0 - 0.82 * charDay.y ) * ( 1.0 + ( litDay > 0.0 ? 0.85 : 0.35 ) * litDay );
  rockDay = mix( rockDay, W_ASH, min( 0.5, 0.13 * charDay.w ) );
  // (The sheet critic on sheet 62 and the Builder: a pale strip at the upper left of the arrow.) Before the button, where the cut is the shallow trough, its lip is that rock too by day: it
  // stood as a pale strip in the scorch.
  float before = 1.0 - smoothstep( -30.0, 10.0, dot( vX - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), normalize( uBlast.zw - uBlast.xy ) ) );
  wall = mix( wall, rockDay * ( 0.8 + 0.2 * vS.y ), max( trough, before ) * uDay.x * ( 1.0 - uBeam ) );
  wall += vec3( 0.95, 0.27, 0.04 ) * ( 1.0 - 0.92 * uDay.x ) * alive * ( 1.0 - trough ) * ( since < 0.0 ? 0.0 : 0.05 + 0.95 * left ) * pow( smoothstep( 0.22, 0.98, vS.x ), 1.7 ) * ( 0.7 + 0.3 * smoothstep( 0.1, 0.8, vS.y ) ) * layer * clamp( block * block, 0.25, 1.4 );
#else
  vec3 wall = mix( lipCol, vec3( 0.15, 0.13, 0.12 ) * 0.6, smoothstep( 0.0, 0.16, vS.x ) ) * vS.y * grain * uDim;
#endif
  wall += wLava( tWall ) * wallLight * smoothstep( 0.12, 0.9, vS.x ) * ( 0.5 + 0.5 * uNight );
  vec3 floorCol = wLava( tBed ) * ( 1.0 + 0.5 * uNight );
#ifdef FURROW
  // (The Builder, 2:56 and 3:21 PM MT: a dark bed; ONE dark channel. MEASURED from above at 10106: the cold bed stood brown, 75, 58, 51 of 255, on scorched ground of 17, 13, 12. A cold bed has no warm base colour now: black crust, its veins, the rubble.)
  floorCol *= smoothstep( 0.02, 0.12, tBed );
  // The crust itself: dark broken plates, in the shade of the near wall on that side.
  floorCol += ( vec3( 0.0045, 0.004, 0.0036 ) * ( 0.3 + 1.4 * plates ) + vec3( 0.075, 0.068, 0.062 ) * rub * ( 0.45 + 0.55 * wNoise( vP * 0.4 ) ) ) * clamp( vS.y * 1.3, 0.1, 1.0 ) * ( 0.35 + 0.65 * uDim ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) )
    // (By day the night's crust and its heaps of rubble are out: they lay on the day's charred ground as smooth pale patches with an edge.)
    * ( 1.0 - uDay.x );
  // (The Builder, 6:45 PM MT: the bed is charred rock one can see by day: dark grey, rough, with embers glowing in its cracks. Not flat black: a bed, not a hole.)
  // (The Builder and the sheet critic, December 1, on 10250: no print of flat cells with a contour line each, no orange wires. A LOCAL TRIAL.) The cracks of the bed are straight broken joints
  // that meet at angles, hair thin, seen only in short pieces with whole rock between; the rock itself matt and rough.
  float bedJoint = wCrack( vP * 0.028 + 3.0 + 0.12 * vec2( wNoise( vP * 0.07 + 3.0 ), wNoise( vP * 0.07 + 19.0 ) ) );
  float bedPiece = smoothstep( 0.5, 0.64, 0.6 * wNoise( vP * 0.022 + 31.0 ) + 0.4 * wNoise( vP * 0.06 + 47.0 ) );
  float bedCrack = ( 1.0 - smoothstep( 0.012, 0.04, bedJoint ) ) * bedPiece;
  floorCol += rockDay * uDay.x * clamp( vS.y * 1.3, 0.6, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
#endif
#ifdef FURROW
  // (The Builder, 5:16 PM MT: ONE channel through the button by day too, with embers in it.) A few small embers in the cold bed, dull and slowly breathing, in drifts with dark between:
  // far below the Submit button's own light, which stays the brightest warm thing.
  vec3 embers;
  {
    float drift = smoothstep( 0.36, 0.62, wNoise( vX * 0.035 + 9.0 ) );
    float ember = smoothstep( 0.8, 0.9, wNoise( vX * 0.42 + 41.0 ) ) * drift;
    // (The Builder, December 1, on sheet 62: by day many small bright pieces in short clusters along the cracks, never a long wire and no loop under the button.) By day the night's dull dots are out
    // and the shared ground's embers burn: dots, each under a px or two.
    embers = vec3( 0.78, 0.24, 0.04 ) * ember * ( 1.0 - uDay.x ) * ( 0.6 + 0.4 * sin( uFrame * 0.06 + vX.x * 0.21 + vX.y * 0.13 ) ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
    embers += wEmber( charDay.z, glowDay ) * uDay.x * ( 0.85 + 0.15 * sin( uFrame * 0.05 + vX.x * 0.3 + vX.y * 0.2 ) ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
    // (The Builder, 6:45 PM MT: the button sits in it with its glow under it.) The fallen button's own light on the bed round it.
    embers += vec3( 0.62, 0.2, 0.035 ) * 0.0 * uDay.x * ( 1.0 - smoothstep( 2.0, 24.0, length( max( abs( vX - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) ) ) );
  }
#endif
#ifndef FURROW
  // (The Builder, 4:05 PM MT: the ground follows the day.) By day the cold bed of a crater or a pit is grey rubble in shade, not a black blot on the pale floor.
  floorCol += vec3( 0.2, 0.19, 0.18 ) * ( 0.35 + 0.9 * wNoise( vP * 0.4 ) ) * ( 0.5 + 0.5 * wNoise( vP * 1.3 + 7.0 ) ) * uDay.x * clamp( vS.y * 1.3, 0.35, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
#endif
  vec3 col = mix( wall, floorCol, bed );
#ifdef FURROW
  // (on the bed and low on the walls, wherever the eye looks down into the cut)
  // (under the lens's glow by day, as the ground's: see HEAT.cap)
  embers = mix( embers, wCap( embers, ${glx(HEAT.cap)} ), uDay.x );
  col += embers * max( bed, smoothstep( 0.4, 0.75, vS.x ) );
#endif
#ifdef FURROW
  // (The Builder, 2:56 and 3:46 PM MT: the lip glows white-blue at the head of the beam as it travels, and runs ahead of it.) From the tear in front of the head back to uLipLong px behind it, on the torn lip only,
  // in pieces as the lip is torn; never one flat white (no white-outs).
  // (uFront: how far along the beam the ground has torn open: the head itself at first, then the slower tearing front behind it.)
  float behind = uFront - dot( vX - uBeamAt.xy, uBeamWay.xy );
  float headK = uBeam * step( uLipFrom, uFrame ) * ( 1.0 - smoothstep( 0.0, uLipLong, behind ) );
  col += vec3( 0.5, 0.78, 1.3 ) * headK * ( 1.0 - smoothstep( lipTo, lipTo * 2.2 + 0.12, vS.x ) ) * ( 0.45 + 0.9 * tear );
#endif
#ifdef FURROW
  // White-hot, but not one flat white: the melt shows its grain (no white-outs).
  // (The Builder, 3:46 PM MT: white-blue at the beam, not orange.)
  col = mix( col, vec3( 1.5, 1.95, 2.5 ) * ( 0.62 + 0.38 * smoothstep( 0.25, 0.75, crust ) ), bed * ( 1.0 - smoothstep( -0.05, 0.3, since ) ) );
#endif
#ifndef FURROW
  // (The Builder, 4:05 and 4:44 PM MT: a pale floor all over with ONE dark channel.) As the day comes back every hole but the channel reads as a shallow dent in the pale floor: its walls and its bed
  // the floor's own grey, a little darker toward the bed and on the side away from the light, with its grain. The channel alone stays black.
  col = mix( col, vec3( 0.66, 0.645, 0.62 ) * max( uDim, 0.3 ) * ( 0.5 + 0.45 * vS.y ) * ( 1.0 - 0.3 * smoothstep( 0.15, 0.9, vS.x ) ) * ( 0.85 + 0.3 * wNoise( vP * 0.4 ) ), uDay.x * 0.82
#ifdef TRENCH
    // (A crack or the swept beam's trench keeps a thin dark line down its middle: a crack in a pale floor, not a pale ribbon.)
    * ( 1.0 - 0.9 * smoothstep( 0.45, 0.8, vS.x ) )
#endif
  );
#ifdef TRENCH
  // (The Builder, 5:16 PM MT: no pale forked lines, nothing drawn across the pale slab; a few thin dark hairlines that leave the cut.)
  // As the day returns a crack or the swept beam's old trench gives the floor back, in grains. What stays is a hairline down its middle, broken, and only near the finishing beam's cut.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vX - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    float nearCut = 1.0 - smoothstep( 80.0, 210.0, distance( vX, uBlast.xy + bv * bt ) );
    float hair = step( abs( dot( d, normalize( vD.xy ) ) ), 1.3 ) * step( 0.5, nearCut * ( 0.55 + 0.9 * wNoise( vP * 0.04 + 3.0 ) ) );
    // (The Builder, 5:51 PM MT: nothing lies across the arrow or the words, dark or pale.) No hairline within HAIR_OFF.walk px of the line the arrow walks to the button, none within HAIR_OFF.words px of the words.
    {
      vec2 wa = vec2( ${glf(walkLine().from.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - walkLine().from.y)} ), wb = vec2( ${glf(walkLine().to.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - walkLine().to.y)} );
      float wt = clamp( dot( vX - wa, wb - wa ) / dot( wb - wa, wb - wa ), 0.0, 1.0 );
      hair *= step( ${glf(HAIR_OFF.walk)}, distance( vX, wa + ( wb - wa ) * wt ) );
      hair *= step( ${glf(HAIR_OFF.words)}, length( max( abs( vX - vec2( ${glf(WORDS.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - WORDS.y)} ) ) - vec2( ${glf(WORDS.half[0])}, ${glf(WORDS.half[1])} ), 0.0 ) ) );
    }
    if ( hair < 0.5 && wNoise( vP * 0.7 + 5.0 ) < uDay.x * 1.3 - 0.15 ) discard;
    col = mix( col, vec3( 0.035, 0.03, 0.028 ), hair * uDay.x );
  }
#endif
#ifndef TRENCH
  // (The Builder and the sheet critic on sheets 65 and 66, December 1: a paler slab with a seen edge under the arrow; a tan wash at the lower left of the button.) Inside the reach of the
  // day's scorch a crater or a pit is no pale dent: it gives way to the scorched ground in grains as the day returns, and by full day only that ground is seen there.
  if ( wReach( vX, uBlast, uDay.y, uDay.x ) > 0.0 && wNoise( vP * 0.7 + 5.0 ) < uDay.x * 1.3 - 0.15 ) discard;
#endif
#endif
#ifdef FURROW
  // (The Builder and the sheet critic on sheets 65 and 66, December 1: a paler slab with a seen edge under the arrow. MEASURED by a switch draw: it was this cut's own trough, mended pale by
  // day inside the round he kneels in.) The channel is the charred ground by day, in that round as everywhere: laid flat it is dark in the dark room only, and nothing of it is mended pale.
  col = mix( col, ( vec3( 0.012, 0.01, 0.009 ) + 0.05 * wall ) * ( 0.6 + 0.8 * grain ), vFlat * ( 1.0 - uDay.x ) );
#else
  // Laid flat by the finishing blast: scorched ground with its cracks, nothing pale, nothing lit.
  col = mix( col, ( vec3( 0.012, 0.01, 0.009 ) + 0.05 * wall ) * ( 0.6 + 0.8 * grain ), vFlat );
  // (The Builder, 4:05 PM MT: the ground outside the channel goes pale as the day comes back.) A crater the blast laid flat is then broken pale floor with dark joints, not a black disc.
  // Mottled and grainy, a few dark pits in it: no rings, no flat fill.
  float mendPit = smoothstep( 0.7, 0.86, wNoise( vP * 0.5 + 31.0 ) );
  vec3 mend = vec3( 0.6, 0.585, 0.56 ) * max( uDim, 0.3 ) * ( 0.62 + 0.3 * wNoise( vP * 0.045 + 11.0 ) + 0.22 * wNoise( vP * 0.9 ) ) * ( 1.0 - 0.55 * mendPit );
  col = mix( col, mend, vFlat * uDay.x * 0.9 );
  // And the mend gives way to the floor itself, in patches, so that by full day the floor there (and any word on it) is the room's own: a pale floor with one dark channel.
  if ( vFlat > 0.5 && wNoise( vP * 0.09 + 19.0 ) * 0.8 + wNoise( vP * 0.6 + 3.0 ) * 0.2 < uDay.x * 1.25 - 0.2 ) discard;
#endif
  // (kept.ts: where the join's ground is kept this one is not drawn. The channel goes out softly over it; a crater or a crack is this ground or the join's, in grains.)
#ifdef FURROW
  gl_FragColor = vec4( col, wKeptNew( vX ) );
#else
  if ( wKeptPick( vX, 0.04 ) > 0.5 ) discard;
  gl_FragColor = vec4( col, 1.0 );
#endif
}
`

export function holeStuff(trench: boolean, furrow = false): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uEye: { value: new THREE.Vector3(0, 0, 3000) }, uLift: { value: furrow ? 2.5 : 1 }, uFront: now.front, uDay: now.day, uFrame: now.frame, uDim: now.dim, uNight: now.night, uBlast: now.blast, uBlastK: now.blastK, uBeam: now.beam, uFlat: now.flat, uCool: now.cool, uHeat: now.heat, uFill: now.fill, uLipFrom: now.lipFrom, uBeamAt: now.beamAt, uBeamWay: now.beamWay, uLipLong: now.lipLong, uKept: keptNow, uPane: panesNow.at, uPaneSize: panesNow.size },
    vertexShader: HOLE_VERTEX, fragmentShader: HOLE_FRAGMENT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12
  })
  if (trench) m.defines = furrow ? { TRENCH: 1, FURROW: 1 } : { TRENCH: 1 }
  return m
}

// A hole's mesh reads where the eye is in its own frame before each drawing of it: every lens, every sample, every slab's tilt.
const inv = new THREE.Matrix4(), eye = new THREE.Vector3()
export function holeMesh(g: THREE.BufferGeometry, m: THREE.ShaderMaterial): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m)
  mesh.frustumCulled = false
  mesh.onBeforeRender = (_r, _s, camera): void => {
    eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv.copy(mesh.matrixWorld).invert())
    ;(m.uniforms.uEye!.value as THREE.Vector3).copy(eye)
    m.uniformsNeedUpdate = true
  }
  return mesh
}

// A flat mark on the floor. aCol: its colour without heat and how thick it lies. aLife: the film frame it is made, cooling seconds, how much of it glows (0 to 1), what stays lit for good.
const MARK_VERTEX = /* glsl */ `
attribute vec4 aCol;
attribute vec4 aLife;
varying vec4 vCol;
varying vec4 vLife;
varying vec2 vP;
void main() {
  vCol = aCol; vLife = aLife; vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`
// (The Builder, 3:23 PM MT, and the sheet critic on sheet 66, December 1: five or more small things lying on the crust with a shadow each: bolts, glass shards, a plate; none over 40 film px.
// A LOCAL TRIAL.) What the blast left lying by the button, by day, after the boss is gone: flat on the ground, each with a shadow to the lower right. Page px; `turn` rad; `size` px, its
// longest way (20 page px are 40 film px from above). None within THINGS_OFF px of the Submit button's outline, of the words, or of the arrow's walk and kneeling place (a test holds it).
export const THINGS_OFF = 70
export interface Thing { kind: 'bolt' | 'glass' | 'chip'; x: number; y: number; turn: number; size: number }
export const THINGS: readonly Thing[] = [
  { kind: 'bolt', x: 905, y: 536, turn: 0.55, size: 18 },
  { kind: 'glass', x: 858, y: 528, turn: 0.3, size: 17 },
  { kind: 'chip', x: 975, y: 536, turn: 1.1, size: 13 },
  { kind: 'bolt', x: 962, y: 472, turn: 2.5, size: 16 },
  { kind: 'glass', x: 791, y: 492, turn: 2.1, size: 14 },
  { kind: 'chip', x: 850, y: 476, turn: 4.0, size: 11 },
  { kind: 'chip', x: 1175, y: 600, turn: 5.2, size: 14 },
  { kind: 'bolt', x: 1152, y: 731, turn: 1.9, size: 18 },
  { kind: 'glass', x: 1200, y: 520, turn: 0.2, size: 15 },
  { kind: 'glass', x: 900, y: 765, turn: 3.6, size: 16 },
  { kind: 'chip', x: 1235, y: 690, turn: 2.9, size: 12 }
]
// The four corners of a shard or a chip about its middle (arena frame, y up): an uneven four-sided shape, no two alike.
export function thingCorners(t: Thing, n: number): [number, number][] {
  const hh = (k: number): number => { const v = Math.sin((n + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
  return [0.3, 1.75, 3.3, 4.85].map((a, k) => { const r = (t.size / 2) * (0.5 + 0.5 * hh(k)), b = a + t.turn + 0.5 * (hh(k + 7) - 0.5); return [Math.cos(b) * r, Math.sin(b) * r] as [number, number] })
}
const THINGS_GLSL = /* glsl */ `
void wSide( vec2 p, vec2 vi, vec2 vj, inout float d, inout float s ) {
  vec2 e = vj - vi, w = p - vi, b = w - e * clamp( dot( w, e ) / dot( e, e ), 0.0, 1.0 );
  d = min( d, dot( b, b ) );
  bvec3 c = bvec3( p.y >= vi.y, p.y < vj.y, e.x * w.y > e.y * w.x );
  if ( all( c ) || all( not( c ) ) ) s = -s;
}
// How far a place lies from the edge of a four-sided shape, px, below nothing inside it.
float wQuad( vec2 p, vec2 v0, vec2 v1, vec2 v2, vec2 v3 ) {
  float d = dot( p - v0, p - v0 ), s = 1.0;
  wSide( p, v0, v3, d, s ); wSide( p, v1, v0, d, s ); wSide( p, v2, v1, d, s ); wSide( p, v3, v2, d, s );
  return s * sqrt( d );
}
// The same for a bolt that lies along x: a threaded shank and a wider head at its far end.
float wBoltD( vec2 q, float len ) {
  vec2 a = abs( q - vec2( -2.5, 0.0 ) ) - vec2( len * 0.5 - 2.5, 2.1 ), b = abs( q - vec2( len * 0.5 - 2.5, 0.0 ) ) - vec2( 2.5, 3.9 );
  return min( max( a.x, a.y ), max( b.x, b.y ) );
}
// The small things on the ground at a place: c and a are the ground's colour and cover there, and come back with the things and their shadows laid on. k: how far they are there, 0 to 1.
void wThings( vec2 p, float dim, float k, inout vec3 c, inout float a ) {
  vec3 base = mix( vec3( 0.78, 0.77, 0.75 ) * dim, c, a );
  vec2 sun = normalize( vec2( -0.7, 0.9 ) ), fall = vec2( 2.6, -3.2 );
  float shade = 0.0, cover = 0.0;
  vec3 col = vec3( 0.0 );
${THINGS.map((t, n) => {
  const X = glf(t.x - PAGE.w / 2), Y = glf(PAGE.h / 2 - t.y), R = glf(t.size / 2 + 7)
  if (t.kind === 'bolt') {
    const C = g3(Math.cos(t.turn)), S = g3(Math.sin(t.turn)), L = glf(t.size)
    return `  { vec2 d = p - vec2( ${X}, ${Y} ); if ( dot( d, d ) < ${R} * ${R} ) {
    vec2 q = vec2( d.x * ${C} + d.y * ${S}, d.y * ${C} - d.x * ${S} ), qs = vec2( ( d.x - fall.x ) * ${C} + ( d.y - fall.y ) * ${S}, ( d.y - fall.y ) * ${C} - ( d.x - fall.x ) * ${S} );
    shade = max( shade, 1.0 - smoothstep( -1.0, 1.6, wBoltD( qs, ${L} ) ) );
    float on = 1.0 - smoothstep( -0.5, 0.5, wBoltD( q, ${L} ) );
    // (a round bar: lit along the side that faces the light, dark along the other; the thread in ridges of 2 px)
    float head = step( ${L} * 0.5 - 5.0, q.x ), ny = clamp( q.y / mix( 2.1, 3.9, head ), -1.0, 1.0 );
    float lit = 0.22 + 0.9 * clamp( ny * dot( sun, vec2( -${S}, ${C} ) ) + 0.5 * sqrt( 1.0 - ny * ny ), 0.0, 1.0 );
    vec3 steel = vec3( 0.4, 0.41, 0.43 ) * lit * mix( 0.62 + 0.38 * sin( q.x * 3.2 ), 1.0, head ) * ( 0.85 + 0.3 * wNoise( p * 1.3 + ${glf(n * 7.1)} ) );
    col = mix( col, steel * dim, on ); cover = max( cover, on );
  } }`
  }
  const v = thingCorners(t, n).map(([x, y]) => `vec2( ${g3(x)}, ${g3(y)} )`).join(', ')
  if (t.kind === 'glass') return `  { vec2 d = p - vec2( ${X}, ${Y} ); if ( dot( d, d ) < ${R} * ${R} ) {
    float e = wQuad( d, ${v} );
    shade = max( shade, 0.55 * ( 1.0 - smoothstep( -1.0, 1.4, wQuad( d - 0.6 * fall, ${v} ) ) ) );
    float on = 1.0 - smoothstep( -0.5, 0.5, e );
    // (glass: the ground seen through it a little paler and greyer, a pale rim that is brightest on the side toward the light, one soft streak of light across it; no saturated green)
    float rim = smoothstep( -2.2, -0.6, e ), toSun = 0.5 + 0.5 * dot( normalize( d + 1e-3 ), sun );
    float streak = ( 1.0 - smoothstep( 0.0, 1.6, abs( dot( d, vec2( 0.6, 0.8 ) ) - 1.5 ) ) ) * 0.35;
    vec3 pane = mix( base * ( 1.0 - 0.5 * shade ), vec3( 0.62, 0.68, 0.67 ) * dim, 0.24 + streak );
    pane = mix( pane, mix( vec3( 0.36, 0.42, 0.42 ), vec3( 0.84, 0.89, 0.88 ), toSun ) * dim, rim * 0.85 );
    col = mix( col, pane, on ); cover = max( cover, on );
  } }`
  return `  { vec2 d = p - vec2( ${X}, ${Y} ); if ( dot( d, d ) < ${R} * ${R} ) {
    float e = wQuad( d, ${v} ), under = wQuad( d - vec2( 1.3, -1.9 ), ${v} );
    shade = max( shade, 1.0 - smoothstep( -1.0, 1.6, wQuad( d - fall, ${v} ) ) );
    float on = 1.0 - smoothstep( -0.5, 0.5, min( e, under ) ), top = 1.0 - smoothstep( -0.5, 0.5, e );
    // (a chip of the floor: grey ceramic, its top pale with a lit edge toward the light, its broken side dark and rough)
    float toSun = 0.5 + 0.5 * dot( normalize( d + 1e-3 ), sun );
    vec3 face = vec3( 0.6, 0.6, 0.615 ) * ( 0.86 + 0.22 * wNoise( p * 0.9 + ${glf(n * 3.3)} ) ) * ( 1.0 + 0.3 * smoothstep( -1.6, -0.4, e ) * step( 0.55, toSun ) );
    vec3 side = vec3( 0.12, 0.11, 0.11 ) * ( 0.7 + 0.6 * wNoise( p * 1.7 + ${glf(n * 5.9)} ) );
    col = mix( col, mix( side, face, top ) * dim, on ); cover = max( cover, on );
  } }`
}).join('\n')}
  shade *= k; cover *= k;
  float any = max( shade, cover );
  if ( any <= 0.0 ) return;
  // (where neither a thing nor its shadow lies the ground stays as it was, colour and cover)
  vec3 laid = mix( base * ( 1.0 - 0.62 * shade ), col, cover );
  float a2 = max( a, max( 0.6 * shade, cover ) );
  c = mix( c, laid, smoothstep( 0.0, 0.08, any ) );
  a = mix( a, a2, smoothstep( 0.0, 0.08, any ) );
}
`
// The same in the page's own code (arena frame: page x - 960, 540 - page y; `blast`: the blast's line, where it begins and ends, arena frame).
const modP = (a: number, b: number): number => { const v = a + 0.5; return Math.floor(v - b * Math.floor(v / b)) }
const hashI = (x: number, y: number): number => modP(modP(x * 37 + y * 57, 251) * (modP(x * 13 + y * 91, 241) + 7), 256) / 256
function noiseI(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y)
  let fx = x - ix, fy = y - iy
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
  const a = hashI(ix, iy), b = hashI(ix + 1, iy), c = hashI(ix, iy + 1), d = hashI(ix + 1, iy + 1)
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy
}
export function tornAt(x: number, y: number, along: number, acr: number, day = 1): number {
  const tongue = 0.62 * noiseI(along * 0.022 + 13, acr * 0.06 + 13) + 0.38 * noiseI(along * 0.05 + 29, acr * 0.13 + 29)
  return BAND.step * Math.min(0.5, Math.max(-0.5, (tongue - 0.5) * 2.1)) + 8 * (noiseI(x * 0.09 + 61, y * 0.09 + 61) - 0.5) + 7 * (noiseI(x * 0.45 + 83, y * 0.45 + 83) - 0.5) * day
}
// How far inside the edge of the day's scorch a place lies, px (below nothing: outside it).
export function reachOf(x: number, y: number, blast: { x: number; y: number; z: number; w: number }, lip: number = BAND.lip, day = 1): number {
  const dx = blast.z - blast.x, dy = blast.w - blast.y, long = Math.hypot(dx, dy) || 1, nx = dx / long, ny = dy / long
  const mx = KEEP.button.x - PAGE.w / 2, my = PAGE.h / 2 - KEEP.button.y
  const dt = Math.min(1, Math.max(0, ((x - blast.x) * dx + (y - blast.y) * dy) / Math.max(1, dx * dx + dy * dy)))
  const along = (x - mx) * nx + (y - my) * ny, acr = (x - mx) * -ny + (y - my) * nx
  return (lip + BAND.more * bandAt(along)) * BAND.edge - (Math.hypot(x - blast.x - dx * dt, y - blast.y - dy * dt) + tornAt(x, y, along, acr, day))
}
// What the arena's layer reads to cut its own scorch by this ground's reach: the functions (wReach above, with the noise it needs) and the two numbers they take, kept by this layer's pose
// in the film (blast: the blast's line; day: how far the day is back, the lip's width, px).
export const WOUND_REACH_GLSL = REACH_FN
export const REACH = { get blast(): { value: THREE.Vector4 } { return now.blast }, get day(): { value: THREE.Vector3 } { return now.day } }
const MARK_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform sampler2D uMap;
uniform float uSlab;
uniform float uSeam;
uniform float uLow;
uniform vec4 uBurnt;
uniform float uBurntAt;
uniform float uCool;
uniform float uHeat;
uniform float uAfter;
uniform float uBeam;
uniform float uHot;
uniform float uLipFrom;
varying vec4 vCol;
varying vec4 vLife;
varying vec2 vP;
${LAVA}
${REACH_FN}
${THINGS_GLSL}
// (The Builder, 1:28 and 2:09 PM MT: ONE channel from the arrow's place through the button's place, the craters second to it, fewer glowing patches elsewhere.)
// How far the finishing blast has put out what glowed at a place before it fired: all of it near the beam's line, none beyond its reach.
uniform vec4 uBlast;
uniform vec3 uBlastK;
float wQuench( vec2 p, float born ) {
  vec2 v = uBlast.zw - uBlast.xy;
  float t = clamp( dot( p - uBlast.xy, v ) / max( 1.0, dot( v, v ) ), 0.0, 1.0 );
  return uBlastK.x * step( born, uBlastK.z - 0.5 ) * smoothstep( uBlastK.y, uBlastK.y * 0.45, distance( p, uBlast.xy + v * t ) );
}
${keptGlsl()}
${veinCoolGlsl()}
${paneGlsl()}
void main() {
  float age = ( uFrame - vLife.x ) / 60.0;
  if ( age < 0.0 ) discard;
  // Only the part that lies on this slab's own top: the same drawing hangs on every slab, and each carries its share.
  // Its edge at the slab's edge is soft over a few px, not a stair of whole px: how many of five places round this one lie on the slab.
  float onSlab = 0.0;
  for ( int tap = 0; tap < 5; tap++ ) {
    vec2 off = tap == 0 ? vec2( 0.0 ) : tap == 1 ? vec2( 2.2, 0.7 ) : tap == 2 ? vec2( -2.2, -0.7 ) : tap == 3 ? vec2( -0.7, 2.2 ) : vec2( 0.7, -2.2 );
    // (The Builder, 3:23 PM MT, December 1: lay the scorch across the seams by day, after the blast, while the slabs lie still.) A px of a seam goes with the nearer slab (its number + 100 in
    // the map): by day after the blast each slab's share reaches out over its half of the seam, so that the scorch has no straight gap along a seam. uSeam: how far that holds, 0 to 1.
    float under = texture2D( uMap, ( vP + off + vec2( 960.0, 540.0 ) ) / vec2( 1920.0, 1080.0 ) ).r * 255.0;
    onSlab += step( abs( under - uSlab ), 0.5 ) + uSeam * step( abs( under - 100.0 - uSlab ), 0.5 );
  }
  if ( onSlab < 0.5 ) discard;
  onSlab *= 0.2;
  // A cooling time below nothing marks a stain: it has no heat and ends in flecks.
  // (a fleck beside the trench carries -7 as its fourth number: it has no heat to keep)
  float fleck = step( vLife.w, -6.5 );
  float heat = fleck > 0.5 ? 0.0 : vLife.w + ( 1.0 - vLife.w ) * exp( -age / max( 1e-3, vLife.y ) );
  // Where the boss came down the ground is burnt out: what glowed there has cooled to a crust.
  heat *= 1.0 - 0.88 * uBurnt.w * smoothstep( uBurnt.z, uBurnt.z * 0.6, distance( vP, uBurnt.xy ) ) * step( vLife.x, uBurntAt + 0.5 );
  // And where the finishing beam passed, what glowed before it is put out.
  heat *= 1.0 - 0.9 * wQuench( vP, vLife.x );
  // And all of it dies with the lava field (the arena helper's cooling number).
  heat *= 1.0 - uCool;
#ifdef GLOW
  // Added light: next to nothing by day, where the pale floor would hide it, the wound's own light in the dark room.
  // A mark whose third number is 2 is the flash of the blow itself: seen by day as well, gone in a few frames.
  // (A glow whose blue is over 1.5 is the finishing beam's own light on the torn lip: white-blue, while the beam burns, not before uLipFrom.)
  vec3 light = vCol.b > 1.5 ? vec3( 0.5, 0.78, 1.3 ) * uBeam * step( uLipFrom, uFrame ) : wLava( 0.3 + 0.5 * heat );
  gl_FragColor = vec4( light * heat * vCol.a * onSlab * min( 1.0, vLife.z ) * ( vLife.z > 1.5 ? 0.55 + 0.45 * uNight : 0.03 + 0.97 * uNight * uNight ) * wKeptNew( vP ), 1.0 );
#else
  // What stays molten is not one flat colour: a dark crust in pieces with the bright melt between them.
  float crust = wNoise( vP * 0.17 ) * 0.7 + wNoise( vP * 0.47 ) * 0.3;
  float melt = heat * smoothstep( 0.32, 0.5, crust ) * ( 0.75 + 0.9 * crust );
  float a = vCol.a;
  // (The sheet critic on sheet 76a, 2:13 AM MT, December 2: under a low lens the black flecks beside the first beam's trench read as flat black kites, 70 to 200 px long at 960.
  // "In a low lens no single mark longer than 60 px at 960 and none darker than the floor by more than 45 levels"; "they lie IN the floor (scorch, soot)"; from above 0 px changed.)
  // Under a low lens (uLow, the arena's upright number over nothing) a fleck is soot in the floor's grain: torn across into short pieces, its sides ragged, its ends soft, thin.
  if ( fleck > 0.5 && uLow > 0.5 ) {
    float grain = 0.55 * wNoise( vP * 0.8 + 31.0 ) + 0.45 * wNoise( vP * 2.3 + 5.0 );
    float pieces = smoothstep( 0.36, 0.56, wNoise( vP * 0.17 + 17.0 ) );
    a = 0.3 * smoothstep( 0.3, 0.75, vCol.a * 0.95 + 0.9 * ( grain - 0.5 ) ) * pieces;
  }
  float dayCap = 0.54;
  if ( vLife.z > 2.5 ) {
    // A molten patch: a ragged outline, red at its edge, yellow at its heart, by day as well.
    // It is a cluster of lumps, not one streak: fine noise breaks it up from within.
    float k = vCol.a + 0.5 * ( crust - 0.5 ) + 0.8 * ( wNoise( vP * 0.31 + 3.0 ) - 0.5 ) + 0.45 * ( wNoise( vP * 0.9 ) - 0.5 );
    a = smoothstep( 0.2, 0.36, k );
    // (The Builder, 9:56 AM MT: the glow deep orange to red inside the cracks, yellow only at a few hot spots, a dark red edge to every glowing line.)
    // Hot spots lie in a few places along the run, not all through it.
    float spot = smoothstep( 0.6, 0.78, wNoise( vP * 0.045 + 9.0 ) );
    // A fork (its first colour number is over a half) is a knot that stays yellow-white.
    float fork = step( 0.5, vCol.r );
    melt = heat * ( 0.2 + 0.2 * smoothstep( 0.42, 0.75, k ) + 0.12 * smoothstep( 0.85, 1.15, k ) + 0.15 * spot * smoothstep( 0.9, 1.2, k ) ) + fork * smoothstep( 0.5, 0.85, vCol.a ) * ( 0.3 + 0.35 * heat );
    dayCap = 0.95;
    if ( vLife.z > 3.5 ) {
      // (The Builder, 12:47 AM MT: ONE channel under the beam that opens behind the head of the beam, near end first, hot inside.)
      // The molten shoulder: the floor on both sides of the beam, from under its light out past it, melts open behind the tearing front: yellow next to the beam, orange and then red toward its ragged outer edge,
      // plates of dark crust riding on it there. It is as hot as the beam is strong (uHot) and goes out with it in a few frames; under it lies the soot of the band, which stays.
      float opened = smoothstep( 0.0, 0.2, age );
      // (It opens twice: the narrow bank behind the tearing front, the wide one behind the second front. See FURROW.hot.)
      float widened = smoothstep( 0.0, max( 1.0, vLife.w ), uFrame - vLife.y );
      float kk = mix( vCol.a, vCol.r, widened ) * ( 0.35 + 0.65 * opened ) + 0.4 * ( crust - 0.5 ) + 0.5 * ( wNoise( vP * 0.21 + 3.0 ) - 0.5 ) + 0.25 * ( wNoise( vP * 0.9 ) - 0.5 );
      a = smoothstep( 0.2, 0.3, kk ) * smoothstep( 0.0, 0.12, uHot );
      // (The Builder, 1:49 AM MT: crust plates larger and fewer.) Plates of 50 px and more, in patches, with bare melt between the patches.
      float jd = wCrack( vP / 50.0 + 5.0 + 0.3 * vec2( wNoise( vP * 0.05 + 3.0 ), wNoise( vP * 0.05 + 19.0 ) ) );
      float plate = smoothstep( 0.04, 0.12, jd ) * ( 1.0 - smoothstep( 0.6, 1.0, kk ) ) * smoothstep( 0.4, 0.55, wNoise( vP / 85.0 + 11.0 ) );
      // (The same ruling: deep orange to red, a thin bright thread only at the edge that touches the beam. Yellow and white are the beam's.)
      // Red at its outer edge, a deep orange toward the beam; the thread lies where the bank meets the beam's light, a few px wide, and wanders.
      float edge = mix( vCol.a, vCol.r, widened ) + 0.05 * ( wNoise( vP * 0.11 + 9.0 ) - 0.5 );
      float thread = smoothstep( 1.075, 1.09, edge ) * ( 1.0 - smoothstep( 1.1, 1.115, edge ) );
      melt = uHot * max( ( 0.23 + 0.13 * smoothstep( 0.3, 1.0, kk ) ) * ( 1.0 - 0.78 * plate ), 0.66 * thread * opened );
      dayCap = 1.0;
    }
  }
  vec3 c = mix( ( vLife.z > 2.5 ? vec3( 0.05, 0.03, 0.025 ) : vCol.rgb ) * uDim, wLava( min( melt, dayCap + 0.4 * uNight ) ) * ( 1.0 + 0.6 * uNight ), min( 1.0, vLife.z ) * smoothstep( 0.05, 0.22, melt ) );
  // Soot does not end on a line: it breaks up into flecks where it thins.
  float ragged = smoothstep( 0.2, 0.5, a + 0.8 * ( wNoise( vP * 0.07 ) - 0.5 ) + 0.5 * ( wNoise( vP * 0.42 ) - 0.5 ) );
  if ( vLife.y < 0.0 ) {
    // Thin soot is a warm brown, thick soot a grainy char.
    // Thick char is rough: coarse lumps and fine grain, with paler ash lying in its heart.
    float lump = 0.65 * wNoise( vP * 0.075 ) + 0.35 * wNoise( vP * 0.19 + 5.0 ), fine = wNoise( vP * 0.9 );
    // (The Builder, 7:38 PM MT: a deeper, smoother charcoal.)
    vec3 thick = vCol.rgb * mix( 0.45 + 0.8 * fine + 0.7 * lump, 0.78 + 0.22 * lump + 0.1 * fine, 0.85 * uDay.x );
    // Gravel: pale grit and dark pits in the char, at two sizes.
    float grit = smoothstep( 0.6, 0.82, wNoise( vP * 0.55 + 7.0 ) ) + 0.6 * smoothstep( 0.66, 0.85, wNoise( vP * 0.24 + 13.0 ) );
    float isChar = step( 0.012, vCol.r ) * step( vCol.r, 0.2 );
    // (By day the band is the approved picture's charred ground: one dark charcoal, not salt and pepper; the grit and the pits are calmed as the day comes back.)
    float calm = 1.0 - 0.85 * uDay.x;
    thick += vec3( 0.12, 0.11, 0.1 ) * grit * isChar * smoothstep( 0.6, 0.9, a ) * calm;
    thick *= 1.0 - 0.6 * calm * smoothstep( 0.7, 0.9, wNoise( vP * 0.5 + 31.0 ) );
    // A grain of a few px all through it: no flat fill.
    thick *= mix( 0.92, 0.62 + 0.76 * wNoise( vP * 0.34 + 41.0 ), calm );
    // A broken crust: the char lies in plates, darker than ash, with black joints between them.
    float joint = abs( fract( ( wNoise( vP * 0.06 + 23.0 ) + 0.35 * wNoise( vP * 0.17 + 5.0 ) ) * 5.0 ) - 0.5 );
    // (By day no such plates: their joints were the level lines of a noise and read as the contour lines of a map. A matt scorch.)
    thick *= mix( 1.0, 0.9 - 0.6 * ( 1.0 - smoothstep( 0.03, 0.1, joint ) ), isChar * smoothstep( 0.55, 0.85, a ) * ( 1.0 - uDay.x ) );
    // Pale ash lies down the middle of the beam's path, in drifts.
    float ash = smoothstep( 0.928, 0.955, a ) * smoothstep( 0.28, 0.62, lump ) * isChar;
    thick = mix( thick, vec3( 0.4, 0.35, 0.285 ) * ( 0.62 + 0.5 * fine + 0.3 * grit ), 0.42 * ash );
    c = mix( vec3( 0.3, 0.235, 0.18 ), thick, smoothstep( 0.3, 0.8, a ) ) * uDim;
    // No outline, and no soft fog either: the edge is powder, broken up finely where the soot thins.
    float powder = smoothstep( 0.25, 0.55, a + 0.5 * ( fine - 0.5 ) + 0.5 * ( wNoise( vP * 0.31 ) - 0.5 ) );
    a = a * mix( ( 0.25 + 0.75 * ragged ) * ( 0.35 + 0.65 * powder ), 1.0, smoothstep( 0.6, 0.92, a ) );
  }
  if ( vLife.y < -1.5 ) {
    // Pale ash: a soft cream drift that thins in clouds, not on a line.
    float drift = 0.6 * wNoise( vP * 0.03 + 17.0 ) + 0.4 * wNoise( vP * 0.11 + 3.0 );
    c = vCol.rgb * ( 0.9 + 0.16 * wNoise( vP * 0.3 ) ) * ( 0.25 + 0.75 * uDim );
    a = vCol.a * smoothstep( 0.12, 0.62, vCol.a + 0.7 * ( drift - 0.5 ) );
    a *= smoothstep( 0.0, 1.6, age );
  }
  // (The Builder, 4:05 PM MT: the bed follows the day.) As the day comes back after the blast (uDay.x, the sky helper's roomDay, 0 to 1) the soot, the char and the cold crust
  // outside the channel thin away and the floor reads pale; the dark stays in the channel and on its soot lips (within uDay.y px of the blast's line).
  // (The Builder, 7:49 PM MT: a dark bed is left behind the head and glows in cracks, while the beam burns.) The finishing blast's own soot is hot from the frame the head passes: its joints glow beside the beam,
  // brightest in the first second and a half, and go on into the day's dull cracks.
  float hotK = step( uBlastK.z - 0.5, vLife.x ) * smoothstep( 0.0, 0.2, age ) * ( 0.5 + 1.0 * exp( -age / 1.4 ) );
  if ( uDay.x > 0.0 || hotK > 0.0 ) {
    vec2 dv = uBlast.zw - uBlast.xy;
    float dt = clamp( dot( vP - uBlast.xy, dv ) / max( 1.0, dot( dv, dv ) ), 0.0, 1.0 );
    // (The Builder, 6:45 PM MT: the scorched band of the approved picture round the channel: widest at the button, running out to a point at each end along the beam's line, with ember flecks.)
    float along = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), normalize( dv ) );
    float taper = pow( max( 0.0, 1.0 - abs( along ) / ( along < 0.0 ? ${glf(BAND.reach[0])} : ${glf(BAND.reach[1])} ) ), ${glf(BAND.power)} );
    float wide = uDay.y + ${glf(BAND.more)} * taper;
    // (Inside the band the soot lies thick by day: one charcoal, not a thin grey.)
    float off = distance( vP, uBlast.xy + dv * dt );
    // (The Builder, 8:09 PM MT: the band's edge soft and smooth like an airbrushed stain; wanted: broken by slabs, ragged.) By day the band ends where the floor's blocks end: a stepped, broken edge,
    // each block of the floor either charred or not, the soot thick right up to it. Its farthest reach stays inside BAND.lip + BAND.more + BAND.ragged (a test holds that off the words).
    vec2 bn0 = normalize( dv );
    float acr0 = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), vec2( -bn0.y, bn0.x ) );
    // (The blocks are broken slabs, not a grid: each point belongs to the nearest of the floor's scattered break points, so the edge runs in uneven straight pieces at many angles.)
    vec2 bq = vec2( along / ${glf(BAND.block[0])}, acr0 / ${glf(BAND.block[1])} ), bqi = floor( bq ), cell = bqi;
    float bestD = 9.0;
    for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
      vec2 g = bqi + vec2( float( i ), float( j ) );
      float dd = distance( bq, g + vec2( wHash( g * 1.7 + 3.1 ), wHash( g * 2.3 + 17.3 ) ) );
      if ( dd < bestD ) { bestD = dd; cell = g; }
    }
    // (The Builder, 10:18 AM MT, December 1: no flat dark shape with ruler edges and a square corner.) The edge is torn in tongues that lie along the beam's line, as the blast swept the soot,
    // and breaks up finely; no straight piece and no corner. It reaches no farther than the stepped edge did.
    float broken = off + wTorn( vP, along, acr0, uDay.x );
    float inside = 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - 3.0, wide * ${BAND.edge.toFixed(2)} + 3.0, broken );
    float a0 = a;
    // (The Builder on sheet 70: the kept ground must not read as an island.) How far a place lies from the kept ground, 0 at it to 1 from 80 px: the heat of this ground comes in over
    // that distance. And for what lies on the floor PAST the scorch's edge (soot, crumbs, cracks running out): whether the piece of edge it lies off is this ground's at all. Where the edge
    // is the join's own, hard, none of it lies beyond: a band of soot there would hang loose in the pale floor.
    float farKept = mix( 1.0, smoothstep( 0.0, ${glx(HEAT.reach)}, wKeptD( vP ) ), step( 0.5, uKept ) );
    vec2 toEdge = vec2( -bn0.y, bn0.x ) * sign( acr0 ) * max( 0.0, broken - wide * ${BAND.edge.toFixed(2)} );
    float edgeNew = mix( 1.0, smoothstep( 0.0, 50.0, wKeptD( vP - toEdge ) ), step( 0.5, uKept ) );
    // (The Builder, 4:2x PM MT, December 1: inside the reach of this ground only this ground may be seen; no tan wash of the arena's scorch through it.) Inside, the soot covers whole.
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) a = mix( a, 1.0, uDay.x * inside * smoothstep( 0.02, 0.12, a ) );
    // (A matt scorch as in the approved picture of the button left behind: charcoal with soot swept in streaks along the beam's line, darkest round the cut and at the button, thinner and a
    // warm dark brown toward its torn edge; rough in the small, no flat fill.)
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      // (The Builder and the sheet critic on sheet 62, December 1: no smooth swept streaks; rough char with grain, a web of fine cracks, embers in short clusters, pale grit, darkest in a ring
      // round the button.) The shared charred ground; a warmer, paler soot toward the edge.
      float outer = smoothstep( wide * 0.3, wide * 0.86, broken );
      float nearEdge = smoothstep( wide * ${BAND.edge.toFixed(2)} - 64.0, wide * ${BAND.edge.toFixed(2)} - 44.0, broken ) * ( 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - 34.0, wide * ${BAND.edge.toFixed(2)} - 26.0, broken ) );
      float bigDay, litDay, glowDay;
      // (The sheet critic on sheet 68: the heat has a shape: hottest on the beam's track, the channel, falling to nothing in the outermost plates; and cooler toward the band's two pointed ends.)
      float place = ( 1.0 - smoothstep( wide * 0.22, wide * 0.78, broken ) ) * ( 0.55 + 0.45 * sqrt( taper ) );
      // (The Builder on sheet 70, 8:05 PM MT: "On these six tiles the red is hairlines and the ground reads grey"; outside the kept ground it must read plainly redder and hotter than the
      // join's at whole-frame size, then cool slowly through the walk.) The track itself lies under the button and along his walk, where the ground is the join's own (kept.ts); so the heat
      // is in the whole width of the scorch, falling to nothing in its broken edge, and it falls toward the kept ground over 80 px, so that no line is seen where they meet.
      float warm = ( 1.0 - smoothstep( wide * 0.45, wide * ${BAND.edge.toFixed(2)} - 12.0, broken ) ) * ( 0.55 + 0.45 * sqrt( taper ) );
      // (how much of it is seen at a heat: all of it while the ground is hot, a tenth of it at the end of the scene; one smooth curve)
      // (The Builder, 9:17 PM MT: at 10166 and 10238 it must still read hot on a whole frame at 960, fading slowly through the walk.)
      float warmth = smoothstep( 0.05, 0.6, uHeat );
      // (The sheet critic on sheet 69: at 10166 the heat is a sprinkle of like spots, the track is not seen as a track.) As the ground cools the glow draws in toward the track: the plates
      // away from it go dark first.
      float hotHere = warmth * pow( warm, 1.0 + ${glx(HEAT.narrow)} * ( 1.0 - warmth ) ) * ( 0.2 + 0.8 * farKept );
      // (The Builder, 10:30 PM MT, December 1: "the heat is highest on the first frame without the beam and fades slowly from there through the walk"; 10069 must read plainly redder than
      // the join's, and no later frame redder than it.) Till then the ground was as hot at 10166 as at 10069: the share of the heat that is seen is whole from a heat of 0.6 up. Fresh: what the ground has over that
      // for its first two seconds, 1 as the beam ends, none from a heat of 0.55 down (10166). While it is fresh the cracks glow in more of the crust, and the crust itself glows a dull deep
      // red between them, in patches the size of its plates, never a flat fill: darkest at the cracks' lips and in its grain. None of it in the kept ground; it comes in over 80 px from it.
      float fresh = smoothstep( ${glx(HEAT.fresh[0])}, ${glx(HEAT.fresh[1])}, uHeat );
      float first = smoothstep( ${glx(HEAT.first[0])}, ${glx(HEAT.first[1])}, uHeat );
      float flashK = smoothstep( ${glx(HEAT.flash[0])}, ${glx(HEAT.flash[1])}, uHeat );
      float breath = 1.0 + ${glx(HEAT.flashMore)} * flashK;
      // (The Builder: no later frame redder than the first without the beam. MEASURED on draw h2: 10106 was redder than 10069, 2.71 against 2.07 in 100.) In that first second the
      // beds are also wider and their dark plates smaller: HEAT.wide off the beds' levels and onto the plates' at the breath's whole, none of it a second later.
      float widen = ${glx(HEAT.wide)} * flashK;
      // (The sheet critic on sheet 74a: \"some heat left of the kept ground at 10069: one small bed or veins at a third of the right's strength\".) Left of the button the scorch is narrow
      // and the kept ground fills most of it: there the heat comes in over a short way from the kept ground, to the scorch's edge, at HEAT.left of the right's.
      float nearL = mix( 1.0, smoothstep( 4.0, 14.0, wKeptD( vP ) ), step( 0.5, uKept ) );
      float warmL = ( 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - ${glx(HEAT.leftEdge[0])}, wide * ${BAND.edge.toFixed(2)} - ${glx(HEAT.leftEdge[1])}, broken ) ) * smoothstep( -60.0, -140.0, along ) * nearL;
      hotHere = max( hotHere, ${glx(HEAT.left)} * warmth * warmL );
      vec4 charDay = wChar( vP, 0.6 * nearEdge, hotHere * ( 1.0 + ${glx(HEAT.more)} * fresh + ${glx(HEAT.firstMore)} * first ), place, bigDay, litDay, glowDay );
      vec3 soot = wRock( charDay.x * ( 1.0 + 0.6 * outer ) ) * ( 1.0 - 0.7 * min( 1.0, glowDay ) ) * wRing( vP ) * ( 1.0 - 0.82 * charDay.y ) * ( 1.0 + ( litDay > 0.0 ? 0.85 : 0.35 ) * litDay ) * uDim;
      // (The sheet critic on sheet 69: the ash under him paler than the plates round it by 40 levels or more over his limbs' whole reach.)
      soot = mix( soot, W_ASH * uDim, min( 0.62, charDay.w * ( 0.11 + 0.17 * outer ) ) );
      // (pale grit lies thicker on the soot of the edge: crumbs of the floor of unlike shape, in uneven patches, over its last 44 px; no grid)
      soot = mix( soot, vec3( 0.5, 0.48, 0.45 ) * uDim, smoothstep( 0.74, 0.86, wNoise( vP * 1.1 + 83.0 ) ) * smoothstep( 0.35, 0.6, wNoise( vP * 0.09 + 29.0 ) ) * smoothstep( wide * ${BAND.edge.toFixed(2)} - 44.0, wide * ${BAND.edge.toFixed(2)} - 8.0, broken ) );
      // (The sheet critic on sheet 74a: the cooling is seen. By 10238 no yellow-white cores near the housing and none brighter than the face under it; the cells there deep red with dark
      // crust over half of each; yellow only in the far beds. Nothing red within 60 px at 1920 of the housing.) cooled: 0 on the first frame without the beam, 1 from 192 frames after
      // the blast. byCap: by the button (whole within HEAT.coolNear[0] px of its box) and under it, where the lower bed lies.
      float dBox = length( max( abs( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
      float cooledWas = clamp( ( ${glx(HEAT.cool[0])} - uHeat ) / ( ${glx(HEAT.cool[0])} - ${glx(HEAT.cool[1])} ), 0.0, 1.0 );
      // (Change Note 013, update 11, point 3b: "Let the heat fade slowly ... through the walk, on the ground alone"; the Builder, 5:19 AM MT, December 2: "one slow fade from
      // the end of the beam to the press, no step at 10238"; "about half of 10106's red still there on 10238 and about a quarter on 10370". It was cooledWas alone, whole from
      // 10238 on: MEASURED on sheet h7, the red of 10238, 10250, 10310 and 10370 stood at one level. HEAT.slow: down to the heat of 10106 (knee) it cools as it did; from
      // there on it goes on ever more slowly (fall: the heat lost over which the rest falls to about a third); near: within near[0] px of the button's box it cools as it
      // did, whole by 10238, and that eases off by near[1] px: "within 40 film px of the housing nothing redder or brighter than on your h7 of the same frame".)
      float kneeK = ${glx((HEAT.cool[0] - HEAT.slow.knee) / (HEAT.cool[0] - HEAT.cool[1]))};
      float cooledSlow = uHeat >= ${glx(HEAT.slow.knee)} ? cooledWas : kneeK + ( 1.0 - kneeK ) * ( 1.0 - exp( -( ${glx(HEAT.slow.knee)} - uHeat ) / ${glx(HEAT.slow.fall)} ) );
      float slowNear = smoothstep( ${glx(HEAT.slow.near[0])}, ${glx(HEAT.slow.near[1])}, dBox );
      float cooled = mix( cooledWas, cooledSlow, slowNear );
      // (MEASURED 9:25 AM MT, December 2, on draw h8, 10250 to 10370: with the cooling alone the far beds stood at one level through the walk and the bed under the button lay
      // mostly inside near; the red px over the old level fell from 1,323 to 710 film px, at the lower bed's left end only.) So the whole glow outside near also falls with
      // the heat once the cooling by the button is done (hold: the heat of 10238): whole down to there, and from there with the same slow curve to least of itself.
      float slowLeft = uHeat >= ${glx(HEAT.slow.knee)} ? 1.0 : exp( -( ${glx(HEAT.slow.knee)} - uHeat ) / ${glx(HEAT.slow.fall)} );
      float fadeAll = mix( 1.0, min( 1.0, ${glx(HEAT.slow.least)} + ${glx(1 - HEAT.slow.least)} * slowLeft / ${glx(Math.exp(-(HEAT.slow.knee - HEAT.slow.hold) / HEAT.slow.fall))} ), slowNear );
      float underCap = smoothstep( ${glx(HEAT.coolUnder[0])}, ${glx(HEAT.coolUnder[1])}, ${glf(PAGE.h / 2 - KEEP.button.y)} - vP.y );
      float byCap = max( 1.0 - smoothstep( ${glx(HEAT.coolNear[0])}, ${glx(HEAT.coolNear[1])}, dBox ), 0.85 * underCap );
      float coolK = cooled * byCap;
      // (The Builder, 9:48 AM MT, December 2, on the heat of the walk: "The red falls from frame to frame, never rises." MEASURED 10:06 AM MT on draws h7, h10 and h11 at
      // the picture's right edge, film x 920 to 959, y 316 to 363: about 230 px redder by over 8 levels, at most 25, from 10250 to 10310 and again to 10370, and as many
      // less red: this slow wave through the embers. With no beam (uAfter) the wave calms between the heat of 10069 (HEAT.slow.calm) and that of 10106 (knee): far from the
      // button to its middle, within HEAT.slow.near of the button's box to its low end, so that nothing there is brighter than it was. While the beam burns nothing changes.)
      float emberCalm = mix( 1.0, smoothstep( ${glx(HEAT.slow.knee)}, ${glx(HEAT.slow.calm)}, uHeat ), uAfter );
      float emberWave = mix( slowNear - 1.0, sin( uFrame * 0.05 + vP.x * 0.3 + vP.y * 0.2 ), emberCalm );
      vec3 glows = wEmberCool( charDay.z, glowDay, coolK ) * ( 0.85 + 0.15 * emberWave );
      float beds = 0.6 * wNoise( vP * 0.03 + 41.0 ) + 0.4 * wNoise( vP * 0.085 + 5.0 );
      float flush = fresh * ( 1.0 + ${glx(HEAT.firstFlush)} * first ) * warm * farKept * smoothstep( 0.3 - ${glx(HEAT.firstWide)} * first - widen, 0.62 - ${glx(HEAT.firstWide)} * first - widen, beds ) * ( 0.5 + 0.5 * wNoise( vP * 0.45 + 13.0 ) ) * ( 1.0 - 0.8 * bigDay ) * ( 1.0 - 0.6 * abs( litDay ) );
      glows += vec3( ${glx(HEAT.flush[0])}, ${glx(HEAT.flush[1])}, ${glx(HEAT.flush[2])} ) * flush * breath;
      // (The sheet critic on sheet 71b: two patches with dark ground between; the embers light nothing.) Between the bright cells the crust glows a dimmer deep red, in wider patches that
      // run into one another and round the two ends of the kept ground, nearer to it than the bright cells come; dark at the cracks' lips and in its grain, never a flat fill. And over a
      // bed lies its own soft red light, with no grain: a bloom. Both fall with the heat.
      float nearKept = mix( 1.0, smoothstep( 0.0, ${glx(HEAT.bedReach)}, wKeptD( vP ) ), step( 0.5, uKept ) );
      float bed = fresh * warm * nearKept * smoothstep( ${glx(HEAT.bedFrom[0])} - widen, ${glx(HEAT.bedFrom[1])} - widen, beds );
      glows += vec3( ${glx(HEAT.bed[0])}, ${glx(HEAT.bed[1])}, ${glx(HEAT.bed[2])} ) * bed * breath * ( 0.45 + 0.55 * wNoise( vP * 0.45 + 13.0 ) ) * ( 1.0 - 0.8 * bigDay ) * ( 1.0 - 0.6 * abs( litDay ) );
      glows += vec3( ${glx(HEAT.bloom[0])}, ${glx(HEAT.bloom[1])}, ${glx(HEAT.bloom[2])} ) * fresh * warm * farKept * smoothstep( 0.3, 0.7, beds );
      // The left's small bed: the dim deep red of the crust between its cracks, in patches.
      vec3 leftBed = vec3( ${glx(HEAT.bed[0])}, ${glx(HEAT.bed[1])}, ${glx(HEAT.bed[2])} ) * 2.0 * ${glx(HEAT.left)} * fresh * breath * warmL * smoothstep( 0.22 - widen, 0.5 - widen, beds ) * ( 0.45 + 0.55 * wNoise( vP * 0.45 + 13.0 ) ) * ( 1.0 - 0.8 * bigDay );
      // (The sheet critic on sheet 74a: the lower bed is not a sheet, not a printed pattern of cells cut off sharp at its edges.) Dark plates of crust lie in the beds, a few tens of px
      // each, of unlike shape; toward the kept ground the glow ends in a ragged, bitten edge and not in an even fade; and the lower bed's far end is dimmer than its near.
      float isleN = 0.65 * wNoise( vP * 0.024 + 17.0 ) + 0.35 * wNoise( vP * 0.07 + 3.0 );
      float isle = smoothstep( ${glx(HEAT.isle[0])} + widen, ${glx(HEAT.isle[1])} + widen, isleN );
      float bitten = mix( 1.0, smoothstep( 0.3, 0.46, smoothstep( 0.0, 70.0, wKeptD( vP ) ) * ( 0.5 + 1.0 * wNoise( vP * 0.05 + 29.0 ) ) ), step( 0.5, uKept ) );
      float farEnd = 1.0 - ${glx(HEAT.far[2])} * smoothstep( ${glx(HEAT.far[0])}, ${glx(HEAT.far[1])}, dBox ) * underCap;
      // As it cools the crust goes dark first, over half of each cell, and the glow draws back into the cracks; none of it within HEAT.off px of the button's box.
      float crust = smoothstep( 0.42, 0.58, wNoise( vP * 0.16 + 57.0 ) );
      glows *= bitten;
      // (the left's bed lies in the narrow scorch beside his walk: it is not bitten back from the kept ground by 70 px, which would leave none of it, but ends HEAT.leftOff px from it)
      glows += leftBed * mix( 1.0, smoothstep( ${glx(HEAT.leftOff[0])}, ${glx(HEAT.leftOff[1])}, wKeptD( vP ) ), step( 0.5, uKept ) );
      glows *= ( 1.0 - 0.92 * isle ) * farEnd * ( 1.0 - 0.88 * coolK * crust ) * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox );
      // (The Builder, 1:27 AM MT, December 2: 0 px on the button's face, its word and the figure. MEASURED on render h1: 4 px of the face and 18 of the figure one level redder at
      // 10238. The cause: the film's lens spreads light over 1.3, post/look.ts glow threshold 1.5 less its knee 0.2, and these cells reached 2.35.) What glows here stays under the
      // lens's glow: no more than HEAT.cap once the beam is gone, and by the cap as it cools no more than HEAT.coolCap, a deep red.
      // (The sheet critic, 2:33 AM MT, December 2, on the red plates: "flat signal-red patches with black joints: redder, not hotter. Asked: a paler orange-white heart in each, the
      // red only at its rim, a faint warm light on the stones beside." The Builder, 2:44 AM MT: "the heat needs a pale core that falls off to dull red and dark at its edges".)
      // Between the dark plates of crust each glowing patch has a heart: orange from a little inside its rim, a pale orange-white in its middle, the red left at its rim, where it
      // meets the dark plate. By the button and under it the hearts go out as the ground cools (coolK), and the pale never stands there at all (byCap): the Builder, 1:43 AM MT,
      // "Nothing near the button may be brighter than the button"; the critic on sheet 74a, "yellow only in the far beds". In the far beds it stays, fading slowly with the heat.
      // (MEASURED on draw h4 at 10250: the lower bed one flat fill, level (189, 66, 42) from edge to edge, with dark blots on it. The cause: every cell reached the lens's cap and
      // was cut off at it, so all stood at one level.) So the cap itself falls off inside each patch: whole in its heart, HEAT.rim of that where it meets the dark plate, with
      // the crust's grain in it. A patch is brightest in its middle and goes dull red and then dark toward its edge, however hot it is.
      float core = 1.0 - smoothstep( ${glx(HEAT.core)} + widen, ${glx(HEAT.isle[0])} + widen, isleN );
      float capHere = mix( ${glx(HEAT.cap)}, ${glx(HEAT.coolCap)}, coolK ) * mix( ${glx(HEAT.rim)}, 1.0, core ) * ( 0.8 + 0.2 * wNoise( vP * 0.45 + 13.0 ) );
      glows = wCap( glows, mix( 8.0, capHere, uAfter ) ) * mix( 1.0, fadeAll, uAfter );
      float lit3 = max( glows.r, max( glows.g, glows.b ) );
      float inGlow = smoothstep( 0.06, 0.22, lit3 ) * uAfter;
      float stay = ${glx(HEAT.stay)} + ( 1.0 - ${glx(HEAT.stay)} ) * fresh;
      float ringK = ( 1.0 - smoothstep( ${glx(HEAT.ring[0])} + widen, ${glx(HEAT.ring[1])} + widen, isleN ) ) * inGlow * stay * ( 1.0 - max( coolK, 0.7 * byCap ) );
      float heartK = ( 1.0 - smoothstep( ${glx(HEAT.heart[0])} + widen, ${glx(HEAT.heart[1])} + widen, isleN ) ) * inGlow * stay * ( 1.0 - byCap ) * mix( 1.0, 1.0 - smoothstep( ${glx(HEAT.light.crust.heart[0])}, ${glx(HEAT.light.crust.heart[1])}, wPoolN( vP ) ), uAfter );
      glows = mix( glows, vec3( ${glx(HEAT.orange[0])}, ${glx(HEAT.orange[1])}, ${glx(HEAT.orange[2])} ) * max( lit3, 0.8 ), 0.85 * ringK );
      glows = mix( glows, vec3( ${glx(HEAT.pale[0])}, ${glx(HEAT.pale[1])}, ${glx(HEAT.pale[2])} ), 0.9 * heartK );
      // (The critic: "a faint warm light on the stones beside"; the Builder: "it should light what lies beside it".) The dark plates' edges toward a glowing patch take its light:
      // a dull warm rim a few px wide on the crust, strongest while the ground is fresh, less by the button as it cools.
      float bedM = smoothstep( 0.3, 0.62, beds ) * warm * farKept * bitten * farEnd * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox ) * uAfter;
      float spill = smoothstep( ${glx(HEAT.isle[0])} + widen, ${glx(HEAT.isle[0])} + widen + 0.05, isleN ) * ( 1.0 - smoothstep( ${glx(HEAT.isle[0])} + widen + 0.05, ${glx(HEAT.isle[1])} + widen + 0.1, isleN ) );
      glows += vec3( ${glx(HEAT.spill[0])}, ${glx(HEAT.spill[1])}, ${glx(HEAT.spill[2])} ) * spill * bedM * ( 0.3 + 0.7 * fresh ) * ( 1.0 - 0.6 * coolK ) * ( 0.6 + 0.4 * wNoise( vP * 0.45 + 13.0 ) );
      // (HEAT.light.torn.) With no beam the beds are coals and melt: the lumps of the further beds' coals lie over them; a lump glows whole or is crust, more of them
      // crust toward a bed's foot; a joint between two crusted lumps is lit, one between two glowing lumps is a dark seam; and the glow ends at a torn foot, not in a haze.
      // A place only loses by it as the glow falls. While the beam burns nothing changes.
      {
        float litP = max( glows.r, max( glows.g, glows.b ) );
        vec3 tornF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} + 113.0 );
        tornF = wLumps( tornF, vP, 1.0 );
        float tornW = mix( ${glx(HEAT.light.coal.wide[0])}, ${glx(HEAT.light.coal.wide[1])}, wNoise( vP * 0.06 + 23.0 ) );
        float tornLine = 1.0 - smoothstep( tornW, tornW + ${glx(HEAT.light.coal.soft)}, tornF.x );
        float tornEdge = smoothstep( ${glx(HEAT.light.torn.edge[0])}, ${glx(HEAT.light.torn.edge[1])}, litP * ( 0.7 + 0.6 * wNoise( vP * 0.3 + 91.0 ) ) );
        float tornAt = mix( ${glx(HEAT.light.torn.melt[0])}, ${glx(HEAT.light.torn.melt[1])}, smoothstep( ${glx(HEAT.light.torn.by[0])}, ${glx(HEAT.light.torn.by[1])}, litP ) );
        float tornMelt = 1.0 - smoothstep( tornAt - 0.02, tornAt + 0.02, tornF.z );
        float tornK = tornEdge * mix( ${glx(HEAT.light.torn.crust)}, 1.0, max( tornMelt * ( 1.0 - ${glx(1 - HEAT.light.torn.seam)} * tornLine ) * wLumpHeart( tornF, vP ), ${glx(HEAT.light.torn.crack)} * tornLine * ( 1.0 - tornMelt ) ) );
        glows *= mix( 1.0, tornK, uAfter );
      }
      glows = wCap( glows, mix( 8.0, ${glx(HEAT.cap)}, uAfter ) );
      // (The sheet critic on sheet 77a, 3:36 AM MT, December 2, on the lower bed: "red powder or wet paint under rubble, not stone glowing from inside. Asked: cooler and deeper,
      // not larger: by 10238 mostly dark crust with red only in the cracks between crust plates (lines and seams, not patches), the lava seams' own orange-red where hottest, so the
      // ground has one fire".) Under the cap the patches draw back into the seams between the crust's plates as the ground cools: at the blast's end the bed is as hot as the upper
      // one; 192 frames later it is dark plates of 30 to 40 px with glowing lines of 2 to 4 px between them, dull red for the most part, the seams' orange-red where a patch had its
      // heart, and next to nothing on the plates themselves. No wider than the bed was (bedM), and under the same cap of the lens.
      {
        vec2 sq = vP + 10.0 * ( vec2( wNoise( vP * 0.05 + 3.0 ), wNoise( vP * 0.05 + 19.0 ) ) - 0.5 );
        float seamN = wCrack( sq * ${glx(HEAT.seam.cell)} + 71.0 );
        // (HEAT.light.forks: no seam burns at a fork.)
        float seamFork = smoothstep( ${glx(HEAT.light.forks.seam[0])}, ${glx(HEAT.light.forks.seam[1])}, wFork( sq * ${glx(HEAT.seam.cell)} + 71.0 ).y );
        float seamW = mix( ${glx(HEAT.seam.wide[0])}, ${glx(HEAT.seam.wide[1])}, wNoise( vP * 0.03 + 9.0 ) );
        float seamLine = 1.0 - smoothstep( seamW, seamW + ${glx(HEAT.seam.soft)}, seamN );
        float seamHot = 1.0 - smoothstep( ${glx(HEAT.ring[0])} + widen, ${glx(HEAT.isle[0])} + widen, isleN );
        vec3 seamGlow = ( vec3( ${glx(HEAT.seam.red[0])}, ${glx(HEAT.seam.red[1])}, ${glx(HEAT.seam.red[2])} ) * ( 0.45 + 0.55 * wNoise( vP * 0.45 + 13.0 ) ) + vec3( ${glx(HEAT.seam.hot[0])}, ${glx(HEAT.seam.hot[1])}, ${glx(HEAT.seam.hot[2])} ) * seamHot ) * seamLine;
        seamGlow = wCap( ( seamGlow + glows * ${glx(HEAT.seam.plate)} * ( 1.0 - seamLine ) ) * bedM * ( 0.5 + 0.5 * fresh ), ${glx(HEAT.seam.cap)} );
        // (The sheet critic, 10:31 AM MT, December 2, on sheet 83h: \"A stain, not a glow\": MEASURED on draw h11 in the lower bed, film x 400 to 700, y 440 to 530 at 960: the
        // grey ground as light as the join's, median 67 against 61; but what is warm there dark, mean of three channels 73 against the join's 98, and 835 px with red over 170
        // against the join's 1,496. Asked: \"the bed as LIGHT\": \"hottest (orange into yellow) at the cracks' lips and at the scorch, deep red at its edge\"; \"heat in at least
        // three places\".) Past HEAT.slow.near of the button's box the cooled bed is light: the seams between the crust's plates burn orange into yellow, the stone beside their
        // lips takes their light and falls to a deep red away from them and toward the bed's edge; and every bed cools to this, not the one under the button alone. It falls with
        // the heat on one curve from 10106's, and no wave runs through it.
        // (The sheet critic, 12:33 PM MT, December 2, on sheets 83k and 83l: the fall too slow, 71 in 100 from 10250 to 10370 where the curve asks 53. The Builder, 5:19 AM MT:
        // about half of 10106's red on 10238, about a quarter on 10370.) The bed's light falls on the one curve of the heat, the veins' own.
        float lightL = wHeatLeftAt( vP, uFrame );
        float halo = 1.0 - smoothstep( seamW, seamW + ${glx(HEAT.light.halo)}, seamN );
        halo *= seamFork;
        vec2 pl1 = ( vP - vec2( ${glx(HEAT.light.places[0][0])}, ${glx(HEAT.light.places[0][1])} ) ) / vec2( ${glx(HEAT.light.places[0][2])}, ${glx(HEAT.light.places[0][3])} ), pl2 = ( vP - vec2( ${glx(HEAT.light.places[1][0])}, ${glx(HEAT.light.places[1][1])} ) ) / vec2( ${glx(HEAT.light.places[1][2])}, ${glx(HEAT.light.places[1][3])} );
        float placed = max( ${glx(HEAT.light.places[0][4])} * exp( -dot( pl1, pl1 ) ), ${glx(HEAT.light.places[1][4])} * exp( -dot( pl2, pl2 ) ) ) * min( 1.0, 0.5 + 0.9 * beds );
        // (The sheet critic, 3:51 PM MT, December 2: the coal bed carried east in two or three unlike lengths with crust between. MEASURED 7:08 PM MT on the marked frame
        // dbg2 of 10370: east of film x 790 in the walk's view the only ground this drawing lays is a strip of cold soot about 13 px deep, from film (793, 483) up to
        // (893, 457), between the fallen blocks and the broken gun; north of it the floor is the join's own belt of veins, where nothing of this is drawn, and south of
        // it a raised slab's top.) The first length lies in the berm east of the bed, the faint tail in that strip, past the band's warmth: they do not wait for it, and
        // their foot is their own, torn (HEAT.light.moreFoot: where it ends, how far the noise tears it, how hard its edge is).
        float placedM = 0.0;
${HEAT.light.more.map((m) => `        { vec2 pm = ( vP - vec2( ${glx(m[0])}, ${glx(m[1])} ) ) / vec2( ${glx(m[2])}, ${glx(m[3])} ); float dm = dot( pm, pm ); placedM = max( placedM, ${glx(m[4])} * exp( -dm * dm ) * min( 1.0, 0.6 + 0.8 * beds ) ); }`).join('\n')}
        // (MEASURED on draw g17: the one upper patch, an oval, held two rows of lumps at its middle and one at its ends.) An upper patch is squarer than an oval
        // (x^4 + y^4), so that it is as deep at its ends as at its middle.
        float placedU = 0.0;
${HEAT.light.upper.map((m) => `        { vec2 pm = ( vP - vec2( ${glx(m[0])}, ${glx(m[1])} ) ) / vec2( ${glx(m[2])}, ${glx(m[3])} ); vec2 pm2 = pm * pm; float dm = dot( pm2, pm2 ); placedU = max( placedU, ${glx(m[4])} * exp( -dm ) * min( 1.0, 0.6 + 0.8 * beds ) ); }`).join('\n')}
        float upperK = step( placedM, placedU ) * step( 0.001, placedU );
        placedM = max( placedM, placedU );
        float lightMore = placedM * smoothstep( 0.0, ${glx(HEAT.light.moreFoot[2])}, placedM - ${glx(HEAT.light.moreFoot[0])} - ${glx(HEAT.light.moreFoot[1])} * ( wNoise( vP * 0.09 + 71.0 ) - 0.5 ) ) * farKept * bitten * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox ) * uAfter;
        float lightM = max( bedM, placed * warm * farKept * bitten * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox ) * uAfter );
        // No seam crosses a lit vein: beside it the seams are out for HEAT.light.yields px.
        float yieldK = 0.0;
        for ( int i = 0; i < 3; i++ ) {
          float fi = float( i ), sd = sign( acr0 );
          float lineAt = wide * ( 0.2 + 0.17 * fi ) + ${glf(BAND.vein.wander)} * ( wNoise( vec2( along * 0.011 + fi * 5.3, sd * 3.0 + fi ) ) - 0.5 ) + ${glf(BAND.vein.jag)} * ( wNoise( vec2( along * 0.07, sd * 5.0 + fi * 2.0 ) ) - 0.5 );
          float lit = smoothstep( 0.44, 0.52, wNoise( vec2( along / ${glf(BAND.vein.long)} + fi * 3.1, sd * 2.0 + fi * 7.0 ) ) );
          // (MEASURED 7:12 PM MT, December 2, on three marked frames of 10370, draws dbg1 to dbg3: the bed ended at film x 700 because a vein of the band runs from there up
          // to the east, film (700, 495) to (840, 435), and for 85 px of it the vein lies dark between two of its lit lengths (HEAT.light.part); the seams yielded to it all
          // the same, 18 px on either side, so that stretch had neither vein nor coals and the bed's light stood at nothing in it.) Past the button's reach the seams yield
          // only to a length of vein that burns: in the dark crust between two lengths the bed's own coals lie.
          lit *= mix( 1.0, smoothstep( ${glx(HEAT.light.part[1])}, ${glx(HEAT.light.part[2])}, wNoise( vec2( along / ${glx(HEAT.light.part[0])} + fi * 9.1, sd * 4.0 + 2.0 ) ) ), slowNear * uAfter );
          float outer = abs( acr0 ) - lineAt;
          // (MEASURED on draw h17 of 10250: with the far side alone out, two seams that met at the vein from the near side still stood on it as a crown of four arms.) On the
          // near side too the seams stop short of the vein, but for a narrow gate here and there (HEAT.light.gate px apart, a few px wide) through which one seam alone
          // reaches it: a fork of three unlike arms.
          float gate = smoothstep( 0.74, 0.8, wNoise( vec2( along / ${glx(HEAT.light.gate)} + fi * 3.7, sd * 6.0 + 1.0 ) ) );
          yieldK = max( yieldK, lit * ( 1.0 - smoothstep( ${glx(HEAT.light.yields * 0.6)}, ${glx(HEAT.light.yields)}, abs( outer ) ) ) * ( outer > 0.0 ? 1.0 : 1.0 - gate ) );
        }
        // The arms of a fork are unlike: a seam burns brighter in one stretch than in the next.
        float arm = mix( ${glx(HEAT.light.arms[0])}, ${glx(HEAT.light.arms[1])}, smoothstep( 0.3, 0.7, wNoise( vP * 0.04 + 57.0 ) ) );
        arm *= seamFork;
        // The bed's outer edge is ragged, and a lump of dark crust stands into it here and there.
        float footN = ${glx(HEAT.light.foot[1])} * ( wNoise( vec2( along * 0.07, 3.0 + 4.0 * sign( acr0 ) ) ) - 0.5 ) + ${glx(HEAT.light.foot[2])} * smoothstep( 0.62, 0.72, wNoise( vec2( along * 0.024, 9.0 + 4.0 * sign( acr0 ) ) ) );
        float footK = smoothstep( 0.0, 0.07, warm - ${glx(HEAT.light.foot[0])} - footN ) * ( ${glx(1 - HEAT.light.rim)} + ${glx(HEAT.light.rim)} * smoothstep( 0.0, 0.3, warm - ${glx(HEAT.light.foot[0])} - footN ) );
        // Inside a further bed (HEAT.light.more) the light is coals: small lumps of crust, a bright crack between two of them here and there, a dull red on a lump or two.
        float coalUp = mix( 1.0, ${glx(HEAT.light.upCell)}, upperK );
        vec3 coalF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} * coalUp + 113.0 );
        coalF = wLumps( coalF, vP, coalUp );
        float coalW = mix( ${glx(HEAT.light.coal.wide[0])}, ${glx(HEAT.light.coal.wide[1])}, wNoise( vP * 0.06 + 23.0 ) ) * coalUp;
        float coalLine = 1.0 - smoothstep( coalW, coalW + ${glx(HEAT.light.coal.soft)} * coalUp, coalF.x );
        float coalLit = smoothstep( ${glx(HEAT.light.coal.lit[0])}, ${glx(HEAT.light.coal.lit[1])}, wNoise( vP * 0.1 + 41.0 ) + ${glx(HEAT.light.upLit)} * upperK );
        float coalLip = 1.0 - smoothstep( coalW, coalW + ${glx(HEAT.light.coal.lip[1])}, coalF.x );
        float coalFork = smoothstep( ${glx(HEAT.light.forks.coal[0])}, ${glx(HEAT.light.forks.coal[1])}, coalF.y );
        // (HEAT.light.net: lit seams and joints in pieces, no net.)
        float netK = smoothstep( ${glx(HEAT.light.net.piece[0])}, ${glx(HEAT.light.net.piece[1])}, ${glx(1 - HEAT.light.net.wide[1])} * wNoise( vP * ${glx(HEAT.light.net.fine)} + 151.0 ) + ${glx(HEAT.light.net.wide[1])} * wNoise( vP * ${glx(HEAT.light.net.wide[0])} + 97.0 ) );
        float coalT = coalLit * ( mix( ${glx(HEAT.light.coal.line[0])}, ${glx(HEAT.light.coal.line[1])}, wNoise( vP * 0.21 + 67.0 ) ) * coalLine * coalFork * netK + ${glx(HEAT.light.coal.lip[0])} * coalLip * coalLip * coalFork * ( 1.0 - coalLine ) )
          + ${glx(HEAT.light.coal.face[2])} * smoothstep( ${glx(HEAT.light.coal.face[0])}, ${glx(HEAT.light.coal.face[1])}, coalF.z ) * ( 1.0 - coalLine ) * ( 0.6 + 0.4 * wNoise( vP * 0.45 + 13.0 ) );
        float moreK = smoothstep( 0.0, 0.1, lightMore );
        lightM = lightM * footK * ( 1.0 - moreK ) * wLightOut( vP );
        float lightT = lightM * lightL * ( 1.0 - yieldK ) * netK * ( ${glx(HEAT.light.line)} * seamLine * arm + ${glx(HEAT.light.beside)} * halo * halo * ( 0.7 + 0.3 * wNoise( vP * 0.45 + 13.0 ) ) * mix( ${glx(HEAT.light.tile[0])}, 1.0, smoothstep( ${glx(HEAT.light.tile[1])}, ${glx(HEAT.light.tile[2])}, wNoise( vP * 0.16 + 29.0 ) ) ) );
        // (The Builder, 1:43 AM MT, December 2: \"Nothing near the button may be brighter than the button\"; the critic on sheet 74a: \"yellow only in the far beds\".)
        lightT = max( lightT, lightMore * wLightOut( vP ) * lightL * ( 1.0 - yieldK ) * coalT );
        // (HEAT.light.cores: the pools' lumps glow from their cores; the crust closes over them and the cores go from orange to a dull red through the walk.)
        {
          float hP = wHeatLeftAt( vP, ${glf(CUE.PRESS)} );
          float hK = pow( clamp( ( lightL - hP ) / ( 1.0 - hP ), 0.0, 1.0 ), ${glx(HEAT.light.cores.shape)} );
          float coreId2 = fract( coalF.z * 7.31 + 0.37 ), coreId3 = fract( coalF.z * 13.7 + 0.11 );
          float coreZ = mix( coalF.z, wNoise( vP * ${glx(HEAT.light.cores.group[0])} + 211.0 ), ${glx(HEAT.light.cores.group[1])} );
          float coreD = min( coalF.x, ${glx(HEAT.light.cores.round)} * coalF.y ) + ${glx(HEAT.light.cores.rag)} * ( wNoise( vP * 0.5 + 83.0 ) - 0.5 );
          float coreLife = smoothstep( 0.0, ${glx(HEAT.light.cores.fade)}, mix( ${glx(HEAT.light.cores.lit[0])}, ${glx(HEAT.light.cores.lit[1])}, hK ) - coreZ );
          float coreRim = ( mix( ${glx(HEAT.light.cores.rim[0])}, ${glx(HEAT.light.cores.rim[1])}, hK ) + ${glx(HEAT.light.cores.closes)} * ( 1.0 - coreLife ) ) * mix( ${glx(HEAT.light.cores.crust[0])}, ${glx(HEAT.light.cores.crust[1])}, coreId3 );
          float coreK = smoothstep( coreRim, coreRim + ${glx(HEAT.light.cores.soft)}, coreD ) * coreLife * mix( ${glx(HEAT.light.cores.grade[0])}, 1.0, smoothstep( coreRim, coreRim + ${glx(HEAT.light.cores.grade[1])}, coreD ) );
          float coreLevel = mix( ${glx(HEAT.light.cores.level[0])}, ${glx(HEAT.light.cores.level[1])}, hK ) * ( 0.45 + 0.55 * coreLife ) * mix( ${glx(HEAT.light.cores.unlike)}, 1.0, coreId2 ) * ( 0.8 + 0.2 * wNoise( vP * 0.45 + 13.0 ) );
          float coreIn = max( min( 1.0, 1.6 * lightM ) * wPool( vP ), min( 1.0, 1.6 * lightMore ) * wLightOut( vP ) ) * ( 1.0 - smoothstep( ${glx(HEAT.light.cores.east[0])}, ${glx(HEAT.light.cores.east[1])}, vP.x ) );
          lightT = max( lightT, coreIn * ( 1.0 - yieldK ) * coreK * coreLevel );
        }
        lightT = min( lightT, mix( ${glx(HEAT.light.most[1])}, ${glx(HEAT.light.most[0])}, byCap ) );
        vec3 lightDeep = vec3( ${glx(HEAT.light.deep[0])}, ${glx(HEAT.light.deep[1])}, ${glx(HEAT.light.deep[2])} ), lightOrange = vec3( ${glx(HEAT.light.orange[0])}, ${glx(HEAT.light.orange[1])}, ${glx(HEAT.light.orange[2])} ), lightYellow = vec3( ${glx(HEAT.light.yellow[0])}, ${glx(HEAT.light.yellow[1])}, ${glx(HEAT.light.yellow[2])} );
        vec3 lightGlow = lightDeep * smoothstep( 0.04, 0.3, lightT ) + ( lightOrange - lightDeep ) * smoothstep( 0.3, 0.75, lightT ) + ( lightYellow - lightOrange ) * smoothstep( 0.8, 1.2, lightT );
        seamGlow = mix( seamGlow, lightGlow, slowNear * uAfter );
        // Past the button's reach the bed is this light whole from the heat of 10238 on: the dull red patches that lay on the plates there go out between 10106 and 10238.
        // (The sheet critic, 12:33 PM MT, December 2: \"the bed must crust over in pieces (dark islands that grow), not cross-fade\".) Each place of the bed turns at its own
        // moment between the two heats: a low noise over the plates says when, so the crust comes as islands that grow and join.
        float lightAll = slowNear * uAfter * wCrusted( vP, uHeat );
        glows = mix( glows, seamGlow, max( cooled * mix( underCap, 1.0, slowNear * uAfter ), lightAll ) );
      }
      c = mix( c, soot, uDay.x * inside * smoothstep( 0.02, 0.12, a0 ) );
      // What glows is its own light and does not wait for the room's day: it stands whole from the frame the beam is gone (uAfter: none while the beam is whole, 1 with no beam), while
      // the crust under it comes with the day as before. Till now both came with the day, which is a fifth at 10069 and whole only at 10166: the ground was reddest two seconds after the
      // beam and not as it ends. By day (from 10166 on) nothing is changed by this.
      // (no light of the heat under a lying pane: PANE)
      glows *= wPaneOut( vP );
      glows *= ${W_ON}; // SCRATCH-DBG
      c += glows * max( uDay.x, uAfter ) * inside * smoothstep( 0.02, 0.12, a0 );
      // (MEASURED on the draw of 10250 with the bed as light: 1 px of the button's 10 px ring redder by 1 level than on the join, 6 film px under the cap. The cause: the
      // light lay on pale ground and on the veins' own, the sum passed the lens's glow threshold and the lens spread it to the ring.) Within HEAT.coolNear[1] px of the
      // button's box the lit ground as a whole stays under the lens's cap, its colour kept; what gives no light is not touched.
      c = mix( c, wCap( c, ${glx(HEAT.cap)} ), uAfter * ( 1.0 - smoothstep( ${glx(HEAT.coolNear[1])}, ${glx(HEAT.coolNear[1] + 60)}, dBox ) ) * step( 0.02, max( glows.r, max( glows.g, glows.b ) ) ) );
    }
    a *= 1.0 - uDay.z * uDay.x * ( 1.0 - inside );
    // (Past the edge by day what is left of the thin soot is a grey smudge, not the night's warm brown: on the pale floor that brown read as orange stains.)
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) c = mix( c, vec3( 0.05, 0.04, 0.034 ) * uDim, uDay.x * ( 1.0 - inside ) );
    // (The sheet critic on sheet 62: a paler patch under and left of the arrow.) No drift of pale ash lies on the scorch or on its soft edge by day.
    if ( vLife.y < -1.5 ) a *= 1.0 - uDay.x * ( 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - 10.0, wide * ${BAND.edge.toFixed(2)} + 30.0, broken ) );
    // (The sheet critic on sheet 62: the edge soft, soot feathering 20 to 40 film px into the pale floor with pale grit on it.) Over its last 22 px (45 film px from above) the soot thins evenly
    // to nothing, as powder: no flake, no line, no streak.
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      // (The Builder on sheet 63: the edge is an airbrushed fade; break it into chips and soot. The critic on sheet 64: no hard tongue, soot thinning over 20 to 40 px with pale grit.)
      // Over its last 34 px the crust ends in chips: broken cells of about 9 px with straight sides, each whole or gone, more of them gone toward the edge, with thin soot as powder under
      // and between them, thinning to nothing.
      float edgeT = smoothstep( wide * ${BAND.edge.toFixed(2)} - 34.0, wide * ${BAND.edge.toFixed(2)} + 2.0, broken );
      float dust = 0.5 * wNoise( vP * 0.13 + 91.0 ) + 0.5 * wNoise( vP * 0.8 + 37.0 );
      vec3 chip = wFork( ( vP + 5.0 * ( vec2( wNoise( vP * 0.07 + 3.0 ), wNoise( vP * 0.07 + 19.0 ) ) - 0.5 ) ) * 0.11 + 61.0 );
      float stays = step( edgeT * 1.2 - 0.12, chip.z ) * mix( 1.0, smoothstep( 0.03, 0.1, chip.x ), smoothstep( 0.0, 0.3, edgeT ) );
      float powder = pow( 1.0 - edgeT, 1.5 ) * ( 0.35 + 0.6 * dust );
      a *= mix( 1.0, clamp( max( stays, powder ), 0.0, 1.0 ), uDay.x * inside );
      // (The sheet critic on sheet 68: a band of soot on the pale floor beyond the broken edge, fading out over 60 px or more at 1920; black-brown and soft, as in his approved picture.)
      // Over ${glf(BAND.soot)} px past the edge, uneven, thinning to nothing; none within 20 px of the words Click to submit.
      float beyond = 1.0 - smoothstep( -6.0, ${glf(BAND.soot)}, broken - wide * ${BAND.edge.toFixed(2)} );
      float offWords = smoothstep( 20.0, 50.0, length( max( abs( vP - vec2( ${glf(WORDS.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - WORDS.y)} ) ) - vec2( ${glf(WORDS.half[0])}, ${glf(WORDS.half[1])} ), 0.0 ) ) );
      // (The sheet critic on sheet 69: the soot beyond the broken edge is faint, the edge is still a hard line.) Thick at the edge, so that the crust ends in soot and not in a line.
      a = max( a, 0.92 * uDay.x * ( 1.0 - inside ) * pow( beyond, 1.4 ) * ( 0.35 + 0.65 * wNoise( vec2( along * 0.022, acr0 * 0.11 ) + 71.0 ) ) * ( 0.45 + 0.55 * wNoise( vP * 1.1 + 9.0 ) ) * offWords * edgeNew * smoothstep( 0.0, 0.06, a0 ) );
    }
    // (The approved picture: past the broken edge a spray of soot and crumbs of crust, thick at the edge and thinning out.) Grains of soot over BAND.spray px past the edge, by day, on the band only.
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      float past = clamp( ( broken - wide * ${BAND.edge.toFixed(2)} ) / ${glf(BAND.spray)}, 0.0, 1.0 );
      // (Grit, not a mosaic: single crumbs of crust with straight broken sides, two to six px across, many at the edge and few farther out, in patches.)
      float patchy = 0.3 * ( wNoise( vP * 0.045 + 3.0 ) - 0.5 );
      float grain = 0.0;
      // (Two sizes: fine grit thick right at the edge over the first part of the spray, and larger chips that thin out over all of it.)
      for ( int layer = 0; layer < 2; layer++ ) {
        float fine = float( layer );
        vec2 gq = vP / ( ${glf(BAND.grit)} * ( 1.0 - 0.45 * fine ) ) + 37.0 * fine, gi = floor( gq );
        float thin = mix( 0.0, 0.9 + 0.2 * fine, pow( clamp( past * ( 1.0 + 1.2 * fine ), 0.0, 1.0 ), 0.8 ) ) + patchy;
        for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
          vec2 g = gi + vec2( float( i ), float( j ) );
          vec2 dq = gq - ( g + vec2( wHash( g * 1.3 + 5.1 ), wHash( g * 2.9 + 23.7 ) ) );
          // (each crumb a chip with straight sides: a turned box, longer one way, one corner cut off)
          float ga = 6.283 * wHash( g * 7.7 + 1.0 ), rr = 0.22 + 0.3 * wHash( g * 5.3 + 2.0 );
          vec2 dr = vec2( dq.x * cos( ga ) + dq.y * sin( ga ), dq.y * cos( ga ) - dq.x * sin( ga ) );
          float chip = max( max( abs( dr.x ), abs( dr.y ) * ( 1.2 + 0.9 * wHash( g * 6.1 + 9.0 ) ) ), ( dr.x + dr.y ) * 0.95 );
          grain = max( grain, step( thin, wHash( g * 4.1 + 41.0 ) ) * ( 1.0 - smoothstep( rr - 0.07, rr + 0.07, chip ) ) );
        }
      }
      // (The sheet critic on sheet 62: the black flakes out, or a tenth of their number.) One crumb in ten stays, as small debris.
      a = max( a, 0.92 * uDay.x * grain * step( 0.9, wHash( floor( vP / ${glf(BAND.grit)} ) * 3.7 + 71.0 ) ) * ( 1.0 - inside ) * ( 1.0 - past * past ) * edgeNew * smoothstep( 0.02, 0.12, a0 ) );
      // (His approved picture: cracks running out of the scorch into the floor.) The wide cracks of the charred ground go on past the edge and die within 46 px.
      {
        float outBig, outLit, outGlow; wChar( vP, 0.0, 0.0, 0.0, outBig, outLit, outGlow );
        // (no hard dark tongue: a wide crack ends within 12 px of the edge; the thin ones go on)
        float run = outBig * mix( 1.0, 1.0 - smoothstep( 2.0, 12.0, broken - wide * ${BAND.edge.toFixed(2)} ), step( 0.82, outBig ) ) * ( 1.0 - smoothstep( 6.0, 46.0, broken - wide * ${BAND.edge.toFixed(2)} ) ) * ( 1.0 - inside ) * uDay.x * smoothstep( 0.02, 0.12, a0 );
        // (small dark specks of soot on the pale floor, in uneven patches, thinning out over the spray)
        run = max( run, 0.7 * smoothstep( 0.84, 0.92, wNoise( vP * 1.15 + 7.0 ) ) * smoothstep( 0.3, 0.6, wNoise( vP * 0.07 + 53.0 ) ) * ( 1.0 - past ) * ( 1.0 - inside ) * uDay.x * smoothstep( 0.02, 0.12, a0 ) );
        run *= edgeNew;
        c = mix( c, vec3( 0.03, 0.027, 0.025 ) * uDim, run );
        a = max( a, 0.85 * run );
      }
    }
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      // (The Builder, 10:18 AM MT, December 1: a few flecks only, a dull ember red, darker than the button.)
      float fleck = smoothstep( 0.9, 0.95, wNoise( vP * 0.47 + 53.0 ) ) * smoothstep( 0.56, 0.74, wNoise( vP * 0.03 + 11.0 ) );
      c += vec3( 0.4, 0.095, 0.016 ) * fleck * 0.0 * uDay.x * inside * ( 0.55 + 0.35 * sin( uFrame * 0.05 + vP.x * 0.19 + vP.y * 0.11 ) ) * ( 1.0 - smoothstep( wide * 0.5, wide * 0.95, off ) );
      // (The Builder, 7:38 PM MT: glowing cracks in long streaks along the line; cracks, not flecks.) The band's ground is broken in blocks longer along the beam than across; the joints glow in two long
      // streaks, one on each side of the cut, that close toward the band's two points, in stretches with dark between. Never brighter than the button.
      vec2 bn = normalize( dv );
      float acr = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), vec2( -bn.y, bn.x ) );
      float jointD = wCrack( vec2( along / 38.0, acr / 17.0 ) + 9.0 + 0.35 * vec2( wNoise( vP * 0.05 + 3.0 ), wNoise( vP * 0.05 + 19.0 ) ) );
      // (Only stretches of a joint glow: short broken lines in clusters, not a net.)
      float pieceN = 0.6 * wNoise( vec2( along * 0.03, acr * 0.085 ) + 3.0 ) + 0.4 * wNoise( vec2( along * 0.08, acr * 0.2 ) + 41.0 );
      float piece = smoothstep( 0.44, 0.58, pieceN );
      // (While it is hot: the joints of the whole band outside the beam's own width.)
      float hotStreak = smoothstep( 0.36, 0.52, pieceN ) * smoothstep( 92.0, 114.0, off ) * ( 1.0 - smoothstep( wide * 0.7, wide * 0.92, off ) );
      float mid = wide * 0.46 + 20.0 * ( wNoise( vec2( along * 0.011, sign( acr ) * 3.0 ) + 5.0 ) - 0.5 );
      float streak = ( 1.0 - smoothstep( 9.0, 30.0 + 0.1 * wide, abs( abs( acr ) - mid ) ) ) * smoothstep( 0.3, 0.55, wNoise( vec2( along * 0.009, sign( acr ) * 7.0 ) + 23.0 ) );
      streak = piece * max( streak, 0.3 * smoothstep( 0.66, 0.82, wNoise( vec2( along * 0.014, acr * 0.03 ) + 37.0 ) ) ) * smoothstep( 14.0, 36.0, off ) * ( 1.0 - smoothstep( wide * 0.62, wide * 0.8, off ) );
      // (The Builder, 9:48 AM MT, December 2, on the heat of the walk: "The red falls from frame to frame, never rises." MEASURED 9:52 AM MT on draws h7 and h10 at the
      // picture's right edge, film x 920 to 959, y 316 to 363: about 230 px redder by over 8 levels, at most 25, from 10250 to 10310 and again to 10370, and as many less red:
      // this slow wave through the band's joints. With no beam (uAfter) the wave calms between the heat of 10069 (HEAT.slow.calm) and that of 10106 (knee), and from there
      // the joints fall with the ground's one slow curve, to HEAT.slow.least of themselves. While the beam burns nothing changes.)
      float waveK = mix( 1.0, smoothstep( ${glx(HEAT.slow.knee)}, ${glx(HEAT.slow.calm)}, uHeat ), uAfter );
      float bandLeft = uHeat >= ${glx(HEAT.slow.knee)} ? 1.0 : exp( -( ${glx(HEAT.slow.knee)} - uHeat ) / ${glx(HEAT.slow.fall)} );
      float bandFade = mix( 1.0, ${glx(HEAT.slow.least)} + ${glx(1 - HEAT.slow.least)} * bandLeft, uAfter );
      float breathe = ( 0.7 + 0.3 * waveK * sin( uFrame * 0.04 + along * 0.05 + acr * 0.03 ) ) * bandFade;
      // (By day: no net of dark wavy joints and no glowing net. Hair cracks in short pieces, dark; and of the joints only two or three short broken stretches glow, a dull ember red, a thin core
      // with no glow round it, each a few tens of px.)
      float hair = smoothstep( 0.6, 0.72, 0.6 * wNoise( vP * 0.02 + 77.0 ) + 0.4 * wNoise( vP * 0.055 + 9.0 ) );
      // (out: the shared charred ground has its own web of cracks and its embers)
      float shortVein = smoothstep( 0.72, 0.8, 0.6 * wNoise( vec2( along * 0.02, acr * 0.05 ) + 63.0 ) + 0.4 * wNoise( vec2( along * 0.06, acr * 0.13 ) + 5.0 ) ) * smoothstep( 14.0, 36.0, off ) * ( 1.0 - smoothstep( wide * 0.55, wide * 0.75, off ) ) * inside;
      c += ( vec3( 0.44, 0.125, 0.02 ) * ( 1.0 - smoothstep( 0.03, 0.075, jointD ) ) + vec3( 0.12, 0.018, 0.004 ) * ( 1.0 - smoothstep( 0.05, 0.2, jointD ) ) ) * hotStreak * hotK * ( 1.0 - uDay.x ) * breathe;
      // (The Builder, 8:09 PM MT: veins long, 150 to 400 px, running along the band and forking.) Three veins on each side of the cut, each a ragged line that wanders along the band and lies lit in long
      // stretches with dark between; where two wander together they fork. A thin bright core with a little glow round it; never brighter than the button.
      float veins = 0.0, veinCore = 0.0, veinBeside = 0.0, veinsP = 0.0, veinsB = 0.0;
      for ( int i = 0; i < 3; i++ ) {
        float fi = float( i ), sd = sign( acr );
        float lineAt = wide * ( 0.2 + 0.17 * fi ) + ${glf(BAND.vein.wander)} * ( wNoise( vec2( along * 0.011 + fi * 5.3, sd * 3.0 + fi ) ) - 0.5 ) + ${glf(BAND.vein.jag)} * ( wNoise( vec2( along * 0.07, sd * 5.0 + fi * 2.0 ) ) - 0.5 );
        float lit = smoothstep( 0.44, 0.52, wNoise( vec2( along / ${glf(BAND.vein.long)} + fi * 3.1, sd * 2.0 + fi * 7.0 ) ) );
        float far = abs( abs( acr ) - lineAt );
        veins = max( veins, lit * ( ( 1.0 - smoothstep( 1.0, 2.8, far ) ) + 0.22 * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );
        // (past the button's reach a vein lies in lengths of unlike brightness with dark crust between: HEAT.light.part)
        float part = smoothstep( ${glx(HEAT.light.part[1])}, ${glx(HEAT.light.part[2])}, wNoise( vec2( along / ${glx(HEAT.light.part[0])} + fi * 9.1, sd * 4.0 + 2.0 ) ) ) * mix( ${glx(HEAT.light.part[3])}, ${glx(HEAT.light.part[4])}, wNoise( vec2( along / ${glx(HEAT.light.part[0] * 1.7)} + fi * 2.7, sd + 11.0 ) ) );
        // (HEAT.light.veinRag: uneven in width, breaking off in short gaps.)
        float ragW = mix( ${glx(HEAT.light.veinRag.wide[0])}, ${glx(HEAT.light.veinRag.wide[1])}, wNoise( vec2( along / ${glx(HEAT.light.veinRag.wide[2])} + fi * 4.3, sd * 9.0 + 3.0 ) ) );
        float ragGap = smoothstep( ${glx(HEAT.light.veinRag.gap[0])}, ${glx(HEAT.light.veinRag.gap[1])}, wNoise( vec2( along / ${glx(HEAT.light.veinRag.gap[2])} + fi * 6.7, sd * 8.0 + 5.0 ) ) );
        // (HEAT.light.brk: short unlike strokes with dark between, no bar.)
        float brAl = ( along + ${glx(HEAT.light.brk.warp[0])} * ( wNoise( vec2( along / ${glx(HEAT.light.brk.warp[1])} + fi * 2.9, sd * 7.0 + 13.0 ) ) - 0.5 ) ) / ${glx(HEAT.light.brk.cell)};
        vec2 brId = vec2( floor( brAl ), fi * 7.0 + sd * 3.0 + 0.5 );
        float brF = fract( brAl ), brS = ${glx(HEAT.light.brk.from[0])} + ${glx(HEAT.light.brk.from[1])} * wHash( brId ), brE = min( 1.0, brS + ${glx(HEAT.light.brk.long[0])} + ${glx(HEAT.light.brk.long[1])} * wHash( brId + 5.7 ) );
        float brK = step( ${glx(HEAT.light.brk.dark)}, wHash( brId + 11.3 ) ) * smoothstep( brS - 0.05, brS + 0.05, brF ) * ( 1.0 - smoothstep( brE - 0.05, brE + 0.05, brF ) ) * mix( ${glx(HEAT.light.brk.level[0])}, ${glx(HEAT.light.brk.level[1])}, wHash( brId + 23.9 ) );
        float brG = smoothstep( ${glx(HEAT.light.brk.group[1])}, ${glx(HEAT.light.brk.group[2])}, wNoise( vec2( along / ${glx(HEAT.light.brk.group[0])} + fi * 5.1, sd * 3.0 + 7.0 ) ) );
        float ragGap0 = ragGap;
        ragGap *= brK;
        veinsB = max( veinsB, lit * ( brK * ( 1.0 - smoothstep( 1.0, 2.8, far ) ) + 0.22 * brG * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );
        veinsP = max( veinsP, min( 1.0, part ) * lit * ( ragGap * ( 1.0 - smoothstep( 1.0 * ragW, 2.8 * ragW, far ) ) + 0.22 * ragGap0 * brG * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );
        veinCore = max( veinCore, part * lit * ragGap * ( 1.0 - smoothstep( 0.8 * ragW, 2.4 * ragW, far ) ) );
        veinBeside = max( veinBeside, part * lit * mix( ${glx(HEAT.light.brk.side)}, 1.0, brG ) * ( 1.0 - smoothstep( 2.0, ${glx(HEAT.light.veinFar)}, far ) ) );
      }
      float veinIn = smoothstep( 26.0, 44.0, off ) * inside * ( 1.0 - smoothstep( wide * 0.66, wide * 0.8, off ) );
      veins *= veinIn;
      veinsP *= veinIn;
      veinsB *= veinIn;
      // (The Builder: no long veins by day. They burn while the bed is hot and are out as the day returns.)
      c += vec3( 0.52, 0.15, 0.025 ) * veins * smoothstep( 92.0, 114.0, off ) * hotK * ( 1.0 - uDay.x ) * breathe;
      // (The sheet critic, 10:31 AM MT, December 2, on sheet 83h: \"The join's long bright seam is covered\"; asked: \"the join's long seam kept seen\", \"hottest (orange into
      // yellow) at the cracks' lips\".) The join lit these veins by day (old.ts: veins * max( uDay.x, ... ) * breathe); this ground put them out. From the frame the beam is gone
      // they burn here again, steady, at HEAT.light.vein of the join's, with no wave; and past HEAT.slow.near of the button's box they are the hottest line of the ground: a
      // core orange into yellow and its light a deep red on the stone beside, both falling with the heat on the beds' one curve.
      {
        float dBoxV = length( max( abs( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
        float nearV = smoothstep( ${glx(HEAT.slow.near[0])}, ${glx(HEAT.slow.near[1])}, dBoxV ) * uAfter;
        float veinL = wHeatLeftAt( vP, uFrame );
        // (HEAT.light.veinTorn: the side light lies whole in the beds' lumps, with crust and joints, on every frame.)
        float vbAll = ${glx(HEAT.light.veinBeside)} * veinBeside * veinBeside * veinIn * nearV;
        float vbNow = vbAll * veinL;
        vec3 vtF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} + 113.0 );
        vtF = wLumps( vtF, vP, 1.0 );
        float vtW = mix( ${glx(HEAT.light.coal.wide[0])}, ${glx(HEAT.light.coal.wide[1])}, wNoise( vP * 0.06 + 23.0 ) );
        float vtLine = 1.0 - smoothstep( vtW, vtW + ${glx(HEAT.light.coal.soft)}, vtF.x );
        float vtEdge = smoothstep( ${glx(HEAT.light.veinTorn.edge[0])}, ${glx(HEAT.light.veinTorn.edge[1])}, vbNow * ( 0.7 + 0.6 * wNoise( vP * 0.3 + 91.0 ) ) );
        float vtAt = mix( ${glx(HEAT.light.veinTorn.melt[0])}, ${glx(HEAT.light.veinTorn.melt[1])}, smoothstep( ${glx(HEAT.light.veinTorn.by[0])}, ${glx(HEAT.light.veinTorn.by[1])}, vbNow ) );
        float vtMelt = 1.0 - smoothstep( vtAt - 0.02, vtAt + 0.02, vtF.z );
        float vtK = vtEdge * mix( mix( ${glx(HEAT.light.veinTorn.crust)}, ${glx(HEAT.light.veinTorn.lump)}, vtMelt * wLumpHeart( vtF, vP ) ), ${glx(HEAT.light.veinTorn.line)}, vtLine );
        float veinT = min( mix( ${glx(HEAT.light.most[0])}, ${glx(HEAT.light.most[1])}, smoothstep( ${glx(HEAT.coolNear[0])}, ${glx(HEAT.coolNear[1])}, dBoxV ) ), max( veinIn * veinL * nearV * ${glx(HEAT.light.veinHot)} * veinCore, vbNow * vtK ) );
        vec3 vDeep = vec3( ${glx(HEAT.light.deep[0])}, ${glx(HEAT.light.deep[1])}, ${glx(HEAT.light.deep[2])} ), vOrange = vec3( ${glx(HEAT.light.orange[0])}, ${glx(HEAT.light.orange[1])}, ${glx(HEAT.light.orange[2])} ), vYellow = vec3( ${glx(HEAT.light.yellow[0])}, ${glx(HEAT.light.yellow[1])}, ${glx(HEAT.light.yellow[2])} );
        vec3 veinGlow = vDeep * smoothstep( 0.04, 0.3, veinT ) + ( vOrange - vDeep ) * smoothstep( 0.3, 0.75, veinT ) + ( vYellow - vOrange ) * smoothstep( 0.8, 1.2, veinT );
        // (one light, not two laid on one another: where the vein's own orange stands the hotter light takes its place and is never under it)
        // (past the button's reach the vein's own orange lies in the same lengths; outside the cap's ring it cools on the one curve; inside the ring it is the join's)
        float veinCool = wVeinCool( vP, uFrame );
        vec3 veinLit = max( vec3( 0.52, 0.15, 0.025 ) * mix( mix( veins, veinsB, smoothstep( ${glx(HEAT.light.brk.near[0])}, ${glx(HEAT.light.brk.near[1])}, dBoxV ) * uAfter ), veinsP, nearV ) * veinCool * ${glx(HEAT.light.vein)} * uAfter, veinGlow );
        // (The sheet critic, 12:33 PM MT, December 2: a red soft stain with a pale crack on the flat grey band in the east, paint on a top.) No vein is lit on those tops either.
        veinLit *= mix( 1.0, wLightOut( vP ), uAfter ) * wPaneOut( vP );
        veinLit *= ${W_ON}; // SCRATCH-DBG
        c += veinLit;
        // (the same bound as for the beds: by the button the lit ground stays under the lens's cap, also where a vein crosses a seam)
        c = mix( c, wCap( c, ${glx(HEAT.cap)} ), uAfter * ( 1.0 - smoothstep( ${glx(HEAT.coolNear[1])}, ${glx(HEAT.coolNear[1] + 60)}, dBoxV ) ) * step( 0.02, veinLit.r ) );
      }
    }
  }
  // (The small things lie on the band's own soot, by day, after the boss is gone.)
  if ( vLife.y < 0.0 && vLife.y > -1.5 && uSeam > 0.0 ) wThings( vP, uDim, uSeam, c, a );
  // (kept.ts: none of this ground where the join's is kept.)
  gl_FragColor = vec4( c, a * onSlab * min( 1.0, 0.3 + age * 14.0 ) * wKeptNew( vP ) );
#endif
}
`
// Which slab's top lies under each px of the page (0: none, a seam), for what is drawn across the seams. Made at the first film frame, never on the live site.
const slabMap: { value: THREE.DataTexture | null } = { value: null }
// (the same map for the join's kept ground, old.ts)
export const slabMapNow = slabMap
export function needSlabMap(): void {
  if (slabMap.value) return
  const w = PAGE.w, tall = PAGE.h
  const data = new Uint8Array(w * tall)
  SLABS.forEach((slab, n) => {
    const o = inset(slab, ARENA.seamHalf + 1)
    for (let j = 0; j < tall; j++) {
      const y = j + 0.5
      const xs: number[] = []
      for (let i = 0; i < o.length; i++) { const a = o[i]!, b = o[(i + 1) % o.length]!; if ((a.y > y) !== (b.y > y)) xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)) }
      xs.sort((p, q) => p - q)
      // The arena's y runs up: the texture's first row is the page's last.
      const row = (tall - 1 - j) * w
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k]! - 0.5)); x <= Math.min(w - 1, Math.floor(xs[k + 1]! - 0.5)); x++) data[row + x] = n + 1
    }
  })
  // The seams: each px of a seam goes with the nearer slab, as that slab's number + 100 (see uSeam). Sixteen steps out from every slab's edge cover the widest seam.
  let front: number[] = []
  for (let j = 0; j < tall; j++) for (let x = 0; x < w; x++) {
    const i = j * w + x
    if (data[i] && ((x > 0 && !data[i - 1]) || (x < w - 1 && !data[i + 1]) || (j > 0 && !data[i - w]) || (j < tall - 1 && !data[i + w]))) front.push(i)
  }
  for (let step = 0; step < 16 && front.length; step++) {
    const next: number[] = []
    for (const i of front) {
      const v = data[i]! > 100 ? data[i]! : data[i]! + 100, x = i % w, j = (i - x) / w
      if (x > 0 && !data[i - 1]) { data[i - 1] = v; next.push(i - 1) }
      if (x < w - 1 && !data[i + 1]) { data[i + 1] = v; next.push(i + 1) }
      if (j > 0 && !data[i - w]) { data[i - w] = v; next.push(i - w) }
      if (j < tall - 1 && !data[i + w]) { data[i + w] = v; next.push(i + w) }
    }
    front = next
  }
  const t = new THREE.DataTexture(data, w, tall, THREE.RedFormat, THREE.UnsignedByteType)
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  slabMap.value = t
}
export function markStuff(glow: boolean, slab: number): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uMap: slabMap, uSlab: { value: slab + 1 }, uSeam: now.seam, uLow: now.low, uBurnt: now.burnt, uBurntAt: now.burntAt, uBlast: now.blast, uBlastK: now.blastK, uCool: now.cool, uBeam: now.beam, uHot: now.hot, uLipFrom: now.lipFrom, uDay: now.day, uHeat: now.heat, uAfter: now.after, uKept: keptNow, uPane: panesNow.at, uPaneSize: panesNow.size }, vertexShader: MARK_VERTEX, fragmentShader: MARK_FRAGMENT,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending
  })
  if (glow) m.defines = { GLOW: 1 }
  return m
}

// A lifted piece of floor: lit by the room's one soft light on its faces and by the hole it stands at on the faces that look into it. aLife as for a mark. Its own colour comes with each piece.
const PIECE_VERTEX = /* glsl */ `
attribute vec4 aLife;
attribute vec3 aShape;
varying vec3 vN;
varying vec3 vOwn;
varying vec3 vAt;
varying vec3 vTint;
varying vec4 vLife;
varying vec3 vW;
varying float vLow;
varying float vBlock;
varying float vKept;
varying float vFar;
${keptGlsl()}
void main() {
  // (kept.ts: a piece that lies where the join's ground is kept is the join's piece, in shape and in tone.)
  vKept = step( 0.5, uKept ) * step( wKeptD( instanceMatrix[3].xy ), 12.0 );
  // (how far it lies from the kept ground, 0 at it to 1 from HEAT.reach px: none of the beds' red light falls on a piece at the kept ground)
  vFar = mix( 1.0, smoothstep( 12.0, 12.0 + ${glx(HEAT.reach)}, wKeptD( instanceMatrix[3].xy ) ), step( 0.5, uKept ) );
  vN = normalize( mat3( instanceMatrix ) * normal );
  vOwn = normal;
  // Each piece has an outline of its own: narrowed toward one end, sheared, its broken end drawn to a point.
  vec3 at = position;
  at.y *= 1.0 + 1.1 * aShape.x * at.x;
  at.x += 0.6 * aShape.y * at.y;
  at.x *= 1.0 - aShape.z * step( at.x, 0.0 ) * abs( at.y );
  // (The sheet critic on sheets 61 and 63, December 1: the cubes are clean boxes. A LOCAL TRIAL.) A piece as thick as it is wide is a broken lump, not a box: each of its corners is drawn in,
  // and each top corner sinks, by an amount of its own, so that its top breaks in facets and no two lumps are alike. Inward only: a lump never reaches past the box it was counted with.
  // A thin plate keeps its shape.
  float blockK = ( 1.0 - vKept ) * smoothstep( 0.3, 0.7, length( instanceMatrix[2].xyz ) / max( 1.0, min( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ) ) ) );
  float own = aLife.x * 0.0131 + aShape.x * 7.1 + aShape.y * 3.3 + aShape.z * 5.7;
  float sink = fract( sin( dot( vec3( position.xy * 3.1, own ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
  float draw = fract( sin( dot( vec3( position.yx * 5.3 + position.z, own + 1.7 ), vec3( 39.346, 11.135, 83.155 ) ) ) * 24634.6345 );
  at.z -= blockK * step( 0.0, position.z ) * 0.62 * sink;
  at.xy *= 1.0 - blockK * draw * mix( 0.12, 0.34, step( 0.0, position.z ) );
  vBlock = blockK;
  vAt = at;
  vLife = aLife;
#ifdef USE_INSTANCING_COLOR
  vTint = instanceColor;
#else
  vTint = vec3( 1.0 );
#endif
  vW = ( instanceMatrix * vec4( at, 1.0 ) ).xyz;
  // How high in the piece a point lies as the piece is turned now: -1 at its lowest corner, 1 at its highest.
  vLow = ( vW.z - instanceMatrix[3].z ) / max( 1.0, 0.5 * ( abs( instanceMatrix[0].z ) + abs( instanceMatrix[1].z ) + abs( instanceMatrix[2].z ) ) );
  // (The room's own two lines for the place on the screen, so that the boss helper's cut over the Submit button finds them: see capped in src/boss/film/cap.ts.)
  vec3 transformed = at;
  #include <project_vertex>
}
`
const PIECE_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform vec3 uKey;
uniform float uLava;
uniform float uCool;
uniform float uHeat;
uniform float uBeam;
uniform vec4 uBeamAt;
uniform vec4 uBeamWay;
uniform vec4 uBlast;
varying vec3 vW;
varying vec3 vN;
varying vec3 vOwn;
varying vec3 vAt;
varying vec3 vTint;
varying vec4 vLife;
varying float vLow;
varying float vBlock;
varying float vKept;
varying float vFar;
uniform float uAfter;
${LAVA}
void main() {
  #include <clipping_planes_fragment>
  float age = ( uFrame - vLife.x ) / 60.0;
  float heat = vLife.w + ( 1.0 - vLife.w ) * exp( -max( 0.0, age ) / vLife.y );
  vec3 n = normalize( vN );
  // (a broken lump is lit by the facets it really has)
  if ( vBlock > 0.01 ) {
    vec3 facet = normalize( cross( dFdx( vW ), dFdy( vW ) ) );
    if ( dot( facet, n ) < 0.0 ) facet = -facet;
    n = normalize( mix( n, facet, vBlock ) );
  }
  // The piece's own faces: its top is the floor's grey glaze, its sides and underside the dark rough body the floor breaks to.
  float top = step( 0.5, vOwn.z ), under = step( 0.5, -vOwn.z ), side = 1.0 - top - under;
  float grain = 0.82 + 0.36 * wNoise( vAt.xy * 9.0 + vAt.z * 5.0 );
  float rough = wNoise( vAt.xy * 23.0 + vAt.z * 17.0 );
  // How deep under the top a point of a side lies, 0 to 1.
  float deep = clamp( 0.5 - vAt.z, 0.0, 1.0 );
  // The body: the arena helper's clay (pale at the top edge, dark within the first third).
  // (The sheet critic on sheet 61, December 1: the comb out, a broken side in two plain tones. A LOCAL TRIAL.) No level layers: a pale band under the top and the dark body, the line between
  // them broken, each tone rough.
  vec3 clay = mix( vec3( 0.2, 0.185, 0.17 ), vec3( 0.075, 0.066, 0.06 ), smoothstep( 0.04, 0.3, deep + 0.3 * ( wNoise( vAt.xy * 5.0 + vAt.z * 3.0 + 11.0 ) - 0.5 ) ) ) * ( 0.6 + 0.8 * rough );
  // (the join's piece: its clay in layers, with dark splits)
  if ( vKept > 0.5 ) clay = mix( vec3( 0.2, 0.185, 0.17 ), vec3( 0.075, 0.066, 0.06 ), smoothstep( 0.0, 0.33, deep ) ) * ( 0.8 + 0.3 * step( 0.5, fract( deep * 4.0 + 0.3 * rough ) ) ) * ( 0.55 + 0.9 * rough );
  // The top: glaze, a little charred toward the broken end, chipped dark along its broken edges.
  float char = smoothstep( 0.1, -0.5, vAt.x );
  float rim = max( smoothstep( 0.36, 0.5, abs( vAt.y ) + 0.1 * rough ), smoothstep( -0.3, -0.5, vAt.x - 0.12 * rough ) );
  vec3 glaze = mix( vTint * mix( 1.0, 0.6, char ) * grain, clay * 1.4, rim * step( 0.35, rough + 0.5 * rim ) );
  vec3 base = top * glaze + ( 1.0 - top ) * clay;
  vec3 col = base * ( 0.3 + 0.85 * max( 0.0, dot( n, uKey ) ) ) * uDim;
  // (The Builder, 5:16 PM MT: broken pieces pale out with the day.) By day a piece's top is the floor's own pale, its broken sides a light grey.
  col = mix( col, ( top * vec3( 0.86, 0.85, 0.83 ) * grain + ( 1.0 - top ) * ( clay * 2.2 + 0.2 ) ) * ( 0.62 + 0.4 * max( 0.0, dot( n, uKey ) ) ) * uDim, uDay.x * ( 1.0 - 0.6 * under ) );
  // (The Builder, 6:45 PM MT: the lips are broken slab edges, scorched dark toward the cut, with rubble on them.) By day whatever of the wreck stands or lies by the finishing blast's cut is scorched:
  // dark at the lip, the floor's pale from SCORCHED.far px off its line.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vW.xy - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    // (The torn-up slabs of the lips stood in the blast: they are scorched SCORCHED.lip px farther out than loose pieces, in patches, darkest at their raised edges.)
    float lipPiece = step( 0.25, vLife.w ) * ( 1.0 - step( 0.5, vLife.z ) );
    float nearCut = 1.0 - smoothstep( ${glf(SCORCHED.near)}, ${glf(SCORCHED.far)} + ${glf(SCORCHED.lip)} * lipPiece, distance( vW.xy, uBlast.xy + bv * bt ) + ( 18.0 + 50.0 * lipPiece ) * ( rough - 0.5 ) );
    col *= 1.0 - ${SCORCHED.dark.toFixed(2)} * nearCut * uDay.x;
    // (The Builder, 10:18 AM MT, December 1, on the pale grey cubes by the crack at 10250: broken faces, soot on the side that faces the blast, no two alike. A LOCAL TRIAL.) Within 300 px of the cut
    // a piece's sides are rough dark breaks, black with soot where they face the cut; its top carries soot in grains, thicker toward the cut.
    vec2 toCut = uBlast.xy + bv * bt - vW.xy;
    float inBlast = ( 1.0 - smoothstep( 140.0, 300.0, length( toCut ) ) ) * uDay.x * ( 1.0 - vKept );
    float faces = max( 0.0, dot( n.xy, toCut / max( 1.0, length( toCut ) ) ) );
    col *= 1.0 - inBlast * ( ( 1.0 - top ) * ( 0.35 + 0.5 * faces + 0.3 * rough ) + top * ( 0.12 + 0.45 * smoothstep( 0.45, 0.75, rough ) * ( 0.4 + 0.6 * wNoise( vAt.xy * 3.0 + 9.0 ) ) ) );
  }
  // (The sheet critic on sheet 71b: "the embers light nothing": a red wash on the near sides of slabs and shards by a bed, falling with the heat.) Where the ground glows after the
  // finishing blast (the same beds as the ground's, by place) its red light lies on what stands in it: on the broken sides, strongest low on them, a little on the undersides, next to
  // none on the tops; within HEAT.washFar px of the blast's cut, none at the kept ground, none before the beam is gone.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vW.xy - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    float inBed = ( 1.0 - smoothstep( ${glx(HEAT.washFar[0])}, ${glx(HEAT.washFar[1])}, distance( vW.xy, uBlast.xy + bv * bt ) ) ) * smoothstep( 0.2, 0.55, 0.6 * wNoise( vW.xy * 0.03 + 41.0 ) + 0.4 * wNoise( vW.xy * 0.085 + 5.0 ) );
    float lowK = 1.0 - smoothstep( 0.0, ${glx(HEAT.washLow)}, vW.z );
    // (the same hearts as the ground's, by place: beside one the light is a warmer orange, beside a rim a dull red)
    float heartBy = 1.0 - smoothstep( ${glx(HEAT.ring[0])}, ${glx(HEAT.ring[1])} + 0.08, 0.65 * wNoise( vW.xy * 0.024 + 17.0 ) + 0.35 * wNoise( vW.xy * 0.07 + 3.0 ) );
    // (The sheet critic, 10:31 AM MT, December 2, on sheet 83h: \"standing blocks north east carry a red-brown mottle all over\"; asked: \"red on the standing blocks only on
    // faces turned to a bed, or out\".) Out: the wash is the light of the fresh beds and goes with them: whole on the first frame without the beam, none from the heat of 10238
    // on (HEAT.cool), so that no block stands red through the walk.
    float washLeft = 1.0 - clamp( ( ${glx(HEAT.cool[0])} - uHeat ) / ${glx(HEAT.cool[0] - HEAT.cool[1])}, 0.0, 1.0 );
    // (never lifting a piece over the lens's glow: see HEAT.cap)
    float litBefore = max( col.r, max( col.g, col.b ) );
    col += mix( 0.55 * vec3( ${glx(HEAT.wash[0])}, ${glx(HEAT.wash[1])}, ${glx(HEAT.wash[2])} ), vec3( ${glx(HEAT.washWarm[0])}, ${glx(HEAT.washWarm[1])}, ${glx(HEAT.washWarm[2])} ), heartBy ) * smoothstep( ${glx(HEAT.fresh[0])}, ${glx(HEAT.fresh[1])}, uHeat ) * uAfter * ${W_ON} * washLeft * inBed * vFar * ( 1.0 - vKept ) * lowK * ( side * ( 0.35 + 0.65 * rough ) + ${glx(HEAT.washUnder)} * under + 0.12 * top ) * ( clay * 4.0 + ${glx(HEAT.washGrey)} );
    col = wCap( col, max( litBefore, ${glx(HEAT.cap)} ) );
  }
  // The hole's light: on the underside and low on the broken faces that look into it; none on the top.
  float inward = ( under + side * smoothstep( -0.1, -0.5, vAt.x ) * deep ) * 0.8;
  // (A piece the boss's fall throws through the film's picture, its third number 2 and its second its time in the air: torn hot from the floor, lit by the lava from below while it flies, cold once it is down.)
  float fly = step( 1.5, vLife.z ) * ( 1.0 - smoothstep( vLife.y, vLife.y + 0.1, age ) );
  float atHole = step( 0.5, vLife.z ) * ( 1.0 - step( 1.5, vLife.z ) ) + fly;
  // (Not a flat orange shape: it carries none of the hole's own glow; the lava's light lies on its rough body, strongest on what looks down.)
  col += wLava( 0.3 + 0.45 * heat ) * heat * inward * ( atHole - fly ) * ( 0.3 + 0.7 * uNight ) * ( 1.0 - uCool );
  // (No tan: the light is the lava's deep orange on the dark body, only on what looks down at it; the rest of the piece is the floor's grey under the dark sky, as the standing slabs are.)
  // (The sheet critic on sheet 60: not one even colour. The lava's light is strongest at the edge of the piece that hangs lowest and falls off up the face: orange on its lowest third, dark stone above.)
  float lowest = 1.0 - smoothstep( -1.0, -0.3, vLow );
  col += vec3( 1.3, 0.3, 0.03 ) * uLava * fly * pow( max( 0.0, 0.12 - 0.88 * n.z ), 1.3 ) * ( 1.0 - top ) * ( clay * 2.4 + 0.008 ) * ( 0.06 + 1.9 * lowest * lowest );
  col += vec3( 0.7, 0.68, 0.72 ) * fly * uNight * ( top * glaze * 0.2 + ( 1.0 - top ) * clay * 1.1 ) * ( 0.62 + 0.38 * max( 0.0, n.z ) );
  // The lava's light from below, as on the arena helper's slabs: it rises with the depth of a side and is strongest on the underside. The room's dark does not take it away.
  // (a piece that stands at no hot hole, its third number 0, lies on cold floor: next to no lava light under it)
  col += vec3( 1.5, 0.42, 0.05 ) * uLava * ( 0.5 * under + side * pow( deep, 3.2 ) ) * ( 0.3 + 0.7 * max( 0.0, -n.z + 0.4 ) ) * mix( 0.12, 1.0, atHole - fly ) * ( 1.0 - fly );
  // The finishing beam's light while it burns: blue-white on every broken piece, so that what it throws up is seen as slabs and not as black shapes in the dark room.
  // (The Builder, 1:17 PM MT: lit from below by the beam, not by one flat light.) The light comes from the nearest place on the beam's axis (uBeamAt: where it leaves the hands, arena frame, and its length; uBeamWay: its heading and its radius):
  // strong on the faces that look at the beam, next to none on the faces that look away, falling off with the distance from the beam's skin.
  vec3 toAxis = vec3( uBeamAt.xy + uBeamWay.xy * clamp( dot( vW.xy - uBeamAt.xy, uBeamWay.xy ), 0.0, uBeamAt.w ), uBeamAt.z ) - vW;
  float off = length( toAxis );
  float facing = max( 0.0, dot( n, toAxis / max( 1.0, off ) ) );
  float reach = 1.0 / ( 1.0 + pow( max( 0.0, off - uBeamWay.z ) / 400.0, 2.0 ) );
  // (The Builder, 7:49 PM MT: each a readable shape with a dark underside against the beam.) A large slab of the cut's lips (its life's fourth number is the lip's mark, its third 0) keeps its broken underside and sides dark
  // in that light: charred body, only its torn edges lit.
  float lipSlab = step( 0.25, vLife.w ) * ( 1.0 - step( 0.5, vLife.z ) ) * ( 1.0 - top );
  col += ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.55 + 2.4 * facing ) + vec3( 0.42, 0.58, 0.95 ) * facing ) * uBeam * reach * ( 1.0 - 0.9 * lipSlab );
  // (The Builder, 2:09 PM MT: a bright torn edge.) The beam's light runs along every broken edge of a piece, on the faces that look away from it too: a thin bright line where two faces meet.
  vec3 a3 = abs( vAt );
  float torn = smoothstep( 0.41, 0.49, a3.x + a3.y + a3.z - max( a3.x, max( a3.y, a3.z ) ) - min( a3.x, min( a3.y, a3.z ) ) );
  col += vec3( 0.6, 0.78, 1.2 ) * torn * ( 0.4 + 0.6 * facing ) * uBeam * reach;
  gl_FragColor = vec4( col, 1.0 );
}
`
// The finishing beam's light on a thrown lump of the floor (a standard material of the room, lit by the room's lights and the lava): while the beam burns, blue-white
// on the faces that look at it and a little on the rest, falling off with the distance from the beam's skin, so that what it throws up is seen as pale plates
// and not as dark shapes in the dark room. Nothing of it when no film frame is drawn (now.beam is 0 then).
export function beamLit<T extends THREE.MeshStandardMaterial>(material: T): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.woundBeam = now.beam
    shader.uniforms.woundBeamAt = now.beamAt
    shader.uniforms.woundBeamWay = now.beamWay
    shader.fragmentShader = 'uniform float woundBeam;\nuniform vec4 woundBeamAt;\nuniform vec4 woundBeamWay;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
	if ( woundBeam > 0.0 ) {
		vec3 wbN = normalize( mat3( wjaViewInverse ) * normal );
		vec3 wbP = ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz;
		vec3 wbTo = vec3( woundBeamAt.xy + woundBeamWay.xy * clamp( dot( wbP.xy - woundBeamAt.xy, woundBeamWay.xy ), 0.0, woundBeamAt.w ), woundBeamAt.z ) - wbP;
		float wbOff = length( wbTo );
		// (The Builder, 7:49 PM MT: each a readable shape with a dark underside against the beam, not a cloud of chips.) The faces that look away from the beam get next to none of its light:
		// seen against the beam a thrown slab is a dark shape with a lit edge, seen from the beam's side a pale plate.
		float wbFace = max( 0.0, 0.08 + 0.92 * dot( wbN, wbTo / max( 1.0, wbOff ) ) );
		float wbReach = 1.0 / ( 1.0 + pow( max( 0.0, wbOff - woundBeamWay.z ) / 420.0, 2.0 ) );
		totalEmissiveRadiance += ( diffuseColor.rgb * vec3( 0.8, 0.98, 1.35 ) * ( 0.06 + 1.8 * wbFace ) + vec3( 0.1, 0.15, 0.26 ) * wbFace ) * woundBeam * wbReach;
	}`
    )
  }
  material.customProgramCacheKey = () => `${key.call(material)}-wound-beam`
  return material
}
// The face a beam leaves on what it cuts, and the collar under it: white-hot only for a moment, orange, then a dull red that fades into scorched metal.
// aK: 1 on the face, falling to 0 down the collar. uLife: the film frame of the cut, the seconds it cools in, the heat it keeps.
export function faceStuff(born: number, cool: number, kept: number, half = 20): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uLife: { value: new THREE.Vector3(born, cool, kept) }, uHalf: { value: half } },
    vertexShader: /* glsl */ `
attribute float aK;
varying float vK;
varying vec3 vAt;
void main() {
  vK = aK;
  vAt = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,
    fragmentShader: /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform vec3 uLife;
uniform float uHalf;
varying float vK;
varying vec3 vAt;
${LAVA}
void main() {
  float age = max( 0.0, ( uFrame - uLife.x ) / 60.0 );
  float grain = 0.5 * wNoise( vAt.xy * 0.9 + vAt.z * 0.4 ) + 0.5 * wNoise( vAt.xy * 2.3 + 7.0 );
  // A dark face: the heat stays in its cracks and along its rim, where it meets what still burns. No lit field.
  float ridge = 1.0 - abs( 2.0 * wNoise( vAt.xy * 0.2 + 3.0 ) - 1.0 );
  float ridge2 = 1.0 - abs( 2.0 * wNoise( vAt.yx * 0.33 + 11.0 ) - 1.0 );
  float crack = max( smoothstep( 0.86, 0.97, ridge ), 0.7 * smoothstep( 0.9, 0.98, ridge2 ) );
  float out2 = max( abs( vAt.x ), abs( vAt.y ) ) / uHalf;
  float rim = smoothstep( 0.82, 1.0, out2 ) * ( 0.5 + 0.5 * grain );
  float left = uLife.z + ( 1.0 - uLife.z ) * exp( -age / uLife.y );
  // For the first moments after the cut the whole face still glows dully, hottest in the middle.
  float fresh = exp( -age / ( 0.35 * uLife.y ) ) * ( 1.0 - smoothstep( 0.1, 1.0, out2 ) ) * 0.45;
  float heat = left * smoothstep( 0.0, 0.75, vK ) * ( crack * ( 0.75 + 0.5 * grain ) + 0.55 * rim + fresh );
  // By day nothing of it burns brighter than orange.
  vec3 hot = wLava( min( heat, 0.4 + 0.5 * uNight ) ) * ( 0.8 + 0.6 * uNight );
  vec3 metal = mix( vec3( 0.035, 0.03, 0.03 ), vec3( 0.16, 0.155, 0.155 ), grain * vK ) * uDim;
  gl_FragColor = vec4( mix( metal, hot, smoothstep( 0.1, 0.4, heat ) ), 1.0 );
}
`,
    side: THREE.DoubleSide
  })
}

export function pieceStuff(key: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uLava: now.lava, uCool: now.cool, uBeam: now.beam, uBeamAt: now.beamAt, uBeamWay: now.beamWay, uBlast: now.blast, uDay: now.day, uKey: { value: key }, uKept: keptNow, uHeat: now.heat, uAfter: now.after }, vertexShader: PIECE_VERTEX, fragmentShader: PIECE_FRAGMENT, side: THREE.DoubleSide })
}

// A piece of floor as it breaks off: a slab with five uneven corners, one unit long (x, the low hinge at +0.5, the broken end at -0.5), wide and thick.
export function pieceGeometry(): THREE.BufferGeometry {
  const rim: [number, number][] = [[0.5, -0.5], [0.5, 0.5], [-0.22, 0.4], [-0.5, 0.04], [-0.3, -0.42]]
  const at: number[] = [], nor: number[] = []
  const tri = (a: number[], b: number[], c: number[], n: number[]): void => { at.push(...a, ...b, ...c); nor.push(...n, ...n, ...n) }
  for (let i = 1; i + 1 < rim.length; i++) {
    tri([...rim[0]!, 0.5], [...rim[i]!, 0.5], [...rim[i + 1]!, 0.5], [0, 0, 1])
    tri([...rim[0]!, -0.5], [...rim[i + 1]!, -0.5], [...rim[i]!, -0.5], [0, 0, -1])
  }
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i]!, b = rim[(i + 1) % rim.length]!
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]
    tri([...a, -0.5], [...b, -0.5], [...b, 0.5], n)
    tri([...a, -0.5], [...b, 0.5], [...a, 0.5], n)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  return g
}

// (The sheet critic on sheet 79s, 4:37 AM MT, December 2: "a front moving toward him in the middle ground: crack lips lifting in turn with a low dark streak of dust along it, 6 to
// 14 px high at 960. On each of 8232, 8236, 8240 one can point at where it is". The Builder, 5:00 AM MT: "a front one can see crossing the floor at the wall's pace".)
// The dust of the slam's wall: life: seconds a puff of it lasts; flat: how many times wider than high it lies; size: its half height, page px; step, every: a row of it each
// `step` px of the wall's way and a puff each `every` px along the row; torn: the share of places left empty; far: how far it is carried on with the wall, px; dark: how
// thick it stands, 0 to 1; from: how far from the feet the first row lies, px.
// (7:42 AM MT, December 2, MEASURED on 8241 by his line: the field is 50 levels darker with mine than without, and the lips of the floor that stand there are not seen: this
// dust stood up to 20 page px high, about 40 film px there, 0.85 thick, born where and when each lip rises. It was size 5, dark 0.85, no `late`.) Now 6 to 14 film px high
// through the slam's low lens, thinner, and `late` frames behind the wall: the lips lead, the dust trails.
export const WAVE_DUST = { life: 0.05, flat: 3, size: 1.8, step: 18, every: 8, torn: 0.2, far: 26, from: 150, dark: 0.6, late: 1 } as const
// Dust and smoke: soft puffs that face the eye. aAt: where a puff starts and its size. aLife: the film frame it starts, what it is (0 dust thrown out once, 1 smoke that keeps rising), its own number, how far it goes (dust: out; smoke: up). aWay: the way it drifts on the floor.
const PUFF_VERTEX = /* glsl */ `
uniform float uLow;
uniform float uNearDust;
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform float uBeam;
uniform vec2 uDust;
attribute vec4 aAt;
attribute vec4 aLife;
attribute vec2 aWay;
varying vec2 vUv;
varying vec4 vCol;
varying float vSeed;
void main() {
  float age = ( uFrame - aLife.x ) / 60.0;
  vec3 c = aAt.xyz;
  float size = aAt.w;
  float a = 0.0;
  float wave = 0.0;
  vec3 col = vec3( 0.0 );
  if ( age >= 0.0 && aLife.y < 0.5 ) {
    // (kick: the dust where a piece of the floor is torn up and thrown, its life's second number 0.25: a low dark streak along its way, soon gone; never a pale haze.)
    float kick = step( 0.2, aLife.y );
    // (wave: the dust the slam's wall kicks up as it crosses the floor, its life's second number 0.35: a kick that is gone within ${glf(WAVE_DUST.life * 60)} frames and lies wide and low,
    // so that what one sees is a dark streak at the wall, moving with it.)
    wave = step( 0.3, aLife.y );
    // (the kick is out in its first two frames: a burst at the ground, low)
    float k = 1.0 - exp( -mix( mix( 3.2, 14.0, kick ), 40.0, wave ) * age );
    c.xy += aWay * aLife.w * k;
    c.z += mix( 8.0 + 30.0 * k, 2.0 + 4.0 * k, kick );
    size *= mix( 0.4 + 1.2 * k, 0.7 + 0.9 * k, kick );
    a = mix( 0.55, 0.7, kick ) * pow( max( 0.0, 1.0 - age / mix( 1.6, 0.75, kick ) ), 1.6 );
    // (the wall's dust stands dark while it lives and is cut off, not thinned out: a streak with an end)
    a = mix( a, ${glf(WAVE_DUST.dark)} * max( 0.0, 1.0 - pow( age / ${glf(WAVE_DUST.life)}, 2.0 ) ), wave );
    // (The Builder, 2:41 and 3:30 AM MT: never a pale haze. The dust the finishing beam throws, born from uDust.x on, thins out over the beam's last frames and is gone on the frame after it, uDust.y,
    // so none of it hangs on into the returning day.)
    if ( aLife.x >= uDust.x ) a *= clamp( ( uDust.y + 1.0 - uFrame ) / ${glf(DUST_OUT)}, 0.0, 1.0 );
    // (The Builder, 1:28 PM MT: dust thrown up pale against the dark.) While the finishing beam burns its light lies on the dust.
    col = vec3( 0.6, 0.585, 0.56 ) * max( uDim, 0.2 ) + vec3( 0.4, 0.5, 0.74 ) * uBeam;
    col = mix( col, vec3( 0.1, 0.085, 0.075 ) * max( uDim, 0.3 ), kick );
  } else if ( age >= 0.0 ) {
    float period = 2.6 + 1.8 * aLife.z;
    float ph = fract( age / period + aLife.z * 7.31 );
    float live = step( ph * period, age );
    c.xy += aWay * ph * aLife.w * 0.3 + vec2( sin( aLife.z * 40.0 + ph * 5.0 ), cos( aLife.z * 23.0 + ph * 4.0 ) ) * 7.0 * ph;
    c.z += 6.0 + aLife.w * ph;
    size *= 0.45 + 1.35 * ph;
    // Thick while the wound is new, a thin thread for the rest of the film.
    a = live * ( 0.16 + 0.6 * exp( -age / 2.5 ) ) * smoothstep( 0.1, 0.4, ph ) * pow( 1.0 - ph, 0.9 ) * ( 1.0 - 0.45 * uNight );
    col = mix( vec3( 0.07, 0.065, 0.065 ), vec3( 0.2, 0.195, 0.19 ), ph ) * max( uDim, 0.28 ) + vec3( 0.55, 0.13, 0.02 ) * pow( 1.0 - ph, 4.0 ) * ( 0.3 + 0.7 * uNight ) * smoothstep( 0.0, 0.3, uNight );
  }
  vec4 mv = modelViewMatrix * vec4( c, 1.0 );
  // (no pale haze before a low lens: NEAR_DUST)
  if ( uLow > 0.5 && uNearDust > 0.5 && aLife.y < 0.2 ) a *= smoothstep( ${glf(NEAR_DUST.from)}, ${glf(NEAR_DUST.to)}, -mv.z );
  vUv = position.xy;
  vCol = vec4( col, a );
  vSeed = aLife.z;
  mv.xy += position.xy * vec2( 1.0 + ${glf(WAVE_DUST.flat - 1)} * wave, 1.0 ) * size * mv.w;
  gl_Position = projectionMatrix * mv;
}
`
const PUFF_FRAGMENT = /* glsl */ `
varying vec2 vUv;
varying vec4 vCol;
varying float vSeed;
${LAVA}
void main() {
  if ( vCol.a <= 0.002 ) discard;
  float d = length( vUv );
  float soft = smoothstep( 1.0, 0.3, d ) * ( 0.68 + 0.32 * wNoise( vUv * 2.4 + vSeed * 31.0 ) );
  gl_FragColor = vec4( vCol.rgb, vCol.a * soft );
}
`
export function puffStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ uniforms: { uLow: now.low, uNearDust: now.nearDust, uFrame: now.frame, uDim: now.dim, uNight: now.night, uBeam: now.beam, uDust: now.dust }, vertexShader: PUFF_VERTEX, fragmentShader: PUFF_FRAGMENT, transparent: true, depthWrite: false })
}
export interface Puff { x: number; y: number; z: number; size: number; born: number; smoke: boolean; seed: number; far: number; wx: number; wy: number; kick?: boolean; wave?: boolean }
export function puffGeometry(list: readonly Puff[]): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  const at = new Float32Array(list.length * 4), life = new Float32Array(list.length * 4), way = new Float32Array(list.length * 2)
  list.forEach((p, i) => { at.set([p.x, p.y, p.z, p.size], i * 4); life.set([p.born, p.smoke ? 1 : p.wave ? 0.35 : p.kick ? 0.25 : 0, p.seed, p.far], i * 4); way.set([p.wx, p.wy], i * 2) })
  g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4))
  g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
  g.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 2))
  g.instanceCount = list.length
  return g
}

// A growing list of corners for one mesh, each with its own numbers.
export class Corners {
  private at: number[] = []
  private more = new Map<string, { size: number; v: number[] }>()
  private ix: number[] = []
  count = 0
  add(x: number, y: number, z: number, more: Record<string, readonly number[]>): number {
    this.at.push(x, y, z)
    for (const k of Object.keys(more)) {
      let a = this.more.get(k)
      if (!a) this.more.set(k, (a = { size: more[k]!.length, v: [] }))
      a.v.push(...more[k]!)
    }
    return this.count++
  }
  tri(a: number, b: number, c: number): void { this.ix.push(a, b, c) }
  quad(a: number, b: number, c: number, d: number): void { this.ix.push(a, b, c, c, b, d) }
  place(i: number): [number, number, number] { return [this.at[i * 3]!, this.at[i * 3 + 1]!, this.at[i * 3 + 2]!] }
  set(name: string, i: number, at: number, v: number): void { this.more.get(name)!.v[i * this.more.get(name)!.size + at] = v }
  get empty(): boolean { return this.ix.length === 0 }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3))
    this.more.forEach((a, k) => g.setAttribute(k, new THREE.Float32BufferAttribute(a.v, a.size)))
    g.setIndex(this.ix)
    return g
  }
}
