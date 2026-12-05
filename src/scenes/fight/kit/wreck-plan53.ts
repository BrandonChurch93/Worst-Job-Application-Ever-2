// THE WRECK'S TABLE ON THE COUNT OF 53 BARS (plan53). The wreck helper's file: plain data, no picture, no clock, no memory.
// Every bar and beat in this file is of the 53-bar count. Read by wreck53.ts, which is handed that count's clock; nothing here is read by the film of the 55 bars.
//
// A PLACE is written as the cue sheet writes it (10.2+ is the eighth after beat 2 of bar 10), and may carry two things more:
//   a tilde and a whole number: so many frames of the scene after the place (13.1~-3 is three frames before 13.1);
//   an at sign and a name in place of the bar and beat: a moment handed in with the clock (MOMENTS53 gives the place it stands on when none is handed in).
import type { CrackSet } from './wreck-cracks'
import type { FloorEra } from './wreck-layer'
import type { LedgerBreak } from './wreck-ledger'

// THE MOMENTS, each with the place it falls back on.
//   glass: the frame his body goes through the left glass (the acting's own; it lies a few frames before 21.1).
export const MOMENTS53 = { glass: '21.1~-4' } as const
export type Moment53 = keyof typeof MOMENTS53

// THE LEDGER: each large thing of the room and the hit it breaks on. Places and ends as the ledger of the 55 bars has them; only the hits are of this count.
export const LEDGER53: readonly LedgerBreak[] = [
  { thing: 'pillar', index: 1, id: 'pillar.1', x: 577, y: 352, at: '14.4', end: 'down', by: 'his body on the head of the beam; its top lies 1.08 seconds later' },
  { thing: 'pane', index: 0, id: 'pane.0', x: 372, y: 550, at: '@glass', again: '41.4+', end: 'down', by: 'his body, batted through it; the second break throws low glass from the foot of the rail as he is flung across it, and leaves six low stubs' },
  { thing: 'pillar', index: 2, id: 'pillar.2', x: 157, y: 712, at: '21.1', end: 'down', by: 'the shock of the foot of the machine' },
  { thing: 'gun', index: 2, id: 'gun.2', x: 82, y: 987, at: '31.1~20', end: 'dead', by: 'a rocket of the barrage, the fourth' },
  { thing: 'pillar', index: 0, id: 'pillar.0', x: 185, y: 372, at: '32.1', end: 'down', by: 'his body, thrown through it by a rocket' },
  { thing: 'pane', index: 1, id: 'pane.1', x: 1592, y: 550, at: '34.4', end: 'down', by: 'the cannon, thrown through it' },
  { thing: 'gun', index: 0, id: 'gun.0', x: 89, y: 82, at: '36.2+', end: 'gone', by: 'bars 29 to 41, as their page has it' },
  { thing: 'pillar', index: 6, id: 'pillar.6', x: 1397, y: 722, at: '37.4', end: 'down', by: 'bars 29 to 41, as their page has it' },
  // (36 frames after the swept beam strikes the floor: the frame its trench passes the pillar's foot, as the old film cuts this pillar.)
  { thing: 'pillar', index: 3, id: 'pillar.3', x: 563, y: 925, at: '37.4+~36', end: 'down', by: 'the swept beam, as it passes the foot of the pillar' },
  { thing: 'pillar', index: 4, id: 'pillar.4', x: 1384, y: 352, at: '46.1', end: 'down', by: 'as the 55 bars have it, on their own place' },
  { thing: 'pillar', index: 5, id: 'pillar.5', x: 1775, y: 373, at: '50.4', end: 'down', by: 'the body of the machine, carried up the furrow' },
  { thing: 'pillar', index: 7, id: 'pillar.7', x: 1802, y: 712, at: '52.1', end: 'down', by: 'the burst of the hull' },
  { thing: 'gun', index: 1, id: 'gun.1', x: 1831, y: 82, at: '52.3', end: 'dead', by: 'a piece of the hull' },
  { thing: 'gun', index: 3, id: 'gun.3', x: 1824, y: 981, at: '52.4', end: 'dead', by: 'a piece of the hull' }
]

// THE TOPS THAT ARE DOWN SOONER. By the pillar's index: the frames of the scene after its hit on which its top first touches the floor. The old film's top takes
// 0.92 seconds to come down (it slides off the stump before it falls) and seems to hang where a body has just gone through the pillar; here the same fall is
// played faster. A pillar not named falls in the old film's own time.
export const TOPS53: Readonly<Record<number, number>> = { 0: 25 }

// A top knocked off its stump, taken only where wreck53's switch `top` is 'knocked'. By the pillar's index: the frames of the scene its slide takes (0: it is at
// the slide's end on the first frame after its hit) and how its fall gathers its way (wreck-body.ts, WreckMake.knocked). It touches the floor on the frame
// TOPS53 names and lies still on the same frame as without the switch. With a push of 0.8 its fall leaves with some speed, as a thing a body has gone through,
// and still gathers more on every frame to the touch.
export const TOP_KNOCKED53: Readonly<Record<number, { slide: number; push: number }>> = { 0: { slide: 0, push: 0.8 } }

// Under the white of the great blast a pane's rest goes to its last state. From SETTLED53 the wreck is the old wreck as the first fixed frame has it; that frame stands on BORDER53.
export const CHANGE_OVER53 = '49.2+'
export const SETTLED53 = '53.1'
export const BORDER53 = '54.1'

// THE LAST BEAM. Bars 50 to 53 of this count carry the last four bars of the 55 as they are built: every hit of theirs two bars earlier, nothing re-timed.
export const BURST_HITS53 = ['50.1', '50.4', '51.1', '51.2', '52.1'] as const
export const HEAP_HITS53 = ['50.1', '50.4', '52.1'] as const
export const FAR_HITS53 = ['50.4', '51.1', '51.2', '51.2', '52.1'] as const
// The floor's frame from which the broken pieces take the dusk of the power-up.
export const DUSK_HIT53 = '27.1'

// THE FLOOR'S OWN CLOCK: what no group below has. That is the old power-up's blast (old frame 8747), the hole the old machine falls through with its burnt bed and
// the rubble it throws (9558 to 9607), and the furrow with everything of the last beam (9838 on). Every other wound of the floor is a group's.
// The old fall lies on 46.1 to 46.3, the places the film of the 55 bars has it on: its two holes, (1196,427) and (829,544), open 53 and 57 frames after 46.1.
// The row on 42.1 keeps every frame before 42.1 where it was while the fall lay on 48.4: 8860 and 106 of the 160 eighths from 28.4 to 48.4 of the way to 9558.
export const FLOOR53: readonly (readonly [string, number])[] = [
  ['5.1', 7954],
  ['27.3+', 8747], ['28.4', 8860],
  ['42.1', 9322.425], ['46.1', 9558], ['46.3', 9607], ['49.2', 9650], ['49.4+', 9837],
  ['50.1', 9842], ['50.4', 9860], ['52.1', 10018], ['52.3', 10046],
  [BORDER53, 10070]
]

// THE GROUPS OF THE FLOOR'S WOUNDS, each with a clock of its own (wreck-layer.ts, FloorGroup; wreck-groups.ts). A group is named by holes of the old film's table
// (HOLES, by index) and by eras; here its clock is written short, and wreck53.ts makes the rows:
//   at: the place it is first seen being made.   from, to: the old frames of its first and its last making.   over: the frames of the scene in which the old film's
//   order from `from` to `to` is run (nought where they are one frame).   rest: from `to` its wounds play at the old film's own rate as far as this old frame and rest
//   there until the floor's clock has come as far. null: no play of its own; from `at` it is as the floor has it (a wound nobody is shown making, under a white).
//   until (in place of rest, for a wound opened after the floor's clock has passed its old moment, which a rest could never hand back): from `to` its wounds play at
//   the old film's own rate until this place, and from it they are the floor's. A place on a hit, late enough that its stones lie, its dust is gone and its glow is low.
export interface GroupSpec53 { name: string; eras: readonly FloorEra[]; holes: readonly number[]; at: string; from: number; to: number; over: number; rest: number | null; until?: string }
// The frame before the old machine's fall: a group that rests here takes the fall with the floor, as the old film has it.
export const REST53 = 9557
export const GROUPS53: readonly GroupSpec53[] = [
  // ROUND ONE, bars 9 to 21.
  // The first slam (1000,612) and the three rockets ((920,585) to the mark, (715,399)) make no wound that lasts: no old crater lies within reach of those places.
  // There the floor has light that dies (CRACKS53 below), and the room's own rocks and dust.
  // The ring of the second slam, two wounds made on one old frame, page (773,460) and (892,353).
  // (Its era begins eight old frames before the two holes: those are run in the frame before 17.1, so that the holes open on 17.1.)
  // It rests at the end of its era, before the old power-up's blast (8747): that blast it takes with the floor, on the floor's beat.
  { name: 'ring', eras: ['slam'], holes: [23, 24], at: '17.1~-1', from: 8230, to: 8238, over: 1, rest: 8700 },
  // BARS 29 TO 41: the four attacks of the machine, at the old film's own rate (the beam and the small pits each on one clock, in the old film's order),
  // and the holes at the feet of two guns.
  // THE ROCKET BARRAGE, from 31.1: the old film's thirteen places, opened in this fight's own order. The old film lands a rocket every five frames; here eight
  // places keep their old slots and five are moved to another frame, so that the ones beside him open where he has just been. Holes that are moved by the same
  // number of frames share a clock; each of the five is moved by its own number and has a clock, and a body, of its own. Every one rests on the frame before the
  // old machine's fall, like the eight.
  // The eight on their old slots: (1465,563) on 31.1, (558,477) 5 frames after it, (1782,740) 10, (77,203) 25, (1838,237) 30, (1318,197) 35, (1269,716) 40 and
  // the hole at the foot of gun 1 (1831,82; the gun stands) 50.
  { name: 'barrage', eras: ['rockets'], holes: [33, 34, 35, 38, 39, 40, 41, 43], at: '31.1', from: 9018, to: 9018, over: 0, rest: REST53 },
  // The one that lands beside him, (408,674), 14 frames after 31.1: a frame before its old slot.
  { name: 'knock', eras: [], holes: [36], at: '31.1~14', from: 9033, to: 9033, over: 0, rest: REST53 },
  // The hole at the foot of gun 2 (82,987), the far corner, 20 frames after 31.1 in place of 55: the gun is dead from that rocket, and stands.
  { name: 'gun-2', eras: [], holes: [44], at: '31.1~20', from: 9073, to: 9073, over: 0, rest: REST53 },
  // (1121,474), 45 frames after 31.1 in place of 60.
  { name: 'barrage-late', eras: [], holes: [45], at: '31.1~45', from: 9078, to: 9078, over: 0, rest: REST53 },
  // The last two, at his heels: (593,228) 55 frames after 31.1 in place of 45, and (521,211) on 31.3, the twelfth, in place of 20.
  { name: 'heels', eras: [], holes: [42], at: '31.1~55', from: 9063, to: 9063, over: 0, rest: REST53 },
  { name: 'throw', eras: [], holes: [37], at: '31.3', from: 9038, to: 9038, over: 0, rest: REST53 },
  // The hole at the foot of gun 0 (89,82), where he comes down on the gun. Opened after the floor's clock has passed its old moment: the floor's from 39.1.
  { name: 'gun-0', eras: [], holes: [27], at: '36.2+', from: 8875, to: 8875, over: 0, rest: null, until: '39.1' },
  // THE VOLLEY, from the frame before 36.3: the six large craters, each on the frame its own shot lands. The first five one every twelve frames, as the old film
  // has them: (1316,369), (1283,771), (457,701), (1115,895), (1004,258). The sixth, (676,269), 13 frames after the fifth in place of 12, on a clock of its own.
  // Both rest on the frame before the old machine's fall, like the barrage: on the fall's own frame the old film takes away what lies on his way to the button,
  // and that must not come before this fight's fall. The last crater is 39 frames old there.
  { name: 'volley', eras: ['large'], holes: [47, 48, 49, 50, 51], at: '36.3~-1', from: 9458, to: 9458, over: 0, rest: REST53 },
  { name: 'volley-last', eras: [], holes: [52], at: '36.3~60', from: 9518, to: 9518, over: 0, rest: REST53 },
  // THE ROW OF SEVEN PITS, in the three frames before 37.4+: three rows, from the page's left edge inward. The four outer pits together, (54,656), (107,624),
  // (160,592) and (213,560); a frame later (266,527); a frame later (319,495) and (392,451) together. The old film makes those last two a frame apart, so each
  // has a clock of its own, and both stand on the one frame. Opened after the floor's clock has passed their old moment: the floor's from 41.3+, the last
  // eighth before the change of view on which none of these clocks has run past the floor's.
  { name: 'rake-outer', eras: ['left-pits'], holes: [29, 30, 31, 32], at: '37.4+~-3', from: 8875, to: 8875, over: 0, rest: null, until: '41.3+' },
  { name: 'rake-mid', eras: [], holes: [28], at: '37.4+~-2', from: 8875, to: 8875, over: 0, rest: null, until: '41.3+' },
  { name: 'rake-near', eras: [], holes: [26], at: '37.4+~-1', from: 8874, to: 8874, over: 0, rest: null, until: '41.3+' },
  { name: 'rake-inner', eras: [], holes: [25], at: '37.4+~-1', from: 8873, to: 8873, over: 0, rest: null, until: '41.3+' },
  // THE SWEPT BEAM, from 37.4+: the channel, 96 frames, from its top left end (601,149) round the room to (1523,376). The floor's from the change of view on 42.1.
  { name: 'beam', eras: ['channel'], holes: [], at: '37.4+', from: 8088, to: 8088, over: 0, rest: null, until: '42.1' },
  // THE STRAFING RUN, from three frames after 38.4: the two rows of small pits, both together, left to right, 66 frames. The floor's from 42.1.
  { name: 'strafe', eras: ['pits'], holes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22], at: '38.4~3', from: 7984, to: 7984, over: 0, rest: null, until: '42.1' },
  // The hole at the foot of gun 3 (1824,981), where he comes down into the floor. The gun stands.
  { name: 'gun-3', eras: ['gun'], holes: [46], at: '39.4', from: 9364, to: 9364, over: 0, rest: REST53 }
  // EVERY OLD WOUND OF AN ERA IS SPENT ABOVE, each by a blow in the picture, before 42.1: none comes in under a white.
]

// THE CRACKS OF LIGHT THAT DIE (wreck-cracks.ts): light in the floor at a place where no wound lasts.
export const CRACKS53: readonly CrackSet[] = [
  // The first slam, on free floor at page (1000,612): no wound lasts there. The light leaps the frame after the foot meets him and is gone when the picture changes.
  { id: 'slam-one', at: [1000, 612], rim: 40, hits: ['10.2+~1'], dies: '11.2', race: 0.1, lines: 7, far: [120, 300], step: 20, wide: [7, 1.5], seed: 5310 },
  // The first rocket (11.2) and the third (11.4), where each drives him flat; the second (11.3) knocks him along the floor from the one place to the other. The glow sinks through the breath of bar 12 and is gone when the low picture comes up.
  { id: 'rocket-one', at: [920, 585], rim: 24, hits: ['11.2'], dies: '12.4', race: 0.1, lines: 6, far: [90, 220], step: 18, wide: [6, 1.5], seed: 5311 },
  { id: 'rocket-three', at: [715, 399], rim: 24, hits: ['11.4'], dies: '12.4', race: 0.1, lines: 6, far: [90, 220], step: 18, wide: [6, 1.5], seed: 5312 },
  // Along the beam's run, from the muzzle (999,496) to him at the mark and on toward pillar 1 (577,352), at 150 and 370 pixels along that line: the floor's cracks
  // light as its head passes, and die. No pit is made. (The mark and these two places move with the machine's line.)
  { id: 'beam-run-near', at: [857, 448], rim: 10, hits: ['13.1'], dies: '13.3', race: 0.1, lines: 5, far: [70, 180], step: 18, wide: [6, 1.5], seed: 5313 },
  { id: 'beam-run-far', at: [649, 377], rim: 10, hits: ['13.1+'], dies: '13.4', race: 0.1, lines: 5, far: [70, 180], step: 18, wide: [6, 1.5], seed: 5314 },
  // The power-up, as the 55 bars have it, four bars later.
  { id: 'power-up', at: [275, 517], rim: 60, hits: ['27.3+', '27.4', '27.4+', '28.1', '28.1+', '28.2'], dies: '29.1', race: 0.1, lines: 9, far: [380, 640], step: 26, wide: [9, 2], seed: 2351 },
  // BARS 29 TO 34: the floor under the machine's feet where a blow drives it back, and under him where its foot stamps him flat. No wound lasts at these
  // places. (Each place is the page's figure for the stand or the sole; the feet's own places move it.)
  // The uppercut drives the hull one foothold, to a middle near (740,538): light under its scraping feet.
  { id: 'skid-29', at: [740, 538], rim: 70, hits: ['29.1+'], dies: '30.1', race: 0.1, lines: 6, far: [80, 200], step: 18, wide: [6, 1.5], seed: 2911 },
  // The kick's skid of 120 ends at (860,567).
  { id: 'skid-30', at: [860, 567], rim: 70, hits: ['30.3'], dies: '31.1', race: 0.1, lines: 6, far: [80, 200], step: 18, wide: [6, 1.5], seed: 3031 },
  // The slam: he lies flat under the landed sole at (444,561).
  { id: 'pin', at: [444, 561], rim: 30, hits: ['32.4+'], dies: '33.2+', race: 0.1, lines: 7, far: [100, 260], step: 20, wide: [7, 1.5], seed: 3241 },
  // The foot that comes down near (676,690). (This place is from the slam's first stand; it follows the stamping foot once that foot's place is keyed.)
  { id: 'stamp-33', at: [676, 690], rim: 30, hits: ['33.4+'], dies: '34.2+', race: 0.1, lines: 6, far: [90, 220], step: 18, wide: [6, 1.5], seed: 3341 },
  // BARS 35 TO 41. On 36.1 a ring of light in the floor round the machine, 250 to 420 out from its middle, gone within a beat. The middle is RECKONED: the
  // slam's stand (660,704) and the skid of 40 after it. Only the light is laid here; whatever is thrown up off the floor there is not this file's.
  { id: 'ring-36', at: [700, 704], rim: 250, hits: ['36.1'], dies: '36.2', race: 0.1, lines: 12, far: [90, 145], step: 18, wide: [6, 1.5], seed: 3611 },
  // Driven back on its feet through pillar 6, the machine rocks into its deepest lean on 37.4+, its hind feet either side of the pillar's foot (1397,722): light
  // in the floor round that foot, outside the stump, gone by 38.2. The middle is RECKONED from the pillar's foot; the hind feet's own places move it. (The light
  // of 40.4+ is not laid yet: it stands among the small pits, where little floor is left to carry it.)
  { id: 'lean-37', at: [1397, 722], rim: 70, hits: ['37.4+'], dies: '38.2', race: 0.1, lines: 8, far: [90, 240], step: 20, wide: [7, 1.5], seed: 3741 },
  // He comes down limp onto the flat floor at (350,517) and slides to the middle of the cleared ring, (275,517): light runs out from where he first touches, over
  // the way of his slide and past it, and dies. Nothing that lasts.
  { id: 'fall', at: [350, 517], rim: 22, hits: ['42.1'], dies: '42.3', race: 0.1, lines: 7, far: [100, 250], step: 20, wide: [6, 1.5], seed: 4211 },
  // He is ground back from (275,517) toward the pit (213,560): light over the floor round the way of his heels, none where he stands.
  { id: 'ground-back', at: [244, 538], rim: 44, hits: ['47.1'], dies: '47.3', race: 0.1, lines: 7, far: [110, 240], step: 18, wide: [6, 1.5], seed: 4711 },
  // His stamp, with the foot that stands in the pit (213,560): the light of the 55 bars' stamp, from the pit's rim.
  { id: 'stamp', at: [213, 560], rim: 33, hits: ['48.1+'], dies: '48.4', race: 0.1, lines: 6, far: [90, 230], step: 18, wide: [6, 1.5], seed: 4811 }
]

// Another start for the set `pin`, taken only where wreck53's switch `pin` is 'slam': where he lies under the sole on the slam's own frame, (470,527), in place of
// (444,561). Its hits, the place it dies and every other number of the set stay as the row above has them.
export const PIN_AT_SLAM53: readonly [number, number] = [470, 527]

// More leaps for the set `slam-one`, taken only where wreck53's switch `grind` is 'spreads': six, seven frames apart, the first the table's own. Each leap
// runs a sixth of the lines' length in a tenth of a second, so the light spreads on six frames of every seven for 42 frames and has its whole length on the
// sixth leap; from there it dies to the place the row names. The start, the place it dies and every other number of the set stay as the row has them.
export const GRIND_HITS53: readonly string[] = ['10.2+~1', '10.2+~8', '10.2+~15', '10.2+~22', '10.2+~29', '10.2+~36']

// Another start for the set `rocket-three`, taken only where wreck53's switch `third` is 'burst': where the third rocket meets him, (788,510), in place of
// (715,399). Its hit, the place it dies and every other number of the set stay as the row has them.
export const THIRD_AT_BURST53: readonly [number, number] = [788, 510]

// The barrage in another order, taken only where wreck53's switch `chase` is 'walks': from the thirtieth frame after 31.1 five of its places not at his heels open
// one by one from the right wall toward him. The hole at the foot of gun 1 (1831,82) 30 frames after 31.1 in place of 50; (1838,237), (1318,197) and (1269,716) each five frames
// later than their old slots, 35, 40 and 45 after it, on one clock; (1121,474) 50 after it in place of 45 (CHASE_LATE53, the place of the group `barrage-late`).
// The group `barrage` keeps its other four holes on their old slots. No place is moved and no wound is left out; each of these rests where the barrage rests.
export const CHASE53: readonly GroupSpec53[] = [
  { name: 'chase-gun-1', eras: [], holes: [43], at: '31.1~30', from: 9068, to: 9068, over: 0, rest: REST53 },
  { name: 'chase-far', eras: [], holes: [39, 40, 41], at: '31.1~35', from: 9048, to: 9048, over: 0, rest: REST53 }
]
export const CHASE_LATE53 = '31.1~50'
