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
  { thing: 'pane', index: 0, id: 'pane.0', x: 372, y: 550, at: '@glass', end: 'down', by: 'his body, batted through it' },
  { thing: 'pillar', index: 2, id: 'pillar.2', x: 157, y: 712, at: '21.1', end: 'down', by: 'the shock of the foot of the machine' },
  { thing: 'pillar', index: 3, id: 'pillar.3', x: 563, y: 925, at: '30.4+', end: 'down', by: 'the even fight' },
  { thing: 'gun', index: 2, id: 'gun.2', x: 82, y: 987, at: '31.4+', end: 'dead', by: 'the even fight' },
  { thing: 'pane', index: 1, id: 'pane.1', x: 1592, y: 550, at: '34.4', end: 'down', by: 'the cannon, thrown through it' },
  { thing: 'gun', index: 0, id: 'gun.0', x: 89, y: 82, at: '36.4+', end: 'gone', by: 'the even fight' },
  { thing: 'pillar', index: 6, id: 'pillar.6', x: 1397, y: 722, at: '37.4', end: 'down', by: 'the even fight' },
  { thing: 'pillar', index: 0, id: 'pillar.0', x: 185, y: 372, at: '38.4+', end: 'down', by: 'his body, driven through it' },
  { thing: 'pillar', index: 4, id: 'pillar.4', x: 1384, y: 352, at: '49.3', end: 'down', by: 'the far feet of the machine, driven up the room' },
  { thing: 'pillar', index: 5, id: 'pillar.5', x: 1775, y: 373, at: '50.4', end: 'down', by: 'the body of the machine, carried up the furrow' },
  { thing: 'pillar', index: 7, id: 'pillar.7', x: 1802, y: 712, at: '52.1', end: 'down', by: 'the burst of the hull' },
  { thing: 'gun', index: 1, id: 'gun.1', x: 1831, y: 82, at: '52.3', end: 'dead', by: 'a piece of the hull' },
  { thing: 'gun', index: 3, id: 'gun.3', x: 1824, y: 981, at: '52.4', end: 'dead', by: 'a piece of the hull' }
]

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
export const FLOOR53: readonly (readonly [string, number])[] = [
  ['5.1', 7954],
  ['27.3+', 8747], ['28.4', 8860],
  ['48.4', 9558], ['48.4+', 9607], ['49.2', 9650], ['49.4+', 9837],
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
  // THE HOLE AT THE FOOT OF A CORNER GUN, on the hit that breaks the gun (the ledger): bottom left (82,987) with gun 2, top left (89,82) with gun 0.
  // Gun 2's is opened before the floor's clock comes to its old moment: it plays at the old film's own rate and rests on the frame before the old machine's fall.
  // Gun 0's is opened after it: it plays for two bars and a beat and is the floor's from 39.1.
  { name: 'gun-2', eras: [], holes: [44], at: '31.4+', from: 9073, to: 9073, over: 0, rest: REST53 },
  { name: 'gun-0', eras: [], holes: [27], at: '36.4+', from: 8875, to: 8875, over: 0, rest: null, until: '39.1' },
  // BARS 46 AND 47, the machine's blow on him at (275,517). Each is the floor's from the hit of 48.4.
  // The rocket crater (558,477), under the ball where the two beams meet.
  { name: 'ball', eras: [], holes: [34], at: '46.1', from: 9023, to: 9023, over: 0, rest: null, until: '48.4' },
  // Three pits of the row of seven, in a line from the machine's side to under his feet, a frame apart as the old film has them: (392,451), (319,495), (266,527).
  { name: 'strike', eras: [], holes: [25, 26, 28], at: '46.4', from: 8873, to: 8875, over: 2, rest: null, until: '48.4' },
  // The other four of the row, together, behind him to the page's edge: (213,560), (160,592), (107,624), (54,656).
  { name: 'spill', eras: [], holes: [29, 30, 31, 32], at: '47.3+', from: 8875, to: 8875, over: 0, rest: null, until: '48.4' },
  // WHAT NO ROW SPENDS YET (the pit rows of the right half among it): it comes in whole under the white of the hull's burst. A row that spends one of these takes
  // it out of here into a group of its own.
  // (Its clock begins one frame after the floor's first frame: on the frame before a group's first, which is what it shows until its place, the old film must
  // have begun, and there it has nothing of any group.)
  { name: 'unspent', eras: ['pits', 'channel', 'left-pits', 'rockets', 'gun', 'large'], holes: [], at: '52.1', from: 7955, to: 7955, over: 0, rest: null }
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
  // He comes down limp onto the flat floor at (350,517) and slides to the middle of the cleared ring, (275,517): light runs out from where he first touches, over
  // the way of his slide and past it, and dies. Nothing that lasts.
  { id: 'fall', at: [350, 517], rim: 22, hits: ['42.1'], dies: '42.3', race: 0.1, lines: 7, far: [100, 250], step: 20, wide: [6, 1.5], seed: 4211 },
  // He is ground back from (275,517) toward the pit (213,560): light over the floor round the way of his heels, none where he stands.
  { id: 'ground-back', at: [244, 538], rim: 44, hits: ['47.1'], dies: '47.3', race: 0.1, lines: 7, far: [110, 240], step: 18, wide: [6, 1.5], seed: 4711 },
  // His stamp, with the foot that stands in the pit (213,560): the light of the 55 bars' stamp, from the pit's rim.
  { id: 'stamp', at: [213, 560], rim: 33, hits: ['48.1+'], dies: '48.4', race: 0.1, lines: 6, far: [90, 230], step: 18, wide: [6, 1.5], seed: 4811 }
]
