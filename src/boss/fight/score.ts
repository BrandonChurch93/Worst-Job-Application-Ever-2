// GENERATED from the fight's cue sheet (the fight helper's fight.py, command `ts`). Do not edit by hand: change the sheet and generate again.
// The score of round two: the bars and beats of the owner's track the fight is laid on, and every cue of the sheet with its film frame and the planned places.
// Plain numbers. No sound in here and no file of sound is read: only where in the film each beat falls.
// `base` is the film frame of bar 42, beat 1 (a DRAFT: the film's cue file is the Builder's). Every `d` is frames after `base`, at 60 a second.
export const SCORE = { bpm: 125.9846, beatSeconds: 0.476249, fps: 60, base: 8868, firstBar: 42, lastBar: 71, tailBar: 79, tailBeats: 10, frames: 3715, trackSecondsAtBase: 78.359860 } as const
// The film leaves the track after bar 71 and joins it again at bar 79 (the Builder's ruling "(Z)"): `tailBeats` beats from 79.1 on are the fight's last, and
// `frames` counts them. A beat of bars 72 to 78 is in no frame of the film: beatAt() refuses it.
export type Answer = 'BLOCK' | 'BACK' | 'OVER' | 'THROWN'
export type Taken = 'BLOCK' | 'BACK' | 'FLY' | 'DOWN' | 'UP' | 'DODGE'
// `at`: bar.beat (e, + and a are the sixteenths after the beat). `boss`, `arrow`: page px at the cue, PLANNED. `hit`: a blow lands or is stopped. `air`: he is off the
// ground; `bossAir`, `bossDown`: the boss is. `pillar`: the pillar that goes. `blow` with `answer`: his blow and what the boss does; `strike` with `taken`: its strike and what he does.
export interface Cue { at: string; d: number; shot: string; boss: readonly [number, number]; arrow: readonly [number, number]; hit?: true; air?: true; bossAir?: true; bossDown?: true; pillar?: number; blast?: true; blow?: string; answer?: Answer; strike?: string; taken?: Taken }
export const CUES: readonly Cue[] = [
  { at: '42.1', d: 0, shot: 'A1', boss: [960, 548], arrow: [310, 481], strike: 'cannon', taken: 'BLOCK' },
  { at: '42.3', d: 57, shot: 'A1', boss: [960, 548], arrow: [310, 481], hit: true },
  { at: '42.3+', d: 71, shot: 'A1', boss: [960, 548], arrow: [310, 481] },
  { at: '43.1', d: 114, shot: 'A2', boss: [960, 548], arrow: [330, 481] },
  { at: '43.3', d: 171, shot: 'A3', boss: [960, 548], arrow: [682, 590], hit: true, blow: 'straight_right', answer: 'BLOCK' },
  { at: '43.4', d: 200, shot: 'A3', boss: [960, 548], arrow: [604, 596], air: true, strike: 'spear', taken: 'DODGE' },
  { at: '44.1', d: 229, shot: 'A4', boss: [960, 548], arrow: [731, 618], hit: true, air: true, blow: 'knee', answer: 'OVER' },
  { at: '44.2', d: 257, shot: 'A5', boss: [960, 548], arrow: [678, 568], hit: true, blow: 'flurry_of_four', answer: 'BACK' },
  { at: '44.2e', d: 264, shot: 'A5', boss: [975, 540], arrow: [713, 557], hit: true },
  { at: '44.2+', d: 271, shot: 'A5', boss: [990, 532], arrow: [732, 549], hit: true },
  { at: '44.2a', d: 279, shot: 'A5', boss: [1005, 524], arrow: [719, 544], hit: true },
  { at: '44.3', d: 286, shot: 'A5', boss: [1020, 515], arrow: [785, 553], hit: true, blow: 'spin_kick', answer: 'BACK' },
  { at: '44.4', d: 314, shot: 'A6', boss: [1135, 490], arrow: [985, 516], hit: true, strike: 'wing_swat', taken: 'BACK' },
  { at: '45.1', d: 343, shot: 'A6', boss: [1135, 490], arrow: [545, 502] },
  { at: '45.2', d: 371, shot: 'A7', boss: [1135, 490], arrow: [545, 502] },
  { at: '45.4', d: 429, shot: 'A7', boss: [1135, 490], arrow: [541, 502] },
  { at: '46.1', d: 457, shot: 'B1', boss: [1010, 470], arrow: [698, 504], hit: true, blow: 'clash', answer: 'BLOCK', strike: 'foreleg', taken: 'BLOCK' },
  { at: '46.2', d: 486, shot: 'B2', boss: [1020, 465], arrow: [713, 497], hit: true, blow: 'jab', answer: 'BLOCK' },
  { at: '46.2+', d: 500, shot: 'B2', boss: [1030, 460], arrow: [701, 485], hit: true, strike: 'stab', taken: 'BLOCK' },
  { at: '46.3', d: 514, shot: 'B2', boss: [1040, 455], arrow: [804, 474], hit: true, blow: 'hook', answer: 'BLOCK' },
  { at: '46.4', d: 543, shot: 'B3', boss: [1025, 445], arrow: [725, 489], strike: 'four_stamps', taken: 'DODGE' },
  { at: '46.4e', d: 550, shot: 'B3', boss: [1000, 432], arrow: [691, 476] },
  { at: '46.4+', d: 557, shot: 'B3', boss: [975, 418], arrow: [657, 462] },
  { at: '46.4a', d: 564, shot: 'B3', boss: [950, 405], arrow: [623, 449] },
  { at: '47.1', d: 571, shot: 'B4', boss: [935, 395], arrow: [619, 430], hit: true, blow: 'backfist', answer: 'BLOCK' },
  { at: '47.1a', d: 593, shot: 'B4', boss: [935, 395], arrow: [617, 430], air: true, strike: 'low_stab', taken: 'DODGE' },
  { at: '47.2+', d: 614, shot: 'B4', boss: [935, 395], arrow: [652, 441], hit: true, blow: 'front_kick', answer: 'BLOCK' },
  { at: '47.3', d: 629, shot: 'B5', boss: [935, 395], arrow: [642, 441], hit: true, strike: 'backhand_swat', taken: 'BLOCK' },
  { at: '47.4', d: 657, shot: 'B5', boss: [935, 395], arrow: [659, 418], hit: true, blow: 'palm', answer: 'BLOCK' },
  { at: '48.1', d: 686, shot: 'B6', boss: [935, 395], arrow: [711, 416], hit: true, air: true, blow: 'uppercut', answer: 'BACK' },
  { at: '48.3', d: 743, shot: 'B7', boss: [1075, 405], arrow: [820, 441], hit: true, air: true, blow: 'drop_kick', answer: 'OVER' },
  { at: '48.4', d: 772, shot: 'B7', boss: [1125, 410], arrow: [736, 447], hit: true, bossDown: true, strike: 'barrel_bat', taken: 'DOWN' },
  { at: '49.1', d: 800, shot: 'B8', boss: [1125, 410], arrow: [496, 440], bossDown: true },
  { at: '49.2', d: 829, shot: 'B8', boss: [1125, 410], arrow: [447, 439], bossDown: true },
  { at: '49.3', d: 857, shot: 'B9', boss: [1185, 410], arrow: [440, 439] },
  { at: '50.1', d: 914, shot: 'C1', boss: [1000, 430], arrow: [438, 439], strike: 'rockets', taken: 'DODGE' },
  { at: '50.2', d: 943, shot: 'C2', boss: [1000, 430], arrow: [380, 441] },
  { at: '50.2e', d: 950, shot: 'C2', boss: [1000, 430], arrow: [335, 443] },
  { at: '50.2+', d: 957, shot: 'C2', boss: [1000, 430], arrow: [290, 445] },
  { at: '50.2a', d: 964, shot: 'C2', boss: [1000, 430], arrow: [248, 447] },
  { at: '50.3', d: 972, shot: 'C2', boss: [1000, 430], arrow: [222, 447] },
  { at: '50.4', d: 1000, shot: 'C3', boss: [1000, 430], arrow: [327, 480] },
  { at: '50.4e', d: 1007, shot: 'C3', boss: [1000, 430], arrow: [392, 482] },
  { at: '50.4+', d: 1014, shot: 'C3', boss: [1000, 430], arrow: [458, 472] },
  { at: '50.4a', d: 1022, shot: 'C3', boss: [1000, 430], arrow: [524, 458] },
  { at: '51.1', d: 1029, shot: 'C3', boss: [1000, 430], arrow: [576, 448], air: true },
  { at: '51.1a', d: 1050, shot: 'C3', boss: [1000, 430], arrow: [642, 450], air: true },
  { at: '51.3', d: 1086, shot: 'C4', boss: [1000, 430], arrow: [688, 454], hit: true, air: true, blow: 'roundhouse', answer: 'BACK' },
  { at: '51.4', d: 1114, shot: 'C4', boss: [1000, 430], arrow: [698, 458], air: true },
  { at: '52.1', d: 1143, shot: 'C5', boss: [1000, 430], arrow: [704, 460], hit: true },
  { at: '52.2', d: 1172, shot: 'C5', boss: [1030, 440], arrow: [702, 464] },
  { at: '52.3', d: 1200, shot: 'C6', boss: [1030, 440], arrow: [791, 480], hit: true, air: true, blow: 'flying_side_kick', answer: 'BLOCK' },
  { at: '52.4', d: 1229, shot: 'C7', boss: [1030, 440], arrow: [1005, 436], hit: true, air: true, strike: 'cannon', taken: 'FLY' },
  { at: '53.1', d: 1257, shot: 'C7', boss: [1030, 440], arrow: [1322, 354], hit: true, air: true, pillar: 4 },
  { at: '53.2', d: 1286, shot: 'C8', boss: [1030, 440], arrow: [1230, 362] },
  { at: '53.3', d: 1314, shot: 'C8', boss: [1030, 440], arrow: [1230, 362] },
  { at: '54.1', d: 1372, shot: 'D1', boss: [1030, 440], arrow: [1230, 362], strike: 'ring', taken: 'BACK' },
  { at: '54.2+', d: 1414, shot: 'D2', boss: [1030, 440], arrow: [1230, 362], hit: true },
  { at: '54.3', d: 1429, shot: 'D2', boss: [1030, 440], arrow: [1280, 356] },
  { at: '54.4', d: 1457, shot: 'D3', boss: [1030, 440], arrow: [1280, 356] },
  { at: '55.1', d: 1486, shot: 'D3', boss: [1030, 440], arrow: [1280, 356] },
  { at: '55.2', d: 1514, shot: 'D4', boss: [1030, 440], arrow: [1280, 356], strike: 'charge', taken: 'BACK' },
  { at: '55.3', d: 1543, shot: 'D5', boss: [1050, 366], arrow: [1280, 356], hit: true },
  { at: '55.4', d: 1572, shot: 'D5', boss: [1055, 365], arrow: [1284, 355] },
  { at: '56.1', d: 1600, shot: 'D6', boss: [1170, 372], arrow: [1320, 361], hit: true },
  { at: '56.2e', d: 1636, shot: 'D6', boss: [1330, 385], arrow: [1537, 416] },
  { at: '56.3', d: 1657, shot: 'D7', boss: [1480, 400], arrow: [1665, 460] },
  { at: '57.1', d: 1714, shot: 'D8', boss: [1620, 425], arrow: [1798, 505], hit: true },
  { at: '57.2', d: 1743, shot: 'D8', boss: [1620, 425], arrow: [1798, 505] },
  { at: '57.3', d: 1772, shot: 'D9', boss: [1650, 425], arrow: [1791, 505] },
  { at: '57.4', d: 1800, shot: 'D9', boss: [1650, 425], arrow: [1648, 499] },
  { at: '58.1', d: 1829, shot: 'E1', boss: [1650, 425], arrow: [1648, 499], hit: true, blow: 'lift_and_slam', answer: 'OVER' },
  { at: '58.1+', d: 1843, shot: 'E1', boss: [1650, 425], arrow: [1648, 499], bossAir: true },
  { at: '58.2', d: 1857, shot: 'E2', boss: [1680, 428], arrow: [1648, 499], bossAir: true },
  { at: '58.3+', d: 1900, shot: 'E2', boss: [1680, 428], arrow: [1648, 499], bossAir: true },
  { at: '59.1+', d: 1957, shot: 'E3', boss: [1640, 420], arrow: [1613, 470], bossAir: true },
  { at: '59.2', d: 1972, shot: 'E3', boss: [1590, 412], arrow: [1579, 441], bossAir: true },
  { at: '59.2+', d: 1986, shot: 'E3', boss: [1540, 405], arrow: [1540, 405], bossAir: true },
  { at: '59.3', d: 2000, shot: 'E4', boss: [1300, 400], arrow: [1530, 400], hit: true, bossDown: true },
  { at: '59.4', d: 2029, shot: 'E4', boss: [1295, 400], arrow: [1530, 400], bossDown: true, blow: 'overhead_swings', answer: 'OVER' },
  { at: '60.1', d: 2057, shot: 'E5', boss: [1300, 400], arrow: [1530, 400], bossAir: true },
  { at: '60.2', d: 2086, shot: 'E5', boss: [1530, 400], arrow: [1530, 400], bossAir: true },
  { at: '60.3', d: 2115, shot: 'E5', boss: [1700, 400], arrow: [1530, 400], bossAir: true },
  { at: '60.3+', d: 2129, shot: 'E5', boss: [1760, 400], arrow: [1530, 400], hit: true, bossDown: true, pillar: 5 },
  { at: '60.4+', d: 2157, shot: 'E6', boss: [1760, 400], arrow: [1530, 400], bossAir: true },
  { at: '61.1', d: 2172, shot: 'E6', boss: [1530, 400], arrow: [1530, 400], bossAir: true },
  { at: '61.1+', d: 2186, shot: 'E6', boss: [1300, 400], arrow: [1530, 400], hit: true, bossDown: true },
  { at: '61.2', d: 2200, shot: 'E6', boss: [1530, 400], arrow: [1530, 400], bossAir: true },
  { at: '61.2+', d: 2215, shot: 'E6', boss: [1760, 400], arrow: [1530, 400], hit: true, bossDown: true },
  { at: '61.3', d: 2229, shot: 'E7', boss: [1530, 400], arrow: [1530, 400], bossAir: true, blow: 'throw', answer: 'THROWN' },
  { at: '61.4', d: 2257, shot: 'E7', boss: [885, 385], arrow: [1530, 400], bossAir: true },
  { at: '62.1', d: 2286, shot: 'F1', boss: [240, 372], arrow: [1530, 400], hit: true, bossDown: true, pillar: 0 },
  { at: '62.2', d: 2315, shot: 'F1', boss: [240, 372], arrow: [1510, 410], bossDown: true },
  { at: '62.3', d: 2343, shot: 'F1', boss: [240, 372], arrow: [1450, 440], bossDown: true },
  { at: '62.4', d: 2372, shot: 'F2', boss: [250, 372], arrow: [1330, 490], air: true, strike: 'three_beams', taken: 'DODGE' },
  { at: '63.1', d: 2400, shot: 'F3', boss: [290, 395], arrow: [1080, 500] },
  { at: '63.2+', d: 2443, shot: 'F4', boss: [340, 420], arrow: [800, 500], air: true },
  { at: '63.3', d: 2457, shot: 'F4', boss: [365, 432], arrow: [734, 487] },
  { at: '63.4', d: 2486, shot: 'F5', boss: [380, 440], arrow: [613, 442], hit: true, air: true, blow: 'hammer', answer: 'BLOCK' },
  { at: '64.1', d: 2515, shot: 'F5', boss: [380, 440], arrow: [627, 442], hit: true, air: true, strike: 'helm_butt', taken: 'UP' },
  { at: '64.2', d: 2543, shot: 'F6', boss: [380, 440], arrow: [647, 442], air: true },
  { at: '64.3', d: 2572, shot: 'F6', boss: [380, 440], arrow: [653, 442], air: true },
  { at: '65.1', d: 2629, shot: 'F7', boss: [380, 440], arrow: [526, 460], hit: true, air: true, bossDown: true, blow: 'heel_drop', answer: 'OVER' },
  { at: '65.2+', d: 2672, shot: 'F8', boss: [380, 440], arrow: [145, 470], bossDown: true },
  { at: '65.3', d: 2686, shot: 'F8', boss: [380, 440], arrow: [150, 470], hit: true, bossDown: true, blow: 'straight_left', answer: 'BACK' },
  { at: '65.4', d: 2715, shot: 'F8', boss: [670, 440], arrow: [150, 470] },
  { at: '66.1', d: 2743, shot: 'G1', boss: [670, 440], arrow: [150, 470], strike: 'volley', taken: 'BLOCK' },
  { at: '66.2', d: 2772, shot: 'G1', boss: [670, 440], arrow: [150, 470] },
  { at: '66.3', d: 2800, shot: 'G2', boss: [670, 440], arrow: [150, 470], hit: true },
  { at: '66.3+', d: 2815, shot: 'G2', boss: [670, 440], arrow: [150, 470], hit: true },
  { at: '66.4a', d: 2850, shot: 'G2', boss: [670, 440], arrow: [150, 470], pillar: 2 },
  { at: '67.1', d: 2857, shot: 'G3', boss: [670, 440], arrow: [150, 470], hit: true, blast: true, blow: 'hand_blasts', answer: 'BACK' },
  { at: '67.1+', d: 2872, shot: 'G3', boss: [682, 446], arrow: [169, 471], hit: true, blast: true },
  { at: '67.2+', d: 2900, shot: 'G3', boss: [694, 453], arrow: [188, 472], hit: true, blast: true },
  { at: '67.3', d: 2915, shot: 'G4', boss: [706, 460], arrow: [207, 473], hit: true, blast: true },
  { at: '67.3e', d: 2922, shot: 'G4', boss: [718, 466], arrow: [226, 474], hit: true, blast: true },
  { at: '67.3+', d: 2929, shot: 'G4', boss: [730, 472], arrow: [245, 475], hit: true, blast: true },
  { at: '67.3a', d: 2936, shot: 'G4', boss: [742, 479], arrow: [264, 476], hit: true, blast: true },
  { at: '67.4', d: 2943, shot: 'G4', boss: [754, 486], arrow: [283, 477], hit: true, blast: true },
  { at: '67.4e', d: 2950, shot: 'G4', boss: [766, 492], arrow: [302, 478], hit: true, blast: true },
  { at: '67.4+', d: 2958, shot: 'G4', boss: [778, 498], arrow: [321, 479], hit: true, blast: true },
  { at: '67.4a', d: 2965, shot: 'G4', boss: [790, 505], arrow: [340, 480], hit: true, blast: true },
  { at: '68.1', d: 2972, shot: 'G5', boss: [790, 505], arrow: [334, 462] },
  { at: '68.1+', d: 2986, shot: 'G5', boss: [790, 505], arrow: [334, 462] },
  { at: '68.2+', d: 3015, shot: 'G6', boss: [790, 505], arrow: [334, 462], hit: true, strike: 'bore_shot', taken: 'BACK' },
  { at: '68.3', d: 3029, shot: 'G6', boss: [790, 505], arrow: [214, 462] },
  { at: '68.4', d: 3058, shot: 'G7', boss: [790, 505], arrow: [214, 462] },
  { at: '69.1', d: 3086, shot: 'G7', boss: [790, 505], arrow: [214, 462], blast: true, blow: 'two_hand_blast', answer: 'OVER' },
  { at: '69.2+', d: 3129, shot: 'G8', boss: [790, 505], arrow: [214, 462], hit: true },
  { at: '69.3', d: 3143, shot: 'G8', boss: [829, 544], arrow: [214, 462], hit: true, bossAir: true },
  { at: '69.4', d: 3172, shot: 'G8', boss: [829, 544], arrow: [214, 462], bossDown: true },
  { at: '70.1', d: 3200, shot: 'H1', boss: [829, 544], arrow: [214, 462], bossDown: true },
  { at: '70.3', d: 3258, shot: 'H1', boss: [829, 544], arrow: [214, 462], bossDown: true },
  { at: '71.1', d: 3315, shot: 'H2', boss: [829, 544], arrow: [567, 742], bossDown: true },
  { at: '71.4', d: 3400, shot: 'H2', boss: [829, 544], arrow: [567, 742], bossDown: true },
  { at: '79.1', d: 3429, shot: 'H3', boss: [829, 544], arrow: [567, 742], bossDown: true },
  { at: '79.3', d: 3486, shot: 'H3', boss: [829, 544], arrow: [567, 742], bossDown: true },
  { at: '80.1', d: 3543, shot: 'H3', boss: [829, 544], arrow: [567, 742], bossDown: true },
  { at: '80.3', d: 3600, shot: 'H3', boss: [829, 544], arrow: [567, 742], bossDown: true },
  { at: '81.2', d: 3686, shot: 'H3', boss: [829, 544], arrow: [567, 742], bossDown: true },
]
const SIXTEENTH: Readonly<Record<string, number>> = { '': 0, e: 0.25, '+': 0.5, a: 0.75 }
// The Breath (phrase H) is the one length of the fight that is not the track's: between the end of bar 69 and bar 70 the band may be silent for some beats, while
// the plain part of the narrator's line is said. ONE number, and it is not typed here: whoever wires the line sets it from the take's marks (setBreathSilence),
// before the fight is asked for anything. 0 until then: `SCORE.frames` and every `d` above are the lengths with no silent beat. Bars 42 to 69 never move.
export const BREATH = { bar: 70 } as const
const TAIL_END = SCORE.tailBar * 4 + SCORE.tailBeats
let silent = 0
let stamp = 0
// `beats`: silent beats before bar 70 (a part of a beat is allowed). Everything laid out on the old number is laid out again when next asked for.
export function setBreathSilence(beats: number): void {
  const b = Number.isFinite(beats) ? Math.max(0, beats) : 0
  if (b !== silent) { silent = b; stamp++ }
}
export const breathSilence = (): number => silent
// Changes whenever the Breath's length does: for whoever keeps something worked out from the score.
export const scoreStamp = (): number => stamp
const framesOf = (beats: number): number => Math.round(beats * SCORE.beatSeconds * SCORE.fps)
// Frames after `base` of a place in the track: beatAt('44.2e'). The same rounding as the sheet's table. From bar 70 on the silent beats are counted in.
export function beatAt(at: string): number {
  const m = /^(\d+)\.([1-4])([e+a]?)$/.exec(at)
  if (!m) throw new Error(`no such beat: ${at}`)
  const bar = Number(m[1]), part = Number(m[2]) - 1 + SIXTEENTH[m[3]!]!
  if (bar < SCORE.firstBar || (bar > SCORE.lastBar && bar < SCORE.tailBar) || bar * 4 + part > TAIL_END) throw new Error(`not a beat of the film: ${at}`)
  const bars = bar <= SCORE.lastBar ? bar - SCORE.firstBar : SCORE.lastBar - SCORE.firstBar + 1 + bar - SCORE.tailBar
  return framesOf(bars * 4 + part + (bar >= BREATH.bar ? silent : 0))
}
// Frames after `base` of the end of bar 69, where the band stops and the Breath begins: it never moves.
export const breathAt = (): number => framesOf((BREATH.bar - SCORE.firstBar) * 4)
// The length of the whole fight in frames, the silent beats counted in.
export const fightFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SCORE.tailBeats + silent)
// Frames after `base` of a cue as it stands now (a cue of the Breath moves with the silent beats; `d` does not).
export const cueFrames = (c: Cue): number => beatAt(c.at)
// The film file may keep its old frame numbers while the fight is longer than its old place in it (the wiring helper's switch). Whoever owns that table gives
// it here once (the file's frame in, the fight's own frame out: 8868 for bar 42 beat 1, and on by the bars); with none, the file's frame IS the fight's frame.
let clock: ((file: number) => number) | null = null
export function setFightClock(toFight: ((file: number) => number) | null): void { clock = toFight }
export const fightClock = (file: number): number => (clock ? clock(file) : file)
// The film frame of a place in the track.
export const frameAt = (at: string): number => SCORE.base + beatAt(at)
// The cue on a place of the track; it must be on the sheet.
export function cueAt(at: string): Cue {
  const c = CUES.find((k) => k.at === at)
  if (!c) throw new Error(`no cue on ${at}`)
  return c
}
