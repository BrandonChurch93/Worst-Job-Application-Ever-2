import { filmFrameNow } from '../../boss/film/cues'
import order from '../../film-order.json'

// Change note 012, items 5 to 12: in the film, step 1 has one typed field, Email. The Name field is cut, the turrets rise at the Email field and fire through the whole address, it is typed ending ".con", one slab lands, both turrets blow up, and the ending is put right with Backspace, M and Enter.
// It is a trial of the film only: the live site keeps Name, Email and three slabs. `film` says which step 1 the film draws, 'was' (as approved before the note) or 'one'; the address can ask for either with email=was or email=one.
export const SOLO = {
  film: 'was' as 'was' | 'one',
  // The keyboard's rise, in seconds. Two leaves of the page part over `open`; the deck is already climbing as they part, from `deep` px under its seat. It comes up out of its well and `proud` px over its seat at `top` seconds, hangs there for `hang`, and drops into its seat, where it lands `climb` seconds after the rise began; what is left of `seconds` is its settling.
  // `over` is how far it is pressed under its seat by its own weight as it lands, in px, `ring` how many times it swings before it lies still, `shake` the px the deck is thrown by its own seating, `wave` the seconds the rattle of the caps takes from the middle of the deck to its ends, `rattle` its px, `fall` the power of the fall (the higher, the later and harder it drops), and `grit` the broken bits that are thrown from under the rim as it seats: how many, the seconds until the last is gone, how far out they land, how high they jump, how long they are in the air, the seconds they lie where they land before they go and their size, in px. They come in `bursts`, each a place on the rim (its share of the deck's width and of its height), the way it throws (degrees, 0 to the right, -90 up the page), how wide its fan is and its share of the bits.
  // `shadow` is the shadow the deck throws on the page all round it while it stands over the page: how dark it is just over the page and how dark at its height, how many px it reaches out from the deck's edge at each, and how many px it lies down the page at its height.
  // `lamp` is the work light of the well: its power, its reach, the px it rides over the deck (`gap`), the px under its seat at which the deck has it out (`clear`), and the px under that at which it burns full (`fade`). `share` is the share of that power each of its three lamps has, left to right, so that the two end walls of the well stand alike. `rail` is the guide rails on the walls of the well: how many along the long wall, their width, how far they stand off the wall, how far under the page they end, and how thick the metal lining of the walls behind them is (`skin`), with the tone of the left, the right and the far plate in linear light (`tone`). `fill` is the share of the lamp's power a small lamp at the left end wall has.
  // `leaf` is a leaf of the page: how far under the page its face lies, how thick it is and how wide its metal lip.
  rise: { seconds: 1.6, open: 0.45, climb: 83 / 60, top: 1.2, hang: 0.08, fall: 3, deep: 680, proud: 100, shadow: { near: 0.7, far: 0.46, out: [26, 110], down: 14 }, over: 2.4, ring: 1.5, shake: 0.6, wave: 0.16, rattle: 3.4, grit: { count: 84, seconds: 0.78, out: [40, 120], high: [12, 34], air: [0.07, 0.13], lie: 0.05, stay: 0.16, fade: 0.5, size: [4, 16], grey: [0.5, 0.78], spread: 46, bursts: [[0, 0, -150, 130, 0.24], [0.5, 0, -90, 150, 0.22], [1, 0, -30, 130, 0.24], [1, 1, 30, 110, 0.15], [0, 1, 150, 110, 0.15]], puff: { seconds: 0.14, high: 28, every: 60, tone: 0.34, strong: 1 } }, rail: { count: 7, wide: 18, off: 3.5, under: 16, skin: 1.5, tone: [0.3, 0.12, 0.2] }, leaf: { under: 1.5, thick: 12, lip: 5 }, lamp: { power: 2.6, reach: 1500, gap: 320, clear: 40, fade: 160, share: [1.2, 1, 0.7], fill: 0.3 } },
  // The turrets: the second of the unit they are woken, and their entrance in seconds: the lamp round each hatch blinks for `warn` (on, off, on), the doors part over `doors`, the turret climbs over `lift` and locks, the barrel is run out over `barrel`, and the head finds the arrow over `find`. The right turret does all of it `late` seconds behind the left. The left head swings straight to the arrow; the right one swings `past` it by that share of its turn and comes back. `lit` is the share of each blink the lamp burns.
  turret: { sense: 3.7, warn: 0.14, doors: 0.1, lift: 0.34, barrel: 0.12, find: 0.14, late: 0.1, past: 0.3, pulse: 0.07, pulses: 2 },
  // DRAFTS OF DECEMBER 2, said to the owner before they were built, each with its own switch that puts it back whole (see soloDraft below). None of them touches the playable site or a number of his config.
  // `letter`: 'kept' = the hit no longer burns a letter out of the field (this takes away something he has seen; the struck key is charred instead and is not pressed again); 'burned' = the hit burns the last letter out of the field, as on the site. Address: letter=burned.
  // `blast`: the px a second a blast flies in the film. 900 = the written fire frames below; 520 = his config's speed: every blast still bursts on its written frame and is fired earlier for it. Address: blast=520.
  // The third draft, the typing ("applicant" typed under fire, the hit on the T key on film frame 1672, then "@example.con" in a dash, with the fire written out shot by shot), has NO switch of its own yet: the typing before it was never committed. The whole trial is put back by email=was.
  drafts: { letter: 'kept' as 'kept' | 'burned', blast: 900 as 900 | 520 },
  // The fire is written out, shot by shot (the owner's words of December 2: the guns fired too slowly and were no threat). `fire` and `lands` are frames of step 1's own count (frame of the film less 1140): the frame a gun fires and the frame its blast bursts, `from` the gun (0 left, 1 right), `on` the key it bursts on, or a place on the deck in px `lock` is the frames before the shot at which the gun's red light leaves the arrow for that place; without it, `sight.lock`.
  // Only `hit` strikes the arrow. No blast bursts on a key that is still to be pressed, nor within one key of Backspace, M or Enter; never more than three are in the air.
  shots: [
    // Every blast flies at the film's 900 px a second: 15 px a frame from the end of its lead to its key (Builder, December 2, 4:58 AM MT). None passes within 60 px of him in flight but the hit and the two drawn dodges (`dodge`: the frame of step 1 he leaves his place or his line).
    // The opening: the left gun's ranging shot on its own side, then the blast along the row that he steps off c for; the landings quicken toward the hit
    { fire: 293, lands: 311, from: 0, on: 'z' }, { fire: 334, lands: 372, from: 0, on: 'v', dodge: 362 }, { fire: 406, lands: 430, from: 0, on: 'w' }, { fire: 442, lands: 470, from: 1, on: 'y' }, { fire: 481, lands: 506, from: 1, on: '9' },
    { fire: 490, lands: 532, from: 0, on: [992, 852], hit: true },
    // He lies across I and O (film frames 1698 to 1718). No blast bursts beside him there at this speed: every way of the right gun to a key beside him lies through him, and the left gun's first blast after the hit reaches 8 on 1724 and u on 1734 (no burst on M, Enter or Backspace, nor on a key that touches one of them: Builder, December 2, 6:53 AM MT). On film frames 1670 to 1675 the blast that strikes him is the only one in the air (Builder, December 2, 5:52 AM MT): the left gun fires again on 1676, and that blast is seen coming while he lies and bursts on U at his tip on 1734, the frame he sets off
    { fire: 536, lands: 594, from: 0, on: 'u' },
    // The dash: each bursts on a key he has left or beside his way, never on one he has still to press. The blast that bursts on b (its lower right) on film frame 1839 comes at him along his line from the dot to c: he swerves round it, and b stays scorched.
    { fire: 563, lands: 601, from: 0, on: 'r' }, { fire: 590, lands: 618, from: 0, on: '5' }, { fire: 617, lands: 632, from: 0, on: '3' }, { fire: 594, lands: 632, from: 1, on: '7', lock: 22 }, { fire: 628, lands: 649, from: 1, on: 'u' },
    { fire: 664, lands: 696, from: 1, on: '8' }, { fire: 653, lands: 699, from: 0, on: [1058, 974], dodge: 694 }, { fire: 708, lands: 713, from: 1, on: 'dot' },
    // The last shot bursts beside him: on the left part of b, the key next to n, on film frame 1864, the frame after he presses n (it stood on t, two rows off him; Builder, December 2, 4:08 PM MT). It is fired a frame later than it was (film frame 1821) to fly at 900 px a second. Its place lies high on the cap, so that the burst's lumps clear the space bar (the critic, 4:03 PM MT), and more than the page's NEAR from him, so that the page's own flinch does not throw him eight frames before Enter: a place 8 px nearer him threw him across the word Enter on 1872 (MEASURED December 2). His flinch there is the acting helper's to write
    { fire: 681, lands: 724, from: 0, on: [1004, 952] }
    // (sixteen shots: Builder, December 2, 8:00 AM MT. The burst on Right Shift fell out, it touches M and lies under Enter; no lawful seventeenth lands within 350 px of him)
  ] as { fire: number; lands: number; from: 0 | 1; on: string | [number, number]; lock?: number; hit?: boolean; dodge?: number }[],
  // The guns lead the arrow. Each gun has a red light: a small lamp on its head and a red dot where it is aimed. The dot lies on the arrow (`side` px to the gun's own side of its middle, so the two dots are told apart) and follows it `lag` seconds behind.
  // `lock` seconds before a shot the dot slides over `slide` to the key the blast will burst on; then the line from the gun to the dot shows `blinks` times, `pulse` seconds each, the dot flaring by `flare` with it, and the gun fires; the dot stays `hold` and is back on the arrow in `back`.
  // The line is not drawn all the time: it lies over a letter for a few frames at most. `clear` is the px from the gun's middle at which it starts, so that it never lies on the word of the Enter key beside the right gun.
  // `wide` is the line's width in px, `halo` the width of the soft red round it and `faint` the halo's share of its strength; `dot` is the size of the dot and `glow` of the soft red round it; `strong` the strength of it all; `lamp` the size of the lamp on the gun and where it sits on the head.
  sight: { lag: 0.012, lock: 0.3, slide: 0.083, blinks: 2, pulse: 0.1, flare: 0.5, hold: 0.05, back: 0.1, out: 0.034, in: 0.05, side: 5, apart: 8, body: [14, 26] as [number, number], keep: 52, beside: 24, lost: [532, 558] as [number, number], clear: 250, nose: -22, wide: 3, halo: 9, faint: 0.33, core: 13, dot: 34, glow: 84, strong: 1, lamp: { size: 8, x: 16, y: -15, flare: 0 } },
  // The one blast that strikes him. Its burst is at the contact: `aside` px from his middle on the side the blast came from, drawn UNDER him, so that he is whole in front of it. It is no round star: a splash `long` by `wide` px thrown on past him along the blast's line, its middle `ahead` px past the contact, hot for `flash` seconds and then gone.
  // It throws `sparks` sparks on past him inside a fan of `fan` radians, at `out` px a second for `seconds`. The blast is aimed so that its fat head ends at his struck side where he stands on T (the place 992, 852 in `shots`): it does not lie over him.
  // The deck's plate and the lens stay on the hit; the caps answer (see `ripple`). The caps beside the struck key hop `hop` px toward the lens as well.
  hit: { kick: 13, hop: 4, aside: 20, ahead: 70, long: 340, wide: 150, flash: 0.05, sparks: 18, fan: 1.5, out: [900, 4400] as [number, number], seconds: 0.2,
    // The fire is a splash AGAINST him, not a jet past him. `flames` are its flames, each rooted at the contact: `a` the radians off the blast's way (0 is on past him, 3.14 back toward the gun), `px` its length on the frame it is longest.
    // The first `wings` of them are the two short wings that part round him, above and below, and the little that is thrown back toward the gun: they alone show on the frame of the hit; nothing is rooted on his far side. They are few and unlike: no two of one length, none opposite another.
    // Each is `girth` of its length to a side at its widest; `up` turns the sparks a little up the page. `core` is the px of the hot middle at the contact, under him, `side` the px of the light on his struck side. `drops` are the two drops that land as small burns that stay: where, and the seconds after the hit.
    flames: [{ a: 1.35, px: 150 }, { a: -1.15, px: 120 }, { a: 2.8, px: 66 }, { a: -2.25, px: 54 }, { a: 0.3, px: 96 }] as { a: number; px: number }[], wings: 4, girth: 0.3, core: 46, side: 34, up: 0.2,
    // The heart of the burst at the contact on the frame of the hit, `heart` px across, under him: white and yellow with a broad orange edge, so that the contact is the strongest thing on the frame. `glow` is the colour of the soft light the fire stands in.
    // From the next frame the fire is ONE body on the struck key (`body`): `px` its longest tongue at its longest, `least` and `thick` the shares of its length and width it keeps as it dies, `lean` the radians it is turned off the blast's way frame by frame (it flickers), `at` its root's place from the cap's middle.
    heart: 186, glow: [0.7, 0.26, 0.03] as [number, number, number], body: { px: 134, least: 0.45, thick: 0.34, lean: [0.1, 0.3, -0.55, 0.12, -0.04], at: [-24, 2] as [number, number], frames: 2 },
    // The body shows on `body.frames` frames (1673 and 1674; on 1674 it is turned off the row by its `lean`, so that its tongues do not lie level: the critic, December 2, 8:47 AM MT). After it the fire is a few single flames on the cap (`licks`, one list a frame: 1675, 1676), of unlike length and slant, none along the row (the critic, December 2, 7:59 AM MT: the dying body read as a brush of level strokes): `a` the radians off the blast's way, `px` its length, `at` its root from the body's root.
    licks: [[{ a: -1.05, px: 50, at: [-6, -8] }, { a: -0.62, px: 72, at: [2, 2] }, { a: 0.8, px: 38, at: [-4, 10] }], [{ a: -0.8, px: 42, at: [0, -4] }, { a: 0.55, px: 28, at: [6, 8] }]] as { a: number; px: number; at: [number, number] }[][],
    // The fire's film frames, from the frame of the hit: a short hard burst at the contact; the longest on the next, on the struck key where he was; then it shrinks back to that key (half as long, a third, licks on the cap) and only embers are left.
    // `reach` scales the flames' length, `strong` how thick the fire is, `tone` its colour (it reddens), `core` the hot middle at the contact, `ember` the size of the embers beyond the flames' ends and `drift` the px they have flown on.
    // `glow` is the px across of the soft light the flames stand in, of one stuff with the blast's own glow: with it the fire is one soft mass, not a star of leaves.
    // From its second frame the fire is rooted on the struck key, not at the contact: each flame at its own place on the cap, within `roots` px of its middle across and up (a burning cap, not a star about one point). The char lies `under` px below the cap's top at rest: deeper than the cap is driven on the hit, so it never lies over the cap.
    // From its second frame the fire is rooted on the struck key's middle, not at the contact. It lies `over` px above the struck key's top (under him). The struck key's bed is charred `wide` px round its cap, `under` px below its top, this `dark`
    life: [
      { reach: 0.56, strong: 1, tone: [1, 1, 1], core: 1.3, ember: 0, drift: 0, glow: 150 },
      { reach: 1, strong: 1, tone: [1, 0.94, 0.84], core: 0.8, ember: 1, drift: 12, glow: 230 },
      { reach: 0.5, strong: 0.92, tone: [1, 0.84, 0.68], core: 0, ember: 0.9, drift: 40, glow: 160 },
      { reach: 0.33, strong: 0.82, tone: [1, 0.74, 0.56], core: 0, ember: 0.8, drift: 70, glow: 110 },
      { reach: 0.2, strong: 0.7, tone: [0.96, 0.62, 0.44], core: 0, ember: 0.65, drift: 100, glow: 70 },
      { reach: 0, strong: 0.5, tone: [0.9, 0.5, 0.34], core: 0, ember: 0.5, drift: 130, glow: 0 }
    ] as { reach: number; strong: number; tone: [number, number, number]; core: number; ember: number; drift: number; glow: number }[], over: 5, char: { wide: 30, under: 11, dark: 0.85, inside: 14, mark: 0.6 }, roots: [30, 22] as [number, number],
    // Its sparks: born on the frame of the hit or the next, each alive `life` film frames, `long` px (unequal: most are short), `near` of them thrown within `tight` radians of the blast's way, starting `past` px on (beyond him), the rest `aside` to `wide` radians off it, starting `from` px out
    spark: { life: [2, 5] as [number, number], long: [4, 30] as [number, number], near: 0.75, tight: 0.5, clear: 0.3, aside: 1.2, wide: 2.6, past: 84, from: 16 }, drops: [{ at: [1113, 843], after: 0.017 }, { at: [1213, 817], after: 0.034 }] as { at: [number, number]; after: number }[],
    // The caps answer as a ripple from the contact: those touching the struck key (within `near` px) jump `px[0]` px away from it on the frame of the hit, the next `px[1]` on the same frame, 2 px by `far` px out (a jolt, no ring that travels); `swing` is each cap's share of its jump frame by frame, so every cap is within half a px of its rest on the third frame after the hit and at rest on the fourth. A cap does not move inside a frame: its letter is drawn once. `key` is the key he stands on when he is struck, the ripple's middle.
    // The struck key's strand of smoke begins `after` seconds after the hit (he lies by then) and rises `off` px from the cap's middle on the gun's side
    smoke: { after: 0.45, off: 26 },
    key: 't', ripple: { near: 125, px: [6, 3.5] as [number, number], far: 300, swing: [1, 0.45, -0.2, 0.08] },
    // The struck key stays `sunk` of its travel down in its bed, tipped by `lean` radians
    sunk: 0.7, lean: [0.07, -0.05] as [number, number] },
  // The caps a blast knocks off their keys: the blast that bursts `on` this place (a place of `shots`) throws the cap of the key there `to` a place on the page, clear of every word, of the field and of every key that is still pressed; it is `air` seconds in the air, `high` px up at its highest, and lies turned by `turn` radians. The key it left shows its dark well and its stem.
  pops: [
    { on: [1189, 764], to: [1470, 600], air: 0.2, high: 34, turn: 0.5, well: 'torn' }, { on: [985, 764], to: [684, 560], air: 0.26, high: 42, turn: -0.8, well: 'bare' },
    // (the film's deck takes the fire, Builder, December 2, 4:08 PM MT: two caps only hop and come down twisted in their own seats, so that the dark well shows at their corners)
    { on: [629, 956], to: [626, 958], air: 0.13, high: 12, turn: -0.13 }, { on: [578, 764], to: [581, 762], air: 0.15, high: 16, turn: 0.15 }
  ] as { on: [number, number]; to: [number, number]; air: number; high: number; turn: number; well?: 'torn' | 'bare' }[],
  // The two wells the thrown caps leave are unlike (the critic, December 2, 5:46 and 6:25 PM MT; film only). `torn`: the well is torn wider than the seat (`inset` px inside it). `foot`: how many px the flap's foot stands east of where its own width would put it at the well's east end; `cast`: its shadow on the gutter and the cap beside it (px east of the seat's east edge, px below its middle, px wide and tall before the soft patch spreads, how dark). `bites` are torn out of the deck's metal round its edge, few and unlike (side 0 top, 1 right, 2 bottom, 3 left; how far along that side; px long; px wide at its root; radians off the straight way out; how many points it ends in). One long `tear` runs from its upper edge to the deck's upper edge (how far along the upper side it starts, then piece by piece: radians, px long, px wide at its start and at its end), its lower side raised and pale (`rim`: px wide). A `flap` of the deck's own metal stands curled up at its east end (px wide, px long, radians it curls through, radians turned in plan), the deck is dented beside it (`dip`: px from the seat's corner, px wide and tall, how dark), and its torn edges glow for its first seconds (`glow`: how strong, seconds). `bare`: the well is shallow (`inset` px inside the seat, `dark` of the full dark) and its stem stands bare, `stem` px across; `shade` is the px of its upper and left walls that stand in shade, how dark that is, and the px of shade the stem throws; `rim` is the px of pale edge along its upper side and of lit wall along its lower and right sides.
  wells: {
    torn: { inset: 4, bites: [[0, 0.3, 9, 30, 0.1, 3], [2, 0.62, 8, 18, -0.15, 2], [3, 0.3, 6, 11, -0.3, 2]] as [number, number, number, number, number, number][], tear: { at: 0.72, parts: [[-0.55, 14, 6, 5], [-0.12, 30, 5, 1.5]] as [number, number, number, number][], rim: 2.5 }, flap: [40, 42, 1.25, -0.08] as [number, number, number, number], foot: 10, cast: [16, 8, 20, 24, 0.8] as [number, number, number, number, number], dip: [20, 2, 70, 14, 0.4] as [number, number, number, number, number], glow: [0.9, 1.2] as [number, number] },
    bare: { inset: 9, dark: 0.5, stem: 17, shade: [7, 0.6, 5] as [number, number, number], rim: 2.5 }
  },
  // The deck takes the fire (Builder, December 2, 4:08 PM MT; film only). The caps a blast leaves knocked askew in their seats, from the frame it bursts on them: each stays `sunk` of its travel down in its bed, tipped by `lean` radians (6 to 10 degrees, each its own way) and pushed `push` px aside, so that its dark well shows beside it. Each is a key of `shots`, never M, Enter or Backspace, and none is pressed after its blast. None is pushed toward the seat of a cap of `pops`.
  // No cap of `pops` has its seat under the slab: the slab throws the caps under it one after the other, and a seat it finds empty would give every later cap another place to fall.
  dents: [
    { key: 'y', sunk: 0.6, lean: [-0.1, -0.08], push: [3, 4] },
    { key: '5', sunk: 0.3, lean: [0.16, 0.15], push: [4, -4] }, { key: 'dot', sunk: 0.2, lean: [0.14, -0.17], push: [-5, -3] }
  ] as { key: string; sunk: number; lean: [number, number]; push: [number, number] }[],
  // One slab: where its corner lands on the deck, how long after Enter its shadow starts, how long it hangs, the seconds after it lands that each turret blows up, how far from its edge a cap is knocked loose, and the seconds it lies before the keys may be used again.
  slab: { x: 580, y: 806, first: 0.08, hang: 0.42, blow: [0.034, 0.1] as [number, number], loose: 64, lie: 0.5, high: 900, power: 2.2, askew: -0.035, gap: 11, crush: 0.008, dip: { deep: 38, rest: 5, tau: 0.07, hz: 6 },
    // What its landing throws out from under its four edges: bits of cap and deck and a ring of dust
    grit: { lead: 0.08, over: 30, count: 150, flash: { seconds: 1, high: 72, every: 31, tone: 1.7, strong: 0.85, out: 0.5, rough: 0.8 }, seconds: 0.9, out: [40, 170], high: [16, 60], air: [0.08, 0.17], lie: 0.06, stay: 0.2, fade: 0.5, size: [3, 13], grey: [0.34, 0.74], spread: 0, bursts: [] as number[][], puff: { seconds: 0.32, high: 124, every: 40, tone: 0.6, strong: 1, out: 0.56 } } },
  // The lens stays straight above the page. `jolt` is the px the picture is thrown as the keyboard seats, as the slab lands and as each turret blows up, with the seconds a jolt lasts and its swings a second. While it is thrown the lens comes in by as much, and `spare` px more, so that nothing beyond the page's edge is seen.
  lens: { jolt: { seat: 3, slab: 9, blow: 6, seconds: 0.32, hz: 13, spare: 2 } },
  // The dash after the hit (Builder, December 2, 2:12 AM MT): from the frame he sets off to the frame after his third still frame on Enter, each film frame is drawn from ONE sample of the shutter, so that between keys he is one sharp whole body, as a real pointer moves. First frame in, first frame out.
  sharp: [1670, 1875] as [number, number],
  // (and through the first drawn dodge, where he is carried 60 px a frame and more)
  sharpToo: [1500, 1522] as [number, number],
  // From this frame of step 1's own count (film frame 1734, where the dash sets off) a landing leaves no curl of smoke: nothing drifts over the keys he goes to
  dry: 594,
  // The frame of the hit is drawn the same way: the hit falls between the samples of its frame, so he would be two half seen figures on it (one standing, one struck). He is one whole figure there, as he is on the frame's first sample. The five frames after it, in which he is thrown, are drawn so as a trial with the acting helper (the critic, December 2, 3:44 AM MT).
  sharpAt: [1672, 1673, 1674, 1675, 1676, 1677] as number[],
  // The keys that must stay whole under and round the slab, whatever it covers.
  keep: ['backspace', 'm', 'enter']
}

let forced: 'was' | 'one' | null = null
// Tools and tests set which step 1 is run; null hands the choice back to the setting and the address.
export const soloForce = (to: 'was' | 'one' | null): void => { forced = to }

export const soloOf = (search: string | null): 'was' | 'one' => {
  const v = search === null ? null : new URLSearchParams(search).get('email')
  return v === 'was' || v === 'one' ? v : SOLO.film
}

// The film's own switch (the Builder's ruling of 9:39 PM MT December 2): "step1Email": "one" in src/film-order.json. The file as committed has no such key, and then nothing here answers otherwise than before.
// The address turns the picture alone; the key turns the cut list, the mix and the picture together, since the film's page runs with it in Node too, where no film frame is set and there is no address.
const keyed = (order as { step1Email?: string }).step1Email === 'one'

// True while a frame of the film is being drawn and the film's step 1 is the one-field one. `film` is given as true by the page when it runs as the film (its mode is 'film'), where no frame may be set yet:
// it counts with the key alone. A visitor's page never gives it and has no film frame, so the key does not reach the site.
export const soloNow = (film = false): boolean => (forced ?? (keyed && (film || filmFrameNow() !== null) ? 'one' : filmFrameNow() === null ? 'was' : soloOf(typeof location === 'undefined' ? null : location.search))) === 'one'

// True for a film frame of the trial that is to be drawn from one sample of the shutter (the dash). False for every frame when the trial is off: the film as it was is not touched.
export const soloOneSample = (frame: number): boolean => soloNow() && ((frame >= SOLO.sharp[0] && frame < SOLO.sharp[1]) || (frame >= SOLO.sharpToo[0] && frame < SOLO.sharpToo[1]) || SOLO.sharpAt.includes(frame))

// The drafts of December 2 that have a switch, as the film draws them: the setting, or what the address asks for (letter=burned and blast=520 put each back as it was).
export interface SoloDrafts { letter: 'kept' | 'burned'; blast: 900 | 520 }
export const soloDraftOf = (search: string | null): SoloDrafts => {
  const q = new URLSearchParams(search ?? '')
  const pick = <T extends string | number>(name: string, all: readonly T[], as: T): T => all.find((v) => String(v) === q.get(name)) ?? as
  return { letter: pick('letter', ['kept', 'burned'] as const, SOLO.drafts.letter), blast: pick('blast', [900, 520] as const, SOLO.drafts.blast) }
}
let draftsForced: Partial<SoloDrafts> | null = null
export const soloDraftForce = (to: Partial<SoloDrafts> | null): void => { draftsForced = to }
export const soloDraft = (): SoloDrafts => ({ ...soloDraftOf(typeof location === 'undefined' ? null : location.search), ...(draftsForced ?? {}) })

// An aid for the sheets only: with smoke=off in the address the wrecks are drawn without their smoke, so that the ground under it can be judged. The film never asks for it.
let bare: boolean | null = null
export const soloBare = (): boolean => (bare ??= typeof location !== 'undefined' && new URLSearchParams(location.search).get('smoke') === 'off')
