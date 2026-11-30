import { config, stepHz, unitStart } from '../../config'
import { LINE7 } from '../tune'

const fps = config.film.fps
const first = Math.round(unitStart('boss') * fps)
const seconds = config.film.units.find((u) => u.id === 'boss')!.seconds

export const SCENE = { fps, first, last: first + Math.round(seconds * fps) - 1 } as const

const FORMED_AT = 7818.25
const part1 = FORMED_AT + (LINE7.part0 + LINE7.gap) * fps
const part2 = part1 + (LINE7.part1 + LINE7.gap) * fps
const word = (from: number, s: number): number => Math.round(from + s * fps)

export const SAID = {
  applicant: word(FORMED_AT, 0),
  giveUp: word(FORMED_AT, LINE7.ends[0]),
  salary: word(FORMED_AT, LINE7.ends[1]),
  guarantee: word(FORMED_AT, LINE7.ends[2]),
  resume: word(FORMED_AT, LINE7.ends[3]),
  ats: word(FORMED_AT, LINE7.ends[4]),
  hand: word(FORMED_AT, LINE7.ends[5]),
  chromeTab: word(FORMED_AT, LINE7.ends[6]),
  part0Ends: word(FORMED_AT, LINE7.part0),
  butThen: word(part1, 0),
  remember: word(part1, LINE7.recall),
  loans: word(part1, LINE7.music),
  part1Ends: word(part1, LINE7.part1),
  turnBack: word(part2, 0),
  oneMore: word(part2, LINE7.power),
  part2Ends: word(part2, LINE7.part2)
} as const

export type CueName =
  | 'TICK' | 'DARK' | 'ARRIVAL' | 'FORMED' | 'ROUND1' | 'STRAFE' | 'SWEEP' | 'HIT1' | 'SLAM' | 'HIT2' | 'CRAWL' | 'HOLD' | 'MUSIC' | 'TURN' | 'POWERUP'
  | 'ROUND2' | 'SPEAR' | 'ROCKETS' | 'HIT3' | 'STAGE2' | 'GALLOP' | 'BEAMS3' | 'VOLLEY' | 'FALL' | 'DOWN' | 'ARMS' | 'FIRE' | 'BREAKS' | 'GONE' | 'WALK' | 'PRESS'

export interface Cue { name: CueName; frame: number; until?: number; said?: keyof typeof SAID; kept?: boolean; what: string }

export const BREAKS = [9937, 9957, 9977, 9997, 10018] as const

export const CUES: readonly Cue[] = [
  { name: 'TICK', frame: SCENE.first, kept: true, what: 'scene start, as now' },
  { name: 'DARK', frame: 7506, kept: true, what: 'the box is ticked: daylight drains, the storm deck closes, the button cracks' },
  { name: 'ARRIVAL', frame: 7644, kept: true, what: 'the arena rises, the boss stands up to its full height' },
  { name: 'FORMED', frame: 7819, kept: true, what: 'the health bar has landed, line 7 starts' },
  { name: 'ROUND1', frame: 7819, said: 'applicant', what: 'the first burst of the arrow glances off the shield' },
  { name: 'STRAFE', frame: SAID.salary, said: 'salary', what: 'both guns stitch the floor; pillar 1 and pane 1 are down by the next sentence' },
  { name: 'SWEEP', frame: 8088, until: 8184, what: 'the beam of the back cannon held and swept; pillars 2, 3, 4 cut at the waist' },
  { name: 'HIT1', frame: 8178, what: 'the end of the sweep throws the arrow through pane 2' },
  { name: 'SLAM', frame: 8226, what: 'the boss rears and drops both forelegs; a ring lifts the slabs' },
  { name: 'HIT2', frame: 8250, what: 'the arrow lands flat' },
  { name: 'CRAWL', frame: SAID.hand, said: 'hand', what: 'it peels itself up and drags itself toward the top edge' },
  { name: 'HOLD', frame: SAID.butThen, said: 'butThen', what: 'it stops; the cannon charges behind it' },
  { name: 'MUSIC', frame: SAID.loans, said: 'loans', kept: true, what: 'the music comes in' },
  { name: 'TURN', frame: SAID.turnBack, said: 'turnBack', what: 'it turns; the boss fires' },
  { name: 'POWERUP', frame: 8747, said: 'oneMore', kept: true, what: 'the gold burst splits the shot' },
  { name: 'ROUND2', frame: 8868, what: 'the arrow streaks past the shield; plates fly off the boss' },
  { name: 'SPEAR', frame: 8928, what: 'a leg spears the floor and drags a burning gash' },
  { name: 'ROCKETS', frame: 8988, what: 'twelve rockets, target marks, craters' },
  { name: 'HIT3', frame: 9078, what: 'a near miss throws the arrow into pillar 5' },
  { name: 'STAGE2', frame: 9108, what: 'shield and wings thrown off, white core, three bores, lava wells up' },
  { name: 'GALLOP', frame: 9258, what: 'the boss charges the length of the arena' },
  { name: 'BEAMS3', frame: 9330, what: 'the sweep of three bores; the arrow jumps the beam' },
  { name: 'VOLLEY', frame: 9438, what: 'the last volley down the bore' },
  { name: 'FALL', frame: 9558, what: 'the boss falls through the middle slab' },
  { name: 'DOWN', frame: 9607, kept: true, what: 'the fight has ended' },
  { name: 'ARMS', frame: 9667, kept: true, what: 'the finish: the arrow stands and its arms come out' },
  { name: 'FIRE', frame: 9838, kept: true, what: 'the finishing beam is fired' },
  { name: 'BREAKS', frame: BREAKS[0], until: BREAKS[BREAKS.length - 1], kept: true, what: 'the five breaks of the boss' },
  { name: 'GONE', frame: 10046, kept: true, what: 'the boss is gone' },
  { name: 'WALK', frame: 10070, kept: true, what: 'the walk through the ruin' },
  { name: 'PRESS', frame: 10370, kept: true, what: 'the press' }
]

export const CUE = Object.fromEntries(CUES.map((c) => [c.name, c.frame])) as Record<CueName, number>

export const cueEnd = (name: CueName): number => {
  const i = CUES.findIndex((c) => c.name === name)
  return CUES[i]!.until ?? CUES.slice(i + 1).find((c) => c.frame > CUES[i]!.frame)?.frame ?? SCENE.last + 1
}
export const sinceCue = (name: CueName, frame: number): number => (frame - CUE[name]) / fps
export const cueAt = (frame: number): CueName => {
  let name: CueName = 'TICK'
  for (const c of CUES) if (c.frame <= frame) name = c.name
  return name
}

export const filmFrameOf = (unitSeconds: number): number => SCENE.first + unitSeconds * fps
export const sceneSecondsOf = (frame: number): number => (frame - SCENE.first) / fps

let drawn: number | null = null
export const seatFilm = (v: readonly number[] | undefined): void => { drawn = v && v.length === 2 && v[0] === 0 ? SCENE.first + (v[1]! * fps) / stepHz : null }
export const filmFrameNow = (): number | null => drawn
