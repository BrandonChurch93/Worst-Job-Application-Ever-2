// The two lengths of the boss scene that a voice take sets (change note 013 item 10). A mark is the file's 'start' or 'end', the index's 'peak' or 'holdEnd',
// or a number k for the start of phrase k (below zero counts from the last). The from-mark lands no sooner than `noSooner` s after the first cue.
import { shippedLines, type KeptLine } from '../audio/standin'
import { SHOUT_LINE, SHOUT_RULE, shoutFloor } from '../boss/tune'
import { config } from '../config'
import { POWER_UP } from '../film-clock'

export type Mark = 'start' | 'end' | 'peak' | 'holdEnd' | number
export type TakeName = 'powerUp' | 'finish'
export interface TakeRow { take: string; from: Mark; to: Mark; phrases: number; noSooner: number; after: number; leastAfter: number; standIn: number; cues: readonly [string, string] }
export interface TakeLength { name: TakeName; seconds: number; frames: number; from: 'take' | 'stand-in'; cues: readonly [string, string] }

export const SCREAM_TAKE = 'line.boss.scream.0'

export const takeRows = (): Record<TakeName, TakeRow> => ({
  powerUp: { take: SCREAM_TAKE, from: 'start', to: 'end', phrases: 0, noSooner: 0, after: 0, leastAfter: 0, standIn: 121 / 60, cues: ['POWERUP', 'ROUND2'] },
  finish: { take: `line.${SHOUT_LINE}`, from: 'peak', to: 'end', phrases: 3, noSooner: shoutFloor(), after: SHOUT_RULE.held, leastAfter: SHOUT_RULE.least, standIn: 379 / 60, cues: ['ARMS', 'GONE'] }
})

export function markOf(take: KeptLine, mark: Mark): number | null {
  const starts = take.starts ?? []
  if (mark === 'start') return 0
  if (mark === 'end') return take.seconds > 0 ? take.seconds : null
  if (mark === 'holdEnd') return take.holdEnd ?? null
  if (mark === 'peak') return take.peak !== undefined && take.peak > 0 ? take.peak : starts[starts.length - 1] ?? null
  return starts[mark < 0 ? starts.length + mark : mark] ?? null
}

export function takeLength(name: TakeName, takes: readonly KeptLine[] = shippedLines(), fps: number = config.film.fps): TakeLength {
  const row = takeRows()[name]
  const take = takes.find((t) => t.id === row.take)
  const a = take && (take.starts ?? []).length >= row.phrases ? markOf(take, row.from) : null
  const b = take ? markOf(take, row.to) : null
  const kept = a !== null && b !== null && b > a
  const seconds = kept ? Math.max(row.noSooner, a) + Math.max(b - a + row.after, row.leastAfter) : row.standIn
  return { name, seconds: Number(seconds.toFixed(3)), frames: Math.round(seconds * fps), from: kept ? 'take' : 'stand-in', cues: row.cues }
}

// The whole beats the power-up is played over: the take of its line from its mark to its end, rounded up. Null while the take in the index carries no such mark;
// the beats in the entry (src/film-order.json, powerUp) are a stand-in until then.
export function powerUpBeats(takes: readonly KeptLine[] = shippedLines(), fps: number = config.film.fps): number | null {
  const take = takes.find((t) => t.id === POWER_UP.line) as (KeptLine & Record<string, unknown>) | undefined
  const mark = take?.[POWER_UP.mark]
  if (!take || typeof mark !== 'number' || !(take.seconds > mark)) return null
  return Math.ceil(((take.seconds - mark) * fps) / POWER_UP.beatFrames - 1e-9)
}
export const powerUpProblem = (takes: readonly KeptLine[] = shippedLines()): string | null => {
  const beats = powerUpBeats(takes)
  return beats !== null && beats !== POWER_UP.beats ? `the power-up is entered at ${POWER_UP.beats} beats and the take of ${POWER_UP.line} gives ${beats}` : null
}
